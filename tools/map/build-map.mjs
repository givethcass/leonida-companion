// Builds the Leonida map from public-domain geography of Florida (US Census cartographic
// boundaries via us-atlas, and Natural Earth 10m). See tools/map/README.md. Usage:
//   node build-map.mjs <dataDir/> <outTsFile> [previewSvg]
import { readFileSync, writeFileSync } from 'node:fs';
import pc from 'polygon-clipping';
import { contours } from 'd3-contour';
import { feature, merge, mesh } from 'topojson-client';
import { topology } from 'topojson-server';
import { BEND, projectExact, toGrid } from '../../packages/seed/src/geo.mjs';
import { presimplify, simplify } from 'topojson-simplify';

const [G, OUT_TS, OUT_SVG] = process.argv.slice(2);

const W = 1000, H = 1400;
const read = (f) => JSON.parse(readFileSync(G + f));

// ---- Projection: real Florida reshaped into the island (packages/seed/src/geo.mjs).
const rect = ([x0, y0, x1, y1]) => ({ type: 'Polygon', coordinates: [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]] });
if (process.env.MEASURE) Object.assign(BEND.fit, { s: 1, x0: 0, y0: 0, ox: 0, oy: 0 });
const CLIP = [-91.5, 23.14, -77.17, 32.4];

// ---- polygon helpers (polygon-clipping format: MultiPolygon = Polygon[] = Ring[] = Point[])
const asMulti = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const bboxOf = (mp) => { let b = [Infinity, Infinity, -Infinity, -Infinity]; for (const poly of mp) for (const [x, y] of poly[0]) { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } return b; };
const hits = (b, c) => b[0] <= c[2] && b[2] >= c[0] && b[1] <= c[3] && b[3] >= c[1];
const clipTo = (mp, box) => { const keep = mp.filter((poly) => hits(bboxOf([poly]), box)); return keep.length ? pc.intersection(keep, rect(box).coordinates) : []; };
const union = (...mps) => { const xs = mps.filter((m) => m.length); return xs.length ? pc.union(...xs) : []; };
const minus = (a, b) => (a.length && b.length ? pc.difference(a, b) : a);
const shift = (mp, dx, dy) => mp.map((poly) => poly.map((ring) => ring.map(([x, y]) => [x + dx, y + dy])));
function grow(mp, d) {
  const copies = [mp];
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; copies.push(shift(mp, d * Math.cos(a), d * Math.sin(a))); }
  return pc.union(...copies);
}
function inRing(pt, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; }
/** Point-in-MultiPolygon with a bounding-box test first. */
function inside(mp) {
  const polys = mp.map((poly) => ({ poly, b: bboxOf([poly]) }));
  return (pt) => polys.some(({ poly, b }) => pt[0] >= b[0] && pt[0] <= b[2] && pt[1] >= b[1] && pt[1] <= b[3] && inRing(pt, poly[0]) && !poly.slice(1).some((h) => inRing(pt, h)));
}
// Long straight segments are split first so the reshaping curves them like everything else.
const dense = (line, step = 0.02) => { const out = []; for (let i = 0; i < line.length; i++) { const p = line[i]; if (i) { const q = line[i - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / step); for (let k = 1; k < n; k++) out.push([q[0] + ((p[0] - q[0]) * k) / n, q[1] + ((p[1] - q[1]) * k) / n]); } out.push(p); } return out; };

