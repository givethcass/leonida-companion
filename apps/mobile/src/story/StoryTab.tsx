// The story: where you are now, then a chapter picker. The picked chapter shows what it opens up, what to do
// before it closes, and its missions with filters (who plays, heists, choices, missables). Each mission opens
// its guide card. Behind the spoiler shield, anything the player hasn't reached stays hidden.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Chapter, Mission, Trophy } from '@/api/types';
import { useLang } from '@/lib/lang';
import { Reveal } from '@/ui/fx';
import { Icon, type IconName } from '@/ui/Icon';
import { Pill, Progress, Strip } from '@/ui/kit';
import { useLayout } from '@/ui/layout';
import { REGION_SCENE, Scene } from '@/ui/Scene';
import { color, font } from '@/ui/theme';
import { Masked, Medal, shortDate, st as bits, WHO_NAME, WhoBadge } from './bits';

export type MissionFilter = 'all' | 'todo' | 'jason' | 'lucia' | 'duo' | 'heist' | 'choice' | 'careful';
export const FILTERS: { id: MissionFilter; label: string; icon?: IconName }[] = [
  { id: 'all', label: 'Todas' }, { id: 'todo', label: 'Pendientes' }, { id: 'jason', label: 'Jason' }, { id: 'lucia', label: 'Lucia' },
  { id: 'duo', label: 'Juntos' }, { id: 'heist', label: 'Golpes', icon: 'bolt' }, { id: 'choice', label: 'Decisiones', icon: 'split' },
  { id: 'careful', label: 'Perdibles', icon: 'warn' },
];
export const matches = (m: Mission, f: MissionFilter) =>
  f === 'all' ? true : f === 'todo' ? m.status !== 'done' : f === 'heist' ? Boolean(m.heist) : f === 'choice' ? Boolean(m.choice)
    : f === 'careful' ? Boolean(m.missable || m.noReturn) : m.who === f;
export const openMission = (m: Mission, shield: boolean) => router.push(`/mision/${m.id}${shield ? '' : '?ver=1'}`);

