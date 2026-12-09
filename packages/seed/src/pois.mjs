// Builds the map's points: every category of poi.mjs spread over the drawn island (spots.mjs), with the demo
// player's progress. It uses its own random stream so adding points never changes the rest of the seed.
import { createRng } from './rng.mjs';
import { project } from './geo.mjs';
import { REGIONS } from './world.mjs';
import { POI_GROUPS, POI_CATEGORIES, AREAS } from './poi.mjs';
import { LAND, SEA, SPOT_STEP, SPOT_W } from './spots.mjs';

const IDS = REGIONS.map((r) => r.id);

/** Splits `total` over weights as whole numbers that add up exactly (largest remainder). */
function spread(total, weights) {
  const sum = weights.reduce((a, w) => a + w, 0);
  const raw = weights.map((w) => (total * w) / sum);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, n) => a + n, 0);
  raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out;
}
const HABITAT = {
  city: (f) => f & 1, town: (f) => f & 3, road: (f) => f & 2, coast: (f) => f & 4, bridge: (f) => (f & 2) && (f & 4),
  wild: (f) => !(f & 1), any: () => true, story: (f) => f & 3,
};

/** Unpacks one region's runs into cell indexes (and their flags). */
function cells(runs, flags = '') {
  const out = [];
  for (let i = 0; i < runs.length; i += 3) for (let k = 0; k < runs[i + 2]; k++) out.push(runs[i] * SPOT_W + runs[i + 1] + k);
  return out.map((c, i) => [c, flags ? Number(flags[i]) : 0]);
}

export function buildPois({ seed, missions, collectibles, completion, player }) {
  const rng = createRng(seed + 0x9e3779);
  // The Keys are a string of small towns along one highway, which the source data marks as neither.
  const land = Object.fromEntries(IDS.map((id) => [id, cells(LAND[id][0], LAND[id][1]).map(([c, f]) => [c, id === 'leonida-keys' ? f | 2 : f])]));
  const sea = Object.fromEntries(IDS.map((id) => [id, cells(SEA[id])]));
  const areas = AREAS.map(([name, region, lonlat]) => { const [x, y] = project(lonlat); return { name, region, x, y }; });
  const hours = Object.fromEntries(player.timeByRegion.map((t) => [t.region, t.hours]));
  const maxHours = Math.max(...Object.values(hours));

  const memo = new Map();
  const candidates = (region, at) => {
    if (at === 'sea') return sea[region];
    if (!memo.has(region + at)) { const all = land[region], some = all.filter(([, f]) => HABITAT[at](f)); memo.set(region + at, some.length ? some : all); }
    return memo.get(region + at);
  };
  const fallback = (region, at) => at !== 'sea' && !land[region].some(([, f]) => HABITAT[at](f));
  const place = (region, at, used) => {
    const list = candidates(region, at);
    let c = list[Math.floor(rng.float() * list.length)];
    for (let k = 0; k < 6 && used.has(c[0]); k++) c = list[Math.floor(rng.float() * list.length)];
    used.add(c[0]);
    const x = ((c[0] % SPOT_W) + 0.15 + rng.float() * 0.7) * SPOT_STEP, y = (Math.floor(c[0] / SPOT_W) + 0.15 + rng.float() * 0.7) * SPOT_STEP;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };
  const nearest = (region, x, y) => {
    let best = null, bd = Infinity;
    for (const a of areas) if (a.region === region) { const d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = a; } }
    return best.name;
  };
  const rateOf = (cat) => {
    if (cat.collect) { const c = collectibles.find((k) => k.id === cat.collect); return c.found / c.total; }
    if (cat.done) { const c = completion.find((k) => k.id === cat.done); return Math.min(c.done / (c.total ?? c.required), 1); }
    if (cat.found != null) return cat.found / cat.total;
    return cat.rate ?? 0.5;
  };

  const points = [];
  for (const cat of POI_CATEGORIES) {
    const used = new Set();
    let list;
    if (cat.at === 'story') {
      // Story missions sit in their own region; done, current and locked come from the story.
      list = missions.map((m) => ({ region: m.region, ...place(m.region, 'story', used), name: m.title, status: m.status, chapter: m.chapter, mission: m.id }));
    } else {
      // A few points are known places (the protagonists' homes); the rest of the count is spread.
      const fixed = (cat.fixed ?? []).map(([region, lonlat, name]) => { const [x, y] = project(lonlat); return { region, x, y, name, found: true }; });
      const weights = IDS.map((id, i) => Math.pow(candidates(id, cat.at).length, 0.75) * (cat.w ? cat.w[i] : 1) * (fallback(id, cat.at) ? 0.4 : 1));
      // Each region gets its share of the real count (largest remainder), then points land on matching cells.
      const counts = spread(cat.total - fixed.length, weights);
      list = IDS.flatMap((region, i) => Array.from({ length: counts[i] }, () => ({ region, ...place(region, cat.at, used) })));
      // Found: exactly the player's share, more likely where they have played longer.
      const target = Math.round(rateOf(cat) * cat.total) - fixed.length;
      list.map((p, i) => [Math.pow(rng.float(), 1 / (0.25 + hours[p.region] / maxHours)), i]).sort((a, b) => b[0] - a[0]).slice(0, target).forEach(([, i]) => { list[i].found = true; });
      list.push(...fixed);
    }
    // Numbered north to south, as you would read the map; story missions keep the story's order.
    if (cat.at !== 'story') list.sort((a, b) => a.y - b.y || a.x - b.x);
    list.forEach((p, i) => {
      const found = cat.at === 'story' ? p.status === 'done' : !!p.found;
      points.push({
        id: `${cat.id}-${i + 1}`, cat: cat.id, region: p.region, x: p.x, y: p.y, n: i + 1, area: nearest(p.region, p.x, p.y), found,
        ...(p.name && { name: p.name }), ...(p.status && { status: p.status, chapter: p.chapter, mission: p.mission }),
        ...(p.status === 'locked' && { spoiler: true }),
      });
    });
  }

  const groups = POI_GROUPS.map((g) => ({
    ...g,
    categories: POI_CATEGORIES.filter((c) => c.group === g.id).map((c) => {
      const ps = points.filter((p) => p.cat === c.id);
      return { id: c.id, name: c.name, one: c.one, icon: c.icon, total: ps.length, found: ps.filter((p) => p.found).length, ...(ps.some((p) => p.spoiler) && { spoilers: ps.filter((p) => p.spoiler).length }) };
    }),
  }));
  return { groups, points, areas: areas.map((a) => ({ ...a, x: Math.round(a.x), y: Math.round(a.y) })) };
}
