export const PREFS_KEY = 'marioark.prefs';

export const DEFAULT_PREFS = Object.freeze({ music: true, sfx: true });

/** Lee preferencias de un string crudo; cualquier cosa rara cae a los defaults campo por campo. */
export function parsePrefs(raw) {
  const prefs = { ...DEFAULT_PREFS };
  if (typeof raw !== 'string') return prefs;
  try {
    const data = JSON.parse(raw);
    if (data && typeof data === 'object') {
      for (const key of Object.keys(DEFAULT_PREFS)) {
        if (typeof data[key] === 'boolean') prefs[key] = data[key];
      }
    }
  } catch {
    // JSON corrupto: se usan los defaults.
  }
  return prefs;
}

/** Preferencias sobre un storage inyectado (getItem/setItem); nunca lanza si el storage falla. */
export class Preferences {
  constructor(storage) {
    this.storage = storage;
  }

  read() {
    try {
      return parsePrefs(this.storage?.getItem(PREFS_KEY));
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  set(key, value) {
    if (!(key in DEFAULT_PREFS) || typeof value !== 'boolean') return this.read();
    const prefs = { ...this.read(), [key]: value };
    try {
      this.storage?.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // storage bloqueado: la preferencia no persiste.
    }
    return prefs;
  }
}
