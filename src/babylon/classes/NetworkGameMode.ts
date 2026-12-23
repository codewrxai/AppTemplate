import { ImportMeshAsync, Scene, TransformNode } from "@babylonjs/core";
import type { Camera } from "@babylonjs/core";
import {
    ColyseusTransport, GameMode, NETWORK_DEDICATED_SCENE_PROPERTY, NetDisconnectReason, NetworkNoticeBanner, NetworkRunner,
    SceneController, SceneManager, ShutdownReason,
} from "@babylonjs-toolkit/next/scenemanager";
import type { StartGameArgs, StartGameResult } from "@babylonjs-toolkit/next/scenemanager";
import { NetworkStats } from "@babylonjs-toolkit/next";
import type { GameServerConnection, MultiplayerPart } from "@codewrx/discord-game-client/multiplayer";
import type { GameClientResult } from "@codewrx/discord-game-client";
import GameManager from "../globals";
import backendSettings from "../../config/game-backend.json";

/** The local Discord Game Server (`npm run game-server`), joined while the project has no Game Backend. */
export const NETWORK_SAMPLE_SERVER_URL = "ws://localhost:2567";
/** The game id the local test server registers (`npm run game-server`, server/start-game-server.mjs GAME_ID). */
export const NETWORK_SAMPLE_GAME_ID = "app-template";
/** The session every tab joins (Shared mode, or Host / Client with `?net=host|client`); also SampleOnlineMenu's room. */
export const NETWORK_SAMPLE_SESSION = "app-template-sample";
/** The dedicated session tabs join with `?net=dedicated`; the game server hosts it on demand. */
export const NETWORK_SAMPLE_DEDICATED_SESSION = "app-template-dedicated";
/** The dedicated scene the server hosts it with (server/start-game-server.mjs DEDICATED_SCENE.name). */
export const NETWORK_SAMPLE_DEDICATED_SCENE = "babylon-sample";
/** Most players a sample session accepts. */
export const NETWORK_SAMPLE_PLAYER_COUNT = 8;
/** Folder of the exported Network Arena under `public/`, relative to the page's base URL (D7). */
export const NETWORK_SAMPLE_SCENE_FOLDER = "samples/network-arena/";
/** The exported arena level; its NetworkSettings name the player container and its project bundle loads from beside it. */
export const NETWORK_SAMPLE_SCENE_FILE = "arenalevel.gltf";
/** The arena's overhead camera, made active after the load. */
const NETWORK_SAMPLE_CAMERA_NAME = "MainCamera";
/** The arena's network settings component; the runner reads the player prefab's container from it at the start. */
const NETWORK_SETTINGS_CLASS_NAME = "TOOLKIT.NetworkSettings";
/** Query parameter the local test launcher puts the sign-in session in (development builds only). */
const DEVELOPMENT_TOKEN_QUERY_PARAMETER = "token";
/** Query parameter that picks the network topology: `host`, `client` or `dedicated`; Shared without it. */
const NETWORK_TOPOLOGY_QUERY_PARAMETER = "net";
/** The `net` value that joins the game server's dedicated session instead of the sample session. */
const DEDICATED_TOPOLOGY_VALUE = "dedicated";
/** The topology each `net` value starts; any other value (or none) starts Shared mode. */
const TOPOLOGY_GAME_MODES: ReadonlyMap<string, GameMode> = new Map<string, GameMode>([
    ["host", GameMode.Host],
    ["client", GameMode.Client],
    [DEDICATED_TOPOLOGY_VALUE, GameMode.Client],
]);

/** How this tab joins, read from the page URL. */
interface NetworkTopology {
    /** The runner's mode: Shared, Host, or Client (of a host or of the dedicated server). */
    gameMode: GameMode;
    /** True for `net=dedicated`: join the game server's dedicated session as a Client. */
    isDedicated: boolean;
    /** The session to join. */
    sessionName: string;
}

