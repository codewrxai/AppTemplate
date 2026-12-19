/** Shows the codewrx badge on the menu pages of this game. Set it to `false` to remove the badge. */
export const SHOW_CODEWRX_BADGES: boolean = true;

/**
 * The public GitHub or GitLab page of this game, for example `https://github.com/name/my-game`.
 * When it is set, the badge lets a player remix the game. Leave it empty for a private game.
 */
export const REMIX_REPOSITORY_URL: string = "";

/**
 * This game's choice for CODEWRX sign-in when the environment does not set `ENABLED_CODEWRX_SIGN_IN`.
 * CODEWRX sign-in lets players sign in with Discord and keep simple leaderboards with no Game Backend.
 * Set it to `true` to turn it on in every build of this game — the App Builder's preview and published games
 * included, because the App Builder never saves `.env` files.
 */
export const CODEWRX_SIGN_IN_DEFAULT: boolean = false;

/**
 * Reads an on/off environment value: `"true"` is on, `"false"` is off, anything else (unset, empty, a typo) is
 * the fallback.
 * @param environmentValue - The raw value from `import.meta.env`, or `undefined` when it is not set.
 * @param fallback - What to answer when the value is neither `"true"` nor `"false"`.
 * @returns Whether the switch is on.
 */
export function readOnOffSetting(environmentValue: string | undefined, fallback: boolean): boolean {
  const normalizedValue: string = (environmentValue ?? "").trim().toLowerCase();
  if (normalizedValue === "true") return true;
  if (normalizedValue === "false") return false;
  return fallback;
}

/**
 * Whether CODEWRX sign-in is on for this game: `ENABLED_CODEWRX_SIGN_IN` from the environment when it says
 * `true` or `false`, else `CODEWRX_SIGN_IN_DEFAULT`. Off, the game has no CODEWRX sign-in, no simple
 * leaderboards and no default sign-in button; a Game Backend's own sign-in is untouched.
 */
export const ENABLED_CODEWRX_SIGN_IN: boolean = readOnOffSetting(
  import.meta.env.ENABLED_CODEWRX_SIGN_IN,
  CODEWRX_SIGN_IN_DEFAULT,
);
