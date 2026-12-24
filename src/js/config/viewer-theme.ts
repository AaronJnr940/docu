import type { ThemeConfig } from 'bentopdf-viewer';

export const viewerTheme: ThemeConfig = {
  light: {
    accent: {
      primary: '#3558a8',
      primaryHover: '#2a4787',
      primaryActive: '#1f3768',
      primaryLight: '#eef2ff',
      primaryForeground: '#ffffff',
    },
    interactive: {
      selected: '#eef2ff',
      focus: '#3558a8',
      focusRing: '#c7d2fe',
    },
    state: {
      info: '#3558a8',
      infoLight: '#eef2ff',
    },
  },
  dark: {
    background: {
      app: '#0f1114',
      surface: '#17191e',
      surfaceAlt: '#24272e',
      elevated: '#17191e',
      input: '#24272e',
    },
    foreground: {
      onAccent: '#ffffff',
    },
    border: {
      default: '#444444',
      subtle: '#24272e',
      strong: '#737373',
    },
    accent: {
      primary: '#3558a8',
      primaryHover: '#2a4787',
      primaryActive: '#1f3768',
      primaryLight: '#38395c',
      primaryForeground: '#ffffff',
    },
    interactive: {
      hover: '#24272e',
      active: '#444444',
      selected: '#38395c',
      focus: '#7c9bdc',
      focusRing: '#3730a3',
    },
    state: {
      info: '#7c9bdc',
      infoLight: '#38395c',
    },
    scrollbar: {
      track: '#17191e',
      thumb: '#444444',
      thumbHover: '#737373',
    },
  },
};
