import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  apiBaseUrl: 'settings.apiBaseUrl',
  theme: 'settings.theme',
} as const;

export type ThemeMode = 'light' | 'dark';

export async function getApiBaseUrl(): Promise<string> {
  const v = await AsyncStorage.getItem(KEYS.apiBaseUrl);
  return v ?? 'http://localhost:8000';
}

export async function setApiBaseUrl(url: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.apiBaseUrl, url);
}

export async function getThemeMode(): Promise<ThemeMode> {
  const v = await AsyncStorage.getItem(KEYS.theme);
  return (v === 'dark' ? 'dark' : 'light') satisfies ThemeMode;
}

export async function setThemeMode(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(KEYS.theme, mode);
}

