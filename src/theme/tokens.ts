import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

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

export type ThemePresetKey =
  | 'latte'
  | 'terracotta'
  | 'monochrome'
  | 'sky'
  | 'lavender';

export interface ThemePresetInfo {
  key: ThemePresetKey;
  label: string;
  swatch: string;
  colors: ThemeColors;
}

const BASE_SCENE = {
  bg: '#FFFFFF',
  skyTop: '#BDE3FA',
  skyBottom: '#F7FCFF',
  hill: '#BCE4C2',
  frame: '#FFFFFF',
  stone: '#F5F2EA',
  mortar: '#EADFCE',
  pot: '#D99E76',
  potRim: '#C7875E',
  stem: '#529946',
  leaf: '#6FBF5C',
  error: '#C94A5A',
};

export const THEME_PRESETS: ThemePresetInfo[] = [
  {
    key: 'latte',
    label: 'Nâu Latte',
    swatch: '#8C6A4A',
    colors: {
      ...BASE_SCENE,
      surface: '#F9F6F1',
      ink: '#2C241E',
      muted: '#7A6E63',
      line: '#EAE2D6',
      rose: '#F3EAE0',
      roseStrong: '#8C6A4A',
      lilac: '#EAF3FA',
      sage: '#F3EAE0',
      sageStrong: '#6B4E35',
      peach: '#FBF0DC',
      buttonInk: '#2C241E',
      wall: '#F6F2EC',
    },
  },
  {
    key: 'terracotta',
    label: 'Đất nung',
    swatch: '#C97A54',
    colors: {
      ...BASE_SCENE,
      surface: '#FAF6F3',
      ink: '#2E231D',
      muted: '#7D6A60',
      line: '#EDE2DA',
      rose: '#F8EAE2',
      roseStrong: '#C97A54',
      lilac: '#EBF3FA',
      sage: '#F8EAE2',
      sageStrong: '#9E5636',
      peach: '#FCF0DC',
      buttonInk: '#2E231D',
      wall: '#F7F1EC',
    },
  },
  {
    key: 'monochrome',
    label: 'Đen tối giản',
    swatch: '#26292E',
    colors: {
      ...BASE_SCENE,
      surface: '#F6F7F8',
      ink: '#181A1D',
      muted: '#686D75',
      line: '#E5E7EB',
      rose: '#ECEEF1',
      roseStrong: '#26292E',
      lilac: '#EAF2FA',
      sage: '#ECEEF1',
      sageStrong: '#181A1D',
      peach: '#F9EFE0',
      buttonInk: '#181A1D',
      wall: '#F4F5F6',
    },
  },
  {
    key: 'sky',
    label: 'Xanh biển',
    swatch: '#4B84B5',
    colors: {
      ...BASE_SCENE,
      surface: '#F5F8FB',
      ink: '#1E2C3A',
      muted: '#5F7182',
      line: '#DFEAEF',
      rose: '#E8F2FA',
      roseStrong: '#4B84B5',
      lilac: '#E3F0FC',
      sage: '#E8F2FA',
      sageStrong: '#2F628F',
      peach: '#FBF1DF',
      buttonInk: '#1E2C3A',
      wall: '#F2F6FA',
    },
  },
  {
    key: 'lavender',
    label: 'Oải hương',
    swatch: '#7B6BA8',
    colors: {
      ...BASE_SCENE,
      surface: '#F8F6FB',
      ink: '#262233',
      muted: '#6E6880',
      line: '#E8E3F0',
      rose: '#EFEBF8',
      roseStrong: '#7B6BA8',
      lilac: '#EBF3FC',
      sage: '#EFEBF8',
      sageStrong: '#5B4B8A',
      peach: '#FBF1DF',
      buttonInk: '#262233',
      wall: '#F5F3F9',
    },
  },
];

export const lightColors: ThemeColors = THEME_PRESETS[0].colors;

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

const THEME_STORAGE_KEY = 'mamnho:theme_preset:v1';

interface ThemeContextValue {
  colors: ThemeColors;
  isDark: boolean;
  presetKey: ThemePresetKey;
  setPresetKey: (key: ThemePresetKey) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: lightColors,
  isDark: false,
  presetKey: 'latte',
  setPresetKey: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [presetKey, setPresetKeyState] = useState<ThemePresetKey>('latte');

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved && THEME_PRESETS.some((p) => p.key === saved)) {
          setPresetKeyState(saved as ThemePresetKey);
        }
      })
      .catch(() => {});
  }, []);

  const setPresetKey = useCallback((key: ThemePresetKey) => {
    setPresetKeyState(key);
    AsyncStorage.setItem(THEME_STORAGE_KEY, key).catch(() => {});
  }, []);

  const activePreset =
    THEME_PRESETS.find((p) => p.key === presetKey) ?? THEME_PRESETS[0];

  return React.createElement(
    ThemeContext.Provider,
    {
      value: {
        colors: activePreset.colors,
        isDark: false,
        presetKey,
        setPresetKey,
      },
    },
    children
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
