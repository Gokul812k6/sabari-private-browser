import { Box, CssBaseline, Snackbar, ThemeProvider, useMediaQuery } from '@mui/material';
import { useMemo } from 'react';
import { BrowserScreen } from './browser/BrowserScreen';
import { NavRail } from './components/NavRail';
import { StatusBar } from './components/StatusBar';
import { TopBar } from './components/TopBar';
import { WebLaunchScreen } from './browser/WebLaunchScreen';
import { DiagnosticsPage } from './diagnostics/DiagnosticsPage';
import { SidePanel } from './diagnostics/SidePanel';
import { useApp } from './lib/app-state';
import { BookingPage } from './pages/BookingPage';
import { Dashboard } from './pages/Dashboard';
import { Onboarding } from './pages/Onboarding';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';
import { buildTheme } from './theme';

function Shell() {
  const { api, section, preferences, message, notify } = useApp();
  const web = api.platform === 'web';
  const main = (() => {
    switch (section) {
      case 'browser':
        return web ? <WebLaunchScreen /> : <BrowserScreen />;
      case 'dashboard':
        return <Dashboard />;
      case 'booking':
        return <BookingPage />;
      case 'reminders':
        return <RemindersPage />;
      case 'diagnostics':
        return <DiagnosticsPage />;
      case 'settings':
        return <SettingsPage />;
    }
  })();

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      {preferences.onboarded ? (
        <>
          <TopBar />
          <Box sx={{ flex: 1, display: 'flex', minHeight: 0 }}>
            <NavRail />
            <Box component="main" sx={{ flex: 1, display: 'flex', minWidth: 0 }}>
              {main}
            </Box>
            {section === 'browser' && preferences.panelOpen && !preferences.simpleMode && !web && <SidePanel />}
          </Box>
        </>
      ) : (
        <Onboarding />
      )}
      <StatusBar />
      <Snackbar
        open={Boolean(message)}
        message={message}
        autoHideDuration={4000}
        onClose={() => notify(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 48 } }}
      />
    </Box>
  );
}

export function App() {
  const { preferences } = useApp();
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const mode = preferences.theme === 'system' ? (prefersDark ? 'dark' : 'light') : preferences.theme;
  const theme = useMemo(() => buildTheme(mode, preferences.textScale), [mode, preferences.textScale]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Shell />
    </ThemeProvider>
  );
}
