// Scenes, one per region plus the sunset hero and Online. Each is a painting rendered by code
// (tools/art: light, reflections, bloom and grain on canvas), all original, so nothing comes from the
// game's art. The vector drawings below are the fallback and the source of the small thumbnails' shapes.
// Every vector scene is drawn on a 400 x 260 board anchored to the bottom, so it crops well at any size.
import { useId, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import type { PhotoArt, RegionId } from '@/api/types';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Mask, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

export type SceneName = 'sunset' | 'online' | 'vice-city' | 'leonida-keys' | 'grassrivers' | 'mount-kalaga' | 'ambrosia' | 'port-gellhorn';

const W = 400;
const H = 260;

/** The painted version of each scene (1200 x 800). */
export const SCENE_ART: Record<SceneName, ImageSourcePropType> = {
  sunset: require('../../assets/art/sunset.jpg'),
  online: require('../../assets/art/online.jpg'),
  'vice-city': require('../../assets/art/vice-city.jpg'),
  'leonida-keys': require('../../assets/art/leonida-keys.jpg'),
  grassrivers: require('../../assets/art/grassrivers.jpg'),
  'mount-kalaga': require('../../assets/art/mount-kalaga.jpg'),
  ambrosia: require('../../assets/art/ambrosia.jpg'),
  'port-gellhorn': require('../../assets/art/port-gellhorn.jpg'),
};

/** Community photos, painted the same way: the photo-* paintings are 800 x 1000, the scenes 1200 x 800. */
export const PHOTO_ART: Record<PhotoArt, ImageSourcePropType> = {
  'photo-storm': require('../../assets/art/photo-storm.jpg'),
  'photo-neon': require('../../assets/art/photo-neon.jpg'),
  'photo-ferris': require('../../assets/art/photo-ferris.jpg'),
  'photo-keys': require('../../assets/art/photo-keys.jpg'),
  'photo-lighthouse': require('../../assets/art/photo-lighthouse.jpg'),
  'photo-gator': require('../../assets/art/photo-gator.jpg'),
  'photo-airboat': require('../../assets/art/photo-airboat.jpg'),
  'photo-kalaga': require('../../assets/art/photo-kalaga.jpg'),
  'photo-gellhorn': require('../../assets/art/photo-gellhorn.jpg'),
  'photo-ambrosia': require('../../assets/art/photo-ambrosia.jpg'),
  ...(SCENE_ART as Record<RegionId, ImageSourcePropType>),
};
/** Width over height of a photo's painting. */
export const photoRatio = (art: PhotoArt) => (art.startsWith('photo-') ? 0.8 : 1.5);

// Deterministic noise so windows and stars land in the same place every render.
const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const PALM_TRUNK = 'M30 118 C31 90 33 60 30 34';
const PALM_LEAVES = 'M30 34 C20 24 8 24 0 30 C10 20 22 20 30 30Z M30 34 C40 24 52 24 60 30 C50 20 38 20 30 30Z M30 32 C24 18 14 10 4 10 C16 6 26 14 31 28Z M30 32 C36 18 46 10 56 10 C44 6 34 14 29 28Z M30 31 C30 18 28 8 22 0 C32 6 33 18 31 30Z';
function Palm({ x, y, h, fill, flip }: { x: number; y: number; h: number; fill: string; flip?: boolean }) {
  const s = h / 120;
  return (
    <G transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Path d={PALM_TRUNK} stroke={fill} strokeWidth={3.4} fill="none" />
      <Path d={PALM_LEAVES} fill={fill} />
    </G>
  );
}

/** Sky gradient + optional striped retro sun. */
function Sky({ id, stops, sun }: { id: string; stops: string[]; sun?: { x: number; y: number; r: number; from: string; to: string } }) {
  return (
    <>
      <Defs>
        <LinearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          {stops.map((c, i) => <Stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
        </LinearGradient>
        {sun && (
          <>
            <LinearGradient id={`${id}sun`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={sun.from} />
              <Stop offset="1" stopColor={sun.to} />
            </LinearGradient>
            <Mask id={`${id}stripes`}>
              <Rect x={0} y={0} width={W} height={H} fill="#FFFFFF" />
              {[0, 1, 2, 3, 4, 5].map((i) => <Rect key={i} x={0} y={sun.y + 2 + i * (sun.r / 6.2) + i * i * 0.9} width={W} height={1.2 + i * 1.3} fill="#000000" />)}
            </Mask>
            <RadialGradient id={`${id}glow`} cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor={sun.from} stopOpacity="0.55" />
              <Stop offset="1" stopColor={sun.from} stopOpacity="0" />
            </RadialGradient>
          </>
        )}
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill={`url(#${id}sky)`} />
      {sun && (
        <>
          <Circle cx={sun.x} cy={sun.y} r={sun.r * 2.2} fill={`url(#${id}glow)`} />
          <Circle cx={sun.x} cy={sun.y} r={sun.r} fill={`url(#${id}sun)`} mask={`url(#${id}stripes)`} />
        </>
      )}
    </>
  );
}

function Water({ pid, y, from, to, lines = '#FFFFFF', seed = 3 }: { pid: string; y: number; from: string; to: string; lines?: string; seed?: number }) {
  const r = rand(seed);
  const id = `${pid}w`;
  return (
    <>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={from} /><Stop offset="1" stopColor={to} /></LinearGradient>
      </Defs>
      <Rect x={0} y={y} width={W} height={H - y} fill={`url(#${id})`} />
      {Array.from({ length: 14 }, (_, i) => {
        const yy = y + 4 + i * ((H - y) / 14);
        const x = r() * W;
        return <Rect key={i} x={x - 30} y={yy} width={20 + r() * 70} height={1.4} rx={0.7} fill={lines} opacity={0.18 + r() * 0.25} />;
      })}
    </>
  );
}

function Skyline({ y, fill, windows, seed = 7, x0 = 0, x1 = W, tall = 1 }: { y: number; fill: string; windows?: string; seed?: number; x0?: number; x1?: number; tall?: number }) {
  const r = rand(seed);
  const parts: ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = 10 + r() * 22;
    const h = (14 + r() * 58) * tall;
    parts.push(<Rect key={`b${i}`} x={x} y={y - h} width={w} height={h + 1} fill={fill} />);
    if (r() > 0.75) parts.push(<Rect key={`a${i}`} x={x + w / 2 - 1} y={y - h - 8} width={2} height={8} fill={fill} />);
    if (windows) {
      for (let wy = y - h + 5; wy < y - 4; wy += 6) {
        for (let wx = x + 3; wx < x + w - 3; wx += 5) {
          if (r() > 0.72) parts.push(<Rect key={`w${i}-${wx}-${wy}`} x={wx} y={wy} width={2} height={2.4} fill={windows} opacity={0.5 + r() * 0.5} />);
        }
      }
    }
    x += w + (r() > 0.7 ? 3 : 0);
    i++;
  }
  return <G>{parts}</G>;
}

function Stars({ n, seed, maxY, color = '#FFFFFF' }: { n: number; seed: number; maxY: number; color?: string }) {
  const r = rand(seed);
  return <G>{Array.from({ length: n }, (_, i) => <Circle key={i} cx={r() * W} cy={r() * maxY} r={0.5 + r() * 1.1} fill={color} opacity={0.3 + r() * 0.6} />)}</G>;
}

function drawScene(name: SceneName, id: string) {
  switch (name) {
    case 'sunset':
      return (
        <>
          <Sky id={id} stops={['#5B2A6E', '#C2457E', '#FF7F8E', '#FFB56B']} sun={{ x: 250, y: 150, r: 66, from: '#FFE6A0', to: '#FF6F7D' }} />
          <Skyline y={176} fill="#3E1F4C" windows="#FFC76B" seed={11} x0={60} x1={350} tall={1.25} />
          <Water pid={id} y={176} from="#B9467A" to="#2A1C36" lines="#FFD9A0" seed={5} />
          <Rect x={210} y={178} width={80} height={60} fill="#FFD27A" opacity={0.12} />
          <Palm x={-14} y={70} h={190} fill="#2A1430" />
          <Palm x={44} y={120} h={140} fill="#2A1430" />
          <Palm x={414} y={60} h={200} fill="#2A1430" flip />
          <Palm x={360} y={118} h={142} fill="#2A1430" flip />
        </>
      );
    case 'online':
      // Synthwave night for Online: neon skyline against a striped sun, over a grid that runs to the horizon.
      return (
        <>
          <Sky id={id} stops={['#0B0616', '#2A0F45', '#7A1F6E', '#FF4F9A']} sun={{ x: 200, y: 150, r: 64, from: '#FFE27A', to: '#FF3F8E' }} />
          <Stars n={50} seed={31} maxY={110} />
          <Skyline y={160} fill="#160A24" windows="#4FF0FF" seed={41} x0={0} x1={130} tall={1.1} />
          <Skyline y={160} fill="#160A24" windows="#FF8FD0" seed={43} x0={270} x1={W} tall={1.1} />
          <Path d="M60 160 V96 h18 V160 M330 160 V84 l10 -10 l10 10 V160" stroke="#4FF0FF" strokeWidth={1.5} fill="none" opacity={0.9} />
          <Defs>
            <LinearGradient id={`${id}floor`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#3A0F55" /><Stop offset="1" stopColor="#0B0616" /></LinearGradient>
          </Defs>
          <Rect x={0} y={160} width={W} height={H - 160} fill={`url(#${id}floor)`} />
          {Array.from({ length: 21 }, (_, i) => <Path key={`v${i}`} d={`M200 160 L${-400 + i * 60} ${H}`} stroke="#FF4FD8" strokeWidth={1.1} opacity={0.55} />)}
          {Array.from({ length: 9 }, (_, i) => <Rect key={`h${i}`} x={0} y={160 + Math.pow((i + 1) / 9, 1.8) * (H - 160)} width={W} height={1.2} fill="#FF4FD8" opacity={0.7} />)}
          <Rect x={0} y={159} width={W} height={2} fill="#FFD0F0" opacity={0.9} />
        </>
      );
    case 'vice-city':
      return (
        <>
          <Sky id={id} stops={['#2B1240', '#6A2A72', '#E0568E', '#FF9A7A']} sun={{ x: 120, y: 160, r: 44, from: '#FFD9A0', to: '#FF5E9C' }} />
          <Stars n={22} seed={4} maxY={90} />
          <Skyline y={190} fill="#24122F" windows="#FF8FD0" seed={21} tall={1.6} />
          <Path d="M160 190 V92 h22 V190 M230 190 V70 l12 -10 l12 10 V190" stroke="#4FF0FF" strokeWidth={1.6} fill="none" opacity={0.8} />
          <Path d="M300 190 V104 h26 V190" stroke="#FF4FD8" strokeWidth={1.6} fill="none" opacity={0.85} />
          <Rect x={0} y={190} width={W} height={10} fill="#F2B98A" />
          <Water pid={id} y={200} from="#3C7FA0" to="#1B2C46" lines="#FFC0E0" seed={9} />
          <Palm x={20} y={86} h={120} fill="#1A0C22" />
          <Palm x={392} y={70} h={136} fill="#1A0C22" flip />
        </>
      );
    case 'leonida-keys':
      return (
        <>
          <Sky id={id} stops={['#FFB8A8', '#FFD1B0', '#FFE7C2']} sun={{ x: 300, y: 120, r: 34, from: '#FFFFFF', to: '#FFC48A' }} />
          <Water pid={id} y={150} from="#4FD6D6" to="#1F7C9A" lines="#E9FFFF" seed={13} />
          <Path d="M-10 150 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0" stroke="#F4EDE6" strokeWidth={4} fill="none" />
          <Rect x={-10} y={136} width={420} height={5} fill="#F4EDE6" />
          {Array.from({ length: 8 }, (_, i) => <Rect key={i} x={i * 60 - 4} y={138} width={4} height={14} fill="#E0D6CF" />)}
          <Ellipse cx={70} cy={204} rx={64} ry={12} fill="#F6DDA8" />
          <Ellipse cx={330} cy={222} rx={80} ry={14} fill="#F6DDA8" />
          <Palm x={46} y={110} h={96} fill="#2E6B5A" />
          <Palm x={330} y={130} h={94} fill="#2E6B5A" flip />
          <Polygon points="190,196 214,196 206,160" fill="#FFFFFF" />
          <Path d="M184 198 h36 l-6 6 h-24 z" fill="#FF8FB8" />
        </>
      );
    case 'grassrivers':
      return (
        <>
          <Sky id={id} stops={['#1E2A3A', '#3D5B5A', '#9CA46A', '#E5B66A']} sun={{ x: 280, y: 132, r: 30, from: '#FFF2C0', to: '#F2C46A' }} />
          <Water pid={id} y={160} from="#4D6A55" to="#18261E" lines="#E5D49A" seed={17} />
          {Array.from({ length: 60 }, (_, i) => {
            const x = (i * 7.3) % W;
            const h = 18 + ((i * 37) % 26);
            return <Path key={i} d={`M${x} 168 q2 ${-h / 2} ${i % 2 ? 6 : -4} ${-h}`} stroke="#1E3324" strokeWidth={2} fill="none" />;
          })}
          <Path d="M-10 168 q30 -40 70 -10 q20 -30 60 -4 V172 H-10z M300 168 q30 -46 70 -12 q30 -20 50 0 V172 H300z" fill="#162A1E" />
          <Path d="M150 214 h70 l10 -8 h-88 z" fill="#2B1A12" />
          <Circle cx={212} cy={196} r={14} fill="none" stroke="#2B1A12" strokeWidth={3} />
          <Rect x={210} y={194} width={4} height={18} fill="#2B1A12" />
          <Ellipse cx={92} cy={232} rx={20} ry={3} fill="#0F1A14" />
          <Circle cx={84} cy={229} r={2.4} fill="#E5D49A" />
          <Circle cx={92} cy={229} r={2.4} fill="#E5D49A" />
        </>
      );
    case 'mount-kalaga':
      return (
        <>
          <Sky id={id} stops={['#141A3A', '#33356A', '#7A5A8A', '#E0907A']} />
          <Stars n={40} seed={8} maxY={120} />
          <Circle cx={320} cy={56} r={16} fill="#FFF4D6" opacity={0.9} />
          <Path d="M-10 170 L70 92 L120 130 L190 70 L260 140 L320 98 L410 170 Z" fill="#3B3466" />
          <Path d="M180 82 L190 70 L202 84 L194 80 Z M60 100 L70 92 L80 102 Z" fill="#E8E2F4" opacity={0.8} />
          <Path d="M-10 190 L60 140 L130 176 L210 130 L290 180 L360 146 L410 190 Z" fill="#2A2650" />
          <Water pid={id} y={190} from="#5A5A8E" to="#151530" lines="#FFD8C0" seed={19} />
          {Array.from({ length: 16 }, (_, i) => {
            const x = i < 8 ? i * 14 - 6 : 290 + (i - 8) * 15;
            const h = 26 + ((i * 13) % 18);
            return <Polygon key={i} points={`${x},192 ${x + 7},${192 - h} ${x + 14},192`} fill="#141432" />;
          })}
        </>
      );
    case 'ambrosia':
      return (
        <>
          <Sky id={id} stops={['#3A2230', '#8A3E3A', '#E07A3A', '#F5B85A']} sun={{ x: 90, y: 150, r: 40, from: '#FFE4A0', to: '#FF7A3A' }} />
          {[0, 1, 2].map((i) => <Ellipse key={i} cx={232 + i * 46} cy={52 - i * 6} rx={34 + i * 10} ry={14 + i * 3} fill="#E9C6A8" opacity={0.25} />)}
          <Rect x={222} y={60} width={16} height={130} fill="#2A1620" />
          <Rect x={268} y={50} width={16} height={140} fill="#2A1620" />
          <Rect x={314} y={66} width={14} height={124} fill="#2A1620" />
          <Path d="M150 190 V130 h50 V190 M160 130 l15 -20 l15 20" fill="#331C26" />
          <Path d="M340 190 V150 a26 26 0 0 1 52 0 V190" fill="#331C26" />
          <Path d="M90 190 V120 M78 120 h24 v-24 h-24 z" stroke="#2A1620" strokeWidth={4} fill="#2A1620" />
          <Rect x={0} y={190} width={W} height={70} fill="#2A1620" />
          <Path d="M0 214 H400" stroke="#E07A3A" strokeWidth={2} strokeDasharray="14 10" opacity={0.6} />
        </>
      );
    case 'port-gellhorn':
      return (
        <>
          <Sky id={id} stops={['#3C3A5A', '#8A6A8A', '#D99A9A', '#F2C6A0']} sun={{ x: 300, y: 150, r: 38, from: '#FFE8C0', to: '#FF9A8A' }} />
          <Water pid={id} y={170} from="#5A7A8E" to="#1E2A3A" lines="#FFE0C8" seed={23} />
          <G>
            <Circle cx={110} cy={110} r={52} fill="none" stroke="#2A2238" strokeWidth={3} />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <G key={i}>
                  <Path d={`M110 110 L${110 + Math.cos(a) * 52} ${110 + Math.sin(a) * 52}`} stroke="#2A2238" strokeWidth={1.4} />
                  <Rect x={110 + Math.cos(a) * 52 - 4} y={110 + Math.sin(a) * 52 - 3} width={8} height={7} rx={1.5} fill={i % 3 ? '#2A2238' : '#FF8FB8'} />
                </G>
              );
            })}
            <Path d="M110 110 L86 176 M110 110 L134 176" stroke="#2A2238" strokeWidth={3} />
          </G>
          <Rect x={0} y={170} width={260} height={6} fill="#2A2238" />
          {Array.from({ length: 10 }, (_, i) => <Rect key={i} x={i * 26 + 6} y={174} width={3} height={30} fill="#2A2238" />)}
          <Rect x={300} y={92} width={60} height={22} rx={3} fill="#2A2238" />
          <Rect x={306} y={98} width={48} height={10} rx={2} fill="#FF8FB8" opacity={0.75} />
          <Rect x={328} y={114} width={4} height={56} fill="#2A2238" />
        </>
      );
  }
}

