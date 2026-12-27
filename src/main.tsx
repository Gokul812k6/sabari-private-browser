import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import { CssBaseline, Stack, ThemeProvider, Typography } from '@mui/material';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppProvider } from './lib/app-state';
import { createWebApi } from './lib/web-api';
import { buildTheme } from './theme';

const root = createRoot(document.getElementById('root')!);

function Message({ title, body }: { title: string; body: string }) {
  return (
    <ThemeProvider theme={buildTheme('light', 1.1)}>
      <CssBaseline />
      <Stack spacing={2} sx={{ alignItems: 'center', justifyContent: 'center', height: '100vh', p: 4, textAlign: 'center' }}>
        <Typography variant="h4">{title}</Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 520 }}>
          {body}
        </Typography>
      </Stack>
    </ThemeProvider>
  );
}

async function boot() {
  const api = window.sabari ?? createWebApi();
  try {
    const preferences = await api.preferences.get();
    root.render(
      <StrictMode>
        <AppProvider api={api} initial={preferences}>
          <App />
        </AppProvider>
      </StrictMode>,
    );
  } catch {
    root.render(<Message title="Sabari Private Browser" body="Could not load your settings. Please reload the page or reopen the app." />);
  }
}

void boot();
