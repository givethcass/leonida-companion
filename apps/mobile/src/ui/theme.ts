// Direction A "Atardecer en Leonida" tokens from packages/tokens, shaped for React Native styles.
import tokens from '@leonida/tokens/tokens.json';
import type { TextStyle } from 'react-native';

export const color = tokens.color;
export const gradient = tokens.gradient;
export const space = tokens.space;
export const radius = tokens.radius;

// React Native needs one family name per weight.
export const font = {
  regular: 'InterTight_400Regular',
  medium: 'InterTight_500Medium',
  semibold: 'InterTight_600SemiBold',
  bold: 'InterTight_700Bold',
  extrabold: 'InterTight_800ExtraBold',
  black: 'InterTight_900Black',
  extraboldItalic: 'InterTight_800ExtraBold_Italic',
  blackItalic: 'InterTight_900Black_Italic',
};
const byWeight = (w: number) => (w >= 900 ? font.black : w >= 800 ? font.extrabold : w >= 700 ? font.bold : w >= 600 ? font.semibold : w >= 500 ? font.medium : font.regular);

type Variant = keyof typeof tokens.type;
export const type = Object.fromEntries(
  (Object.keys(tokens.type) as Variant[]).map((v) => {
    const t = tokens.type[v] as { weight: number; size: number; lineHeight: number; letterSpacing?: number; case?: string; tabular?: boolean };
    const style: TextStyle = {
      fontFamily: byWeight(t.weight),
      fontSize: t.size,
      lineHeight: Math.round(t.size * t.lineHeight),
      letterSpacing: t.letterSpacing ?? 0,
      textTransform: t.case === 'upper' ? 'uppercase' : 'none',
      color: color.text,
      ...(t.tabular ? { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] } : {}),
    };
    return [v, style];
  }),
) as Record<Variant, TextStyle>;

export const REGION_COLOR: Record<string, string> = {
  'mount-kalaga': '#5FD3A0', ambrosia: '#FFAD36', 'port-gellhorn': '#9EC7FF', grassrivers: '#7BCF8E', 'vice-city': '#FF8FB8', 'leonida-keys': '#6FE0E0',
};
export const PLACE_COLOR: Record<string, string> = { shop: '#FFAD36', safehouse: '#FF8FB8', landmark: '#FFFFFF', service: '#5FD3A0' };

/** Brand colors for the invented sponsors, used by their ad banners. */
export const SPONSOR_COLOR: Record<string, [string, string]> = {
  'tropi-cola': ['#D81E5B', '#FFB547'], 'gator-energy': ['#14532D', '#7BEA5F'], 'palmera-bank': ['#134E6F', '#6FE0E0'],
};
