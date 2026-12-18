// Building blocks shared by every screen.
import { router } from 'expo-router';
import { useId, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClock } from '@/lib/clock';
import { useLang, useT } from '@/lib/lang';
import { DuskBackground } from './Art';
import { GradientTitle } from './fx';
import { Icon } from './Icon';
import { Scene, type SceneName } from './Scene';
import { color, font, gradient, radius, space, type } from './theme';
import { useLayout } from './layout';

/** Room left under the content so the floating tab bar never covers it. */
const TAB_ROOM = 112;

/**
 * Scrolling screen with the demo bar (clock + language) on top. With `hero`, the hero runs edge to edge
 * under the demo bar and the page background is the plain night color it fades into.
 */
export function Screen({ children, title, back, hero }: { children: ReactNode; title?: string; back?: boolean; hero?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { gutter, maxWidth } = useLayout();
  const t = useT();
  const bar = <DemoBar back={back} />;
  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      {!hero && <DuskBackground />}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + TAB_ROOM }}>
        {hero ? (
          <View>
            {hero}
            <View style={{ position: 'absolute', top: insets.top + 8, left: gutter, right: gutter, alignItems: 'center' }}>
              <View style={{ width: '100%', maxWidth }}>{bar}</View>
            </View>
          </View>
        ) : null}
        <View style={{ paddingTop: hero ? space.sm : insets.top + 8, paddingHorizontal: gutter, alignItems: 'center' }}>
          <View style={{ width: '100%', maxWidth, gap: space.md }}>
            {!hero && bar}
            {title ? <View style={{ marginTop: space.sm }}><GradientTitle size={46}>{title}</GradientTitle></View> : null}
            {children}
            <Text style={[type.caption, { color: color.textSubtle, textAlign: 'center', marginTop: space.lg }]}>{t('Concepto no oficial')} · Leonida Companion</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/** Edge-to-edge illustrated header. Its children sit at the bottom, aligned with the page content. */
export function Hero({ scene, height, children }: { scene: SceneName; height: number; children: ReactNode }) {
  const { gutter, maxWidth } = useLayout();
  return (
    <View style={{ height }}>
      <Scene name={scene} height={height} radius={0} fade="hero" style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: gutter, paddingBottom: space.md, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth, gap: 6 }}>{children}</View>
      </View>
    </View>
  );
}

export function DemoBar({ back }: { back?: boolean }) {
  const t = useT();
  const { lang, setLang } = useLang();
  const { moment } = useClock();
  const narrow = useLayout().width < 430;
  return (
    <View style={s.bar}>
      {back ? (
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel={t('Volver')} style={s.iconBtn}>
          <Icon name="back" size={20} />
        </Pressable>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <View style={s.logo}><Text style={s.logoText}>L</Text></View>
          <Text style={s.brand}>LEONIDA{narrow ? '' : <Text style={{ color: color.primary }}> COMPANION</Text>}</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Pressable onPress={() => router.push('/reloj')} accessibilityRole="button" accessibilityLabel={t('Reloj de demo')} style={s.chip}>
          <Icon name="clock" size={14} color={color.textMuted} />
          <Text style={s.chipText}>{t(moment.label)}</Text>
        </Pressable>
        <Pressable onPress={() => setLang(lang === 'es' ? 'en' : 'es')} accessibilityRole="button" accessibilityLabel={lang === 'es' ? 'Switch to English' : 'Cambiar a español'} style={s.chip}>
          <Icon name="globe" size={14} color={color.textMuted} />
          <Text style={[s.chipText, { color: color.text }]}>{lang === 'es' ? 'EN' : 'ES'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function Card({ children, style, onPress, label }: { children: ReactNode; style?: ViewStyle; onPress?: () => void; label?: string }) {
  if (!onPress) return <View style={[s.card, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [s.card, style, pressed && s.pressed]}>
      {children}
    </Pressable>
  );
}

/** A pressable that shrinks a little on press, for illustrated tiles that are not plain cards. */
export function Tap({ children, style, onPress, label }: { children: ReactNode; style?: ViewStyle; onPress: () => void; label: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [style, pressed && s.pressed]}>
      {children}
    </Pressable>
  );
}

export const Overline = ({ children, style }: { children: ReactNode; style?: TextStyle }) => <Text style={[type.overline, { color: color.textMuted }, style]}>{children}</Text>;
export const Body = ({ children, style, muted, lines }: { children: ReactNode; style?: TextStyle; muted?: boolean; lines?: number }) => <Text numberOfLines={lines} style={[type.body, muted && { color: color.textSubtle }, style]}>{children}</Text>;
export const Strong = ({ children, style, lines }: { children: ReactNode; style?: TextStyle; lines?: number }) => <Text numberOfLines={lines} style={[type.bodyStrong, style]}>{children}</Text>;

/** Section title in italic display type, with an optional link on the right. */
export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: space.md }}>
      <Text style={s.sectionHead} accessibilityRole="header">{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="link" hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 3 }}>
          <Text style={{ fontFamily: font.extrabold, fontSize: 12.5, color: color.primary }}>{action}</Text>
          <Icon name="chev" size={14} color={color.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }, style]}>{children}</View>;
}