// ---- Land: Florida only (Leonida is an island), without Cuba or the Bahamas.
const LAND_BOX = [CLIP[0], Math.max(CLIP[1], 23.6), Math.min(CLIP[2], -79.45), CLIP[3]];
const landSrc = [...read('ne_10m_land.geojson').features, ...read('ne_10m_minor_islands.geojson').features];
let land = [];
for (const f of landSrc) { const c = clipTo(asMulti(f.geometry), LAND_BOX); if (c.length) land.push(c); }
land = union(...land);
// Invented islands in Vice City's bay: Starfish Island's cluster and a port island (not in the real bay).
const blob = (lon, lat, rx, ry, rot = 0, n = 24) => [[Array.from({ length: n + 1 }, (_, i) => { const a = ((i % n) / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [lon + x * Math.cos(rot) - y * Math.sin(rot), lat + x * Math.sin(rot) + y * Math.cos(rot)]; })]];
const ISLANDS = [blob(-80.152, 25.776, 0.011, 0.006, 0.3), blob(-80.163, 25.769, 0.009, 0.005, -0.2), blob(-80.146, 25.765, 0.008, 0.005, 0.5), blob(-80.178, 25.758, 0.026, 0.006, 0.15)];
land = union(land, ...ISLANDS);

const us = read('us/package/counties-10m.json');
const states = feature(us, us.objects.states).features;
const neighborStates = union(...states.filter((s) => ['01', '13', '28'].includes(s.id)).map((s) => clipTo(asMulti(s.geometry), CLIP)));
// Florida's own box, so barrier islands of Georgia or Alabama (outside the Census state outlines) stay out.
const FL_BOX = [[[[-87.65, 24.3], [-79.8, 24.3], [-79.8, 30.72], [-81.7, 30.72], [-81.7, 31.01], [-87.65, 31.01], [-87.65, 24.3]]]];
const flZone = pc.intersection(pc.difference(rect(CLIP).coordinates, neighborStates), FL_BOX);
// The Dry Tortugas would land far out in the Gulf, so they stay off the map.
const flLand = pc.intersection(land, flZone).filter((poly) => { const b = bboxOf([poly]); return !(b[2] < -82.5 && b[3] < 25); });
const inFL = inside(flZone);

// ---- Regions from real county groups (the game's regions are parodies of these areas). The Panhandle's
// eastern end lands on the island's north coast, so it joins Mount Kalaga; the rest is Port Gellhorn.
const C = (codes) => codes.map((c) => '12' + c);
const GROUPS = {
  'port-gellhorn': C(['033', '113', '091', '131', '059', '133', '005', '045']),
  'mount-kalaga': C(['037', '077', '039', '073', '129', '065', '063', '013', '079', '123', '047', '121', '067', '029', '023', '041', '003', '125', '007', '089', '031', '019', '109', '107', '001', '075', '083', '035', '127', '017', '069', '119', '053']),
  ambrosia: C(['101', '103', '057', '105', '097', '009', '061', '081', '049', '055', '093', '111', '115', '027', '015', '043', '085', '051', '095', '117']),
  grassrivers: C(['071', '021']),
  'vice-city': [],
  'leonida-keys': [],
};
const counties = feature(us, us.objects.counties).features.filter((f) => f.id.startsWith('12'));
const countyGeom = (fips) => asMulti(counties.find((f) => f.id === fips).geometry);
const half = (mp, lon, east) => pc.intersection(mp, rect(east ? [lon, 20, -70, 35] : [-90, 20, lon, 35]).coordinates);
const monroe = countyGeom('12087');
const isMainland = (poly) => { const b = bboxOf([poly]); return b[3] > 25.2 && b[0] < -80.9; }; // Key Largo reaches 25.3 too
const monroeMain = monroe.filter(isMainland);
const monroeKeys = monroe.filter((poly) => !isMainland(poly));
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
const regionsLL = {};
let taken = [];
for (const id of ORDER) {
  const others = union(...ORDER.filter((o) => o !== id).map((o) => base[o]));
  let zone = grow(base[id], id === 'leonida-keys' ? 0.05 : 0.07);
  zone = others.length ? pc.difference(zone, others) : zone;
  let r = pc.intersection(flLand, zone);
  if (taken.length) r = pc.difference(r, taken);
  regionsLL[id] = r;
  taken = union(taken, r);
}

// ---- Other layers (lon/lat), kept to Florida.
const keepBox = (fs) => fs.map((f) => clipTo(asMulti(f.geometry), CLIP)).filter((m) => m.length);
const lakesLL = pc.intersection(union(...keepBox(read('ne_10m_lakes.geojson').features)), flZone);
const parksLL = pc.intersection(union(...keepBox(read('ne_10m_parks_and_protected_lands_area.geojson').features)), flLand);
const urbanLL = pc.intersection(union(...keepBox(read('ne_10m_urban_areas.geojson').features)), flLand);
const linesOf = (fs) => fs.flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates));
const roadsAll = read('ne_10m_roads.geojson').features.filter((f) => f.properties.sov_a3 === 'USA');
const roadsMajorLL = linesOf(roadsAll.filter((f) => f.properties.expressway === 1));
const roadsMinorLL = linesOf(roadsAll.filter((f) => f.properties.expressway !== 1 && f.properties.scalerank <= 7));
const riversLL = linesOf(read('ne_10m_rivers_lake_centerlines.geojson').features);
const countyLinesLL = mesh(us, us.objects.counties, (a, b) => a !== b && a.id.startsWith('12') && b.id.startsWith('12')).coordinates;
// The Florida Reef Tract, roughly: a chain of reefs offshore of the Keys.
const REEF = [[-80.09, 25.6], [-80.15, 25.38], [-80.25, 25.2], [-80.37, 25.03], [-80.52, 24.9], [-80.62, 24.85], [-80.8, 24.76], [-80.98, 24.67], [-81.1, 24.63], [-81.3, 24.57], [-81.42, 24.54], [-81.6, 24.5], [-81.8, 24.46], [-81.95, 24.45]];

