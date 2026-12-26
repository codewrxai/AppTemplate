"use client";

import { useEffect, useState } from "react";
import { babylonLogo, spinnerLogo, DOWNLOADING_TEXT, PLATFORM_NAME } from "./loading";
import GameManager from "../babylon/globals";
import { SceneManager } from "@babylonjs-toolkit/next/scenemanager";
import "./splash.css";

/** What the splash reads from an "OnLoadProgress" message: its text (the bar follows the toolkit's overall progress). */
type AssetProgressMessage = {
  message?: string;
};

/** Scene loader status from the toolkit runtime (SceneManager.OnLoaderStatusObservable): asset preloader counts, terrain build stages, splash status text. */
type LoaderStatus = {
  status: string | null;
  details: string | null;
  progress: number | null;
  state: number;
};

/** "LOADING TERRAIN TEXTURES" → "Loading terrain textures" (the runtime posts the engine.html loader's upper case). */
const toSentenceCase = (text: string): string => {
  if (text == null || text === "" || text !== text.toUpperCase()) return text;
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

/**
 * The splash over the canvas while a scene loads. It takes over from the preloader without anything moving, and its bar
 * goes from 0 to 100 once, following the toolkit's overall progress. All motion is CSS; progress arrives as events.
 */
function SplashScreen() {
  const [statusText, setStatusText] = useState<string>("Loading Scene ...");
  const [detailsText, setDetailsText] = useState<string>(DOWNLOADING_TEXT);
  // The bar's whole percent (0-100): kept as the shown integer so React skips the re-render when a progress event does
  // not change what the bar shows
  const [progressPercent, setProgressPercent] = useState<number>(0);
  useEffect(() => {
    // The toolkit owns the status line and the bar for the whole load. Its progress is one overall value from the download
    // to the reveal, so it is the only one the bar shows: the scene file's own download percent reaches 100 long before
    // the load is done, and showing it too made the bar jump ahead and start over.
    (SceneManager as any).HostDefersSceneStatus = true;
    let hasToolkitStatus: boolean = false;
    // 1. status text from the scene viewer and GameManager.PostProgressStatus, until the toolkit reports
    const onLoadProgress = (data: AssetProgressMessage): void => {
      if (data?.message == null || hasToolkitStatus) return;
      setStatusText(data.message);
    };
    GameManager.EventBus.OnMessage<AssetProgressMessage>("OnLoadProgress", onLoadProgress);
    // 2. the toolkit's report of the whole load; the bar only ever moves forward
    const loaderStatus: any = (SceneManager as any).OnLoaderStatusObservable;
    const observer: any = (loaderStatus != null) ? loaderStatus.add((data: LoaderStatus) => {
      if (data == null) return;
      if (data.status != null && data.status !== "") {
        hasToolkitStatus = true;
        setStatusText(toSentenceCase(data.status));
      }
      if (data.details != null) setDetailsText(toSentenceCase(data.details));
      if (typeof data.progress === "number" && isFinite(data.progress)) {
        const reportedPercent: number = Math.round(Math.max(0, Math.min(1, data.progress)) * 100);
        setProgressPercent((shownPercent: number) => Math.max(shownPercent, reportedPercent));
      }
    }) : null;
    return () => {
      GameManager.EventBus.RemoveHandler("OnLoadProgress", onLoadProgress);
      if (loaderStatus != null && observer != null) loaderStatus.remove(observer);
    };
  }, []);

  // The toolkit runtime finds, updates and fades this splash through its xbabylonjs* element ids: keep them.
  return (
    <div className="splash" id="xbabylonjsSplashScreen">
      <img id="xbabylonjsLoadingImage" className="splash-logo-image" src={babylonLogo} width={180} height={208} decoding="sync" alt={`${PLATFORM_NAME} logo`} />
      <div className="splash-spinner-frame">
        <img id="xbabylonjsLoadingSpinner" className="splash-spinner" src={spinnerLogo} width={320} height={320} decoding="sync" alt="" />
      </div>
      <div
        className="splash-status"
        id="xbabylonjsLoadingTextDiv"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        aria-valuetext={statusText}
      >
        <div className="splash-status-text">{statusText}</div>
        <div className="splash-progress">
          {/* scaled, never resized: a progress update re-lays out nothing */}
          <div className="splash-progress-fill" style={{ transform: `scaleX(${progressPercent / 100})` }} />
        </div>
      </div>
      <div className="splash-corner" id="xbabylonjsStatusTextDiv">{detailsText}</div>
    </div>
  );
}

export default SplashScreen;
