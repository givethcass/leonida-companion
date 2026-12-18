// What the player marks by hand on the map, as in the app (apps/mobile/src/lib/marks.ts): points found that
// the save has not caught up with (or un-found), and favorites. Same key and shape as the app, so in the demo
// the phone, tablet and web views share them; a change in one shows in the others.
import { useCallback, useEffect, useState } from 'react';

const KEY = 'leonida-marks';
type Marks = { found: Record<string, boolean>; fav: Record<string, true> };

function load(): Marks {
  try { const s = localStorage.getItem(KEY); if (s) return { found: {}, fav: {}, ...JSON.parse(s) }; } catch { /* private mode */ }
  return { found: {}, fav: {} };
}

let marks = load();
const listeners = new Set<(m: Marks) => void>();

function set(next: Marks) {
  marks = next;
  listeners.forEach((l) => l(marks));
  try { localStorage.setItem(KEY, JSON.stringify(marks)); } catch { /* private mode */ }
}

export function useMarks() {
  const [m, setM] = useState(marks);
  useEffect(() => {
    listeners.add(setM);
    const on = (e: StorageEvent) => { if (e.key === KEY) { marks = load(); listeners.forEach((l) => l(marks)); } };
    window.addEventListener('storage', on);
    return () => { listeners.delete(setM); window.removeEventListener('storage', on); };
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
  return { isFound, isFav, toggleFound, toggleFav, favCount: Object.keys(m.fav).length };
}
