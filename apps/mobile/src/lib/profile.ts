// The player of the installable app. That build (EXPO_PUBLIC_LEONIDA_FRESH=1, see package.json export:app)
// starts empty: no progress until the player goes through the first-run setup (/bienvenida) and tells the app
// who they are, where they play and how far into the story they are. The demo builds keep Neon_Gator.
//
// The profile is read before the first screen draws (synchronously on the web, where the app is installed
// from), so the setup never flashes over Home or the other way round.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export const FRESH = process.env.EXPO_PUBLIC_LEONIDA_FRESH === '1';

export const PLATFORMS = ['PS5', 'Xbox Series X|S'] as const;
export type Console = (typeof PLATFORMS)[number];

/** later: they skipped the map step; done: they went through it (or closed the reminder). */
export type MapSetup = 'later' | 'done';
export interface Profile {
  gamertag: string;
  platform: Console;
  edition: 'standard' | 'ultimate';
  /** Story missions already done (0 to 90). */
  done: number;
  mapSetup: MapSetup;
  /** When the setup was finished (ISO). */
  since: string;
}

const KEY = 'leonida-profile';
export const BLANK: Pick<Profile, 'gamertag' | 'platform' | 'edition' | 'done'> = { gamertag: 'Player', platform: 'PS5', edition: 'standard', done: 0 };

function parse(s: string | null): Profile | null {
  if (!s) return null;
  try {
    const p = JSON.parse(s);
    return p && typeof p.gamertag === 'string' ? { ...BLANK, mapSetup: 'later', since: new Date().toISOString(), ...p } : null;
  } catch { return null; }
}

function readSync(): Profile | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try { return parse(window.localStorage.getItem(KEY)); } catch { return null; }
}

let profile: Profile | null = FRESH ? readSync() : null;
let ready = Platform.OS === 'web' || !FRESH;
const listeners = new Set<() => void>();
const changed: ((p: Profile | null) => void)[] = [];

/** The client listens here to rebuild the simulated backend for the new player. */
export function onProfileData(fn: (p: Profile | null) => void) { changed.push(fn); }
export const currentProfile = () => profile;

function emit() { listeners.forEach((l) => l()); }

/** Saves the profile. Story, name, console or edition changes rebuild the player's data. */
export function saveProfile(next: Profile | null) {
  const before = profile;
  profile = next;
  const key = (p: Profile | null) => (p ? `${p.gamertag}|${p.platform}|${p.edition}|${p.done}` : '');
  if (key(before) !== key(next)) changed.forEach((fn) => fn(next));
  if (next) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  else AsyncStorage.removeItem(KEY).catch(() => {});
  emit();
}

export function useProfile() {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    if (!ready) {
      AsyncStorage.getItem(KEY).then((s) => {
        ready = true;
        const p = parse(s);
        if (p) saveProfile(p); else emit();
      }).catch(() => { ready = true; emit(); });
    }
    return () => { listeners.delete(l); };
  }, []);
  return { profile, ready, fresh: FRESH, needsSetup: FRESH && ready && !profile };
}
