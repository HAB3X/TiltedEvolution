declare const module: NodeModule;

interface NodeModule {
  id: string;
}

/** Skyim: Together type definitions */
declare namespace SkyrimTogetherTypes {
  /** Client initialization callback */
  type InitCallback = () => void;

  /** UI activation callback */
  type ActivateCallback = () => void;

  /** UI deactivation callback */
  type DeactivateCallback = () => void;

  /** Player game entry callback */
  type EnterGameCallback = () => void;

  /** Player game exit callback */
  type ExitGameCallback = () => void;

  /** Player open/close game menu callback */
  type OpeningMenuCallback = (openingMenu: boolean) => void;

  /** Chat message reception callback */
  type MessageCallback = (
    type: number,
    content: string,
    sender: string,
  ) => void;

  /** Connection callback */
  type ConnectCallback = () => void;

  /** Disconnection callback */
  type DisconnectCallback = (isError: boolean) => void;

  /** Name change callback */
  type SetNameCallback = (name: string) => void;

  /** Version set callback */
  type SetVersionCallback = (version: string) => void;

  /**  */
  type OnDebugCallback = (isDebug: boolean) => void;

  type UpdateDebugCallback = (
    numPacketsSent: number,
    numPacketsReceived: number,
    RTT: number,
    packetLoss: number,
    sentBandwidth: number,
    receivedBandwidth: number,
  ) => void;

  type UserDataSetCallback = (password: string, username: string) => void;

  type PlayerConnectedCallback = (
    playerId: number,
    username: string,
    level: number,
    cellName: string,
  ) => void;

  type PlayerDisconnectedCallback = (
    playerId: number,
    username: string,
  ) => void;

  type SetHealthCallback = (playerId: number, health: number) => void;
  /** A party member's bar beside their health: magicka and stamina in whole percents. */
  type SetVitalsCallback = (playerId: number, magicka: number, stamina: number, inCombat: boolean, downed: boolean) => void;
  /** How far a loaded party member is, in metres, and the compass point toward them (0 north, clockwise to 7). */
  type SetPlayerDistanceCallback = (playerId: number, meters: number, direction: number) => void;

  type SetLevelCallback = (playerId: number, level: number) => void;

  type SetCellCallback = (playerId: number, cellName: string) => void;

  type SetPlayer3dLoadedCallback = (playerId: number, health: number) => void;

  type SetPlayer3dUnloadedCallback = (playerId: number) => void;

  type SetLocalPlayerIdCallback = (playerId: number) => void;

  type ProtocolMismatch = () => void;

  type TriggerError = () => void;

  /** JSON array of the servers found on the local network. */
  type LanServersCallback = (json: string) => void;

  type DummyDataCallback = (data: Array<number>) => void;

  type PartyInfoCallback = (playerIds: Array<number>, leaderId: number) => void;

  type PartyCreatedCallback = () => void;

  type PartyLeftCallback = (inviterId: number) => void;

  type PartyInviteReceivedCallback = (inviterId: number) => void;

  type QuestUpdatedCallback = () => void;
}

/** Global Skyrim: Together object. */
declare const skyrimtogether: SkyrimTogether;

/** Global Skyrim: Together object type. */
interface SkyrimTogether {
  /** Add listener to when the UI is first initialized. */
  on(event: 'init', callback: SkyrimTogetherTypes.InitCallback): void;

  /** Add listener to when the UI is activated. */
  on(event: 'activate', callback: SkyrimTogetherTypes.ActivateCallback): void;

  /** Add listener to when the UI is deactivated. */
  on(
    event: 'deactivate',
    callback: SkyrimTogetherTypes.DeactivateCallback,
  ): void;

  /** Add listener to when the player enters a game. */
  on(event: 'enterGame', callback: SkyrimTogetherTypes.EnterGameCallback): void;

  /** Add listener to when the player exits a game. */
  on(event: 'exitGame', callback: SkyrimTogetherTypes.ExitGameCallback): void;

  /** Add listener to when the player open/close a game menu. */
  on(
    event: 'openingMenu',
    callback: SkyrimTogetherTypes.OpeningMenuCallback,
  ): void;

  /** Add listener to when a player message is received. */
  on(event: 'message', callback: SkyrimTogetherTypes.MessageCallback): void;

