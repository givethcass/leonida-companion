// Hash routing, the demo clock and the language. Every page reads `now` and passes it to the API as `at`,
// like the mobile app, so the three demo moments change the whole site.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { t as translate } from '@leonida/i18n';
import { api, type DemoMoment } from './api';

export type Lang = 'es' | 'en';
type T = (s: string, vars?: Record<string, string | number>) => string;
interface AppState {
  route: string[]; go: (path: string) => void;
  now: string; moment: DemoMoment; moments: DemoMoment[]; setNow: (iso: string) => void;
  lang: Lang; setLang: (l: Lang) => void; t: T;
}

const KEY = 'leonida-lang';
const MOMENTS = api.get<DemoMoment[]>('/clock');
const TODAY = MOMENTS.find((m) => m.id === 'today')!;
const read = () => (location.hash.replace(/^#\/?/, '') || 'inicio').split('/').filter(Boolean);

function initialLang(): Lang {
  const q = /[?&]lang=(es|en)/.exec(location.search)?.[1];
  if (q === 'es' || q === 'en') return q;
  try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'es'; } catch { return 'es'; }
}

const Ctx = createContext<AppState>(null!);

export function AppProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState(read);
  const [now, setNow] = useState(TODAY.at);
  const [lang, set] = useState<Lang>(initialLang);

  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const apply = useCallback((l: Lang) => {
    set(l);
    document.documentElement.lang = l;
    try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
  }, []);
  // Inside the demo's device switcher, a change here tells the switcher, which brings the other devices along;
  // a change there arrives as a message and is applied without echoing it back.
  const setLang = useCallback((l: Lang) => {
    apply(l);
    if (window.parent !== window) window.parent.postMessage({ type: 'leonida-lang', lang: l }, '*');
  }, [apply]);
  useEffect(() => {
    document.documentElement.lang = lang;
    const on = (e: MessageEvent) => {
      if (e.source === window.parent && e.data?.type === 'leonida-lang' && (e.data.lang === 'es' || e.data.lang === 'en')) apply(e.data.lang);
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [apply, lang]);

  const t = useCallback<T>((s, vars) => translate(s, lang, vars), [lang]);
  const value = useMemo<AppState>(() => ({
    route, go: (p) => { location.hash = `/${p}`; },
    now, setNow, moments: MOMENTS, moment: MOMENTS.find((m) => m.at === now) ?? TODAY,
    lang, setLang, t,
  }), [route, now, lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;
