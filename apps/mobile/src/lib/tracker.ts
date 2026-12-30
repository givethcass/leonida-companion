// The route to 100% as the player follows it: whether they started it, the warnings they have read and the
// steps they left for later. What they found lives in the map's marks (lib/marks), so checking a place on the
// route checks it on the map and in Tus puntos too. The installable app starts with the tracker off, offered on
// Home; the demos show Neon_Gator already following it.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { api } from '@/api/client';
import type { Mission, Poi, Route, RouteStep, SideLine } from '@/api/types';
import { useMarks } from './marks';
import { FRESH, useProfile } from './profile';

export interface Tracker { started: boolean; since?: string; ack: Record<string, true>; later: Record<string, true> }
const KEY = 'leonida-tracker';
const START: Tracker = { started: !FRESH, ack: {}, later: {} };

function parse(s: string | null): Tracker | null {
  if (!s) return null;
  try { const t = JSON.parse(s); return t && typeof t.started === 'boolean' ? { ...START, ...t } : null; } catch { return null; }
}
function readSync(): Tracker | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try { return parse(window.localStorage.getItem(KEY)); } catch { return null; }
}

let tracker: Tracker = readSync() ?? START;
let loaded = Platform.OS === 'web';
const listeners = new Set<() => void>();

export function saveTracker(next: Tracker) {
  tracker = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}
/** Starting the installable app over forgets the tracker too. */
export function clearTracker() { saveTracker({ ...START }); }
export const startTracker = () => saveTracker({ ...tracker, started: true, since: new Date().toISOString() });
export const ackStep = (id: string, on = true) => { const ack = { ...tracker.ack }; if (on) ack[id] = true; else delete ack[id]; saveTracker({ ...tracker, ack }); };
export const laterStep = (id: string, on = true) => { const later = { ...tracker.later }; if (on) later[id] = true; else delete later[id]; saveTracker({ ...tracker, later }); };

export function useTracker() {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    if (!loaded) {
      loaded = true;
      AsyncStorage.getItem(KEY).then((s) => { const t = parse(s); if (t) saveTracker(t); }).catch(() => {});
    }
    return () => { listeners.delete(l); };
  }, []);
  return tracker;
}

/** Everything the route screens need: the route, each step's progress and what to do next. */
export function useRoute() {
  const tr = useTracker();
  const marks = useMarks();
  const { profile } = useProfile();
  const key = profile ? profile.done : -1;
  const route = useMemo(() => api.get<Route>('/route'), [key]);
  const missions = useMemo(() => api.get<Mission[]>('/story/missions'), [key]);
  const lines = useMemo(() => api.get<SideLine[]>('/story/side-missions'), [key]);
  const points = useMemo(() => new Map(api.get<Poi[]>('/map/poi').map((p) => [p.id, p])), [key]);
  const mission = useMemo(() => new Map(missions.map((m) => [m.id, m])), [missions]);
  const line = useMemo(() => new Map(lines.map((l) => [l.id, l])), [lines]);

  return useMemo(() => {
    const found = (id: string) => { const p = points.get(id); return p ? marks.isFound(p) : false; };
    const count = (s: RouteStep): [number, number] => {
      if (s.type === 'sweep') return [s.stops!.filter(found).length, s.stops!.length];
      if (s.type === 'story') return [s.missions!.filter((m) => mission.get(m)?.status === 'done').length, s.missions!.length];
      if (s.type === 'side') return [s.lines!.filter((l) => line.get(l)?.status === 'done').length, s.lines!.length];
      return [tr.ack[s.id] ? 1 : 0, 1];
    };
    const done = (s: RouteStep) => { const [a, b] = count(s); return a >= b; };
    const steps = route.stages.flatMap((g, si) => g.steps.map((s) => ({ ...s, stage: si })));
    const byId = new Map(steps.map((s) => [s.id, s]));
    const nextMission = missions.find((m) => m.status !== 'done');
    // The stage you're in follows the story; once it's over, the first stage with something left.
    const storyStage = nextMission ? route.stages.findIndex((g) => g.steps.some((s) => s.type === 'story' && s.chapter === nextMission.chapter)) : -1;
    const current = storyStage >= 0 ? storyStage : Math.max(0, route.stages.findIndex((g) => g.n >= 6 && g.steps.some((s) => !done(s))));
    const here = route.stages[current].steps;
    const sweep = here.find((s) => s.type === 'sweep' && !done(s) && !tr.later[s.id]) ?? here.find((s) => s.type === 'sweep' && !done(s));
    const side = here.find((s) => s.type === 'side' && !done(s));
    const warn = here.find((s) => s.type === 'before' && !done(s));
    const behind = steps.filter((s) => s.stage < current && s.type === 'sweep' && !done(s));
    // How far along the route: missions and places, the things you actually check off.
    let a = 0, b = 0;
    for (const s of steps) if (s.type === 'story' || s.type === 'sweep') { const [x, y] = count(s); a += x; b += y; }
    const nextAfter = (id: string) => { const i = steps.findIndex((s) => s.id === id); return steps.slice(i + 1).find((s) => !done(s)); };
    return { route, steps, byId, count, done, found, points, mission, line, nextMission, current, sweep, side, warn, behind, percent: b ? Math.floor((a / b) * 100) : 0, nextAfter, tracker: tr, marks };
  }, [route, missions, points, mission, line, marks, tr]);
}
