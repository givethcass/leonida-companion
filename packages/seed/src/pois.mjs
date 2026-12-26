// Builds the map's points: every category of poi.mjs with its places from gta6map.io (gta6map.mjs: the game's own
// positions and names, used with permission), plus the story missions on guessed spots of their region
// (spots.mjs), with the demo player's progress. It uses its own random stream so adding points never changes the
// rest of the seed.
import { descOf } from './poi-desc.mjs';
import { createRng } from './rng.mjs';
import { REGIONS } from './world.mjs';
import { POI_GROUPS, POI_CATEGORIES } from './poi.mjs';
import { AREAS } from './gtadb.mjs';
import { CATEGORIES as SRC_CATEGORIES, MARKERS, REGION_ORDER, SOURCE } from './gta6map.mjs';
import { LAND, SPOT_STEP, SPOT_W } from './spots.mjs';

const IDS = REGIONS.map((r) => r.id);

/** gta6map.io's markers by their category id: { ref, x, y, region, name }. */
function markersBySource() {
  const out = new Map();
  for (const line of MARKERS.split('\n')) {
    const [ref, c, x, y, r, name] = line.split('\t');
    const key = SRC_CATEGORIES[Number(c)];
    if (!out.has(key)) out.set(key, []);
    out.get(key).push({ ref, x: Number(x), y: Number(y), region: REGION_ORDER[Number(r)], name });
  }
  return out;
}

/** Unpacks one region's runs into cell indexes (and their flags). */
function cells(runs, flags = '') {
  const out = [];
  for (let i = 0; i < runs.length; i += 3) for (let k = 0; k < runs[i + 2]; k++) out.push(runs[i] * SPOT_W + runs[i + 1] + k);
  return out.map((c, i) => [c, flags ? Number(flags[i]) : 0]);
}

export function buildPois({ seed, missions, collectibles, completion, player, fresh = false }) {
  const rng = createRng(seed + 0x9e3779);
  const bySource = markersBySource();
  const areas = AREAS.map(([name, region, x, y]) => ({ name, region, x, y }));
  const hours = Object.fromEntries(player.timeByRegion.map((t) => [t.region, t.hours]));
  const maxHours = Math.max(...Object.values(hours));

  // Story missions start in their own region, on a built-up spot or one along a highway (a guess: the game's
  // mission markers are not in the data).
  const storySpots = Object.fromEntries(IDS.map((id) => {
    const all = cells(LAND[id][0], LAND[id][1]), some = all.filter(([, f]) => f & 3);
    return [id, some.length ? some : all];
  }));
  const used = new Set();
  const place = (region) => {
    const list = storySpots[region];
    let c = list[Math.floor(rng.float() * list.length)];
    for (let k = 0; k < 6 && used.has(c[0]); k++) c = list[Math.floor(rng.float() * list.length)];
    used.add(c[0]);
    const x = ((c[0] % SPOT_W) + 0.15 + rng.float() * 0.7) * SPOT_STEP, y = (Math.floor(c[0] / SPOT_W) + 0.15 + rng.float() * 0.7) * SPOT_STEP;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };
  // "Near" the closest named town or neighborhood, in the point's region when it has one.
  const nearest = (region, x, y) => {
    let best = null, bd = Infinity;
    for (const a of areas) { const d = Math.hypot(a.x - x, a.y - y) * (a.region === region ? 1 : 1.6); if (d < bd) { bd = d; best = a; } }
    return best.name;
  };
  const rateOf = (cat) => {
    if (cat.collect) { const c = collectibles.find((k) => k.id === cat.collect); return c.found / c.total; }
    if (cat.done) { const c = completion.find((k) => k.id === cat.done); return Math.min(c.done / (c.total ?? c.required), 1); }
    if (cat.found != null) return null;
    return cat.rate ?? 0.5;
  };

  const points = [];
  for (const cat of POI_CATEGORIES) {
    let list;
    if (!cat.src) {
      list = missions.map((m) => ({ region: m.region, ...place(m.region), name: m.title, status: m.status, chapter: m.chapter, mission: m.id }));
    } else {
      list = (bySource.get(cat.src) ?? []).map((m) => ({ ...m, exact: true }));
      // Found: the player's share, more likely where they have played longer.
      const rate = rateOf(cat);
      // A new player (fresh) has found nothing yet: they mark it themselves.
      if (Array.isArray(cat.found) && !fresh) for (const p of list) p.found = cat.found.includes(p.name);
      const target = fresh || Array.isArray(cat.found) ? 0 : Math.min(list.length, rate == null ? cat.found : Math.round(rate * list.length));
      list.map((p, i) => [Math.pow(rng.float(), 1 / (0.25 + hours[p.region] / maxHours)), i]).sort((a, b) => b[0] - a[0]).slice(0, target).forEach(([, i]) => { list[i].found = true; });
      // Numbered north to south, as you would read the map; story missions keep the story's order.
      list.sort((a, b) => a.y - b.y || a.x - b.x);
    }
    list.forEach((p, i) => {
      const found = cat.src ? !!p.found : p.status === 'done';
      points.push({
        id: p.ref ?? `${cat.id}-${i + 1}`, cat: cat.id, region: p.region, x: p.x, y: p.y, n: i + 1, area: nearest(p.region, p.x, p.y), found,
        ...(p.name && { name: p.name }), ...(p.exact && { exact: true }),
        ...(p.status && { status: p.status, chapter: p.chapter, mission: p.mission }), ...(p.status === 'locked' && { spoiler: true }),
      });
    });
  }

  const groups = POI_GROUPS.map((g) => ({
    ...g,
    categories: POI_CATEGORIES.filter((c) => c.group === g.id).map((c) => {
      const ps = points.filter((p) => p.cat === c.id);
      return { id: c.id, name: c.name, one: c.one, icon: c.icon, desc: descOf(c), total: ps.length, found: ps.filter((p) => p.found).length, ...(ps.some((p) => p.spoiler) && { spoilers: ps.filter((p) => p.spoiler).length }) };
    }),
  }));
  // Where exact points come from: a point's page there is link + its id.
  const source = { name: SOURCE.name, url: SOURCE.url, link: SOURCE.link, linkEs: SOURCE.linkEs };
  return { groups, points, areas: areas.map((a) => ({ ...a, x: Math.round(a.x), y: Math.round(a.y) })), source };
}
