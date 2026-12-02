type T = (s: string, v?: Record<string, string | number>) => string;

export const money = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}K` : `$${n}`);
export const fullMoney = (n: number, lang: string) => `$${n.toLocaleString(lang === 'en' ? 'en-US' : 'es-MX')}`;
export const num = (n: number, lang: string) => n.toLocaleString(lang === 'en' ? 'en-US' : 'es-MX');

/** "Hoy", "Ayer" or "Hace N días", relative to the demo clock. */
export const ago = (iso: string, now: string, t: T) => {
  const d = Math.floor((Date.parse(now) - Date.parse(iso)) / 864e5);
  return d <= 0 ? t('Hoy') : d === 1 ? t('Ayer') : t('Hace {a} días', { a: d });
};

export const longDate = (iso: string, lang: string) =>
  new Date(iso).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' });
export const shortDate = (iso: string, lang: string) =>
  new Date(iso).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', timeZone: 'America/Mexico_City' });

/** 412000 → "412K", 1250000 → "1.3M". */
export const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}K` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : `${n}`);
