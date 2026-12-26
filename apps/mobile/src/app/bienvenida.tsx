// First run of the installable app: it opens empty and walks the player through four short steps before Home.
// 1. Welcome and language. 2. Who they are: gamertag, console, edition. 3. How far into the story they are
// (a chapter, then the mission they are on, so later chapters stay out of sight). 4. Their map: mark what they
// already found now, or later at their own pace. Every step after the first can be skipped, and so can the
// whole setup ("Explore without setting up").
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/api/client';
import type { Chapter, Mission, PoiGroup, Region } from '@/api/types';
import { useLang, useT } from '@/lib/lang';
import { BLANK, PLATFORMS, saveProfile, type Console, type Profile } from '@/lib/profile';
import { GradientTitle, Reveal } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Button } from '@/ui/kit';
import { useLayout } from '@/ui/layout';
import { PoiIcon } from '@/ui/map/PoiIcon';
import { Scene, type SceneName } from '@/ui/Scene';
import { color, font, radius } from '@/ui/theme';

const STEPS = 4;
const SCENES: SceneName[] = ['sunset', 'vice-city', 'grassrivers', 'leonida-keys', 'sunset'];
const fmt = (n: number) => n.toLocaleString('en-US');

export default function Welcome() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { gutter } = useLayout();
  const [step, setStep] = useState(0);
  const [gamertag, setGamertag] = useState('');
  const [platform, setPlatform] = useState<Console>('PS5');
  const [edition, setEdition] = useState<Profile['edition']>('standard');
  const [chapter, setChapter] = useState<number | null>(null);
  const [done, setDone] = useState<number | null>(null);

  const missions = useMemo(() => api.get<Mission[]>('/story/missions'), []);
  const chapters = useMemo(() => api.get<Chapter[]>('/story/chapters'), []);
  const regions = useMemo(() => api.get<Region[]>('/map/regions'), []);
  const groups = useMemo(() => api.get<PoiGroup[]>('/map/poi/groups'), []);

  const finish = (mapSetup: Profile['mapSetup'], next: 'home' | 'points' | 'done') => {
    saveProfile({ gamertag: gamertag.trim() || BLANK.gamertag, platform, edition, done: done ?? 0, mapSetup, since: new Date().toISOString() });
    if (next === 'points') router.replace('/puntos?first=1');
    else if (next === 'home') router.replace('/');
    else setStep(STEPS);
  };
  const back = () => setStep((s) => Math.max(0, s - 1));
  const skipLabel = t('Saltar');

  let body: React.ReactNode;
  if (step === 0) {
    body = <Intro onStart={() => setStep(1)} onSkip={() => finish('later', 'home')} />;
  } else if (step === 1) {
    body = (
      <Step n={1} title={t('Tu perfil')} lead={t('Así te verán en Comunidad y en Cara a cara. Puedes cambiarlo después.')}
        onBack={back} onSkip={() => setStep(2)} skip={skipLabel}
        footer={<Button onPress={() => setStep(2)}>{t('Continuar')}</Button>}>
        <Text style={st.label}>{t('Gamertag')}</Text>
        <TextInput value={gamertag} onChangeText={setGamertag} placeholder={t('Tu nombre en el juego')} placeholderTextColor={color.textSubtle} maxLength={24}
          autoCapitalize="none" autoCorrect={false} style={st.input} accessibilityLabel={t('Gamertag')} returnKeyType="next" onSubmitEditing={() => setStep(2)} />
        <Text style={st.label}>{t('¿Dónde juegas?')}</Text>
        <View style={st.row}>
          {PLATFORMS.map((p) => <Choice key={p} label={p} on={platform === p} onPress={() => setPlatform(p)} />)}
        </View>
        <Text style={st.label}>{t('Edición')}</Text>
        <View style={st.row}>
          <Choice label={t('Estándar')} on={edition === 'standard'} onPress={() => setEdition('standard')} />
          <Choice label="Ultimate" on={edition === 'ultimate'} onPress={() => setEdition('ultimate')} />
        </View>
      </Step>
    );
  } else if (step === 2) {
    const inChapter = chapter ? missions.filter((m) => m.chapter === chapter) : [];
    body = (
      <Step n={2} title={t('¿Dónde vas en la historia?')} lead={t('Solo te mostramos los nombres del capítulo que elijas, para no adelantarte nada.')}
        onBack={back} onSkip={() => { setChapter(null); setDone(0); setStep(3); }} skip={skipLabel}
        footer={<Button onPress={() => setStep(3)}>{done == null ? t('Aún no empiezo') : t('Continuar')}</Button>}>
        <Option title={t('Aún no empiezo')} sub={t('La app arranca en la primera misión.')} on={chapter === null && done === 0} onPress={() => { setChapter(null); setDone(0); }} />
        {chapters.map((c) => {
          const first = missions.findIndex((m) => m.chapter === c.n);
          return (
            <Option key={c.n} title={t('Capítulo {a}', { a: c.n })} sub={`${regions.find((r) => r.id === c.region)?.name ?? ''} · ${t('{a} misiones', { a: c.missions })}`}
              on={chapter === c.n} onPress={() => { setChapter(c.n); setDone(first); }} />
          );
        })}
        {chapter != null && (
          <View style={{ gap: 6, marginTop: 6 }}>
            <Text style={st.label}>{t('¿Qué misión estás jugando?')}</Text>
            {inChapter.map((m) => {
              const i = missions.indexOf(m);
              return (
                <Pressable key={m.id} onPress={() => setDone(i)} accessibilityRole="radio" accessibilityState={{ checked: done === i }}
                  style={({ pressed }) => [st.mission, done === i && st.missionOn, pressed && { opacity: 0.85 }]}>
                  <Text style={st.missionN}>{m.order}</Text>
                  <Text style={st.missionTitle} numberOfLines={1}>{t(m.title)}</Text>
                  {done === i && <Icon name="check" size={16} color={color.primary} />}
                </Pressable>
              );
            })}
          </View>
        )}
      </Step>
    );
  } else if (step === 3) {
    const pick = groups.filter((g) => g.id === 'collectibles' || g.id === 'cards').flatMap((g) => g.categories.map((c) => ({ c, g }))).slice(0, 6);
    const total = groups.reduce((s, g) => s + g.categories.filter((c) => c.id !== 'story').reduce((a, c) => a + c.total, 0), 0);
    body = (
      <Step n={3} title={t('Tu mapa')} lead={t('El mapa tiene {a} lugares: coleccionables, robos, tiendas y más. Marca los que ya encontraste y la app te dirá qué te falta.', { a: fmt(total) })}
        onBack={back} onSkip={() => finish('later', 'done')} skip={skipLabel}
        footer={(
          <View style={{ gap: 10 }}>
            <Button onPress={() => finish('later', 'points')}>{t('Marcar ahora')}</Button>
            <Button ghost onPress={() => finish('later', 'done')}>{t('Lo hago después, a mi ritmo')}</Button>
          </View>
        )}>
        <View style={st.grid}>
          {pick.map(({ c, g }) => (
            <View key={c.id} style={st.cell}>
              <PoiIcon icon={c.icon} tint={g.color} size={34} />
              <Text style={st.cellName} numberOfLines={2}>{t(c.name)}</Text>
              <Text style={st.cellCount}>0/{fmt(c.total)}</Text>
            </View>
          ))}
        </View>
        <View style={st.note}>
          <Icon name="bulb" size={16} color={color.primary} />
          <Text style={st.noteText}>{t('Puedes marcar uno por uno en el mapa o una categoría completa de un toque. Lo que marques se guarda en este teléfono.')}</Text>
        </View>
      </Step>
    );
  } else {
    const m = missions[done ?? 0];
    body = (
      <Step n={STEPS} title={t('¡Todo listo!')} lead={t('Tu app ya es tuya. Cuando quieras, marca lo que encontraste desde Inicio o el mapa.')}
        footer={<Button onPress={() => router.replace('/')}>{t('Entrar a Leonida')}</Button>}>
        <Summary label={t('Jugador')} value={`${gamertag.trim() || BLANK.gamertag} · ${platform}`} />
        <Summary label={t('Historia')} value={done ? `${t('Cap. {a}', { a: m.chapter })} · ${t(m.title)}` : t('Desde el principio')} />
        <Summary label={t('Mapa')} value={t('Pendiente, a tu ritmo')} />
      </Step>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <Scene name={SCENES[step]} height={420} radius={0} fade="hero" style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: step === 0 ? 1 : 0.55 }} />
      <View style={{ flex: 1, paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16, paddingHorizontal: gutter, alignItems: 'center' }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 560 }}>{body}</View>
      </View>
    </View>
  );
}