// ---- Lay the two pieces on the grid. The Panhandle (west of the cut) is bent over the peninsula's
// northwest; whatever of the peninsula falls under its footprint is dropped, so nothing shows twice.
const CUT = BEND.arm.cut;
const WEST = rect([-90, 20, CUT, 35]).coordinates, EAST = rect([CUT, 20, -75, 35]).coordinates;
const projMP = (mp, arm) => mp.map((poly) => poly.map((ring) => dense(ring).map((p) => projectExact(p, arm))));
const FOOT = projMP(pc.intersection(flZone, WEST), true);
const inFoot = inside(FOOT);
function place(mp) {
  if (!mp.length) return [];
  const w = pc.intersection(mp, WEST), e = pc.intersection(mp, EAST);
  return union(w.length ? projMP(w, true) : [], minus(e.length ? projMP(e, false) : [], FOOT));
}
function placeLines(ls) {
  const out = [];
  for (const l of ls) {
    let run = [], arm = null;
    const flush = () => { if (run.length > 1) out.push(run); run = []; };
    for (const p of dense(l)) {
      if (!inFL(p)) { flush(); continue; }
      const a = p[0] < CUT;
      if (arm !== null && a !== arm) flush();
      arm = a;
      const q = projectExact(p, a);
      if (!a && inFoot(q)) { flush(); continue; }
      run.push(q);
    }
    flush();
  }
  return out;
}

// Invented: a bigger island at the far end of the Keys (the game's Keys end in one), drawn on the sheet.
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function isle([cx, cy], rx, ry, rot, seed, n = 320) {
  const rnd = mulberry(seed), waves = Array.from({ length: 12 }, (_, i) => ({ f: 2 + i * 2 + Math.floor(rnd() * 3), a: 0.2 / (1 + i * 1.5), p: rnd() * 6.28 }));
  const ring = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const k = 1 + waves.reduce((s, w) => s + w.a * Math.sin(w.f * t + w.p), 0);
    const x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k;
    ring.push(toGrid([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]));
  }
  ring.push(ring[0]);
  return [[ring]];
}
const ISLES = BEND.isles.map(([x, y, rx, ry, rot, region], i) => ({ region, g: isle([x, y], rx, ry, rot, 41 + i) }));

const landG = union(place(flLand), ...ISLES.map((i) => i.g));
const regionsG = Object.fromEntries(ORDER.map((id) => [id, union(place(regionsLL[id]), ...ISLES.filter((i) => i.region === id).map((i) => i.g))]));

