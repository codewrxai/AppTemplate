import type { Plugin } from "vite";

/** The toolkit package's index module: evaluating it sets `window.TOOLKIT`, `window.BABYLON` and `window.PROJECT`. */
const TOOLKIT_INDEX_MODULE: RegExp = /[\\/]@babylonjs-toolkit[\\/]next[\\/]lib[\\/]index\.js$/;

/**
 * Keeps the toolkit's page globals in production builds. An exported project script bundle (the Unity exporter's
 * `<project>.js`) reads them at its top level, but the toolkit package declares `"sideEffects": false`, so a build drops
 * the statements that set them and every exported scene with a script bundle fails to load. The dev server never drops
 * them. `GameManager.EstablishToolkitGlobals` imports the module and checks the globals before a bundle runs.
 * @returns The Vite plugin (build only).
 */
export function toolkitGlobalsPlugin(): Plugin {
  return {
    name: "toolkit-globals",
    apply: "build",
    transform: {
      filter: { id: TOOLKIT_INDEX_MODULE },
      handler: () => ({ moduleSideEffects: true }),
    },
  };
}
