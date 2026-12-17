import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DefaultBabylonPreloader } from './chrome/loading';
import { ReactRouterNavAdapter } from './routing/adapter';
import { CodewrxBadge } from './chrome/codewrx-badge';
import Home from './pages/Home';
import { ContentInstallerProvider, ContentInstallOffer, ContentUpdateToast } from './chrome/content-installer';
import { CONTENT_INSTALLER_OPTIONS } from './config/contentInstaller';
import backendSettings from './config/game-backend.json';
import './app.css'

// Note: All babylon imports stay inside the PlayRoute lazy load chunk
const PlayRoute = lazy(() => import('./routing/router'));
// The sample online menu and the Discord Game Client load only when the project has a Game Backend.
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
        {backendSettings.gameId && <Suspense fallback={null}><SampleOnlineMenu /></Suspense>}
       </ReactRouterNavAdapter>
      </BrowserRouter>
      <ContentUpdateToast />
      <ContentInstallOffer />
    </ContentInstallerProvider>
  )
}

export default App