// ---- Sea floor: invented, from the distance to the island's coast, so the shelf follows the new shape.
function shelves(landMP, levels) {
  const cell = 5, x0 = -700, y0 = -600, nx = 480, ny = 560;
  const big = 1e9, f = new Float64Array(nx * ny).fill(big);
  const edges = [];
  for (const poly of landMP) for (const ring of poly) for (let i = 1; i < ring.length; i++) edges.push([ring[i - 1], ring[i]]);
  for (let j = 0; j < ny; j++) {
    const yc = y0 + (j + 0.5) * cell, xs = [];
    for (const [[ax, ay], [bx, by]] of edges) if ((ay > yc) !== (by > yc)) xs.push(ax + ((yc - ay) * (bx - ax)) / (by - ay));
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.max(0, Math.ceil((xs[k] - x0) / cell - 0.5)), i1 = Math.min(nx - 1, Math.floor((xs[k + 1] - x0) / cell - 0.5));
      for (let i = i0; i <= i1; i++) f[j * nx + i] = 0;
    }
  }
  // Exact squared distance transform (Felzenszwalb and Huttenlocher), columns then rows.
  const dt1 = (get, set, n) => {
    const v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
    for (let q = 0; q < n; q++) g[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + g[v[k]]); }
  };
  for (let i = 0; i < nx; i++) dt1((q) => f[q * nx + i], (q, val) => { f[q * nx + i] = val; }, ny);
  for (let j = 0; j < ny; j++) dt1((q) => f[j * nx + q], (q, val) => { f[j * nx + q] = val; }, nx);
  // Distance in grid units, scaled by a slow wobble so the shelf is wider in some places than others.
  const wob = (x, y) => 1 + 0.32 * Math.sin(x / 190 + 1.3) * Math.sin(y / 230 + 0.4) + 0.18 * Math.sin((x + y) / 110 + 2.1) + 0.1 * Math.sin((x - y) / 70 + 4.2);
  const vals = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * cell, y = y0 + (j + 0.5) * cell; vals[j * nx + i] = -(Math.sqrt(f[j * nx + i]) * cell) / wob(x, y); }
  const cs = contours().size([nx, ny]).thresholds(levels.map((l) => -l))(vals);
  const world = rect([x0 + cell, y0 + cell, x0 + (nx - 1) * cell, y0 + (ny - 1) * cell]).coordinates;
  return levels.map((l) => cs.find((c) => c.value === -l)).map((c) => {
    const shelf = c.coordinates.map((poly) => poly.map((ring) => ring.map(([i, j]) => [x0 + i * cell, y0 + j * cell])));
    return minus([world], shelf);
  });
}
const [deepG, deeperG, deepestG] = shelves(landG, [42, 120, 230]);

// ---- One topology so shared borders simplify the same way.
const MP = (coordinates) => ({ type: 'MultiPolygon', coordinates });
const ML = (coordinates) => ({ type: 'MultiLineString', coordinates });
const objects = {
  land: MP(landG), lakes: MP(place(lakesLL)), deep: MP(deepG), deeper: MP(deeperG), deepest: MP(deepestG),
  parks: MP(place(parksLL)), urban: MP(place(urbanLL)),
  roadsMajor: ML(placeLines(roadsMajorLL)), roadsMinor: ML(placeLines(roadsMinorLL)), rivers: ML(placeLines(riversLL)), counties: ML(placeLines(countyLinesLL)),
  regions: { type: 'FeatureCollection', features: ORDER.map((id) => ({ type: 'Feature', id, properties: {}, geometry: MP(regionsG[id]) })) },
};
if (process.env.MEASURE) {
  const b = bboxOf(landG);
  const w = b[2] - b[0], h = b[3] - b[1], sc = Math.min(850 / w, 1200 / h); // leaves sea on the east for Vice City's name
  console.log('land bbox before fit', b.map((v) => v.toFixed(1)).join(', '));
  console.log(`fit: { s: ${sc.toFixed(4)}, x0: ${b[0].toFixed(1)}, y0: ${b[1].toFixed(1)}, ox: ${(40 + (850 - w * sc) / 2).toFixed(1)}, oy: ${(110 + (1200 - h * sc) / 2).toFixed(1)} }`);
  process.exit(0);
}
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
  REEF: encRing(REEF.map((p) => projectExact(p, false)), false),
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