  /** Add listener to when the player connects to a server. */
  on(event: 'connect', callback: SkyrimTogetherTypes.ConnectCallback): void;

  /** Add listener to when the player disconnects from a server. */
  on(
    event: 'disconnect',
    callback: SkyrimTogetherTypes.DisconnectCallback,
  ): void;

  /** Add listener to when the player's name changes. */
  on(event: 'setName', callback: SkyrimTogetherTypes.SetNameCallback): void;

  /** Add listener to when the client's version is set. */
  on(
    event: 'setVersion',
    callback: SkyrimTogetherTypes.SetVersionCallback,
  ): void;

  /** Add listener to when the player's press the F3 key */
  on(event: 'debug', callback: SkyrimTogetherTypes.OnDebugCallback): void;

  on(
    event: 'debugData',
    callback: SkyrimTogetherTypes.UpdateDebugCallback,
  ): void;

  /** Add listener to when the player's is connected with the launcher */
  on(
    event: 'userDataSet',
    callback: SkyrimTogetherTypes.UserDataSetCallback,
  ): void;

  /** Add listener to when one player connect in server. */
  on(
    event: 'playerConnected',
    callback: SkyrimTogetherTypes.PlayerConnectedCallback,
  ): void;

  /** Add listener to when one player disconnect in server. */
  on(
    event: 'playerDisconnected',
    callback: SkyrimTogetherTypes.PlayerDisconnectedCallback,
  ): void;

  on(event: 'setHealth', callback: SkyrimTogetherTypes.SetHealthCallback): void;

  on(event: 'setVitals', callback: SkyrimTogetherTypes.SetVitalsCallback): void;

  on(event: 'setPlayerDistance', callback: SkyrimTogetherTypes.SetPlayerDistanceCallback): void;

  /** Add listener to when one player change level in server. */
  on(event: 'setLevel', callback: SkyrimTogetherTypes.SetLevelCallback): void;

  /** Add listener to when one player change cell in server. */
  on(event: 'setCell', callback: SkyrimTogetherTypes.SetCellCallback): void;

  /** Add listener to when a player is loaded or unloaded in 3D.  */
  on(
    event: 'setPlayer3dLoaded',
    callback: SkyrimTogetherTypes.SetPlayer3dLoadedCallback,
  ): void;

  on(
    event: 'setPlayer3dUnloaded',
    callback: SkyrimTogetherTypes.SetPlayer3dUnloadedCallback,
  ): void;

  on(
    event: 'setLocalPlayerId',
    callback: SkyrimTogetherTypes.SetLocalPlayerIdCallback,
  ): void;

  on(
    event: 'protocolMismatch',
    callback: SkyrimTogetherTypes.ProtocolMismatch,
  ): void;

  on(event: 'triggerError', callback: SkyrimTogetherTypes.TriggerError): void;

  on(event: 'lanServers', callback: SkyrimTogetherTypes.LanServersCallback): void;

  /** The public address:port of the game this player hosts. */
  on(event: 'hostAddress', callback: (address: string) => void): void;

  /** JSON array of the file names of the mods friends need when this player hosts and requires them. */
  on(event: 'hostMods', callback: (json: string) => void): void;

  /** JSON: the co-op saves in the game's save folder, {character, folder, saves: [{name, time}]}, or {error}. */
  on(event: 'partySaves', callback: (json: string) => void): void;

  /** A host world server's offer: the host's name and how many quests, places and people would change. */
  on(event: 'hostWorldOffer', callback: (host: string, quests: number, places: number, people: number) => void): void;

  /** How far joining a host world got (requesting, received, saving, applying, travelling, done, cancelled) and, once applied, what changed. */
  on(event: 'hostWorldSync', callback: (step: string, quests: number, places: number, people: number) => void): void;

  /** A vote's state (the server's NotifyVote): id, kind (0 kick, 1 ready), state (0 open, 1 passed, 2 failed, 3 cancelled, 4-8 refused: busy, cooldown, too few, host, no such player), starter, target, yes, no, eligible voters and seconds left. */
  /** The newest crash dump next to SkyrimTogether.exe, sent on entering the game when there is one. */
  on(event: 'crashDump', callback: (file: string, folder: string, version: string, game: string, system: string) => void): void;

  on(
    event: 'vote',
    callback: (id: number, kind: number, state: number, starterId: number, targetId: number, yes: number, no: number, eligible: number, secondsLeft: number) => void,
  ): void;

