// Mapa: the game's map edge to edge (gtadb.org's reconstruction) with the game's own places, 111 kinds from
// gta6map.io (used with permission), and the player's progress on each. Search and quick filters sit on top; a panel slides up from the bottom on a
// phone (on a tablet it stays open at the side) with the progress, every group and category to show, hide or
// show alone, the spoiler shield and the regions. Tapping a pin opens its card: mark it found, save it, copy
// where it is, show only its kind, or open its page on gta6map.io.
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Animated, Linking, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { api } from '@/api/client';
import type { MapArea, MapSource, Poi, PoiCategory, PoiGroup, Region, RegionId } from '@/api/types';
import { useLang, useT } from '@/lib/lang';
import { useMarks } from '@/lib/marks';
import { ShieldToggle } from '@/story/bits';
import { Icon } from '@/ui/Icon';
import { DemoBar, Progress } from '@/ui/kit';
import { useLayout } from '@/ui/layout';
import * as GEO from '@/ui/map/geo';
import { boxOf, fold, GROUP_GLYPH } from '@/ui/map/poi';
import { PoiIcon } from '@/ui/map/PoiIcon';
import { PoiMap, type PoiMapHandle } from '@/ui/map/PoiMap';
import { color, font, radius, REGION_COLOR } from '@/ui/theme';

// What shows the first time: the story, the robberies and everything there is to collect.
const FIRST = new Set(['important', 'missions', 'crime', 'collectibles', 'cards']);
const TAB_ROOM = 96;
const fmt = (n: number) => n.toLocaleString('en-US');

type Hit = { key: string; label: string; sub: string; icon?: string; tint?: string; run: () => void };

