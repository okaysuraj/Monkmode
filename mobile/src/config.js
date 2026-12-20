import { Platform } from 'react-native';

const DEFAULT_DEV_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

// Strip trailing slashes so endpoint paths always join cleanly.
export const API_BASE_URL = (configuredUrl || DEFAULT_DEV_API_URL).replace(/\/+$/, '');
export const API_TIMEOUT_MS = 12_000;
export const IS_CUSTOM_API_URL = Boolean(configuredUrl);

export const SESSION_MODES = [
  { id: 'deep_work', label: 'Deep Work', jp: '集中' },
  { id: 'zazen', label: 'Zazen', jp: '座禅' },
  { id: 'meditation', label: 'Meditation', jp: '瞑想' },
  { id: 'reading', label: 'Reading', jp: '読書' },
];

export const RITUAL_CATEGORIES = [
  { id: 'discipline', label: 'Discipline' },
  { id: 'meditation', label: 'Meditation' },
  { id: 'physical', label: 'Physical' },
  { id: 'craft', label: 'Craft' },
];

export const FOCUS_PRESETS = [15, 25, 45, 60, 90];
