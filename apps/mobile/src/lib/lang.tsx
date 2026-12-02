// Language of the demo. Spanish is the source text; t() from @leonida/i18n gives English.
// The web build reads ?lang= (kept by the portable boot script) and remembers the choice.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { t as translate } from '@leonida/i18n';

export type Lang = 'es' | 'en';
const KEY = 'leonida-lang';

function initial(): Lang {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return 'es';
  const w = window as unknown as { __LEONIDA_LANG?: string };
  const fromUrl = w.__LEONIDA_LANG ?? /[?&]lang=(es|en)/.exec(window.location.search)?.[1];
  if (fromUrl === 'en' || fromUrl === 'es') return fromUrl;
  try { return window.localStorage.getItem(KEY) === 'en' ? 'en' : 'es'; } catch { return 'es'; }
}

type T = (s: string, vars?: Record<string, string | number>) => string;
interface LangCtx { lang: Lang; setLang: (l: Lang) => void; t: T }
const Ctx = createContext<LangCtx>({ lang: 'es', setLang: () => {}, t: (s) => s });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(initial);
  const setLang = useCallback((l: Lang) => {
    set(l);
    if (Platform.OS === 'web') {
      try { window.localStorage.setItem(KEY, l); document.documentElement.lang = l; } catch {}
    }
  }, []);
  const t = useCallback<T>((s, vars) => translate(s, lang, vars), [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;
