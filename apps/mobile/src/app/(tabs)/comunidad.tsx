// Comunidad: the app's own social layer around the real game, led by photo mode. The photo of the week,
// a weekly photo contest you can enter with your own shots, and a feed of other players' photos, each
// tied to the real place on the map where it was taken. Below: the weekly challenges, a head-to-head
// with a friend, creators, Online (still "coming soon") and a sponsor.
// Everything here is illustrative: invented gamertags and numbers, built on real places and activities.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Community, Home, MyPhoto, Photo, Player, Region, RegionId, RivalStat } from '@/api/types';
import { useClock } from '@/lib/clock';
import { ago, compact, longDate } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { useSocial } from '@/lib/social';
import { GradientTitle, Reveal } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Body, Button, Overline, Pill, Progress, Screen, SectionHead, Strip, Tap } from '@/ui/kit';
import { Byline, FollowButton, LikeButton, MapLink, openPhoto, PhotoImage, photoMeta, Shade } from '@/ui/photo';
import { REGION_SCENE, Scene } from '@/ui/Scene';
import { useLayout } from '@/ui/layout';
import { SponsorAd } from '@/ui/Sponsor';
import { color, font, radius, REGION_COLOR } from '@/ui/theme';

const RIVAL_LABEL: Record<RivalStat, string> = {
  story: 'Historia', trophies: 'Trofeos', completion: '100%', playtime: 'Tiempo de juego',
  flamingos: 'Flamencos de cocaína', wainK: 'Escaneos WAiNK', stunts: 'Acrobacias', races: 'Carreras ganadas',
};

type Sort = 'top' | 'new' | 'following';
const SORTS: { id: Sort; label: string }[] = [
  { id: 'top', label: 'Destacadas' }, { id: 'new', label: 'Recientes' }, { id: 'following', label: 'Siguiendo' },
];

