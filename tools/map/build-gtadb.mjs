// Builds Leonida's map from gtadb.org's GTA VI map, fetched by fetch-gtadb.sh. gtadb's data and tiles are
// CC BY 4.0, "gtadb.org and all contributors" (https://github.com/rolux/gtadb.org). Writes:
//   apps/mobile/public/tiles/{z}/{x}_{y}.jpg  the "day" tiles, zoom 0 to 5, merged 2 x 2 into 512-pixel tiles
//   apps/mobile/src/ui/map/geo.ts             the grid, the tile levels and each region's outline
//   packages/seed/src/spots.mjs               land and sea cells, for the story missions' guessed spots (seed: pois.mjs)
//   packages/seed/src/gtadb.mjs               region label spots, neighborhoods and real places from the landmarks
//   packages/seed/src/gta6map.mjs             gta6map.io's markers (sources/gta6map-*.json) on the grid, with their region
// The grid: 1 unit = 16 game units (about 16 m), x east and y south, from the top-left of gtadb's day map.
// Regions are not drawn on the game's map, so each one is the land nearest to the landmarks of its towns
// and counties (REGION_OF below).
//   node build-gtadb.mjs            everything
//   node build-gtadb.mjs --no-tiles everything but the tiles
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import jpeg from 'jpeg-js';
import { contours } from 'd3-contour';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '../..');
const SRC = join(here, 'data/gtadb');
const DAY = join(SRC, 'maps/tiles/6/day');

// gtadb draws 32768 game units across 1024 * 2^z pixels at zoom z, with (0, 0) 16384 units from the top-left.
// Its day map covers x -12032 to 5120 and y 12032 to -10240 (zoom 5 tiles 17 to 83 across, 17 to 103 down).
const X0 = -12032, Y0 = 12032, S = 16;
const GW = (5120 - X0) / S, GH = (Y0 + 10240) / S; // 1072 x 1392
const DAY_RANGE = { 0: [[0, 0], [2, 3]], 1: [[1, 1], [5, 6]], 2: [[2, 2], [10, 12]], 3: [[4, 4], [20, 25]], 4: [[8, 8], [41, 51]], 5: [[17, 17], [83, 103]] };
const LEVELS = [0, 1, 2, 3, 4, 5];
/** Grid position of a game position. */
const grid = (x, y) => [(x - X0) / S, (Y0 - y) / S];
const r1 = (n) => Math.round(n * 10) / 10;

const ORDER = ['mount-kalaga', 'ambrosia', 'port-gellhorn', 'grassrivers', 'vice-city', 'leonida-keys'];
// Which region each place of gtadb's landmarks belongs to, by the last part of its name. Places not listed
// (Capri, Leonard County, Waning Sands...) go to the nearest region.
const REGION_OF = {
  'Lummox County': 'mount-kalaga', Bonanza: 'mount-kalaga', Moreau: 'mount-kalaga', Grayson: 'mount-kalaga', 'Frampton Islands': 'mount-kalaga', Millport: 'mount-kalaga',
  Ambrosia: 'ambrosia', 'Emerald Springs': 'ambrosia', Buckskin: 'ambrosia',
  'Port Gellhorn': 'port-gellhorn', Gellhorn: 'port-gellhorn', 'Gellhorn International Raceway': 'port-gellhorn', 'Wild Hog Point': 'port-gellhorn', Belpoint: 'port-gellhorn',
  Hamlet: 'grassrivers', 'Watson Bay': 'grassrivers', Bluegrass: 'grassrivers', 'Peregrine Bay': 'grassrivers',
  'Vice City': 'vice-city', 'Vice Beach': 'vice-city', 'Vice-Dale County': 'vice-city', 'Rialto Islands': 'vice-city', 'Gloriana Key': 'vice-city', 'Vice City International Airport': 'vice-city',
  'Dalton Island': 'vice-city', 'Catalan Key': 'vice-city', 'Port Vice City': 'vice-city', 'Starfish Island': 'vice-city', Southside: 'vice-city', 'Catalan Bay': 'vice-city',
  'Key Lento': 'leonida-keys', Southwind: 'leonida-keys', 'Abismo Key': 'leonida-keys', 'Maroon Key': 'leonida-keys', 'Goose Key': 'leonida-keys',
};
// Counties that span two regions: Kelly holds Port Gellhorn (west) and Ambrosia; Mariana holds Grassrivers and the Keys (south).
const regionOfPlace = (last, x, y) => REGION_OF[last] ?? (last === 'Kelly County' ? (x < -5000 ? 'port-gellhorn' : 'ambrosia') : last === 'Mariana County' ? (y < -4700 ? 'leonida-keys' : 'grassrivers') : null);

