// Comunidad: the app's social layer around the real game. Online, the weekly challenges, photos from other
// players, a head-to-head with a friend and creators. Everything here is illustrative: invented players and
// numbers, built on real activities.
import { useState } from 'react';
import { api, type Community, type Home, type Player, type Region, type RivalStat } from '../lib/api';
import { useApp } from '../lib/app';
import { ART, PHOTO, REGION_COLOR } from '../lib/content';
import { ago, compact, longDate, num } from '../lib/format';
import { Icon, Pill, Progress, Reveal, SectionHead } from '../ui/bits';
import { OnlineBanner } from './Inicio';

const RIVAL_LABEL: Record<RivalStat, string> = {
  story: 'Historia', trophies: 'Trofeos', completion: '100%', playtime: 'Tiempo de juego',
  flamingos: 'Flamencos de cocaína', wainK: 'Escaneos WAiNK', stunts: 'Acrobacias', races: 'Carreras ganadas',
};

export function Comunidad() {
  const { now, lang, t } = useApp();
  const { online } = api.get<Home>('/home', { at: now });
  const me = api.get<Player>('/me');
  const c = api.get<Community>('/community');
  const regions = api.get<Region[]>('/map/regions');
  const regionName = (id: string) => regions.find((r) => r.id === id)!.name;
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const daysLeft = Math.max(0, Math.ceil((Date.parse(c.challenges[0].endsAt) - Date.parse(now)) / 864e5));
  const group = c.challenges.find((x) => x.community)!;
  const wins = c.rival.rows.filter((r) => r.me > r.them).length;
  const flip = (set: Set<string>, id: string) => { const n = new Set(set); if (n.has(id)) n.delete(id); else n.add(id); return n; };

  return (
    <div className="max-w-[1440px] mx-auto px-10 pt-12 space-y-20">
      <div>
        <h1 className="display text-[88px] sunset-text">{t('Comunidad')}</h1>
        <p className="text-subtle mt-2">{t('Esta sección es la capa social de la app: jugadores, fotos y cifras son de ejemplo.')}</p>
        <div className="mt-8"><OnlineBanner live={online.live} announced={online.announced} day={longDate(online.day, lang)} /></div>
      </div>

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
        <SectionHead title={t('Fotos de la comunidad')} />
        <div className="grid grid-cols-3 gap-6">
          {c.photos.map((ph, i) => {
            const on = liked.has(ph.id);
            return (
              <figure key={ph.id} className={`lift zoom group relative rounded-[24px] overflow-hidden border border-white/10 ${i % 3 === 1 ? 'translate-y-8' : ''}`}>
                <div className="h-[420px] overflow-hidden"><img src={PHOTO[ph.region]} alt={t(ph.caption)} className="size-full object-cover" /></div>
                <div className="absolute top-4 left-4"><Pill tone="glass">{regionName(ph.region)}</Pill></div>
                <figcaption className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1a1220] via-[#1a1220]/80 to-transparent pt-16">
                  <div className="font-bold leading-snug">{t(ph.caption)}</div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-extrabold text-sm" style={{ color: REGION_COLOR[ph.region] }}>@{ph.author} · <span className="text-subtle font-bold">{ago(ph.takenAt, now, t)}</span></span>
                    <button onClick={() => setLiked((s) => flip(s, ph.id))} aria-pressed={on} aria-label={t('Me gusta')}
                      className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full font-bold text-sm transition-colors ${on ? 'bg-pink text-bg' : 'bg-white/12 hover:bg-white/20'}`}>
                      <Icon name="heart" fill={on} className={`size-4 ${on ? 'scale-110' : ''} transition-transform`} />{compact(ph.likes + (on ? 1 : 0))}
                    </button>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </Reveal>

      <Reveal as="section" className="pt-6">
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
    </div>
  );
}
