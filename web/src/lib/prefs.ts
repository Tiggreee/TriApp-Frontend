import { useCallback, useState } from 'react';
import { readJSON, writeJSON } from './storage';

const KEY = 'triapp:v1';

export interface Prefs {
  name: string;
  acc: string;
  bg: number;
  /** Indexes of the saved daily tips. */
  saved: number[];
  recent: string[];
}

const DEFAULTS: Prefs = { name: 'Renata', acc: 'avatar', bg: 0, saved: [], recent: [] };

function load(): Prefs {
  const stored = readJSON<Partial<Prefs> | null>(KEY, null);
  // Searches made before the redesign lived under their own key.
  return { ...DEFAULTS, recent: readJSON<string[]>('music-history', []).slice(0, 6), ...stored };
}

export function usePrefs() {
  const [prefs, setPrefs] = useState(load);

  const update = useCallback((patch: Partial<Prefs>) => {
    setPrefs((current) => {
      const next = { ...current, ...patch };
      writeJSON(KEY, next);
      return next;
    });
  }, []);

  return [prefs, update] as const;
}