/**
 * The networked sample: the Network Arena (exported from the Babylon Toolkit exporter's Network Arena sample into
 * `public/samples/network-arena/`) plus a session on the local Discord Game Server in which every tab drives a capsule
 * with WASD or the arrow keys. By default the tabs join a Shared session and each spawns its own player; with
 * `?net=host` one tab hosts and spawns a player for everyone, and `?net=client` tabs join it; with `?net=dedicated` the
 * tabs join the game server's dedicated session as clients, and the server — running the same scene and project bundle
 * headless — spawns every player and moves it from its input. The arena's own `ArenaLauncher` (in the project bundle)
 * owns input, spawning and despawning; this game mode loads the scene, starts the runner and reports its state. F8
 * toggles the network stats overlay, and a notice banner reports a lost connection. Open it with
 * `/play?mode=NetworkGameMode` after `npm run game-server`. When the project has a Game Backend
 * (`src/config/gameClient.ts`), the server address, the game ID and the player's token come from the Discord Game
 * Client's multiplayer hand-over instead of the local server and the address bar.
 */
export class NetworkGameMode extends SceneController {
    /** The runner of the session; null before `createScene` connects and after the player left. */
    private runner: NetworkRunner | null = null;
    /** The Discord Game Client's multiplayer part; null while the project has no Game Backend (then the local server is joined). */
    private gameClientMultiplayer: MultiplayerPart | null = null;
    /** True once the player is leaving (the scene is disposed or the page is going away), so the shutdown it causes reports nothing. */
    private isShuttingDown: boolean = false;
    /**
     * Leaves the session when the tab closes or navigates away. A tab that just drops its connection keeps its seat for
     * the server's reconnect grace period (20 s), so its player would linger on the other tabs; a clean leave removes
     * it at once.
     */
    private readonly pageHideListener = (): void => { this.leaveSession(); };

    /**
     * Creates the game mode on the viewer's game mode container.
     * @param transform The container the game mode lives on.
     * @param scene The viewer's scene.
     * @param properties Host-given properties.
     * @param alias The registered name.
     */
    constructor(transform: TransformNode, scene: Scene, properties: any = {}, alias: string = "NetworkGameMode") {
        super(transform, scene, properties, alias);
    }

    /**
     * Loads the Network Arena, then joins the session and prepares the stats overlay (hidden until F8). The arena's
     * `ArenaLauncher` adopts the running runner and owns input and spawning. A failed load or join shows the notice
     * banner instead of throwing. Leaving `/play` inside the app disposes the scene without calling `destroy`, so the
     * session also ends with the scene.
     * @param _data The navigation state's `auxiliaryData` (unused).
     */
    protected async createScene(_data?: unknown): Promise<void> {
        if (this.scene.isDisposed) return; // Note: Strict mode safety
        this.scene.onDisposeObservable.addOnce(() => this.leaveSession());
        const isArenaLoaded: boolean = await this.loadArenaScene();
        if (!isArenaLoaded || this.isShuttingDown) return;
        try {
            ColyseusTransport.ClientModule = await import("@colyseus/sdk");
        } catch (importError) {
            console.error("[NetworkGameMode] @colyseus/sdk is not installed; networking needs it (npm install @colyseus/sdk).", importError);
            this.reportDisconnect("The multiplayer client is missing (npm install @colyseus/sdk).");
            return;
        }
        if (this.isShuttingDown) return;
        const topology: NetworkTopology = readNetworkTopology();
        const runner: NetworkRunner = new NetworkRunner(this.scene);
        this.runner = runner;
        window.addEventListener("pagehide", this.pageHideListener);
        this.addRunnerCallbacks(runner);
        this.gameClientMultiplayer = await loadGameClientMultiplayer();
        const connection: GameServerConnection | null = await this.readGameClientConnection();
        if (this.isShuttingDown) return;
        if (this.gameClientMultiplayer !== null && connection === null) return;
        const result: StartGameResult = await runner.startGame(createJoinArguments(topology, connection));
        if (this.isShuttingDown) {
            // The player left while joining: leaveSession left the starting runner to this point.
            await runner.shutdown();
            return;
        }
        if (!result.ok) {
            const sessionKind: string = topology.isDedicated ? "dedicated" : GameMode[topology.gameMode];
            this.reportDisconnect("Could not join the " + sessionKind + " session: " + ShutdownReason[result.shutdownReason] + " " + (result.errorMessage ?? ""));
            return;
        }
        this.gameClientMultiplayer?.setCurrentSession(topology.sessionName);
        // Show then toggle, so the overlay exists (and owns the F8 listener) but starts hidden.
        NetworkStats.show(runner);
        NetworkStats.toggle(runner);
    }

