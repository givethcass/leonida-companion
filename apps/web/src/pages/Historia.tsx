// Mi historia: the save at a glance, then six sections. The five real chapters with their missions behind a
// spoiler shield, Jason and Lucia compared, side missions, the 100% checklist, trophies and the garage.
// Game facts are real (chapters, missions, trophies, requirements); the progress is the demo save's.
import { useState, type ReactNode } from 'react';
import {
  api, type Chapter, type Character, type Completion, type CompletionGroup, type CriminalProfile, type GarageEntry, type Mission, type Place, type Player,
  type Property, type Region, type SideLine, type Trophy, type TrophyGroup, type TrophyTier, type Vehicle,
} from '../lib/api';
import { useApp } from '../lib/app';
import { ART, REGION_COLOR, TIER_COLOR, WHO_COLOR, WHO_NAME } from '../lib/content';
import { fullMoney, money, num, shortDate } from '../lib/format';
import { CountUp, Icon, Pill, Progress, Reveal, Ring, Who, type IconName } from '../ui/bits';

const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: 'story', label: 'Historia', icon: 'news' }, { id: 'people', label: 'Jason y Lucia', icon: 'users' }, { id: 'side', label: 'Secundarias', icon: 'flag' },
  { id: 'completion', label: '100%', icon: 'star' }, { id: 'trophies', label: 'Trofeos', icon: 'trophy' }, { id: 'garage', label: 'Garaje', icon: 'car' },
];