// gtadb's place tags (#gas, #bar...) that are a category of the map's points. A category with at least three
// confirmed places takes them as its points, at their real spots and with their real names.
const CAT_OF_TAG = {
  '#gas': 'gas-station', '#convenience': 'convenience', '#fastfood': 'fast-food', '#drivethru': 'fast-food', '#food': 'cafe', '#deli': 'cafe',
  '#streetfood': 'street-food', '#bar': 'bar', '#beer': 'bar', '#drinks': 'bar', '#liquor': 'liquor', '#hair': 'barber', '#tattoos': 'tattoo',
  '#casual': 'casual', '#clothing': 'casual', '#formal': 'formal', '#shoes': 'footwear', '#electronics': 'electronics', '#souvenirs': 'souvenir',
  '#thrift': 'thrift', '#modshop': 'mod-shop', '#paynspray': 'pay-n-spray', "#pay'n'spray": 'pay-n-spray', '#carwash': 'car-wash', '#gym': 'gym',
  '#train': 'train-station', '#bus': 'bus-stop', '#airport': 'airport', '#airbase': 'airport', '#bank': 'bank', '#loans': 'payday-loan',
  '#pawn': 'pawn', '#fence': 'fence', '#safehouse': 'safehouse', '#garage': 'garage', '#nightclub': 'nightclub', '#stripclub': 'nightclub',
  '#landmark': 'waink-landmark', '#landmarks': 'waink-landmark', '#sculpture': 'waink-sculpture', '#curiosity': 'waink-curiosity', '#curiosities': 'waink-curiosity',
};

// ---- Landmarks
const raw = JSON.parse(readFileSync(join(SRC, 'map/data/6/landmarks.json'), 'utf8'));
const marks = [];
for (const [id, v] of Object.entries(raw)) {
  const [name, pos, , , , , tags = []] = v;
  if (!Array.isArray(pos) || pos.length !== 2) continue;
  const parts = name.split(',').map((s) => s.trim());
  const [gx, gy] = grid(pos[0], pos[1]);
  if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) continue;
  marks.push({ id, title: parts[0], parts, last: parts[parts.length - 1], x: gx, y: gy, gameX: pos[0], gameY: pos[1], tags });
}
console.log(`${marks.length} landmarks`);

// ---- Look at the map: decode zoom 3 (4 game units a pixel, so 4 x 4 pixels a grid cell).
const N = GW * GH;
const water = new Float32Array(N), urban = new Float32Array(N), bright = new Float32Array(N);
{
  const [[x0, y0], [x1, y1]] = DAY_RANGE[3];
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const img = jpeg.decode(readFileSync(join(DAY, `3/3,${ty},${tx}.jpg`)), { useTArray: true });
    // Tile origin in grid units: (index * 64) - 272, as each zoom 3 tile spans 1024 game units.
    const ox = tx * 64 - 272, oy = ty * 64 - 272;
    for (let py = 0; py < 256; py++) for (let px = 0; px < 256; px++) {
      const gx = ox + (px >> 2), gy = oy + (py >> 2);
      if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) continue;
      const o = (py * 256 + px) * 4, r = img.data[o], g = img.data[o + 1], b = img.data[o + 2];
      const k = gy * GW + gx;
      if (b > r + 55 && b >= g - 8) water[k] += 1 / 16;
      else if (Math.abs(r - g) < 22 && b >= r - 6 && b - r < 42 && r > 128) urban[k] += 1 / 16;
      if (r > 205 && g > 205 && b > 200) bright[k] += 1 / 16;
    }
  }
}
const land = new Uint8Array(N);
for (let k = 0; k < N; k++) land[k] = water[k] < 0.5 ? 1 : 0;