    /** Leaves the session without reporting it. */
    protected destroy(): void {
        this.leaveSession();
    }

    /**
     * Loads the exported Network Arena into this scene the way the viewer loads every exported level: the toolkit
     * records its root URL (so NetworkSettings finds the player container beside it) and auto-loads its project bundle,
     * which needs the toolkit globals first. Waits until the toolkit has created the level's script components: a runner
     * started before `NetworkSettings` exists has no player prefab to spawn. Makes the arena's camera active.
     * @returns True when the arena loaded; false when the page left meanwhile, or after reporting a failure on the notice banner.
     */
    private async loadArenaScene(): Promise<boolean> {
        try {
            await GameManager.EstablishToolkitGlobals();
            const rootUrl: string = new URL(NETWORK_SAMPLE_SCENE_FOLDER, document.baseURI).href;
            await ImportMeshAsync(NETWORK_SAMPLE_SCENE_FILE, this.scene, { meshNames: null, rootUrl: rootUrl });
            await SceneManager.WhenSceneReady(this.scene);
            if (this.isShuttingDown) return false;
            if (SceneManager.SearchForScriptComponentByName(this.scene, NETWORK_SETTINGS_CLASS_NAME) == null) {
                throw new Error("The arena's " + NETWORK_SETTINGS_CLASS_NAME + " component was not created.");
            }
            const arenaCamera: Camera | null = this.scene.getCameraByName(NETWORK_SAMPLE_CAMERA_NAME);
            if (arenaCamera != null) this.scene.activeCamera = arenaCamera;
            return true;
        } catch (loadError) {
            if (this.isShuttingDown) return false;
            console.error("[NetworkGameMode] the Network Arena sample did not load.", loadError);
            this.reportDisconnect("Could not load the Network Arena sample (" + NETWORK_SAMPLE_SCENE_FOLDER + NETWORK_SAMPLE_SCENE_FILE + ").");
            return false;
        }
    }

    /**
     * Reports a lost or ended session. Spawning, despawning and input belong to the arena's `ArenaLauncher` (D11), so
     * only the shutdown and disconnect callbacks live here. Added before `startGame`.
     * @param runner The runner, not started yet.
     */
    private addRunnerCallbacks(runner: NetworkRunner): void {
        runner.addCallbacks({
            onShutdown: (_runner: NetworkRunner, reason: ShutdownReason) => this.reportDisconnect("The network session ended (" + ShutdownReason[reason] + ")."),
            onDisconnectedFromServer: (_runner: NetworkRunner, reason: NetDisconnectReason) => this.reportDisconnect("Disconnected from the game server (" + NetDisconnectReason[reason] + ")."),
        });
    }

    /**
     * Removes the stats overlay and shuts the runner down (a clean leave), without reporting a disconnect. Tells the
     * Discord Game Client the player is in no room, so its next `checkJoin` allows another. A runner that is still
     * joining is left to `createScene`, which shuts it down once it is connected: a shutdown during the join drops the
     * connection's handle, and the runner then runs on in the session. Safe to call again.
     */
    private leaveSession(): void {
        this.isShuttingDown = true;
        window.removeEventListener("pagehide", this.pageHideListener);
        NetworkStats.hide();
        if (this.runner?.isRunning) void this.runner.shutdown();
        this.runner = null;
        this.gameClientMultiplayer?.setCurrentSession(null);
    }

    /**
     * Asks the Discord Game Client for the game server's address, the game ID and the player's token. A refusal (signed
     * out, or no game server set up) is shown on the notice banner.
     * @returns The connection; null when the project has no Game Backend, or when the client refused (already shown).
     */
    private async readGameClientConnection(): Promise<GameServerConnection | null> {
        if (this.gameClientMultiplayer === null) return null;
        const answer: GameClientResult<GameServerConnection> = await this.gameClientMultiplayer.connection();
        if (answer.status === "ok") return answer.value;
        this.reportDisconnect("Could not join the session: " + answer.message);
        return null;
    }

