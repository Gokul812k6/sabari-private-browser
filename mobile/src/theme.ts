import { StyleSheet } from 'react-native';

export const colors = {
  charcoal50: '#f7f7f6',
  charcoal100: '#efefed',
  charcoal200: '#e2e2df',
  charcoal400: '#9b9b96',
  charcoal600: '#4d4d4a',
  charcoal800: '#242423',
  charcoal900: '#171716',
  saffron100: '#fdebd6',
  saffron500: '#d9761c',
  saffron700: '#a5520b',
  saffron900: '#6b3305',
  green100: '#dcefdf',
  green500: '#2e7d32',
  green700: '#1f5a23',
  amber100: '#fbefd0',
  amber500: '#b26a00',
  amber700: '#7d4a00',
  red100: '#f8dcdc',
  red500: '#c62828',
  red700: '#8e1b1b',
  blue100: '#dbe8f7',
  blue500: '#1565c0',
  blue700: '#0d4a8f',
  white: '#ffffff',
};

export const palette = {
  background: colors.charcoal50,
  surface: colors.white,
  text: colors.charcoal900,
  textMuted: colors.charcoal600,
  border: colors.charcoal200,
  primary: colors.charcoal800,
  accent: colors.saffron700,
  accentSoft: colors.saffron100,
};

export const fonts = {
  regular: 'Manrope_400Regular',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
};

export const space = (n: number) => n * 8;

export const shared = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 16,
    gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
