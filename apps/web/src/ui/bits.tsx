// Small pieces shared by every page: reveal on scroll, counters, rings, bars, pills, section heads,
// icons, the who-plays badge and the sponsor banner.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Protagonist, Sponsor } from '../lib/api';
import { useT } from '../lib/app';
import { SPONSOR_COLOR, WHO_COLOR, WHO_NAME } from '../lib/content';

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Rises into view the first time it is scrolled to. */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div', style }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section'; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} data-reveal className={className} style={{ transitionDelay: `${delay}ms`, ...style }}>{children}</Tag>;
}

/** Counts up to a value once visible. */
export function CountUp({ value, format = (n) => String(Math.round(n)), className }: { value: number; format?: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(reduced() ? value : 0);
  useEffect(() => {
    if (reduced()) { setShown(value); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / 1100);
        setShown(value * (1 - (1 - k) ** 3));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(ref.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref} className={`tabular ${className ?? ''}`}>{format(shown)}</span>;
}

/** A progress ring with the sunset gradient. */
export function Ring({ value, size = 120, stroke = 10, label, children }: { value: number; size?: number; stroke?: number; label?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const id = `ring${size}${stroke}`;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF6FAE" /><stop offset="1" stopColor="#FFAD36" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value)} style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        {children ?? (
          <div>
            <div className="display tabular" style={{ fontSize: size * 0.26 }}>{Math.round(value * 100)}%</div>
            {label && <div className="eyebrow text-subtle mt-1" style={{ fontSize: Math.max(9, size * 0.085) }}>{label}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

export function Progress({ value, tint, height = 6, className = '' }: { value: number; tint?: string; height?: number; className?: string }) {
  return (
    <div className={`rounded-full bg-white/10 overflow-hidden ${className}`} style={{ height }}>
      <div className="h-full rounded-full transition-[width] duration-1000 ease-out"
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: tint ?? 'linear-gradient(90deg,#FF6FAE,#FFAD36)' }} />
    </div>
  );
}

const PILL = {
  default: 'bg-white/10 text-muted', glass: 'bg-black/35 text-white backdrop-blur-md border border-white/15', amber: 'bg-amber text-on-amber',
  pink: 'bg-pink text-bg', green: 'bg-mint/20 text-mint border border-mint/40',
} as const;
export function Pill({ children, tone = 'default', className = '' }: { children: ReactNode; tone?: keyof typeof PILL; className?: string }) {
  return <span className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-[12px] font-bold whitespace-nowrap ${PILL[tone]} ${className}`}>{children}</span>;
}

export function SectionHead({ title, action, href, note }: { title: string; action?: string; href?: string; note?: string }) {
  return (
    <div className="flex items-end justify-between gap-6 mb-5">
      <div>
        <h2 className="display text-[34px]">{title}</h2>
        {note && <p className="text-subtle mt-2 max-w-2xl">{note}</p>}
      </div>
      {action && href && (
        <a href={href} className="group shrink-0 inline-flex items-center gap-2 font-bold text-amber hover:text-white transition-colors">
          {action}<Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
        </a>
      )}
    </div>
  );
}

export function Button({ children, href, onClick, tone = 'amber', className = '' }: { children: ReactNode; href?: string; onClick?: () => void; tone?: 'amber' | 'ghost'; className?: string }) {
  const cls = `inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full font-extrabold transition-[transform,background,box-shadow] active:scale-[0.97] ${
    tone === 'amber' ? 'bg-amber text-on-amber hover:shadow-[0_10px_40px_rgb(255_173_54/0.45)] hover:-translate-y-0.5' : 'glass text-white hover:bg-white/15'} ${className}`;
  return href ? <a href={href} className={cls}>{children}</a> : <button onClick={onClick} className={cls}>{children}</button>;
}

const ICONS = {
  arrow: 'M5 12h14M13 6l6 6-6 6', pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3 2', check: 'M5 12.5l4.5 4.5L19 7.5', trophy: 'M8 4h8v5a4 4 0 0 1-8 0V4Zm0 2H4.5a3.5 3.5 0 0 0 3.8 3.5M16 6h3.5a3.5 3.5 0 0 1-3.8 3.5M12 13v4m-4 3h8',
  map: 'M9 4 3 6.5v13L9 17l6 2.5 6-2.5V4l-6 2.5L9 4Zm0 0v13m6-10.5v13', news: 'M5 4h11v16H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Zm11 5h3v9a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z', eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z', star: 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z', car: 'M3 16v-3l2-5h14l2 5v3M3 16h18M3 16v2h3v-2m12 0v2h3v-2M7 13h.01M17 13h.01', flag: 'M5 21V4m0 0h12l-2 4 2 4H5',
  back: 'M19 12H5m6-6-6 6 6 6', bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2ZM10 20a2 2 0 0 0 4 0', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0m1-10a3.5 3.5 0 0 0 0-7m2 17a6 6 0 0 0-3-5.2',
  shield: 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3Z', home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  chat: 'M5 5.5h14a1 1 0 0 1 1 1V15a1 1 0 0 1-1 1h-8.5L6 19.5V16H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z', camera: 'M4 8h3l1.5-2h7L17 8h3v11H4zm8 8.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
  close: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', eyeOff: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM4 4l16 16',
  warn: 'M12 4l9 16H3zM12 10v4.5M12 17.2v.3', split: 'M6 4v5a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v3M18 4v5a4 4 0 0 1-4 4M4 6l2-2 2 2M16 6l2-2 2 2',
  bulb: 'M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z',
  gift: 'M4 10h16v4H4zm1.5 4h13v6.5h-13zM12 10v10.5M12 10C10 6 7 6 7.5 8.2 8 10 12 10 12 10Zm0 0c2-4 5-4 4.5-1.8C16 10 12 10 12 10Z',
  link: 'M14 4h6v6m0-6-9 9m7 1v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5', noReturn: 'M5 12a7 7 0 1 0 14 0 7 7 0 0 0-14 0Zm2-5 10 10',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4', chev: 'M9 5l7 7-7 7',
} as const;
export type IconName = keyof typeof ICONS;
export function Icon({ name, className = 'size-5', fill }: { name: IconName; className?: string; fill?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

/** J, L or J+L in each protagonist's color. */
export function Who({ who, size = 26 }: { who: Protagonist; size?: number }) {
  const letters = who === 'duo' ? ['J', 'L'] : [who === 'jason' ? 'J' : 'L'];
  return (
    <span className="inline-flex" title={WHO_NAME[who]} aria-label={WHO_NAME[who]}>
      {letters.map((l, i) => {
        const tint = l === 'J' ? WHO_COLOR.jason : WHO_COLOR.lucia;
        return (
          <span key={l} className="grid place-items-center rounded-full border font-black italic"
            style={{ width: size, height: size, marginLeft: i ? -7 : 0, fontSize: size * 0.46, color: tint, borderColor: tint, background: `color-mix(in srgb, ${tint} 22%, #1a1220)` }}>{l}</span>
        );
      })}
    </span>
  );
}

/** A banner for one of the invented sponsors, marked as sponsored. */
export function SponsorAd({ sponsor }: { sponsor: Sponsor }) {
  const t = useT();
  const [a, b] = SPONSOR_COLOR[sponsor.id] ?? ['#77466C', '#FFAD36'];
  return (
    <div className="relative overflow-hidden rounded-[24px] h-[150px] flex items-center px-10 gap-10" style={{ background: `linear-gradient(110deg, ${a}, ${b})` }}>
      <div className="absolute -right-10 -top-24 size-80 rounded-full bg-white/15 blur-2xl" />
      <div className="absolute right-40 -bottom-28 size-64 rounded-full border-[28px] border-white/15" />
      <span className="absolute top-4 right-5 eyebrow text-[10px] bg-black/30 px-2 py-1 rounded">{t('Patrocinado')}</span>
      <div className="relative display text-[46px] drop-shadow-[0_4px_0_rgb(0_0_0/0.25)]">{sponsor.name}</div>
      <p className="relative text-lg font-bold max-w-md text-white/95">{t(sponsor.line)}</p>
    </div>
  );
}
