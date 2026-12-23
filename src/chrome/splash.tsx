"use client";

import { useEffect, useState } from "react";
import { babylonLogo, spinnerLogo, PLATFORM_NAME } from "./loading";
import GameManager from "../babylon/globals";
import { SceneManager } from "@babylonjs-toolkit/next/scenemanager";
import "./splash.css";

type AssetProgressMessage = {
  assetName?: string;
  fileName?: string;
  rootPath?: string;
  sceneFile?: string;
  loadedBytes?: number;
  totalBytes?: number;
  percent?: number;
  aggregateLoadedBytes?: number;
  aggregateTotalBytes?: number;
  aggregatePercent?: number;
  completedAssets?: number;
  totalAssets?: number;
  overallPercent?: number;
  dependencyUrl?: string;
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

function SplashScreen() {
  const [statusText, setStatusText] = useState<string>("Loading Scene ...");
  const [detailsText, setDetailsText] = useState<string>("");
  // The bar's whole percent (0-100), or null before the first value: kept as the shown integer so React skips the re-render
  // when a progress event does not change what the bar shows (the download fires many events a second)
  const [progressPercent, setProgressPercent] = useState<number | null>(null);
  useEffect(() => {
    // the toolkit's own scene build stages (BUILDING SCENE NN%, SETTING UP SCENE) take over the status line and bar once the
    // scene file has downloaded, instead of the download percent sitting at 100% (runtime 9.29+)
    (SceneManager as any).HostDefersSceneStatus = true;
    let loaderState: number = -1;
    // 1. the scene file download (glTF + bin), posted by the scene viewer and GameManager.PostProgressStatus - until the toolkit
    // posts its own stages (a loader state from 1 on): later download events would overwrite them
    const onLoadProgress = (data: AssetProgressMessage) => {
      if (data == null || loaderState >= 1) return;
      if (data.message != null) setStatusText(data.message);
      const percent = data.overallPercent ?? data.percent;
      if (typeof percent === "number" && isFinite(percent)) setProgressPercent(Math.round(Math.max(0, Math.min(100, percent))));
    };
    GameManager.EventBus.OnMessage<AssetProgressMessage>("OnLoadProgress", onLoadProgress);
    // 2. the toolkit asset preloader that runs after the download: terrains, skins, probes, audio (runtime 9.29+)
    // terrain stages and asset counts report their own fractions while the preloader runs: the bar only moves forward
    // within one loading state and starts over when the state changes
    const loaderStatus: any = (SceneManager as any).OnLoaderStatusObservable;
    const observer: any = (loaderStatus != null) ? loaderStatus.add((data: LoaderStatus) => {
      if (data == null) return;
      if (data.status != null && data.status !== "") setStatusText(toSentenceCase(data.status));
      if (data.details != null) setDetailsText(toSentenceCase(data.details));
      if (typeof data.progress === "number" && isFinite(data.progress)) {
        const value = Math.round(Math.max(0, Math.min(1, data.progress)) * 100);
        const restart = (data.state !== loaderState);
        loaderState = data.state;
        setProgressPercent((previous) => (restart || previous == null) ? value : Math.max(previous, value));
      }
    }) : null;
    return () => {
      GameManager.EventBus.RemoveHandler("OnLoadProgress", onLoadProgress);
      if (loaderStatus != null && observer != null) loaderStatus.remove(observer);
    };
  }, []);

  const percent: number | null = progressPercent;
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
        aria-valuenow={percent ?? undefined}
        aria-valuetext={statusText}
      >
        <div className="splash-status-text">{statusText}</div>
        <div className="splash-progress">
          {/* scaled, never resized: a progress update re-lays out nothing. The key gives the determinate bar its own element,
              so it does not transition in from the indeterminate slide's last position */}
          <div
            key={(percent == null) ? "indeterminate" : "determinate"}
            className={(percent == null) ? "splash-progress-fill splash-progress-indeterminate" : "splash-progress-fill"}
            style={(percent == null) ? undefined : { transform: `scaleX(${percent / 100})` }}
          />
        </div>
      </div>
      <div className="splash-corner" id="xbabylonjsStatusTextDiv">{detailsText}</div>
    </div>
  );
}

export default SplashScreen;
