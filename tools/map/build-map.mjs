// Builds the Leonida map from public-domain geography of Florida (US Census cartographic
// boundaries via us-atlas, and Natural Earth 10m). See tools/map/README.md. Usage:
//   node build-map.mjs <dataDir/> <outTsFile> <outSeedGeoFile> [previewSvg]
import { readFileSync, writeFileSync } from 'node:fs';
import * as d3 from 'd3-geo';
import pc from 'polygon-clipping';
import { feature, merge, mesh } from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify, simplify } from 'topojson-simplify';

const [G, OUT_TS, OUT_SEED, OUT_SVG] = process.argv.slice(2);

const W = 1000, H = 1400;
const read = (f) => JSON.parse(readFileSync(G + f));

// ---- Projection: Mercator, Florida from the Forgotten Coast to the Keys fitted to the grid.
const FIT = [-86.0, 24.4, -79.85, 31.0];
const rect = ([x0, y0, x1, y1]) => ({ type: 'Polygon', coordinates: [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]] });
const projection = d3.geoMercator().fitExtent([[30, 30], [W - 30, H - 30]], { type: 'MultiPoint', coordinates: [[FIT[0], FIT[1]], [FIT[2], FIT[3]]] });
const scale = projection.scale(), [tx, ty] = projection.translate();
const P = ([lon, lat]) => {
  const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
  return [scale * l + tx, ty - scale * Math.log(Math.tan(Math.PI / 4 + p / 2))];
};
// Data is kept a bit past the grid so wide screens (letterboxed) still show geography.
const [lonL, latT] = projection.invert([-380, -80]);
const [lonR, latB] = projection.invert([W + 380, H + 80]);
const CLIP = [lonL, latB, lonR, latT];
console.log('scale', scale.toFixed(3), 'translate', tx.toFixed(3), ty.toFixed(3), 'clip', CLIP.map((v) => v.toFixed(2)).join(','));

// ---- polygon helpers (lon/lat, polygon-clipping format: MultiPolygon = Polygon[] = Ring[] = Point[])
const asMulti = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const bboxOf = (mp) => { let b = [Infinity, Infinity, -Infinity, -Infinity]; for (const poly of mp) for (const [x, y] of poly[0]) { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } return b; };
const hits = (b, c) => b[0] <= c[2] && b[2] >= c[0] && b[1] <= c[3] && b[3] >= c[1];
const clipTo = (mp, box) => { const keep = mp.filter((poly) => hits(bboxOf([poly]), box)); return keep.length ? pc.intersection(keep, rect(box).coordinates) : []; };
const union = (...mps) => { const xs = mps.filter((m) => m.length); return xs.length ? pc.union(...xs) : []; };
const shift = (mp, dx, dy) => mp.map((poly) => poly.map((ring) => ring.map(([x, y]) => [x + dx, y + dy])));
function grow(mp, d) {
  const copies = [mp];
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; copies.push(shift(mp, d * Math.cos(a), d * Math.sin(a))); }
  return pc.union(...copies);
}

// ---- Land
const LAND_BOX = [CLIP[0], Math.max(CLIP[1], 23.6), Math.min(CLIP[2], -79.45), CLIP[3]]; // no Cuba, no Bahamas
const landSrc = [...read('ne_10m_land.geojson').features, ...read('ne_10m_minor_islands.geojson').features];
let land = [];
for (const f of landSrc) { const c = clipTo(asMulti(f.geometry), LAND_BOX); if (c.length) land.push(c); }
land = union(...land);

const us = read('us/package/counties-10m.json');
const states = feature(us, us.objects.states).features;
const neighborStates = union(...states.filter((s) => ['01', '13', '28'].includes(s.id)).map((s) => clipTo(asMulti(s.geometry), CLIP)));
const flZone = pc.difference(rect(CLIP).coordinates, neighborStates);
const flLand = pc.intersection(land, flZone);
const neighbors = pc.difference(land, flZone);

