// Inicio: the live sunset hero with where the story stands, Jason and Lucia side by side, the numbers of the
// save, what is left to find per region, the latest news, starter guides, Online and a sponsor.
import { useState } from 'react';
import { api, type Home, type Mission, type NewsItem, type Region } from '../lib/api';
import { useApp } from '../lib/app';
import { ART, NEWS_KIND, newsArt, REGION_COLOR } from '../lib/content';
import { FEEDBACK_URL } from '../lib/feedback';
import { ago, money } from '../lib/format';
import { Button, CountUp, Icon, Pill, Reveal, Ring, SectionHead, SponsorAd } from '../ui/bits';
import { HeroScene } from '../ui/HeroScene';

export function Inicio() {
  const { now, t } = useApp();
  const home = api.get<Home>('/home', { at: now });
  const regions = api.get<Region[]>('/map/regions');
  const missions = api.get<Mission[]>('/story/missions');
  const news = api.get<NewsItem[]>('/news', { at: now });
  const guides = news.filter((n) => n.kind === 'guide').reverse().slice(0, 4);
  const latest = news.filter((n) => n.id !== home.featured.id && n.kind !== 'guide').slice(0, 3);
  const region = (id: string) => regions.find((r) => r.id === id)!;
  const { player: p, currentMission: m, online } = home;
  const done = missions.filter((x) => x.status === 'done').length;
  const who = m.who === 'duo' ? 'Jason & Lucia' : m.who === 'jason' ? 'Jason' : 'Lucia';

  return (
    <>
      <section className="relative -mt-[76px] h-[min(860px,100vh)] min-h-[680px] overflow-hidden">
        <HeroScene />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1220]/85 via-[#1a1220]/35 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#1a1220] to-transparent pointer-events-none" />
        <div className="relative h-full max-w-[1440px] mx-auto px-10 flex items-center pt-[76px] pointer-events-none">
          <div className="max-w-[640px] pointer-events-auto">
            <div className="eyebrow text-amber animate-rise">{t('Sigue donde te quedaste')}</div>
            <h1 className="display text-[clamp(64px,7.4vw,112px)] mt-4 sunset-text animate-rise [animation-delay:80ms] drop-shadow-[0_6px_30px_rgb(26_18_32/0.4)]">{t(m.title)}</h1>
            <div className="flex items-center gap-3 mt-5 text-lg font-bold text-muted animate-rise [animation-delay:160ms]">
              <span>{t('Cap. {a}', { a: m.chapter })} · {t(home.chapterTitle)}</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="pin" className="size-4" />{region(m.region).name}</span>
            </div>
            <div className="flex items-center gap-6 mt-9 animate-rise [animation-delay:240ms]">
              <Ring value={p.storyPercent / 100} size={112} stroke={10} label={t('Historia')} />
              <div className="space-y-3">
                <div className="font-extrabold tracking-wide">{who} · {t('Misión {a} de {b}', { a: done + 1, b: missions.length })}</div>
                <div className="flex gap-3">
                  <Button href="#/historia">{t('Continuar historia')}<Icon name="arrow" className="size-4" /></Button>
                  <Button href="#/mapa" tone="ghost"><Icon name="map" className="size-4" />{t('Abrir el mapa')}</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="relative max-w-[1440px] mx-auto px-10 -mt-24 space-y-24">
        <Reveal className="grid grid-cols-[1fr_1fr_1.1fr] gap-5">
          <Protagonist name="Jason" tint="#FFAD36" amount={p.money.jason} stars={p.stats.jason.wantedMaxStars} km={p.stats.jason.distanceKm} />
          <Protagonist name="Lucia" tint="#FF8FB8" amount={p.money.lucia} stars={p.stats.lucia.wantedMaxStars} km={p.stats.lucia.distanceKm} />
          <div className="card glass p-6 grid grid-cols-2 gap-x-6 gap-y-5">
            <Stat icon="clock" value={p.playtimeHours} format={(n) => `${Math.round(n)} h`} label={t('Jugado')} />
            <Stat icon="check" value={done} format={(n) => `${Math.round(n)}/${missions.length}`} label={t('Misiones')} />
            <Stat icon="trophy" value={p.trophies.earned} format={(n) => `${Math.round(n)}/${p.trophies.total}`} label={t('Trofeos')} href="#/historia/trophies" />
            <Stat icon="star" value={p.completionPercent} format={(n) => `${Math.round(n)}%`} label="100%" href="#/historia/completion" />
          </div>
        </Reveal>

        {home.toFind.length > 0 && (
          <Reveal as="section">
            <SectionHead title={t('Te falta por encontrar')} action={t('Abrir el mapa')} href="#/mapa" />
            <div className="grid grid-cols-3 gap-5">
              {home.toFind.map((f, i) => {
                const r = region(f.region);
                return (
                  <a key={f.region} href={`#/mapa/${f.region}`} className="lift zoom group relative h-[230px] rounded-[24px] overflow-hidden border border-white/10" style={{ transitionDelay: `${i * 40}ms` }}>
                    <img src={ART[f.region]} alt="" className="absolute inset-0 size-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] via-[#1a1220]/30 to-transparent" />
                    <div className="absolute top-4 left-4"><Pill tone="glass">{t(r.kind)}</Pill></div>
                    <div className="absolute left-5 right-5 bottom-4 flex items-end justify-between">
                      <div>
                        <div className="display text-[30px]">{r.name}</div>
                        <div className="font-extrabold mt-1" style={{ color: REGION_COLOR[f.region] }}>{t('Faltan {a}', { a: f.left })}</div>
                      </div>
                      <span className="size-11 grid place-items-center rounded-full bg-white/15 backdrop-blur group-hover:bg-amber group-hover:text-on-amber transition-colors"><Icon name="arrow" className="size-5" /></span>
                    </div>
                  </a>
                );
              })}
            </div>
          </Reveal>
        )}

        <Reveal as="section">
          <SectionHead title={t('Lo último')} action={t('Ver todo')} href="#/noticias" />
          <div className="grid grid-cols-[1.6fr_1fr] gap-5">
            <a href={`#/noticias/${home.featured.id}`} className="lift zoom group relative h-[460px] rounded-[28px] overflow-hidden border border-white/10">
              <img src={newsArt(home.featured)} alt="" className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] via-[#1a1220]/40 to-transparent" />
              <div className="absolute top-5 left-5 flex gap-2"><Pill tone="pink">{t('Destacada')}</Pill><Pill tone="glass">{t(NEWS_KIND[home.featured.kind].label)}</Pill></div>
              <div className="absolute left-8 right-8 bottom-7">
                <h3 className="display text-[44px] max-w-2xl">{t(home.featured.title)}</h3>
                <p className="text-muted text-lg mt-3 max-w-2xl line-clamp-2">{t(home.featured.summary)}</p>
                <div className="text-subtle font-bold text-sm mt-3">{ago(home.featured.publishedAt, now, t)}</div>
              </div>
            </a>
            <div className="flex flex-col gap-4">
              {latest.map((n) => (
                <a key={n.id} href={`#/noticias/${n.id}`} className="lift zoom group flex-1 flex gap-4 p-3 card hover:bg-white/8">
                  <div className="w-36 shrink-0 rounded-2xl overflow-hidden"><img src={newsArt(n)} alt="" className="size-full object-cover" /></div>
                  <div className="py-1 pr-2 min-w-0">
                    <div className="eyebrow text-[10.5px]" style={{ color: NEWS_KIND[n.kind].tint }}>{t(NEWS_KIND[n.kind].label)}</div>
                    <div className="font-extrabold text-[17px] leading-snug mt-1 line-clamp-2 group-hover:text-amber transition-colors">{t(n.title)}</div>
                    <div className="text-subtle text-sm mt-1.5">{ago(n.publishedAt, now, t)}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        {guides.length > 0 && (
          <Reveal as="section">
            <SectionHead title={t('Guías para empezar')} />
            <div className="grid grid-cols-4 gap-5">
              {guides.map((g) => (
                <a key={g.id} href={`#/noticias/${g.id}`} className="lift group p-6 rounded-[22px] bg-mint/8 border border-mint/25 hover:border-mint/60">
                  <span className="size-10 grid place-items-center rounded-xl bg-mint/15 text-mint"><Icon name="news" /></span>
                  <div className="display text-[22px] mt-5 leading-[1.05]">{t(g.title)}</div>
                  <p className="text-muted text-[14.5px] mt-3 line-clamp-3">{t(g.summary)}</p>
                </a>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal as="section"><OnlineBanner live={online.live} /></Reveal>
        <Reveal as="section">
          <a href={FEEDBACK_URL} target="_blank" rel="noopener" className="lift group flex items-center gap-6 p-7 rounded-[22px] bg-amber/10 border border-amber/35 hover:border-amber/70">
            <span className="size-12 grid place-items-center rounded-2xl bg-amber/15 text-amber shrink-0"><Icon name="chat" /></span>
            <span className="flex-1">
              <span className="display text-[26px] leading-[1.05] block">{t('¿Qué te parece la app?')}</span>
              <span className="text-muted text-[15px] mt-1.5 block">{t('Encuesta de 1 minuto: 3 preguntas, en español o inglés.')}</span>
            </span>
            <span className="inline-flex items-center gap-2 font-extrabold text-amber">{t('Danos tu opinión')}<Icon name="link" className="size-4" /></span>
          </a>
        </Reveal>
        <Reveal><SponsorAd sponsor={home.sponsor} /></Reveal>
      </div>
    </>
  );
}

export function OnlineBanner({ live, announced, day }: { live: boolean; announced?: boolean; day?: string }) {
  const { t } = useApp();
  const [notify, setNotify] = useState(false);
  return (
    <div className="relative h-[380px] rounded-[30px] overflow-hidden border border-pink/40 zoom">
      <img src={ART.online} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#1a1220]/90 via-[#1a1220]/40 to-transparent" />
      <div className="absolute left-12 top-1/2 -translate-y-1/2 max-w-2xl">
        <Pill tone="pink">{live ? t('Online ya disponible') : t('Online, próximamente')}</Pill>
        <div className="display text-[68px] mt-4 sunset-text whitespace-nowrap">ONLINE · LEONIDA</div>
        <p className="text-muted text-lg mt-3">
          {live ? t('Crews, negocios compartidos y eventos semanales. Esta parte de la demo es hipotética.')
            : announced && day ? t('Llega el {a}. Esta fecha es hipotética, solo para la demo.', { a: day })
            : t('Rockstar no ha anunciado fecha. Te avisamos en cuanto haya noticias.')}
        </p>
        <div className="mt-6">
          {live ? <Button href="#/comunidad">{t('Ver Online')}<Icon name="arrow" className="size-4" /></Button>
            : notify ? <Pill tone="green"><Icon name="check" className="size-4" />{t('Te avisaremos')}</Pill>
            : <Button onClick={() => setNotify(true)}><Icon name="bell" className="size-4" />{t('Avísame cuando llegue')}</Button>}
        </div>
      </div>
    </div>
  );
}

function Protagonist({ name, tint, amount, stars, km }: { name: string; tint: string; amount: number; stars: number; km: number }) {
  const { t } = useApp();
  return (
    <div className="relative min-h-[220px] h-full rounded-[24px] overflow-hidden border glass" style={{ borderColor: `${tint}55`, background: `linear-gradient(150deg, ${tint}55, ${tint}05 70%), rgb(26 18 32 / 0.6)` }}>
      <div className="absolute right-8 top-1/2 -translate-y-1/2 display text-[190px] opacity-[0.14] select-none" style={{ color: tint }} aria-hidden>{name[0]}</div>
      <div className="relative h-full p-6 flex flex-col justify-between">
        <div>
          <div className="display text-[30px]" style={{ color: tint }}>{name}</div>
          <div className="flex gap-1 mt-2" aria-label={`${stars} ${t('Estrellas máx.')}`}>
            {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ color: i < stars ? tint : 'rgb(255 255 255 / 0.18)' }}><Icon name="star" fill className="size-4" /></span>)}
          </div>
        </div>
        <div>
          <CountUp value={amount} format={money} className="display text-[44px]" />
          <div className="text-subtle font-bold text-sm mt-1">{t('Dinero')} · {km} km</div>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, value, format, label, href }: { icon: 'clock' | 'check' | 'trophy' | 'star'; value: number; format: (n: number) => string; label: string; href?: string }) {
  const body = (
    <>
      <Icon name={icon} className="size-5 text-amber" />
      <CountUp value={value} format={format} className="block display text-[34px] mt-2" />
      <div className="eyebrow text-[11px] text-subtle mt-1">{label}</div>
    </>
  );
  return href ? <a href={href} className="block rounded-xl hover:bg-white/5 -m-2 p-2 transition-colors">{body}</a> : <div>{body}</div>;
}