    /**
     * Tells the player the session is gone: a console warning and the notice banner. Silent while the game mode shuts
     * the session down itself (leaving the page).
     * @param text The notice to show.
     */
    private reportDisconnect(text: string): void {
        if (this.isShuttingDown || this.scene == null) return;
        console.warn("[NetworkGameMode] " + text);
        const nowMilliseconds: number = Date.now();
        NetworkNoticeBanner.show(this.scene, {
            noticeId: "sample-disconnect-" + nowMilliseconds,
            text,
            severity: "warning",
            countdownSeconds: null,
            sentAtMilliseconds: nowMilliseconds,
        });
    }
}

/**
 * Builds the `startGame` arguments of this tab's join: the server URL, the sign-in, the topology and the session. A
 * dedicated join also names the dedicated scene, so the server hosts the session on demand.
 * @param topology How this tab joins.
 * @param connection The Discord Game Client's hand-over (server address, game ID, player token), or null to join the local
 *     server with the development token from the address bar.
 * @returns The start arguments.
 */
function createJoinArguments(topology: NetworkTopology, connection: GameServerConnection | null): StartGameArgs {
    const joinArguments: StartGameArgs = {
        gameMode: topology.gameMode,
        sessionName: topology.sessionName,
        playerCount: NETWORK_SAMPLE_PLAYER_COUNT,
        gameId: connection?.gameId ?? NETWORK_SAMPLE_GAME_ID,
        authToken: connection?.authToken ?? readDevelopmentAuthToken() ?? undefined,
        config: { serverUrl: connection?.serverUrl ?? NETWORK_SAMPLE_SERVER_URL },
    };
    if (!topology.isDedicated) return joinArguments;
    return { ...joinArguments, sessionProperties: { [NETWORK_DEDICATED_SCENE_PROPERTY]: NETWORK_SAMPLE_DEDICATED_SCENE } };
}

/**
 * Loads the Discord Game Client's multiplayer part, only when the project has a Game Backend (`src/config/game-backend.json`
 * has a game ID), so a game without one never downloads the client.
 * @returns The part of the game's one client, or null without a Game Backend.
 */
async function loadGameClientMultiplayer(): Promise<MultiplayerPart | null> {
    if (!backendSettings.gameId) return null;
    const [{ gameClient }, { multiplayer }] = await Promise.all([
        import("../../config/gameClient"),
        import("@codewrx/discord-game-client/multiplayer"),
    ]);
    return gameClient === null ? null : multiplayer(gameClient);
}

/**
 * Reads which topology the page URL asks for.
 * @returns Host or Client of the sample session for `net=host` / `net=client`, Client of the dedicated session for
 *     `net=dedicated`, else Shared.
 */
function readNetworkTopology(): NetworkTopology {
    const topologyValue: string | null = new URL(window.location.href).searchParams.get(NETWORK_TOPOLOGY_QUERY_PARAMETER);
    const mappedGameMode: GameMode | undefined = topologyValue === null ? undefined : TOPOLOGY_GAME_MODES.get(topologyValue);
    const gameMode: GameMode = mappedGameMode ?? GameMode.Shared;
    const isDedicated: boolean = topologyValue === DEDICATED_TOPOLOGY_VALUE;
    const sessionName: string = isDedicated ? NETWORK_SAMPLE_DEDICATED_SESSION : NETWORK_SAMPLE_SESSION;
    return { gameMode, isDedicated, sessionName };
}

/**
 * Reads the sign-in session the local test launcher (`npm run game-server`) put in the page URL. Only development
 * builds read it, so a production page never takes a token from its address.
 * @returns The session token, or null in production builds or when the URL has none.
 */
function readDevelopmentAuthToken(): string | null {
    if (!import.meta.env.DEV) return null;
    return new URL(window.location.href).searchParams.get(DEVELOPMENT_TOKEN_QUERY_PARAMETER);
}

SceneManager.RegisterClass("NetworkGameMode", NetworkGameMode);