export default function SocialScreen() {
  const { t, lang } = useLang();
  const { now } = useClock();
  const { wide } = useLayout();
  const { online, sponsor } = api.get<Home>('/home', { at: now });
  const me = api.get<Player>('/me');
  const c = api.get<Community>('/community');
  const regions = api.get<Region[]>('/map/regions');
  const regionName = (id: string) => regions.find((r) => r.id === id)!.name;
  const social = useSocial();
  const [notify, setNotify] = useState(false);
  const [sort, setSort] = useState<Sort>('top');
  const [region, setRegion] = useState<RegionId | null>(null);
  const [more, setMore] = useState(false);
  const daysLeft = Math.max(0, Math.ceil((Date.parse(c.challenges[0].endsAt) - Date.parse(now)) / 864e5));
  const contestLeft = Math.max(0, Math.ceil((Date.parse(c.contest.endsAt) - Date.parse(now)) / 864e5));
  const group = c.challenges.find((x) => x.community)!;
  const wins = c.rival.rows.filter((r) => r.me > r.them).length;
  const byId = (id: string) => c.photos.find((p) => p.id === id)!;
  const featured = byId(c.featured);

  let list = c.photos.filter((p) => !region || p.region === region);
  if (sort === 'following') list = list.filter((p) => social.follows(p.author, p.followed));
  list = [...list].sort(sort === 'new' ? (a, b) => Date.parse(b.takenAt) - Date.parse(a.takenAt) : (a, b) => b.likes - a.likes);
  const limit = wide ? 8 : 5;
  const shown = more ? list : list.slice(0, limit);
  const columns = wide ? [shown.filter((_, i) => i % 2 === 0), shown.filter((_, i) => i % 2 === 1)] : [shown];

  return (
    <Screen title={t('Comunidad')}>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: wide ? 'stretch' : undefined }}>
        <Reveal style={wide ? { flex: 1.15 } : undefined}>
          <View style={st.hero}>
            <Tap onPress={() => openPhoto(featured.id)} label={t('Abrir la foto de @{a}', { a: featured.author })} style={wide ? { flex: 1 } : undefined}>
              <PhotoImage art={featured.art} label={t(featured.caption)} style={wide ? { flex: 1, aspectRatio: undefined, minHeight: 520 } : undefined} />
              <Shade from={0.38} />
            </Tap>
            <View style={st.heroTop} pointerEvents="none"><Pill tone="amber">{t('Foto de la semana')}</Pill></View>
            <View style={st.heroBottom} pointerEvents="box-none">
              <Text style={st.heroCaption} numberOfLines={3}>{t(featured.caption)}</Text>
              <Byline photo={featured} region={regionName(featured.region)} light />
              <View style={st.actions}>
                <LikeButton photo={featured} light />
                <Comments photo={featured} light />
                <View style={{ flex: 1 }} />
                <MapLink place={featured.place.id} label={t('Ver en el mapa')} />
              </View>
            </View>
          </View>
        </Reveal>

        <Reveal delay={60} style={wide ? { flex: 1 } : undefined}>
          <Contest c={c} days={contestLeft} byId={byId} />
        </Reveal>
      </View>

      <Reveal delay={120} style={{ gap: 12 }}>
        <SectionHead title={t('Fotos de la comunidad')} />
        <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="tablist">
          {SORTS.map((s) => (
            <Chip key={s.id} label={t(s.label)} on={sort === s.id} onPress={() => { setSort(s.id); setMore(false); }} role="tab" />
          ))}
        </View>
        <Strip gap={6}>
          <Chip label={t('Todas las regiones')} on={!region} onPress={() => setRegion(null)} small />
          {regions.map((r) => (
            <Chip key={r.id} label={r.name} on={region === r.id} tint={REGION_COLOR[r.id]} onPress={() => { setRegion(region === r.id ? null : r.id); setMore(false); }} small />
          ))}
        </Strip>
        {shown.length === 0 ? (
          <View style={st.empty}>
            <Icon name="camera" size={26} color={color.textSubtle} />
            <Body muted style={{ textAlign: 'center' }}>
              {sort === 'following' ? t('Nadie a quien sigues ha subido fotos aquí. Toca Seguir en una foto para verla en esta lista.') : t('Todavía no hay fotos de esta región.')}
            </Body>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
            {columns.map((col, i) => (
              <View key={i} style={{ flex: 1, gap: 14 }}>
                {col.map((ph) => <Post key={ph.id} ph={ph} region={regionName(ph.region)} />)}
              </View>
            ))}
          </View>
        )}
        {list.length > limit && (
          <Button ghost onPress={() => setMore(!more)}>{more ? t('Ver menos') : t('Ver {a} fotos más', { a: list.length - limit })}</Button>
        )}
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

      <Reveal delay={80} style={{ gap: 10 }}>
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

      <Reveal delay={80} style={{ gap: 10 }}>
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

      <Reveal delay={80}>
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

      <Reveal delay={80}>
        <SponsorAd sponsor={sponsor} />
      </Reveal>
      <Text style={[st.small, { textAlign: 'center' }]}>{t('Esta sección es la capa social de la app: jugadores, fotos y cifras son de ejemplo.')}</Text>
    </Screen>
  );
}

