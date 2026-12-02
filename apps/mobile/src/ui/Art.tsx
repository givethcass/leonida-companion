// Original art drawn in code: the dusk background, the sunset sky with palms and skyline, and palms on their own.
// Nothing here comes from the game's art.
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { color, gradient } from './theme';

const PALM_TRUNK = 'M30 118 C31 90 33 60 30 34';
const PALM_LEAVES = 'M30 34 C20 24 8 24 0 30 C10 20 22 20 30 30Z M30 34 C40 24 52 24 60 30 C50 20 38 20 30 30Z M30 32 C24 18 14 10 4 10 C16 6 26 14 31 28Z M30 32 C36 18 46 10 56 10 C44 6 34 14 29 28Z M30 31 C30 18 28 8 22 0 C32 6 33 18 31 30Z';

/** A palm in a 60 x 120 box, placed at (x, y) and scaled to height h. */
export function Palm({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) {
  const s = h / 120;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d={PALM_TRUNK} stroke={fill} strokeWidth={3.2} fill="none" />
      <Path d={PALM_LEAVES} fill={fill} />
    </G>
  );
}

/** Full-bleed dusk gradient behind every screen. */
export function DuskBackground() {
  const stops = gradient.dusk;
  return (
    <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="dusk" x1="0" y1="0" x2="0.15" y2="1">
          <Stop offset="0" stopColor={stops[0]} />
          <Stop offset="0.22" stopColor={stops[1]} />
          <Stop offset="0.5" stopColor={stops[2]} />
          <Stop offset="1" stopColor={stops[3]} />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" fill="url(#dusk)" />
    </Svg>
  );
}

/** Sunset sky with sun, water lines, skyline and palms. `seed` shifts the composition between cards. */
export function Sky({ height = 160, seed = 0, style }: { height?: number; seed?: number; style?: ViewStyle }) {
  const w = 340;
  const h = height;
  const sunX = 180 + ((seed * 47) % 90) - 30;
  const city = `M0 ${h}V${h - 34}h18v-14h10v14h14v-24h12v24h20v-32h8v32h16v-18h14v18h22v-26h10v26h18v-12h16v12h${w}v${34}z`;
  return (
    <View style={[{ height, borderRadius: 16, overflow: 'hidden' }, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice">
        <Defs>
          <LinearGradient id={`sky${seed}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color.sunsetTop} />
            <Stop offset="0.55" stopColor={color.sunsetMid} />
            <Stop offset="1" stopColor={color.sunsetLow} />
          </LinearGradient>
          <LinearGradient id={`fade${seed}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.4" stopColor="#3A1F42" stopOpacity="0" />
            <Stop offset="1" stopColor="#3A1F42" stopOpacity="0.92" />
          </LinearGradient>
        </Defs>
        <Rect width={w} height={h} fill={`url(#sky${seed})`} />
        <Circle cx={sunX} cy={h - 58} r={36} fill="#FFE08A" opacity={0.85} />
        <Rect x={0} y={h - 44} width={w} height={3} fill="#FFC76B" opacity={0.5} />
        <Rect x={0} y={h - 36} width={w} height={2} fill="#FFC76B" opacity={0.5} />
        <Path d={city} fill="#58365F" opacity={0.55} />
        <Palm x={6} y={h - 130} h={130} fill={color.palm} />
        <Palm x={w - 92} y={h - 112} h={112} fill={color.palm} />
        <Palm x={w - 56} y={h - 140} h={140} fill={color.palm} />
        <Rect width={w} height={h} fill={`url(#fade${seed})`} />
      </Svg>
    </View>
  );
}