  on(event: 'dummyData', callback: SkyrimTogetherTypes.DummyDataCallback): void;

  on(event: 'partyInfo', callback: SkyrimTogetherTypes.PartyInfoCallback): void;

  on(
    event: 'partyCreated',
    callback: SkyrimTogetherTypes.PartyCreatedCallback,
  ): void;

  on(event: 'partyLeft', callback: SkyrimTogetherTypes.PartyLeftCallback): void;

  on(
    event: 'partyInviteReceived',
    callback: SkyrimTogetherTypes.PartyInviteReceivedCallback,
  ): void;

  on(
    event: 'questUpdated',
    callback: SkyrimTogetherTypes.QuestUpdatedCallback,
  ): void;

  /** The party leader fast travelled; place is empty when the game had no name for it. */
  on(event: 'partyTravel', callback: (leader: string, place: string) => void): void;

  /** A party member went through a load door; place is empty when the game had no name for it. */
  on(event: 'partyDoor', callback: (member: string, place: string) => void): void;

  /** A party member asks this player to come to them. */
  /** The performance overlay's numbers, each second while setPerfOverlay is on; -1 for the first three while the profiler is off. */
  on(event: 'perfData', callback: (fps: number, frameMs: number, modMs: number, ping: number, actors: number) => void): void;

  on(event: 'partySummon', callback: (summonerId: number, summoner: string) => void): void;

  /** A go-to or summons was refused: reason (PartyTeleport::Refusal), the other player, seconds left of a cooldown. */
  on(event: 'partyTeleportRefused', callback: (reason: number, player: string, secondsLeft: number) => void): void;

  /** A party ping: who (empty for this player), what (empty for their spot), metres away (-1 elsewhere), direction, place. */
  on(event: 'partyPing', callback: (player: string, target: string, meters: number, direction: number, place: string) => void): void;

  /** The party's quest sharing, on joining a party and when its leader changes it: types is a SharedQuests mask. */
  on(event: 'partyQuestSharing', callback: (enabled: boolean, types: number) => void): void;

  /** The answer to listShareableQuests: a JSON array of { id, name }. */
  on(event: 'shareableQuests', callback: (json: string) => void): void;

  /** A party member offers this player one of their quests; answer with answerQuestShare. */
  on(event: 'questShareOffer', callback: (player: string, quest: string, questId: number) => void): void;

  /** On joining a party: the leader is further in this many shared quests; answer with answerQuestCatchUp. */
  on(event: 'questCatchUp', callback: (leader: string, quests: number) => void): void;

  /**
   * Shared quests differ from another party member's: the first few named, and how many more. repairable: how many of
   * them a member can bring to the leader's stages with repairQuestDesync (0 for the leader, or when none can).
   */
  on(
    event: 'questDesync',
    callback: (otherPlayer: string, otherIsLeader: boolean, quests: string, more: number, repairable: number) => void,
  ): void;

  /** Another player took the same items out of a container first, so this player's were given back. */
  on(event: 'lootRefused', callback: (item: string, count: number) => void): void;

  /**
   * A trade with a party member changed: the event is the server's NotifyTrade::Event as a number (TRADE_EVENTS), the
   * offers are JSON lists of { name, count, enchanted }.
   */
  on(
    event: 'trade',
    callback: (
      partnerId: number,
      partnerName: string,
      event: number,
      myOffer: string,
      theirOffer: string,
      myConfirmed: boolean,
      theirConfirmed: boolean,
    ) => void,
  ): void;

  /** The player's stacks a trade can offer, a JSON list of { name, count, enchanted }; tradeOffer picks from it by index. */
  on(event: 'tradeInventory', callback: (items: string) => void): void;

  /** Remove listener from when the application is first initialized. */
  off(event: 'init', callback?: SkyrimTogetherTypes.InitCallback): void;

  /** Remove listener from when the UI is activated. */
  off(event: 'activate', callback?: SkyrimTogetherTypes.ActivateCallback): void;

  /** Remove listener from when the UI is deactivated. */
  off(
    event: 'deactivate',
    callback?: SkyrimTogetherTypes.DeactivateCallback,
  ): void;

  /** Remove listener from when the player enters a game. */
  off(
    event: 'enterGame',
    callback?: SkyrimTogetherTypes.EnterGameCallback,
  ): void;