export function StoryTab({ chapters, missions, trophies, shield }: { chapters: Chapter[]; missions: Mission[]; trophies: Trophy[]; shield: boolean }) {
  const { t } = useLang();
  const now = missions.find((m) => m.status === 'current');
  const currentChapter = now?.chapter ?? 0;
  const [picked, setPicked] = useState(currentChapter || 1);
  const [filter, setFilter] = useState<MissionFilter>('all');
  const c = chapters.find((x) => x.n === picked)!;
  const all = missions.filter((m) => m.chapter === c.n);
  const ms = all.filter((m) => matches(m, filter));
  const done = all.filter((m) => m.status === 'done').length;
  const hidden = shield && c.n > currentChapter;
  // The before-you-go tips can give away what comes next, so they stay locked and open in a sheet.
  const [beforeOpen, setBeforeOpen] = useState(false);
  const trophy = trophies.find((x) => x.id === c.trophy)!;
  const count = (f: MissionFilter) => all.filter((m) => matches(m, f)).length;

  return (
    <View style={{ gap: 14 }}>
      {now && <NextMission m={now} chapter={chapters.find((x) => x.n === now.chapter)!} shield={shield} />}

      <Text style={bits.overline}>{t('Elige un capítulo')}</Text>
      <Strip gap={10}>
        {chapters.map((x) => {
          const xs = missions.filter((m) => m.chapter === x.n);
          const d = xs.filter((m) => m.status === 'done').length;
          const on = x.n === picked;
          const state = x.n === currentChapter ? 'now' : d === xs.length ? 'done' : 'locked';
          return (
            <Pressable key={x.n} onPress={() => { setPicked(x.n); setFilter('all'); }} accessibilityRole="tab" accessibilityState={{ selected: on }}
              accessibilityLabel={`${t('Capítulo {a}', { a: x.n })}, ${x.title}`} style={[st.chip, on && st.chipOn]}>
              <View>
                <Scene name={REGION_SCENE[x.region]} height={64} radius={12} fade={false} style={{ opacity: shield && x.n > currentChapter ? 0.4 : 1 }} />
                <Text style={st.chipN}>{x.n}</Text>
                <View style={{ position: 'absolute', top: 6, right: 6 }}>
                  {state === 'done' ? <Icon name="check" size={16} color={color.success} /> : state === 'locked' ? <Icon name="lock" size={14} color={color.textMuted} /> : <View style={st.dot} />}
                </View>
              </View>
              <Text style={[st.chipTitle, shield && x.n > currentChapter && { color: color.textMuted }]} numberOfLines={2}>{x.title}</Text>
              <Progress value={d / xs.length} height={3} tint={d === xs.length ? color.success : undefined} />
              <Text style={bits.small}>{d}/{xs.length}</Text>
            </Pressable>
          );
        })}
      </Strip>

      <Reveal key={c.n}>
        <View style={st.panel}>
          <View style={{ gap: 4 }}>
            <Text style={bits.overline}>{t('Capítulo {a}', { a: c.n })} · {t('{a} misiones', { a: c.missions })}</Text>
            <Text style={st.title}>{c.title}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <WhoBadge who={c.focus} size={20} />
            <Text style={[bits.note, { flex: 1 }]}>{hidden ? t('El resumen se revela cuando llegues a este capítulo.') : t(c.summary)}</Text>
          </View>
          <View style={st.stats}>
            <Stat value={`${done}/${all.length}`} label={t('Hechas')} />
            <Stat value={count('heist')} label={t('Golpes')} icon="bolt" />
            <Stat value={count('choice')} label={t('Decisiones')} icon="split" />
            <Stat value={count('careful')} label={t('Perdibles')} icon="warn" />
          </View>

          {!hidden && (
            <>
              <View style={{ gap: 8 }}>
                <Text style={bits.overline}>{t('Lo que abre este capítulo')}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {c.unlocks.map((u) => <View key={u} style={st.unlock}><Icon name="plus" size={12} color={color.primary} /><Text style={st.unlockText}>{t(u)}</Text></View>)}
                </View>
              </View>
              <Pressable onPress={() => setBeforeOpen(true)} accessibilityRole="button" accessibilityLabel={`${t('Antes de cerrar el capítulo')}. ${t('Toca para ver los avisos')}`} style={({ pressed }) => [st.before, pressed && { opacity: 0.85 }]}>
                <View style={st.lock}><Icon name="lock" size={18} color={color.action} /></View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={bits.rowTitle}>{t('Antes de cerrar el capítulo')}</Text>
                  <Text style={[bits.note, { color: color.textMuted }]}>{t('{a} avisos · pueden adelantar lo que viene', { a: c.before.length })}</Text>
                </View>
                <Text style={st.open}>{t('Ver')}</Text>
              </Pressable>
              <BeforeSheet chapter={c} open={beforeOpen} onClose={() => setBeforeOpen(false)} />
            </>
          )}

          <FilterBar value={filter} onChange={setFilter} count={count} />
          <View>
            {ms.map((m) => <MissionRow key={m.id} m={m} hidden={shield && m.status === 'locked'} onPress={() => openMission(m, shield)} />)}
            {ms.length === 0 && <Text style={[bits.note, { paddingVertical: 14, textAlign: 'center' }]}>{t('Ninguna misión de este capítulo cumple el filtro.')}</Text>}
          </View>

          <View style={st.trophyRow}>
            <Medal tier={trophy.tier} earned={Boolean(trophy.earnedAt)} size={34} />
            <View style={{ flex: 1 }}>
              <Text style={bits.overline}>{t('Trofeo del capítulo')}</Text>
              <Text style={bits.rowTitle}>{trophy.name}</Text>
            </View>
            <Text style={[bits.small, trophy.earnedAt && { color: color.success }]}>{trophy.earnedAt ? t('Ganado') : t('Pendiente')}</Text>
          </View>
          <Sources chapter={c} />
        </View>
      </Reveal>
      <Text style={bits.note}>{t('Las misiones no se pueden repetir. Algunas piden ahorro familiar: por ejemplo, $15,000 antes de ir a Vice City.')}</Text>
    </View>
  );
}

/** The mission you're on, with the one line of advice that matters most. */
// The chapter's before-you-go tips in a sheet that slides up from the bottom; tap outside or the button to close.
function BeforeSheet({ chapter, open, onClose }: { chapter: Chapter; open: boolean; onClose: () => void }) {
  const { t } = useLang();
  const insets = useSafeAreaInsets();
  const [shown, setShown] = useState(open);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (open) setShown(true);
    Animated.timing(anim, { toValue: open ? 1 : 0, duration: open ? 280 : 200, easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic), useNativeDriver: true })
      .start(({ finished }) => { if (finished && !open) setShown(false); });
  }, [open, anim]);
  if (!shown) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, st.scrim, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('Cerrar')} />
      </Animated.View>
      <Animated.View style={[st.sheet, { paddingBottom: 20 + insets.bottom, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }] }]} accessibilityViewIsModal>
        <View style={st.grab} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={st.lock}><Icon name="warn" size={18} color={color.action} /></View>
          <View style={{ flex: 1 }}>
            <Text style={bits.overline}>{t('Capítulo {a}', { a: chapter.n })} · {chapter.title}</Text>
            <Text style={st.sheetTitle}>{t('Antes de cerrar el capítulo')}</Text>
          </View>
        </View>
        <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 10, paddingVertical: 4 }}>
          {chapter.before.map((b, i) => (
            <View key={b} style={st.tip}>
              <Text style={st.tipN}>{i + 1}</Text>
              <Text style={[bits.note, { flex: 1, color: color.text, fontSize: 14, lineHeight: 20 }]}>{t(b)}</Text>
            </View>
          ))}
        </ScrollView>
        <Pressable onPress={onClose} accessibilityRole="button" style={st.done}><Text style={st.doneText}>{t('Entendido')}</Text></Pressable>
      </Animated.View>
    </Modal>
  );
}

