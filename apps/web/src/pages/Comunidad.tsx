// Comunidad: the app's social layer around the real game, led by photo mode. The photo of the week, a weekly
// photo contest you can enter with your own shots, and a feed of other players' photos, each tied to the real
// place on the map where it was taken (with a viewer that shows how it was shot). Then the weekly challenges,
// a head-to-head with a friend, creators and Online. Everything here is illustrative: invented players and
// numbers, built on real places and activities.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { api, type Community, type Home, type MyPhoto, type Photo, type Player, type Region, type RegionId, type RivalStat } from '../lib/api';
import { useApp } from '../lib/app';
import { ART, PHOTO, photoRatio, REGION_COLOR } from '../lib/content';
import { ago, compact, longDate, num } from '../lib/format';
import { Button, Icon, Pill, Progress, Reveal, SectionHead } from '../ui/bits';
import { OnlineBanner } from './Inicio';

const RIVAL_LABEL: Record<RivalStat, string> = {
  story: 'Historia', trophies: 'Trofeos', completion: '100%', playtime: 'Tiempo de juego',
  flamingos: 'Flamencos de cocaína', wainK: 'Escaneos WAiNK', stunts: 'Acrobacias', races: 'Carreras ganadas',
};

type Sort = 'top' | 'new' | 'following';
const SORTS: { id: Sort; label: string }[] = [
  { id: 'top', label: 'Destacadas' }, { id: 'new', label: 'Recientes' }, { id: 'following', label: 'Siguiendo' },
];
const mapLink = (place: string) => `#/mapa/punto/${encodeURIComponent(place)}`;
const flip = (set: Set<string>, id: string) => { const n = new Set(set); if (n.has(id)) n.delete(id); else n.add(id); return n; };

/** Likes and follows made during this visit, shared by the feed, the photo of the week and the viewer. */
function useSocial() {
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [follow, setFollow] = useState<Record<string, boolean>>({});
  return {
    isLiked: (id: string) => liked.has(id),
    toggleLike: (id: string) => setLiked((s) => flip(s, id)),
    follows: (ph: Photo) => follow[ph.author] ?? ph.followed,
    toggleFollow: (ph: Photo) => setFollow((f) => ({ ...f, [ph.author]: !(f[ph.author] ?? ph.followed) })),
  };
}
type Social = ReturnType<typeof useSocial>;