export default function MapScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { wide, gutter } = useLayout();
  // ?setup=<category>: marking what you found (from Tus puntos). Only that kind shows, and a tap marks a point.
  const { p: linked, setup, first } = useLocalSearchParams<{ p?: string; setup?: string; first?: string }>();
  // Read once: the points do not change with the demo clock, and a new array each render would re-run every effect.
  const regions = useMemo(() => api.get<Region[]>('/map/regions'), []);
  const groups = useMemo(() => api.get<PoiGroup[]>('/map/poi/groups'), []);
  const points = useMemo(() => api.get<Poi[]>('/map/poi'), []);
  const areas = useMemo(() => api.get<MapArea[]>('/map/areas'), []);
  const source = useMemo(() => api.get<MapSource>('/map/source'), []);
  const marks = useMarks();
  const map = useRef<PoiMapHandle>(null);

  const cats = useMemo(() => new Map(groups.flatMap((g) => g.categories.map((c) => [c.id, { cat: c, group: g }] as const))), [groups]);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(groups.filter((g) => !FIRST.has(g.id)).flatMap((g) => g.categories.map((c) => c.id))));
  const [missing, setMissing] = useState(false);
  const [favOnly, setFavOnly] = useState(false);
  const [shield, setShield] = useState(true);
  const [selected, setSelected] = useState<string | undefined>(linked);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(['important', 'missions', 'crime']));
  const scroller = useRef<ScrollViewInstance>(null);
  const groupY = useRef<Record<string, number>>({});
  const [topH, setTopH] = useState(150);
  const [headH, setHeadH] = useState(120);
  const [boxH, setBoxH] = useState(0);
  const [copied, setCopied] = useState(false);

  const labelOf = useCallback((p: Poi) => {
    if (p.spoiler && shield) return t('Misión oculta');
    // The game's own names stay as they are; story titles are the app's and translate.
    return p.name ? (p.exact ? p.name : t(p.name)) : `${t(cats.get(p.cat)!.cat.one)} ${p.n}`;
  }, [cats, shield, t]);
  const styleOf = useCallback((p: Poi) => { const k = cats.get(p.cat)!; return { color: k.group.color, icon: k.cat.icon }; }, [cats]);
  const stateOf = useCallback((p: Poi) => ({ found: marks.isFound(p), fav: marks.isFav(p.id) }), [marks]);

  const visible = useMemo(() => points.filter((p) => !hidden.has(p.cat) && (!shield || !p.spoiler) && (!missing || !marks.isFound(p)) && (!favOnly || marks.isFav(p.id))),
    [points, hidden, shield, missing, favOnly, marks]);
  const foundBy = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of points) if (marks.isFound(p)) m.set(p.cat, (m.get(p.cat) ?? 0) + 1);
    return m;
  }, [points, marks]);
  const totalFound = [...foundBy.values()].reduce((s, n) => s + n, 0);
  const sel = selected ? points.find((p) => p.id === selected) : undefined;

  // A shared link (?p=) opens on its point.
  useEffect(() => {
    if (!linked) return;
    const p = points.find((x) => x.id === linked);
    if (p) { setHidden((h) => { if (!h.has(p.cat)) return h; const n = new Set(h); n.delete(p.cat); return n; }); setSelected(p.id); setTimeout(() => map.current?.focus(p), 300); }
  }, [linked, points]);

  const setupCat = setup ? cats.get(setup) : undefined;
  const setupPoints = useMemo(() => (setup ? points.filter((p) => p.cat === setup) : []), [points, setup]);
  useEffect(() => {
    if (!setup || !cats.has(setup)) return;
    setHidden(new Set([...cats.keys()].filter((id) => id !== setup)));
    setMissing(false); setFavOnly(false); setOpen(false); setSelected(undefined);
    setTimeout(() => map.current?.fit(boxOf(points.filter((p) => p.cat === setup), 40)), 300);
  }, [setup, cats, points]);
  const select = (p: Poi | null) => {
    if (p && setup && p.cat === setup) { marks.toggleFound(p); return; }
    setSelected(p?.id); if (p) setOpen(false);
  };
  const only = (ids: string[]) => {
    setHidden(new Set([...cats.keys()].filter((id) => !ids.includes(id))));
    setMissing(false); setFavOnly(false);
    map.current?.fit(boxOf(points.filter((p) => ids.includes(p.cat) && (!shield || !p.spoiler)), 40));
  };
  const toggleCat = (id: string) => setHidden((h) => { const n = new Set(h); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleGroup = (g: PoiGroup) => setHidden((h) => {
    const n = new Set(h); const on = g.categories.some((c) => !h.has(c.id));
    for (const c of g.categories) if (on) n.add(c.id); else n.delete(c.id);
    return n;
  });
  const toggleOpen = (id: string) => setOpenGroups((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  // The rail: open a group and scroll the panel to it.
  const jump = (g: PoiGroup) => {
    setOpenGroups((s) => new Set(s).add(g.id));
    setOpen(true); setSelected(undefined);
    setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, (groupY.current[g.id] ?? 0) - 6), animated: true }), 80);
  };
  const copy = async (p: Poi) => {
    const k = cats.get(p.cat)!;
    const text = `${labelOf(p)} · ${t(k.cat.name)} · ${p.area}, ${regions.find((r) => r.id === p.region)?.name} (Leonida Companion)`;
    try { await (globalThis as { navigator?: { clipboard?: { writeText: (s: string) => Promise<void> } } }).navigator?.clipboard?.writeText(text); } catch {}
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };

  // Search: kinds of place, named spots, regions and named points (missions, homes).
  const hits = useMemo<Hit[]>(() => {
    const q = fold(query.trim());
    if (q.length < 2) return [];
    const out: Hit[] = [];
    for (const r of regions) if (fold(r.name).includes(q)) out.push({ key: r.id, label: r.name, sub: t('Región'), run: () => map.current?.fit(GEO.REGION_BOX[r.id] as [number, number, number, number]) });
    for (const a of areas) if (fold(a.name).includes(q)) out.push({ key: a.name, label: a.name, sub: regions.find((r) => r.id === a.region)?.name ?? '', run: () => map.current?.fit([a.x - 60, a.y - 60, a.x + 60, a.y + 60]) });
    for (const { cat, group } of cats.values()) {
      if (fold(t(cat.name)).includes(q) || fold(t(cat.one)).includes(q)) out.push({ key: cat.id, label: t(cat.name), sub: `${t(group.name)} · ${fmt(cat.total)}`, icon: cat.icon, tint: group.color, run: () => only([cat.id]) });
    }
    for (const p of points) if (p.name && !(p.spoiler && shield) && fold(labelOf(p)).includes(q)) {
      const k = cats.get(p.cat)!;
      out.push({ key: p.id, label: labelOf(p), sub: `${t(k.cat.one)} · ${p.area}`, icon: k.cat.icon, tint: k.group.color, run: () => { setHidden((h) => { if (!h.has(p.cat)) return h; const n = new Set(h); n.delete(p.cat); return n; }); setSelected(p.id); map.current?.focus(p); } });
    }
    return out.slice(0, 8);
  }, [query, cats, regions, areas, points, shield, t, labelOf]);

  // The panel: on a phone it peeks above the tab bar and slides up; on a tablet it stays open at the side.
  // Its height follows the screen it sits in (in the web demo that is the phone frame, not the window).
  const H = Math.max(420, Math.round((boxH || 900) * 0.8));
  const peek = headH + TAB_ROOM + insets.bottom;
  const y = useRef(new Animated.Value(0)).current;
  const closedY = H - peek;
  useEffect(() => { Animated.spring(y, { toValue: open ? 0 : closedY, useNativeDriver: Platform.OS !== 'web', bounciness: 3, speed: 16 }).start(); }, [open, closedY, y]);
  const drag = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => y.setValue(Math.min(closedY, Math.max(0, (open ? 0 : closedY) + g.dy))),
    onPanResponderRelease: (_, g) => { const next = g.vy < -0.3 || (g.dy < -60) ? true : g.vy > 0.3 || g.dy > 60 ? false : open; setOpen(next); if (next === open) Animated.spring(y, { toValue: open ? 0 : closedY, useNativeDriver: Platform.OS !== 'web' }).start(); },
  }), [open, closedY, y]);

  const head = sel ? (
    <PlaceCard p={sel} label={labelOf(sel)} k={cats.get(sel.cat)!} region={regions.find((r) => r.id === sel.region)!} found={marks.isFound(sel)} fav={marks.isFav(sel.id)}
      hiddenMission={!!sel.spoiler && shield} copied={copied} source={source}
      onFound={() => marks.toggleFound(sel)} onFav={() => marks.toggleFav(sel.id)} onCopy={() => copy(sel)} onOnly={() => only([sel.cat])} onClose={() => setSelected(undefined)} />
  ) : (
    <Summary found={totalFound} total={points.length} favs={marks.favCount} favOnly={favOnly} open={open} wide={wide}
      onFavOnly={() => setFavOnly((v) => !v)} onOpen={() => setOpen((v) => !v)} />
  );

  const rail = <Rail groups={groups} hidden={hidden} vertical={wide} onJump={jump} />;
  const body = (
    <View style={{ gap: 14 }}>
      {!wide && rail}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={t('Mostrar todo')} onPress={() => { setHidden(new Set()); map.current?.fit(null); }} />
        <Chip label={t('Ocultar todo')} onPress={() => setHidden(new Set(cats.keys()))} />
      </View>
      <ShieldToggle on={shield} onChange={setShield} />
      <Text style={st.hint}>{t('Toca una categoría para mostrarla u ocultarla; mantenla presionada para ver solo esa.')}</Text>
      {groups.map((g) => {
        const on = g.categories.filter((c) => !hidden.has(c.id)).length;
        const total = g.categories.reduce((s, c) => s + c.total, 0);
        const found = g.categories.reduce((s, c) => s + (foundBy.get(c.id) ?? 0), 0);
        const expanded = openGroups.has(g.id);
        return (
          <View key={g.id} style={{ gap: 6 }} onLayout={(e) => { groupY.current[g.id] = e.nativeEvent.layout.y; }}>
            <View style={st.groupHead}>
              <Pressable style={st.groupToggle} onPress={() => toggleOpen(g.id)} accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={t(g.name)}>
                <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}><Icon name="chev" size={15} color={color.textSubtle} /></View>
                <Text style={st.groupName} numberOfLines={1}>{t(g.name)}</Text>
                <Text style={st.groupCount}>{fmt(found)}/{fmt(total)}</Text>
              </Pressable>
              <Pressable onPress={() => toggleGroup(g)} accessibilityRole="checkbox" accessibilityState={{ checked: on > 0 }} accessibilityLabel={t('Mostrar u ocultar {a}', { a: t(g.name) })} hitSlop={6} style={st.eye}>
                <Icon name={on > 0 ? 'eye' : 'eyeOff'} size={19} color={on > 0 ? color.text : color.textSubtle} />
              </Pressable>
            </View>
            {expanded && g.categories.map((c) => (
              <CatRow key={c.id} c={c} tint={g.color} found={foundBy.get(c.id) ?? 0} on={!hidden.has(c.id)} shielded={shield ? c.spoilers : undefined}
                onToggle={() => toggleCat(c.id)} onOnly={() => only([c.id])} />
            ))}
          </View>
        );
      })}
      <Text style={st.section}>{t('Regiones')}</Text>
      {regions.map((r) => (
        <Pressable key={r.id} onPress={() => router.push(`/mapa/${r.id}`)} style={({ pressed }) => [st.region, pressed && { backgroundColor: 'rgba(255,255,255,0.08)' }]} accessibilityRole="button">
          <View style={[st.dot, { backgroundColor: REGION_COLOR[r.id] }]} />
          <Text style={[st.catName, { flex: 1 }]}>{r.name}</Text>
          <Text style={st.count}>{t('Faltan {a}', { a: r.left ?? 0 })}</Text>
          <Icon name="chev" size={14} color={color.textSubtle} />
        </Pressable>
      ))}
      <Text style={st.note}>{t('El mapa es el del juego, reconstruido por la comunidad de gtadb.org (CC BY 4.0). Las ubicaciones, sus nombres y categorías son las de gta6map.io, con su permiso. Solo las misiones de la historia van en un punto aproximado de su región.')}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#12304B' }} onLayout={(e) => setBoxH(Math.round(e.nativeEvent.layout.height))}>
      <PoiMap ref={map} regions={regions} areas={areas} points={visible} styleOf={styleOf} stateOf={stateOf} labelOf={labelOf} selected={selected}
        onSelect={select} onRegion={(id: RegionId) => router.push(`/mapa/${id}`)} source={source}
        pad={wide ? { top: topH, bottom: TAB_ROOM, right: 430 } : { top: topH, bottom: peek }} />

      {/* Top: the demo bar, search and quick filters, over a fade so they read on any part of the map. */}
      <Scrim height={topH + 36} />
      <View pointerEvents="box-none" style={[st.top, { paddingTop: insets.top + 8, paddingHorizontal: gutter }]}>
        <View pointerEvents="box-none" style={{ gap: 10 }} onLayout={(e) => setTopH(e.nativeEvent.layout.y + e.nativeEvent.layout.height + 6)}>
        <DemoBar />
        {setupCat ? (
          <SetupBar name={t(setupCat.cat.name)} icon={setupCat.cat.icon} tint={setupCat.group.color} found={setupPoints.filter((p) => marks.isFound(p)).length} total={setupPoints.length}
            onAll={(v) => marks.setFound(setupPoints, v)} onDone={() => router.dismissTo(first ? '/puntos?first=1' : '/puntos')} />
        ) : null}
        <View style={st.search}>
          <Icon name="map" size={17} color={color.textMuted} />
          <TextInput value={query} onChangeText={setQuery} placeholder={t('Buscar en Leonida')} placeholderTextColor={color.textSubtle} style={st.input}
            accessibilityLabel={t('Buscar en Leonida')} returnKeyType="search" onSubmitEditing={() => { hits[0]?.run(); setQuery(''); }} />
          {query ? <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel={t('Borrar búsqueda')} hitSlop={8}><Text style={st.clear}>×</Text></Pressable> : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingRight: 8 }} style={{ marginHorizontal: -gutter, paddingLeft: gutter }}>
          <Quick label={t('Me falta')} on={missing} tint={color.action} onPress={() => setMissing((v) => !v)} />
          {groups.map((g) => {
            const on = g.categories.some((c) => !hidden.has(c.id));
            return <Quick key={g.id} label={t(g.name)} on={on} tint={g.color} onPress={() => toggleGroup(g)} />;
          })}
        </ScrollView>
        </View>
        {hits.length > 0 && (
          <View style={st.hits}>
            {hits.map((h) => (
              <Pressable key={h.key} onPress={() => { h.run(); setQuery(''); }} style={({ pressed }) => [st.hit, pressed && { backgroundColor: 'rgba(255,255,255,0.08)' }]} accessibilityRole="button">
                {h.icon ? <PoiIcon icon={h.icon} tint={h.tint!} size={28} /> : <View style={st.hitPin}><Icon name="pin" size={16} color={color.textMuted} /></View>}
                <View style={{ flex: 1 }}><Text style={st.catName} numberOfLines={1}>{h.label}</Text><Text style={st.groupSub} numberOfLines={1}>{h.sub}</Text></View>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {wide ? (
        <View style={[st.side, { top: topH + 8, bottom: TAB_ROOM + insets.bottom, right: gutter }]}>
          <View style={{ padding: 16, paddingBottom: 10 }}>{head}</View>
          <View style={{ flex: 1, flexDirection: 'row' }}>
            {rail}
            <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 4, paddingLeft: 12 }} showsVerticalScrollIndicator={false}>{body}</ScrollView>
          </View>
        </View>
      ) : (
        <Animated.View style={[st.sheet, { height: H, transform: [{ translateY: y }] }]}>
          <View {...drag.panHandlers} onLayout={(e) => setHeadH(e.nativeEvent.layout.height)} style={{ paddingHorizontal: gutter, paddingTop: 8, paddingBottom: 12 }}>
            <Pressable onPress={() => setOpen((v) => !v)} accessibilityRole="button" accessibilityLabel={open ? t('Cerrar panel') : t('Abrir panel')} style={st.handleHit}><View style={st.handle} /></Pressable>
            {head}
          </View>
          <ScrollView ref={scroller} scrollEnabled={open} style={{ opacity: open ? 1 : 0 }} pointerEvents={open ? 'auto' : 'none'} contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: TAB_ROOM + insets.bottom + 20 }} showsVerticalScrollIndicator={false}>{body}</ScrollView>
        </Animated.View>
      )}
    </View>
  );
}

