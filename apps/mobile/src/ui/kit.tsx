// Building blocks shared by every screen.
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClock } from '@/lib/clock';
import { useLang, useT } from '@/lib/lang';
import { DuskBackground } from './Art';
import { Icon } from './Icon';
import { color, font, gradient, radius, space, type } from './theme';
import { useLayout } from './layout';

/** Scrolling screen on the dusk background, with the demo bar (clock + language) on top. */
export function Screen({ children, title, back }: { children: ReactNode; title?: string; back?: boolean }) {
  const insets = useSafeAreaInsets();
  const { gutter, maxWidth } = useLayout();
  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <DuskBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 32, paddingHorizontal: gutter, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth, gap: space.md }}>
          <DemoBar back={back} />
          {title ? <Text style={type.display} accessibilityRole="header">{title}</Text> : null}
          {children}
          <Text style={[type.caption, { color: color.textSubtle, textAlign: 'center', marginTop: space.lg }]}>{useT()('Concepto no oficial')} · Leonida Companion</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function DemoBar({ back }: { back?: boolean }) {
  const t = useT();
  const { lang, setLang } = useLang();
  const { moment } = useClock();
  return (
    <View style={s.bar}>
      {back ? (
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel={t('Volver')} style={s.iconBtn}>
          <Icon name="back" size={20} />
        </Pressable>
      ) : (
        <Text style={s.brand}>LEONIDA<Text style={{ color: color.primary }}> COMPANION</Text></Text>
      )}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Pressable onPress={() => router.push('/reloj')} accessibilityRole="button" accessibilityLabel={t('Reloj de demo')} style={s.chip}>
          <Icon name="clock" size={14} color={color.textMuted} />
          <Text style={s.chipText}>{t(moment.label)}</Text>
        </Pressable>
        <Pressable onPress={() => setLang(lang === 'es' ? 'en' : 'es')} accessibilityRole="button" accessibilityLabel={lang === 'es' ? 'Switch to English' : 'Cambiar a español'} style={s.chip}>
          <Text style={[s.chipText, { color: color.text }]}>{lang === 'es' ? 'EN' : 'ES'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function Card({ children, style, onPress, label }: { children: ReactNode; style?: ViewStyle; onPress?: () => void; label?: string }) {
  if (!onPress) return <View style={[s.card, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [s.card, style, pressed && { opacity: 0.8 }]}>
      {children}
    </Pressable>
  );
}

export const Overline = ({ children, style }: { children: ReactNode; style?: TextStyle }) => <Text style={[type.overline, { color: color.textMuted }, style]}>{children}</Text>;
export const Body = ({ children, style, muted }: { children: ReactNode; style?: TextStyle; muted?: boolean }) => <Text style={[type.body, muted && { color: color.textSubtle }, style]}>{children}</Text>;
export const Strong = ({ children, style }: { children: ReactNode; style?: TextStyle }) => <Text style={[type.bodyStrong, style]}>{children}</Text>;
export const Section = ({ children }: { children: ReactNode }) => <Text style={[type.section, { marginTop: space.sm }]}>{children}</Text>;

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }, style]}>{children}</View>;
}

type Tone = 'default' | 'amber' | 'pink' | 'green';
export function Pill({ children, tone = 'default' }: { children: ReactNode; tone?: Tone }) {
  const bg = { default: 'rgba(255,255,255,0.12)', amber: color.action, pink: color.highlight, green: 'rgba(95,211,160,0.2)' }[tone];
  const fg = { default: color.textMuted, amber: color.onAction, pink: color.onHighlight, green: color.success }[tone];
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ fontFamily: font.extrabold, fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase', color: fg }}>{children}</Text>
    </View>
  );
}

export function Progress({ value, tint }: { value: number; tint?: string }) {
  const [a, b] = gradient.progress;
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%' }}>
        {tint ? <View style={{ flex: 1, backgroundColor: tint }} /> : (
          <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 1">
            <Defs><LinearGradient id="pg" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} /></LinearGradient></Defs>
            <Rect width="10" height="1" fill="url(#pg)" />
          </Svg>
        )}
      </View>
    </View>
  );
}

export function Button({ children, onPress, ghost }: { children: string; onPress: () => void; ghost?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.btn, ghost && s.btnGhost, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}>
      <Text style={[s.btnText, ghost && { color: color.text }]}>{children}</Text>
    </Pressable>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1 }}>
      <Overline>{label}</Overline>
      <Text style={[type.stat, { marginTop: 2 }]}>{value}</Text>
    </Card>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 },
  brand: { fontFamily: font.black, fontSize: 13, letterSpacing: 1.2, color: color.text },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 30, borderRadius: radius.pill, backgroundColor: 'rgba(20,14,25,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  chipText: { fontFamily: font.bold, fontSize: 11.5, color: color.textMuted },
  card: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.md, padding: space.md, gap: 6 },
  btn: { backgroundColor: color.action, borderRadius: radius.pill, paddingVertical: 12, alignItems: 'center' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)' },
  btnText: { fontFamily: font.extrabold, fontSize: 14, color: color.onAction },
});
