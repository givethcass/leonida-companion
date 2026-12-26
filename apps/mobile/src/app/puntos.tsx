// Tus puntos: the map part of the first-run setup, also reachable later from Home. Every kind of place with how
// many of them the player has marked; a kind opens the map on just those points to tap the ones they found, and
// "I have them all" marks a whole kind at once. Collectibles and cards come first: they are what people track.
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Poi, PoiGroup } from '@/api/types';
import { useT } from '@/lib/lang';
import { useMarks } from '@/lib/marks';
import { currentProfile, saveProfile } from '@/lib/profile';
import { Icon } from '@/ui/Icon';
import { Body, Button, Progress, Screen } from '@/ui/kit';
import { PoiIcon } from '@/ui/map/PoiIcon';
import { color, font } from '@/ui/theme';

const ORDER = ['collectibles', 'cards', 'crime', 'activities', 'stunts', 'vehicles', 'weapons', 'style', 'important', 'food', 'places', 'missions'];
const OPEN = new Set(['collectibles', 'cards']);
const fmt = (n: number) => n.toLocaleString('en-US');

export default function Points() {
  const t = useT();
  const { first } = useLocalSearchParams<{ first?: string }>();
  const groups = useMemo(() => api.get<PoiGroup[]>('/map/poi/groups')
    .map((g) => ({ ...g, categories: g.categories.filter((c) => c.id !== 'story') }))
    .filter((g) => g.categories.length)
    .sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)), []);
  const points = useMemo(() => api.get<Poi[]>('/map/poi'), []);
  const marks = useMarks();
  const [open, setOpen] = useState(OPEN);
  const [sure, setSure] = useState<string | null>(null);

  const byCat = useMemo(() => {
    const m = new Map<string, Poi[]>();
    for (const p of points) { if (!m.has(p.cat)) m.set(p.cat, []); m.get(p.cat)!.push(p); }
    return m;
  }, [points]);
  const foundIn = (id: string) => (byCat.get(id) ?? []).filter((p) => marks.isFound(p)).length;
  const all = groups.flatMap((g) => g.categories);
  const total = all.reduce((s, c) => s + c.total, 0);
  const found = all.reduce((s, c) => s + foundIn(c.id), 0);

  const done = () => {
    const p = currentProfile();
    if (p) saveProfile({ ...p, mapSetup: 'done' });
    router.navigate('/');
  };

  return (
    <Screen back={!first} title={t('Tus puntos')}>
      <Body muted>{t('Toca una categoría para abrir el mapa solo con esos lugares y marca los que ya encontraste. Si ya los tienes todos, márcalos de un toque.')}</Body>
      <View style={st.total}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Text style={st.overline}>{t('Marcados')}</Text>
          <Text style={st.big}>{fmt(found)}<Text style={st.of}> / {fmt(total)}</Text></Text>
        </View>
        <Progress value={total ? found / total : 0} />
      </View>

      {groups.map((g) => {
        const expanded = open.has(g.id);
        const gFound = g.categories.reduce((s, c) => s + foundIn(c.id), 0);
        const gTotal = g.categories.reduce((s, c) => s + c.total, 0);
        return (
          <View key={g.id} style={{ gap: 6 }}>
            <Pressable onPress={() => setOpen((s) => { const n = new Set(s); if (n.has(g.id)) n.delete(g.id); else n.add(g.id); return n; })}
              accessibilityRole="button" accessibilityState={{ expanded }} style={st.groupHead}>
              <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}><Icon name="chev" size={15} color={color.textSubtle} /></View>
              <View style={[st.dot, { backgroundColor: g.color }]} />
              <Text style={st.groupName} numberOfLines={1}>{t(g.name)}</Text>
              <Text style={st.count}>{fmt(gFound)}/{fmt(gTotal)}</Text>
            </Pressable>
            {expanded && g.categories.map((c) => {
              const f = foundIn(c.id);
              const full = f === c.total;
              const ask = sure === c.id;
              return (
                <View key={c.id} style={st.cat}>
                  <Pressable onPress={() => router.push(`/mapa?setup=${c.id}${first ? '&first=1' : ''}`)} accessibilityRole="button" accessibilityLabel={t('Marcar {a} en el mapa', { a: t(c.name) })}
                    style={({ pressed }) => [{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }, pressed && { opacity: 0.8 }]}>
                    <PoiIcon icon={c.icon} tint={g.color} size={32} found={full} />
                    <View style={{ flex: 1 }}>
                      <Text style={st.catName} numberOfLines={1}>{t(c.name)}</Text>
                      <Text style={[st.catSub, full && { color: color.success }]}>{fmt(f)}/{fmt(c.total)}</Text>
                    </View>
                  </Pressable>
                  <Pressable onPress={() => {
                    if (full) { marks.setFound(byCat.get(c.id) ?? [], false); return; }
                    if (!ask) { setSure(c.id); return; }
                    marks.setFound(byCat.get(c.id) ?? [], true); setSure(null);
                  }} accessibilityRole="button" style={[st.all, ask && { backgroundColor: color.action }, full && { backgroundColor: 'rgba(95,211,160,0.18)' }]}>
                    <Text style={[st.allText, ask && { color: color.onAction }, full && { color: color.success }]}>{full ? t('Quitar todos') : ask ? t('¿Seguro? Toca otra vez') : t('Los tengo todos')}</Text>
                  </Pressable>
                  <Icon name="chev" size={14} color={color.textSubtle} />
                </View>
              );
            })}
          </View>
        );
      })}

      <Button onPress={done} style={{ marginTop: 10 }}>{first ? t('Listo, entrar a Leonida') : t('Listo')}</Button>
      <Text style={st.hint}>{t('Puedes volver aquí cuando quieras desde Inicio, o marcar puntos sueltos tocándolos en el mapa.')}</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  total: { gap: 8, padding: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  overline: { fontFamily: font.extrabold, fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: color.textSubtle, paddingBottom: 6 },
  big: { fontFamily: font.blackItalic, fontSize: 28, letterSpacing: -0.8, color: color.text, fontVariant: ['tabular-nums'] },
  of: { fontFamily: font.bold, fontSize: 14, letterSpacing: 0, color: color.textSubtle },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  groupName: { flex: 1, fontFamily: font.extrabold, fontSize: 12.5, letterSpacing: 1.4, textTransform: 'uppercase', color: color.textMuted },
  count: { fontFamily: font.bold, fontSize: 12, color: color.textSubtle, fontVariant: ['tabular-nums'] },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  catName: { fontFamily: font.bold, fontSize: 14, color: color.text },
  catSub: { fontFamily: font.bold, fontSize: 11.5, color: color.textSubtle, fontVariant: ['tabular-nums'] },
  all: { paddingHorizontal: 10, height: 30, borderRadius: 15, justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  allText: { fontFamily: font.extrabold, fontSize: 11, color: color.textMuted },
  hint: { fontFamily: font.semibold, fontSize: 12, lineHeight: 16, color: color.textSubtle, textAlign: 'center' },
});
