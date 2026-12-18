// Noticias: every story published up to the demo clock, filtered by kind, and one story in full.
import { useState } from 'react';
import { api, type NewsItem, type NewsKind } from '../lib/api';
import { useApp } from '../lib/app';
import { NEWS_KIND, newsArt } from '../lib/content';
import { ago, longDate } from '../lib/format';
import { Icon, Pill, Reveal } from '../ui/bits';

export function Noticias({ id }: { id?: string }) {
  return id ? <Article id={id} /> : <List />;
}

function List() {
  const { now, t } = useApp();
  const all = api.get<NewsItem[]>('/news', { at: now });
  const kinds = (Object.keys(NEWS_KIND) as NewsKind[]).filter((k) => all.some((n) => n.kind === k));
  const [kind, setKind] = useState<NewsKind>();
  const shown = all.filter((n) => !kind || n.kind === kind);
  const [lead, ...rest] = shown;

  return (
    <div className="max-w-[1440px] mx-auto px-10 pt-14">
      <div className="flex items-end justify-between gap-8">
        <div>
          <div className="eyebrow text-amber">{t('{a} historias', { a: all.length })}</div>
          <h1 className="display text-[88px] mt-3 sunset-text">{t('Noticias')}</h1>
        </div>
        <div className="flex flex-wrap gap-2 pb-3" role="group" aria-label={t('Filtrar')}>
          {[undefined, ...kinds].map((k) => (
            <button key={k ?? 'all'} onClick={() => setKind(k)} aria-pressed={kind === k}
              className={`h-10 px-5 rounded-full font-bold text-sm transition-colors border ${kind === k ? 'bg-white text-bg border-white' : 'border-white/15 text-muted hover:text-white hover:border-white/40'}`}>
              {k ? t(NEWS_KIND[k].label) : t('Todas')}
            </button>
          ))}
        </div>
      </div>

      {lead && (
        <a key={lead.id} href={`#/noticias/${lead.id}`} className="lift zoom group mt-10 grid grid-cols-[1.35fr_1fr] rounded-[30px] overflow-hidden border border-white/10 bg-white/4 animate-rise">
          <div className="relative h-[440px] overflow-hidden"><img src={newsArt(lead)} alt="" className="absolute inset-0 size-full object-cover" /></div>
          <div className="p-10 flex flex-col justify-center">
            <div className="flex gap-2"><Pill tone="pink">{t('Destacada')}</Pill><Pill>{t(NEWS_KIND[lead.kind].label)}</Pill></div>
            <h2 className="display text-[46px] mt-5 group-hover:text-amber transition-colors">{t(lead.title)}</h2>
            <p className="text-muted text-lg mt-4">{t(lead.summary)}</p>
            <div className="text-subtle font-bold text-sm mt-5">{ago(lead.publishedAt, now, t)}</div>
          </div>
        </a>
      )}

      <div className="grid grid-cols-3 gap-6 mt-6">
        {rest.map((n, i) => (
          <Reveal key={n.id} delay={(i % 3) * 70}>
            <a href={`#/noticias/${n.id}`} className="lift zoom group block h-full rounded-[24px] overflow-hidden card hover:bg-white/8">
              <div className="h-52 overflow-hidden"><img src={newsArt(n)} alt="" className="size-full object-cover" /></div>
              <div className="p-6">
                <div className="eyebrow text-[11px]" style={{ color: NEWS_KIND[n.kind].tint }}>{t(NEWS_KIND[n.kind].label)}</div>
                <h3 className="font-extrabold text-[21px] leading-snug mt-2 group-hover:text-amber transition-colors">{t(n.title)}</h3>
                <p className="text-muted mt-2 line-clamp-3">{t(n.summary)}</p>
                <div className="text-subtle text-sm font-bold mt-4">{ago(n.publishedAt, now, t)}</div>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function Article({ id }: { id: string }) {
  const { now, lang, t } = useApp();
  const n = api.find<NewsItem>(`/news/${id}`, { at: now });
  const more = api.get<NewsItem[]>('/news', { at: now }).filter((x) => x.id !== id).slice(0, 4);
  if (!n) {
    return (
      <div className="max-w-3xl mx-auto px-10 py-32 text-center">
        <p className="text-xl text-muted">{t('Esta noticia todavía no existe en este momento de la demo.')}</p>
        <a href="#/noticias" className="inline-flex items-center gap-2 mt-6 font-bold text-amber"><Icon name="back" className="size-4" />{t('Volver')}</a>
      </div>
    );
  }
  return (
    <>
      <section className="relative -mt-[76px] h-[560px] overflow-hidden">
        <img src={newsArt(n)} alt="" className="absolute inset-0 size-full object-cover scale-105 animate-fade" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] via-[#1a1220]/50 to-[#1a1220]/20" />
        <div className="relative h-full max-w-[1100px] mx-auto px-10 flex flex-col justify-end pb-14">
          <a href="#/noticias" className="inline-flex items-center gap-2 font-bold text-muted hover:text-white w-fit mb-6"><Icon name="back" className="size-4" />{t('Noticias')}</a>
          <Pill tone="glass" className="w-fit">{t(NEWS_KIND[n.kind].label)}</Pill>
          <h1 className="display text-[68px] mt-4 max-w-4xl">{t(n.title)}</h1>
          <div className="text-muted font-bold mt-4">{longDate(n.publishedAt, lang)}</div>
        </div>
      </section>
      <div className="max-w-[1100px] mx-auto px-10 grid grid-cols-[1fr_300px] gap-16 mt-12">
        <article>
          <p className="text-[22px] leading-relaxed text-white font-semibold">{t(n.summary)}</p>
          {n.body.map((b, i) => <p key={i} className="text-[18px] leading-[1.75] text-muted mt-6">{t(b)}</p>)}
        </article>
        <aside>
          <div className="eyebrow text-subtle mb-4">{t('Más noticias')}</div>
          <div className="space-y-4">
            {more.map((m) => (
              <a key={m.id} href={`#/noticias/${m.id}`} className="group block">
                <div className="h-32 rounded-2xl overflow-hidden zoom"><img src={newsArt(m)} alt="" className="size-full object-cover" /></div>
                <div className="font-bold mt-2 leading-snug group-hover:text-amber transition-colors">{t(m.title)}</div>
              </a>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
