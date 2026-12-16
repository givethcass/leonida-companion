// The map's points, shared by the app and the website (plain TypeScript, no React Native): one line icon
// per kind of place, drawn for Leonida Companion on a 24-unit grid with round ends like ui/Icon.tsx, and
// the grouping that turns a dense city into a few numbered bubbles when zoomed out.
export type Glyph = (string | { cx: number; cy: number; r: number })[];

const c = (cx: number, cy: number, r: number) => ({ cx, cy, r });

/** The glyph for each group, for the panel's rail of groups. */
export const GROUP_GLYPH: Record<string, string> = {
  important: 'house', missions: 'flag', crime: 'cash', activities: 'dumbbell', stunts: 'ramp', collectibles: 'search',
  cards: 'card', vehicles: 'car', weapons: 'gun', style: 'shirt', food: 'burger', places: 'city',
};

export const GLYPHS: Record<string, Glyph> = {
  house: ['M4 11.5 12 5l8 6.5', 'M6.5 10v9.5h11V10', 'M10.5 19.5v-5h3v5'],
  garage: ['M3.5 10 12 5l8.5 5', 'M5.5 9.5v10h13v-10', 'M8.5 19.5V13h7v6.5', 'M8.5 16h7'],
  flag: ['M6 21V4', 'M6 4.5h11l-2 3.5 2 3.5H6'],
  bang: [c(12, 12, 8.5), 'M12 7.5v5.5', 'M12 16.5v.01'],
  shatter: ['M4.5 4.5h15v15h-15z', 'M12 4.5l-2.2 4.5 3.7 2-2.7 3.6 1.2 4.9', 'M4.5 13.5 9.8 9'],
  atm: ['M3.5 6.5h17v11h-17z', 'M3.5 10h17', 'M7 14.5h3.5'],
  cash: ['M3 7h18v10H3z', c(12, 12, 2.6), 'M6.5 10v4M17.5 10v4'],
  bank: ['M3.5 9.5 12 4.5l8.5 5', 'M4 20h16', 'M6.5 11v6M10 11v6M14 11v6M17.5 11v6'],
  vault: [c(12, 12, 8.5), c(12, 12, 3), 'M12 3.5V9M12 15v5.5M3.5 12H9M15 12h5.5'],
  skull: ['M6.5 16c-1.6-1.5-2.5-3.4-2.5-5.5a8 8 0 0116 0c0 2.1-.9 4-2.5 5.5V20h-11z', c(9.2, 11, 1.7), c(14.8, 11, 1.7), 'M10.5 17v3M13.5 17v3'],
  tag: ['M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z', c(8, 8.5, 1.6)],
  safe: ['M4 4.5h16v14H4z', c(12, 11.5, 3.6), 'M12 8v1.5M15.5 11.5H14', 'M6.5 18.5V21M17.5 18.5V21'],
  fish: ['M2.5 12c3-4.5 9-6 13.5-2.5L20.5 6v12L16 14.5C11.5 18 5.5 16.5 2.5 12z', 'M7.5 11.3v.01'],
  golf: ['M7.5 20.5V3.5', 'M7.5 4l9 3.5-9 3.5', 'M4 20.5c1.5-1.2 3.3-1.7 5-1.7s3.5.5 5 1.7'],
  hoop: ['M5.5 3.5h13v7h-13z', 'M8 10.5h8', 'M8.5 10.5l1.3 9h4.4l1.3-9', 'M9.2 14.5h5.6'],
  pool: [c(12, 12, 8.5), c(12, 10.2, 2.6), c(12, 15.2, 2.6)],
  checker: ['M5.5 21V4', 'M5.5 4.5h13v9h-13', 'M9.8 4.5v9M14.2 4.5v9M5.5 9h13'],
  target: [c(12, 12, 8.5), c(12, 12, 4.8), 'M12 12v.01'],
  joystick: ['M4.5 15.5h15v5h-15z', 'M12 15.5V9', c(12, 6.5, 2.6)],
  drone: ['M9.5 10h5v4h-5z', 'M9.5 10 6.5 7M14.5 10l3-3M9.5 14l-3 3M14.5 14l3 3', c(5.5, 6, 2.2), c(18.5, 6, 2.2), c(5.5, 18, 2.2), c(18.5, 18, 2.2)],
  dumbbell: ['M6.5 7.5v9M17.5 7.5v9M3.5 10v4M20.5 10v4M6.5 12h11'],
  disco: [c(12, 13.5, 7), 'M12 3v3.5', 'M5 13.5h14', 'M12 6.5c-2.6 2-2.6 12 0 14M12 6.5c2.6 2 2.6 12 0 14'],
  lotus: ['M12 18.5c-3-2-4.2-6.2-2.6-10.5 1.2.9 2.1 2.2 2.6 3.6.5-1.4 1.4-2.7 2.6-3.6 1.6 4.3.4 8.5-2.6 10.5z', 'M12 18.5c-4 0-7-2-8.5-5.6 2-.5 4 0 5.6 1M12 18.5c4 0 7-2 8.5-5.6-2-.5-4 0-5.6 1'],
  ramp: ['M3 19.5h18', 'M5 19.5l12-9v9', 'M14.5 6.5c2-1.5 4.5-1.5 6.5.2'],
  bridge: ['M2.5 10.5h19', 'M3 19c0-4.4 4-8 9-8s9 3.6 9 8', 'M7 12.5v6.5M17 12.5v6.5M12 11v8'],
  plane: ['M12 3c.8 0 1.5.7 1.5 1.5V10l7 4v2l-7-2v4l2 1.5V21L12 20l-3.5 1v-1.5l2-1.5v-4l-7 2v-2l7-4V4.5C10.5 3.7 11.2 3 12 3z'],
  parachute: ['M3.5 11a8.5 8.5 0 0117 0z', 'M3.5 11l7.2 6.5M20.5 11l-7.2 6.5M12 11v6.5', 'M10.5 17.5h3v3.5h-3z'],
  scan: ['M4 8.5V4h4.5M15.5 4H20v4.5M20 15.5V20h-4.5M8.5 20H4v-4.5', c(12, 12, 3.2)],
  statue: ['M8 20.5h8', 'M9.5 20.5l.8-7.5h3.4l.8 7.5', c(12, 8.5, 2.6), 'M7.5 13c1.2-1 2.8-1.6 4.5-1.6s3.3.6 4.5 1.6'],
  eye: ['M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z', c(12, 12, 2.8)],
  billboard: ['M3.5 4.5h17v10h-17z', 'M8 14.5V21M16 14.5V21', 'M7 9.5h6.5'],
  spray: ['M8 9.5h7v11H8z', 'M10 9.5v-3h3v3', 'M17 4.5l2.5-1M17 7h3M17 9.5l2.5 1'],
  book: ['M4 5.5c3-1 5.5-1 8 .8 2.5-1.8 5-1.8 8-.8v13c-3-1-5.5-1-8 .8-2.5-1.8-5-1.8-8-.8z', 'M12 6.3V19'],
  magazine: ['M5 3.5h10.5L19 7v13.5H5z', 'M8 8h5.5M8 11.5h8M8 15h8'],
  music: ['M9 18V5.5l10-2V16', c(6.5, 18, 2.5), c(16.5, 16, 2.5)],
  brush: ['M14.5 4l5.5 5.5-7.5 7.5L7 11.5z', 'M7 11.5c-2 0-3.5 1.6-3.5 4 0 1.6-.5 3-1.5 4 3 0 7-1 7-5'],
  meteor: [c(9, 15, 4.8), 'M13 11l7.5-7.5M10.5 8.5 15 4M15.5 13.5 20 9'],
  flamingo: ['M15 4.8c-1.8-1-3.6.3-3.2 2.3.4 2 2.6 3 2.6 5.4', 'M15 4.8l2.2 2.2', 'M14.4 12.5c-1-2.2-5.3-2.7-8-.5 1.6 2.7 5.4 3.6 8 .5z', 'M11 14v6.5M11 17.5l2.6 1.2'],
  'tag-art': ['M3.5 15.5c1.5-4 3.5-8 5.5-8s-.5 9 1.5 9 2-6.5 4-6.5 1.5 4.2 2 5.5c.5 1.2 2-1.5 3-3', 'M4 20h16'],
  chest: ['M3.5 10.5h17v9h-17z', 'M3.5 10.5c0-3 2-5 5-5h7c3 0 5 2 5 5', 'M10.5 12.5h3v3h-3z'],
  anchor: [c(12, 5.5, 2), 'M12 7.5v13', 'M4.5 13.5c0 4 3.4 7 7.5 7s7.5-3 7.5-7', 'M8.5 11h7'],
  watch: [c(12, 12, 5.5), 'M9 6.8 9.6 3h4.8l.6 3.8M9 17.2l.6 3.8h4.8l.6-3.8', 'M12 9.5V12l1.6 1.6'],
  box: ['M3.5 8 12 4l8.5 4v9L12 21l-8.5-4z', 'M3.5 8 12 12l8.5-4M12 12v9'],
  hanger: ['M10 6.5a2 2 0 112 2c-.6.3-1 .8-1 1.5', 'M11 10 3.5 16.5h17z'],
  card: ['M7 3.5h10a1.5 1.5 0 011.5 1.5v14a1.5 1.5 0 01-1.5 1.5H7A1.5 1.5 0 015.5 19V5A1.5 1.5 0 017 3.5z', 'M12 8.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z'],
  car: ['M5 16l1.5-5.2a2 2 0 011.9-1.5h7.2a2 2 0 011.9 1.5L19 16', 'M3.5 16h17v3.5h-17z', 'M7 19.5V21M17 19.5V21'],
  list: ['M8.5 4h7v3h-7z', 'M8.5 5.5h-3v15h13v-15h-3', 'M8.5 11.5h7M8.5 15h5'],
  search: [c(10.5, 10.5, 6), 'M15 15l5.5 5.5'],
  wrench: ['M14.5 3.5a5 5 0 00-4.6 6.9L3.5 16.8v3.7h3.7l6.4-6.4a5 5 0 006.9-4.6l-3 3-3-1-1-3 3-3a5 5 0 00-2-.4z'],
  roller: ['M4.5 4h13v5h-13z', 'M17.5 6.5h2v5.5H11v3.5', 'M10 15.5h2v5.5h-2z'],
  fuel: ['M4.5 20.5v-15a2 2 0 012-2h6a2 2 0 012 2v15', 'M3 20.5h13', 'M7 8h5', 'M14.5 10.5H16a1.5 1.5 0 011.5 1.5v4a1.5 1.5 0 003 0V8L18 5.5'],
  drops: ['M8 3.5s-4 5-4 8a4 4 0 008 0c0-3-4-8-4-8z', 'M17 10s-3 3.5-3 5.5a3 3 0 006 0c0-2-3-5.5-3-5.5z'],
  plug: ['M9 3.5v4M15 3.5v4', 'M6.5 7.5h11V11a5.5 5.5 0 01-11 0z', 'M12 16.5v4', 'M12.5 9.5l-1.5 2.5h2l-1.5 2.5'],
  bus: ['M5.5 4h13v13.5h-13z', 'M5.5 11h13', 'M8 17.5V20M16 17.5V20', 'M8.5 14.5v.01M15.5 14.5v.01'],
  train: ['M6.5 3.5h11a2 2 0 012 2V15a2 2 0 01-2 2h-11a2 2 0 01-2-2V5.5a2 2 0 012-2z', 'M4.5 10h15', 'M8.5 21l2-4M15.5 21l-2-4'],
  ship: ['M3.5 14h17L18 19.5H6z', 'M6.5 14V9h11v5', 'M12 9V4.5h3.5'],
  heli: [c(12, 12, 8.5), 'M9 8v8M15 8v8M9 12h6'],
  key: [c(8, 15.5, 4), 'M11 12.5 20 3.5M17 6.5l2.5 2.5'],
  gun: ['M3.5 7h17v4.5H11l-2 2.5v5.5H4.5L6 11.5H3.5z', 'M11 11.5v2.5'],
  store: ['M4.5 10v10h15V10', 'M3 10l1.5-5.5h15L21 10z', 'M9.5 20v-5.5h5V20'],
  diamond: ['M3.5 9 7 4.5h10L20.5 9 12 20z', 'M3.5 9h17', 'M9.5 4.5 8 9l4 11 4-11-1.5-4.5'],
  crosshair: [c(12, 12, 7.5), 'M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5'],
  shirt: ['M8.5 3.5 4 6l1.5 4.5 2-.5v10.5h9V10l2 .5L20 6l-4.5-2.5c-.5 1.5-2 2.5-3.5 2.5S9 5 8.5 3.5z'],
  cap: ['M4 15.5c0-5 3.5-8.5 8-8.5s8 3.5 8 8.5z', 'M13 15.5c3.5 0 6 .6 8 1.8', 'M12 7v-1'],
  tie: ['M9.5 3.5h5l-1 3h-3z', 'M10.5 6.5 8.5 16l3.5 4.5 3.5-4.5-2-9.5'],
  sun: [c(12, 12, 4), 'M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8'],
  shoe: ['M3.5 8.5V17h17c0-2-1.5-3.5-4-4L12 12l-2.5-3.5z', 'M3.5 14h17', 'M10.5 10l-1.5 1.5M12.5 11.5 11 13'],
  scissors: [c(6.5, 7, 2.6), c(6.5, 17, 2.6), 'M8.8 8.3 20 17M8.8 15.7 20 7'],
  needle: ['M15.5 3.5l5 5-10 10h-5v-5z', 'M13 6l5 5', 'M5.5 18.5 3 21'],
  phone: ['M8 3h8a1.5 1.5 0 011.5 1.5v15A1.5 1.5 0 0116 21H8a1.5 1.5 0 01-1.5-1.5v-15A1.5 1.5 0 018 3z', 'M10.5 18h3'],
  basket: ['M3.5 9.5h17l-2 10h-13z', 'M8 9.5l3-5.5M16 9.5l-3-5.5', 'M9 13v3M15 13v3'],
  burger: ['M4 10.5c0-4 3.5-6 8-6s8 2 8 6z', 'M3.5 13.5h17', 'M4.5 16.5h15c0 2-1.5 3-3 3h-9c-1.5 0-3-1-3-3z'],
  cup: ['M5 8.5h11V15a4 4 0 01-4 4H9a4 4 0 01-4-4z', 'M16 10h1.5a2.5 2.5 0 010 5H16', 'M8 3.5v2M11.5 3.5v2'],
  bottle: ['M10 3h4v4.5l1.5 2.5v10.5h-7V10L10 7.5z', 'M8.5 13.5h7'],
  beer: ['M5.5 8h10v12h-10z', 'M15.5 10.5h2a1.5 1.5 0 011.5 1.5v3.5a1.5 1.5 0 01-1.5 1.5h-2', 'M5.5 8c0-2 1.4-3.2 3-3.2.8-1.1 2.2-1.6 3.4-1.1 1.6-.4 3.4.7 3.6 2.6', 'M8.5 11.5v5.5M12.5 11.5v5.5'],
  taco: ['M3 17.5a9 9 0 0118 0z', 'M6.5 13c1-1 2.5-1.5 4-1.5M13.5 11.8c1.5 0 3 .7 4 1.8'],
  // Added with gta6map.io's categories (2026-12-15).
  egg: ['M12 3.5c3.6 0 6.5 5.4 6.5 10a6.5 6.5 0 01-13 0c0-4.6 2.9-10 6.5-10z', 'M6.2 12.5l2.4 1.6 2.4-1.6 2.4 1.6 2.4-1.6 2.2 1.4'],
  lab: ['M9 3.5h6', 'M10 3.5v5.8L4.6 18.6a1.4 1.4 0 001.2 2h12.4a1.4 1.4 0 001.2-2L14 9.3V3.5', 'M7.2 14.5h9.6'],
  fort: ['M4 20.5V8.5h3v2.2h2.5V8.5h5v2.2H17V8.5h3v12z', 'M10 20.5v-4a2 2 0 014 0v4'],
  paw: [c(12, 15.6, 3.9), c(6.3, 10.6, 1.9), c(9.8, 6.4, 1.9), c(14.2, 6.4, 1.9), c(17.7, 10.6, 1.9)],
  coin: [c(12, 12, 8.5), c(12, 12, 5.2), 'M12 9.5v5'],
  tub: ['M4 5.5h16v3.5H4z', 'M5.5 9l1.2 11h10.6L18.5 9', 'M10 12.5h4'],
  city: ['M3.5 20.5h17', 'M5 20.5V11h5v9.5', 'M10 20.5V4.5h6v16', 'M16 20.5V13h3.5v7.5', 'M12.5 8h1M12.5 11.5h1M12.5 15h1'],
  monument: ['M12 3l1.8 3.5h-3.6z', 'M10.4 6.5h3.2l.8 11.5h-4.8z', 'M6.5 18h11v2.5h-11z'],
  boat: ['M3.5 15.5h17l-2.6 4.5H6.1z', 'M12 15.5V3.8l6.5 9.2H12', 'M12 6.8 7 13h5'],
  badge: ['M12 3.5 19 6.2v5.3c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.2z', 'M12 8.3l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z'],
  flame: ['M12 21c-3.6 0-6-2.5-6-5.8 0-4.2 4-6 4.5-11.2 3 1.9 4.8 4.6 4.8 7.3 1-.6 1.6-1.7 1.8-2.8 1.3 1.6 1.9 3.4 1.9 5.2C19 18.5 15.6 21 12 21z'],
  cross: ['M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z'],
  film: ['M4 5.5h16v13H4z', 'M4 9h16M4 15h16', 'M8 5.5V9M12 5.5V9M16 5.5V9M8 15v3.5M12 15v3.5M16 15v3.5'],
  lock: ['M7.5 11V8a4.5 4.5 0 019 0v3', 'M5.5 11h13v9.5h-13z'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  star: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z'],
};

export interface PoiLike { id: string; x: number; y: number }
export interface Bubble<P> { x: number; y: number; items: P[] }

/**
 * Groups points closer than `size` map units into bubbles, on a grid so thousands of points group in one
 * pass. Each bubble sits at the mean of its points.
 */
/** Nearby points grouped by grid cell; with `kind`, only points of the same kind share a bubble. */
export function bubbles<P extends PoiLike>(points: P[], size: number, kind?: (p: P) => string): Bubble<P>[] {
  const cells = new Map<string, Bubble<P>>();
  for (const p of points) {
    const key = `${Math.floor(p.x / size)},${Math.floor(p.y / size)}${kind ? `,${kind(p)}` : ''}`;
    const b = cells.get(key);
    if (b) b.items.push(p); else cells.set(key, { x: 0, y: 0, items: [p] });
  }
  const out = [...cells.values()];
  for (const b of out) {
    b.x = b.items.reduce((s, p) => s + p.x, 0) / b.items.length;
    b.y = b.items.reduce((s, p) => s + p.y, 0) / b.items.length;
  }
  return out;
}

/** The box that holds every point, with some room, so "show only this" can fit the view to them. */
export function boxOf(points: PoiLike[], room = 30): [number, number, number, number] | null {
  if (!points.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of points) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  return [x0 - room, y0 - room, x1 + room, y1 + room];
}

/** Lowercase without accents, for search that forgives "cafeteria" for "cafetería". */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
