import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DefaultBabylonPreloader } from './chrome/loading';
import { ReactRouterNavAdapter } from './routing/adapter';
import { CodewrxBadge } from './chrome/codewrx-badge';
import Home from './pages/Home';
import { ContentInstallerProvider, ContentInstallOffer, ContentUpdateToast } from './chrome/content-installer';
import { CONTENT_INSTALLER_OPTIONS } from './config/contentInstaller';
import { gameClient, usesCodewrxSignIn } from './config/gameClient';
import './app.css'

// Note: All babylon imports stay inside the PlayRoute lazy load chunk
const PlayRoute = lazy(() => import('./routing/router'));
// The default sign-in button and player chip load only while CODEWRX game services are on (`"enabled"` in
// src/config/game-backend.json), the game has its CODEWRX key and a Discord Game Client.
const PlayerSignIn = lazy(() => import('./components/PlayerSignIn'));
// The sample online menu loads only when the game has a Discord Game Client: with a Game Backend, or with CODEWRX
// Player Services alone (sign-in and a simple leaderboard, out of the box).
const SampleOnlineMenu = lazy(() => import('./components/SampleOnlineMenu'));

// The app must boot under ANY serving prefix: "/" in dev, but "/play/<shareId>/" when a
// published build is served by the platform. With a relative vite base (base: "./"),
// import.meta.env.BASE_URL is "./" — resolving it against the URL of the document that
// loaded us yields the real mount point at runtime ("/" in dev, "/play/<id>/" on a share).
// Passing BASE_URL straight to the router gives basename "/./", which matches nothing.
function appBasename(): string {
  return new URL(import.meta.env.BASE_URL, window.location.href).pathname;
}

function App() {
  // The content installer (off unless VITE_CONTENT_INSTALLER=on) wraps every route; its toast and installed-app
  // offer sit beside the router. The installer module itself loads with import() once the page is idle.
  return (
    <ContentInstallerProvider options={CONTENT_INSTALLER_OPTIONS}>
      <BrowserRouter basename={appBasename()}>
       <ReactRouterNavAdapter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={
            <Suspense fallback={<DefaultBabylonPreloader />}>
              <PlayRoute />
            </Suspense>
          } />
        </Routes>
        <CodewrxBadge />
        {usesCodewrxSignIn && gameClient !== null && (
          <Suspense fallback={null}><PlayerSignIn client={gameClient} /></Suspense>
        )}
        {gameClient !== null && <Suspense fallback={null}><SampleOnlineMenu /></Suspense>}
       </ReactRouterNavAdapter>
      </BrowserRouter>
      <ContentUpdateToast />
      <ContentInstallOffer />
    </ContentInstallerProvider>
  )
}

export default App