// ---- Regions: every land cell takes the region of the nearest landmark that has one (jump flooding).
const seeds = [];
for (const m of marks) {
  const r = regionOfPlace(m.last, m.gameX, m.gameY);
  if (r) seeds.push([m.x, m.y, ORDER.indexOf(r)]);
}
const near = new Int32Array(N).fill(-1);
for (let i = 0; i < seeds.length; i++) { const k = Math.floor(seeds[i][1]) * GW + Math.floor(seeds[i][0]); near[k] = i; }
const dist2 = (k, i) => { const x = (k % GW) + 0.5, y = Math.floor(k / GW) + 0.5; return (x - seeds[i][0]) ** 2 + (y - seeds[i][1]) ** 2; };
for (let step = 512; step >= 1; step >>= 1) {
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const k = y * GW + x;
    let best = near[k], bd = best >= 0 ? dist2(k, best) : Infinity;
    for (let dy = -step; dy <= step; dy += step) for (let dx = -step; dx <= step; dx += step) {
      const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= GW || b >= GH) continue;
      const s = near[b * GW + a]; if (s < 0 || s === best) continue;
      const d = dist2(k, s); if (d < bd) { bd = d; best = s; }
    }
    near[k] = best;
  }
}
let region = new Int8Array(N).fill(-1);
for (let k = 0; k < N; k++) if (land[k]) region[k] = seeds[near[k]][2];
// Smooth the borders: each land cell takes the most common region around it, twice.
for (let pass = 0; pass < 2; pass++) {
  const next = new Int8Array(region);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const k = y * GW + x; if (!land[k]) continue;
    const count = new Array(ORDER.length).fill(0);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= GW || b >= GH) continue;
      const r = region[b * GW + a]; if (r >= 0) count[r]++;
    }
    next[k] = count.indexOf(Math.max(...count));
  }
  region = next;
}

// ---- Outlines
/** Ramer-Douglas-Peucker on a closed ring. */
function simplify(ring, tol) {
  if (ring.length < 8) return ring;
  // The ring closes on itself, so split it at the point farthest from its start.
  let far = 0, fd = -1;
  for (let i = 1; i < ring.length - 1; i++) { const d = Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]); if (d > fd) { fd = d; far = i; } }
  const keep = new Uint8Array(ring.length); keep[0] = keep[far] = keep[ring.length - 1] = 1;
  const stack = [[0, far], [far, ring.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = ring[a], [bx, by] = ring[b], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * ring[i][0] - dx * ring[i][1] + bx * ay - by * ax) / len; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return ring.filter((_, i) => keep[i]);
}
const ringArea = (ring) => { let s = 0; for (let i = 0; i < ring.length; i++) { const [x1, y1] = ring[i], [x2, y2] = ring[(i + 1) % ring.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s) / 2; };
function outline(mask, minArea = 6, tol = 0.6) {
  const values = new Float64Array(N);
  for (let k = 0; k < N; k++) values[k] = mask(k) ? 1 : 0;
  const [mp] = contours().size([GW, GH]).thresholds([0.5])(values);
  let d = '';
  for (const poly of mp.coordinates) for (const ring of poly) {
    if (ringArea(ring) < minArea) continue;
    const pts = simplify(ring, tol);
    d += 'M' + pts.slice(0, -1).map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + 'Z';
  }
  return d;
}
const box = (mask) => {
  let a = Infinity, b = Infinity, c = -Infinity, e = -Infinity;
  for (let k = 0; k < N; k++) if (mask(k)) { const x = k % GW, y = Math.floor(k / GW); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); e = Math.max(e, y + 1); }
  return [a, b, c, e];
};
const regionPaths = Object.fromEntries(ORDER.map((id, i) => [id, outline((k) => region[k] === i)]));
const regionBox = Object.fromEntries(ORDER.map((id, i) => [id, box((k) => region[k] === i)]));
const stateBox = box((k) => land[k] === 1);

