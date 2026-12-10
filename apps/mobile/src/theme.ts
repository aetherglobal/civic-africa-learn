import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import { useColorScheme } from 'react-native';

const palette = {
  light: {
    background: '#FFFFFF',
    text: '#0E1A15',
    primary: '#0C6E4D',
    primarySoft: '#E4F1EB',
    onPrimary: '#FFFFFF',
    muted: '#5A6560',
    border: '#DCE3DF',
    surface: '#F5F8F6',
  },
  dark: {
    background: '#0D1311',
    text: '#EBEFED',
    primary: '#3DC28A',
    primarySoft: '#14261E',
    onPrimary: '#08130E',
    muted: '#9AA39F',
    border: '#262E2B',
    surface: '#151C19',
  },
};

export type Colors = typeof palette.light;

export function useColors(): Colors {
  return palette[useColorScheme() === 'dark' ? 'dark' : 'light'];
}

export function useNavigationTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  const c = palette[dark ? 'dark' : 'light'];
  const base = dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primary,
      background: c.background,
      card: c.background,
      text: c.text,
      border: c.border,
    },
  };
}