// ---- Regions from real county groups (the game's regions are parodies of these areas).
const C = (codes) => codes.map((c) => '12' + c);
const GROUPS = {
  'port-gellhorn': C(['033', '113', '091', '131', '059', '133', '005', '063', '013', '045', '077', '037', '039', '073', '129', '065']),
  'mount-kalaga': C(['079', '123', '047', '121', '067', '029', '023', '041', '003', '125', '007', '089', '031', '019', '109', '107', '001', '075', '083', '035', '127', '017', '069', '119', '053']),
  ambrosia: C(['101', '103', '057', '105', '097', '009', '061', '081', '049', '055', '093', '111', '115', '027', '015', '043', '085', '051', '095', '117']),
  grassrivers: C(['071', '021']),
  'vice-city': [],
  'leonida-keys': [],
};
const counties = feature(us, us.objects.counties).features.filter((f) => f.id.startsWith('12'));
const countyGeom = (fips) => asMulti(counties.find((f) => f.id === fips).geometry);
const half = (mp, lon, east) => pc.intersection(mp, rect(east ? [lon, 20, -70, 35] : [-90, 20, lon, 35]).coordinates);
const monroe = countyGeom('12087');
const monroeMain = monroe.filter((poly) => bboxOf([poly])[3] > 25.2);
const monroeKeys = monroe.filter((poly) => bboxOf([poly])[3] <= 25.2);
const SPLITS = { '12086': -80.5, '12011': -80.44, '12099': -80.3 }; // Miami-Dade, Broward, Palm Beach
const extra = { 'vice-city': [], grassrivers: [monroeMain], ambrosia: [], 'leonida-keys': [monroeKeys] };
for (const [fips, lon] of Object.entries(SPLITS)) {
  const g = countyGeom(fips);
  extra['vice-city'].push(half(g, lon, true));
  (fips === '12099' ? extra.ambrosia : extra.grassrivers).push(half(g, lon, false));
}
const assigned = new Set([...Object.values(GROUPS).flat(), '12087', ...Object.keys(SPLITS)]);
const missing = counties.filter((f) => !assigned.has(f.id)).map((f) => f.id + ' ' + f.properties.name);
if (missing.length) console.log('unassigned counties:', missing.join(', '));

const ORDER = ['vice-city', 'leonida-keys', 'grassrivers', 'ambrosia', 'mount-kalaga', 'port-gellhorn'];
const base = {};
for (const id of ORDER) {
  const ids = GROUPS[id];
  const merged = ids.length ? asMulti(merge(us, us.objects.counties.geometries.filter((g) => ids.includes(g.id)))) : [];
  base[id] = union(merged, ...(extra[id] || []));
}
const regions = {};
let taken = [];
for (const id of ORDER) {
  const others = union(...ORDER.filter((o) => o !== id).map((o) => base[o]));
  let zone = grow(base[id], id === 'leonida-keys' ? 0.05 : 0.07);
  zone = others.length ? pc.difference(zone, others) : zone;
  let r = pc.intersection(flLand, zone);
  if (taken.length) r = pc.difference(r, taken);
  regions[id] = r;
  taken = union(taken, r);
}

const leftover = pc.difference(flLand, taken);
console.log('leftover land polys', leftover.length);

// ---- Other layers
const keepBox = (fs) => fs.map((f) => clipTo(asMulti(f.geometry), CLIP)).filter((m) => m.length);
const lakes = union(...keepBox(read('ne_10m_lakes.geojson').features));
const deep = union(...keepBox(read('ne_10m_bathymetry_K_200.geojson').features));
const deeper = union(...keepBox(read('ne_10m_bathymetry_J_1000.geojson').features));
const deepest = union(...keepBox(read('ne_10m_bathymetry_H_3000.geojson').features));
const parks = pc.intersection(union(...keepBox(read('ne_10m_parks_and_protected_lands_area.geojson').features)), flLand);
const urban = pc.intersection(union(...keepBox(read('ne_10m_urban_areas.geojson').features)), flLand);

