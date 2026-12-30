// The route to 100%: a suggested order that turns the map's places and the 100% checklist into steps you can do
// one sitting at a time. The story goes chapter by chapter, and when it takes you to a region the route offers
// a sweep of what counts there; stunts, activities, robberies, vehicles and weapons wait until the story is over,
// region by region; laundering and the final checklist close it. Positions are the game's (gta6map.io); the order,
// the split into legs and the times are the app's own suggestion, and the app says so.
import { tr } from './text.mjs';

/** What each kind of sweep picks up. */
export const SWEEP_KINDS = {
  collect: ['cocaine-flamingo', 'waink-landmark', 'waink-sculpture', 'waink-curiosity', 'basketball', 'magazine', 'underwater', 'kenton-treasure', 'meditation', 'playlist',
    'card-nine1nine', 'card-jack-of-hearts', 'card-delights', 'card-vc-flamingos', 'card-vc-narcos', 'card-vc-manatees', 'card-vc-futbol', 'card-lc-swingers', 'card-lc-penetrators',
    'card-lc-wrath', 'card-ls-corkers', 'card-ls-panic', 'card-ls-pounders', 'card-wrestling', 'card-top-hooker', 'card-ratface', 'card-right-wing', 'card-ed-comics'],
  stunts: ['stunt-jump', 'under-the-bridge', 'knife-flight', 'base-jump'],
  activities: ['race', 'drone-race', 'shooting-range', 'pool', 'golf', 'arcade', 'unique-animal', 'rare-animal', 'fishing'],
  crime: ['smash-n-grab', 'payday-loan', 'bank', 'big-bank', 'gang-operation'],
  discover: ['standout-vehicle', 'unique-weapon'],
};
export const SWEEP_NAMES = {
  collect: tr('Coleccionables', 'Collectibles'), stunts: tr('Acrobacias', 'Stunts'), activities: tr('Actividades', 'Activities'),
  crime: tr('Robos', 'Robberies'), discover: tr('Vehículos y armas', 'Vehicles and weapons'),
};

/** The 100% requirement (progress.mjs COMPLETION id) each kind of place counts toward. */
export const REQ_OF = {
  'cocaine-flamingo': 'flamingos', 'waink-landmark': 'wainK', 'waink-sculpture': 'wainK', 'waink-curiosity': 'wainK', basketball: 'hoops', magazine: 'magazines',
  underwater: 'underwater', 'kenton-treasure': 'kenton-sets', meditation: 'meditation', playlist: 'playlists',
  'stunt-jump': 'stunts', 'under-the-bridge': 'stunts', 'knife-flight': 'stunts', 'base-jump': 'stunts',
  race: 'races', 'drone-race': 'drones', 'shooting-range': 'shooting', pool: 'pool', golf: 'minigolf', arcade: 'arcade', 'unique-animal': 'animals', 'rare-animal': 'animals',
  'smash-n-grab': 'quick-hits', 'payday-loan': 'loans', bank: 'banks', 'big-bank': 'vaults', 'gang-operation': 'gang-ops', 'standout-vehicle': 'vehicles', 'unique-weapon': 'weapons',
  ...Object.fromEntries(SWEEP_KINDS.collect.filter((c) => c.startsWith('card-')).map((c) => [c, 'card-sets'])),
};

const MAX_STOPS = { collect: 16, stunts: 14, activities: 8, crime: 8, discover: 18 };
const STOP_MIN = { collect: 1, stunts: 1.5, activities: 6, crime: 5, discover: 1 };
const MISSION_MIN = 22;
const ALL = ['leonida-keys', 'port-gellhorn', 'grassrivers', 'vice-city', 'ambrosia', 'mount-kalaga'];

const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Nearest neighbour from the first point, then 2-opt on the open path. */
function order(list) {
  const left = list.slice(), out = [];
  let cur = left.shift(); out.push(cur);
  while (left.length) {
    let bi = 0, bd = Infinity;
    left.forEach((p, i) => { const x = d(cur, p); if (x < bd) { bd = x; bi = i; } });
    cur = left.splice(bi, 1)[0]; out.push(cur);
  }
  for (let pass = 0, better = true; better && pass < 30; pass++) {
    better = false;
    for (let i = 0; i < out.length - 2; i++) for (let k = i + 2; k < out.length - 1; k++) {
      if (d(out[i], out[k]) + d(out[i + 1], out[k + 1]) < d(out[i], out[i + 1]) + d(out[k], out[k + 1]) - 0.01) {
        out.splice(i + 1, k - i, ...out.slice(i + 1, k + 1).reverse()); better = true;
      }
    }
  }
  return out;
}
/** Minutes for a leg: 1 grid unit is 16 m; about 70 km/h between stops (straight line, padded) plus each stop. */
const minutes = (r, kind) => Math.max(5, Math.round(r.slice(1).reduce((s, p, i) => s + d(r[i], p), 0) * 16 / 1000 / 70 * 60 * 1.4 + r.length * STOP_MIN[kind]));

