#include <Services/HostWorldService.h>

#include <Services/QuestService.h>
#include <Services/CommandService.h>
#include <OverlayApp.hpp>
#include <Services/TransportService.h>

#include <World.h>

#include <Events/DisconnectedEvent.h>
#include <Events/PartyJoinedEvent.h>
#include <Events/UpdateEvent.h>
#include <Services/OverlayService.h>
#include <Services/PartyService.h>

#include <Messages/HostWorldStateRequest.h>
#include <Messages/NotifyHostWorldRequested.h>
#include <Messages/NotifyHostWorldState.h>
#include <Messages/RequestHostWorld.h>
#include <Messages/TeleportCommandRequest.h>

#include <Actor.h>
#include <Forms/BGSLocation.h>
#include <Forms/TESQuest.h>
#include <Games/Overrides.h>
#include <Games/TES.h>
#include <Games/Skyrim/SaveLoad.h>
#include <Games/Skyrim/Interface/UI.h>
#include <Games/Skyrim/Misc/BSFixedString.h>

namespace
{
constexpr char kOwnWorldSave[] = "BeforeHostWorld";
// How long to wait for the player to be free to save (not in combat or a menu)
constexpr std::chrono::seconds kOwnWorldSaveTimeout{60};
// How long a member waits for the host's world before it reports its quests again anyway
constexpr std::chrono::seconds kWorldWaitTimeout{120};
// How long after switching to the host's world the member sends no quest updates (the switch's events come in late)
constexpr std::chrono::seconds kMuteQuestUpdates{30};
// How long after a member asked for its world the host doesn't start quests for it (it answers, saves and switches)
constexpr std::chrono::seconds kMemberTakingOver{150};

bool IsCompleted(const TESQuest* apQuest) noexcept
{
    return (apQuest->flags & TESQuest::Flags::Completed) != 0;
}

// Calls the function on each actor that is some location's unique NPC (LCUN), once each
template <class TFunc> void ForEachUniqueActor(TFunc aFunc) noexcept
{
    TiltedPhoques::Set<uint32_t> seen;
    for (BGSLocation* pLocation : ModManager::Get()->locations)
    {
        for (const BGSLocation::UniqueNPC& uniqueNpc : pLocation->uniqueNPCs)
        {
            if (!seen.insert(uniqueNpc.refId).second)
                continue;
            if (Actor* pActor = Cast<Actor>(TESForm::GetById(uniqueNpc.refId)))
                aFunc(pActor);
        }
    }
}
} // namespace

HostWorldService::HostWorldService(World& aWorld, entt::dispatcher& aDispatcher, TransportService& aTransportService) noexcept
    : m_world(aWorld)
    , m_transport(aTransportService)
    , m_partyJoinedConnection(aDispatcher.sink<PartyJoinedEvent>().connect<&HostWorldService::OnPartyJoined>(this))
    , m_updateConnection(aDispatcher.sink<UpdateEvent>().connect<&HostWorldService::OnUpdate>(this))
    , m_hostWorldRequestedConnection(aDispatcher.sink<NotifyHostWorldRequested>().connect<&HostWorldService::OnHostWorldRequested>(this))
    , m_hostWorldStateConnection(aDispatcher.sink<NotifyHostWorldState>().connect<&HostWorldService::OnHostWorldState>(this))
    , m_disconnectedConnection(aDispatcher.sink<DisconnectedEvent>().connect<&HostWorldService::OnDisconnected>(this))
{
}

void HostWorldService::OnDisconnected(const DisconnectedEvent&) noexcept
{
    // An offer left open, a save or a move belong to the server that's gone. m_appliedThisSession stays: the game is
    // the host's world now, whichever server comes next.
    if (m_pending || m_savingOwnWorld)
        spdlog::info("[HostWorld]: disconnected before the host's world was applied, dropping it");
    if (m_savingOwnWorld)
        BGSSaveLoadManager::CancelQueuedSave();
    m_pending.reset();
    m_heldTeleport.reset();
    m_teleportFallback.reset();
    m_savingOwnWorld = false;
    m_waitingForWorld = false;
    m_memberTakingOverUntil = {};
}

void HostWorldService::OnPartyJoined(const PartyJoinedEvent& acEvent) noexcept
{
    if (acEvent.IsLeader || !m_world.GetServerSettings().HostWorld)
        return;

    // The joiner sees what would change and answers before anything happens (Accept)
    RequestWorld();
}

