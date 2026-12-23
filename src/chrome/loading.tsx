import babylonLogo from '../assets/babylon.png';
import spinnerLogo from '../assets/spinner.png';
import './splash.css';

/** The game platform's name, shown in the game's overlay and in the logo's alternative text. */
export const PLATFORM_NAME: string = 'BabylonJS';

/** The game platform's color, the Babylon Toolkit orange: the PLAY button on Home and the codewrx badge use it. */
export const PLATFORM_COLOR: string = '#E0684B';

/**
 * The preloader: the `Suspense` fallback shown while the /play route's code downloads. It is the splash without its
 * spinner and progress bar. The logo uses the splash's own class, so it stays exactly in place when the splash takes over.
 */
export function DefaultBabylonPreloader() {
  return (
    <div className="splash splash-preloader">
      <img className="splash-logo-image" src={babylonLogo} width={180} height={208} decoding="sync" alt={`${PLATFORM_NAME} logo`} />
      <div className="splash-corner">Downloading ...</div>
    </div>
  );
}

export { babylonLogo, spinnerLogo };
