import { createTheme, type Theme } from '@mui/material/styles';

const ramps = {
  charcoal: { 50: '#f7f7f6', 100: '#efefed', 200: '#e2e2df', 300: '#c9c9c5', 400: '#9b9b96', 500: '#6e6e6a', 600: '#4d4d4a', 700: '#363634', 800: '#242423', 900: '#171716', 950: '#0f0f0e' },
  saffron: { 100: '#fdebd6', 300: '#f5b36b', 500: '#d9761c', 700: '#a5520b', 900: '#6b3305' },
  green: { 100: '#dcefdf', 500: '#2e7d32', 700: '#1f5a23', 300: '#7cc383' },
  amber: { 100: '#fbefd0', 500: '#b26a00', 700: '#7d4a00', 300: '#e9b44c' },
  red: { 100: '#f8dcdc', 500: '#c62828', 700: '#8e1b1b', 300: '#ef8a8a' },
  blue: { 100: '#dbe8f7', 500: '#1565c0', 700: '#0d4a8f', 300: '#7fb0e8' },
};

export function buildTheme(mode: 'light' | 'dark', textScale: number): Theme {
  const dark = mode === 'dark';
  const c = ramps.charcoal;
  return createTheme({
    palette: {
      mode,
      primary: dark
        ? { main: c[50], light: '#ffffff', dark: c[200], contrastText: c[900] }
        : { main: c[800], light: c[600], dark: c[950], contrastText: '#ffffff' },
      secondary: dark
        ? { main: ramps.saffron[300], light: ramps.saffron[100], dark: ramps.saffron[500], contrastText: c[950] }
        : { main: ramps.saffron[700], light: ramps.saffron[500], dark: ramps.saffron[900], contrastText: '#ffffff' },
      success: dark ? { main: ramps.green[300], contrastText: c[950] } : { main: ramps.green[500], dark: ramps.green[700], light: ramps.green[100] },
      warning: dark ? { main: ramps.amber[300], contrastText: c[950] } : { main: ramps.amber[500], dark: ramps.amber[700], light: ramps.amber[100] },
      error: dark ? { main: ramps.red[300], contrastText: c[950] } : { main: ramps.red[500], dark: ramps.red[700], light: ramps.red[100] },
      info: dark ? { main: ramps.blue[300], contrastText: c[950] } : { main: ramps.blue[500], dark: ramps.blue[700], light: ramps.blue[100] },
      background: dark ? { default: '#141414', paper: '#1b1b1a' } : { default: c[50], paper: '#ffffff' },
      text: dark
        ? { primary: '#f2f2f0', secondary: c[300], disabled: c[500] }
        : { primary: c[900], secondary: c[600], disabled: c[400] },
      divider: dark ? '#2e2e2c' : c[200],
      grey: c,
    },
    shape: { borderRadius: 8 },
    spacing: 8,
    typography: {
      fontFamily: '"Manrope", "Segoe UI", system-ui, sans-serif',
      fontSize: 14 * textScale,
      fontWeightRegular: 400,
      fontWeightMedium: 600,
      fontWeightBold: 700,
      h1: { fontWeight: 700, lineHeight: 1.2 },
      h2: { fontWeight: 700, lineHeight: 1.2 },
      h3: { fontWeight: 700, lineHeight: 1.2 },
      h4: { fontWeight: 700, lineHeight: 1.2, fontSize: `${1.75 * textScale}rem` },
      h5: { fontWeight: 700, lineHeight: 1.2, fontSize: `${1.35 * textScale}rem` },
      h6: { fontWeight: 600, lineHeight: 1.2, fontSize: `${1.1 * textScale}rem` },
      body1: { lineHeight: 1.5 },
      body2: { lineHeight: 1.5 },
      button: { textTransform: 'none', fontWeight: 600 },
      overline: { fontWeight: 600, letterSpacing: '0.08em' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { overflow: 'hidden', userSelect: 'none' },
          'input, textarea': { userSelect: 'text' },
        },
      },
      MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 8, transition: 'background-color 120ms, border-color 120ms, color 120ms' } },
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
      MuiTooltip: { defaultProps: { arrow: true } },
      MuiDialog: { defaultProps: { PaperProps: { variant: 'outlined' } } as object },
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    },
  });
}
