// The map of Leonida. Leonida is the game's parody of Florida, so the map is real Florida drawn from
// public-domain data (US Census boundaries and Natural Earth, see ui/map/geo.ts): coastline, keys,
// lakes, rivers, highways, cities, parks and the sea floor. Each of the game's six regions covers the
// real area it is based on. Regions are tappable areas, places are pins filtered by layer; nearby pins
// group into one with a count, and the focused view zooms to a region and names its places.
import { useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { Place, PlaceType, Region, RegionId } from '@/api/types';
import { useT } from '@/lib/lang';
import { useLayout } from './layout';
import * as GEO from './map/geo';
import { font, PLACE_COLOR, REGION_COLOR } from './theme';

const ALL: PlaceType[] = ['shop', 'safehouse', 'landmark', 'service'];
// The whole state with a little sea around it; the grid's top and bottom margins show up on tall screens.
const STATE_BOX: [number, number, number, number] = [0, 105, 1000, 1312];
// Vice City is a thin strip along the coast, so its name runs up the shore, out at sea.
const LABEL_ROTATE: Partial<Record<RegionId, number>> = { 'vice-city': -90 };
const WORLD = 'M-3000 -3000H4000V4400H-3000Z';

interface Props {
  regions: Region[];
  places: Place[];
  layers?: PlaceType[];
  focus?: RegionId;
  selected?: RegionId;
  onRegion?: (id: RegionId) => void;
  height?: number;
}

type Cluster = { x: number; y: number; items: Place[] };

/** Groups pins closer than `d` grid units, so a dense city reads as one pin with a count. */
function cluster(places: Place[], d: number): Cluster[] {
  const out: Cluster[] = [];
  for (const p of places) {
    const c = out.find((k) => Math.hypot(k.x - p.x, k.y - p.y) < d);
    if (c) {
      c.items.push(p);
      c.x = c.items.reduce((s, q) => s + q.x, 0) / c.items.length;
      c.y = c.items.reduce((s, q) => s + q.y, 0) / c.items.length;
    } else out.push({ x: p.x, y: p.y, items: [p] });
  }
  return out;
}

function focusBox(region: RegionId, places: Place[]): [number, number, number, number] {
  const rb = GEO.REGION_BOX[region];
  const ps = places.filter((p) => p.region === region);
  if (ps.length < 3) return rb;
  let pb: [number, number, number, number] = [Math.min(...ps.map((p) => p.x)), Math.min(...ps.map((p) => p.y)), Math.max(...ps.map((p) => p.x)), Math.max(...ps.map((p) => p.y))];
  const area = (k: number[]) => Math.max(k[2] - k[0], 1) * Math.max(k[3] - k[1], 1);
  if (area(rb) < area(pb) * 6) return rb;
  const grow = (lo: number, hi: number, min: number) => { const d = Math.max(0, min - (hi - lo)) / 2; return [lo - d, hi + d]; };
  const [x0, x1] = grow(pb[0], pb[2], 110), [y0, y1] = grow(pb[1], pb[3], 110);
  pb = [x0, y0, x1, y1];
  return pb;
}

type Box = { x: number; y: number; w: number; h: number };
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export function LeonidaMap({ regions, places, layers = ALL, focus, selected, onRegion, height = 460 }: Props) {
  const t = useT();
  const id = `map${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { width: rootWidth, gutter } = useLayout();
  const [measured, setMeasured] = useState(0);
  const width = measured || Math.min(rootWidth - gutter * 2, 600);

  // The view: the state, or the focused region with some room, widened to the frame's shape. A region
  // whose places sit in a small part of it (a city in a long strip) zooms to those places instead.
  const b = focus ? focusBox(focus, places) : STATE_BOX;
  const room = focus ? Math.max(b[2] - b[0], b[3] - b[1]) * 0.16 + 24 : 0;
  let [vx, vy, vw, vh] = [b[0] - room, b[1] - room, b[2] - b[0] + room * 2, b[3] - b[1] + room * 2];
  const aspect = width / height;
  if (vw / vh < aspect) { const nw = vh * aspect; vx -= (nw - vw) / 2; vw = nw; } else { const nh = vw / aspect; vy -= (nh - vh) / 2; vh = nh; }
  const u = vw / width; // grid units per screen point: sizes below are in points times u
  const px = (n: number) => n * u;

  const visible = places.filter((p) => layers.includes(p.type) && (!focus || p.region === focus));
  const pins = cluster(visible, focus ? px(9) : px(15));
  const dim = (r: RegionId) => (focus && focus !== r) || (selected && selected !== r);

  // Place names in the focused view, placed right, left, above or below their pin without overlapping.
  const labels: { x: number; y: number; anchor: 'start' | 'end' | 'middle'; text: string }[] = [];
  if (focus) {
    const fs = px(10.5);
    const taken: Box[] = pins.map((c) => ({ x: c.x - px(7), y: c.y - px(7), w: px(14), h: px(14) }));
    for (const c of pins) {
      if (c.items.length > 1) continue;
      const text = t(c.items[0].name);
      const w = text.length * fs * 0.56, h = fs * 1.1, gap = px(9);
      const tries: [number, number, 'start' | 'end' | 'middle', Box][] = [
        [c.x + gap, c.y + fs * 0.36, 'start', { x: c.x + gap, y: c.y - h / 2, w, h }],
        [c.x - gap, c.y + fs * 0.36, 'end', { x: c.x - gap - w, y: c.y - h / 2, w, h }],
        [c.x, c.y - gap, 'middle', { x: c.x - w / 2, y: c.y - gap - h, w, h }],
        [c.x, c.y + gap + fs * 0.8, 'middle', { x: c.x - w / 2, y: c.y + gap, w, h }],
      ];
      const fits = tries.find(([, , , bx]) => bx.x >= vx && bx.x + bx.w <= vx + vw && bx.y >= vy && bx.y + bx.h <= vy + vh && !taken.some((o) => overlaps(o, bx)));
      if (fits) { taken.push(fits[3]); labels.push({ x: fits[0], y: fits[1], anchor: fits[2], text }); }
    }
  }

  return (
    <View style={{ height }} onLayout={(e) => setMeasured(Math.round(e.nativeEvent.layout.width))}>
      <Svg width="100%" height={height} viewBox={`${vx} ${vy} ${vw} ${vh}`} preserveAspectRatio="xMidYMid slice" accessibilityLabel="Leonida">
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
        <Path d={GEO.NEIGHBORS} fill="#21162B" stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={px(0.6)} />
        <Path d={GEO.LAND} fill={`url(#${id}land)`} />

        {regions.map((r) => (
          <Path key={r.id} d={GEO.REGION_PATHS[r.id]} fill={REGION_COLOR[r.id]} fillOpacity={dim(r.id) ? 0.06 : focus || selected ? 0.34 : 0.26}
            stroke={REGION_COLOR[r.id]} strokeOpacity={0.25} strokeWidth={px(0.6)} onPress={onRegion ? () => onRegion(r.id) : undefined} />
        ))}

        {/* Wetlands and parks, then the made-up mountain of Mount Kalaga (Florida is flat). */}
        <Path d={GEO.PARKS} fill="#7BCF8E" fillOpacity={0.12} />
        <Path d={GEO.MARSH} stroke="#9BE3A6" strokeOpacity={0.38} strokeWidth={px(0.8)} strokeLinecap="round" />
        <Circle cx={GEO.PEAK[0]} cy={GEO.PEAK[1]} r={60} fill={`url(#${id}peak)`} />
        <Path d={GEO.RELIEF} fill="none" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={px(0.7)} />

        {/* Cities glow at dusk. */}
        <Path d={GEO.URBAN} fill="#FFAD36" fillOpacity={0.16} />
        <Path d={GEO.LIGHTS} stroke="#FFE3B0" strokeOpacity={0.85} strokeWidth={px(1.5)} strokeLinecap="round" />

        <Path d={GEO.LAKES} fill="#2B7590" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.7)} />
        <Path d={GEO.RIVERS} fill="none" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.8)} strokeLinecap="round" />
        <Path d={GEO.COUNTY_LINES} fill="none" stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={px(0.5)} />

        <Path d={GEO.ROADS_MINOR} fill="none" stroke="#FFC76B" strokeOpacity={0.2} strokeWidth={px(0.6)} strokeLinecap="round" />
        <Path d={GEO.ROADS_MAJOR} fill="none" stroke="#1A1220" strokeOpacity={0.55} strokeWidth={px(2.6)} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={GEO.ROADS_MAJOR} fill="none" stroke="#FFC76B" strokeOpacity={0.8} strokeWidth={px(1.2)} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={GEO.REEF} fill="none" stroke="#8FE6EA" strokeOpacity={0.7} strokeWidth={px(1.3)} strokeDasharray={`${px(0.1)} ${px(3.2)}`} strokeLinecap="round" />

        <Path d={GEO.BORDERS} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={px(1)} strokeDasharray={`${px(3)} ${px(2.5)}`} />
        <Path d={GEO.LAND} fill="none" stroke="#FFFFFF" strokeOpacity={0.34} strokeWidth={px(0.8)} strokeLinejoin="round" />

        {/* The focused region stays lit; the rest falls into shadow. */}
        {focus && <Path d={WORLD + GEO.REGION_PATHS[focus]} fillRule="evenodd" fill="#0D0815" fillOpacity={0.42} />}
        {focus && <Path d={GEO.REGION_PATHS[focus]} fill="none" stroke={REGION_COLOR[focus]} strokeOpacity={0.9} strokeWidth={px(1.6)} strokeLinejoin="round" />}

        <Rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${id}dusk)`} pointerEvents="none" />

        {pins.map((c) => {
          const one = c.items.length === 1;
          const types = new Set(c.items.map((p) => p.type));
          const tint = types.size === 1 ? PLACE_COLOR[c.items[0].type] : '#FFFFFF';
          const r = one ? px(5.5) : px(8.5);
          return (
            <G key={c.items.map((p) => p.id).join()} onPress={onRegion ? () => onRegion(c.items[0].region) : undefined}>
              <Circle cx={c.x} cy={c.y} r={r * 2} fill={tint} opacity={0.2} />
              <Circle cx={c.x} cy={c.y} r={r} fill={tint} stroke="#1A1220" strokeWidth={px(1.8)} />
              {!one && (
                <SvgText x={c.x} y={c.y + px(3.4)} textAnchor="middle" fontFamily={font.black} fontWeight="900" fontSize={px(9.5)} fill="#1A1220">{c.items.length}</SvgText>
              )}
            </G>
          );
        })}

        {labels.map((l) => (
          <G key={l.text}>
            <SvgText x={l.x} y={l.y} textAnchor={l.anchor} fontFamily={font.bold} fontWeight="700" fontSize={px(10.5)} fill="#1A1220" stroke="#1A1220" strokeWidth={px(3)} strokeLinejoin="round">{l.text}</SvgText>
            <SvgText x={l.x} y={l.y} textAnchor={l.anchor} fontFamily={font.bold} fontWeight="700" fontSize={px(10.5)} fill="#FFFFFF">{l.text}</SvgText>
          </G>
        ))}

        {!focus && regions.map((r) => {
          const rot = LABEL_ROTATE[r.id] ?? 0;
          const fs = px(15);
          const props = {
            x: r.center.x, y: r.center.y + fs * 0.35, textAnchor: 'middle' as const, fontFamily: font.blackItalic, fontWeight: '900' as const,
            fontStyle: 'italic' as const, fontSize: fs, transform: rot ? `rotate(${rot} ${r.center.x} ${r.center.y})` : undefined,
          };
          return (
            <G key={r.id} onPress={onRegion ? () => onRegion(r.id) : undefined} opacity={dim(r.id) ? 0.5 : 1}>
              {/* Outline first, then the fill on top, so names read on any tint. */}
              <SvgText {...props} fill="#1A1220" stroke="#1A1220" strokeWidth={px(4)} strokeLinejoin="round">{r.name}</SvgText>
              <SvgText {...props} fill="#FFFFFF">{r.name}</SvgText>
            </G>
          );
        })}

        {!focus && (
          <G>
            <SvgText x={300} y={790} textAnchor="middle" fontFamily={font.blackItalic} fontWeight="900" fontStyle="italic" fontSize={px(30)} letterSpacing={px(6)} fill="#FFFFFF" opacity={0.09}>LEONIDA</SvgText>
            <G transform={`translate(${170} ${1130}) scale(${u})`}>
              <Circle r={20} fill="rgba(26,18,32,0.6)" stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
              <Polygon points="0,-15 5,0 0,-3 -5,0" fill="#FFAD36" />
              <Polygon points="0,15 5,0 0,3 -5,0" fill="rgba(255,255,255,0.45)" />
              <SvgText y={-25} textAnchor="middle" fontFamily={font.black} fontWeight="900" fontSize={11} fill="#FFFFFF">N</SvgText>
            </G>
          </G>
        )}
      </Svg>
    </View>
  );
}
