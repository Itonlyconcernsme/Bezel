import { DEFAULT_CONFIG } from '../engine/presets.js';

const SETTINGS_KEY = 'bezel-settings-v1';
const PRESETS_KEY = 'bezel-presets-v1';

const PERSISTABLE_KEYS = [
  'padding',
  'borderRadius',
  'shadow',
  'scale',
  'inset',
  'backgroundId',
  'customColor',
  'grain',
  'aspectRatio',
  'frameStyle',
  'windowTitle',
  'browserUrl',
  'watermarkEnabled',
  'watermarkText',
  'watermarkPosition',
  'exportFormat',
  'exportQuality',
  'exportScale',
];

export function extractStyleSnapshot(config) {
  const snapshot = {};
  for (const key of PERSISTABLE_KEYS) {
    if (key in config) {
      snapshot[key] = config[key];
    }
  }
  // Custom uploaded background images are ephemeral object URLs and cannot persist
  if (snapshot.backgroundId === 'custom-image') {
    snapshot.backgroundId = DEFAULT_CONFIG.backgroundId;
  }
  return snapshot;
}

export function loadSavedConfig() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_CONFIG;

    const merged = { ...DEFAULT_CONFIG };
    for (const key of PERSISTABLE_KEYS) {
      if (parsed[key] !== undefined && parsed[key] !== null) {
        merged[key] = parsed[key];
      }
    }
    if (merged.backgroundId === 'custom-image') {
      merged.backgroundId = DEFAULT_CONFIG.backgroundId;
    }
    return merged;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config) {
  try {
    const snapshot = extractStyleSnapshot(config);
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function loadUserPresets() {
  try {
    const raw = window.localStorage.getItem(PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && typeof item.id === 'string' && typeof item.name === 'string' && item.style
    );
  } catch {
    return [];
  }
}

export function saveUserPresets(presets) {
  try {
    window.localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage quota or private mode errors
  }
}