const lineClip = (coords, box) => {
  // Keep only the runs of a line that fall inside the box.
  const out = []; let run = [];
  const inside = ([x, y]) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3];
  for (const p of coords) { if (inside(p)) run.push(p); else { if (run.length > 1) out.push(run); run = []; } }
  if (run.length > 1) out.push(run);
  return out;
};
const linesOf = (fs, box) => fs.flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates).flatMap((c) => lineClip(c, box)));
const ROAD_BOX = [CLIP[0], 24.4, -79.9, CLIP[3]];
const roadsAll = read('ne_10m_roads.geojson').features.filter((f) => f.properties.sov_a3 === 'USA');
const roadsMajor = linesOf(roadsAll.filter((f) => f.properties.expressway === 1), ROAD_BOX);
const roadsMinor = linesOf(roadsAll.filter((f) => f.properties.expressway !== 1 && f.properties.scalerank <= 7), ROAD_BOX);
const rivers = linesOf(read('ne_10m_rivers_lake_centerlines.geojson').features, CLIP);
const countyLines = mesh(us, us.objects.counties, (a, b) => a !== b && a.id.startsWith('12') && b.id.startsWith('12'));
const countyLineCoords = countyLines.coordinates;

// The Florida Reef Tract, roughly: a chain of reefs offshore of the Keys.
const REEF = [[-80.09, 25.6], [-80.15, 25.38], [-80.25, 25.2], [-80.37, 25.03], [-80.52, 24.9], [-80.62, 24.85], [-80.8, 24.76], [-80.98, 24.67], [-81.1, 24.63], [-81.3, 24.57], [-81.42, 24.54], [-81.6, 24.5], [-81.8, 24.46], [-81.95, 24.45]];

// ---- Project, build one topology so shared borders simplify the same way.
const projPoly = (mp) => ({ type: 'MultiPolygon', coordinates: mp.map((poly) => poly.map((ring) => ring.map(P))) });
const projLines = (ls) => ({ type: 'MultiLineString', coordinates: ls.map((l) => l.map(P)) });
const objects = {
  land: projPoly(flLand), neighbors: projPoly(neighbors), lakes: projPoly(lakes), deep: projPoly(deep), deeper: projPoly(deeper), deepest: projPoly(deepest),
  parks: projPoly(parks), urban: projPoly(urban),
  roadsMajor: projLines(roadsMajor), roadsMinor: projLines(roadsMinor), rivers: projLines(rivers), counties: projLines(countyLineCoords),
  regions: { type: 'FeatureCollection', features: ORDER.map((id) => ({ type: 'Feature', id, properties: {}, geometry: projPoly(regions[id]) })) },
};
let topo = topology(objects, 1e6);
topo = presimplify(topo);
const MIN = Number(process.env.MIN_AREA || 0.35);
topo = simplify(topo, MIN);
const regionGeo = (id) => feature(topo, topo.objects.regions).features.find((f) => f.id === id).geometry;
const geo = (k) => { const f = feature(topo, topo.objects[k]); return f.geometry || { type: 'MultiPolygon', coordinates: [] }; };

// ---- Encode as compact SVG path data (relative moves, one decimal).
const r1 = (v) => Math.round(v * 10) / 10;
const num = (v) => { const s = String(r1(v)); return s.replace(/^(-?)0\./, '$1.'); };
function encRing(ring, close) {
  if (ring.length < 2) return '';
  let [px, py] = [r1(ring[0][0]), r1(ring[0][1])];
  let s = `M${num(px)} ${num(py)}`;
  const parts = [];
  for (let i = 1; i < ring.length; i++) {
    const x = r1(ring[i][0]), y = r1(ring[i][1]);
    const dx = r1(x - px), dy = r1(y - py);
    if (dx === 0 && dy === 0) continue;
    parts.push(`${num(dx)}${dy < 0 ? '' : ' '}${num(dy)}`);
    px = x; py = y;
  }
  if (!parts.length) return '';
  s += 'l' + parts.join(' ').replace(/ -/g, '-');
  return s + (close ? 'z' : '');
}
const areaOf = (ring) => { let a = 0; for (let i = 0, n = ring.length; i < n - 1; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]; return Math.abs(a / 2); };
function encPoly(g, minRing = 0.8) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  return polys.flatMap((poly) => poly.filter((ring) => areaOf(ring) >= minRing).map((ring) => encRing(ring, true))).join('');
}
function encLines(g, minLen = 0) {
  const ls = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
  return ls.filter((l) => { let d = 0; for (let i = 1; i < l.length; i++) d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return d >= minLen; }).map((l) => encRing(l, false)).join('');
}

