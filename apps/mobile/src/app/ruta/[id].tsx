// One step of the route to 100%. A sweep: the map with the driving line and numbered stops, what it adds to each
// 100% requirement, and the stops in order to check off (each check is also a check on the map and in Tus
// puntos). The chapter's missions, behind the spoiler shield, with "I finished it" in the installable app. The
// characters who open up. The warnings before the chapter closes, behind a lock. Laundering and the final list.
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Chapter, Completion, MapArea, MapSource, Poi, PoiGroup, Region } from '@/api/types';
import { useLang } from '@/lib/lang';
import { currentProfile, FRESH, saveProfile } from '@/lib/profile';
import { ackStep, laterStep, useRoute } from '@/lib/tracker';
import { KIND_TINT, minutesText, regionName, st as bits, useStepText } from '@/route/bits';
import { WHO_NAME } from '@/story/bits';
import { Icon } from '@/ui/Icon';
import { Body, Button, Progress, Screen } from '@/ui/kit';
import { boxOf } from '@/ui/map/poi';
import { PoiMap } from '@/ui/map/PoiMap';
import { color, font } from '@/ui/theme';

const fmt = (n: number) => n.toLocaleString('en-US');

export default function StepScreen() {
  const { t, lang } = useLang();
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRoute();
  const { title } = useStepText(r);
  const s = r.byId.get(id);
  const groups = useMemo(() => api.get<PoiGroup[]>('/map/poi/groups'), []);
  const cats = useMemo(() => new Map(groups.flatMap((g) => g.categories.map((c) => [c.id, { cat: c, group: g }] as const))), [groups]);
  const regions = useMemo(() => api.get<Region[]>('/map/regions'), []);
  const areas = useMemo(() => api.get<MapArea[]>('/map/areas'), []);
  const source = useMemo(() => api.get<MapSource>('/map/source'), []);
  const completion = api.get<Completion>('/me/completion');
  const chapters = api.get<Chapter[]>('/story/chapters');
  const [sel, setSel] = useState<string | undefined>();
  const [reveal, setReveal] = useState(false);
  const [showAll, setShowAll] = useState(false);

  if (!s) return <Screen back title={t('Tu ruta al 100%')}><Body muted>{t('Ese paso ya no existe.')}</Body></Screen>;
  const stage = r.route.stages[s.stage];
  const next = r.nextAfter(s.id);
  const nextBtn = next && <Button ghost onPress={() => router.replace(`/ruta/${next.id}`)}>{t('Siguiente paso')}</Button>;
  const head = <Text style={bits.overline}>{t('Etapa {a}', { a: stage.n })} · {t(stage.title)}</Text>;

  // Requirement progress: the save's count plus what was checked by hand on this phone.
  const reqDone = (req: string) => {
    const item = completion.items.find((c) => c.id === req);
    if (!item) return null;
    let d = item.done;
    for (const p of r.points.values()) if (r.route.reqOf[p.cat] === req) { const now = r.marks.isFound(p); if (now !== p.found) d += now ? 1 : -1; }
    return { item, done: Math.max(0, d) };
  };

  if (s.type === 'sweep') {
    const stops = s.stops!.map((x) => r.points.get(x)!).filter(Boolean);
    const left = stops.filter((p) => !r.marks.isFound(p));
    const reqs = [...new Set(stops.map((p) => r.route.reqOf[p.cat]).filter(Boolean))].map((q) => ({ q, ...reqDone(q)! })).filter((x) => x.item);
    const selP = sel ? stops.find((p) => p.id === sel) : undefined;
    const label = (p: Poi) => p.name ?? `${t(cats.get(p.cat)!.cat.one)} ${p.n}`;
    return (
      <Screen back>
        {head}
        <Text style={st.h1}>{title(s)}</Text>
        <Text style={bits.sub}>{t(r.route.kinds[s.kind!])} · {regionName(s.region)} · {stops.length} {t('paradas')} · ~{minutesText(s.minutes!)} · {left.length ? t('faltan {a}', { a: left.length }) : t('completo')}</Text>
        <View style={st.map}>
          <PoiMap regions={regions} areas={areas} points={stops} source={source} initial={boxOf(stops, 12) ?? undefined} route={stops}
            styleOf={(p) => { const k = cats.get(p.cat)!; return { color: k.group.color, icon: k.cat.icon }; }}
            stateOf={(p) => ({ found: r.marks.isFound(p), fav: r.marks.isFav(p.id) })} labelOf={label}
            selected={sel} onSelect={(p) => setSel(p?.id)} />
        </View>
        {reqs.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {reqs.map(({ q, item, done }) => {
              const ok = done >= item.required;
              return <View key={q} style={[bits.tag, ok && { backgroundColor: 'rgba(95,211,160,0.16)' }]}><Text style={[bits.tagText, ok && { color: color.success }]}>{t(item.name)} {fmt(done)}/{fmt(item.required)}{ok ? ' ✓' : ''}</Text></View>;
            })}
          </View>
        )}
        {selP && (() => {
          const k = cats.get(selP.cat)!, q = r.route.reqOf[selP.cat], rd = q ? reqDone(q) : null, f = r.marks.isFound(selP);
          return (
            <View style={bits.card}>
              <Text style={[bits.overline, { color: k.group.color }]}>{t(k.cat.name)}</Text>
              <Text style={[bits.title, { fontSize: 17 }]}>{label(selP)}</Text>
              <Text style={bits.sub}>{t('Cerca de {a}', { a: selP.area })} · {regionName(selP.region)}</Text>
              <Body muted>{t(k.cat.desc)}</Body>
              {rd && <Text style={bits.sub}>{t('Cuenta para: {a}', { a: t(rd.item.name) })} · {fmt(rd.done)} / {fmt(rd.item.required)}</Text>}
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Button onPress={() => r.marks.toggleFound(selP)} ghost={f}>{f ? t('Desmarcar') : t('Lo encontré')}</Button>
                {selP.exact && <Button ghost onPress={() => Linking.openURL(`${lang === 'en' ? source.link : source.linkEs}${encodeURIComponent(selP.id)}`)}>{t('Ver en gta6map.io')}</Button>}
              </View>
            </View>
          );
        })()}
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {left.length > 0 && <Button onPress={() => r.marks.setFound(stops, true)}>{t('Marcar todo el tramo')}</Button>}
          {left.length > 0 && <Button ghost onPress={() => laterStep(s.id, !r.tracker.later[s.id])}>{r.tracker.later[s.id] ? t('Ya no es para después') : t('Dejar para después')}</Button>}
          {nextBtn}
        </View>
        <View style={bits.card}>
          {stops.map((p, i) => {
            const f = r.marks.isFound(p), k = cats.get(p.cat)!;
            return (
              <View key={p.id} style={st.stop}>
                <View style={[st.num, { backgroundColor: f ? color.success : k.group.color }]}><Text style={st.numText}>{i + 1}</Text></View>
                <Pressable style={{ flex: 1, gap: 2 }} onPress={() => setSel(p.id)} accessibilityRole="button" accessibilityLabel={label(p)}>
                  <Text style={[bits.title, f && { color: color.textSubtle, textDecorationLine: 'line-through' }]} numberOfLines={1}>{label(p)}</Text>
                  <Text style={bits.sub} numberOfLines={1}>{t(k.cat.one)} · {p.area}</Text>
                </Pressable>
                <Pressable onPress={() => r.marks.toggleFound(p)} accessibilityRole="checkbox" accessibilityState={{ checked: f }} accessibilityLabel={t('Marcar como encontrado')}
                  style={[st.check, f && { backgroundColor: color.success, borderColor: color.success }]}>
                  {f && <Icon name="check" size={16} color="#0d2419" />}
                </Pressable>
              </View>
            );
          })}
        </View>
        <Text style={[bits.sub, { textAlign: 'center' }]}>{t('Lo que marcas aquí también queda marcado en el mapa y en Tus puntos.')}</Text>
      </Screen>
    );
  }

  if (s.type === 'story') {
    const ms = s.missions!.map((x) => r.mission.get(x)!);
    const firstOpen = ms.findIndex((m) => m.status !== 'done');
    const c = chapters.find((x) => x.n === s.chapter)!;
    const p = currentProfile();
    const finish = () => { if (p) saveProfile({ ...p, done: Math.min(90, p.done + 1) }); };
    const undo = () => { if (p) saveProfile({ ...p, done: Math.max(0, p.done - 1) }); };
    return (
      <Screen back>
        {head}
        <Text style={st.h1}>{t('Capítulo {a}', { a: c.n })}: {c.title}</Text>
        <Body muted>{t(c.summary)}</Body>
        {firstOpen >= 0 && (
          <View style={[bits.card, { borderColor: 'rgba(255,173,54,0.55)' }]}>
            <Text style={bits.overline}>{t('Tu siguiente misión')}</Text>
            <Text style={[bits.title, { fontSize: 18 }]}>{ms[firstOpen].title}</Text>
            <Text style={bits.sub}>{WHO_NAME[ms[firstOpen].who]}{ms[firstOpen].start ? ` · ${t(ms[firstOpen].start!)}` : ''}</Text>
            {ms[firstOpen].tip ? <Body muted>{t(ms[firstOpen].tip!)}</Body> : null}
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {FRESH && p && <Button onPress={finish}>{t('Ya la terminé')}</Button>}
              <Button ghost onPress={() => router.push(`/mision/${ms[firstOpen].id}`)}>{t('Ver la ficha')}</Button>
            </View>
          </View>
        )}
        <View style={bits.card}>
          {ms.map((m, i) => {
            const hid = firstOpen >= 0 && i > firstOpen && !reveal;
            const d = m.status === 'done';
            return (
              <Pressable key={m.id} onPress={hid ? undefined : () => router.push(`/mision/${m.id}`)} style={st.stop} accessibilityRole="button">
                <View style={[st.num, { backgroundColor: d ? color.success : i === firstOpen ? color.primary : 'rgba(255,255,255,0.12)' }]}>
                  {d ? <Icon name="check" size={14} color="#0d2419" /> : <Text style={[st.numText, !(i === firstOpen) && { color: color.textSubtle }]}>{i + 1}</Text>}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[bits.title, hid && { color: color.textSubtle }]} numberOfLines={1}>{hid ? t('Misión oculta') : m.title}</Text>
                  <Text style={bits.sub} numberOfLines={1}>{hid ? t('Escudo anti-spoilers') : `${WHO_NAME[m.who]}${m.start ? ` · ${t(m.start)}` : ''}`}</Text>
                </View>
              </Pressable>
            );
          })}
          {firstOpen >= 0 && !reveal && <Button ghost onPress={() => setReveal(true)}>{t('Mostrar los nombres')}</Button>}
        </View>
        {FRESH && p && p.done > 0 && <Pressable onPress={undo} accessibilityRole="button"><Text style={[bits.sub, { textAlign: 'center', textDecorationLine: 'underline' }]}>{t('Me equivoqué: desmarcar la última misión')}</Text></Pressable>}
        <View style={{ flexDirection: 'row', gap: 8 }}>{nextBtn}</View>
      </Screen>
    );
  }

  if (s.type === 'side') {
    return (
      <Screen back>
        {head}
        <Text style={st.h1}>{t('Personajes que se abren')}</Text>
        <Body muted>{t('Líneas de misiones de desconocidos que puedes empezar en esta etapa. Cuentan para el 100% y varias tienen trofeo.')}</Body>
        <View style={bits.card}>
          {s.lines!.map((x) => {
            const l = r.line.get(x)!, d = l.status === 'done';
            return (
              <View key={x} style={st.stop}>
                <View style={[st.num, { backgroundColor: d ? color.success : color.highlight }]}>{d ? <Icon name="check" size={14} color="#0d2419" /> : <Text style={st.numText}>{(l.missions ?? 1) - (l.done ?? 0)}</Text>}</View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={bits.title}>{l.contact}</Text>
                  <Text style={bits.sub}>{t(l.about)}{l.only ? ` · ${t('solo {a}', { a: WHO_NAME[l.only] })}` : ''}{l.missions ? ` · ${t('{a} misiones', { a: l.missions })}` : ''}</Text>
                </View>
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>{nextBtn}</View>
      </Screen>
    );
  }

  if (s.type === 'before') {
    const c = chapters.find((x) => x.n === s.chapter)!;
    const ack = !!r.tracker.ack[s.id];
    return (
      <Screen back>
        {head}
        <Text style={st.h1}>{title(s)}</Text>
        {ack || showAll ? (
          <View style={bits.card}>
            {c.before.map((b, i) => <View key={i} style={{ flexDirection: 'row', gap: 8 }}><Icon name="warn" size={16} color={color.primary} /><Body style={{ flex: 1 }}>{t(b)}</Body></View>)}
            {ack ? <Button ghost onPress={() => ackStep(s.id, false)}>{t('Marcar como no leído')}</Button> : <Button onPress={() => ackStep(s.id)}>{t('Listo, lo tengo')}</Button>}
          </View>
        ) : (
          <View style={bits.card}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Icon name="lock" size={26} color={color.primary} />
              <View style={{ flex: 1 }}>
                <Text style={bits.title}>{t('Lo que se pierde al cerrar el capítulo')}</Text>
                <Text style={bits.sub}>{t('{a} avisos. Pueden adelantar algo de la trama.', { a: c.before.length })}</Text>
              </View>
            </View>
            <Button onPress={() => setShowAll(true)}>{t('Mostrar avisos')}</Button>
          </View>
        )}
        <Text style={st.h2}>{t('Lo que abre este capítulo')}</Text>
        <View style={[bits.card, { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }]}>
          {c.unlocks.map((u, i) => <View key={i} style={[bits.tag, { backgroundColor: 'rgba(255,255,255,0.1)' }]}><Text style={[bits.tagText, { color: color.textMuted }]}>{t(u)}</Text></View>)}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>{nextBtn}</View>
      </Screen>
    );
  }

  if (s.type === 'launder') {
    const ids = ['launder-drugs', 'launder-jewels', 'launder-bills', 'launder-cars'];
    return (
      <Screen back>
        {head}
        <Text style={st.h1}>{title(s)}</Text>
        <Body muted>{t('Se lava con los peristas que se van abriendo en la historia: Donnie, Dunk, Tyrone y Yasmani.')}</Body>
        <View style={bits.card}>
          {ids.map((x) => { const c = completion.items.find((i) => i.id === x)!; return (
            <View key={x} style={{ gap: 4, paddingVertical: 6 }}>
              <Text style={bits.title}>{t(c.name)}</Text>
              <Text style={bits.sub}>${fmt(c.done)} {t('de')} ${fmt(c.required)}</Text>
              <Progress value={c.done / c.required} />
            </View>
          ); })}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>{nextBtn}</View>
      </Screen>
    );
  }

  return (
    <Screen back>
      {head}
      <Text style={st.h1}>{title(s)}</Text>
      <Body muted>{t('La lista oficial del 100% aparece en el juego al terminar la historia. Aquí tienes los 35 requisitos con lo que pide cada uno.')}</Body>
      <Button onPress={() => router.push('/historia?tab=completion')}>{t('Abrir la lista del 100%')}</Button>
    </Screen>
  );
}

const st = StyleSheet.create({
  h1: { fontFamily: font.blackItalic, fontSize: 28, lineHeight: 31, letterSpacing: -0.6, color: color.text },
  h2: { fontFamily: font.blackItalic, fontSize: 20, color: color.text, marginTop: 6 },
  map: { height: 320, borderRadius: 20, overflow: 'hidden', backgroundColor: '#2F90B0' },
  stop: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingVertical: 4 },
  num: { width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: font.black, fontSize: 12, color: '#1A1220' },
  check: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: '#77466C', alignItems: 'center', justifyContent: 'center' },
});