void HostWorldService::OnUpdate(const UpdateEvent&) noexcept
{
    // The move to the host loads the area, and scripts waiting for it run once it's loaded: the mute lasts until
    // kMuteQuestUpdates after the loading screen
    const auto cNow = std::chrono::steady_clock::now();
    if (cNow < m_muteQuestUpdatesUntil)
    {
        UI* pUI = UI::Get();
        if (pUI && pUI->GetMenuOpen(BSFixedString("Loading Menu")))
            m_muteQuestUpdatesUntil = cNow + kMuteQuestUpdates;
    }

    if (!m_savingOwnWorld)
        return;

    if (BGSSaveLoadManager::IsSaveQueued())
    {
        if (std::chrono::steady_clock::now() < m_ownWorldSaveDeadline)
            return;

        // Joining matters more than the extra save: the earlier saves are still on disk
        BGSSaveLoadManager::CancelQueuedSave();
        spdlog::warn("[HostWorld]: couldn't save our own world in time, joining without it");
        m_world.GetOverlayService().SendSystemMessage(
            "Couldn't save your own world first (you were busy for a minute). Your earlier saves are untouched: load one of them to go back to your own world.");
    }
    else
    {
        m_world.GetOverlayService().SendSystemMessage(
            fmt::format("Saved your own world as {}_<your character>. Load it to go back to your own world after playing in the host's.", kOwnWorldSave));
    }

    m_savingOwnWorld = false;
    ApplyPending();
}

void HostWorldService::RequestWorld() noexcept
{
    spdlog::info("[HostWorld]: asking for the host's world");
    m_waitingForWorld = m_transport.Send(RequestHostWorld{});
    if (m_waitingForWorld)
    {
        m_waitingForWorldDeadline = std::chrono::steady_clock::now() + kWorldWaitTimeout;
        ReportSync("requesting");
    }
}

void HostWorldService::ReportSync(const char* apStep, uint32_t aQuests, uint32_t aPlaces, uint32_t aPeople) const noexcept
{
    auto pArguments = CefListValue::Create();
    pArguments->SetString(0, apStep);
    pArguments->SetInt(1, static_cast<int>(aQuests));
    pArguments->SetInt(2, static_cast<int>(aPlaces));
    pArguments->SetInt(3, static_cast<int>(aPeople));
    m_world.GetOverlayService().GetOverlayApp()->ExecuteAsync("hostWorldSync", pArguments);
}

void HostWorldService::OnHostWorldRequested(const NotifyHostWorldRequested& acMessage) noexcept
{
    m_memberTakingOverUntil = std::chrono::steady_clock::now() + kMemberTakingOver;

    HostWorldStateRequest response;
    response.PlayerId = acMessage.PlayerId;
    response.State = CollectWorld();

    spdlog::info("[HostWorld]: sending our world to player {}: {} running and {} completed quests, {} cleared locations, {} dead unique NPCs", acMessage.PlayerId,
                 response.State.RunningQuests.Entries.size(), response.State.CompletedQuests.Entries.size(), response.State.ClearedLocations.size(),
                 response.State.DeadUniqueActors.size());
    m_transport.Send(response);
}

HostWorldState HostWorldService::CollectWorld() const noexcept
{
    const auto& modSystem = m_world.GetModSystem();
    HostWorldState state;

    // The quests a joiner takes over
    QuestService::CollectSharedQuests(state.RunningQuests, state.CompletedQuests);

    for (BGSLocation* pLocation : ModManager::Get()->locations)
    {
        GameId id;
        if (pLocation->cleared && modSystem.GetServerModId(pLocation->formID, id))
            state.ClearedLocations.push_back(id);
    }

    ForEachUniqueActor(
        [&](Actor* apActor)
        {
            GameId id;
            if (apActor->IsDead() && modSystem.GetServerModId(apActor->formID, id))
                state.DeadUniqueActors.push_back(id);
        });

    return state;
}

