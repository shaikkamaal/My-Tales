import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { LibraryProvider } from './context/LibraryContext';
import { ScreenplayProvider } from './context/ScreenplayContext';
import { ConnectionsProvider } from './context/ConnectionsContext';
import { APP_SPACES, SETTINGS_SPACE } from './config/navigation';
import { FireDragonIntro } from './components/intro/FireDragonIntro';
import { ThemeTransitionOverlay } from './components/themes/ThemeTransitionOverlay';
import { QuickCaptureModal } from './components/library/QuickCaptureModal';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { LibraryPage } from './pages/LibraryPage';
import { WritingStudioPage } from './pages/WritingStudioPage';
import { ScreenplayStudioPage } from './pages/ScreenplayStudioPage';
import { ThemeGalleryPage } from './pages/ThemeGalleryPage';
import { ConnectionsPage } from './pages/ConnectionsPage';
import { SpacePreviewPage } from './pages/SpacePreviewPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const plannedSpaces = APP_SPACES.filter((space) => space.status === 'planned');

  return (
    <SettingsProvider>
      <LibraryProvider>
        <ScreenplayProvider>
          <ConnectionsProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <FireDragonIntro />
              <ThemeTransitionOverlay />
              <QuickCaptureModal />
              <AppShell>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/studio" element={<WritingStudioPage />} />
                  <Route path="/studio/:entryId" element={<WritingStudioPage />} />
                  <Route path="/screenplay" element={<ScreenplayStudioPage />} />
                  <Route path="/screenplay/:scriptId" element={<ScreenplayStudioPage />} />
                  <Route path="/themes" element={<ThemeGalleryPage />} />
                  <Route path="/connections" element={<ConnectionsPage />} />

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
              </AppShell>
            </BrowserRouter>
          </ConnectionsProvider>
        </ScreenplayProvider>
      </LibraryProvider>
    </SettingsProvider>
  );
}

export default App;
