export interface ThemeColors {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  rose: string;
  roseStrong: string;
  lilac: string;
  sage: string;
  sageStrong: string;
  peach: string;
  buttonInk: string;
  skyTop: string;
  skyBottom: string;
  hill: string;
  frame: string;
  wall: string;
  stone: string;
  mortar: string;
  pot: string;
  potRim: string;
  stem: string;
  leaf: string;
  error: string;
}

export const lightColors: ThemeColors = {
  bg: '#FFFFFF',
  surface: '#F4F7F5',
  ink: '#1F2E28',
  muted: '#60706A',
  line: '#DDE6E1',
  rose: '#D2ECD9',
  roseStrong: '#48A371',
  lilac: '#DCEFFB',
  sage: '#D4ECDD',
  sageStrong: '#2F7D57',
  peach: '#F7E7C8',
  buttonInk: '#1F2E28',
  skyTop: '#BDE3FA',
  skyBottom: '#F7FCFF',
  hill: '#BCE4C2',
  frame: '#FFFFFF',
  wall: '#F3F5F4',
  stone: '#F5F2EA',
  mortar: '#EADFCE',
  pot: '#D99E76',
  potRim: '#C7875E',
  stem: '#529946',
  leaf: '#6FBF5C',
  error: '#C94A5A',
};

export const darkColors: ThemeColors = {
  bg: '#10221E',
  surface: '#1A302B',
  ink: '#E8F3F0',
  muted: '#9FB6B0',
  line: '#2E4741',
  rose: '#BA6D83',
  roseStrong: '#E28FA6',
  lilac: '#8EBEE2',
  sage: '#73B390',
  sageStrong: '#9EDDD0',
  peach: '#E0C28B',
  buttonInk: '#1F3340',
  skyTop: '#1D3552',
  skyBottom: '#4A6D8E',
  hill: '#2F5A45',
  frame: '#C4CCD4',
  wall: '#263834',
  stone: '#9A968E',
  mortar: '#8C8175',
  pot: '#D9A27A',
  potRim: '#C98A63',
  stem: '#68AC55',
  leaf: '#7EC866',
  error: '#F08CA7',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 26,
  pill: 999,
} as const;

export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  return {
    colors: lightColors,
    isDark: false,
  };
}
