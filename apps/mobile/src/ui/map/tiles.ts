// The map's picture: gtadb.org's reconstruction of the game's map (CC BY 4.0, "gtadb.org and all
// contributors"), cut into 512-pixel tiles by tools/map/build-gtadb.mjs. Shared by the app and the website
// (plain TypeScript, no React Native). Which tiles a view needs depends only on what it shows and how sharp.
import { TILES } from './geo';
import { OPEN_SEA as SEA_LIST } from './sea';

export interface Tile { key: string; href: string; x: number; y: number; size: number }

/** The deepest zoom level there are tiles for. */
export const MAX_ZOOM = Math.max(...Object.keys(TILES.zoom).map(Number));
/** The game's open sea, the color around the tiles. */
export const SEA = '#2F90B0';
/** Tiles that are open sea and have no file ("z/x_y"): the sea color behind the tiles shows there. */
const OPEN_SEA = new Set(Object.entries(SEA_LIST).flatMap(([z, list]) => (list ? list.split(' ').map((k) => `${z}/${k}`) : [])));
/** Credit lines, shown on every map. */
export const MAP_CREDIT = { name: 'gtadb.org', url: 'https://gtadb.org', license: 'CC BY 4.0' };

/**
 * The tiles to draw for a view box (grid units), sharp at `pxPerUnit` screen pixels a unit: the level that is
 * sharp enough, over the level below it, which shows while the sharp ones load. Lower level first.
 */
export function tilesFor(box: [number, number, number, number], pxPerUnit: number, root: string, maxZoom = MAX_ZOOM): Tile[] {
  // A tile at zoom z is 512 pixels over 1024 / 2^z units, so 2^z / 2 pixels a unit.
  const sharp = Math.min(Math.min(maxZoom, MAX_ZOOM), Math.max(0, Math.ceil(Math.log2(Math.max(pxPerUnit, 1e-6) * 2) - 0.3)));
  const out: Tile[] = [];
  for (const z of sharp > 0 ? [sharp - 1, sharp] : [0]) {
    const span = 1024 / 2 ** z;
    const [x0, y0, x1, y1] = TILES.zoom[z];
    const ax = Math.max(x0, Math.floor((box[0] - TILES.origin) / span)), bx = Math.min(x1, Math.floor((box[2] - TILES.origin) / span));
    const ay = Math.max(y0, Math.floor((box[1] - TILES.origin) / span)), by = Math.min(y1, Math.floor((box[3] - TILES.origin) / span));
    for (let Y = ay; Y <= by; Y++) for (let X = ax; X <= bx; X++) {
      if (OPEN_SEA.has(`${z}/${X}_${Y}`)) continue;
      out.push({ key: `${z}/${X}_${Y}`, href: `${root}/${z}/${X}_${Y}.jpg`, x: TILES.origin + X * span, y: TILES.origin + Y * span, size: span });
    }
  }
  return out;
}
