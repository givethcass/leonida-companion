// Inicio: where the story stands, both protagonists side by side, what is left to find, today's news,
// starter guides, Online and a sponsor. The hero is the sunset scene, edge to edge.
import { router } from 'expo-router';
import { useId, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { api } from '@/api/client';
import type { Home, Mission, NewsItem, Region } from '@/api/types';
import { useClock } from '@/lib/clock';
import { FEEDBACK_URL } from '@/lib/feedback';
import { ago, money } from '@/lib/format';
import { useT } from '@/lib/lang';
import { clearMarks, useMarks } from '@/lib/marks';
import { currentProfile, FRESH, saveProfile, useProfile } from '@/lib/profile';
import { clearTracker, useRoute } from '@/lib/tracker';
import { KIND_TINT, regionName, StepRow, st as rbits, useStepText } from '@/route/bits';
import { RouteMini } from '@/ui/map/RouteMini';
import { NEWS_KIND, newsScene } from '@/lib/news';
import { CountUp, GradientTitle, Reveal, Ring } from '@/ui/fx';
import { Icon, type IconName } from '@/ui/Icon';
import { Body, Button, display, Hero, Overline, Pill, Screen, SectionHead, Strip, Tap } from '@/ui/kit';
import { REGION_SCENE, Scene } from '@/ui/Scene';
import { SponsorAd } from '@/ui/Sponsor';
import { color, font } from '@/ui/theme';

export default function HomeScreen() {
  const t = useT();
  const { now } = useClock();
  const home = api.get<Home>('/home', { at: now });
  const regions = api.get<Region[]>('/map/regions');
  const missions = api.get<Mission[]>('/story/missions');
  const guides = api.get<NewsItem[]>('/news', { at: now }).filter((n) => n.kind === 'guide').reverse();
  const region = (id: string) => regions.find((r) => r.id === id)!;
  const { player: p, currentMission: m, online } = home;
  const done = missions.filter((x) => x.status === 'done').length;
  const { profile, fresh } = useProfile();
  const who = m.who === 'duo' ? 'Jason & Lucia' : m.who === 'jason' ? 'Jason' : 'Lucia';

  const r = useRoute();
  const tracking = r.tracker.started;
  const stage = r.route.stages[r.current];
  const next = r.nextMission;

  const hero = tracking ? (
    <Hero scene="sunset" height={460}>
      <Reveal delay={60}><Overline style={{ color: color.primary }}>{t('Tu ruta al 100%')} · {t('Etapa {a} de {b}', { a: stage.n, b: r.route.stages.length })}</Overline></Reveal>
      <Reveal delay={140}><Text style={display.hero} accessibilityRole="header">{t(stage.title)}</Text></Reveal>
      <Reveal delay={220}><Text style={st.meta}>{t(stage.sub)}</Text></Reveal>
      <Reveal delay={300} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 }}>
        <Ring value={r.percent / 100} size={84} stroke={8} label={t('Ruta')} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={st.who} numberOfLines={2}>{next ? t('Siguiente: {a}', { a: next.title }) : t('Historia terminada')}</Text>
          <Button onPress={() => router.push('/ruta')}>{t('Ver mi ruta')}</Button>
        </View>
      </Reveal>
    </Hero>
  ) : (
    <Hero scene="sunset" height={480}>
      <Reveal delay={60}><Overline style={{ color: color.primary }}>{fresh && done === 0 ? t('Tu primera misión') : t('Sigue donde te quedaste')}</Overline></Reveal>
      <Reveal delay={140}><Text style={display.hero} accessibilityRole="header">{t(m.title)}</Text></Reveal>
      <Reveal delay={220}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Text style={st.meta}>{t('Cap. {a}', { a: m.chapter })} · {t(home.chapterTitle)}</Text>
          <Icon name="pin" size={14} color={color.textMuted} />
          <Text style={st.meta}>{region(m.region).name}</Text>
        </View>
      </Reveal>
      <Reveal delay={300} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 }}>
        <Ring value={p.storyPercent / 100} size={84} stroke={8} label={t('Historia')} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={st.who}>{who} · {t('Misión {a} de {b}', { a: done + 1, b: missions.length })}</Text>
          <Text style={st.meta} numberOfLines={2}>{t('Lleva tu partida al 100%, paso a paso y a tu ritmo.')}</Text>
          <Button onPress={() => router.push('/ruta/empezar')}>{t('Empezar mi ruta al 100%')}</Button>
        </View>
      </Reveal>
    </Hero>
  );

  return (
    <Screen hero={hero}>
      {tracking && <Reveal delay={320}><TrackerCard r={r} /></Reveal>}
      {fresh && profile?.mapSetup === 'later' && (
        <Reveal delay={340}><SetupCard onOpen={() => router.push('/puntos')} onClose={() => saveProfile({ ...profile, mapSetup: 'done' })} /></Reveal>
      )}
      <Reveal delay={380}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Protagonist name="Jason" tint={color.primary} amount={p.money.jason} stars={p.stats.jason.wantedMaxStars} km={p.stats.jason.distanceKm} />
          <Protagonist name="Lucia" tint={color.highlight} amount={p.money.lucia} stars={p.stats.lucia.wantedMaxStars} km={p.stats.lucia.distanceKm} />
          <View style={st.amp} pointerEvents="none"><Text style={st.ampText}>&</Text></View>
        </View>
      </Reveal>

      <Reveal delay={460}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <MiniStat icon="clock" value={p.playtimeHours} format={(n) => `${Math.round(n)} h`} label={t('Jugado')} />
          <MiniStat icon="check" value={done} format={(n) => `${Math.round(n)}/${missions.length}`} label={t('Misiones')} />
          <MiniStat icon="trophy" value={p.trophies.earned} format={(n) => `${Math.round(n)}/${p.trophies.total}`} label={t('Trofeos')} onPress={() => router.push('/historia?tab=trophies')} />
        </View>
      </Reveal>

      {home.toFind.length > 0 && (
        <Reveal delay={540} style={{ gap: 12 }}>
          <SectionHead title={t('Te falta por encontrar')} action={t('Abrir el mapa')} onAction={() => router.push('/mapa')} />
          <Strip>
            {home.toFind.map((f) => {
              const r = region(f.region);
              return (
                <Tap key={f.region} onPress={() => router.push(`/mapa/${f.region}`)} label={t('Te falta en {a}', { a: r.name })}>
                  <View style={{ width: 216, height: 148 }}>
                    <Scene name={REGION_SCENE[f.region]} height={148} />
                    <View style={st.cardTop}><Pill tone="glass">{t(r.kind)}</Pill></View>
                    <View style={st.cardBottom}>
                      <Text style={display.card}>{r.name}</Text>
                      <Text style={st.left}>{t('Faltan {a}', { a: f.left })}</Text>
                    </View>
                  </View>
                </Tap>
              );
            })}
          </Strip>
        </Reveal>
      )}

      <Reveal delay={620} style={{ gap: 12 }}>
        <SectionHead title={t('Lo último')} action={t('Ver todo')} onAction={() => router.push('/noticias')} />
        <Tap onPress={() => router.push(`/noticias/${home.featured.id}`)} label={t(home.featured.title)}>
          <View style={{ height: 230 }}>
            <Scene name={newsScene(home.featured)} height={230} radius={20} />
            <View style={st.cardTop}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Pill tone="pink">{t('Destacada')}</Pill>
                <Pill tone="glass">{t(NEWS_KIND[home.featured.kind].label)}</Pill>
              </View>
            </View>
            <View style={[st.cardBottom, { gap: 4 }]}>
              <Text style={display.title}>{t(home.featured.title)}</Text>
              <Body lines={2} style={{ color: color.textMuted }}>{t(home.featured.summary)}</Body>
              <Text style={st.ago}>{ago(home.featured.publishedAt, now, t)}</Text>
            </View>
          </View>
        </Tap>
      </Reveal>

      {guides.length > 0 && (
        <Reveal delay={660} style={{ gap: 12 }}>
          <SectionHead title={t('Guías para empezar')} />
          <Strip gap={10}>
            {guides.map((g) => (
              <Tap key={g.id} onPress={() => router.push(`/noticias/${g.id}`)} label={t(g.title)} style={st.guide}>
                <View style={st.guideIcon}><Icon name="news" size={16} color={color.success} /></View>
                <Text style={st.guideTitle} numberOfLines={2}>{t(g.title)}</Text>
                <Text style={st.guideBody} numberOfLines={3}>{t(g.summary)}</Text>
              </Tap>
            ))}
          </Strip>
        </Reveal>
      )}

      <Reveal delay={700}>
        <Tap onPress={() => router.push('/comunidad')} label="Online · Leonida">
          <View style={{ borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,143,184,0.55)' }}>
            <Scene name="online" height={210} radius={0} />
            <View style={[st.cardBottom, { gap: 6 }]}>
              <Pill tone="pink">{online.live ? t('Online ya disponible') : t('Online, próximamente')}</Pill>
              <GradientTitle size={32}>ONLINE · LEONIDA</GradientTitle>
              <Body lines={2} style={{ color: color.textMuted, fontSize: 13.5 }}>
                {online.live ? t('Crews, negocios compartidos y eventos semanales. Esta parte de la demo es hipotética.') : t('Rockstar no ha anunciado fecha. Te avisamos en cuanto haya noticias.')}
              </Body>
            </View>
          </View>
        </Tap>
      </Reveal>

      <Reveal delay={730}>
        <Tap onPress={() => Linking.openURL(FEEDBACK_URL)} label={t('Danos tu opinión')} style={st.feedback}>
          <View style={st.feedbackIcon}><Icon name="chat" size={18} color={color.primary} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={st.feedbackTitle}>{t('¿Qué te parece la app?')}</Text>
            <Text style={st.guideBody}>{t('Encuesta de 1 minuto: 3 preguntas, en español o inglés.')}</Text>
          </View>
          <Icon name="link" size={16} color={color.primary} />
        </Tap>
      </Reveal>

      <Reveal delay={760}>
        <SponsorAd sponsor={home.sponsor} />
      </Reveal>

      {fresh && profile && <StartOver gamertag={profile.gamertag} platform={profile.platform} />}
    </Screen>
  );
}

