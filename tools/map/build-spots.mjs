// Builds packages/seed/src/spots.mjs: the cells of the drawn map where the seed may put map points.
// It reads the finished drawing (apps/mobile/src/ui/map/geo.ts), lays a grid over it and keeps, per region,
// every land cell that is not a lake, tagged as city, near a highway or on the coast, plus the sea cells
// just off each region's shore (for things found underwater). The seed then spreads the game's real counts
// over these cells, so every point lands on the right kind of ground in the right region.
// Run after build-map: node build-spots.mjs ../../apps/mobile/src/ui/map/geo.ts ../../packages/seed/src/spots.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const [, , IN = '../../apps/mobile/src/ui/map/geo.ts', OUT = '../../packages/seed/src/spots.mjs'] = process.argv;
const src = readFileSync(IN, 'utf8');
const str = (k) => { const m = new RegExp(`export const ${k} = '([^']*)'`).exec(src); if (!m) throw new Error('no ' + k); return m[1]; };
const REGION_PATHS = JSON.parse(/export const REGION_PATHS[^=]*= (\{.*\});/.exec(src)[1]);
const ORDER = ['mount-kalaga', 'ambrosia', 'port-gellhorn', 'grassrivers', 'vice-city', 'leonida-keys'];

/** Parses an SVG path made of M/L/H/V/Z commands (absolute or relative) into rings or polylines. */
function parse(d) {
  const tok = d.match(/[MmLlHhVvZz]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const out = []; let cur = null, cmd = 'M', x = 0, y = 0, sx = 0, sy = 0, i = 0;
  const num = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'Z' || cmd === 'z') { x = sx; y = sy; cur = null; continue; }
    if (cmd === 'M' || cmd === 'm') {
      const a = num(), b = num();
      if (cmd === 'm' && cur !== null) { x += a; y += b; } else if (cmd === 'm') { x += a; y += b; } else { x = a; y = b; }
      sx = x; sy = y; cur = [[x, y]]; out.push(cur); cmd = cmd === 'm' ? 'l' : 'L'; continue;
    }
    if (cmd === 'L') { x = num(); y = num(); } else if (cmd === 'l') { x += num(); y += num(); }
    else if (cmd === 'H') x = num(); else if (cmd === 'h') x += num();
    else if (cmd === 'V') y = num(); else if (cmd === 'v') y += num();
    else throw new Error('command ' + cmd);
    if (!cur) { cur = [[sx, sy]]; out.push(cur); }
    cur.push([x, y]);
  }
  return out;
}

/** Even-odd point in polygon over every ring of a path, with a bounding box per ring to skip most. */
function shape(d) {
  const rings = parse(d).filter((r) => r.length > 2).map((r) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of r) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return { r, b: [x0, y0, x1, y1] };
  });
  return (px, py) => {
    let inside = false;
    for (const { r, b } of rings) {
      if (px < b[0] || px > b[2] || py < b[1] || py > b[3]) continue;
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [xi, yi] = r[i], [xj, yj] = r[j];
        if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
    }
    return inside;
  };
}

const land = shape(str('LAND')), lakes = shape(str('LAKES')), urban = shape(str('URBAN'));
const regions = ORDER.map((id) => shape(REGION_PATHS[id]));
const roadPts = parse(str('ROADS_MAJOR')).flatMap((l) => {
  const pts = [];
  for (let i = 1; i < l.length; i++) {
    const [ax, ay] = l[i - 1], [bx, by] = l[i]; const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
    for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  return pts;
});
// A coarse bucket grid so "near a highway" does not scan every road point.
const B = 20, buckets = new Map();
for (const p of roadPts) { const k = `${Math.floor(p[0] / B)},${Math.floor(p[1] / B)}`; (buckets.get(k) ?? buckets.set(k, []).get(k)).push(p); }
const nearRoad = (x, y, d) => {
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of buckets.get(`${Math.floor(x / B) + i},${Math.floor(y / B) + j}`) ?? []) if (Math.hypot(p[0] - x, p[1] - y) < d) return true;
  return false;
};

const STEP = 5, W = 1000 / STEP, H = 1400 / STEP;
const regionAt = (x, y) => regions.findIndex((inside) => inside(x, y));
const cells = ORDER.map(() => []), sea = ORDER.map(() => []);
const isLand = new Uint8Array(W * H), regionOf = new Int8Array(W * H).fill(-1);
for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
  const x = gx * STEP + STEP / 2, y = gy * STEP + STEP / 2;
  if (!land(x, y)) continue;
  isLand[gy * W + gx] = 1;
  if (lakes(x, y)) continue;
  regionOf[gy * W + gx] = regionAt(x, y);
}
const ring = (gx, gy, r, fn) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = gx + i, b = gy + j; if (a >= 0 && b >= 0 && a < W && b < H && i * i + j * j <= r * r && fn(a, b)) return true; } return false; };
for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
  const k = gy * W + gx, x = gx * STEP + STEP / 2, y = gy * STEP + STEP / 2;
  if (isLand[k]) {
    const r = regionOf[k]; if (r < 0) continue;
    const flags = (urban(x, y) ? 1 : 0) | (nearRoad(x, y, 6) ? 2 : 0) | (ring(gx, gy, 2, (a, b) => !isLand[b * W + a]) ? 4 : 0);
    cells[r].push([k, flags]);
  } else {
    // Sea within ~24 units of a shore belongs to the region of the nearest land cell.
    let best = -1, bd = Infinity;
    for (let j = -6; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const a = gx + i, b = gy + j; if (a < 0 || b < 0 || a >= W || b >= H) continue;
      const r = regionOf[b * W + a]; const dd = i * i + j * j;
      if (r >= 0 && dd < bd && dd <= 25) { bd = dd; best = r; }
    }
    if (best >= 0 && bd >= 2) sea[best].push([k, 0]);
  }
}

// Cells come row by row, so each region is stored as runs: [row, first column, length, ...], plus one
// flag digit per land cell in the same order.
const runs = (list) => { const out = []; let last = -2; for (const [k] of list) { if (k === last + 1) out[out.length - 1]++; else out.push(Math.floor(k / W), k % W, 1); last = k; } return out; };
const stats = ORDER.map((id, i) => `${id}: ${cells[i].length} land (${cells[i].filter((c) => c[1] & 1).length} city, ${cells[i].filter((c) => c[1] & 2).length} road, ${cells[i].filter((c) => c[1] & 4).length} coast), ${sea[i].length} sea`);
console.log(stats.join('\n'));
const js = `// Generated by tools/map/build-spots.mjs from the drawn map (apps/mobile/src/ui/map/geo.ts). Do not edit by hand.
// Cells of a ${STEP}-unit grid, ${W} across. Each region's cells are runs [row, first column, length, ...]. LAND
// cells carry one flag digit each, in order (1 city, 2 near a highway, 4 coast); SEA is the water just off its shore.
/* eslint-disable */
export const SPOT_STEP = ${STEP};
export const SPOT_W = ${W};
export const LAND = {
${ORDER.map((id, i) => `  '${id}': [${JSON.stringify(runs(cells[i]))}, '${cells[i].map((c) => c[1]).join('')}'],`).join('\n')}
};
export const SEA = {
${ORDER.map((id, i) => `  '${id}': ${JSON.stringify(runs(sea[i]))},`).join('\n')}
};
`;
writeFileSync(OUT, js);
console.log(`wrote ${OUT} (${(js.length / 1024).toFixed(0)} KB)`);