// Where each region's name goes: the point deepest inside its biggest stretch of land (chamfer distance).
function deepest(i) {
  const d = new Float32Array(N);
  for (let k = 0; k < N; k++) d[k] = region[k] === i ? 1e9 : 0;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const k = y * GW + x; if (!d[k]) continue; const up = y ? d[k - GW] : 0, left = x ? d[k - 1] : 0; d[k] = Math.min(d[k], up + 1, left + 1); }
  for (let y = GH - 1; y >= 0; y--) for (let x = GW - 1; x >= 0; x--) { const k = y * GW + x; if (!d[k]) continue; const dn = y < GH - 1 ? d[k + GW] : 0, rt = x < GW - 1 ? d[k + 1] : 0; d[k] = Math.min(d[k], dn + 1, rt + 1); }
  let best = 0; for (let k = 0; k < N; k++) if (d[k] > d[best]) best = k;
  return { x: (best % GW) + 0.5, y: Math.floor(best / GW) + 0.5 };
}
const centers = Object.fromEntries(ORDER.map((id, i) => [id, deepest(i)]));
const regionAt = (x, y) => { const k = Math.floor(y) * GW + Math.floor(x); return region[k] >= 0 ? ORDER[region[k]] : ORDER[seeds[near[k]][2]]; };

// ---- Spots for the seed: 5-unit cells, flagged 1 city, 2 near a highway, 4 coast.
const STEP = 5, SW = Math.ceil(GW / STEP), SH = Math.ceil(GH / STEP);
const cellStat = (cx, cy) => {
  let n = 0, l = 0, u = 0, br = 0; const rc = new Array(ORDER.length).fill(0);
  for (let y = cy * STEP; y < Math.min(GH, cy * STEP + STEP); y++) for (let x = cx * STEP; x < Math.min(GW, cx * STEP + STEP); x++) {
    const k = y * GW + x; n++; l += land[k]; u += urban[k]; br += bright[k]; if (region[k] >= 0) rc[region[k]]++;
  }
  return { land: l / n, urban: u / n, bright: br / n, region: rc.indexOf(Math.max(...rc)), share: Math.max(...rc) / n };
};
const stats = Array.from({ length: SW * SH }, (_, c) => cellStat(c % SW, Math.floor(c / SW)));
const isLand = (c) => stats[c].land >= 0.7 && stats[c].share >= 0.5;
const isSea = (c) => stats[c].land < 0.1;
const ring = (cx, cy, r, test) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = cx + i, b = cy + j; if (a >= 0 && b >= 0 && a < SW && b < SH && test(b * SW + a)) return true; } return false; };
const spotLand = ORDER.map(() => []), spotSea = ORDER.map(() => []);
for (let cy = 0; cy < SH; cy++) for (let cx = 0; cx < SW; cx++) {
  const c = cy * SW + cx, s = stats[c];
  if (isLand(c)) {
    const flags = (s.urban >= 0.3 ? 1 : 0) | (ring(cx, cy, 1, (k) => stats[k].bright >= 0.06) ? 2 : 0) | (ring(cx, cy, 2, isSea) ? 4 : 0);
    spotLand[s.region].push([c, flags]);
  } else if (isSea(c)) {
    // Sea within ~25 units of a shore belongs to the region of the nearest land cell.
    let best = -1, bd = Infinity;
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const a = cx + i, b = cy + j; if (a < 0 || b < 0 || a >= SW || b >= SH) continue;
      const k = b * SW + a; const dd = i * i + j * j;
      if (isLand(k) && dd < bd && dd <= 25) { bd = dd; best = stats[k].region; }
    }
    if (best >= 0 && bd >= 2) spotSea[best].push([c, 0]);
  }
}
const runs = (list) => { const out = []; let last = -2; for (const [k] of list) { if (k === last + 1) out[out.length - 1]++; else out.push(Math.floor(k / SW), k % SW, 1); last = k; } return out; };
console.log(ORDER.map((id, i) => `${id}: ${spotLand[i].length} land (${spotLand[i].filter((c) => c[1] & 1).length} city, ${spotLand[i].filter((c) => c[1] & 2).length} road, ${spotLand[i].filter((c) => c[1] & 4).length} coast), ${spotSea[i].length} sea`).join('\n'));

