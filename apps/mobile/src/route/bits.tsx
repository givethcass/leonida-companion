// Pieces shared by Home's tracker card and the route screens: a step's title and line, and its row.
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { RouteStep } from '@/api/types';
import { useT } from '@/lib/lang';
import type { useRoute } from '@/lib/tracker';
import { Icon, type IconName } from '@/ui/Icon';
import { Progress } from '@/ui/kit';
import { color, font } from '@/ui/theme';

type R = ReturnType<typeof useRoute>;
const REGION_NAME: Record<string, string> = { 'mount-kalaga': 'Mount Kalaga', ambrosia: 'Ambrosia', 'port-gellhorn': 'Port Gellhorn', grassrivers: 'Grassrivers', 'vice-city': 'Vice City', 'leonida-keys': 'Leonida Keys' };
export const regionName = (id?: string) => (id ? REGION_NAME[id] ?? id : '');
export const minutesText = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
export const KIND_TINT: Record<string, string> = { collect: '#C59BFF', stunts: '#FF9A5C', activities: '#5FD6C4', crime: '#FF6B6B', discover: '#6CC4FF' };

export function useStepText(r: R) {
  const t = useT();
  const title = (s: RouteStep) => {
    if (s.type === 'sweep') return `${s.area}${s.parts ? ` · ${s.part}/${s.parts}` : ''}`;
    if (s.type === 'story') return t('Historia · capítulo {a}', { a: s.chapter! });
    if (s.type === 'side') return t('Personajes que se abren');
    if (s.type === 'before') return t('Antes de cerrar el capítulo {a}', { a: s.chapter! });
    if (s.type === 'launder') return t('Lavar el dinero que pide el 100%');
    return t('Revisar la lista del 100%');
  };
  const sub = (s: RouteStep) => {
    const [a, b] = r.count(s);
    if (s.type === 'sweep') return `${t(r.route.kinds[s.kind!])} · ${regionName(s.region)} · ${a}/${b} · ~${minutesText(s.minutes!)}`;
    if (s.type === 'story') return t('{a} de {b} misiones', { a, b });
    if (s.type === 'side') return t('{a} de {b} líneas', { a, b });
    if (s.type === 'before') return r.tracker.ack[s.id] ? t('Leído') : t('Con candado');
    if (s.type === 'launder') return t('Con tus peristas, a tu ritmo');
    return t('Al terminar la historia');
  };
  return { title, sub };
}

const ICON: Record<RouteStep['type'], IconName> = { story: 'story', side: 'person', sweep: 'pin', before: 'lock', launder: 'percent', final: 'check' };

export function StepRow({ r, s }: { r: R; s: RouteStep }) {
  const t = useT();
  const { title, sub } = useStepText(r);
  const [a, b] = r.count(s);
  const done = a >= b;
  const tint = done ? color.success : s.type === 'sweep' ? KIND_TINT[s.kind!] : s.type === 'before' ? color.primary : color.highlight;
  const later = !done && r.tracker.later[s.id];
  return (
    <Pressable onPress={() => router.push(`/ruta/${s.id}`)} accessibilityRole="button" accessibilityLabel={title(s)}
      style={({ pressed }) => [st.row, pressed && { opacity: 0.8 }]}>
      <View style={[st.dot, { backgroundColor: tint }]}>
        {done ? <Icon name="check" size={16} color="#0d2419" /> : s.type === 'sweep' || s.type === 'story' || s.type === 'side' ? <Text style={st.dotText}>{b - a}</Text> : <Icon name={ICON[s.type]} size={15} color="#1A1220" />}
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={st.title} numberOfLines={1}>{title(s)}</Text>
        <Text style={st.sub} numberOfLines={1}>{later ? `${t('Para después')} · ` : ''}{sub(s)}</Text>
        {(s.type === 'sweep' || s.type === 'story') && b > 1 && <Progress value={a / b} tint={done ? color.success : undefined} height={4} />}
      </View>
      <Icon name="chev" size={15} color={color.textSubtle} />
    </Pressable>
  );
}

export const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 56 },
  dot: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  dotText: { fontFamily: font.black, fontSize: 12.5, color: '#1A1220' },
  title: { fontFamily: font.bold, fontSize: 15, color: color.text },
  sub: { fontFamily: font.medium, fontSize: 12.5, color: color.textSubtle },
  overline: { fontFamily: font.extrabold, fontSize: 11.5, letterSpacing: 0.4, color: color.primary },
  card: { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 20, padding: 14, gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)' },
  big: { fontFamily: font.blackItalic, fontSize: 24, lineHeight: 27, letterSpacing: -0.5, color: color.text },
  tag: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, backgroundColor: 'rgba(255,173,54,0.16)' },
  tagText: { fontFamily: font.bold, fontSize: 12, color: color.primary },
});