export function Historia({ tab = 'story' }: { tab?: string }) {
  const { t } = useApp();
  const [shield, setShield] = useState(true);
  const p = api.get<Player>('/me');
  const missions = api.get<Mission[]>('/story/missions');
  const trophies = api.get<Trophy[]>('/me/trophies');
  const done = missions.filter((m) => m.status === 'done').length;
  const active = TABS.some((x) => x.id === tab) ? tab : 'story';

  return (
    <div className="max-w-[1440px] mx-auto px-10 pt-12">
      <div className="flex items-end justify-between gap-10">
        <div>
          <div className="eyebrow text-amber">{p.gamertag} · {p.platform} · {t(p.edition === 'ultimate' ? 'Ultimate' : 'Estándar')}</div>
          <h1 className="display text-[88px] mt-3 sunset-text">{t('Mi historia')}</h1>
        </div>
        <div className="flex items-center gap-8 pb-2">
          <Ring value={p.storyPercent / 100} size={104} stroke={9} label={t('Historia')} />
          <Ring value={p.completionPercent / 100} size={104} stroke={9} label="100%" />
          <Ring value={p.trophies.earned / p.trophies.total} size={104} stroke={9}>
            <div><div className="display text-[26px] tabular">{p.trophies.earned}</div><div className="eyebrow text-[9px] text-subtle mt-1">/{p.trophies.total} {t('trofeos')}</div></div>
          </Ring>
          <div className="pl-8 border-l border-white/10 space-y-1">
            <div className="display text-[34px] tabular">{done}<span className="text-subtle text-xl">/{missions.length}</span></div>
            <div className="eyebrow text-[11px] text-subtle">{t('Misiones')}</div>
            <div className="text-sm text-muted font-bold">{t('{a} h', { a: p.playtimeHours })} · {t('Jugado')}</div>
          </div>
        </div>
      </div>

      <div className="sticky top-[76px] z-30 mt-10 -mx-10 px-10 py-3 bg-[#1a1220]/80 backdrop-blur-xl border-y border-white/10 flex items-center justify-between gap-6">
        <nav className="flex gap-1.5" aria-label={t('Mi historia')}>
          {TABS.map((x) => (
            <a key={x.id} href={`#/historia/${x.id}`} aria-current={x.id === active ? 'page' : undefined}
              className={`h-11 px-5 rounded-full inline-flex items-center gap-2 font-bold transition-colors ${x.id === active ? 'bg-white text-bg' : 'text-muted hover:text-white hover:bg-white/8'}`}>
              <Icon name={x.icon} className="size-[18px]" />{x.label === '100%' ? '100%' : t(x.label)}
            </a>
          ))}
        </nav>
        <button onClick={() => setShield((s) => !s)} aria-pressed={shield} className="flex items-center gap-3 text-left group">
          <span className={`size-10 grid place-items-center rounded-full transition-colors ${shield ? 'bg-mint/20 text-mint' : 'bg-white/10 text-subtle'}`}><Icon name={shield ? 'shield' : 'eye'} /></span>
          <span className="leading-tight">
            <span className="block font-bold">{t('Escudo anti-spoilers')}</span>
            <span className="block text-xs text-subtle">{shield ? t('Oculta lo que todavía no juegas') : t('Muestras todo, incluso lo que no has jugado')}</span>
          </span>
          <span className={`w-11 h-6 rounded-full p-0.5 transition-colors ${shield ? 'bg-mint' : 'bg-white/20'}`}><span className={`block size-5 rounded-full bg-white transition-transform ${shield ? 'translate-x-5' : ''}`} /></span>
        </button>
      </div>

      <div key={active} className="mt-10 animate-rise">
        {active === 'story' ? <StorySection missions={missions} trophies={trophies} shield={shield} />
          : active === 'people' ? <PeopleSection player={p} missions={missions} />
          : active === 'side' ? <SideSection trophies={trophies} />
          : active === 'completion' ? <CompletionSection />
          : active === 'trophies' ? <TrophySection trophies={trophies} shield={shield} />
          : <GarageSection trophies={trophies} />}
      </div>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-subtle text-sm leading-relaxed mt-8 max-w-4xl">{children}</p>;
}

export function Medal({ tier, earned, size = 44 }: { tier: TrophyTier; earned: boolean; size?: number }) {
  const c = TIER_COLOR[tier];
  return (
    <span className="relative grid place-items-center shrink-0 rounded-full" style={{ width: size, height: size, background: earned ? `radial-gradient(circle at 35% 30%, #fff8, ${c} 45%, ${c}88)` : 'rgb(255 255 255 / 0.06)', border: `2px solid ${earned ? c : 'rgb(255 255 255 / 0.18)'}` }}>
      <span style={{ color: earned ? '#1a1220' : 'rgb(255 255 255 / 0.35)' }}><Icon name="trophy" className="size-[55%]" /></span>
    </span>
  );
}

function StorySection({ missions, trophies, shield }: { missions: Mission[]; trophies: Trophy[]; shield: boolean }) {
  const { t, lang } = useApp();
  const chapters = api.get<Chapter[]>('/story/chapters');
  const current = missions.find((m) => m.status === 'current')?.chapter ?? 1;
  const [open, setOpen] = useState(current);
  const ch = chapters.find((c) => c.n === open)!;
  const ms = missions.filter((m) => m.chapter === open);
  const chDone = (n: number) => missions.filter((m) => m.chapter === n && m.status === 'done').length;
  const hiddenCh = (c: Chapter) => shield && c.n > current;
  const trophy = trophies.find((x) => x.id === ch.trophy)!;

  return (
    <>
      <div className="grid grid-cols-5 gap-4">
        {chapters.map((c) => {
          const d = chDone(c.n), total = missions.filter((m) => m.chapter === c.n).length;
          const state = c.n === current ? 'now' : d === total ? 'done' : 'locked';
          return (
            <button key={c.n} onClick={() => setOpen(c.n)} aria-pressed={open === c.n}
              className={`lift zoom text-left rounded-[22px] overflow-hidden border transition-colors ${open === c.n ? 'border-amber bg-white/8' : 'border-white/10 bg-white/4 hover:border-white/30'}`}>
              <div className="relative h-32 overflow-hidden">
                <img src={ART[c.region]} alt="" className={`size-full object-cover ${hiddenCh(c) ? 'opacity-40 grayscale' : ''}`} />
                <span className="absolute top-3 left-3 display text-[44px] text-white/90 drop-shadow">{c.n}</span>
                <span className="absolute top-3 right-3">{state === 'now' ? <Pill tone="pink">{t('En curso')}</Pill> : state === 'done' ? <Pill tone="green"><Icon name="check" className="size-3.5" />{t('Completo')}</Pill> : <Pill tone="glass"><Icon name="lock" className="size-3.5" />{t('Bloqueado')}</Pill>}</span>
              </div>
              <div className="p-4">
                <div className="eyebrow text-[10.5px] text-subtle">{t('Capítulo {a}', { a: c.n })} · {t('{a} misiones', { a: c.missions })}</div>
                <div className={`font-extrabold text-[17px] leading-snug mt-1 line-clamp-2 min-h-[2.6em] ${hiddenCh(c) ? 'text-muted' : ''}`}>{c.title}</div>
                <Progress value={d / total} height={4} tint={d === total ? '#5FD3A0' : undefined} className="mt-3" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-[360px_1fr] gap-8 mt-8">
        <div className="space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-3"><Who who={ch.focus} size={30} /><span className="font-bold text-muted">{WHO_NAME[ch.focus]}</span></div>
            <p className="text-muted leading-relaxed mt-4">{hiddenCh(ch) ? t('El resumen se revela cuando llegues a este capítulo.') : t(ch.summary)}</p>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <Medal tier={trophy.tier} earned={Boolean(trophy.earnedAt)} size={52} />
            <div><div className="eyebrow text-[10.5px] text-subtle">{t('Trofeo del capítulo')}</div><div className="font-extrabold text-lg">{trophy.name}</div></div>
          </div>
          <p className="text-subtle text-sm leading-relaxed">{t('Las misiones no se pueden repetir. Algunas piden ahorro familiar: por ejemplo, $15,000 antes de ir a Vice City.')}</p>
        </div>
        <div className="card divide-y divide-white/8">
          {ms.map((m) => {
            const hide = shield && m.status === 'locked';
            return (
              <div key={m.id} className={`flex items-center gap-4 px-5 py-3.5 ${m.status === 'current' ? 'bg-pink/10' : ''}`}>
                <span className="w-7 text-right tabular text-subtle font-bold">{m.order}</span>
                <span className={`size-7 grid place-items-center rounded-full shrink-0 ${m.status === 'done' ? 'bg-mint text-bg' : m.status === 'current' ? 'bg-pink text-bg' : 'bg-white/8 text-subtle'}`}>
                  <Icon name={m.status === 'done' ? 'check' : m.status === 'current' ? 'bolt' : 'lock'} className="size-3.5" />
                </span>
                <span className={`flex-1 font-bold ${hide ? 'text-subtle italic' : ''}`}>{hide ? t('Misión oculta') : t(m.title)}</span>
                {m.heist && !hide && <Pill tone="amber">{t('Golpe')}</Pill>}
                {m.status === 'current' && <Pill tone="pink">{t('Ahora')}</Pill>}
                <Who who={m.who} size={24} />
                <span className="w-20 text-right text-sm text-subtle tabular">{m.completedAt ? shortDate(m.completedAt, lang) : m.status === 'current' ? '' : t('Pendiente')}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

const PROFILES: { id: CriminalProfile; label: string }[] = [
  { id: 'professional', label: 'Profesional' }, { id: 'hardened', label: 'Curtido' }, { id: 'violent', label: 'Violento' },
  { id: 'psycho', label: 'Psicópata' }, { id: 'irredeemable', label: 'Irredimible' },
];

function PeopleSection({ player: p, missions }: { player: Player; missions: Mission[] }) {
  const { t, lang } = useApp();
  const characters = api.get<Character[]>('/story/characters');
  const regions = api.get<Region[]>('/map/regions');
  const led = (w: 'jason' | 'lucia') => missions.filter((m) => m.status === 'done' && m.who === w).length;
  const maxHours = Math.max(...p.timeByRegion.map((x) => x.hours));
  const side = (who: 'jason' | 'lucia') => {
    const s = p.stats[who], tint = WHO_COLOR[who], level = PROFILES.findIndex((x) => x.id === s.profile);
    const bio = characters.find((c) => c.id === who);
    return (
      <div className="relative rounded-[28px] overflow-hidden border p-8" style={{ borderColor: `${tint}55`, background: `linear-gradient(160deg, ${tint}30, transparent 55%), rgb(255 255 255 / 0.03)` }}>
        <div className="absolute -right-4 -top-14 display text-[260px] opacity-10 select-none" style={{ color: tint }} aria-hidden>{who === 'jason' ? 'J' : 'L'}</div>
        <div className="relative">
          <div className="display text-[48px]" style={{ color: tint }}>{WHO_NAME[who]}</div>
          {bio && <p className="text-muted mt-2 max-w-md">{t(bio.blurb)}</p>}
          <div className="space-y-4 mt-7">
            {([['Salud', s.health], ['Resistencia', s.stamina], ['Focus', s.focus]] as const).map(([l, v]) => (
              <div key={l}>
                <div className="flex justify-between font-bold text-sm"><span>{t(l)}</span><span className="tabular">{v}</span></div>
                <Progress value={v / 100} tint={tint} height={8} className="mt-1.5" />
              </div>
            ))}
          </div>
          <div className="mt-7">
            <div className="eyebrow text-[11px] text-subtle">{t('Perfil criminal')}</div>
            <div className="flex gap-1.5 mt-2">
              {PROFILES.map((x, i) => (
                <div key={x.id} className="flex-1">
                  <div className="h-2 rounded-full" style={{ background: i <= level ? tint : 'rgb(255 255 255 / 0.12)' }} />
                  <div className={`text-[11px] mt-1.5 font-bold ${i === level ? '' : 'text-subtle'}`} style={i === level ? { color: tint } : undefined}>{t(x.label)}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-x-4 gap-y-5 mt-8">
            {([['Dinero', money(p.money[who])], ['Distancia', `${s.distanceKm} km`], ['Estrellas máx.', `${s.wantedMaxStars}★`], ['Veces buscado', num(s.timesWanted, lang)],
              ['Tiros a la cabeza', num(s.headshots, lang)], ['Misiones como protagonista', String(led(who))]] as const).map(([l, v]) => (
              <div key={l}><div className="display text-[28px] tabular">{v}</div><div className="text-[11px] eyebrow text-subtle mt-1 leading-snug">{t(l)}</div></div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  return (
    <>
      <div className="grid grid-cols-2 gap-6">{side('jason')}{side('lucia')}</div>
      <p className="text-subtle text-sm mt-4">{t('Las pesas suben la Salud, el cardio la Resistencia y las actividades tranquilas el Focus. Salud y Resistencia bajan si no entrenas; el Focus es permanente.')} {t('Cinco niveles por personaje. Irredimible es permanente.')}</p>

      <div className="grid grid-cols-[1fr_1.3fr] gap-6 mt-10">
        <div className="card p-7">
          <div className="eyebrow text-[11px] text-subtle">{t('Ahorro familiar')}</div>
          <CountUp value={p.familySavings} format={(n) => fullMoney(Math.round(n), lang)} className="display text-[52px] mt-2 block sunset-text" />
          <p className="text-muted mt-1">{t('Lo comparten los dos. Algunas misiones lo piden para avanzar.')}</p>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div><div className="display text-[30px]">{p.stats.duo.missionsTogether}</div><div className="eyebrow text-[11px] text-subtle mt-1">{t('Misiones en dúo')}</div></div>
            <div><div className="display text-[30px]">{p.stats.duo.photosTaken}</div><div className="eyebrow text-[11px] text-subtle mt-1">{t('Fotos')}</div></div>
          </div>
        </div>
        <div className="card p-7">
          <div className="eyebrow text-[11px] text-subtle mb-4">{t('Tiempo por región')}</div>
          <div className="space-y-3">
            {p.timeByRegion.map((x) => (
              <div key={x.region} className="grid grid-cols-[130px_1fr_56px] items-center gap-4">
                <span className="font-bold">{regions.find((r) => r.id === x.region)!.name}</span>
                <Progress value={x.hours / maxHours} tint={REGION_COLOR[x.region]} height={10} />
                <span className="text-right tabular text-muted font-bold">{t('{a} h', { a: x.hours })}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h2 className="display text-[34px] mt-14">{t('Curiosidades')}</h2>
      <div className="grid grid-cols-3 gap-4 mt-5">
        {p.curiosities.map((c, i) => <Reveal key={c} delay={i * 50} className="card p-5 text-muted leading-relaxed"><span className="text-amber font-black mr-2">✦</span>{t(c)}</Reveal>)}
      </div>

      <h2 className="display text-[34px] mt-14">{t('Reparto')}</h2>
      <div className="grid grid-cols-3 gap-4 mt-5">
        {characters.filter((c) => !c.protagonist).map((c) => (
          <div key={c.id} className="card p-5">
            <div className="font-extrabold text-lg">{c.name}</div>
            <div className="text-amber text-sm font-bold">{t(c.role)}</div>
            <p className="text-muted text-sm mt-2 leading-relaxed">{t(c.blurb)}</p>
          </div>
        ))}
      </div>
      <Note>{t('Elenco oficial de Rockstar. Los valores de cada protagonista son los de tu partida.')}</Note>
    </>
  );
}

function SideSection({ trophies }: { trophies: Trophy[] }) {
  const { t } = useApp();
  const lines = api.get<SideLine[]>('/story/side-missions');
  const sf = lines.filter((l) => l.sf), others = lines.filter((l) => !l.sf);
  const sfDone = sf.filter((l) => l.status === 'done').length;
  const sfTrophy = trophies.find((x) => x.id === 'strangers-freaks')!;
  const row = (l: SideLine) => {
    const done = l.status === 'done', trophy = trophies.find((x) => x.id === l.trophy);
    return (
      <div key={l.id} className={`card p-5 flex gap-4 ${l.status === 'locked' ? 'opacity-55' : ''}`}>
        <span className={`size-11 shrink-0 grid place-items-center rounded-full font-black italic text-lg ${done ? 'bg-mint text-bg' : 'bg-white/10'}`}>{done ? <Icon name="check" /> : l.contact[0]}</span>
        <div className="flex-1 min-w-0">
          <div className="font-extrabold text-lg">{l.contact}</div>
          <div className="text-muted">{t(l.about)}</div>
          <div className="flex flex-wrap gap-2 mt-3">
            {l.from != null && <Pill>{l.from === 0 ? t('Cualquier momento') : t('Desde cap. {a}', { a: l.from })}</Pill>}
            {l.only && <Pill tone="glass">{t('Solo {a}', { a: WHO_NAME[l.only] })}</Pill>}
            {trophy && <Pill tone={trophy.earnedAt ? 'green' : 'default'}><Icon name="trophy" className="size-3.5" />{trophy.name}</Pill>}
          </div>
          {l.missions != null && <div className="flex items-center gap-3 mt-3"><Progress value={(l.done ?? 0) / l.missions} tint={done ? '#5FD3A0' : undefined} className="flex-1" /><span className="text-sm text-subtle tabular">{l.done ?? 0}/{l.missions}</span></div>}
        </div>
      </div>
    );
  };
  return (
    <>
      <div className="card p-7 flex items-center gap-6">
        <Medal tier={sfTrophy.tier} earned={Boolean(sfTrophy.earnedAt)} size={72} />
        <div className="flex-1">
          <div className="eyebrow text-[11px] text-subtle">{t('Trofeo de plata')}</div>
          <div className="display text-[38px]">Strangers & Freaks</div>
          <Progress value={sfDone / sf.length} height={8} className="mt-3 max-w-xl" />
          <div className="text-subtle text-sm mt-2">{t('{a} de {b} líneas terminadas', { a: sfDone, b: sf.length })}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 mt-6">{sf.map(row)}</div>
      <h2 className="display text-[34px] mt-14">{t('Con trofeo propio')}</h2>
      <div className="grid grid-cols-2 gap-4 mt-5">{others.map(row)}</div>
      <Note>{t('Hay unas 67 misiones secundarias con 22 personajes. Se pueden perder las dos de Shirley (solo capítulo 1), Race Against Yago y la llamada de Shayna; ninguna cuenta para trofeos ni para el 100%.')}</Note>
    </>
  );
}

const GROUPS: { id: CompletionGroup; label: string }[] = [
  { id: 'story', label: 'Historia y tareas' }, { id: 'collectibles', label: 'Coleccionables' }, { id: 'exploration', label: 'Exploración y estilo' },
  { id: 'activities', label: 'Actividades' }, { id: 'crime', label: 'Crimen' },
];

function CompletionSection() {
  const { t } = useApp();
  const c = api.get<Completion>('/me/completion');
  const met = c.items.filter((i) => i.done >= i.required).length;
  return (
    <>
      <div className="card p-7 flex items-center gap-8">
        <Ring value={c.percent / 100} size={128} stroke={11} label="100%" />
        <div>
          <div className="display text-[38px]">{t('{a} de {b} requisitos', { a: met, b: c.items.length })}</div>
          <p className="text-muted mt-2 max-w-3xl">{c.unlocked ? t('Ya puedes verlo en el juego, en Progreso > Estadísticas.') : t('El juego abre el 100% al terminar la historia, en Progreso > Estadísticas. Aquí llevas la cuenta desde ya y nada se puede perder.')}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6 mt-6">
        {GROUPS.map((g) => {
          const items = c.items.filter((i) => i.group === g.id);
          return (
            <div key={g.id} className="card p-6">
              <div className="flex items-center justify-between"><h2 className="font-extrabold text-xl">{t(g.label)}</h2><span className="text-subtle font-bold tabular">{items.filter((i) => i.done >= i.required).length}/{items.length}</span></div>
              <div className="mt-4 space-y-3.5">
                {items.map((i) => {
                  const fmt = (n: number) => (i.unit === 'money' ? money(n) : i.unit === 'percent' ? `${n}%` : `${n}`);
                  const ok = i.done >= i.required;
                  return (
                    <div key={i.id}>
                      <div className="flex justify-between gap-4 text-[15px]">
                        <span className={`font-bold ${ok ? 'text-mint' : ''}`}>{ok && '✓ '}{t(i.name)}</span>
                        <span className="tabular text-subtle shrink-0">{fmt(i.done)}/{fmt(i.required)}</span>
                      </div>
                      <Progress value={i.done / i.required} height={5} tint={ok ? '#5FD3A0' : undefined} className="mt-1.5" />
                      {(i.note || (i.total != null && i.unit !== 'percent' && i.total !== i.required)) && (
                        <div className="text-xs text-subtle mt-1">{[i.total != null && i.unit !== 'percent' && i.total !== i.required ? t('{a} en el juego', { a: i.total }) : null, i.note ? t(i.note) : null].filter(Boolean).join(' · ')}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <Note>{t('Totales del juego según las guías de PowerPyx y Push Square. Tu avance es el de la partida de demo.')}</Note>
    </>
  );
}

const TIERS: { id: TrophyTier; label: string }[] = [{ id: 'platinum', label: 'Platino' }, { id: 'gold', label: 'Oro' }, { id: 'silver', label: 'Plata' }, { id: 'bronze', label: 'Bronce' }];
const TGROUPS: { id: TrophyGroup; label: string }[] = [
  { id: 'story', label: 'Historia' }, { id: 'side', label: 'Secundarias' }, { id: 'collectibles', label: 'Coleccionables y exploración' },
  { id: 'crime', label: 'Crimen' }, { id: 'activities', label: 'Actividades' }, { id: 'other', label: 'Otros' },
];

function TrophySection({ trophies, shield }: { trophies: Trophy[]; shield: boolean }) {
  const { t, lang } = useApp();
  const [filter, setFilter] = useState<'all' | 'earned' | 'pending'>('all');
  const shown = trophies.filter((x) => filter === 'all' || (filter === 'earned' ? x.earnedAt : !x.earnedAt));
  return (
    <>
      <div className="grid grid-cols-[1fr_auto] items-end gap-6">
        <div className="grid grid-cols-4 gap-4">
          {TIERS.map((tier) => {
            const all = trophies.filter((x) => x.tier === tier.id), got = all.filter((x) => x.earnedAt).length;
            return (
              <div key={tier.id} className="card p-5 flex items-center gap-4">
                <Medal tier={tier.id} earned={got > 0} size={48} />
                <div><div className="display text-[28px] tabular">{got}<span className="text-subtle text-lg">/{all.length}</span></div><div className="eyebrow text-[11px] text-subtle">{t(tier.label)}</div></div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-1.5 p-1 rounded-full bg-white/6 border border-white/10" role="group">
          {(['all', 'earned', 'pending'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={`h-10 px-5 rounded-full font-bold text-sm ${filter === f ? 'bg-white text-bg' : 'text-muted hover:text-white'}`}>{t(f === 'all' ? 'Todos' : f === 'earned' ? 'Ganados' : 'Pendientes')}</button>
          ))}
        </div>
      </div>
      <div className="mt-8 space-y-10">
        {TGROUPS.map((g) => {
          const list = shown.filter((x) => x.group === g.id);
          if (!list.length) return null;
          return (
            <section key={g.id}>
              <h2 className="font-extrabold text-xl mb-4">{t(g.label)} <span className="text-subtle">· {list.length}</span></h2>
              <div className="grid grid-cols-3 gap-3">
                {list.map((x) => {
                  const hide = shield && x.spoiler && !x.earnedAt;
                  return (
                    <div key={x.id} className={`card p-4 flex items-center gap-4 ${x.earnedAt ? '' : 'bg-white/3'}`}>
                      <Medal tier={x.tier} earned={Boolean(x.earnedAt)} size={44} />
                      <div className="flex-1 min-w-0">
                        <div className={`font-extrabold ${x.earnedAt ? '' : 'text-muted'}`}>{x.name}</div>
                        <div className="text-sm text-subtle line-clamp-2">{hide ? <span className="inline-flex items-center gap-2"><span className="inline-block w-16 h-2.5 rounded bg-white/15" />{t('Oculto para evitar spoilers')}</span> : t(x.desc)}</div>
                      </div>
                      {x.earnedAt && <span className="text-xs text-mint font-bold shrink-0">{shortDate(x.earnedAt, lang)}</span>}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <Note>{t('Ninguno se puede perder. El platino, Vice Got a Price!, pide todos los demás.')}</Note>
    </>
  );
}

const SWATCH: Record<string, string> = { 'Rosa atardecer': '#FF8FB8', Turquesa: '#3FD0C9', 'Blanco perla': '#F3EEF5', 'Negro mate': '#26202B', 'Naranja mango': '#FF9A3D' };

function GarageSection({ trophies }: { trophies: Trophy[] }) {
  const { t } = useApp();
  const garage = api.get<GarageEntry[]>('/me/garage');
  const vehicles = api.get<Vehicle[]>('/vehicles');
  const properties = api.get<Property[]>('/properties');
  const regions = api.get<Region[]>('/map/regions');
  const places = api.get<Place[]>('/map/places');
  const vehicle = (id: string) => vehicles.find((v) => v.id === id)!;
  const garages = properties.filter((p) => p.kind === 'garage');
  const homes = properties.filter((p) => p.kind !== 'garage');
  const owned = garages.filter((g) => g.owned).length;
  const littleBoxes = trophies.find((x) => x.id === 'little-boxes')!;
  const ultimate = vehicles.filter((v) => v.edition === 'ultimate');
  const regionName = (id: string) => regions.find((r) => r.id === id)!.name;

  return (
    <>
      <div className="grid grid-cols-3 gap-5">
        {garage.map((g, i) => {
          const v = vehicle(g.vehicleId), paint = SWATCH[g.color] ?? '#FFAD36';
          return (
            <Reveal key={g.vehicleId} delay={i * 60} className="lift card overflow-hidden">
              <div className="relative h-44 grid place-items-center" style={{ background: `radial-gradient(80% 90% at 50% 100%, ${paint}55, transparent), linear-gradient(#2a1c36, #1a1220)` }}>
                <CarArt paint={paint} />
                {g.favorite && <span className="absolute top-4 right-4"><Pill tone="amber">{t('Favorito')}</Pill></span>}
              </div>
              <div className="p-5">
                {v.make && <div className="eyebrow text-[11px] text-subtle">{v.make}</div>}
                <div className="flex items-end justify-between gap-3"><div className="display text-[28px]">{v.model}</div><Pill>{t(v.class)}</Pill></div>
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="h-7 px-3 rounded-full border text-[12px] font-extrabold grid place-items-center" style={{ borderColor: WHO_COLOR[g.owner], color: WHO_COLOR[g.owner] }}>{WHO_NAME[g.owner]}</span>
                  <span className="h-7 px-3 rounded-full bg-white/8 text-[12px] font-bold inline-flex items-center gap-1.5"><span className="size-3 rounded-full" style={{ background: paint }} />{t(g.color)}</span>
                  {g.mods.map((m) => <span key={m} className="h-7 px-3 rounded-full bg-white/8 text-[12px] font-bold grid place-items-center">{t(m)}</span>)}
                </div>
                <div className="text-sm text-subtle mt-4">{t('Guardado en {a}', { a: t(places.find((x) => x.id === g.storedAt)?.name ?? g.storedAt) })}</div>
              </div>
            </Reveal>
          );
        })}
        {ultimate.map((v) => (
          <div key={v.id} className="card border-dashed p-6 flex flex-col justify-center opacity-70">
            <Icon name="lock" className="size-7 text-subtle" />
            <div className="display text-[26px] mt-3">{v.make ? `${v.make} ` : ''}{v.model}</div>
            <p className="text-subtle mt-2">{t('Viene con la edición Ultimate. Tu partida es Estándar.')}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_1.2fr] gap-6 mt-12">
        <div>
          <h2 className="display text-[34px]">{t('Propiedades')}</h2>
          <div className="space-y-3 mt-5">
            {homes.map((h) => (
              <div key={h.id} className="card p-5 flex items-center gap-4">
                <span className="size-11 rounded-full grid place-items-center bg-pink/15 text-pink"><Icon name="home" /></span>
                <div className="flex-1"><div className="font-extrabold">{t(h.name)}</div><div className="text-sm text-subtle">{t(h.kind === 'home' ? 'Casa' : 'Escondite')} · {regionName(h.region)}</div></div>
                {h.owned && <Pill tone="green">{t('Tuya')}</Pill>}
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <Medal tier={littleBoxes.tier} earned={Boolean(littleBoxes.earnedAt)} size={52} />
            <div className="flex-1"><div className="font-extrabold text-xl">{t('Garajes: {a} de {b}', { a: owned, b: garages.length })}</div><div className="text-sm text-subtle">{t('Compra los 8 para el trofeo Little Boxes.')}</div></div>
          </div>
          <Progress value={owned / garages.length} height={8} className="mt-4" />
          <div className="grid grid-cols-2 gap-2 mt-5">
            {garages.map((g) => (
              <div key={g.id} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl ${g.owned ? 'bg-mint/10' : 'bg-white/4'}`}>
                <span className="size-2.5 rounded-full" style={{ background: REGION_COLOR[g.region] }} />
                <span className={`flex-1 text-sm font-bold ${g.owned ? '' : 'text-subtle'}`}>{t(g.name)}</span>
                {g.owned && <Icon name="check" className="size-4 text-mint" />}
              </div>
            ))}
          </div>
          <p className="text-xs text-subtle mt-4">{t('Las ubicaciones de los garajes son ilustrativas.')}</p>
        </div>
      </div>
    </>
  );
}

/** A side view of a generic sports car, tinted with its paint. Original drawing, no real model. */
function CarArt({ paint }: { paint: string }) {
  return (
    <svg viewBox="0 0 240 90" className="w-[78%] drop-shadow-[0_18px_20px_rgb(0_0_0/0.5)]" aria-hidden>
      <ellipse cx="120" cy="80" rx="104" ry="6" fill="#000" opacity="0.4" />
      <path d="M14 62c0-8 4-14 14-16l34-6c14-12 30-20 56-20 22 0 38 6 54 18l38 6c10 2 16 8 16 16v6H14z" fill={paint} />
      <path d="M70 40c12-9 26-14 46-14 17 0 30 4 42 12z" fill="#1a1220" opacity="0.85" />
      <path d="M118 26v14" stroke={paint} strokeWidth="3" />
      <path d="M20 58h200" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" />
      {[62, 182].map((x) => <g key={x}><circle cx={x} cy="68" r="15" fill="#140d18" /><circle cx={x} cy="68" r="8" fill="#5a4a66" /><circle cx={x} cy="68" r="3" fill="#1a1220" /></g>)}
      <path d="M220 54h8M14 56h-4" stroke="#FFE3B0" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