// ---- Neighborhoods and towns, for "near X" and the map's place names up close.
const STREET = /\b(St|Ave|Rd|Dr|Hwy|Ln|Ct|Blvd|Pkwy|Cir|Way|Pl|Ter|Rte|Route|Trl|Loop|Pass)\b|^(I|US|SR|CR)-|\d|\?|&|\(/;
const groupsOf = new Map();
const add = (name, m) => { if (!groupsOf.has(name)) groupsOf.set(name, []); groupsOf.get(name).push(m); };
const TOWNS = new Set(['Port Gellhorn', 'Ambrosia', 'Hamlet', 'Key Lento', 'Capri', 'Watson Bay', 'Grayson', 'Bonanza', 'Moreau', 'Millport', 'Belville', 'Waning Sands',
  'Southwind', 'Emerald Springs', 'Buckskin', 'Bluegrass', 'Peregrine Bay', 'Starfish Island', 'Gloriana Key', 'Dalton Island', 'Catalan Key', 'Rialto Islands',
  'Vinewood Beach', 'Belpoint', 'Abismo Key', 'Goose Key', 'Maroon Key', 'Frampton Islands']);
for (const m of marks) {
  if (TOWNS.has(m.last)) add(m.last, m);
  if (m.parts.length >= 3 && (m.last === 'Vice City' || m.last === 'Vice Beach') && !STREET.test(m.parts[m.parts.length - 2])) add(m.parts[m.parts.length - 2], m);
}
const median = (a) => { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; };
let areas = [...groupsOf].filter(([, ms]) => ms.length >= 3).map(([name, ms]) => {
  const x = median(ms.map((m) => m.x)), y = median(ms.map((m) => m.y));
  return { name, region: regionAt(x, y), x: r1(x), y: r1(y), n: ms.length };
}).sort((a, b) => b.n - a.n);
// Two names on top of each other: keep the bigger place.
areas = areas.filter((a, i) => !areas.slice(0, i).some((b) => Math.hypot(a.x - b.x, a.y - b.y) < 14));
for (const id of ORDER) if (!areas.some((a) => a.region === id)) throw new Error(`no named place in ${id}`);
console.log(`${areas.length} named places`);

// ---- Real places by map category.
const byCat = {};
for (const m of marks) {
  if (m.tags.includes('unconfirmed')) continue;
  const cat = m.tags.map((t) => CAT_OF_TAG[t]).find(Boolean);
  if (!cat) continue;
  (byCat[cat] ??= []).push([r1(m.x), r1(m.y), m.title === '?' ? null : m.title, regionAt(m.x, m.y)]);
}
for (const [cat, list] of Object.entries(byCat)) if (list.length < 3) delete byCat[cat];
console.log(Object.entries(byCat).map(([c, l]) => `${c} ${l.length}`).join(', '));

// ---- Write
const gen = '// Generated by tools/map/build-gtadb.mjs from gtadb.org\'s GTA VI map (CC BY 4.0, "gtadb.org and all contributors").\n// Do not edit by hand.\n/* eslint-disable */\n';
const tileRange = Object.fromEntries(LEVELS.map((z) => { const [[x0, y0], [x1, y1]] = DAY_RANGE[z]; return [z, [x0 >> 1, y0 >> 1, x1 >> 1, y1 >> 1]]; }));
writeFileSync(join(ROOT, 'apps/mobile/src/ui/map/geo.ts'), `${gen}// The grid: 1 unit = ${S} game units, x east and y south, from the top-left of gtadb's day map (game x ${X0}, y ${Y0}).
export const GRID = { w: ${GW}, h: ${GH} };
/** Tiles (public/tiles/{z}/{x}_{y}.jpg, 512 pixels): at zoom z a tile spans 1024 / 2^z units, starting ${272} units up and left of the grid. */
export const TILES = { size: 512, origin: -272, zoom: ${JSON.stringify(tileRange)} as Record<number, [number, number, number, number]> };
export const CREDIT = 'gtadb.org';
export const CREDIT_URL = 'https://gtadb.org';
export const REGION_PATHS: Record<string, string> = ${JSON.stringify(regionPaths)};
/** [minX, minY, maxX, maxY] of each region on the grid. */
export const REGION_BOX: Record<string, [number, number, number, number]> = ${JSON.stringify(regionBox)};
/** All of Leonida's land on the grid. */
export const STATE_BOX: [number, number, number, number] = ${JSON.stringify(stateBox)};
`);

writeFileSync(join(ROOT, 'packages/seed/src/spots.mjs'), `${gen.replace('Do not edit by hand.', 'Do not edit by hand.\n// Cells of a 5-unit grid, ' + SW + ' across. Each region\'s cells are runs [row, first column, length, ...]. LAND\n// cells carry one flag digit each, in order (1 city, 2 near a highway, 4 coast); SEA is the water just off its shore.')}export const SPOT_STEP = ${STEP};
export const SPOT_W = ${SW};
export const LAND = {
${ORDER.map((id, i) => `  '${id}': [${JSON.stringify(runs(spotLand[i]))}, '${spotLand[i].map((c) => c[1]).join('')}'],`).join('\n')}
};
export const SEA = {
${ORDER.map((id, i) => `  '${id}': ${JSON.stringify(runs(spotSea[i]))},`).join('\n')}
};
`);

writeFileSync(join(ROOT, 'packages/seed/src/gtadb.mjs'), `${gen}
/** Grid position ({ x, y }) of a game position (x east, y north), as on gtadb's map. */
export const g = (x, y) => ({ x: Math.round(((x - ${X0}) / ${S}) * 10) / 10, y: Math.round(((${Y0} - y) / ${S}) * 10) / 10 });

/** Where each region's name goes. */
export const REGION_CENTER = ${JSON.stringify(Object.fromEntries(Object.entries(centers).map(([k, v]) => [k, { x: r1(v.x), y: r1(v.y) }])))};

/** Neighborhoods and towns from gtadb's landmark names: [name, region, x, y]. */
export const AREAS = [
${areas.map((a) => `  ${JSON.stringify([a.name, a.region, a.x, a.y])},`).join('\n')}
];

/** Real places for some map categories, from gtadb's landmarks: [x, y, name or null, region]. */
export const PLACES_BY_CAT = {
${Object.entries(byCat).map(([c, l]) => `  '${c}': ${JSON.stringify(l)},`).join('\n')}
};
`);

// ---- gta6map.io's locations (used with their permission, 2026-12-15): positions, in-game names and categories
// only, from the newest snapshot in tools/map/sources. Same game coordinates as gtadb, so they go on the grid as is.
{
  const dir = join(here, 'sources');
  const file = readdirSync(dir).filter((f) => /^gta6map-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().pop();
  const snap = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  const cats = snap.categories.map((c) => c[0]);
  const clean = (s) => s.replace(/[\t\n]/g, ' ').trim();
  const rows = snap.markers.map(([ref, c, x, y, , name]) => {
    const [gx, gy] = grid(x, y);
    return [ref, c, r1(gx), r1(gy), ORDER.indexOf(regionAt(Math.min(Math.max(gx, 0), GW - 1), Math.min(Math.max(gy, 0), GH - 1))), clean(name)].join('\t');
  });
  writeFileSync(join(ROOT, 'packages/seed/src/gta6map.mjs'), `// Generated by tools/map/build-gtadb.mjs from tools/map/sources/${file}. Do not edit by hand.
/* eslint-disable */
// Locations: gta6map.io, used with its permission (granted 2026-12-15): each marker's position, in-game name and
// category. Not its descriptions, translations, pictures or icons. Taken ${snap.fetched.slice(0, 10)}.
export const SOURCE = { name: 'gta6map.io', url: 'https://gta6map.io', link: 'https://gta6map.io/#loc=', linkEs: 'https://gta6map.io/es#loc=', taken: '${snap.fetched.slice(0, 10)}' };
/** Their category ids; a marker's second field is an index into this list. */
export const CATEGORIES = ${JSON.stringify(cats)};
/** Regions, in the order of a marker's fifth field. */
export const REGION_ORDER = ${JSON.stringify(ORDER)};
/** One marker a line: their id, category index, x and y on the grid, region index, name; tab-separated. */
export const MARKERS = ${JSON.stringify(rows.join('\n'))};
`);
  console.log(`${rows.length} gta6map.io markers in ${cats.length} categories`);
}

// ---- Tiles: gtadb's 256-pixel tiles, four to a 512-pixel tile, sea where the day map has none. Open-sea tiles are
// left out and listed in apps/mobile/src/ui/map/sea.ts.
if (!process.argv.includes('--no-tiles')) {
  const out = join(ROOT, 'apps/mobile/public/tiles');
  rmSync(out, { recursive: true, force: true });
  const SEA_RGB = [47, 144, 176]; // the day map's own open sea, so missing tiles join without a seam
  let n = 0;
  const sea = {};
  for (const z of LEVELS) {
    mkdirSync(join(out, String(z)), { recursive: true });
    const have = new Set(readdirSync(join(DAY, String(z))));
    const [x0, y0, x1, y1] = tileRange[z];
    for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
      const data = Buffer.alloc(512 * 512 * 4);
      for (let i = 0; i < 512 * 512; i++) { data[i * 4] = SEA_RGB[0]; data[i * 4 + 1] = SEA_RGB[1]; data[i * 4 + 2] = SEA_RGB[2]; data[i * 4 + 3] = 255; }
      for (let q = 0; q < 4; q++) {
        const tx = X * 2 + (q & 1), ty = Y * 2 + (q >> 1), file = `${z},${ty},${tx}.jpg`;
        if (!have.has(file)) continue;
        const img = jpeg.decode(readFileSync(join(DAY, String(z), file)), { useTArray: true });
        for (let y = 0; y < 256; y++) img.data.subarray(y * 1024, y * 1024 + 1024).forEach((v, i) => { data[((((q >> 1) * 256 + y) * 512) + (q & 1) * 256) * 4 + i] = v; });
      }
      // Nothing but open sea: no file, the map's sea color shows there (listed in sea.ts).
      let plain = true;
      for (let i = 0; plain && i < data.length; i += 4) plain = Math.abs(data[i] - SEA_RGB[0]) <= 3 && Math.abs(data[i + 1] - SEA_RGB[1]) <= 3 && Math.abs(data[i + 2] - SEA_RGB[2]) <= 3;
      if (plain) { (sea[z] ??= []).push(`${X}_${Y}`); continue; }
      writeFileSync(join(out, String(z), `${X}_${Y}.jpg`), jpeg.encode({ data, width: 512, height: 512 }, 84).data);
      n++;
    }
  }
  writeFileSync(join(ROOT, 'apps/mobile/src/ui/map/sea.ts'), `${gen}/** Tiles of each level that are nothing but open sea ("x_y", space-separated): there are no files for them. */
export const OPEN_SEA: Record<number, string> = ${JSON.stringify(Object.fromEntries(LEVELS.map((z) => [z, (sea[z] ?? []).join(' ')])))};
`);
  console.log(`${n} tiles in apps/mobile/public/tiles, ${Object.values(sea).flat().length} open-sea tiles left out`);
}