// ---- Mount Kalaga: an invented range (Florida is flat; the game's region has mountains).
const PEAKS = [[-81.8, 29.25, 7], [-82.02, 29.5, 5], [-81.6, 29.48, 4], [-82.2, 29.2, 3]].map(([lon, lat, n]) => [...projectExact([lon, lat], false), n]);
const rings = [];
PEAKS.forEach(([px, py, n], j) => {
  for (let k = 1; k <= n; k++) {
    const rnd = mulberry(100 + j * 10 + k); const pts = [];
    const ph = rnd() * 6.28, ph2 = rnd() * 6.28;
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const rad = k * 8 * (1 + 0.2 * Math.sin(3 * a + ph) + 0.12 * Math.sin(5 * a + ph2));
      pts.push([px + Math.cos(a) * rad * 1.3, py + Math.sin(a) * rad]);
    }
    pts[pts.length - 1] = pts[0];
    rings.push(encRing(pts, true));
  }
});
out.RELIEF = rings.join('');

const sizes = Object.fromEntries([...Object.entries(out), ...Object.entries(REGION_PATHS).map(([k, v]) => ['r:' + k, v])].map(([k, v]) => [k, v.length]));
console.log(sizes, 'total', Object.values(sizes).reduce((a, b) => a + b, 0));

// ---- Write the app module.
const header = `// Generated by tools/map from public-domain geography: US Census cartographic boundaries (via us-atlas)
// and Natural Earth 10m. Leonida parodies Florida, so the map starts from real Florida and reshapes it into
// an island laid out like the game's (packages/seed/src/geo.mjs); each region covers the area it is based
// on, plus a few invented features (the island at the end of the Keys, Vice City's islands, Mount Kalaga's
// range, the sea floor). Grid: 1000 x 1400, north up.
// Do not edit by hand.
/* eslint-disable */
`;
let ts = header;
for (const [k, v] of Object.entries(out)) ts += `export const ${k} = '${v}';\n`;
ts += `export const REGION_PATHS: Record<string, string> = ${JSON.stringify(REGION_PATHS)};\n`;
ts += `/** [minX, minY, maxX, maxY] of each region on the grid. */\nexport const REGION_BOX: Record<string, [number, number, number, number]> = ${JSON.stringify(REGION_BOX)};\n`;
{
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  const g = geo('land'); for (const poly of g.coordinates) for (const [x, y] of poly[0]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
  ts += `/** Leonida's land on the grid, with sea around it and room east and south for the Vice City and Keys names. */\nexport const STATE_BOX: [number, number, number, number] = ${JSON.stringify([b[0] - 20, b[1] - 25, b[2] + 75, b[3] + 55].map(Math.round))};\n`;
}
ts += `export const PEAKS: [number, number][] = ${JSON.stringify(PEAKS.map(([x, y]) => [Math.round(x), Math.round(y)]))};\n`;
writeFileSync(OUT_TS, ts);

// ---- Optional quick preview.
if (OUT_SVG) {
  const colors = { 'vice-city': '#FF5FA2', 'leonida-keys': '#3FD6C8', grassrivers: '#7BD389', ambrosia: '#FFAD36', 'mount-kalaga': '#9C8CFF', 'port-gellhorn': '#FF7A59' };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -50 1400 1500" width="1400" height="1500">
<rect x="-400" y="-100" width="1800" height="1600" fill="#2C6E8A"/>
<path d="${out.DEEP}" fill="#173250"/>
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