/** The map while marking what you found: one kind, its count, "all" and "done". */
function SetupBar({ name, icon, tint, found, total, onAll, onDone }: { name: string; icon: string; tint: string; found: number; total: number; onAll: (v: boolean) => void; onDone: () => void }) {
  const t = useT();
  const full = found === total;
  return (
    <View style={st.setup}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <PoiIcon icon={icon} tint={tint} size={34} found={full} />
        <View style={{ flex: 1 }}>
          <Text style={st.placeName} numberOfLines={1}>{name}</Text>
          <Text style={st.groupSub} numberOfLines={1}>{t('Toca los que ya encontraste')} · {fmt(found)}/{fmt(total)}</Text>
        </View>
        <Pressable onPress={onDone} accessibilityRole="button" style={st.setupDone}><Text style={st.setupDoneText}>{t('Listo')}</Text></Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={full ? t('Quitar todos') : t('Marcar todos')} onPress={() => onAll(!full)} />
      </View>
    </View>
  );
}

function Scrim({ height }: { height: number }) {
  const id = `scrim${useId().replace(/:/g, '')}`;
  return (
    <Svg pointerEvents="none" width="100%" height={height} style={{ position: 'absolute', left: 0, right: 0, top: 0 }}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#140D18" stopOpacity={0.88} />
          <Stop offset="0.55" stopColor="#140D18" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#140D18" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

function Summary({ found, total, favs, favOnly, open, wide, onFavOnly, onOpen }: {
  found: number; total: number; favs: number; favOnly: boolean; open: boolean; wide: boolean; onFavOnly: () => void; onOpen: () => void;
}) {
  const t = useT();
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text style={st.overline}>{t('Encontrado')}</Text>
          <Text style={st.big}>{fmt(found)}<Text style={st.bigOf}> / {fmt(total)}</Text></Text>
        </View>
        <Quick label={`★ ${favs}`} on={favOnly} tint="#FFAD36" onPress={onFavOnly} a11y={t('Solo favoritos')} />
        {!wide && (
          <Pressable onPress={onOpen} style={st.catsBtn} accessibilityRole="button">
            <Text style={st.catsBtnText}>{open ? t('Ver mapa') : t('Categorías')}</Text>
          </Pressable>
        )}
      </View>
      <Progress value={found / total} height={6} />

    </View>
  );
}

function PlaceCard({ p, label, k, region, found, fav, hiddenMission, copied, source, onFound, onFav, onCopy, onOnly, onClose }: {
  p: Poi; label: string; k: { cat: PoiCategory; group: PoiGroup }; region: Region; found: boolean; fav: boolean; hiddenMission: boolean; copied: boolean; source: MapSource;
  onFound: () => void; onFav: () => void; onCopy: () => void; onOnly: () => void; onClose: () => void;
}) {
  const t = useT();
  const { lang } = useLang();
  const story = p.cat === 'story';
  const status = story ? (p.status === 'done' ? t('Completada') : p.status === 'current' ? t('Ahora') : t('Bloqueada')) : found ? t('Encontrado') : t('Te falta');
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <PoiIcon icon={hiddenMission ? 'lock' : k.cat.icon} tint={k.group.color} size={46} found={found} />
        <View style={{ flex: 1 }}>
          <Text style={[st.overline, { color: k.group.color }]} numberOfLines={1}>{t(k.cat.name)}</Text>
          <Text style={st.placeName} numberOfLines={2}>{label}</Text>
          <Text style={st.groupSub} numberOfLines={1}>{t('Cerca de {a}', { a: p.area })} · {region.name}{story && p.chapter ? ` · ${t('Cap. {a}', { a: p.chapter })}` : ''}</Text>
        </View>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('Cerrar')} hitSlop={10} style={st.close}><Text style={st.clear}>×</Text></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <View style={[st.status, { backgroundColor: found || p.status === 'current' ? 'rgba(95,211,160,0.18)' : 'rgba(255,173,54,0.18)' }]}>
          <Text style={[st.statusText, { color: found ? color.success : p.status === 'current' ? color.highlight : color.action }]}>{status}</Text>
        </View>
        {hiddenMission && <Text style={st.groupSub}>{t('El escudo anti-spoilers oculta su nombre.')}</Text>}
      </View>
      {k.cat.desc ? <Text style={st.desc}>{t(k.cat.desc)}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {!story && <Act label={found ? t('Desmarcar') : t('Marcar encontrado')} icon="check" on={found} onPress={onFound} grow />}
        {story && <Act label={t('Ver en Mi historia')} icon="story" onPress={() => router.push('/historia?tab=story')} grow />}
        <Act label={fav ? t('Guardado') : t('Guardar')} icon="star" on={fav} onPress={onFav} />
        <Act label={copied ? t('Copiado') : t('Copiar')} icon="pin" onPress={onCopy} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
        <Pressable onPress={onOnly} accessibilityRole="button"><Text style={st.link}>{t('Ver solo esta categoría')} →</Text></Pressable>
        {p.exact && (
          <Pressable onPress={() => Linking.openURL(`${lang === 'en' ? source.link : source.linkEs}${encodeURIComponent(p.id)}`)} accessibilityRole="link">
            <Text style={st.link}>{t('Ver en {a}', { a: source.name })} ↗</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function CatRow({ c, tint, found, on, shielded, onToggle, onOnly }: { c: PoiCategory; tint: string; found: number; on: boolean; shielded?: number; onToggle: () => void; onOnly: () => void }) {
  const t = useT();
  const [hover, setHover] = useState(false);
  const done = found === c.total;
  return (
    <Pressable onPress={onToggle} onLongPress={onOnly} delayLongPress={420} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)}
      accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={t(c.name)} accessibilityHint={t('Mantén presionada para ver solo esta categoría')}
      style={({ pressed }) => [st.cat, on && st.catOn, pressed && { opacity: 0.8 }]}>
      <PoiIcon icon={c.icon} tint={tint} size={28} muted={!on} />
      <View style={{ flex: 1 }}>
        <Text style={[st.catName, !on && { color: color.textSubtle }]} numberOfLines={1}>{t(c.name)}</Text>
        {shielded ? <Text style={st.groupSub}>{t('{a} ocultas', { a: shielded })}</Text> : null}
      </View>
      {hover ? (
        <Pressable onPress={onOnly} style={st.solo} accessibilityRole="button" accessibilityLabel={t('Ver solo {a}', { a: t(c.name) })}>
          <Text style={st.soloText}>{t('Solo')}</Text>
        </Pressable>
      ) : (
        <Text style={[st.count, done && { color: color.success }, !on && { color: color.textSubtle }]}>{fmt(found)}/{fmt(c.total)}</Text>
      )}
    </Pressable>
  );
}

/** One button per group: jump to it in the panel. Lit while any of its categories shows on the map. */
function Rail({ groups, hidden, vertical, onJump }: { groups: PoiGroup[]; hidden: Set<string>; vertical: boolean; onJump: (g: PoiGroup) => void }) {
  const t = useT();
  const items = groups.map((g) => {
    const on = g.categories.some((c) => !hidden.has(c.id));
    return (
      <Pressable key={g.id} onPress={() => onJump(g)} accessibilityRole="button" accessibilityLabel={t('Ir a {a}', { a: t(g.name) })}
        style={({ pressed }) => [st.railBtn, on && { backgroundColor: 'rgba(255,255,255,0.09)' }, pressed && { opacity: 0.7 }]}>
        <PoiIcon icon={GROUP_GLYPH[g.id] ?? 'bang'} tint={on ? g.color : color.textSubtle} size={22} plain />
      </Pressable>
    );
  });
  if (vertical) return <ScrollView style={st.rail} contentContainerStyle={{ gap: 4, paddingVertical: 8, alignItems: 'center' }} showsVerticalScrollIndicator={false}>{items}</ScrollView>;
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 4 }}>{items}</ScrollView>;
}