/** The weekly photo contest: theme, who is winning, and entering it with one of your own photos. */
function Contest({ c, days, byId }: { c: Community; days: number; byId: (id: string) => Photo }) {
  const { t } = useLang();
  const { entry, enter } = useSocial();
  const [picking, setPicking] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const mine = c.mine.find((m) => m.id === entry);
  return (
    <View style={st.contest}>
      <Scene name="sunset" height="100%" radius={0} style={StyleSheet.absoluteFill} />
      <View style={st.contestShade} />
      <View style={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Pill tone="amber">{t('Concurso de fotos')}</Pill>
          <Pill tone="glass">{days > 0 ? t('Quedan {a} días', { a: days }) : t('Cierra hoy')}</Pill>
        </View>
        <Text style={st.contestTitle}>{t(c.contest.theme)}</Text>
        <Body style={{ color: color.textMuted }}>{t(c.contest.brief)}</Body>
        <Text style={st.small}>{t('{a} fotos participando', { a: compact(c.contest.entries + (entry ? 1 : 0)) })}</Text>
        <Overline style={{ marginTop: 4 }}>{t('Van ganando')}</Overline>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {c.contest.top.map((id, i) => {
            const ph = byId(id);
            return (
              <Tap key={id} onPress={() => openPhoto(id)} label={t('Lugar {a}: foto de @{b}', { a: i + 1, b: ph.author })} style={{ flex: 1, gap: 4 }}>
                <View style={st.topThumb}>
                  <PhotoImage art={ph.art} label={t(ph.caption)} height={118} />
                  <View style={[st.rank, i === 0 && { backgroundColor: color.action }]}><Text style={[st.rankText, i === 0 && { color: color.onAction }]}>{i + 1}</Text></View>
                </View>
                <Text style={st.topAuthor} numberOfLines={1}>@{ph.author}</Text>
              </Tap>
            );
          })}
        </View>

        {mine ? (
          <View style={st.entered}>
            <View style={st.myThumb}><PhotoImage art={mine.art} label={t(mine.caption)} height={56} /></View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[st.rowTitle, { color: color.success }]}>{t('Tu foto está participando')}</Text>
              <Text style={st.small} numberOfLines={1}>{t(mine.caption)}</Text>
            </View>
            <Pressable onPress={() => { enter(null); setPick(mine.id); setPicking(true); }} accessibilityRole="button" hitSlop={8}>
              <Text style={st.link}>{t('Cambiar')}</Text>
            </Pressable>
          </View>
        ) : picking ? (
          <View style={{ gap: 10 }}>
            <Text style={st.rowTitle}>{t('Elige una de tus fotos')}</Text>
            <Strip gap={8}>
              {c.mine.map((m) => <MyShot key={m.id} m={m} on={pick === m.id} onPress={() => setPick(m.id)} />)}
            </Strip>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button ghost onPress={() => { setPicking(false); setPick(null); }} style={{ flex: 1 }}>{t('Cancelar')}</Button>
              {pick ? <Button onPress={() => { enter(pick); setPicking(false); }} style={{ flex: 1 }}>{t('Enviar foto')}</Button> : null}
            </View>
          </View>
        ) : (
          <Button onPress={() => setPicking(true)}>{t('Participar con una foto')}</Button>
        )}
      </View>
    </View>
  );
}

function MyShot({ m, on, onPress }: { m: MyPhoto; on: boolean; onPress: () => void }) {
  const { t } = useLang();
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={t(m.caption)}
      style={[st.shot, on && { borderColor: color.primary }]}>
      <PhotoImage art={m.art} label={t(m.caption)} height={84} />
      <View style={{ padding: 8, gap: 2 }}>
        <Text style={st.shotTitle} numberOfLines={1}>{t(m.caption)}</Text>
        <Text style={st.small} numberOfLines={1}>{m.place.name} · {m.time}</Text>
      </View>
      {on && <View style={st.check}><Icon name="check" size={14} color={color.onAction} /></View>}
    </Pressable>
  );
}