void HostWorldService::OnHostWorldState(const NotifyHostWorldState& acMessage) noexcept
{
    spdlog::info("[HostWorld]: {}'s world: {} running and {} completed quests, {} cleared locations, {} dead unique NPCs", acMessage.HostName.c_str(),
                 acMessage.State.RunningQuests.Entries.size(), acMessage.State.CompletedQuests.Entries.size(), acMessage.State.ClearedLocations.size(),
                 acMessage.State.DeadUniqueActors.size());
    m_pending = acMessage;
    m_waitingForWorld = false;
    ReportSync("received");

    // Rejoining in the same session: the game is the host's world already, the joiner said yes to it
    if (m_appliedThisSession)
    {
        ApplyPending();
        return;
    }

    const uint32_t cQuests = ApplyQuests(acMessage.State, Mode::Count);
    const uint32_t cLocations = ApplyLocations(acMessage.State, Mode::Count);
    const uint32_t cActors = ApplyUniqueActorDeaths(acMessage.State, Mode::Count);

    auto* pOverlay = m_world.GetOverlayService().GetOverlayApp();
    auto pArguments = CefListValue::Create();
    pArguments->SetString(0, acMessage.HostName.c_str());
    pArguments->SetInt(1, static_cast<int>(cQuests));
    pArguments->SetInt(2, static_cast<int>(cLocations));
    pArguments->SetInt(3, static_cast<int>(cActors));
    pOverlay->ExecuteAsync("hostWorldOffer", pArguments);
    // The question needs the mouse
    m_world.GetOverlayService().SetActive(true);
}

void HostWorldService::Answer(bool aJoin) noexcept
{
    if (!m_pending)
        return;

    if (!aJoin)
    {
        spdlog::info("[HostWorld]: keeping our own world, leaving {}'s server", m_pending->HostName.c_str());
        m_world.GetOverlayService().SendSystemMessage(fmt::format("You kept your own world and left {}'s server.", m_pending->HostName.c_str()));
        m_pending.reset();
        m_heldTeleport.reset();
        ReportSync("cancelled");
        m_transport.Close();
        return;
    }

    // Save the joiner's own world first, then apply the host's (OnUpdate)
    ReportSync("saving");
    m_world.GetOverlayService().SendSystemMessage("Saving your own world before joining the host's...");
    BGSSaveLoadManager::QueueSaveAs(kOwnWorldSave);
    m_savingOwnWorld = true;
    m_ownWorldSaveDeadline = std::chrono::steady_clock::now() + kOwnWorldSaveTimeout;
}

bool HostWorldService::IsTakingOver() const noexcept
{
    const auto cNow = std::chrono::steady_clock::now();
    return m_pending || m_savingOwnWorld || (m_waitingForWorld && cNow < m_waitingForWorldDeadline) || cNow < m_muteQuestUpdatesUntil;
}

bool HostWorldService::IsMutingQuestUpdates() const noexcept
{
    return m_pending || m_savingOwnWorld || std::chrono::steady_clock::now() < m_muteQuestUpdatesUntil;
}

bool HostWorldService::IsMemberTakingOver() const noexcept
{
    return std::chrono::steady_clock::now() < m_memberTakingOverUntil;
}

bool HostWorldService::HoldTeleport(const TeleportCommandResponse& acTeleport) noexcept
{
    if (m_pending)
    {
        m_heldTeleport = acTeleport;
        return true;
    }

    // The answer to asking where the host is now (ApplyPending): empty when the server couldn't place the host
    if (m_teleportFallback)
    {
        const TeleportCommandResponse cFallback = std::move(*m_teleportFallback);
        m_teleportFallback.reset();
        if (!acTeleport.CellId && !acTeleport.WorldSpaceId)
        {
            spdlog::info("[HostWorld]: the server couldn't say where the host is now, going where it was");
            m_world.ctx().at<CommandService>().MoveTo(cFallback);
            return true;
        }
    }
    return false;
}

