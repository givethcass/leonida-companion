// The map of Leonida, drawn in code on the seed's 1000 x 1400 grid. The coastline is an invented,
// simplified peninsula; regions are glowing areas you can tap, places are pins filtered by layer.
import { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { Place, PlaceType, Region, RegionId } from '@/api/types';
import { font, PLACE_COLOR, REGION_COLOR } from './theme';

const LAND = 'M60 360 L110 110 L420 70 L700 60 L820 110 L850 300 L870 520 L910 720 L955 900 L965 1060 L930 1160 L860 1220 L780 1215 L700 1150 L630 1060 L560 960 L480 870 L430 760 L390 640 L320 560 L230 540 L140 500 Z';
const KEYS: [number, number, number, number][] = [[420, 1318, 40, 12], [500, 1292, 46, 11], [575, 1318, 34, 10], [630, 1340, 42, 12], [690, 1302, 36, 11], [740, 1270, 28, 9]];
// Invented highways between the regions, plus the long bridge over the keys.
const ROADS = ['M360 170 Q480 240 600 330 Q610 560 560 760 Q700 860 820 1000 Q800 1140 760 1240', 'M170 470 Q380 380 600 330', 'M600 330 Q760 300 800 160'];
const BRIDGE = 'M740 1270 Q690 1300 630 1338 Q560 1320 500 1292 Q460 1300 420 1318';

interface Props {
  regions: Region[];
  places: Place[];
  layers?: PlaceType[];
  focus?: RegionId;
  selected?: RegionId;
  onRegion?: (id: RegionId) => void;
  height?: number;
}

export function LeonidaMap({ regions, places, layers = ['shop', 'safehouse', 'landmark', 'service'], focus, selected, onRegion, height = 460 }: Props) {
  const id = `map${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const f = focus ? regions.find((r) => r.id === focus)!.center : null;
  const viewBox = f ? `${f.x - 300} ${f.y - 200} 600 400` : '0 0 1000 1400';
  const pin = focus ? 1 : 1.25;
  return (
    <Svg width="100%" height={height} viewBox={viewBox} preserveAspectRatio={f ? 'xMidYMid slice' : 'xMidYMid meet'} accessibilityLabel="Leonida">
      <Defs>
        <RadialGradient id={`${id}sea`} cx="0.6" cy="0.55" r="0.75">
          <Stop offset="0" stopColor="#3A7C98" />
          <Stop offset="1" stopColor="#1B3550" />
        </RadialGradient>
        <LinearGradient id={`${id}land`} x1="0" y1="0" x2="0.3" y2="1">
          <Stop offset="0" stopColor="#47295A" />
          <Stop offset="1" stopColor="#2C1C38" />
        </LinearGradient>
        {regions.map((r) => (
          <RadialGradient key={r.id} id={`${id}${r.id}`} cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={REGION_COLOR[r.id]} stopOpacity="0.78" />
            <Stop offset="0.6" stopColor={REGION_COLOR[r.id]} stopOpacity="0.24" />
            <Stop offset="1" stopColor={REGION_COLOR[r.id]} stopOpacity="0" />
          </RadialGradient>
        ))}
        <ClipPath id={`${id}clip`}>
          <Path d={LAND} />
          {KEYS.map(([x, y, rx, ry], i) => <Ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} />)}
        </ClipPath>
      </Defs>

      <Rect x={-500} y={-500} width={2000} height={2400} fill={`url(#${id}sea)`} />
      {Array.from({ length: 16 }, (_, i) => <Path key={i} d={`M-500 ${i * 100 - 40} q500 -40 2000 0`} stroke="rgba(255,255,255,0.05)" strokeWidth={2} fill="none" />)}

      {/* Shallow water around the coast, then the land. */}
      <Path d={LAND} fill="none" stroke="#6FE0E0" strokeOpacity={0.16} strokeWidth={46} strokeLinejoin="round" />
      <Path d={LAND} fill="none" stroke="#6FE0E0" strokeOpacity={0.22} strokeWidth={18} strokeLinejoin="round" />
      {KEYS.map(([x, y, rx, ry], i) => <Ellipse key={`s${i}`} cx={x} cy={y} rx={rx + 16} ry={ry + 14} fill="#6FE0E0" opacity={0.2} />)}
      <Path d={LAND} fill={`url(#${id}land)`} stroke="rgba(255,255,255,0.28)" strokeWidth={3} strokeLinejoin="round" />
      {KEYS.map(([x, y, rx, ry], i) => <Ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id}land)`} stroke="rgba(255,255,255,0.28)" strokeWidth={3} />)}

      <G clipPath={`url(#${id}clip)`}>
        {regions.map((r) => (
          <Circle key={r.id} cx={r.center.x} cy={r.center.y} r={r.id === 'leonida-keys' ? 300 : 270} fill={`url(#${id}${r.id})`}
            opacity={(selected && selected !== r.id) || (focus && focus !== r.id) ? 0.4 : 1} onPress={onRegion ? () => onRegion(r.id) : undefined} />
        ))}
      </G>

      {ROADS.map((d, i) => (
        <G key={i}>
          <Path d={d} stroke="rgba(26,18,32,0.55)" strokeWidth={13} fill="none" strokeLinecap="round" />
          <Path d={d} stroke="#FFC76B" strokeOpacity={0.6} strokeWidth={4} fill="none" strokeLinecap="round" />
        </G>
      ))}
      <Path d={BRIDGE} stroke="#FFC76B" strokeOpacity={0.5} strokeWidth={4} strokeDasharray="10 8" fill="none" strokeLinecap="round" />

      {places.filter((p) => layers.includes(p.type) && (!focus || p.region === focus)).map((p) => (
        <G key={p.id}>
          <Circle cx={p.x} cy={p.y} r={22 * pin} fill={PLACE_COLOR[p.type]} opacity={0.22} />
          <Circle cx={p.x} cy={p.y} r={10.5 * pin} fill={PLACE_COLOR[p.type]} stroke="#1A1220" strokeWidth={4} />
        </G>
      ))}

      {!focus && regions.map((r) => (
        <G key={r.id} onPress={onRegion ? () => onRegion(r.id) : undefined}>
          {/* Outline first, then the fill on top, so labels read on any tint. */}
          <SvgText x={r.center.x} y={r.center.y + 13} textAnchor="middle" fontFamily={font.blackItalic} fontWeight="900" fontStyle="italic" fontSize={40} fill="#1A1220" stroke="#1A1220" strokeWidth={10} strokeLinejoin="round">{r.name}</SvgText>
          <SvgText x={r.center.x} y={r.center.y + 13} textAnchor="middle" fontFamily={font.blackItalic} fontWeight="900" fontStyle="italic" fontSize={40} fill="#FFFFFF">{r.name}</SvgText>
        </G>
      ))}

      {!focus && (
        <G>
          <Circle cx={920} cy={1300} r={40} fill="rgba(26,18,32,0.7)" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
          <Polygon points="920,1270 930,1300 920,1294 910,1300" fill="#FFAD36" />
          <Polygon points="920,1330 930,1300 920,1306 910,1300" fill="rgba(255,255,255,0.45)" />
          <SvgText x={920} y={1258} textAnchor="middle" fontFamily={font.black} fontWeight="900" fontSize={22} fill="#FFFFFF">N</SvgText>
        </G>
      )}
    </Svg>
  );
}
