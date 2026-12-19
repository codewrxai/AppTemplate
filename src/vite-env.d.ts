/// <reference types="vite/client" />

/** Environment variables the template reads (set them in `.env` files or the host's settings). */
interface ImportMetaEnv {
  /** "true" or "false": turns CODEWRX sign-in on or off for this build (see src/config/codewrx.ts). */
  readonly ENABLED_CODEWRX_SIGN_IN?: string;
}
