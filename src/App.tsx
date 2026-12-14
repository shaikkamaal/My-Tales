import { Suspense, lazy, type ComponentType } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { LibraryProvider } from './context/LibraryContext';
import { ScreenplayProvider } from './context/ScreenplayContext';
import { ConnectionsProvider } from './context/ConnectionsContext';
import { ScannerProvider } from './context/ScannerContext';
import { APP_SPACES, SETTINGS_SPACE } from './config/navigation';
import { FireDragonIntro } from './components/intro/FireDragonIntro';
import { ThemeTransitionOverlay } from './components/themes/ThemeTransitionOverlay';
import { QuickCaptureModal } from './components/library/QuickCaptureModal';
import { PageScannerModal } from './components/scanner/PageScannerModal';
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { DashboardPage } from './pages/DashboardPage';

const CHUNK_RETRY_KEY = 'my-tales:chunk-retry';

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const mod = await factory();
      try {
        window.sessionStorage.removeItem(CHUNK_RETRY_KEY);
      } catch {
        // Ignore sessionStorage errors.
      }
      return mod;
    } catch (firstErr) {
      // Retry the dynamic import once for transient dev/network hiccups
      try {
        const retried = await factory();
        return retried;
      } catch (secondErr) {
        // If a deployed bundle updated mid-session, reload once safely
        try {
          const alreadyRetried = window.sessionStorage.getItem(CHUNK_RETRY_KEY) === '1';
          if (!alreadyRetried) {
            window.sessionStorage.setItem(CHUNK_RETRY_KEY, '1');
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
        } catch {
          // Ignore sessionStorage errors.
        }
        throw secondErr ?? firstErr;
      }
    }
  });
}

const LibraryPage = lazyWithRetry(() =>
  import('./pages/LibraryPage').then((m) => ({ default: m.LibraryPage }))
);
const WritingStudioPage = lazyWithRetry(() =>
  import('./pages/WritingStudioPage').then((m) => ({ default: m.WritingStudioPage }))
);
const ScreenplayStudioPage = lazyWithRetry(() =>
  import('./pages/ScreenplayStudioPage').then((m) => ({ default: m.ScreenplayStudioPage }))
);
const ThemeGalleryPage = lazyWithRetry(() =>
  import('./pages/ThemeGalleryPage').then((m) => ({ default: m.ThemeGalleryPage }))
);
const ConnectionsPage = lazyWithRetry(() =>
  import('./pages/ConnectionsPage').then((m) => ({ default: m.ConnectionsPage }))
);
const LearnPage = lazyWithRetry(() =>
  import('./pages/LearnPage').then((m) => ({ default: m.LearnPage }))
);
const SpacePreviewPage = lazyWithRetry(() =>
  import('./pages/SpacePreviewPage').then((m) => ({ default: m.SpacePreviewPage }))
);
const SettingsPage = lazyWithRetry(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

function RoutedContent() {
  const location = useLocation();
  const plannedSpaces = APP_SPACES.filter((space) => space.status === 'planned');

  return (
    <ErrorBoundary resetKey={location.pathname}>
      <Suspense
        fallback={
          <div className="route-loading" role="status" aria-live="polite">
            Opening creative space…
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/studio" element={<WritingStudioPage />} />
          <Route path="/studio/:entryId" element={<WritingStudioPage />} />
          <Route path="/screenplay" element={<ScreenplayStudioPage />} />
          <Route path="/screenplay/:scriptId" element={<ScreenplayStudioPage />} />
          <Route path="/themes" element={<ThemeGalleryPage />} />
          <Route path="/connections" element={<ConnectionsPage />} />
          <Route path="/learn" element={<LearnPage />} />

          {/* Modular routes for any remaining planned spaces */}
          {plannedSpaces.map((space) => (
            <Route
              key={space.id}
              path={space.path}
              element={<SpacePreviewPage space={space} />}
            />
          ))}

          <Route path={SETTINGS_SPACE.path} element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export function App() {
  return (
    <SettingsProvider>
      <LibraryProvider>
        <ScreenplayProvider>
          <ConnectionsProvider>
            <ScannerProvider>
              <BrowserRouter basename={import.meta.env.BASE_URL}>
                <FireDragonIntro />
                <ThemeTransitionOverlay />
                <QuickCaptureModal />
                <PageScannerModal />
                <AppShell>
                  <RoutedContent />
                </AppShell>
              </BrowserRouter>
            </ScannerProvider>
          </ConnectionsProvider>
        </ScreenplayProvider>
      </LibraryProvider>
    </SettingsProvider>
  );
}

export default App;
