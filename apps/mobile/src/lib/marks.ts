// What the player marks by hand on the map: points they found that the save has not caught up with (or
// un-found), and favorites. The save's progress comes from the API; these marks sit on top of it and are
// kept on the device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'leonida-marks';
type Marks = { found: Record<string, boolean>; fav: Record<string, true> };
let marks: Marks = { found: {}, fav: {} };
let loaded = false;
const listeners = new Set<(m: Marks) => void>();

function set(next: Marks) {
  marks = next;
  listeners.forEach((l) => l(marks));
  AsyncStorage.setItem(KEY, JSON.stringify(marks)).catch(() => {});
}

/** Forgets every mark (starting the installable app over). */
export function clearMarks() { loaded = true; set({ found: {}, fav: {} }); }

export function useMarks() {
  const [m, setM] = useState(marks);
  useEffect(() => {
    listeners.add(setM);
    if (!loaded) {
      loaded = true;
      AsyncStorage.getItem(KEY).then((s) => { if (s) { try { set({ found: {}, fav: {}, ...JSON.parse(s) }); } catch {} } }).catch(() => {});
    }
    return () => { listeners.delete(setM); };
  }, []);
  const isFound = useCallback((p: { id: string; found: boolean }) => m.found[p.id] ?? p.found, [m]);
  const isFav = useCallback((id: string) => !!m.fav[id], [m]);
  const toggleFound = useCallback((p: { id: string; found: boolean }) => {
    const now = !(marks.found[p.id] ?? p.found);
    const found = { ...marks.found };
    if (now === p.found) delete found[p.id]; else found[p.id] = now;
    set({ ...marks, found });
  }, []);
  const toggleFav = useCallback((id: string) => {
    const fav = { ...marks.fav };
    if (fav[id]) delete fav[id]; else fav[id] = true;
    set({ ...marks, fav });
  }, []);
  /** Marks a whole set found or not found at once ("I have all of these"). */
  const setFound = useCallback((ps: { id: string; found: boolean }[], now: boolean) => {
    const found = { ...marks.found };
    for (const p of ps) { if (now === p.found) delete found[p.id]; else found[p.id] = now; }
    set({ ...marks, found });
  }, []);
  return { isFound, isFav, toggleFound, toggleFav, setFound, favCount: Object.keys(m.fav).length, foundCount: Object.values(m.found).filter(Boolean).length };
}
