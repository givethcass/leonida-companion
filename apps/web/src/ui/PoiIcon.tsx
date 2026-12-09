// A category's icon in its group's color, as the sidebar, search and place card show it (the map draws its own).
import { GLYPHS } from '@poi';

export function PoiIcon({ icon, tint, size = 30, found, muted }: { icon: string; tint: string; size?: number; found?: boolean; muted?: boolean }) {
  const glyph = GLYPHS[icon] ?? GLYPHS.bang;
  const g = size * 0.6;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0" style={{ opacity: muted ? 0.45 : 1 }} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill={found ? '#2A1C35' : tint} stroke={found ? tint : 'rgb(0 0 0 / 0.35)'} strokeWidth={found ? 1.5 : 1} />
      <g transform={`translate(${(size - g) / 2} ${(size - g) / 2}) scale(${g / 24})`} fill="none" stroke={found ? tint : '#1A1220'} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {glyph.map((s, i) => (typeof s === 'string' ? <path key={i} d={s} /> : <circle key={i} cx={s.cx} cy={s.cy} r={s.r} />))}
      </g>
    </svg>
  );
}
