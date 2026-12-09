// The drawing of Leonida under everything else on a map: sea floor, land, regions, parks, the made-up
// hills, cities, roads, borders and, with `focus`, one region lit while the rest falls into shadow. Sizes are
// in screen points times `u` (map units per point), so lines keep their weight at any zoom. Shared by the
// overview map with its points and the small region maps.
import { Circle, Defs, LinearGradient, Path, Pattern, RadialGradient, Stop } from 'react-native-svg';
import type { Region, RegionId } from '@/api/types';
import * as GEO from './geo';
import { REGION_COLOR } from '../theme';

export const WORLD = 'M-3000 -3000H4000V4400H-3000Z';

interface Props {
  id: string;
  u: number;
  regions: Region[];
  focus?: RegionId;
  dim?: (r: RegionId) => boolean | undefined;
  lit?: boolean;
  /** Street level: city blocks, every minor road and lighter region tints. */
  detail?: boolean;
  onRegion?: (id: RegionId) => void;
}

export function MapBase({ id, u, regions, focus, dim = () => false, lit, detail, onRegion }: Props) {
  const px = (n: number) => n * u;
  return (
    <>
    <Defs>
      <LinearGradient id={`${id}sea`} x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#2F7F95" />
        <Stop offset="1" stopColor="#225E7A" />
      </LinearGradient>
      <LinearGradient id={`${id}land`} x1="0" y1="0" x2="0.4" y2="1">
        <Stop offset="0" stopColor="#442858" />
        <Stop offset="1" stopColor="#2B1A38" />
      </LinearGradient>
      <LinearGradient id={`${id}dusk`} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#FF7FA8" stopOpacity="0.16" />
        <Stop offset="0.45" stopColor="#FFAD36" stopOpacity="0.04" />
        <Stop offset="1" stopColor="#FFAD36" stopOpacity="0" />
      </LinearGradient>
      <RadialGradient id={`${id}peak`} cx="0.5" cy="0.5" r="0.5">
        <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
        <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </RadialGradient>
    </Defs>

    {/* Sea: the shelf, then deeper water in three steps, with the shelf edge traced. */}
    <Path d={WORLD} fill={`url(#${id}sea)`} />
    <Path d={GEO.DEEP} fill="#1D4E6B" />
    <Path d={GEO.DEEPER} fill="#173F5C" />
    <Path d={GEO.DEEPEST} fill="#12304B" />
    <Path d={GEO.DEEP} fill="none" stroke="#8FE6EA" strokeOpacity={0.16} strokeWidth={px(0.8)} />

    {/* Shallows along the coast, the neighbors up north, then Leonida. */}
    <Path d={GEO.LAND} fill="none" stroke="#7FE6E6" strokeOpacity={0.1} strokeWidth={px(9)} strokeLinejoin="round" />
    <Path d={GEO.LAND} fill="none" stroke="#7FE6E6" strokeOpacity={0.16} strokeWidth={px(3.5)} strokeLinejoin="round" />
    <Path d={GEO.LAND} fill={`url(#${id}land)`} />

    {regions.map((r) => (
      <Path key={r.id} d={GEO.REGION_PATHS[r.id]} fill={REGION_COLOR[r.id]} fillOpacity={dim(r.id) ? 0.06 : detail ? 0.12 : focus || lit ? 0.34 : 0.26}
        stroke={REGION_COLOR[r.id]} strokeOpacity={0.25} strokeWidth={px(0.6)} onPress={onRegion ? () => onRegion(r.id) : undefined} />
    ))}

    {/* Wetlands and parks, then the made-up mountain of Mount Kalaga (Florida is flat). */}
    <Path d={GEO.PARKS} fill="#7BCF8E" fillOpacity={0.12} />
    <Path d={GEO.MARSH} stroke="#9BE3A6" strokeOpacity={0.38} strokeWidth={px(0.8)} strokeLinecap="round" />
    {GEO.PEAKS.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={i ? 34 : 50} fill={`url(#${id}peak)`} />)}
    <Path d={GEO.RELIEF} fill="none" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={px(0.7)} />

    {/* Cities glow at dusk. */}
    <Path d={GEO.URBAN} fill="#FFAD36" fillOpacity={detail ? 0.1 : 0.16} />
    {/* Up close, cities get blocks: an invented street grid, tilted like a coastal city's. */}
    {detail && (
      <>
        <Defs>
          <Pattern id={`${id}blocks`} patternUnits="userSpaceOnUse" width={7} height={5} patternTransform="rotate(-9)">
            <Path d="M0 0H7M0 0V5" stroke="#FFE3B0" strokeOpacity={0.3} strokeWidth={0.45} />
            <Path d="M0 2.5H7" stroke="#FFE3B0" strokeOpacity={0.12} strokeWidth={0.25} />
          </Pattern>
        </Defs>
        <Path d={GEO.URBAN} fill={`url(#${id}blocks)`} />
      </>
    )}
    <Path d={GEO.LIGHTS} stroke="#FFE3B0" strokeOpacity={detail ? 0.5 : 0.85} strokeWidth={px(1.5)} strokeLinecap="round" />

    <Path d={GEO.LAKES} fill="#2B7590" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.7)} />
    <Path d={GEO.RIVERS} fill="none" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.8)} strokeLinecap="round" />
    <Path d={GEO.COUNTY_LINES} fill="none" stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={px(0.5)} />

    <Path d={GEO.ROADS_MINOR} fill="none" stroke="#FFC76B" strokeOpacity={detail ? 0.45 : 0.2} strokeWidth={px(detail ? 1.1 : 0.6)} strokeLinecap="round" />
    <Path d={GEO.ROADS_MAJOR} fill="none" stroke="#1A1220" strokeOpacity={0.55} strokeWidth={px(2.6)} strokeLinecap="round" strokeLinejoin="round" />
    <Path d={GEO.ROADS_MAJOR} fill="none" stroke="#FFC76B" strokeOpacity={0.8} strokeWidth={px(1.2)} strokeLinecap="round" strokeLinejoin="round" />
    <Path d={GEO.REEF} fill="none" stroke="#8FE6EA" strokeOpacity={0.7} strokeWidth={px(1.3)} strokeDasharray={`${px(0.1)} ${px(3.2)}`} strokeLinecap="round" />

    <Path d={GEO.BORDERS} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={px(1)} strokeDasharray={`${px(3)} ${px(2.5)}`} />
    <Path d={GEO.LAND} fill="none" stroke="#FFFFFF" strokeOpacity={0.34} strokeWidth={px(0.8)} strokeLinejoin="round" />

    {/* The focused region stays lit; the rest falls into shadow. */}
    {focus && <Path d={WORLD + GEO.REGION_PATHS[focus]} fillRule="evenodd" fill="#0D0815" fillOpacity={0.42} />}
    {focus && <Path d={GEO.REGION_PATHS[focus]} fill="none" stroke={REGION_COLOR[focus]} strokeOpacity={0.9} strokeWidth={px(1.6)} strokeLinejoin="round" />}
    </>
  );
}
