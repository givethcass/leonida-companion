// A small still map of one leg of the route to 100%: the game's map under the driving line and numbered stops,
// a check on the ones already found. Used on Home's next-step card; the step screen has the full PoiMap.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { color, font } from '../theme';
import { MapTiles, tilesOf } from './Base';
import { MAP_CREDIT, SEA } from './tiles';

export interface MiniStop { x: number; y: number; found: boolean; tint: string }

export function RouteMini({ stops, height = 160 }: { stops: MiniStop[]; height?: number }) {
  const [w, setW] = useState(0);
  const xs = stops.map((p) => p.x), ys = stops.map((p) => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max(6, (x1 - x0) * 0.18, (y1 - y0) * 0.18);
  x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  // Fill the frame: widen whichever side is short for its shape.
  const aspect = w ? w / height : 2;
  let bw = x1 - x0, bh = y1 - y0;
  if (bw / bh < aspect) { const nw = bh * aspect; x0 -= (nw - bw) / 2; bw = nw; } else { const nh = bw / aspect; y0 -= (nh - bh) / 2; bh = nh; }
  const u = w ? bw / w : 1;
  const px = (n: number) => n * u;
  const line = stops.map((p) => `${p.x},${p.y}`).join(' ');
  return (
    <View style={[st.box, { height }]} onLayout={(e) => setW(e.nativeEvent.layout.width)} pointerEvents="none">
      {w > 0 && (
        <Svg width="100%" height="100%" viewBox={`${x0} ${y0} ${bw} ${bh}`}>
          <Rect x={x0} y={y0} width={bw} height={bh} fill={SEA} />
          <MapTiles tiles={tilesOf([x0, y0, x0 + bw, y0 + bh], u)} over={u * 0.6} />
          <Polyline points={line} fill="none" stroke="#1A1220" strokeOpacity={0.55} strokeWidth={px(6)} strokeLinejoin="round" strokeLinecap="round" />
          <Polyline points={line} fill="none" stroke={color.primary} strokeWidth={px(2.6)} strokeDasharray={`${px(6)} ${px(4)}`} strokeLinejoin="round" strokeLinecap="round" />
          {stops.map((p, i) => (
            <G key={i}>
              <Circle cx={p.x} cy={p.y} r={px(9)} fill={p.found ? color.success : p.tint} stroke="#1A1220" strokeWidth={px(2)} />
              <SvgText x={p.x} y={p.y + px(3.6)} textAnchor="middle" fontFamily={font.black} fontWeight="900" fontSize={px(10)} fill="#1A1220">{p.found ? '✓' : String(i + 1)}</SvgText>
            </G>
          ))}
        </Svg>
      )}
      <Text style={st.credit}>{MAP_CREDIT.name} · gta6map.io</Text>
    </View>
  );
}

const st = StyleSheet.create({
  box: { borderRadius: 16, overflow: 'hidden', backgroundColor: SEA },
  credit: { position: 'absolute', left: 8, bottom: 6, fontSize: 10, fontFamily: font.semibold, color: '#fff', backgroundColor: 'rgba(26,18,32,0.7)', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6, overflow: 'hidden' },
});
