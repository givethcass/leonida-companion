// Line icons on a 24px grid, round ends to match the soft, rounded look of direction A.
import Svg, { Circle, Path } from 'react-native-svg';
import { color as palette } from './theme';

const shapes = {
  home: ['M3.5 11 12 4l8.5 7', 'M5.5 10v10h13V10'],
  news: ['M4 5h13v14H6a2 2 0 01-2-2z', 'M17 9h3v8a2 2 0 01-2 2', 'M7 9h7M7 13h7M7 16h4'],
  map: ['M12 21s-7-7.2-7-12a7 7 0 0114 0c0 4.8-7 12-7 12z', { cx: 12, cy: 9, r: 2.6 }],
  story: ['M12 6.8C10.2 5.4 7.6 4.8 4 4.8v13.4c3.6 0 6.2.6 8 2 1.8-1.4 4.4-2 8-2V4.8c-3.6 0-6.2.6-8 2z', 'M12 6.8v13.4'],
  person: [{ cx: 12, cy: 8, r: 4 }, 'M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5'],
  social: ['M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5', 'M17 14.5c2.3 0 4 1.5 4.5 4', { cx: 9, cy: 8, r: 3.5 }, { cx: 17, cy: 9, r: 2.5 }],
  back: ['M15 5l-7 7 7 7'],
  chev: ['M9 5l7 7-7 7'],
  clock: ['M12 7.5V12l3 2', { cx: 12, cy: 12, r: 8.5 }],
  globe: [{ cx: 12, cy: 12, r: 8.5 }, 'M3.5 12h17', 'M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z'],
  star: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  trophy: ['M8 4h8v5a4 4 0 01-8 0z', 'M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4', 'M12 13v4M8.5 20h7'],
  camera: ['M4 8h3l1.5-2h7L17 8h3v11H4z', { cx: 12, cy: 13, r: 3.5 }],
  pin: ['M12 21s-6-6.2-6-10.5a6 6 0 0112 0C18 14.8 12 21 12 21z', { cx: 12, cy: 10.5, r: 2 }],
  bell: ['M6 16V11a6 6 0 0112 0v5l1.5 2h-15z', 'M10 20.5a2 2 0 004 0'],
  lock: ['M7.5 11V8a4.5 4.5 0 019 0v3', 'M5.5 11h13v9.5h-13z'],
  shield: ['M12 3.5l7 2.6v5.4c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.1z', 'M9 12l2.2 2.2L15.5 10'],
  car: ['M5 16l1.5-5.2a2 2 0 011.9-1.5h7.2a2 2 0 011.9 1.5L19 16', 'M3.5 16h17v3.5h-17z', 'M7 19.5V21M17 19.5V21'],
  flag: ['M5.5 21V4', 'M5.5 4.5h11l-2 3.5 2 3.5h-11'],
  heart: ['M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z'],
  chat: ['M5 5.5h14a1 1 0 011 1V15a1 1 0 01-1 1h-8.5L6 19.5V16H5a1 1 0 01-1-1V6.5a1 1 0 011-1z'],
  plus: ['M12 5v14', 'M5 12h14'],
  eye: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', { cx: 12, cy: 12, r: 3 }],
  eyeOff: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', 'M4 4l16 16'],
  percent: ['M6 18L18 6', { cx: 7.5, cy: 7.5, r: 2.2 }, { cx: 16.5, cy: 16.5, r: 2.2 }],
  bolt: ['M13 3L5 13.5h6L10 21l8-10.5h-6z'],
  warn: ['M12 4l9 16H3z', 'M12 10v4.5', 'M12 17.2v.3'],
  split: ['M6 4v5a4 4 0 004 4h4a4 4 0 014 4v3', 'M18 4v5a4 4 0 01-4 4', 'M4 6l2-2 2 2', 'M16 6l2-2 2 2'],
  bulb: ['M9 18h6M10 21h4', 'M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0012 3z'],
  gift: ['M4 10h16v4H4z', 'M5.5 14h13v6.5h-13z', 'M12 10v10.5', 'M12 10C10 6 7 6 7.5 8.2 8 10 12 10 12 10zM12 10c2-4 5-4 4.5-1.8C16 10 12 10 12 10z'],
  link: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5'],
  noReturn: ['M5 12a7 7 0 1014 0 7 7 0 00-14 0z', 'M7 7l10 10'],
} satisfies Record<string, (string | { cx: number; cy: number; r: number })[]>;

export type IconName = keyof typeof shapes;

export function Icon({ name, size = 22, color = palette.text }: { name: IconName; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      {shapes[name].map((s, i) => (typeof s === 'string' ? <Path key={i} d={s} /> : <Circle key={i} {...s} />))}
    </Svg>
  );
}