  /** Remove listener from when the player exits a game. */
  off(event: 'exitGame', callback?: SkyrimTogetherTypes.ExitGameCallback): void;

  /** Add listener to when the player open/close a game menu. */
  off(
    event: 'openingMenu',
    callback?: SkyrimTogetherTypes.OpeningMenuCallback,
  ): void;

  /** Remove listener from when a player message is received. */
  off(event: 'message', callback?: SkyrimTogetherTypes.MessageCallback): void;

  /** Remove listener from when the player connects to a server. */
  off(event: 'connect', callback?: SkyrimTogetherTypes.ConnectCallback): void;

  /** Remove listener from when the player disconnects from a server. */
  off(
    event: 'disconnect',
    callback?: SkyrimTogetherTypes.DisconnectCallback,
  ): void;

  /** Remove listener from when the player's name changes. */
  off(event: 'setName', callback?: SkyrimTogetherTypes.SetNameCallback): void;

  /** Remove listener from when the client's version is set. */
  off(
    event: 'setVersion',
    callback?: SkyrimTogetherTypes.SetVersionCallback,
  ): void;

  /** Remove listener to when the player's press the F3 key */
  off(event: 'debug', callback?: SkyrimTogetherTypes.OnDebugCallback): void;

  off(
    event: 'debugData',
    callback?: SkyrimTogetherTypes.UpdateDebugCallback,
  ): void;

  /** Add listener to when one player connect in server. */
  off(
    event: 'playerConnected',
    callback?: SkyrimTogetherTypes.PlayerConnectedCallback,
  ): void;

  /** Add listener to when one player disconnect in server. */
  off(
    event: 'playerDisconnected',
    callback?: SkyrimTogetherTypes.PlayerDisconnectedCallback,
  ): void;

  off(
    event: 'userDataSet',
    callback?: SkyrimTogetherTypes.UserDataSetCallback,
  ): void;

  off(
    event: 'setHealth',
    callback?: SkyrimTogetherTypes.SetHealthCallback,
  ): void;

  off(event: 'setVitals', callback?: SkyrimTogetherTypes.SetVitalsCallback): void;

  off(event: 'setPlayerDistance', callback?: SkyrimTogetherTypes.SetPlayerDistanceCallback): void;

  off(event: 'setLevel', callback?: SkyrimTogetherTypes.SetLevelCallback): void;

  off(event: 'setCell', callback?: SkyrimTogetherTypes.SetCellCallback): void;

  /** Add listener to when a player is loaded or unloaded in 3D.  */
  off(
    event: 'setPlayer3dLoaded',
    callback?: SkyrimTogetherTypes.SetPlayer3dLoadedCallback,
  ): void;

  off(
    event: 'setPlayer3dUnloaded',
    callback?: SkyrimTogetherTypes.SetPlayer3dUnloadedCallback,
  ): void;

  off(
    event: 'setLocalPlayerId',
    callback?: SkyrimTogetherTypes.SetLocalPlayerIdCallback,
  ): void;

  off(
    event: 'protocolMismatch',
    callback?: SkyrimTogetherTypes.ProtocolMismatch,
  ): void;

  off(event: 'triggerError', callback?: SkyrimTogetherTypes.TriggerError): void;

  off(event: 'lanServers', callback?: SkyrimTogetherTypes.LanServersCallback): void;

  off(event: 'hostAddress', callback?: (address: string) => void): void;

  off(event: 'hostMods', callback?: (json: string) => void): void;

  off(event: 'partySaves', callback?: (json: string) => void): void;

  off(event: 'hostWorldOffer', callback?: (host: string, quests: number, places: number, people: number) => void): void;
  off(event: 'hostWorldSync', callback?: (step: string, quests: number, places: number, people: number) => void): void;
  off(event: 'vote', callback?: (...args: number[]) => void): void;
  off(event: 'crashDump', callback?: (file: string, folder: string, version: string, game: string, system: string) => void): void;

  off(
    event: 'dummyData',
    callback?: SkyrimTogetherTypes.DummyDataCallback,
  ): void;

  off(
    event: 'partyInfo',
    callback?: SkyrimTogetherTypes.PartyInfoCallback,
  ): void;

  off(
    event: 'partyCreated',
    callback?: SkyrimTogetherTypes.PartyCreatedCallback,
  ): void;