function Intro({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  const t = useT();
  const { lang, setLang } = useLang();
  return (
    <View style={{ flex: 1, justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <View style={st.logo}><Text style={st.logoText}>L</Text></View>
          <Text style={st.brand}>LEONIDA <Text style={{ color: color.primary }}>COMPANION</Text></Text>
        </View>
        <View style={st.seg}>
          {(['es', 'en'] as const).map((l) => (
            <Pressable key={l} onPress={() => setLang(l)} accessibilityRole="radio" accessibilityState={{ checked: lang === l }} style={[st.segBtn, lang === l && st.segOn]}>
              <Text style={[st.segText, lang === l && { color: color.onAction }]}>{l.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ gap: 14 }}>
        <Reveal delay={80}><Text style={st.kicker}>{t('Bienvenido a Leonida')}</Text></Reveal>
        <Reveal delay={160}><GradientTitle size={50}>{t('TU APP,')}</GradientTitle><GradientTitle size={50}>{t('TU PARTIDA')}</GradientTitle></Reveal>
        <Reveal delay={240}><Text style={st.lead}>{t('Llega vacía a propósito. En un minuto le cuentas dónde juegas y en qué vas, y el mapa, la historia y los trofeos se acomodan a tu partida.')}</Text></Reveal>
        <Reveal delay={320} style={{ gap: 8, marginTop: 4 }}>
          {[['person', 'Tu perfil y consola'], ['story', 'En qué misión vas, sin spoilers'], ['map', 'Lo que ya encontraste en el mapa']].map(([icon, text], i) => (
            <View key={icon} style={st.bullet}>
              <View style={st.bulletN}><Text style={st.bulletNText}>{i + 1}</Text></View>
              <Text style={st.bulletText}>{t(text)}</Text>
            </View>
          ))}
        </Reveal>
        <Reveal delay={400} style={{ gap: 10, marginTop: 8 }}>
          <Button onPress={onStart}>{t('Empezar')}</Button>
          <Pressable onPress={onSkip} accessibilityRole="button" style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Text style={st.skipAll}>{t('Explorar sin configurar')}</Text>
          </Pressable>
          <Text style={st.fine}>{t('Concepto no oficial')} · {t('Sin relación con Rockstar Games')}</Text>
        </Reveal>
      </View>
    </View>
  );
}

function Step({ n, title, lead, children, footer, onBack, onSkip, skip }: {
  n: number; title: string; lead: string; children: React.ReactNode; footer: React.ReactNode; onBack?: () => void; onSkip?: () => void; skip?: string;
}) {
  const t = useT();
  return (
    <View style={{ flex: 1, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 38 }}>
        {onBack ? (
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={t('Volver')} style={st.iconBtn}><Icon name="back" size={20} /></Pressable>
        ) : <View style={{ width: 38 }} />}
        <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={t('Paso {a} de {b}', { a: Math.min(n, STEPS - 1), b: STEPS - 1 })}>
          {Array.from({ length: STEPS - 1 }, (_, i) => <View key={i} style={[st.dot, i < n && st.dotOn, i === n - 1 && { width: 22 }]} />)}
        </View>
        {onSkip ? (
          <Pressable onPress={onSkip} accessibilityRole="button" hitSlop={8} style={{ minWidth: 38, alignItems: 'flex-end' }}><Text style={st.skip}>{skip}</Text></Pressable>
        ) : <View style={{ width: 38 }} />}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingTop: 70, paddingBottom: 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Reveal><Text style={st.kicker}>{n < STEPS ? t('Paso {a} de {b}', { a: n, b: STEPS - 1 }) : t('Listo')}</Text></Reveal>
        <Reveal delay={60}><Text style={st.title} accessibilityRole="header">{title}</Text></Reveal>
        <Reveal delay={120}><Text style={st.lead}>{lead}</Text></Reveal>
        <Reveal delay={180} style={{ gap: 10, marginTop: 6 }}>{children}</Reveal>
      </ScrollView>
      {footer}
    </View>
  );
}

function Choice({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={({ pressed }) => [st.choice, on && st.choiceOn, pressed && { opacity: 0.85 }]}>
      <Text style={[st.choiceText, on && { color: color.text }]}>{label}</Text>
    </Pressable>
  );
}

function Option({ title, sub, on, onPress }: { title: string; sub: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={({ pressed }) => [st.option, on && st.choiceOn, pressed && { opacity: 0.85 }]}>
      <View style={[st.radio, on && { borderColor: color.primary }]}>{on && <View style={st.radioIn} />}</View>
      <View style={{ flex: 1 }}>
        <Text style={st.optionTitle}>{title}</Text>
        <Text style={st.optionSub} numberOfLines={1}>{sub}</Text>
      </View>
    </Pressable>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <View style={st.summary}>
      <Text style={st.label}>{label}</Text>
      <Text style={st.summaryValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  logo: { width: 24, height: 24, borderRadius: 7, backgroundColor: color.action, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
  logoText: { fontFamily: font.blackItalic, fontSize: 15, color: color.onAction, marginTop: -1 },
  brand: { fontFamily: font.black, fontSize: 12.5, letterSpacing: 1.2, color: color.text },
  seg: { flexDirection: 'row', padding: 3, borderRadius: radius.pill, backgroundColor: 'rgba(20,14,25,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  segBtn: { paddingHorizontal: 12, height: 26, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: color.action },
  segText: { fontFamily: font.extrabold, fontSize: 11.5, color: color.textMuted },
  kicker: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: color.primary },
  title: { fontFamily: font.blackItalic, fontSize: 38, lineHeight: 41, letterSpacing: -1.2, color: '#FFFFFF' },
  lead: { fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.textMuted },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bulletN: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,173,54,0.18)' },
  bulletNText: { fontFamily: font.black, fontSize: 12, color: color.primary },
  bulletText: { fontFamily: font.bold, fontSize: 14, color: color.text },
  skipAll: { fontFamily: font.extrabold, fontSize: 13.5, color: color.text, textDecorationLine: 'underline' },
  fine: { fontFamily: font.semibold, fontSize: 11, color: color.textSubtle, textAlign: 'center' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,14,25,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)' },
  dotOn: { backgroundColor: color.primary },
  skip: { fontFamily: font.extrabold, fontSize: 13, color: color.textMuted },
  label: { fontFamily: font.extrabold, fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: color.textSubtle, marginTop: 4 },
  input: { height: 50, paddingHorizontal: 16, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', fontFamily: font.bold, fontSize: 16, color: color.text, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { paddingHorizontal: 16, height: 42, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.12)' },
  choiceOn: { borderColor: color.primary, backgroundColor: 'rgba(255,173,54,0.14)' },
  choiceText: { fontFamily: font.extrabold, fontSize: 14, color: color.textMuted },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.1)' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  radioIn: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.primary },
  optionTitle: { fontFamily: font.blackItalic, fontSize: 17, letterSpacing: -0.3, color: color.text },
  optionSub: { fontFamily: font.semibold, fontSize: 12, color: color.textSubtle, marginTop: 1 },
  mission: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'transparent' },
  missionOn: { borderColor: color.primary, backgroundColor: 'rgba(255,173,54,0.12)' },
  missionN: { width: 22, fontFamily: font.black, fontSize: 12, color: color.textSubtle, textAlign: 'center' },
  missionTitle: { flex: 1, fontFamily: font.bold, fontSize: 14, color: color.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { width: '31.5%', flexGrow: 1, gap: 6, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  cellName: { fontFamily: font.bold, fontSize: 12, lineHeight: 15, color: color.text, minHeight: 30 },
  cellCount: { fontFamily: font.black, fontSize: 13, color: color.textSubtle, fontVariant: ['tabular-nums'] },
  note: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: 16, backgroundColor: 'rgba(255,173,54,0.08)', borderWidth: 1, borderColor: 'rgba(255,173,54,0.3)' },
  noteText: { flex: 1, fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: color.textMuted },
  summary: { padding: 14, borderRadius: 16, gap: 2, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  summaryValue: { fontFamily: font.blackItalic, fontSize: 18, letterSpacing: -0.3, color: color.text },
});