/**
 * A scene at any size. `fade` darkens the bottom so text laid over it stays readable; 'hero' fades all the way
 * into the page background and adds a light scrim at the top for the demo bar.
 */
export function Scene({ name, height, style, fade = true, radius = 18 }: { name: SceneName; height: number | `${number}%`; style?: ViewStyle; fade?: boolean | 'hero'; radius?: number }) {
  const id = `s${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const stops: [number, number][] = fade === 'hero' ? [[0, 0.5], [0.16, 0], [0.42, 0], [0.72, 0.62], [1, 1]] : [[0.35, 0], [1, 0.92]];
  return (
    <View style={[{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: '#2A1C36' }, style]}>
      {SCENE_ART[name] ? (
        <Image source={SCENE_ART[name]} resizeMode="cover" style={st.fill} accessibilityIgnoresInvertColors />
      ) : (
        <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
          {drawScene(name, id)}
        </Svg>
      )}
      {fade && (
        // The fade is its own layer so it always spans the visible box, however the scene is cropped.
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 1 1" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={`${id}fade`} x1="0" y1="0" x2="0" y2="1">
              {stops.map(([o, a]) => <Stop key={o} offset={o} stopColor="#1A1220" stopOpacity={a} />)}
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={1} height={1} fill={`url(#${id}fade)`} />
        </Svg>
      )}
    </View>
  );
}

// Explicit size: on web a bundled image otherwise takes its file's own pixel size.
const st = StyleSheet.create({ fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' } });

export const REGION_SCENE: Record<string, SceneName> = {
  'vice-city': 'vice-city', 'leonida-keys': 'leonida-keys', grassrivers: 'grassrivers', 'mount-kalaga': 'mount-kalaga', ambrosia: 'ambrosia', 'port-gellhorn': 'port-gellhorn',
};
