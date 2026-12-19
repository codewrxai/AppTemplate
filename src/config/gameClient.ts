import { createGameClient, type GameClient, type SignInProvider } from '@codewrx/discord-game-client';
import backendSettings from './game-backend.json';
import { ENABLED_CODEWRX_SIGN_IN } from './codewrx';

/** The settings file as the App Builder writes it: every value is public. */
interface GameBackendSettingsFile {
  gameId: string | null;
  supabaseUrl: string | null;
  publishableKey: string | null;
  gameServerUrl: string | null;
  playerServices: { gameKey: string; url: string } | null;
  signInProvider: SignInProvider | null;
}

const settings: GameBackendSettingsFile = backendSettings as GameBackendSettingsFile;

/** The game's CODEWRX Player Services settings, only while CODEWRX sign-in is on (`ENABLED_CODEWRX_SIGN_IN`). */
const playerServices: GameBackendSettingsFile["playerServices"] = ENABLED_CODEWRX_SIGN_IN
  ? settings.playerServices
  : null;

/**
 * Which Discord application signs players in: the settings file's choice, else CODEWRX's, while CODEWRX sign-in
 * is on and the game has a CODEWRX key; the developer's own otherwise (only a Game Backend can use it).
 */
const signInProvider: SignInProvider =
  playerServices !== null ? (settings.signInProvider ?? "codewrx") : "developer";

/** The game ID the client uses: the Game Backend's, else the game's CODEWRX key while CODEWRX sign-in is on. */
const gameId: string | null = settings.gameId ?? playerServices?.gameKey ?? null;

/**
 * The game's one Discord Game Client. With no Game Backend it signs players in and keeps a simple leaderboard
 * through CODEWRX Player Services while CODEWRX sign-in is on (`ENABLED_CODEWRX_SIGN_IN`). It is `null` when the
 * game has no Game Backend and CODEWRX sign-in is off, or before the App Builder wrote the game's key.
 */
export const gameClient: GameClient | null =
  gameId === null
    ? null
    : createGameClient({
        gameId,
        supabaseUrl: settings.supabaseUrl,
        publishableKey: settings.publishableKey,
        gameServerUrl: settings.gameServerUrl,
        playerServices,
        signInProvider,
      });