void HostWorldService::ApplyPending() noexcept
{
    if (!m_pending)
        return;

    const NotifyHostWorldState cWorld = std::move(*m_pending);
    m_pending.reset();
    // Before anything changes: the quest events of the switch are sent from later frames
    m_muteQuestUpdatesUntil = std::chrono::steady_clock::now() + kMuteQuestUpdates;
    ReportSync("applying");

    const uint32_t cQuests = ApplyQuests(cWorld.State, Mode::Apply);
    const uint32_t cLocations = ApplyLocations(cWorld.State, Mode::Apply);
    const uint32_t cActors = ApplyUniqueActorDeaths(cWorld.State, Mode::Apply);
    m_appliedThisSession = true;

    m_world.GetOverlayService().SendSystemMessage(fmt::format("You're in {}'s world: {} quests, {} cleared or uncleared places and {} people changed to match it.",
                                                              cWorld.HostName.c_str(), cQuests, cLocations, cActors));

    // The server sent the host's place with the world, but the joiner's yes and save took a while and the host may have
    // moved on since: ask where the host is now (the answer comes in after m_pending is gone, so it moves us at once),
    // and only fall back on the place sent with the world if that can't be asked
    if (m_heldTeleport)
    {
        ReportSync("travelling", cQuests, cLocations, cActors);
        const TeleportCommandResponse cTeleport = std::move(*m_heldTeleport);
        m_heldTeleport.reset();

        TeleportCommandRequest request;
        request.TargetPlayer = cWorld.HostName;
        if (m_transport.Send(request))
            m_teleportFallback = cTeleport;
        else
            m_world.ctx().at<CommandService>().MoveTo(cTeleport);
    }
    ReportSync("done", cQuests, cLocations, cActors);
}

uint32_t HostWorldService::ApplyQuests(const HostWorldState& acState, Mode aMode) noexcept
{
    auto& questService = m_world.ctx().at<QuestService>();
    uint32_t changed = questService.TakeStages(acState.CompletedQuests, true, aMode == Mode::Apply);
    changed += questService.TakeStages(acState.RunningQuests, false, aMode == Mode::Apply);

    const auto& modSystem = m_world.GetModSystem();
    TiltedPhoques::Set<uint32_t> hostQuests;
    for (const QuestLog* pLog : {&acState.CompletedQuests, &acState.RunningQuests})
    {
        for (const QuestLog::Entry& entry : pLog->Entries)
            hostQuests.insert(modSystem.GetGameId(entry.Id));
    }

    // Our own quests that aren't in the host's world
    ScopedQuestOverride _;
    for (TESQuest* pQuest : ModManager::Get()->quests)
    {
        if (QuestService::IsSharedQuest(pQuest) && !pQuest->IsStopped() && !IsCompleted(pQuest) && !hostQuests.contains(pQuest->formID))
        {
            ++changed;
            if (aMode == Mode::Count)
                continue;
            spdlog::info("[HostWorld]: stopping our quest {:X} ({}), the host doesn't have it", pQuest->formID, pQuest->idName.AsAscii());
            QuestService::StopQuest(pQuest->formID);
        }
    }
    return changed;
}

uint32_t HostWorldService::ApplyLocations(const HostWorldState& acState, Mode aMode) const noexcept
{
    const auto& modSystem = m_world.GetModSystem();

    TiltedPhoques::Set<uint32_t> cleared;
    for (const GameId& id : acState.ClearedLocations)
        cleared.insert(modSystem.GetGameId(id));

    uint32_t changed = 0;
    for (BGSLocation* pLocation : ModManager::Get()->locations)
    {
        const bool cHostCleared = cleared.contains(pLocation->formID);
        if (pLocation->cleared == cHostCleared)
            continue;

        ++changed;
        if (aMode == Mode::Count)
            continue;
        pLocation->cleared = cHostCleared;
        pLocation->everCleared |= cHostCleared;
        // Saved with the location, like the game's own clearing
        pLocation->MarkChanged(BGSLocation::CHANGE_CLEARED);
    }
    if (aMode == Mode::Apply)
        spdlog::info("[HostWorld]: {} locations changed to the host's cleared state", changed);
    return changed;
}

uint32_t HostWorldService::ApplyUniqueActorDeaths(const HostWorldState& acState, Mode aMode) const noexcept
{
    uint32_t changed = 0;
    const auto& modSystem = m_world.GetModSystem();

    TiltedPhoques::Set<uint32_t> dead;
    for (const GameId& id : acState.DeadUniqueActors)
        dead.insert(modSystem.GetGameId(id));

    ForEachUniqueActor(
        [&](Actor* apActor)
        {
            const bool cHostDead = dead.contains(apActor->formID);
            if (apActor->IsDead() == cHostDead)
                return;

            ++changed;
            if (aMode == Mode::Count)
                return;
            spdlog::info("[HostWorld]: {} unique NPC {:X}, as in the host's world", cHostDead ? "killing" : "bringing back", apActor->formID);
            if (cHostDead)
                // No attacker: nobody here killed them, so no crime, bounty or kill credit
                apActor->KillImpl(nullptr, 100.f, true, true);
            else
                apActor->Respawn();
        });
    return changed;
}