function Quick({ label, on, tint, onPress, a11y }: { label: string; on: boolean; tint: string; onPress: () => void; a11y?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={a11y} style={[st.quick, on && { backgroundColor: 'rgba(26,18,32,0.9)', borderColor: tint }]}>
      <View style={[st.dot, { backgroundColor: on ? tint : 'transparent', borderWidth: 2, borderColor: tint }]} />
      <Text style={[st.quickText, on && { color: color.text }]}>{label}</Text>
    </Pressable>
  );
}

function Chip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [st.chip, pressed && { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
      <Text style={st.chipText}>{label}</Text>
    </Pressable>
  );
}

function Act({ label, icon, on, onPress, grow }: { label: string; icon: 'check' | 'star' | 'pin' | 'story'; on?: boolean; onPress: () => void; grow?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }}
      style={({ pressed }) => [st.act, grow && { flex: 1 }, on && { backgroundColor: icon === 'star' ? color.action : color.success }, pressed && { opacity: 0.85 }]}>
      <Icon name={icon} size={16} color={on ? '#1A1220' : color.text} />
      <Text style={[st.actText, on && { color: '#1A1220' }]} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

const glass = { backgroundColor: 'rgba(26,18,32,0.82)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' };
const st = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, gap: 10 },
  setup: { gap: 10, padding: 12, borderRadius: 18, backgroundColor: 'rgba(26,18,32,0.94)', borderWidth: 1.5, borderColor: '#FFAD36' },
  setupDone: { height: 36, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: '#FFAD36', alignItems: 'center', justifyContent: 'center' },
  setupDoneText: { fontFamily: font.extrabold, fontSize: 13, color: '#1A1220' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, paddingHorizontal: 14, borderRadius: radius.pill, ...glass },
  input: { flex: 1, fontFamily: font.bold, fontSize: 15, color: color.text, height: 44, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  clear: { fontFamily: font.bold, fontSize: 22, lineHeight: 24, color: color.textMuted },
  hits: { borderRadius: 18, padding: 6, ...glass, backgroundColor: 'rgba(26,18,32,0.97)' },
  hit: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 12 },
  hitPin: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  quick: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 11, borderRadius: radius.pill, backgroundColor: 'rgba(26,18,32,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  quickText: { fontFamily: font.extrabold, fontSize: 12, color: color.textMuted },
  dot: { width: 10, height: 10, borderRadius: 5 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 26, borderTopRightRadius: 26, backgroundColor: '#16101C', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' },
  side: { position: 'absolute', width: 410, borderRadius: 24, backgroundColor: 'rgba(22,15,28,0.95)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' },
  handleHit: { alignSelf: 'center', paddingVertical: 6, paddingHorizontal: 30, marginBottom: 6 },
  handle: { width: 42, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.28)' },
  overline: { fontFamily: font.extrabold, fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: color.textSubtle },
  big: { fontFamily: font.blackItalic, fontSize: 30, letterSpacing: -0.8, color: color.text, fontVariant: ['tabular-nums'] },
  bigOf: { fontFamily: font.bold, fontSize: 15, letterSpacing: 0, color: color.textSubtle },
  catsBtn: { height: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  catsBtnText: { fontFamily: font.extrabold, fontSize: 13, color: color.text },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 6 },
  groupToggle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  groupCount: { fontFamily: font.bold, fontSize: 11.5, color: color.textSubtle, fontVariant: ['tabular-nums'] },
  eye: { width: 36, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  hint: { fontFamily: font.semibold, fontSize: 12, lineHeight: 16, color: color.textSubtle },
  rail: { width: 52, flexGrow: 0, borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.08)' },
  railBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  catOn: { backgroundColor: 'rgba(255,255,255,0.09)', borderColor: 'rgba(255,255,255,0.08)' },
  groupName: { flex: 1, fontFamily: font.extrabold, fontSize: 12.5, letterSpacing: 1.4, textTransform: 'uppercase', color: color.textMuted },
  groupSub: { fontFamily: font.bold, fontSize: 11.5, color: color.textSubtle },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: 'transparent', backgroundColor: 'rgba(255,255,255,0.025)' },
  catName: { fontFamily: font.bold, fontSize: 14, color: color.text },
  count: { fontFamily: font.extrabold, fontSize: 12, color: color.textMuted, fontVariant: ['tabular-nums'] },
  solo: { height: 28, paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  soloText: { fontFamily: font.extrabold, fontSize: 11, color: color.textMuted },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: font.extrabold, fontSize: 12.5, color: color.text },
  section: { fontFamily: font.blackItalic, fontSize: 20, color: color.text, marginTop: 6 },
  region: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.04)' },
  note: { fontFamily: font.medium, fontSize: 11.5, lineHeight: 16, color: color.textSubtle, marginTop: 4 },
  desc: { fontFamily: font.medium, fontSize: 13.5, lineHeight: 19, color: color.textMuted },
  placeName: { fontFamily: font.blackItalic, fontSize: 21, lineHeight: 24, letterSpacing: -0.4, color: color.text },
  close: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  status: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase' },
  act: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 40, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.1)' },
  actText: { fontFamily: font.extrabold, fontSize: 13, color: color.text },
  link: { fontFamily: font.extrabold, fontSize: 13, color: color.highlight },
});
