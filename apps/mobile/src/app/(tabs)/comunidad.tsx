// Comunidad: the app's own social layer around the real game. Online (still "coming soon"), the weekly
// challenges, photos from other players, a head-to-head with a friend, creators and a sponsor.
// Everything here is illustrative: invented gamertags and numbers, built on real activities.
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Community, Home, Player, RivalStat } from '@/api/types';
import { useClock } from '@/lib/clock';
import { ago, compact, longDate } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { GradientTitle, Reveal } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Body, Button, Pill, Progress, Screen, SectionHead, Strip } from '@/ui/kit';
import { PHOTO_ART, REGION_SCENE, Scene } from '@/ui/Scene';
import { useLayout } from '@/ui/layout';
import { SponsorAd } from '@/ui/Sponsor';
import { color, font, REGION_COLOR } from '@/ui/theme';

const RIVAL_LABEL: Record<RivalStat, string> = {
  story: 'Historia', trophies: 'Trofeos', completion: '100%', playtime: 'Tiempo de juego',
  flamingos: 'Flamencos de cocaína', wainK: 'Escaneos WAiNK', stunts: 'Acrobacias', races: 'Carreras ganadas',
};

export default function SocialScreen() {
  const { t, lang } = useLang();
  const { now } = useClock();
  const { wide } = useLayout();
  const { online, sponsor } = api.get<Home>('/home', { at: now });
  const me = api.get<Player>('/me');
  const c = api.get<Community>('/community');
  const regionName = (id: string) => api.get<{ id: string; name: string }[]>('/map/regions').find((r) => r.id === id)!.name;
  const [notify, setNotify] = useState(false);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const daysLeft = Math.max(0, Math.ceil((Date.parse(c.challenges[0].endsAt) - Date.parse(now)) / 864e5));
  const group = c.challenges.find((x) => x.community)!;
  const wins = c.rival.rows.filter((r) => r.me > r.them).length;

  return (
    <Screen title={t('Comunidad')}>
      <Reveal>
        <View style={st.online}>
          <Scene name="online" height={230} radius={0} />
          <View style={st.over}>
            <Pill tone="pink">{online.live ? t('Online ya disponible') : t('Online, próximamente')}</Pill>
            <GradientTitle size={34}>ONLINE · LEONIDA</GradientTitle>
          </View>
          <View style={{ padding: 16, gap: 12 }}>
            <Body style={{ color: color.textMuted }}>
              {online.live ? t('Crews, negocios compartidos y eventos semanales. Esta parte de la demo es hipotética.')
                : online.announced ? t('Llega el {a}. Esta fecha es hipotética, solo para la demo.', { a: longDate(online.day, lang) })
                : t('Rockstar no ha anunciado fecha. Te avisamos en cuanto haya noticias.')}
            </Body>
            {!online.live && (notify ? <Pill tone="green">{t('Te avisaremos')}</Pill> : <Button onPress={() => setNotify(true)}>{t('Avísame cuando llegue')}</Button>)}
          </View>
        </View>
      </Reveal>

      <Reveal delay={80} style={{ gap: 10 }}>
        <SectionHead title={t('Reto de la semana')} />
        <View style={st.goal}>
          <Scene name="leonida-keys" height="100%" radius={0} style={StyleSheet.absoluteFill} />
          <View style={st.goalShade} />
          <View style={{ padding: 16, gap: 8 }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <Pill tone="amber">{t('Toda la comunidad')}</Pill>
              <Pill tone="glass">{t('Quedan {a} días', { a: daysLeft })}</Pill>
            </View>
            <Text style={st.goalTitle}>{t(group.title)}</Text>
            <Text style={st.goalNum}>{group.community!.done.toLocaleString(lang === 'en' ? 'en-US' : 'es-MX')}<Text style={st.goalOf}> / {group.community!.goal.toLocaleString(lang === 'en' ? 'en-US' : 'es-MX')}</Text></Text>
            <Progress value={group.community!.done / group.community!.goal} height={8} />
            <Text style={st.small}>{t('{a} jugadores buscando {b}', { a: compact(group.players), b: t(group.unit) })}</Text>
          </View>
        </View>
        <View style={{ gap: 8 }}>
          {c.challenges.map((x) => {
            const done = x.done >= x.goal;
            return (
              <View key={x.id} style={st.challenge}>
                <View style={[st.ring, done && { borderColor: color.success, backgroundColor: 'rgba(95,211,160,0.18)' }]}>
                  {done ? <Icon name="check" size={18} color={color.success} /> : <Text style={st.ringText}>{x.done}/{x.goal}</Text>}
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={st.rowTitle}>{t(x.title)}</Text>
                  <Text style={st.small}>{t('{a} {b}', { a: x.goal, b: t(x.unit) })} · {t('{a} jugadores', { a: compact(x.players) })}</Text>
                  <Progress value={Math.min(1, x.done / x.goal)} height={4} tint={done ? color.success : undefined} />
                </View>
              </View>
            );
          })}
        </View>
      </Reveal>

      <Reveal delay={140} style={{ gap: 10 }}>
        <SectionHead title={t('Fotos de la comunidad')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
          {c.photos.map((ph) => {
            const on = liked.has(ph.id);
            return (
              <View key={ph.id} style={[st.photo, { width: wide ? '32%' : '48.5%' }]}>
                <View style={{ height: wide ? 230 : 200 }}>
                  <Image source={PHOTO_ART[ph.region]} resizeMode="cover" style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} accessibilityLabel={t(ph.caption)} />
                  <View style={st.photoTop}><Pill tone="glass">{regionName(ph.region)}</Pill></View>
                </View>
                <View style={{ padding: 10, gap: 6 }}>
                  <Text style={st.caption} numberOfLines={2}>{t(ph.caption)}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={[st.author, { color: REGION_COLOR[ph.region] }]} numberOfLines={1}>@{ph.author}</Text>
                    <Text
                      onPress={() => setLiked((s) => { const n = new Set(s); if (on) n.delete(ph.id); else n.add(ph.id); return n; })}
                      accessibilityRole="button" accessibilityState={{ selected: on }} style={[st.likes, on && { color: color.highlight }]}>
                      {on ? '♥' : '♡'} {compact(ph.likes + (on ? 1 : 0))}
                    </Text>
                  </View>
                  <Text style={st.ago}>{ago(ph.takenAt, now, t)}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </Reveal>

      <Reveal delay={200} style={{ gap: 10 }}>
        <SectionHead title={t('Cara a cara')} />
        <View style={st.duel}>
          <View style={st.duelHead}>
            <View style={{ flex: 1 }}>
              <Text style={[st.duelName, { color: color.primary }]} numberOfLines={1}>{me.gamertag}</Text>
              <Text style={st.small}>{me.platform} · {t('Tú')}</Text>
            </View>
            <View style={st.vs}><Text style={st.vsText}>VS</Text></View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={[st.duelName, { color: color.highlight }]} numberOfLines={1}>{c.rival.gamertag}</Text>
              <Text style={st.small}>{c.rival.platform}</Text>
            </View>
          </View>
          {c.rival.rows.map((r) => {
            const fmt = (n: number) => (r.unit === 'percent' ? `${n}%` : r.unit === 'hours' ? `${n} h` : `${n}`);
            const total = r.me + r.them || 1;
            return (
              <View key={r.id} style={{ gap: 5 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={[st.num, r.me > r.them && { color: color.primary }]}>{fmt(r.me)}</Text>
                  <Text style={st.label}>{t(RIVAL_LABEL[r.id])}</Text>
                  <Text style={[st.num, r.them > r.me && { color: color.highlight }]}>{fmt(r.them)}</Text>
                </View>
                <View style={st.split}>
                  <View style={{ flex: r.me / total, backgroundColor: color.primary, opacity: r.me >= r.them ? 1 : 0.45 }} />
                  <View style={{ flex: r.them / total, backgroundColor: color.highlight, opacity: r.them >= r.me ? 1 : 0.45 }} />
                </View>
              </View>
            );
          })}
          <Text style={[st.small, { textAlign: 'center' }]}>{t('Ganas en {a} de {b}', { a: wins, b: c.rival.rows.length })}</Text>
        </View>
      </Reveal>

      <Reveal delay={260} style={{ gap: 10 }}>
        <SectionHead title={t('Creadores')} />
        <Strip>
          {c.creators.map((cr) => (
            <View key={cr.id} style={st.creator}>
              <View style={{ height: 110 }}>
                <Scene name={REGION_SCENE[cr.scene]} height={110} radius={0} />
                <View style={st.avatar}><Text style={st.avatarText}>{cr.name[0]}</Text></View>
              </View>
              <View style={{ padding: 12, paddingTop: 22, gap: 4 }}>
                <Text style={st.rowTitle}>{cr.name}</Text>
                <Text style={st.small}>{t(cr.focus)} · {t('{a} seguidores', { a: compact(cr.followers) })}</Text>
                <View style={st.featured}>
                  <Icon name="news" size={14} color={color.primary} />
                  <Text style={st.featuredText} numberOfLines={2}>{t(cr.featured)}</Text>
                </View>
              </View>
            </View>
          ))}
        </Strip>
      </Reveal>

      <Reveal delay={300}>
        <SponsorAd sponsor={sponsor} />
      </Reveal>
      <Text style={[st.small, { textAlign: 'center' }]}>{t('Esta sección es la capa social de la app: jugadores, fotos y cifras son de ejemplo.')}</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  online: { borderRadius: 22, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,143,184,0.55)' },
  over: { position: 'absolute', left: 16, right: 16, top: 150, gap: 6 },
  goal: { borderRadius: 22, overflow: 'hidden', minHeight: 200, borderWidth: 1, borderColor: 'rgba(255,173,54,0.5)' },
  goalShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(26,18,32,0.55)' },
  goalTitle: { fontFamily: font.blackItalic, fontSize: 28, letterSpacing: -0.8, color: '#FFFFFF' },
  goalNum: { fontFamily: font.black, fontSize: 22, color: color.primary, fontVariant: ['tabular-nums'] },
  goalOf: { fontFamily: font.bold, fontSize: 14, color: color.textMuted },
  challenge: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  ring: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color.primary },
  ringText: { fontFamily: font.black, fontSize: 12, color: color.text },
  rowTitle: { fontFamily: font.extrabold, fontSize: 15, color: color.text },
  small: { fontFamily: font.semibold, fontSize: 12, color: color.textSubtle },
  photo: { borderRadius: 18, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  photoTop: { position: 'absolute', top: 8, left: 8 },
  caption: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.text },
  author: { flex: 1, fontFamily: font.extrabold, fontSize: 11.5 },
  likes: { fontFamily: font.extrabold, fontSize: 12, color: color.textMuted },
  ago: { fontFamily: font.semibold, fontSize: 10.5, color: color.textSubtle },
  duel: { gap: 12, padding: 16, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  duelHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 2 },
  duelName: { fontFamily: font.blackItalic, fontSize: 18, letterSpacing: -0.3 },
  vs: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: color.bg, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  vsText: { fontFamily: font.blackItalic, fontSize: 13, color: color.text },
  num: { width: 64, fontFamily: font.black, fontSize: 15, color: color.textMuted, fontVariant: ['tabular-nums'] },
  label: { flex: 1, textAlign: 'center', fontFamily: font.bold, fontSize: 10.5, letterSpacing: 0.5, textTransform: 'uppercase', color: color.textSubtle },
  split: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', gap: 2 },
  creator: { width: 236, borderRadius: 20, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  avatar: { position: 'absolute', left: 12, bottom: -18, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: color.action, borderWidth: 3, borderColor: color.bg },
  avatarText: { fontFamily: font.blackItalic, fontSize: 17, color: color.onAction },
  featured: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: 4, padding: 8, borderRadius: 12, backgroundColor: 'rgba(255,173,54,0.1)' },
  featuredText: { flex: 1, fontFamily: font.bold, fontSize: 12.5, lineHeight: 16, color: color.text },
});
