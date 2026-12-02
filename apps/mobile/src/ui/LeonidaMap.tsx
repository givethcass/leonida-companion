// The map of Leonida, drawn in code on the seed's 1000 x 1400 grid. The coastline is an invented,
// simplified peninsula; regions are tinted areas you can tap, places are dots filtered by layer.
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { Place, PlaceType, Region, RegionId } from '@/api/types';
import { font, PLACE_COLOR, REGION_COLOR } from './theme';

const LAND = 'M60 360 L110 110 L420 70 L700 60 L820 110 L850 300 L870 520 L910 720 L955 900 L965 1060 L930 1160 L860 1220 L780 1215 L700 1150 L630 1060 L560 960 L480 870 L430 760 L390 640 L320 560 L230 540 L140 500 Z';
const KEYS: [number, number, number, number][] = [[420, 1318, 40, 12], [500, 1292, 46, 11], [575, 1318, 34, 10], [630, 1340, 42, 12], [690, 1302, 36, 11], [740, 1270, 28, 9]];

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
  const f = focus ? regions.find((r) => r.id === focus)!.center : null;
  const viewBox = f ? `${f.x - 300} ${f.y - 200} 600 400` : '0 0 1000 1400';
  const clip = `land-${focus ?? 'all'}`;
  return (
    <Svg width="100%" height={height} viewBox={viewBox} preserveAspectRatio={f ? 'xMidYMid slice' : 'xMidYMid meet'} accessibilityLabel="Leonida">
      <Defs>
        <ClipPath id={clip}>
          <Path d={LAND} />
          {KEYS.map(([x, y, rx, ry], i) => <Ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} />)}
        </ClipPath>
      </Defs>
      <Rect x={-500} y={-500} width={2000} height={2400} fill="#2D5B78" />
      {Array.from({ length: 14 }, (_, i) => <Path key={i} d={`M-500 ${i * 110} q500 -40 2000 0`} stroke="rgba(255,255,255,0.06)" strokeWidth={2} fill="none" />)}
      <Path d={LAND} fill="#3C2A48" stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
      {KEYS.map(([x, y, rx, ry], i) => <Ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#3C2A48" stroke="rgba(255,255,255,0.2)" strokeWidth={3} />)}
      <Path d="M420 1318 L740 1270" stroke="rgba(255,255,255,0.25)" strokeWidth={3} strokeDasharray="6 6" />
      <G clipPath={`url(#${clip})`}>
        {regions.map((r) => (
          <Circle key={r.id} cx={r.center.x} cy={r.center.y} r={r.id === 'leonida-keys' ? 230 : 210} fill={REGION_COLOR[r.id]}
            opacity={selected && selected !== r.id ? 0.14 : 0.32} onPress={onRegion ? () => onRegion(r.id) : undefined} />
        ))}
      </G>
      {places.filter((p) => layers.includes(p.type) && (!focus || p.region === focus)).map((p) => (
        <Circle key={p.id} cx={p.x} cy={p.y} r={focus ? 10 : 13} fill={PLACE_COLOR[p.type]} stroke="#1A1220" strokeWidth={4} />
      ))}
      {!focus && regions.map((r) => (
        <G key={r.id} onPress={onRegion ? () => onRegion(r.id) : undefined}>
          {/* Outline first, then the fill on top, so labels read on any tint. */}
          <SvgText x={r.center.x} y={r.center.y + 12} textAnchor="middle" fontFamily={font.extrabold} fontWeight="800" fontSize={36} fill="#1A1220" stroke="#1A1220" strokeWidth={8}>{r.name}</SvgText>
          <SvgText x={r.center.x} y={r.center.y + 12} textAnchor="middle" fontFamily={font.extrabold} fontWeight="800" fontSize={36} fill="#FFFFFF">{r.name}</SvgText>
        </G>
      ))}
    </Svg>
  );
}
