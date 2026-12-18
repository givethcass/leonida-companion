// Motion and display pieces: entrance reveal, count-up numbers, progress ring and gradient titles.
// Everything respects the system's reduce-motion setting.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';
import { font, gradient } from './theme';

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.().then((v) => { reduceMotion = v; }).catch(() => {});

/** Fades and lifts its children in on mount, after `delay` ms. Resting state is fully visible. */
export function Reveal({ children, delay = 0, style, from = 14 }: { children: ReactNode; delay?: number; style?: ViewStyle; from?: number }) {
  const v = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) return;
    Animated.timing(v, { toValue: 1, duration: 520, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, delay]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Counts from 0 to `value` once, formatting each frame with `format`. */
export function CountUp({ value, format, style, duration = 900 }: { value: number; format: (n: number) => string; style?: TextStyle; duration?: number }) {
  const [n, setN] = useState(reduceMotion ? value : 0);
  useEffect(() => {
    if (reduceMotion) { setN(value); return; }
    let raf = 0;
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / duration);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <Text style={style}>{format(n)}</Text>;
}

/** Circular progress with the sunset gradient and the number in the middle. */
export function Ring({ value, size = 88, stroke = 9, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [a, b] = gradient.progress;
  const id = `ring${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} /></LinearGradient></Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.18)" strokeWidth={stroke} fill="rgba(26,18,32,0.35)" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={`url(#${id})`} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${c * value} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <Text style={{ fontFamily: font.black, fontSize: size * 0.27, color: '#FFFFFF', letterSpacing: -0.5 }}>{Math.round(value * 100)}%</Text>
      {label ? <Text style={{ fontFamily: font.bold, fontSize: 9, letterSpacing: 1, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', marginTop: -2 }}>{label}</Text> : null}
    </View>
  );
}

/** One line of display type filled with the sunset gradient. Keep it short: SVG text does not wrap. */
export function GradientTitle({ children, size = 44, italic = true, colors = ['#FF6FAE', '#FF9A6B', '#FFAD36'] }: { children: string; size?: number; italic?: boolean; colors?: string[] }) {
  const h = Math.round(size * 1.12);
  const id = `gt${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    // The header role sits on a wrapper: on the web a role on the Svg itself turns it into an <h1> and drops the gradient.
    <View accessible accessibilityRole="header" accessibilityLabel={children}>
      <Svg width="100%" height={h}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0.3">
            {colors.map((c, i) => <Stop key={i} offset={i / (colors.length - 1)} stopColor={c} />)}
          </LinearGradient>
        </Defs>
        <SvgText x={2} y={size * 0.9} fontFamily={italic ? font.blackItalic : font.black} fontWeight="900" fontStyle={italic ? 'italic' : 'normal'} fontSize={size} letterSpacing={-size * 0.03} fill={`url(#${id})`}>
          {children}
        </SvgText>
      </Svg>
    </View>
  );
}
