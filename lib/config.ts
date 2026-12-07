import { DEFAULT_CONFIG } from './defaultData';
import { WeddingConfig } from './types';

const STORAGE_KEY = 'thiepcuoi_wedding_config';

export function getClientConfig(): WeddingConfig {
  if (typeof window === 'undefined') {
    return DEFAULT_CONFIG;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      images: { ...DEFAULT_CONFIG.images, ...(parsed.images || {}) },
      albumPhotos: Array.isArray(parsed.albumPhotos) && parsed.albumPhotos.length > 0
        ? parsed.albumPhotos
        : DEFAULT_CONFIG.albumPhotos,
      guestMap: { ...DEFAULT_CONFIG.guestMap, ...(parsed.guestMap || {}) }
    };
  } catch (err) {
    console.error('Error reading wedding config from localStorage:', err);
    return DEFAULT_CONFIG;
  }
}

export function saveClientConfig(config: WeddingConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Error saving wedding config to localStorage:', err);
  }
}
