import { useRef, useState, type CSSProperties } from 'react';
import { babylonLogo, PLATFORM_COLOR } from '../chrome/loading';
import { useUnifiedNavigation } from '../babylon/system/platform';
import { ContentInstallPanel, useContentInstaller } from '../chrome/content-installer';
import { underConstructionUrl } from '../config/underConstruction';
import './Home.css'

/** Hands the platform's color to Home.css, which is the same file in every starter. */
const PLAY_BUTTON_STYLE = { '--platform-color': PLATFORM_COLOR } as CSSProperties;

function Home() {

  const { navigate } = useUnifiedNavigation();
  const { state: installerState } = useContentInstaller();
  const downloadDialogRef = useRef<HTMLDialogElement | null>(null);
  const [isDownloadDialogOpen, setDownloadDialogOpen] = useState<boolean>(false);
  // The Download button appears only while the content installer runs (VITE_CONTENT_INSTALLER=on and supported here).
  const showDownloadControls: boolean = installerState != null && installerState.availability !== 'disabled';
  const downloadButtonLabel: string = installerState?.everythingInstalled === true ? 'Downloaded ✓' : 'Download';

  /** Opens the Download Game Data dialog as a modal (Escape closes it). */
  const openDownloadDialog = (): void => {
    downloadDialogRef.current?.showModal();
    setDownloadDialogOpen(true);
  };
  /** Closes the Download Game Data dialog (a running download keeps going). */
  const closeDownloadDialog = (): void => {
    downloadDialogRef.current?.close();
  };

  const handleButtonClick = () => {
    navigate('/play', {
      gameMode: 'UnderConstruction',
      sceneUrl: underConstructionUrl('underconstruction.gz.glb'),
    });
  };

  return (
    <div id="splash">
      <main className="splash-center">
        <a href="https://babylonjs.com" target="_blank">
          <img src={babylonLogo} className="splash-logo" alt="Babylon logo" />
        </a>
        <button type="button" className="splash-play" style={PLAY_BUTTON_STYLE} onClick={handleButtonClick}>
          <span className="splash-play-icon" aria-hidden="true">
            <svg viewBox="0 0 18 20"><path d="M1.5 1.2v17.6L17 10z" /></svg>
          </span>
          PLAY
        </button>
      </main>
      {showDownloadControls && (
        <section className="splash-download" aria-label="Game data">
          <button type="button" className="splash-download-button" aria-haspopup="dialog" onClick={openDownloadDialog}>
            {downloadButtonLabel}
          </button>
          <dialog className="splash-download-dialog" aria-label="Download Game Data" ref={downloadDialogRef} onClose={() => setDownloadDialogOpen(false)}>
            {isDownloadDialogOpen && <ContentInstallPanel onClose={closeDownloadDialog} />}
          </dialog>
        </section>
      )}
    </div>
  )
}

export default Home;
