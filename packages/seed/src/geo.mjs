// Where things go on the app's map. Leonida parodies Florida, so the map starts from real Florida
// (Mercator) and then bends it toward the game's shape, so it is neither the real state nor a copy of
// the game's map: the Panhandle folds in toward the peninsula, the middle of the state gets shorter,
// Vice City and the Keys get more room, and a smooth warp gives the coast its own outline. The same bend() is used
// by tools/map to draw the map and by the seed to place regions and places, so they always line up.

const MERCATOR = { scale: 8757.4037, tx: 13174.7154, ty: 5117.7223 };

/** Real [lon, lat] to the plain Mercator grid the bend starts from. */
export function mercator([lon, lat]) {
  const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
  return [MERCATOR.scale * l + MERCATOR.tx, MERCATOR.ty - MERCATOR.scale * Math.log(Math.tan(Math.PI / 4 + p / 2))];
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

export const BEND = {
  fold: { x: 380, squeeze: 0.34, tilt: 0.32 }, // the Panhandle: west of x is squeezed in and tilted down
  middle: { from: 470, to: 880, keep: 0.76 }, // central Leonida is shortened
  lens: { x: 918, y: 935, r: 320, gain: 1.8 }, // Vice City gets more room
  keys: { x: 760, y: 1118, r: 270, gain: 1.4 }, // and so do the Keys
  warp: { amp: 52, size: 180 }, // the coast's own shape
  fit: { s: 1.0806, x0: 190.8, y0: 170.2, ox: 40.0, oy: 167.1 }, // fills the 1000 x 1400 grid
};

/** Plain Mercator grid point to the bent map (unrounded). */
export function bend([x, y]) {
  const { fold, middle, lens, keys, warp, fit } = BEND;
  if (x < fold.x) { const d = fold.x - x; x = fold.x - d * fold.squeeze; y += d * fold.tilt; }
  if (y > middle.from) y = y < middle.to ? middle.from + (y - middle.from) * middle.keep : middle.from + (middle.to - middle.from) * middle.keep + (y - middle.to);
  for (const L of [keys, lens]) {
    const dx = x - L.x, dy = y - L.y, d = Math.hypot(dx, dy);
    if (d < L.r) { const k = 1 + L.gain * (1 - d / L.r) ** 2; x = L.x + dx * k; y = L.y + dy * k; }
  }
  const wx = (fbm(x / warp.size, y / warp.size) - 0.5) * 2 * warp.amp;
  const wy = (fbm(x / warp.size + 31.7, y / warp.size + 17.3) - 0.5) * 2 * warp.amp;
  x += wx; y += wy;
  return [(x - fit.x0) * fit.s + fit.ox, (y - fit.y0) * fit.s + fit.oy];
}

/** Real [lon, lat] to the app's map, unrounded (used to draw the map). */
export const projectExact = (lonlat) => bend(mercator(lonlat));

/** Real [lon, lat] in degrees to [x, y] on the app's 1000 x 1400 map grid (rounded). */
export function project(lonlat) {
  const [x, y] = projectExact(lonlat);
  return [Math.round(x), Math.round(y)];
}