  off(
    event: 'partyLeft',
    callback?: SkyrimTogetherTypes.PartyLeftCallback,
  ): void;

  off(
    event: 'partyInviteReceived',
    callback?: SkyrimTogetherTypes.PartyInviteReceivedCallback,
  ): void;

  off(
    event: 'questUpdated',
    callback?: SkyrimTogetherTypes.QuestUpdatedCallback,
  ): void;

  off(event: 'partyTravel', callback?: (leader: string, place: string) => void): void;

  off(event: 'partyDoor', callback?: (member: string, place: string) => void): void;

  off(event: 'perfData', callback?: (fps: number, frameMs: number, modMs: number, ping: number, actors: number) => void): void;

  off(event: 'partySummon', callback?: (summonerId: number, summoner: string) => void): void;

  off(event: 'partyTeleportRefused', callback?: (reason: number, player: string, secondsLeft: number) => void): void;

  off(event: 'partyPing', callback?: (player: string, target: string, meters: number, direction: number, place: string) => void): void;

  off(event: 'partyQuestSharing', callback?: (enabled: boolean, types: number) => void): void;

  off(event: 'shareableQuests', callback?: (json: string) => void): void;

  off(event: 'questShareOffer', callback?: (player: string, quest: string, questId: number) => void): void;

  off(event: 'questCatchUp', callback?: (leader: string, quests: number) => void): void;

  off(
    event: 'questDesync',
    callback?: (otherPlayer: string, otherIsLeader: boolean, quests: string, more: number, repairable: number) => void,
  ): void;

  off(event: 'lootRefused', callback?: (item: string, count: number) => void): void;
  off(event: 'trade', callback?: (...args: unknown[]) => void): void;
  off(event: 'tradeInventory', callback?: (items: string) => void): void;

  /**
   * Connect to server at given address and port.
   *
   * @param host IP address or hostname.
   * @param port Port.
   * @param password Server password.
   * @param returning The player comes back after their game stopped: the server may move them back to where it last saw them.
   */
  connect(host: string, port: number, password: string, returning?: boolean): void;

  /**
   * Start the server next to the game and connect to it.
   *
   * @param password Password friends join with.
   * @param hostWorld Whether friends who join take over the host's world.
   * @param requireMods Whether friends need the host's mods to join.
   * @param pvp Whether players can hurt each other.
   * @param pauseInMenus Whether the world pauses while every player is in a menu.
   * @param classic Whether to run the official-protocol server instead, which the regular Skyrim Together can join.
   * @param sharedQuestTypes Comma separated quest categories shared with the party (Gameplay:sSharedQuestTypes).
   * @param relay A relay (SkyrimTogetherRelay) friends join through when the router can't be opened, address:port; empty for none.
   * @param relayPassword That relay's password.
   * @param perPlayerLoot Whether each player gets their own copy of what is in containers (Gameplay:bPerPlayerLoot).
   * @param revive Whether a downed party member waits for a partner to revive them instead of dying (Gameplay:bReviveInParty).
   */
  hostServer(
    password: string,
    hostWorld: boolean,
    requireMods: boolean,
    pvp: boolean,
    pauseInMenus: boolean,
    classic: boolean,
    sharedQuestTypes: string,
    relay: string,
    relayPassword: string,
    perPlayerLoot: boolean,
    revive: boolean,
  ): void;

  /**
   * Look for servers on the local network; the answer comes as a lanServers event.
   */
  searchLanServers(): void;

  /**
   * List the mods friends need when this player hosts and requires them; the answer comes as a hostMods event.
   */
  listHostMods(): void;

  /**
   * List the co-op saves in the game's save folder; the answer comes as a partySaves event.
   */
  listPartySaves(): void;

  /**
   * Load one of the listed co-op saves, as the game's Load menu would.
   * @param name The save's file name without .ess.
   */
  loadPartySave(name: string): void;

  /**
   * Kick a player, or ban them (the host and admins only).
   */
  moderatePlayer(playerId: number, ban: boolean): void;

  /** Start a vote: kind 0 kicks targetId (a majority of the others decides), kind 1 is a ready check (target unused). */
  startVote(kind: number, targetId: number): void;

  /** Answer the open vote: yes (kick, or ready) or no. */
  answerVote(voteId: number, yes: boolean): void;

