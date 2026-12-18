// The desktop site: a sticky nav with a sliding underline, the demo clock, Spanish/English, the player,
// and the five sections of the app. The hero pages run under the nav; the rest start below it.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { api, type Player } from './lib/api';
import { AppProvider, useApp } from './lib/app';
import { Comunidad } from './pages/Comunidad';
import { Historia } from './pages/Historia';
import { Inicio } from './pages/Inicio';
import { Mapa } from './pages/Mapa';
import { Noticias } from './pages/Noticias';

const TABS = [['inicio', 'Inicio'], ['noticias', 'Noticias'], ['mapa', 'Mapa'], ['historia', 'Mi historia'], ['comunidad', 'Comunidad']] as const;

export function App() {
  return <AppProvider><Shell /></AppProvider>;
}

function Shell() {
  const { route, t } = useApp();
  const page = route[0];
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] bg-amber text-on-amber px-3 py-2 rounded">{t('Saltar al contenido')}</a>
      <Nav />
      <main id="main" key={route.join('/')} className="flex-1 animate-rise">
        {page === 'noticias' ? <Noticias id={route[1]} />
          : page === 'mapa' ? <Mapa region={route[1]} point={route[1] === 'punto' ? route[2] : undefined} />
          : page === 'historia' ? <Historia tab={route[1]} mission={route[2]} />
          : page === 'comunidad' ? <Comunidad />
          : <Inicio />}
      </main>
      <Footer />
    </div>
  );
}

function Nav() {
  const { route, now, setNow, moments, lang, setLang, t } = useApp();
  const me = api.get<Player>('/me');
  const [scrolled, setScrolled] = useState(false);
  const links = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const active = TABS.some(([k]) => k === route[0]) ? route[0] : 'inicio';

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useLayoutEffect(() => {
    const place = () => { const a = links.current[active]; if (a) setBar({ left: a.offsetLeft + 14, width: a.offsetWidth - 28 }); };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active, lang]);

  return (
    <header className={`sticky top-0 z-50 transition-[background,backdrop-filter,border-color] duration-300 border-b ${scrolled ? 'bg-[#1a1220]/80 backdrop-blur-xl border-white/10' : 'bg-gradient-to-b from-[#1a1220]/70 to-transparent border-transparent'}`}>
      <div className="max-w-[1440px] mx-auto px-10 h-[76px] flex items-center gap-8">
        <a href="#/inicio" className="group flex items-center gap-3 shrink-0" aria-label={`Leonida Companion, ${t('Inicio')}`}>
          <Seal />
          <span className="display text-[22px] leading-none">Leonida <span className="sunset-text">Companion</span></span>
        </a>
        <nav className="relative flex items-center h-full" aria-label={t('Secciones')}>
          {TABS.map(([k, label]) => (
            <a key={k} ref={(el) => { links.current[k] = el; }} href={`#/${k}`} aria-current={k === active ? 'page' : undefined}
              className={`px-3.5 h-full flex items-center whitespace-nowrap font-bold text-[15px] transition-colors ${k === active ? 'text-white' : 'text-subtle hover:text-white'}`}>{t(label)}</a>
          ))}
          <span className="absolute bottom-3 h-[3px] rounded-full bg-gradient-to-r from-pink to-amber transition-all duration-500 ease-[cubic-bezier(.2,.7,.2,1)]" style={{ left: bar.left, width: bar.width }} />
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <label className="flex items-center gap-2 text-subtle">
            <span className="eyebrow text-[11px] whitespace-nowrap max-[1380px]:hidden">{t('Reloj de demo')}</span>
            <select value={now} onChange={(e) => setNow(e.target.value)}
              className="h-10 rounded-full bg-white/8 border border-white/15 text-white text-sm font-semibold px-4 hover:border-white/35 focus:border-amber outline-none cursor-pointer">
              {moments.map((m) => <option key={m.at} value={m.at} className="bg-surface">{t(m.label)}</option>)}
            </select>
          </label>
          <div role="group" aria-label={t('Idioma')} className="flex rounded-full bg-white/8 border border-white/15 p-[3px]">
            {(['es', 'en'] as const).map((l) => (
              <button key={l} lang={l} aria-pressed={l === lang} onClick={() => setLang(l)} title={l === 'es' ? 'Español' : 'English'}
                className={`h-8 min-w-10 px-2.5 rounded-full text-[12px] font-extrabold tracking-wider transition-colors ${l === lang ? 'bg-white text-bg' : 'text-subtle hover:text-white'}`}>{l.toUpperCase()}</button>
            ))}
          </div>
          <a href="#/historia" className="group flex items-center gap-3 pl-4 ml-1 border-l border-white/15">
            <span className="size-10 grid place-items-center rounded-full bg-gradient-to-br from-pink to-amber text-bg font-black italic transition-transform group-hover:scale-105">NG</span>
            <span className="leading-tight max-[1240px]:hidden">
              <span className="block font-bold whitespace-nowrap">{me.gamertag}</span>
              <span className="block text-xs text-subtle whitespace-nowrap">{me.platform} · {me.storyPercent}%</span>
            </span>
          </a>
        </div>
      </div>
    </header>
  );
}

/** The app's own seal: a sun setting behind two palms, in a ring. Original, not the game's logo. */
function Seal() {
  return (
    <svg viewBox="0 0 40 40" className="size-10 transition-transform duration-700 group-hover:rotate-[-8deg]" aria-hidden>
      <defs><linearGradient id="seal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF8FB8" /><stop offset="1" stopColor="#FFAD36" /></linearGradient></defs>
      <circle cx="20" cy="20" r="18.5" fill="#1a1220" stroke="url(#seal)" strokeWidth="2" />
      <circle cx="20" cy="23" r="9" fill="url(#seal)" />
      <path d="M8 25h24M10 28h20M13 31h14" stroke="#1a1220" strokeWidth="1.6" />
      <path d="M27 31c0-6 .5-10 2-14m0 0c-2-2-5-2-7-.5m7 .5c2-2 5-1.5 6.5 0M29 17c-.5-2.5-2.5-4-4.5-4.5M29 17c1-2.5 3-3.5 5-3" stroke="#1a1220" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Footer() {
  const { t } = useApp();
  return (
    <footer className="mt-24 border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-10 py-10 flex items-start justify-between gap-10 text-sm text-subtle">
        <div className="max-w-2xl">
          <div className="display text-white text-xl mb-2">Leonida <span className="sunset-text">Companion</span></div>
          <p>{t('Concepto no oficial')}. {t('No está afiliado con Rockstar Games ni con Take-Two Interactive. Los datos del juego vienen de Rockstar y de guías públicas; tu partida, la comunidad y Online son de demo.')}</p>
        </div>
        <p className="shrink-0 text-right">{t('Arte y sello hechos con código. Mapa: gtadb.org (CC BY 4.0). Ubicaciones: gta6map.io.')}<br />{t('Sin logos, capturas, fuentes ni íconos del juego.')}</p>
      </div>
    </footer>
  );
}