export function buildRoute({ points, missions, sideLines }) {
  // Sweeps of one region: its places of that kind by area, the areas from south to north, each split into legs.
  const sweeps = (region, kind) => {
    const byArea = new Map();
    for (const p of points) if (p.region === region && SWEEP_KINDS[kind].includes(p.cat)) { if (!byArea.has(p.area)) byArea.set(p.area, []); byArea.get(p.area).push(p); }
    const cents = [...byArea].map(([area, ps]) => ({ area, x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length }));
    cents.sort((a, b) => b.y - a.y);
    const legs = [];
    for (const { area } of cents.length ? order(cents) : []) {
      const ps = byArea.get(area).slice().sort((a, b) => b.y - a.y || a.x - b.x);
      const r = order(ps), n = Math.ceil(r.length / MAX_STOPS[kind]);
      for (let i = 0; i < n; i++) {
        const part = r.slice(Math.floor((i * r.length) / n), Math.floor(((i + 1) * r.length) / n));
        legs.push({ id: `${region}.${kind}.${legs.length + 1}`, type: 'sweep', kind, region, area, ...(n > 1 && { part: i + 1, parts: n }), stops: part.map((p) => p.id), minutes: minutes(part, kind) });
      }
    }
    return legs;
  };
  const story = (ch) => { const ms = missions.filter((m) => m.chapter === ch); return { id: `story.${ch}`, type: 'story', chapter: ch, missions: ms.map((m) => m.id), minutes: ms.length * MISSION_MIN }; };
  const side = (ch) => {
    const ls = sideLines.filter((l) => (l.from ?? 0) === ch || (ch === 1 && (l.from ?? 0) === 0));
    return ls.length ? [{ id: `side.${ch}`, type: 'side', chapter: ch, lines: ls.map((l) => l.id) }] : [];
  };
  const before = (ch) => ({ id: `before.${ch}`, type: 'before', chapter: ch });
  const stage = (n, title, sub, regions, steps) => ({ n, title, sub, regions, steps, minutes: steps.reduce((s, x) => s + (x.minutes ?? 0), 0) });

  return [
    stage(1, tr('Los Cayos', 'The Keys'), tr('Capítulo 1 · Jason en Leonida Keys', 'Chapter 1 · Jason in the Leonida Keys'), ['leonida-keys'],
      [story(1), ...side(1), ...sweeps('leonida-keys', 'collect'), before(1)]),
    stage(2, tr('Port Gellhorn y Grassrivers', 'Port Gellhorn and Grassrivers'), tr('Capítulo 2 · Lucia sale y se juntan', 'Chapter 2 · Lucia gets out and they team up'), ['port-gellhorn', 'grassrivers'],
      [story(2), ...side(2), ...sweeps('port-gellhorn', 'collect'), ...sweeps('grassrivers', 'collect'), before(2)]),
    stage(3, tr('Llegada a Vice City', 'Arriving in Vice City'), tr('Capítulo 3 · la ciudad y los primeros golpes', 'Chapter 3 · the city and the first heists'), ['vice-city'],
      [story(3), ...side(3), ...sweeps('vice-city', 'collect'), ...sweeps('vice-city', 'crime'), before(3)]),
    stage(4, tr('Ambrosia y Mount Kalaga', 'Ambrosia and Mount Kalaga'), tr('Capítulo 4 · el norte se abre', 'Chapter 4 · the north opens up'), ['ambrosia', 'mount-kalaga'],
      [story(4), ...side(4), ...sweeps('ambrosia', 'collect'), ...sweeps('mount-kalaga', 'collect'), before(4)]),
    stage(5, tr('La recta final', 'The final stretch'), tr('Capítulo 5 · solo historia', 'Chapter 5 · story only'), ['vice-city'], [before(5), story(5)]),
    stage(6, tr('Leonida al 100%', 'Leonida at 100%'), tr('Después de la historia · acrobacias, actividades, robos, vehículos y armas', 'After the story · stunts, activities, robberies, vehicles and weapons'), ALL,
      ALL.flatMap((r) => [...sweeps(r, 'stunts'), ...sweeps(r, 'activities'), ...(r === 'vice-city' ? [] : sweeps(r, 'crime')), ...sweeps(r, 'discover')])),
    stage(7, tr('El cierre', 'The finish'), tr('Lavado de dinero y la lista final', 'Money laundering and the final checklist'), [], [{ id: 'launder', type: 'launder' }, { id: 'final', type: 'final' }]),
  ];
}