  /**
   * Show or hide other players' name tags.
   */
  setNameTags(enabled: boolean): void;

  /**
   * The host turns PvP on or off for everyone (/pvp); the game says what changed in chat.
   */
  togglePvp(): void;

  /**
   * Answer a host world server's offer: join the host's world, or keep this one and leave.
   */
  answerHostWorld(join: boolean): void;

  /**
   * A party member's answer to the leader's fast travel (the partyTravel event): yes moves them next to the leader.
   */
  answerPartyTravel(travel: boolean): void;

  /**
   * A party member's answer to another's load door (the partyDoor event): yes moves them to where the door leads.
   */
  answerPartyDoor(follow: boolean): void;

  /** Ask a party member to come to this player; they are asked first. */
  summonPlayer(playerId: number): void;

  /** Open a trade with a party member; the answer comes as trade events, and tradeInventory lists what can be offered. */
  tradeStart(playerId: number): void;

  /** This side's whole offer in the open trade: "index:count" pairs, indices into the last tradeInventory, comma separated. */
  tradeOffer(picks: string): void;

  /** Confirm the trade as it stands; the server moves the items once both sides have. */
  tradeConfirm(): void;

  /** Cancel the open trade. */
  tradeCancel(): void;

  /** This player's answer to a party member's summons (the partySummon event). */
  answerPartySummon(summonerId: number, accept: boolean): void;

  /** The party leader's quest sharing for their party: off, or the kinds shared (a SharedQuests mask). */
  setPartyQuestSharing(enabled: boolean, types: number): void;

  /** Lists the running quests this player can offer the party; the answer comes as a shareableQuests event. */
  listShareableQuests(): void;

  /** Offers one of this player's quests (an id from shareableQuests) to the party. */
  shareQuest(questId: number): void;

  /** This player's answer to a party member's quest offer (the questShareOffer event). */
  answerQuestShare(questId: number, accept: boolean): void;

  /** Whether to take the party leader's progress in the shared quests (the questCatchUp event). */
  answerQuestCatchUp(take: boolean): void;

  /** Takes the party leader's stages of the quests the last questDesync event named. */
  repairQuestDesync(): void;

  /** Whether other players' pings set a waypoint in this game. */
  setPingMarkers(enabled: boolean): void;

  /** Whether the party bar is shown: the game works out members' distances only while it is. */
  setPartyBar(enabled: boolean): void;

  /** Whether the performance overlay is shown: the game sends perfData only then. */
  setPerfOverlay(enabled: boolean): void;

  /**
   * Disconnect from server or cancel connection.
   */
  disconnect(): void;

  /**
   * Reveal other players in the immediate area.
   */
  revealPlayers(): void;

  /**
   * Send message to server.
   */
  sendMessage(type: number, message: string): void;

  /**
   * Send a request to the server for changing the in-game time.
   */
  setTime(hours: number, minutes: number): void;

  /**
   * Ask the server to make the local player's character wave at everyone.
   */
  wave(): void;

  /**
   * Deactivate UI and release control.
   */
  deactivate(): void;

  /**
   * Teleport to given player
   *
   * @param playerId Id of the player to which the requester should be teleported to
   */
  teleportToPlayer(playerId: number): void;

  /**
   * Reconnect the client.
   */
  reconnect(): void;

  /**
   * Launch a party.
   */
  launchParty(): void;

  /**
   * Send a party invite to player with player id.
   *
   * @param playerId Id of the player to which the invite should be sent.
   */
  createPartyInvite(playerId: number): void;

  /**
   * Accept a party invite.
   *
   * @param inviterId Id of the player who sent the invite.
   */
  acceptPartyInvite(inviterId: number): void;

  /**
   * As a party leader, kick a member from the party.
   *
   * @param playerId Id of the player who gets kicked.
   */
  kickPartyMember(playerId: number): void;

  /**
   * Leave the currently joined party.
   */
  leaveParty(): void;

  /**
   * As a party leader, make someone else the leader.
   *
   * @param playerId Id of the new leader.
   */
  changePartyLeader(playerId: number): void;

  /**
   * Open the play guide on the wiki in the default browser.
   */
  openPlayGuide(): void;

  /**
   * Open a Nexus Mods page in the default browser; other addresses are refused.
   * @param url An https://www.nexusmods.com/ address.
   */
  openUrl(url: string): void;
}