function Post({ ph, region }: { ph: Photo; region: string }) {
  const { t } = useLang();
  const { now } = useClock();
  return (
    <View style={st.post}>
      <View style={st.postHead}>
        <Byline photo={ph} region={region} />
        <FollowButton photo={ph} />
      </View>
      <Tap onPress={() => openPhoto(ph.id)} label={t('Abrir la foto de @{a}', { a: ph.author })}>
        <PhotoImage art={ph.art} label={t(ph.caption)} />
      </Tap>
      <View style={{ padding: 12, gap: 8 }}>
        <View style={st.actions}>
          <LikeButton photo={ph} />
          <Comments photo={ph} />
          <View style={{ flex: 1 }} />
          <MapLink place={ph.place.id} label={t('Ver en el mapa')} />
        </View>
        <Text style={st.caption}><Text style={{ fontFamily: font.extrabold }}>@{ph.author} </Text>{t(ph.caption)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="camera" size={13} color={color.textSubtle} />
          <Text style={st.meta} numberOfLines={1}>{photoMeta(ph, t)}</Text>
        </View>
        <Text style={st.ago}>{ago(ph.takenAt, now, t)}</Text>
      </View>
    </View>
  );
}

function Comments({ photo, light }: { photo: Photo; light?: boolean }) {
  const { t } = useLang();
  return (
    <Pressable onPress={() => openPhoto(photo.id)} accessibilityRole="button" accessibilityLabel={t('{a} comentarios', { a: photo.comments })} hitSlop={8}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Icon name="chat" size={19} color={light ? '#FFFFFF' : color.text} />
      <Text style={st.count}>{compact(photo.comments)}</Text>
    </Pressable>
  );
}

function Chip({ label, on, onPress, tint, small, role = 'button' }: { label: string; on: boolean; onPress: () => void; tint?: string; small?: boolean; role?: 'button' | 'tab' }) {
  return (
    <Pressable onPress={onPress} accessibilityRole={role} accessibilityState={{ selected: on }}
      style={[st.chip, small && { paddingVertical: 6 }, on && { backgroundColor: tint ? 'rgba(26,18,32,0.9)' : color.action, borderColor: tint ?? color.action }]}>
      {tint ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tint }} /> : null}
      <Text style={[st.chipText, small && { fontSize: 12 }, on && { color: tint ? color.text : color.onAction }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  hero: { flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,173,54,0.45)' },
  heroTop: { position: 'absolute', top: 14, left: 14 },
  heroBottom: { position: 'absolute', left: 16, right: 16, bottom: 14, gap: 10 },
  heroCaption: { fontFamily: font.blackItalic, fontSize: 24, lineHeight: 27, letterSpacing: -0.6, color: '#FFFFFF' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  count: { fontFamily: font.extrabold, fontSize: 13, color: color.text, fontVariant: ['tabular-nums'] },
  contest: { flex: 1, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,143,184,0.5)' },
  contestShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(26,18,32,0.72)' },
  contestTitle: { fontFamily: font.blackItalic, fontSize: 32, letterSpacing: -1, color: '#FFFFFF' },
  topThumb: { borderRadius: 14, overflow: 'hidden' },
  topAuthor: { fontFamily: font.bold, fontSize: 11.5, color: color.textMuted },
  rank: { position: 'absolute', top: 6, left: 6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,14,25,0.8)' },
  rankText: { fontFamily: font.black, fontSize: 12, color: color.text },
  entered: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, backgroundColor: 'rgba(95,211,160,0.14)', borderWidth: 1, borderColor: 'rgba(95,211,160,0.4)' },
  myThumb: { width: 84, borderRadius: 10, overflow: 'hidden' },
  link: { fontFamily: font.extrabold, fontSize: 13, color: color.primary },
  shot: { width: 150, borderRadius: 14, overflow: 'hidden', backgroundColor: 'rgba(20,14,25,0.7)', borderWidth: 2, borderColor: 'transparent' },
  shotTitle: { fontFamily: font.bold, fontSize: 12, color: color.text },
  check: { position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: color.action },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  chipText: { fontFamily: font.extrabold, fontSize: 13, color: color.textMuted },
  empty: { alignItems: 'center', gap: 8, padding: 24, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  post: { borderRadius: 22, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  postHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  caption: { fontFamily: font.medium, fontSize: 14, lineHeight: 19, color: color.text },
  meta: { flex: 1, fontFamily: font.semibold, fontSize: 11.5, color: color.textSubtle },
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
  ago: { fontFamily: font.semibold, fontSize: 11, color: color.textSubtle },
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
