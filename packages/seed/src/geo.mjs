// Where things go on the app's map. Leonida parodies Florida, so the map starts from real Florida and
// reshapes it into an island laid out like the game's: the Panhandle wraps the northwest (Port Gellhorn's
// coast), the mountains and the big lake are up north, Vice City and its beach on the east coast, the
// wetlands down south and the Keys curling southwest into a bigger island. The layout follows where the
// game puts each area; every coastline is still real Florida, reshaped, so nothing is traced from the
// game's map. The same layout() is used by tools/map to draw the map and by the seed to place regions
// and places.

// ---- Small helpers
/** Monotone piecewise-cubic interpolation through [x, y] knots sorted by x (Fritsch-Carlson). */
function curve(knots) {
  const xs = knots.map((k) => k[0]), ys = knots.map((k) => k[1]), n = xs.length;
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = Math.hypot(a, b);
    if (h > 3) { m[i] = (3 * a * d[i]) / h; m[i + 1] = (3 * b * d[i]) / h; }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0] + m[0] * (x - xs[0]);
    if (x >= xs[n - 1]) return ys[n - 1] + m[n - 1] * (x - xs[n - 1]);
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
// Deterministic smooth noise for the coast warp.
const hash = (i, j) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y) => vnoise(x, y) * 0.62 + vnoise(x * 2.1 + 7.3, y * 2.1 + 3.1) * 0.28 + vnoise(x * 4.3 + 1.7, y * 4.3 + 9.2) * 0.1;

// ---- The shape. Two pieces of real Florida, laid out on a 400 x 500 sheet (later fitted to the grid).
// The peninsula: every source row (a latitude) is stretched between its own coasts (west, east) and laid
// between the island's coasts at its new height (W, E). u is longitude scaled to look square at 28°N.
// The Panhandle (west of arm.cut) is bent around the island's northwest as a band, Gulf coast out, so
// it becomes the north and west coast (Port Gellhorn) and covers the peninsula's straight state lines.
export const BEND = {
  row: [[24.5, 474], [24.55, 472], [24.71, 462], [24.92, 442], [25.15, 425], [25.5, 340], [25.8, 265], [26.1, 222], [26.5, 182], [26.95, 150], [27.4, 136], [28.0, 122], [29.0, 103], [30.0, 82], [30.75, 60]],
  west: [[24.5, -0.35], [24.7, -0.2], [24.9, -0.05], [25.15, 0.3], [25.25, 0.3], [25.4, 0.25], [25.6, 0.17], [25.8, 0.0], [25.95, -0.2], [26.1, -0.3], [26.5, -0.62], [26.95, -0.85], [27.4, -1.08], [28.0, -1.2], [28.6, -1.1], [29.0, -1.25], [29.3, -1.55], [29.7, -2.0], [30.1, -2.46], [30.75, -2.46]],
  east: [[24.5, 0.45], [24.7, 0.6], [24.9, 0.85], [25.15, 1.02], [25.5, 1.18], [25.8, 1.23], [26.1, 1.25], [26.5, 1.29], [26.95, 1.25], [27.4, 1.1], [28.0, 0.87], [29.0, 0.55], [30.0, 0.17], [30.75, 0.05]],
  W: [[60, 225], [66, 210], [70, 192], [80, 169], [100, 142], [125, 122], [150, 110], [180, 101], [207, 99], [230, 101], [242, 103], [255, 100], [306, 104], [340, 106], [380, 112], [413, 126], [428, 143], [443, 130], [466, 110], [472, 118]],
  E: [[60, 290], [84, 310], [110, 325], [135, 334], [172, 343], [210, 346], [250, 342], [285, 341], [317, 345], [349, 334], [381, 314], [413, 284], [425, 270], [443, 251], [466, 226], [472, 235]],
  arm: { cut: -84.3, tip: -87.62, c: [225, 207], r: [134, 150], from: -21, to: 103, across: 55, south: [[-87.62, 30.3], [-86.5, 30.32], [-85.3, 29.9], [-84.9, 29.85], [-84.3, 30.02]] },
  lens: [{ x: 322, y: 262, r: 90, gain: 0.7 }, { x: 114, y: 466, r: 45, gain: 0.35 }], // Vice City and the far Keys get more room
  // Invented islands, [x, y, rx, ry, turn, region]: a big one at the end of the Keys, a few off the coasts.
  isles: [[114, 466, 24, 15, -0.15, 'leonida-keys'], [108, 116, 14, 4, -0.9, 'port-gellhorn'], [74, 168, 7, 4, 1.2, 'port-gellhorn'],
    [68, 214, 9, 3.5, 1.4, 'port-gellhorn'], [150, 44, 10, 3, -0.3, 'mount-kalaga'], [306, 68, 8, 3, 0.8, 'mount-kalaga'], [86, 336, 6, 3, 1.3, 'grassrivers']],
  warp: { amp: 5, size: 32 },
  fit: { s: 2.7144, x0: 63.7, y0: 39.8, ox: 81, oy: 110 }, // sheet to the 1000 x 1400 grid (MEASURE=1 in tools/map)
};

