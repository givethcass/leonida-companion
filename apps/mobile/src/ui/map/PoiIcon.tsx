// A category's badge (rounded square) in its group's color, as the panel and the place card show it (the map draws its own).
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { GLYPHS } from './poi';

export function PoiIcon({ icon, tint, size = 30, found, muted, plain }: { icon: string; tint: string; size?: number; found?: boolean; muted?: boolean; plain?: boolean }) {
  const glyph = GLYPHS[icon] ?? GLYPHS.bang;
  const g = size * (plain ? 0.86 : 0.6);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} opacity={muted ? 0.45 : 1}>
      {!plain && <Rect x={1} y={1} width={size - 2} height={size - 2} rx={size * 0.28} fill={found ? '#2A1C35' : tint} stroke={found ? tint : 'rgba(0,0,0,0.35)'} strokeWidth={found ? 1.5 : 1} />}
      <G transform={`translate(${(size - g) / 2} ${(size - g) / 2}) scale(${g / 24})`} fill="none" stroke={plain || found ? tint : '#1A1220'} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {glyph.map((s, i) => (typeof s === 'string' ? <Path key={i} d={s} /> : <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} />))}
      </G>
    </Svg>
  );
}
