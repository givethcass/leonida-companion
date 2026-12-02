// The dusk gradient behind every screen without a hero. The illustrated scenes live in Scene.tsx.
import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { gradient } from './theme';

/** Full-bleed dusk gradient behind every screen. */
export function DuskBackground() {
  const stops = gradient.dusk;
  const id = `dusk${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0.15" y2="1">
          <Stop offset="0" stopColor={stops[0]} />
          <Stop offset="0.22" stopColor={stops[1]} />
          <Stop offset="0.5" stopColor={stops[2]} />
          <Stop offset="1" stopColor={stops[3]} />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" fill={`url(#${id})`} />
    </Svg>
  );
}