const out = {
  LAND: encPoly(geo('land'), 0.6),
  NEIGHBORS: encPoly(geo('neighbors'), 2),
  LAKES: encPoly(geo('lakes'), 3),
  DEEP: encPoly(geo('deep'), 20),
  DEEPER: encPoly(geo('deeper'), 20),
  DEEPEST: encPoly(geo('deepest'), 20),
  BORDERS: encLines(mesh(topo, topo.objects.regions, (a, b) => a !== b), 0),
  PARKS: encPoly(geo('parks'), 10),
  URBAN: encPoly(geo('urban'), 6),
  ROADS_MAJOR: encLines(geo('roadsMajor'), 4),
  ROADS_MINOR: encLines(geo('roadsMinor'), 8),
  RIVERS: encLines(geo('rivers'), 10),
  COUNTY_LINES: encLines(geo('counties'), 0),
  REEF: encRing(REEF.map(P), false),
};
const REGION_PATHS = Object.fromEntries(ORDER.map((id) => [id, encPoly(regionGeo(id), 0.6)]));

// Region boxes (grid units) for the focus view, from the simplified polygons.
const REGION_BOX = {};
for (const id of ORDER) {
  const g = regionGeo(id);
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const poly of g.coordinates || []) for (const [x, y] of poly[0]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
  if (g.type === 'Polygon') for (const [x, y] of g.coordinates[0]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
  REGION_BOX[id] = [Math.max(0, b[0]), Math.max(0, b[1]), Math.min(W, b[2]), Math.min(H, b[3])].map((v) => Math.round(v));
}

// ---- City lights: seeded dots inside urban areas; tree ticks inside parks.
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function inRing(pt, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; }
function inPoly(pt, g) { const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; return polys.some((poly) => inRing(pt, poly[0]) && !poly.slice(1).some((h) => inRing(pt, h))); }
function scatter(g, density, seed, box = [-400, -100, W + 400, H + 100]) {
  const rnd = mulberry(seed); const pts = [];
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates || [];
  for (const poly of polys) {
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of poly[0]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
    const n = Math.round(((b[2] - b[0]) * (b[3] - b[1])) / density);
    for (let i = 0; i < n; i++) {
      const p = [b[0] + rnd() * (b[2] - b[0]), b[1] + rnd() * (b[3] - b[1])];
      if (p[0] < box[0] || p[0] > box[2] || p[1] < box[1] || p[1] > box[3]) continue;
      if (inPoly(p, { type: 'Polygon', coordinates: poly })) pts.push(p);
    }
  }
  return pts;
}
const lights = scatter(geo('urban'), 26, 7);
out.LIGHTS = lights.map(([x, y]) => `M${num(x)} ${num(y)}h0`).join('');
const marsh = scatter(geo('parks'), 70, 11);
out.MARSH = marsh.map(([x, y]) => `M${num(x)} ${num(y)}h4`).join('');

// ---- Mount Kalaga: invented relief (Florida is flat; the game's region has a mountain).
const PEAK = P([-81.78, 29.22]);
const rings = [];
for (let k = 1; k <= 6; k++) {
  const rnd = mulberry(100 + k); const pts = [];
  const ph = rnd() * 6.28, ph2 = rnd() * 6.28;
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = k * 9 * (1 + 0.18 * Math.sin(3 * a + ph) + 0.1 * Math.sin(5 * a + ph2));
    pts.push([PEAK[0] + Math.cos(a) * rad * 1.25, PEAK[1] + Math.sin(a) * rad]);
  }
  pts[pts.length - 1] = pts[0];
  rings.push(encRing(pts, true));
}
out.RELIEF = rings.join('');

const sizes = Object.fromEntries([...Object.entries(out), ...Object.entries(REGION_PATHS).map(([k, v]) => ['r:' + k, v])].map(([k, v]) => [k, v.length]));
console.log(sizes, 'total', Object.values(sizes).reduce((a, b) => a + b, 0));