/** Installable app: until the player has marked their map, Home reminds them (and can be closed). */
function SetupCard({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) {
  const t = useT();
  const marks = useMarks();
  const n = marks.foundCount;
  return (
    <View style={st.setup}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={st.feedbackIcon}><Icon name="map" size={18} color={color.primary} /></View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={st.feedbackTitle}>{t('Termina de armar tu mapa')}</Text>
          <Text style={st.guideBody}>{n ? t('Llevas {a} lugares marcados. Sigue cuando quieras.', { a: n }) : t('Marca lo que ya encontraste y la app te dirá qué te falta. Va a tu ritmo.')}</Text>
        </View>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('Cerrar')} hitSlop={10}><Text style={st.x}>×</Text></Pressable>
      </View>
      <Button onPress={onOpen}>{n ? t('Seguir marcando') : t('Marcar mis puntos')}</Button>
    </View>
  );
}

/** The route to 100% on Home: what to do now. The next mission (checked off here in the installable app), the
 * next sweep of the region the story is in, with its map, and what is waiting: characters, warnings, what was left behind. */
function TrackerCard({ r }: { r: ReturnType<typeof useRoute> }) {
  const t = useT();
  const { title, sub } = useStepText(r);
  const m = r.nextMission;
  const p = currentProfile();
  const s = r.sweep;
  const stops = s ? s.stops!.map((id) => r.points.get(id)!).filter(Boolean) : [];
  return (
    <View style={{ gap: 10 }}>
      <SectionHead title={t('Ahora')} action={t('Toda la ruta')} onAction={() => router.push('/ruta')} />
      {m && (
        <View style={rbits.card}>
          <Text style={rbits.overline}>{t('Historia')} · {t('Cap. {a}', { a: m.chapter })} · {regionName(m.region)}</Text>
          <Text style={[rbits.big, { fontSize: 22 }]}>{m.title}</Text>
          {m.tip ? <Body muted lines={2}>{t(m.tip)}</Body> : null}
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {FRESH && p ? <Button onPress={() => saveProfile({ ...p, done: Math.min(90, p.done + 1) })}>{t('Ya la terminé')}</Button> : null}
            <Button ghost onPress={() => router.push(`/mision/${m.id}`)}>{t('Ver la ficha')}</Button>
          </View>
        </View>
      )}
      {s && (
        <Tap onPress={() => router.push(`/ruta/${s.id}`)} label={title(s)} style={rbits.card}>
          <Text style={[rbits.overline, { color: KIND_TINT[s.kind!] }]}>{t('Mientras estás por aquí')}</Text>
          <Text style={[rbits.big, { fontSize: 22 }]}>{title(s)}</Text>
          <Text style={rbits.sub}>{sub(s)}</Text>
          {stops.length > 0 && <RouteMini stops={stops.map((q) => ({ x: q.x, y: q.y, found: r.marks.isFound(q), tint: KIND_TINT[s.kind!] }))} />}
          <Text style={[rbits.title, { color: color.primary }]}>{t('Abrir el tramo')} ›</Text>
        </Tap>
      )}
      {(r.side || r.warn || r.behind.length > 0) && (
        <View style={[rbits.card, { paddingVertical: 4 }]}>
          {r.side && <StepRow r={r} s={r.side} />}
          {r.warn && <StepRow r={r} s={r.warn} />}
          {r.behind.length > 0 && (
            <Pressable onPress={() => router.push('/ruta')} accessibilityRole="button" style={rbits.row}>
              <View style={[rbits.dot, { backgroundColor: '#C59BFF' }]}><Text style={rbits.dotText}>{r.behind.length}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={rbits.title}>{t('Te quedó atrás')}</Text>
                <Text style={rbits.sub}>{t('{a} tramos de etapas anteriores. Nada se pierde.', { a: r.behind.length })}</Text>
              </View>
              <Icon name="chev" size={15} color={color.textSubtle} />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

/** Installable app: who is set up on this phone, and a way to start over (two taps, no dialog). */
function StartOver({ gamertag, platform }: { gamertag: string; platform: string }) {
  const t = useT();
  const [sure, setSure] = useState(false);
  return (
    <View style={{ alignItems: 'center', gap: 6, marginTop: 8 }}>
      <Text style={st.ago}>{t('Configurada para {a}', { a: `${gamertag} · ${platform}` })}</Text>
      <Pressable onPress={() => {
        if (!sure) { setSure(true); setTimeout(() => setSure(false), 4000); return; }
        clearMarks(); clearTracker(); saveProfile(null); router.replace('/bienvenida');
      }} accessibilityRole="button" hitSlop={8}>
        <Text style={[st.reset, sure && { color: color.action }]}>{sure ? t('Toca otra vez para borrar todo') : t('Empezar de cero')}</Text>
      </Pressable>
    </View>
  );
}

/** Half of the duo card: a protagonist's money, wanted record and distance, with a big faded initial. */
function Protagonist({ name, tint, amount, stars, km }: { name: string; tint: string; amount: number; stars: number; km: number }) {
  const t = useT();
  const id = `pr${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[st.half, { borderColor: `${tint}55` }]} accessible accessibilityLabel={`${name}: ${money(amount)}, ${stars} ${t('Estrellas máx.')}, ${km} km`}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 1 1" preserveAspectRatio="none">
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="0.5" y2="1"><Stop offset="0" stopColor={tint} stopOpacity="0.42" /><Stop offset="1" stopColor={tint} stopOpacity="0.02" /></LinearGradient></Defs>
        <Rect width={1} height={1} fill={`url(#${id})`} />
      </Svg>
      <Text style={[st.initial, { color: tint }]}>{name[0]}</Text>
      <View style={{ flex: 1, padding: 14, justifyContent: 'space-between' }}>
        <View style={{ gap: 6 }}>
          <Text style={[st.name, { color: tint }]}>{name}</Text>
          <WantedStars n={stars} tint={tint} />
        </View>
        <View>
          <CountUp value={amount} format={money} style={st.money} />
          <Text style={st.small}>{t('Dinero')} · {km} km</Text>
        </View>
      </View>
    </View>
  );
}

const STAR = 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z';
function WantedStars({ n, tint }: { n: number; tint: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Svg key={i} width={13} height={13} viewBox="0 0 24 24"><Path d={STAR} fill={i < n ? tint : 'rgba(255,255,255,0.18)'} /></Svg>
      ))}
    </View>
  );
}

function MiniStat({ icon, value, format, label, onPress }: { icon: IconName; value: number; format: (n: number) => string; label: string; onPress?: () => void }) {
  const body = (
    <>
      <Icon name={icon} size={16} color={color.primary} />
      <CountUp value={value} format={format} style={st.miniValue} />
      <Text style={st.miniLabel} numberOfLines={1}>{label}</Text>
    </>
  );
  return onPress ? <Tap onPress={onPress} label={label} style={st.mini}>{body}</Tap> : <View style={st.mini}>{body}</View>;
}

const st = StyleSheet.create({
  meta: { fontFamily: font.bold, fontSize: 13.5, color: color.textMuted },
  who: { fontFamily: font.extrabold, fontSize: 12, letterSpacing: 0.4, color: color.text },
  half: { flex: 1, height: 172, borderRadius: 20, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1 },
  initial: { position: 'absolute', right: -8, bottom: -46, fontFamily: font.blackItalic, fontSize: 170, lineHeight: 190, opacity: 0.17 },
  name: { fontFamily: font.blackItalic, fontSize: 20, letterSpacing: -0.4 },
  money: { fontFamily: font.blackItalic, fontSize: 30, letterSpacing: -1, color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  small: { fontFamily: font.bold, fontSize: 11.5, color: color.textSubtle, marginTop: 1 },
  amp: { position: 'absolute', left: '50%', top: '50%', width: 36, height: 36, marginLeft: -18, marginTop: -18, borderRadius: 18, backgroundColor: color.bg, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  ampText: { fontFamily: font.blackItalic, fontSize: 17, color: color.text, marginTop: -2 },
  mini: { flex: 1, borderRadius: 16, padding: 12, gap: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)' },
  miniValue: { fontFamily: font.black, fontSize: 22, letterSpacing: -0.6, color: color.text, fontVariant: ['tabular-nums'] },
  miniLabel: { fontFamily: font.bold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase', color: color.textSubtle },
  cardTop: { position: 'absolute', top: 12, left: 12, right: 12 },
  cardBottom: { position: 'absolute', left: 14, right: 14, bottom: 12 },
  left: { fontFamily: font.extrabold, fontSize: 12, color: color.primary, marginTop: 2 },
  ago: { fontFamily: font.bold, fontSize: 11.5, color: color.textSubtle },
  guide: { width: 200, minHeight: 138, gap: 6, padding: 14, borderRadius: 18, backgroundColor: 'rgba(95,211,160,0.08)', borderWidth: 1, borderColor: 'rgba(95,211,160,0.3)' },
  guideIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(95,211,160,0.16)' },
  setup: { gap: 12, padding: 16, borderRadius: 18, backgroundColor: 'rgba(255,173,54,0.10)', borderWidth: 1.5, borderColor: 'rgba(255,173,54,0.55)' },
  x: { fontFamily: font.bold, fontSize: 22, lineHeight: 22, color: color.textMuted },
  reset: { fontFamily: font.extrabold, fontSize: 12.5, color: color.textMuted, textDecorationLine: 'underline' },
  feedback: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: 'rgba(255,173,54,0.10)', borderWidth: 1, borderColor: 'rgba(255,173,54,0.38)' },
  feedbackIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,173,54,0.16)' },
  feedbackTitle: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 21, letterSpacing: -0.3, color: color.text },
  guideTitle: { fontFamily: font.blackItalic, fontSize: 17, lineHeight: 19, letterSpacing: -0.3, color: color.text },
  guideBody: { fontFamily: font.medium, fontSize: 12.5, lineHeight: 17, color: color.textMuted },
});
