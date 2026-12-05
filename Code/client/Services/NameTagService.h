#pragma once

#include <unordered_map>
#include <string>

#include <imgui.h>

#include <Events/UpdateEvent.h>

struct World;
struct PlayerCharacter;
struct Actor;
struct NiPoint3;
struct ImguiService;

/**
 * @brief Draws 3D-aware name tags above party members' heads.
 *
 * Minimal port: character name + level, no avatar. Tags only render for
 * party members within range and with line-of-sight (or very close).
 */
struct NameTagService
{
    NameTagService(World& aWorld, entt::dispatcher& aDispatcher) noexcept;
    ~NameTagService() noexcept = default;

    TP_NOCOPYMOVE(NameTagService);

    // Tunables (kept few on purpose).
    // A tag starts fading at about 11 m and is gone at about 21 m (Skyrim units, ~70 per metre)
    static constexpr float kMaxDistance = 1500.f;
    static constexpr float kFadeDistance = 800.f;
    static constexpr float kNearBypassDistance = 600.f;
    static constexpr float kVerticalOffset = 24.f;
    static constexpr float kForwardOffset = 10.f;
    // Smaller than the overlay's own text, so the tag doesn't cover the player it names
    static constexpr float kScale = 0.72f;
    // The whole tag is drawn see-through, also up close
    static constexpr float kMaxAlpha = 0.8f;
    static constexpr float kVisibilityEpsilon = 1e-3f;

    // The player's choice (/nametags in chat)
    void SetEnabled(bool aEnabled) noexcept { m_enabled = aEnabled; }

private:
    bool m_enabled{true};
    struct VisibilityInfo
    {
        bool Visible = true;
        uint64_t Tick = 0;
    };

    void OnDraw() noexcept;
    void OnUpdate(const UpdateEvent& acEvent) noexcept;

    [[nodiscard]] bool ShouldRenderTag(uint32_t aPlayerId) const noexcept;
    [[nodiscard]] bool ProjectWorldPoint(const NiPoint3& aWorldPoint, ImVec2& aScreenPos, float& aDepth, const ImVec2& aViewport) const noexcept;
    [[nodiscard]] NiPoint3 BuildAnchorPoint(Actor* apActor) const noexcept;
    [[nodiscard]] static ImU32 ColorWithAlpha(const ImVec4& aColor, float aAlpha) noexcept;

    World& m_world;

    std::unordered_map<uint32_t, VisibilityInfo> m_visibility;

    entt::scoped_connection m_drawConnection;
    entt::scoped_connection m_updateConnection;
};