// ---- Write the app module.
const header = `// Generated by the map build script from public-domain geography: US Census cartographic boundaries
// (via us-atlas) and Natural Earth 10m. Leonida is a parody of Florida, so the app draws real Florida
// and maps each of the game's regions onto the area it is based on. Grid: 1000 x 1400, north up.
// Do not edit by hand.
/* eslint-disable */
`;
let ts = header;
for (const [k, v] of Object.entries(out)) ts += `export const ${k} = '${v}';\n`;
ts += `export const REGION_PATHS: Record<string, string> = ${JSON.stringify(REGION_PATHS)};\n`;
ts += `/** [minX, minY, maxX, maxY] of each region on the grid. */\nexport const REGION_BOX: Record<string, [number, number, number, number]> = ${JSON.stringify(REGION_BOX)};\n`;
ts += `export const PEAK = [${PEAK.map((v) => Math.round(v)).join(', ')}] as const;\n`;
writeFileSync(OUT_TS, ts);

// ---- Write the seed projection.
const seed = `// Generated by the map build script. The app's map is real Florida geography in Mercator, fitted to
// the 1000 x 1400 grid; project() turns a real-world [lon, lat] into a grid point.
export const PROJECTION = { scale: ${scale.toFixed(4)}, tx: ${tx.toFixed(4)}, ty: ${ty.toFixed(4)} };

/** [lon, lat] in degrees to [x, y] on the app's map grid (rounded). */
export function project([lon, lat]) {
  const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
  return [Math.round(PROJECTION.scale * l + PROJECTION.tx), Math.round(PROJECTION.ty - PROJECTION.scale * Math.log(Math.tan(Math.PI / 4 + p / 2)))];
}
`;
writeFileSync(OUT_SEED, seed);

// ---- Optional quick preview.
if (OUT_SVG) {
  const colors = { 'vice-city': '#FF5FA2', 'leonida-keys': '#3FD6C8', grassrivers: '#7BD389', ambrosia: '#FFAD36', 'mount-kalaga': '#9C8CFF', 'port-gellhorn': '#FF7A59' };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-380 -80 1760 1560" width="1760" height="1560">
<rect x="-400" y="-100" width="1800" height="1600" fill="#2C6E8A"/>
<path d="${out.DEEP}" fill="#173250"/>
<path d="${out.NEIGHBORS}" fill="#2A1D33" stroke="#000" stroke-opacity=".3"/>
<path d="${out.LAND}" fill="#47295A" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>
${ORDER.map((id) => `<path d="${REGION_PATHS[id]}" fill="${colors[id]}" fill-opacity=".28" stroke="${colors[id]}" stroke-width="1.5"/>`).join('\n')}
<path d="${out.PARKS}" fill="#7BD389" fill-opacity=".18"/>
<path d="${out.MARSH}" stroke="#7BD389" stroke-opacity=".5" stroke-width="1" />
<path d="${out.URBAN}" fill="#FFAD36" fill-opacity=".3"/>
<path d="${out.LIGHTS}" stroke="#FFE2A8" stroke-width="2.2" stroke-linecap="round"/>
<path d="${out.LAKES}" fill="#2C6E8A" stroke="#6FE0E0" stroke-opacity=".4"/>
<path d="${out.RIVERS}" fill="none" stroke="#6FE0E0" stroke-opacity=".6" stroke-width="1.6"/>
<path d="${out.COUNTY_LINES}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1"/>
<path d="${out.ROADS_MINOR}" fill="none" stroke="#FFC76B" stroke-opacity=".35" stroke-width="1.4"/>
<path d="${out.ROADS_MAJOR}" fill="none" stroke="#FFC76B" stroke-opacity=".9" stroke-width="2.6"/>
<path d="${out.REEF}" fill="none" stroke="#6FE0E0" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>
<path d="${out.RELIEF}" fill="none" stroke="#fff" stroke-opacity=".3"/>
<rect x="0" y="0" width="1000" height="1400" fill="none" stroke="#fff" stroke-dasharray="8 8"/>
</svg>`;
  writeFileSync(OUT_SVG, svg);
}