export function Comunidad() {
  const { now, lang, t } = useApp();
  const { online } = api.get<Home>('/home', { at: now });
  const me = api.get<Player>('/me');
  const c = api.get<Community>('/community');
  const regions = api.get<Region[]>('/map/regions');
  const regionName = (id: string) => regions.find((r) => r.id === id)!.name;
  const social = useSocial();
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<Sort>('top');
  const [region, setRegion] = useState<RegionId | null>(null);
  const [open, setOpen] = useState<{ id: string; list: string[] } | null>(null);
  const daysLeft = Math.max(0, Math.ceil((Date.parse(c.challenges[0].endsAt) - Date.parse(now)) / 864e5));
  const contestLeft = Math.max(0, Math.ceil((Date.parse(c.contest.endsAt) - Date.parse(now)) / 864e5));
  const group = c.challenges.find((x) => x.community)!;
  const wins = c.rival.rows.filter((r) => r.me > r.them).length;
  const byId = (id: string) => c.photos.find((p) => p.id === id)!;
  const featured = byId(c.featured);

  let list = c.photos.filter((p) => !region || p.region === region);
  if (sort === 'following') list = list.filter((p) => social.follows(p));
  list = [...list].sort(sort === 'new' ? (a, b) => Date.parse(b.takenAt) - Date.parse(a.takenAt) : (a, b) => b.likes - a.likes);
  const feedIds = list.map((p) => p.id);

  return (
    <div className="max-w-[1440px] mx-auto px-10 pt-12 space-y-20">
      <div>
        <h1 className="display text-[88px] sunset-text">{t('Comunidad')}</h1>
        <p className="text-subtle mt-2">{t('Esta sección es la capa social de la app: jugadores, fotos y cifras son de ejemplo.')}</p>

        <div className="grid grid-cols-[1.35fr_1fr] gap-6 mt-8">
          <Reveal className="relative rounded-[28px] overflow-hidden border border-amber/40 min-h-[640px] group">
            <button onClick={() => setOpen({ id: featured.id, list: [featured.id] })} aria-label={t('Abrir la foto de @{a}', { a: featured.author })} className="zoom absolute inset-0 cursor-zoom-in">
              <img src={PHOTO[featured.art]} alt={t(featured.caption)} className="size-full object-cover" />
            </button>
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] via-[#1a1220]/30 to-transparent pointer-events-none" />
            <div className="absolute top-6 left-6"><Pill tone="amber"><Icon name="star" fill className="size-3.5" />{t('Foto de la semana')}</Pill></div>
            <div className="absolute inset-x-8 bottom-8">
              <div className="display text-[46px] max-w-2xl">{t(featured.caption)}</div>
              <div className="flex items-center gap-4 mt-5">
                <Byline ph={featured} region={regionName(featured.region)} />
                <FollowButton ph={featured} social={social} />
              </div>
              <div className="flex items-center gap-3 mt-5">
                <LikeButton ph={featured} social={social} />
                <button onClick={() => setOpen({ id: featured.id, list: [featured.id] })} className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full glass font-bold text-sm hover:bg-white/15">
                  <Icon name="chat" className="size-4" />{compact(featured.comments)}
                </button>
                <a href={mapLink(featured.place.id)} className="ml-auto inline-flex items-center gap-2 h-10 px-4 rounded-full bg-amber text-on-amber font-extrabold text-sm hover:-translate-y-0.5 transition-transform">
                  <Icon name="pin" className="size-4" />{t('Ver en el mapa')}
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <Contest c={c} days={contestLeft} onOpen={(id) => setOpen({ id, list: c.contest.top })} />
          </Reveal>
        </div>
      </div>

      <Reveal as="section">
        <SectionHead title={t('Fotos de la comunidad')} note={t('Cada foto está ligada al lugar exacto del mapa donde se tomó.')} />
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div role="tablist" className="inline-flex p-1 rounded-full glass">
            {SORTS.map((s) => (
              <button key={s.id} role="tab" aria-selected={sort === s.id} onClick={() => setSort(s.id)}
                className={`h-10 px-5 rounded-full font-extrabold text-sm transition-colors ${sort === s.id ? 'bg-amber text-on-amber' : 'text-muted hover:text-white'}`}>{t(s.label)}</button>
            ))}
          </div>
          <span className="w-px h-8 bg-white/10 mx-1" />
          <button onClick={() => setRegion(null)} aria-pressed={!region}
            className={`h-10 px-4 rounded-full font-bold text-sm border transition-colors ${!region ? 'bg-white text-bg border-white' : 'border-white/15 text-muted hover:text-white'}`}>{t('Todas las regiones')}</button>
          {regions.map((r) => (
            <button key={r.id} onClick={() => setRegion(region === r.id ? null : r.id)} aria-pressed={region === r.id}
              className={`inline-flex items-center gap-2 h-10 px-4 rounded-full font-bold text-sm border transition-colors ${region === r.id ? 'bg-white/12 text-white' : 'border-white/15 text-muted hover:text-white'}`}
              style={region === r.id ? { borderColor: REGION_COLOR[r.id] } : undefined}>
              <span className="size-2 rounded-full" style={{ background: REGION_COLOR[r.id] }} />{r.name}
            </button>
          ))}
        </div>
        {list.length === 0 ? (
          <div className="card p-12 text-center text-subtle">
            <Icon name="camera" className="size-8 mx-auto mb-3" />
            {sort === 'following' ? t('Nadie a quien sigues ha subido fotos aquí. Toca Seguir en una foto para verla en esta lista.') : t('Todavía no hay fotos de esta región.')}
          </div>
        ) : (
          <div className="columns-3 gap-6">
            {list.map((ph) => (
              <Post key={ph.id} ph={ph} region={regionName(ph.region)} social={social} onOpen={() => setOpen({ id: ph.id, list: feedIds })} />
            ))}
          </div>
        )}
      </Reveal>

      <Reveal as="section">
        <SectionHead title={t('Reto de la semana')} />
        <div className="grid grid-cols-[1.2fr_1fr] gap-6">
          <div className="relative rounded-[28px] overflow-hidden border border-white/10 min-h-[340px]">
            <img src={ART['leonida-keys']} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] via-[#1a1220]/55 to-[#1a1220]/10" />
            <div className="absolute inset-x-8 bottom-8">
              <div className="flex gap-2"><Pill tone="amber">{t('Toda la comunidad')}</Pill><Pill tone="glass">{t('Quedan {a} días', { a: daysLeft })}</Pill></div>
              <div className="display text-[44px] mt-4">{t(group.title)}</div>
              <div className="display text-[56px] tabular mt-2">{num(group.community!.done, lang)}<span className="text-subtle text-2xl"> / {num(group.community!.goal, lang)}</span></div>
              <Progress value={group.community!.done / group.community!.goal} height={10} className="mt-3" />
              <div className="text-muted font-bold mt-3">{t('{a} jugadores buscando {b}', { a: compact(group.players), b: t(group.unit) })}</div>
            </div>
          </div>
          <div className="space-y-3">
            {c.challenges.map((x) => {
              const done = x.done >= x.goal;
              return (
                <div key={x.id} className="card p-5 flex items-center gap-5">
                  <span className={`size-14 shrink-0 grid place-items-center rounded-full border-2 font-black tabular ${done ? 'border-mint bg-mint/15 text-mint' : 'border-white/20 text-white'}`}>
                    {done ? <Icon name="check" /> : `${x.done}/${x.goal}`}
                  </span>
                  <div className="flex-1">
                    <div className="font-extrabold text-lg">{t(x.title)}</div>
                    <div className="text-sm text-subtle">{t('{a} {b}', { a: x.goal, b: t(x.unit) })} · {t('{a} jugadores', { a: compact(x.players) })}</div>
                    <Progress value={Math.min(1, x.done / x.goal)} height={5} tint={done ? '#5FD3A0' : undefined} className="mt-2" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>

      <Reveal as="section">
        <SectionHead title={t('Cara a cara')} note={t('Ganas en {a} de {b}', { a: wins, b: c.rival.rows.length })} />
        <div className="card p-8">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6 pb-6 border-b border-white/10">
            <div><div className="display text-[36px] text-amber">{me.gamertag}</div><div className="text-subtle font-bold">{me.platform} · {t('Tú')}</div></div>
            <div className="size-16 grid place-items-center rounded-full bg-gradient-to-br from-pink to-amber text-bg display text-2xl">VS</div>
            <div className="text-right"><div className="display text-[36px] text-pink">{c.rival.gamertag}</div><div className="text-subtle font-bold">{c.rival.platform}</div></div>
          </div>
          <div className="grid grid-cols-2 gap-x-14 gap-y-6 mt-6">
            {c.rival.rows.map((r) => {
              const fmt = (n: number) => (r.unit === 'percent' ? `${n}%` : r.unit === 'hours' ? `${n} h` : num(n, lang));
              const total = r.me + r.them || 1;
              return (
                <div key={r.id}>
                  <div className="flex items-baseline justify-between">
                    <span className={`display text-[26px] tabular ${r.me >= r.them ? 'text-amber' : 'text-white/60'}`}>{fmt(r.me)}</span>
                    <span className="eyebrow text-[11px] text-subtle">{r.id === 'completion' ? '100%' : t(RIVAL_LABEL[r.id])}</span>
                    <span className={`display text-[26px] tabular ${r.them > r.me ? 'text-pink' : 'text-white/60'}`}>{fmt(r.them)}</span>
                  </div>
                  <div className="flex h-2.5 rounded-full overflow-hidden mt-2 gap-1">
                    <div className="bg-amber rounded-full transition-[width] duration-1000" style={{ width: `${(r.me / total) * 100}%` }} />
                    <div className="bg-pink rounded-full flex-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>

      <Reveal as="section">
        <SectionHead title={t('Creadores')} />
        <div className="grid grid-cols-3 gap-6">
          {c.creators.map((cr) => {
            const on = following.has(cr.id);
            return (
              <div key={cr.id} className="lift card overflow-hidden">
                <div className="relative h-40"><img src={ART[cr.scene]} alt="" className="size-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] to-transparent" /></div>
                <div className="p-6 -mt-12 relative">
                  <div className="size-16 rounded-full grid place-items-center display text-2xl text-bg border-4 border-[#241830]" style={{ background: `linear-gradient(135deg, ${REGION_COLOR[cr.scene]}, #FFAD36)` }}>{cr.name[0]}</div>
                  <div className="font-extrabold text-xl mt-3">{cr.name}</div>
                  <div className="text-sm text-subtle">{t(cr.focus)} · {t('{a} seguidores', { a: compact(cr.followers + (on ? 1 : 0)) })}</div>
                  <p className="text-muted mt-3">“{t(cr.featured)}”</p>
                  <button onClick={() => setFollowing((s) => flip(s, cr.id))} aria-pressed={on}
                    className={`mt-5 h-10 px-5 rounded-full font-bold text-sm transition-colors ${on ? 'bg-mint/20 text-mint' : 'bg-white text-bg hover:bg-amber'}`}>{on ? t('Siguiendo') : t('Seguir')}</button>
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>

      <Reveal as="section"><OnlineBanner live={online.live} announced={online.announced} day={longDate(online.day, lang)} /></Reveal>

      {open && (
        <Viewer ph={byId(open.id)} region={regionName(byId(open.id).region)} social={social} onClose={() => setOpen(null)}
          onStep={(d) => {
            const i = open.list.indexOf(open.id);
            const next = open.list[(i + d + open.list.length) % open.list.length];
            setOpen({ ...open, id: next });
          }} canStep={open.list.length > 1} />
      )}
    </div>
  );
}

function Avatar({ name, region, size = 40 }: { name: string; region: RegionId; size?: number }) {
  return <span className="shrink-0 grid place-items-center rounded-full display text-bg" style={{ width: size, height: size, fontSize: size * 0.46, background: REGION_COLOR[region] }}>{name[0]}</span>;
}

function Byline({ ph, region }: { ph: Photo; region: string }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <Avatar name={ph.author} region={ph.region} />
      <div className="min-w-0">
        <div className="font-extrabold truncate">@{ph.author}</div>
        <div className="text-sm text-subtle truncate">{ph.place.name} · {region}</div>
      </div>
    </div>
  );
}

function LikeButton({ ph, social, small }: { ph: Photo; social: Social; small?: boolean }) {
  const { t } = useApp();
  const on = social.isLiked(ph.id);
  return (
    <button onClick={() => social.toggleLike(ph.id)} aria-pressed={on} aria-label={t('Me gusta')}
      className={`inline-flex items-center gap-1.5 ${small ? 'h-9 px-3' : 'h-10 px-4'} rounded-full font-bold text-sm transition-colors ${on ? 'bg-pink text-bg' : 'bg-white/12 hover:bg-white/20'}`}>
      <Icon name="heart" fill={on} className={`size-4 ${on ? 'scale-110' : ''} transition-transform`} />{compact(ph.likes + (on ? 1 : 0))}
    </button>
  );
}

function FollowButton({ ph, social }: { ph: Photo; social: Social }) {
  const { t } = useApp();
  const on = social.follows(ph);
  return (
    <button onClick={() => social.toggleFollow(ph)} aria-pressed={on}
      className={`shrink-0 h-9 px-4 rounded-full font-extrabold text-[13px] transition-colors ${on ? 'border border-white/25 text-muted hover:text-white' : 'bg-amber text-on-amber hover:bg-white'}`}>
      {on ? t('Siguiendo') : t('Seguir')}
    </button>
  );
}

function Post({ ph, region, social, onOpen }: { ph: Photo; region: string; social: Social; onOpen: () => void }) {
  const { now, t } = useApp();
  return (
    <article className="lift card overflow-hidden break-inside-avoid mb-6">
      <div className="flex items-center justify-between gap-3 p-4">
        <Byline ph={ph} region={region} />
        <FollowButton ph={ph} social={social} />
      </div>
      <button onClick={onOpen} aria-label={t('Abrir la foto de @{a}', { a: ph.author })} className="zoom block w-full overflow-hidden cursor-zoom-in" style={{ aspectRatio: String(photoRatio(ph.art)) }}>
        <img src={PHOTO[ph.art]} alt={t(ph.caption)} loading="lazy" className="size-full object-cover" />
      </button>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <LikeButton ph={ph} social={social} small />
          <button onClick={onOpen} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/8 hover:bg-white/15 font-bold text-sm">
            <Icon name="chat" className="size-4" />{compact(ph.comments)}
          </button>
          <a href={mapLink(ph.place.id)} className="ml-auto inline-flex items-center gap-1.5 font-extrabold text-sm text-amber hover:text-white transition-colors">
            <Icon name="pin" className="size-4" />{t('Ver en el mapa')}
          </a>
        </div>
        <p className="leading-snug"><span className="font-extrabold">@{ph.author}</span> {t(ph.caption)}</p>
        <div className="flex items-center gap-2 text-[13px] text-subtle font-semibold">
          <Icon name="camera" className="size-3.5" />{ph.mode.time} · {t(ph.mode.weather)} · {t(ph.mode.filter)} · {ph.mode.lens}
        </div>
        <div className="text-xs text-subtle font-semibold">{ago(ph.takenAt, now, t)}</div>
      </div>
    </article>
  );
}

/** The weekly photo contest: theme, who is winning, and entering it with one of your own photos. */
function Contest({ c, days, onOpen }: { c: Community; days: number; onOpen: (id: string) => void }) {
  const { t } = useApp();
  const [entry, setEntry] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const mine = c.mine.find((m) => m.id === entry);
  return (
    <div className="relative h-full rounded-[28px] overflow-hidden border border-pink/40">
      <img src={ART.sunset} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-[#1a1220]/75" />
      <div className="relative p-8 flex flex-col h-full">
        <div className="flex gap-2"><Pill tone="amber"><Icon name="camera" className="size-3.5" />{t('Concurso de fotos')}</Pill><Pill tone="glass">{days > 0 ? t('Quedan {a} días', { a: days }) : t('Cierra hoy')}</Pill></div>
        <div className="display text-[56px] mt-5">{t(c.contest.theme)}</div>
        <p className="text-muted mt-3 text-lg">{t(c.contest.brief)}</p>
        <div className="text-subtle font-bold mt-2">{t('{a} fotos participando', { a: compact(c.contest.entries + (entry ? 1 : 0)) })}</div>

        <div className="eyebrow text-subtle mt-7 mb-3">{t('Van ganando')}</div>
        <div className="grid grid-cols-3 gap-3">
          {c.contest.top.map((id, i) => {
            const ph = c.photos.find((p) => p.id === id)!;
            return (
              <button key={id} onClick={() => onOpen(id)} aria-label={t('Lugar {a}: foto de @{b}', { a: i + 1, b: ph.author })} className="lift zoom text-left">
                <div className="relative h-[150px] rounded-2xl overflow-hidden">
                  <img src={PHOTO[ph.art]} alt={t(ph.caption)} className="size-full object-cover" />
                  <span className={`absolute top-2 left-2 size-7 grid place-items-center rounded-full font-black text-sm ${i === 0 ? 'bg-amber text-on-amber' : 'bg-black/60 text-white'}`}>{i + 1}</span>
                </div>
                <div className="text-sm font-bold text-muted mt-2 truncate">@{ph.author}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-auto pt-7">
          {mine ? (
            <div className="flex items-center gap-4 p-3 rounded-2xl bg-mint/12 border border-mint/40">
              <img src={PHOTO[mine.art]} alt={t(mine.caption)} className="w-24 h-16 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-mint">{t('Tu foto está participando')}</div>
                <div className="text-sm text-subtle truncate">{t(mine.caption)}</div>
              </div>
              <button onClick={() => { setEntry(null); setPick(mine.id); setPicking(true); }} className="font-extrabold text-amber hover:text-white text-sm px-2">{t('Cambiar')}</button>
            </div>
          ) : picking ? (
            <div>
              <div className="font-extrabold mb-3">{t('Elige una de tus fotos')}</div>
              <div role="radiogroup" className="grid grid-cols-4 gap-2">
                {c.mine.map((m) => <MyShot key={m.id} m={m} on={pick === m.id} onPick={() => setPick(m.id)} />)}
              </div>
              <div className="flex gap-3 mt-4">
                <Button tone="ghost" onClick={() => { setPicking(false); setPick(null); }} className="flex-1">{t('Cancelar')}</Button>
                {pick && <Button onClick={() => { setEntry(pick); setPicking(false); }} className="flex-1">{t('Enviar foto')}</Button>}
              </div>
            </div>
          ) : (
            <Button onClick={() => setPicking(true)} className="w-full"><Icon name="plus" className="size-4" />{t('Participar con una foto')}</Button>
          )}
        </div>
      </div>
    </div>
  );
}

function MyShot({ m, on, onPick }: { m: MyPhoto; on: boolean; onPick: () => void }) {
  const { t } = useApp();
  return (
    <button role="radio" aria-checked={on} onClick={onPick} title={t(m.caption)}
      className={`relative rounded-xl overflow-hidden border-2 transition-colors ${on ? 'border-amber' : 'border-transparent hover:border-white/30'}`}>
      <img src={PHOTO[m.art]} alt={t(m.caption)} className="w-full h-20 object-cover" />
      <div className="text-[11px] font-bold text-muted px-2 py-1.5 truncate text-left bg-black/40">{m.place.name} · {m.time}</div>
      {on && <span className="absolute top-1.5 right-1.5 size-6 grid place-items-center rounded-full bg-amber text-on-amber"><Icon name="check" className="size-3.5" /></span>}
    </button>
  );
}

/** Lightbox: the photo big, and beside it who, where (linked to the map), how it was shot and the replies. */
function Viewer({ ph, region, social, onClose, onStep, canStep }: { ph: Photo; region: string; social: Social; onClose: () => void; onStep: (d: number) => void; canStep: boolean }) {
  const { now, t } = useApp();
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (canStep && e.key === 'ArrowRight') onStep(1);
      if (canStep && e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', on);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', on); document.body.style.overflow = ''; };
  }, [onClose, onStep, canStep]);
  const shot = [
    { label: 'Hora del juego', value: ph.mode.time }, { label: 'Clima', value: t(ph.mode.weather) },
    { label: 'Filtro', value: t(ph.mode.filter) }, { label: 'Lente', value: ph.mode.lens },
  ];
  // On body: the page sits inside animated (transformed) wrappers, which would trap a fixed overlay.
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t(ph.caption)} className="fixed inset-0 z-[100] bg-[#0e0a12]/92 backdrop-blur-md flex" onClick={onClose}>
      <div className="flex-1 relative grid place-items-center p-10" onClick={(e) => e.stopPropagation()}>
        <img src={PHOTO[ph.art]} alt={t(ph.caption)} className="max-h-[calc(100vh-80px)] max-w-full rounded-2xl object-contain shadow-[0_30px_80px_rgb(0_0_0/0.6)]" />
        {canStep && (
          <>
            <button onClick={() => onStep(-1)} aria-label={t('Foto anterior')} className="absolute left-6 top-1/2 -translate-y-1/2 size-12 grid place-items-center rounded-full glass hover:bg-white/15"><Icon name="back" /></button>
            <button onClick={() => onStep(1)} aria-label={t('Foto siguiente')} className="absolute right-6 top-1/2 -translate-y-1/2 size-12 grid place-items-center rounded-full glass hover:bg-white/15"><Icon name="arrow" /></button>
          </>
        )}
      </div>
      <aside className="w-[440px] shrink-0 h-full overflow-y-auto bg-[#1a1220] border-l border-white/10 p-7 space-y-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <Byline ph={ph} region={region} />
          <button onClick={onClose} aria-label={t('Cerrar')} className="size-10 shrink-0 grid place-items-center rounded-full bg-white/8 hover:bg-white/15"><Icon name="close" /></button>
        </div>
        <div className="display text-[34px]">{t(ph.caption)}</div>
        <div className="flex items-center gap-3">
          <LikeButton ph={ph} social={social} />
          <span className="inline-flex items-center gap-1.5 font-bold text-sm text-muted"><Icon name="chat" className="size-4" />{compact(ph.comments)}</span>
          <span className="ml-auto"><FollowButton ph={ph} social={social} /></span>
        </div>
        <a href={mapLink(ph.place.id)} onClick={onClose} className="flex items-center gap-4 p-4 rounded-2xl bg-amber/10 border border-amber/35 hover:bg-amber/15 transition-colors">
          <span className="size-11 grid place-items-center rounded-full bg-amber text-on-amber"><Icon name="pin" /></span>
          <span className="flex-1 min-w-0">
            <span className="eyebrow text-subtle block">{t('Tomada en')}</span>
            <span className="font-extrabold text-lg block leading-tight">{ph.place.name}</span>
            <span className="text-sm text-subtle">{region}</span>
          </span>
          <span className="font-extrabold text-amber text-sm inline-flex items-center gap-1">{t('Ver en el mapa')}<Icon name="arrow" className="size-4" /></span>
        </a>
        <div>
          <div className="eyebrow text-subtle mb-3">{t('Modo foto')}</div>
          <div className="grid grid-cols-2 gap-2">
            {shot.map((s) => (
              <div key={s.label} className="card p-3">
                <div className="text-xs text-subtle font-bold">{t(s.label)}</div>
                <div className="font-extrabold mt-0.5">{s.value}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="eyebrow text-subtle mb-3">{t('{a} comentarios', { a: compact(ph.comments) })}</div>
          <div className="space-y-4">
            {ph.replies.map((r, i) => (
              <div key={i} className="flex gap-3">
                <Avatar name={r.author} region={ph.region} size={32} />
                <div><div className="font-extrabold text-sm">@{r.author}</div><p className="text-muted">{t(r.text)}</p></div>
              </div>
            ))}
          </div>
          <p className="text-xs text-subtle mt-5">{t('Los comentarios son de ejemplo, como el resto de la comunidad.')} · {ago(ph.takenAt, now, t)}</p>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
