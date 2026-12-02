// Small pieces shared by the Mi historia sections: who-plays badges, trophy medals, KPI numbers,
// the spoiler mask and the tab switcher.
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Protagonist, TrophyTier } from '@/api/types';
import { useT } from '@/lib/lang';
import { CountUp } from '@/ui/fx';
import { Icon, type IconName } from '@/ui/Icon';
import { useLayout } from '@/ui/layout';
import { color, font, radius } from '@/ui/theme';

export const JASON = color.primary;
export const LUCIA = color.highlight;
export const WHO_COLOR: Record<Protagonist, string> = { jason: JASON, lucia: LUCIA, duo: '#FFFFFF' };
export const WHO_NAME: Record<Protagonist, string> = { jason: 'Jason', lucia: 'Lucia', duo: 'Jason & Lucia' };
export const TIER_COLOR: Record<TrophyTier, string> = { platinum: '#C9E7FF', gold: '#FFC94D', silver: '#D5D0DC', bronze: '#E09A6A' };

/** J, L or J+L in the protagonist's color. */
export function WhoBadge({ who, size = 22 }: { who: Protagonist; size?: number }) {
  const letters = who === 'duo' ? ['J', 'L'] : [who === 'jason' ? 'J' : 'L'];
  return (
    <View style={{ flexDirection: 'row' }} accessibilityLabel={WHO_NAME[who]}>
      {letters.map((l, i) => {
        const tint = l === 'J' ? JASON : LUCIA;
        return (
          <View key={l} style={[st.badge, { width: size, height: size, borderRadius: size / 2, backgroundColor: `${tint}33`, borderColor: tint, marginLeft: i ? -6 : 0 }]}>
            <Text style={[st.badgeText, { color: tint, fontSize: size * 0.48 }]}>{l}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** A round medal in the trophy's tier color; dimmed until earned. */
export function Medal({ tier, earned, size = 40 }: { tier: TrophyTier; earned: boolean; size?: number }) {
  const tint = TIER_COLOR[tier];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 2,
      borderColor: earned ? tint : 'rgba(255,255,255,0.18)', backgroundColor: earned ? `${tint}2E` : 'rgba(255,255,255,0.04)' }}>
      <Icon name={earned ? 'trophy' : 'lock'} size={size * 0.5} color={earned ? tint : color.textSubtle} />
    </View>
  );
}

export function Kpi({ value, format, label, tint = color.text }: { value: number; format: (n: number) => string; label: string; tint?: string }) {
  return (
    <View style={{ gap: 1 }}>
      <CountUp value={value} format={format} style={{ ...st.kpiValue, color: tint }} />
      <Text style={st.kpiLabel} numberOfLines={1}>{label}</Text>
    </View>
  );
}

/** What a hidden title looks like behind the spoiler shield. */
export function Masked({ width = 120 }: { width?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Icon name="lock" size={13} color={color.textSubtle} />
      <View style={{ width, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.14)' }} />
    </View>
  );
}

/** Horizontal tab switcher that bleeds past the gutter. */
export function Tabs<K extends string>({ value, options, onChange }: { value: K; options: { id: K; label: string; icon: IconName }[]; onChange: (k: K) => void }) {
  const { gutter } = useLayout();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: 8 }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[st.tab, on && st.tabOn]}>
            <Icon name={o.icon} size={16} color={on ? color.onAction : color.textMuted} />
            <Text style={[st.tabText, on && { color: color.onAction }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** On/off row for the spoiler shield. */
export function ShieldToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const t = useT();
  return (
    <Pressable onPress={() => onChange(!on)} accessibilityRole="switch" accessibilityState={{ checked: on }} style={st.shield}>
      <Icon name="shield" size={18} color={on ? color.success : color.textSubtle} />
      <View style={{ flex: 1 }}>
        <Text style={st.shieldTitle}>{t('Escudo anti-spoilers')}</Text>
        <Text style={st.shieldSub}>{on ? t('Oculta lo que todavía no juegas') : t('Muestras todo, incluso lo que no has jugado')}</Text>
      </View>
      <View style={[st.switch, on && { backgroundColor: color.success }]}>
        <View style={[st.knob, on && { transform: [{ translateX: 18 }] }]} />
      </View>
    </Pressable>
  );
}

export const shortDate = (iso: string, lang: string) =>
  new Date(iso).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', timeZone: 'America/Mexico_City' });

export const st = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  badgeText: { fontFamily: font.black },
  kpiValue: { fontFamily: font.blackItalic, fontSize: 24, letterSpacing: -0.7, fontVariant: ['tabular-nums'] },
  kpiLabel: { fontFamily: font.bold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase', color: color.textSubtle },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  tabOn: { backgroundColor: color.action, borderColor: color.action },
  tabText: { fontFamily: font.extrabold, fontSize: 13, color: color.textMuted },
  shield: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)' },
  shieldTitle: { fontFamily: font.extrabold, fontSize: 13.5, color: color.text },
  shieldSub: { fontFamily: font.medium, fontSize: 12, color: color.textSubtle },
  switch: { width: 44, height: 26, borderRadius: 13, padding: 3, backgroundColor: 'rgba(255,255,255,0.18)' },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' },
  card: { borderRadius: 20, padding: 14, gap: 10, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)' },
  overline: { fontFamily: font.bold, fontSize: 10.5, letterSpacing: 0.8, textTransform: 'uppercase', color: color.textSubtle },
  rowTitle: { fontFamily: font.extrabold, fontSize: 14.5, color: color.text },
  small: { fontFamily: font.semibold, fontSize: 12, color: color.textSubtle },
  num: { fontFamily: font.black, fontSize: 14, color: color.text, fontVariant: ['tabular-nums'] },
  note: { fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, color: color.textSubtle },
});