const fns = {};
const fn = (k) => (fns[k] ??= curve(k === 'south' ? BEND.arm.south : BEND[k]));
const U = (lon) => (lon + 81.5) * 0.88;

/** A peninsula point to the sheet. */
function rowMorph(lon, lat) {
  const u = U(lon), y = fn('row')(lat), w = fn('west')(lat), e = fn('east')(lat);
  const t = (u - w) / (e - w);
  const X0 = fn('W')(y), X1 = fn('E')(y);
  return [X0 + t * (X1 - X0), y];
}

/** A Panhandle point to the sheet: along the arm becomes an angle around c, inland from the Gulf a step in from the ellipse. */
function armMorph(lon, lat) {
  const { cut, tip, c: [cx, cy], r: [rx, ry], from, to, across } = BEND.arm;
  const a = (cut - lon) / (cut - tip); // 0 at the joint, 1 at the far west end
  const phi = ((from + (to - from) * a) * Math.PI) / 180; // 0 points north, 90 west
  const d = (lat - fn('south')(lon)) * across; // inland from the Gulf coast, which lies on the ellipse rx, ry
  return [cx - Math.sin(phi) * (rx - d), cy - Math.cos(phi) * (ry - d)];
}

/** Which piece a point belongs to. Lines and shapes that cross arm.cut must be split there first. */
export const isArm = ([lon]) => lon < BEND.arm.cut;

/** Real [lon, lat] to the sheet (before the fit). `arm` picks the piece for points right on the cut. */
export function layout([lon, lat], arm = lon < BEND.arm.cut) {
  let [x, y] = arm ? armMorph(lon, lat) : rowMorph(lon, lat);
  for (const L of BEND.lens) {
    const dx = x - L.x, dy = y - L.y, d = Math.hypot(dx, dy);
    if (d < L.r) { const k = 1 + L.gain * (1 - d / L.r) ** 2; x = L.x + dx * k; y = L.y + dy * k; }
  }
  const { amp, size } = BEND.warp;
  x += (fbm(x / size, y / size) - 0.5) * 2 * amp;
  y += (fbm(x / size + 31.7, y / size + 17.3) - 0.5) * 2 * amp;
  return [x, y];
}

/** Real [lon, lat] to the app's map, unrounded (used to draw the map). */
export function projectExact(lonlat, arm) {
  return toGrid(layout(lonlat, arm));
}

/** A point on the sheet to the app's map grid. */
export function toGrid([x, y]) {
  const { fit } = BEND;
  return [(x - fit.x0) * fit.s + fit.ox, (y - fit.y0) * fit.s + fit.oy];
}

/** Real [lon, lat] in degrees to [x, y] on the app's 1000 x 1400 map grid (rounded). */
export function project(lonlat) {
  const [x, y] = projectExact(lonlat);
  return [Math.round(x), Math.round(y)];
}