type Tone = 'default' | 'amber' | 'pink' | 'green' | 'glass';
export function Pill({ children, tone = 'default' }: { children: ReactNode; tone?: Tone }) {
  const bg = { default: 'rgba(255,255,255,0.12)', amber: color.action, pink: color.highlight, green: 'rgba(95,211,160,0.2)', glass: 'rgba(20,14,25,0.6)' }[tone];
  const fg = { default: color.textMuted, amber: color.onAction, pink: color.onHighlight, green: color.success, glass: color.text }[tone];
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ fontFamily: font.extrabold, fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase', color: fg }}>{children}</Text>
    </View>
  );
}

export function Progress({ value, tint, height = 6 }: { value: number; tint?: string; height?: number }) {
  const [a, b] = gradient.progress;
  const id = `pg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', borderRadius: height / 2, overflow: 'hidden' }}>
        {tint ? <View style={{ flex: 1, backgroundColor: tint }} /> : (
          <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 1">
            <Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} /></LinearGradient></Defs>
            <Rect width="10" height="1" fill={`url(#${id})`} />
          </Svg>
        )}
      </View>
    </View>
  );
}

export function Button({ children, onPress, ghost, style }: { children: string; onPress: () => void; ghost?: boolean; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.btn, ghost && s.btnGhost, style, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}>
      <Text style={[s.btnText, ghost && { color: color.text }]}>{children}</Text>
    </Pressable>
  );
}

/** Horizontal strip that bleeds past the page gutter, for carousels. */
export function Strip({ children, gap = 12 }: { children: ReactNode; gap?: number }) {
  const { gutter } = useLayout();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap }}>
      {children}
    </ScrollView>
  );
}

export const display = StyleSheet.create({
  hero: { fontFamily: font.blackItalic, fontSize: 50, lineHeight: 52, letterSpacing: -1.6, color: '#FFFFFF', textShadowColor: 'rgba(26,18,32,0.55)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 14 },
  title: { fontFamily: font.blackItalic, fontSize: 30, lineHeight: 33, letterSpacing: -0.8, color: '#FFFFFF' },
  card: { fontFamily: font.blackItalic, fontSize: 22, lineHeight: 25, letterSpacing: -0.4, color: '#FFFFFF' },
});

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 },
  logo: { width: 24, height: 24, borderRadius: 7, backgroundColor: color.action, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
  logoText: { fontFamily: font.blackItalic, fontSize: 15, color: color.onAction, marginTop: -1 },
  brand: { fontFamily: font.black, fontSize: 12.5, letterSpacing: 1.2, color: color.text },
  iconBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,14,25,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 30, borderRadius: radius.pill, backgroundColor: 'rgba(20,14,25,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  chipText: { fontFamily: font.bold, fontSize: 11.5, color: color.textMuted },
  card: { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: radius.lg, padding: space.md, gap: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)' },
  pressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  sectionHead: { fontFamily: font.blackItalic, fontSize: 22, letterSpacing: -0.5, color: color.text },
  btn: { backgroundColor: color.action, borderRadius: radius.pill, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center', shadowColor: color.action, shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } },
  btnGhost: { backgroundColor: 'rgba(20,14,25,0.35)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', shadowOpacity: 0 },
  btnText: { fontFamily: font.extrabold, fontSize: 14, color: color.onAction },
});