function NextMission({ m, chapter, shield }: { m: Mission; chapter: Chapter; shield: boolean }) {
  const { t } = useLang();
  return (
    <Pressable onPress={() => openMission(m, shield)} accessibilityRole="button" accessibilityLabel={`${t('Tu siguiente misión')}: ${m.title}`} style={st.next}>
      <View>
        <Scene name={REGION_SCENE[m.region]} height={104} radius={0} fade />
        <View style={{ position: 'absolute', left: 14, top: 14 }}><Pill tone="pink">{t('Tu siguiente misión')}</Pill></View>
      </View>
      <View style={{ padding: 16, paddingTop: 10, gap: 6 }}>
        <Text style={bits.overline}>{t('Cap. {a}', { a: chapter.n })} · {chapter.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={[st.title, { flex: 1 }]} numberOfLines={1}>{m.title}</Text>
          <WhoBadge who={m.who} size={24} />
        </View>
        <Text style={[bits.note, { color: color.text }]} numberOfLines={2}>{t(m.about)}</Text>
        {m.tip && (
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
            <Icon name="bulb" size={15} color={color.action} />
            <Text style={[bits.note, { flex: 1, color: color.textMuted }]} numberOfLines={2}>{t(m.tip)}</Text>
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
          <Text style={st.link}>{t('Ver la ficha')}</Text>
          <Icon name="chev" size={14} color={color.action} />
        </View>
      </View>
    </Pressable>
  );
}

export function FilterBar({ value, onChange, count }: { value: MissionFilter; onChange: (f: MissionFilter) => void; count: (f: MissionFilter) => number }) {
  const { t } = useLang();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
      {FILTERS.map((f) => {
        const on = f.id === value;
        const n = count(f.id);
        return (
          <Pressable key={f.id} onPress={() => onChange(f.id)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[st.filter, on && st.filterOn, !n && !on && { opacity: 0.45 }]}>
            {f.icon && <Icon name={f.icon} size={13} color={on ? color.onAction : color.textMuted} />}
            <Text style={[st.filterText, on && { color: color.onAction }]}>{t(f.label)}</Text>
            <Text style={[st.filterCount, on && { color: color.onAction }]}>{n}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Stat({ value, label, icon }: { value: string | number; label: string; icon?: IconName }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {icon && <Icon name={icon} size={13} color={color.textSubtle} />}
        <Text style={st.statValue}>{value}</Text>
      </View>
      <Text style={bits.small} numberOfLines={1}>{label}</Text>
    </View>
  );
}

/** Small icons that say, before you open a mission, what kind of mission it is. */
export function Flags({ m }: { m: Mission }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {m.noReturn && <Icon name="noReturn" size={14} color={color.danger} />}
      {m.missable && <Icon name="warn" size={14} color={color.action} />}
      {m.choice && <Icon name="split" size={14} color={color.highlight} />}
    </View>
  );
}

function MissionRow({ m, hidden, onPress }: { m: Mission; hidden: boolean; onPress: () => void }) {
  const { t, lang } = useLang();
  const now = m.status === 'current';
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[st.mission, now && st.missionNow]} accessibilityLabel={hidden ? t('Misión oculta') : `${m.order}. ${m.title}, ${WHO_NAME[m.who]}`}>
      <Text style={[st.order, m.status === 'done' && { color: color.success }]}>{m.order}</Text>
      <View style={{ flex: 1, gap: 3 }}>
        {hidden ? <Masked width={90 + ((m.order * 37) % 70)} /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={[st.mTitle, m.status === 'locked' && { color: color.textMuted }, { flexShrink: 1 }]} numberOfLines={1}>{m.title}</Text>
            <Flags m={m} />
          </View>
        )}
        {!hidden && <Text style={bits.small} numberOfLines={2}>{t(m.about)}</Text>}
        {!hidden && (m.heist || now || m.completedAt || m.giver) && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {m.heist && <Pill tone="amber">{t('Golpe')}</Pill>}
            {now && <Pill tone="pink">{t('Ahora')}</Pill>}
            {m.giver && <Text style={[bits.small, { color: color.textMuted }]}>{t('De {a}', { a: m.giver })}</Text>}
            {m.completedAt && <Text style={bits.small}>· {shortDate(m.completedAt, lang)}{m.minutes ? ` · ${m.minutes} min` : ''}</Text>}
          </View>
        )}
      </View>
      {!hidden && <WhoBadge who={m.who} size={20} />}
      {m.status === 'done' ? <Icon name="check" size={16} color={color.success} /> : <Icon name="chev" size={16} color={color.textSubtle} />}
    </Pressable>
  );
}

export function Sources({ chapter }: { chapter: Chapter }) {
  const { t } = useLang();
  return (
    <View style={{ gap: 6 }}>
      <Text style={bits.overline}>{t('Fuentes de esta guía')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {chapter.sources.map((s) => (
          <Pressable key={s.url} onPress={() => Linking.openURL(s.url)} accessibilityRole="link" style={st.source}>
            <Text style={st.sourceText}>{s.name}</Text>
            <Icon name="link" size={12} color={color.textMuted} />
          </Pressable>
        ))}
      </View>
      <Text style={bits.small}>{t('Escrita con nuestras palabras a partir de estas guías. Donde no coinciden, la ficha lo dice.')}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  chip: { width: 128, gap: 6, padding: 6, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.08)' },
  chipOn: { borderColor: color.action, backgroundColor: 'rgba(255,173,54,0.10)' },
  chipN: { position: 'absolute', left: 8, bottom: 2, fontFamily: font.blackItalic, fontSize: 30, color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 6 },
  chipTitle: { fontFamily: font.extrabold, fontSize: 12.5, lineHeight: 15, color: color.text, minHeight: 30 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.highlight, borderWidth: 2, borderColor: '#FFFFFF' },
  panel: { gap: 14, padding: 14, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  title: { fontFamily: font.blackItalic, fontSize: 22, lineHeight: 25, letterSpacing: -0.3, color: color.text },
  stats: { flexDirection: 'row', gap: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.18)' },
  statValue: { fontFamily: font.black, fontSize: 17, color: color.text, fontVariant: ['tabular-nums'] },
  unlock: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.07)' },
  unlockText: { fontFamily: font.semibold, fontSize: 12, color: color.text },
  before: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,173,54,0.08)', borderWidth: 1, borderColor: 'rgba(255,173,54,0.25)' },
  lock: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,173,54,0.16)' },
  open: { fontFamily: font.extrabold, fontSize: 13, color: color.action, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: 'rgba(255,173,54,0.14)', overflow: 'hidden' },
  scrim: { backgroundColor: 'rgba(6,3,12,0.62)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, alignSelf: 'center', width: '100%', maxWidth: 620, marginHorizontal: 'auto', gap: 14, paddingHorizontal: 20, paddingTop: 10, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: '#22162E', borderWidth: 1, borderBottomWidth: 0, borderColor: 'rgba(255,255,255,0.1)' },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)', marginBottom: 2 },
  sheetTitle: { fontFamily: font.blackItalic, fontSize: 22, letterSpacing: -0.3, color: color.text },
  tip: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)' },
  tipN: { width: 22, height: 22, borderRadius: 11, textAlign: 'center', lineHeight: 22, fontFamily: font.black, fontSize: 12, color: color.onAction, backgroundColor: color.action, overflow: 'hidden' },
  done: { alignItems: 'center', paddingVertical: 14, borderRadius: 999, backgroundColor: color.action },
  doneText: { fontFamily: font.extrabold, fontSize: 15, color: color.onAction },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, paddingHorizontal: 11, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  filterOn: { backgroundColor: color.action },
  filterText: { fontFamily: font.bold, fontSize: 12.5, color: color.textMuted },
  filterCount: { fontFamily: font.extrabold, fontSize: 11, color: color.textSubtle, fontVariant: ['tabular-nums'] },
  next: { borderRadius: 20, overflow: 'hidden', borderWidth: 1.5, borderColor: color.highlight, backgroundColor: color.bg },
  link: { fontFamily: font.extrabold, fontSize: 13, color: color.action },
  mission: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 6, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  missionNow: { backgroundColor: 'rgba(255,143,184,0.14)', borderRadius: 12, borderTopColor: 'transparent' },
  order: { width: 22, fontFamily: font.black, fontSize: 12, color: color.textSubtle, textAlign: 'center', fontVariant: ['tabular-nums'] },
  mTitle: { fontFamily: font.extrabold, fontSize: 14.5, color: color.text },
  trophyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)' },
  source: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  sourceText: { fontFamily: font.bold, fontSize: 12, color: color.textMuted },
});
