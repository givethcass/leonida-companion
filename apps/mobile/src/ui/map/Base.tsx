// The map under everything else: the game's map as gtadb.org reconstructed it (tiles, see tiles.ts), the
// region tints on top and, with `focus`, one region lit while the rest falls into shadow. Line sizes are in
// screen points times `u` (map units per point), so they keep their weight at any zoom. Shared by the big
// map with its points and the small region maps.
import { Platform } from 'react-native';
import { G, Image, Path, Rect } from 'react-native-svg';
import type { Region, RegionId } from '@/api/types';
import * as GEO from './geo';
import { SEA, tilesFor, type Tile } from './tiles';
import { REGION_COLOR } from '../theme';

export const WORLD = 'M-1000 -1000H2100V2400H-1000Z';

declare const window: { __LEONIDA_TILES?: string; __LEONIDA_BASE?: string; __LEONIDA_TILE_MAX?: number; devicePixelRatio?: number; location?: unknown } | undefined;

/** Where the tiles are served from: the page's own site on the web, the published app's site in the native app. */
export function tileRoot(): string {
  const w = typeof window !== 'undefined' ? window : undefined;
  if (w?.__LEONIDA_TILES) return w.__LEONIDA_TILES.replace(/\/$/, '');
  if (Platform.OS === 'web' && w?.location) return `${w.__LEONIDA_BASE ?? ''}/tiles`;
  return 'https://givethcass.github.io/leonida-companion/app/tiles';
}
const ROOT = tileRoot();
const MAX = typeof window !== 'undefined' && window?.__LEONIDA_TILE_MAX != null ? window.__LEONIDA_TILE_MAX : undefined;
const DPR = Math.min(typeof window !== 'undefined' && window?.devicePixelRatio ? window.devicePixelRatio : 2, 2);

/** The tiles a view needs, sharp on this screen. */
export const tilesOf = (box: [number, number, number, number], u: number): Tile[] => tilesFor(box, DPR / u, ROOT, MAX);

/** The game's map, with a hair of overlap (`over`, map units) that hides the seams between tiles. */
export function MapTiles({ tiles, over }: { tiles: Tile[]; over: number }) {
  return (
    <G pointerEvents="none">
      {tiles.map((t) => (
        <Image key={t.key} href={t.href} x={t.x} y={t.y} width={t.size + over} height={t.size + over} preserveAspectRatio="none" />
      ))}
    </G>
  );
}

interface RegionProps {
  u: number;
  regions: Region[];
  focus?: RegionId;
  dim?: (r: RegionId) => boolean | undefined;
  lit?: boolean;
  /** Street level: no region tints, so the map reads clearly. */
  detail?: boolean;
  onRegion?: (id: RegionId) => void;
}

/** Region tints: light from afar, gone up close; dimmed regions fall into shadow; a focused one stays lit. */
export function MapRegions({ u, regions, focus, dim = () => false, lit, detail, onRegion }: RegionProps) {
  const px = (n: number) => n * u;
  return (
    <>
      {regions.map((r) => {
        const dark = dim(r.id);
        return (
          <Path key={r.id} d={GEO.REGION_PATHS[r.id]} fill={dark ? '#0D0815' : REGION_COLOR[r.id]}
            fillOpacity={dark ? 0.38 : detail ? 0 : focus || lit ? 0.16 : 0.13}
            stroke={detail ? '#FFFFFF' : REGION_COLOR[r.id]} strokeOpacity={detail ? 0.18 : 0.5} strokeWidth={px(detail ? 0.8 : 1)} strokeLinejoin="round"
            onPress={onRegion ? () => onRegion(r.id) : undefined} />
        );
      })}
      {focus && <Path d={WORLD + GEO.REGION_PATHS[focus]} fillRule="evenodd" fill="#0D0815" fillOpacity={0.45} pointerEvents="none" />}
      {focus && <Path d={GEO.REGION_PATHS[focus]} fill="none" stroke={REGION_COLOR[focus]} strokeOpacity={0.95} strokeWidth={px(2)} strokeLinejoin="round" pointerEvents="none" />}
    </>
  );
}

/** Sea, tiles and regions for a map that does not move. `box` is what the view shows, in map units. */
export function MapBase({ box, ...rest }: RegionProps & { box: [number, number, number, number] }) {
  return (
    <>
      <Rect x={box[0] - 50} y={box[1] - 50} width={box[2] - box[0] + 100} height={box[3] - box[1] + 100} fill={SEA} />
      <MapTiles tiles={tilesOf(box, rest.u)} over={rest.u * 0.6} />
      <MapRegions {...rest} />
    </>
  );
}
