// The map of Leonida for the website: the same public-domain geometry as the mobile app (Florida reshaped
// into an island, see apps/mobile/src/ui/map/geo.ts), drawn as SVG. Hovering a region lights it and names
// it; choosing one glides the view in to it. Pins group when close and name themselves when zoomed in.
import { useEffect, useRef, useState } from 'react';
import * as GEO from '@geo';
import type { Place, PlaceType, Region, RegionId } from '../lib/api';
import { useT } from '../lib/app';
import { PLACE_COLOR, REGION_COLOR } from '../lib/content';

const LABEL_ROTATE: Partial<Record<RegionId, number>> = { 'vice-city': -90, 'port-gellhorn': -65 };
const WORLD = 'M-3000 -3000H4000V4400H-3000Z';
type Box = [number, number, number, number];

interface Props { regions: Region[]; places: Place[]; layers: PlaceType[]; focus?: RegionId; onRegion: (id: RegionId | undefined) => void }

/** The region's box, or the box of its places when they sit in a small part of it (a city in a long strip). */
function focusBox(region: RegionId, places: Place[]): [number, number, number, number] {
  const rb = GEO.REGION_BOX[region];
  const ps = places.filter((p) => p.region === region);
  if (ps.length < 3) return rb;
  const pb = [Math.min(...ps.map((p) => p.x)), Math.min(...ps.map((p) => p.y)), Math.max(...ps.map((p) => p.x)), Math.max(...ps.map((p) => p.y))];
  const area = (k: number[]) => Math.max(k[2] - k[0], 1) * Math.max(k[3] - k[1], 1);
  if (area(rb) < area(pb) * 6) return rb;
  const grow = (lo: number, hi: number, min: number) => { const d = Math.max(0, min - (hi - lo)) / 2; return [lo - d, hi + d]; };
  const [x0, x1] = grow(pb[0], pb[2], 150), [y0, y1] = grow(pb[1], pb[3], 150);
  return [x0, y0, x1, y1];
}

function target(focus: RegionId | undefined, places: Place[], aspect: number): Box {
  const b = focus ? focusBox(focus, places) : GEO.STATE_BOX;
  const room = focus ? Math.max(b[2] - b[0], b[3] - b[1]) * 0.18 + 30 : 20;
  // Extra room on top for the layer buttons.
  let [x, y, w, h] = [b[0] - room, b[1] - room - 50, b[2] - b[0] + room * 2, b[3] - b[1] + room * 2 + 50];
  if (w / h < aspect) { const nw = h * aspect; x -= (nw - w) / 2; w = nw; } else { const nh = w / aspect; y -= (nh - h) / 2; h = nh; }
  return [x, y, w, h];
}

function cluster(places: Place[], d: number) {
  const out: { x: number; y: number; items: Place[] }[] = [];
  for (const p of places) {
    const c = out.find((k) => Math.hypot(k.x - p.x, k.y - p.y) < d);
    if (c) { c.items.push(p); c.x = c.items.reduce((s, q) => s + q.x, 0) / c.items.length; c.y = c.items.reduce((s, q) => s + q.y, 0) / c.items.length; }
    else out.push({ x: p.x, y: p.y, items: [p] });
  }
  return out;
}

export function LeonidaMap({ regions, places, layers, focus, onRegion }: Props) {
  const t = useT();
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 900 });
  const [hover, setHover] = useState<RegionId>();
  const [view, setView] = useState<Box>(() => target(focus, places, 800 / 900));
  const viewRef = useRef(view);
  viewRef.current = view;

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrap.current!);
    return () => ro.disconnect();
  }, []);
  // Glide from the current view to the new one.
  useEffect(() => {
    const to = target(focus, places, size.w / size.h), from = viewRef.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setView(to); return; }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 750), e = 1 - (1 - k) ** 4;
      setView(from.map((v, i) => v + (to[i] - v) * e) as Box);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [focus, size.w, size.h]);

  const [vx, vy, vw, vh] = view;
  const u = vw / size.w;
  const px = (n: number) => n * u;
  const visible = places.filter((p) => layers.includes(p.type) && (!focus || p.region === focus));
  const pins = cluster(visible, focus ? px(12) : px(18));
  const lit = focus ?? hover;

  // Names next to pins in the zoomed view: right, left, above or below, wherever they fit without overlapping.
  type Rect = { x: number; y: number; w: number; h: number };
  const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const labels = new Map<string, { x: number; y: number; anchor: 'start' | 'end' | 'middle' }>();
  if (focus) {
    const fs = px(12.5);
    const taken: Rect[] = pins.map((c) => ({ x: c.x - px(8), y: c.y - px(8), w: px(16), h: px(16) }));
    for (const c of pins) {
      if (c.items.length > 1) continue;
      const w = t(c.items[0].name).length * fs * 0.55, h = fs * 1.15, gap = px(11);
      const tries: [number, number, 'start' | 'end' | 'middle', Rect][] = [
        [c.x + gap, c.y + fs * 0.36, 'start', { x: c.x + gap, y: c.y - h / 2, w, h }],
        [c.x - gap, c.y + fs * 0.36, 'end', { x: c.x - gap - w, y: c.y - h / 2, w, h }],
        [c.x, c.y - gap, 'middle', { x: c.x - w / 2, y: c.y - gap - h, w, h }],
        [c.x, c.y + gap + fs * 0.8, 'middle', { x: c.x - w / 2, y: c.y + gap, w, h }],
      ];
      const fits = tries.find(([, , , b]) => b.x >= vx && b.x + b.w <= vx + vw && b.y >= vy && b.y + b.h <= vy + vh && !taken.some((o) => overlaps(o, b)));
      if (fits) { taken.push(fits[3]); labels.set(c.items[0].id, { x: fits[0], y: fits[1], anchor: fits[2] }); }
    }
  }

  return (
    <div ref={wrap} className="relative size-full overflow-hidden rounded-[28px] bg-[#225E7A] border border-white/10">
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="absolute inset-0 size-full" role="img" aria-label={t('Mapa')}>
        <defs>
          <linearGradient id="wsea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2F7F95" /><stop offset="1" stopColor="#225E7A" /></linearGradient>
          <linearGradient id="wland" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#442858" /><stop offset="1" stopColor="#2B1A38" /></linearGradient>
          <radialGradient id="wpeak"><stop offset="0" stopColor="#fff" stopOpacity="0.22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <filter id="wglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={px(6)} /></filter>
        </defs>
        <path d={WORLD} fill="url(#wsea)" />
        <path d={GEO.DEEP} fill="#1D4E6B" />
        <path d={GEO.DEEPER} fill="#173F5C" />
        <path d={GEO.DEEPEST} fill="#12304B" />
        <path d={GEO.DEEP} fill="none" stroke="#8FE6EA" strokeOpacity={0.16} strokeWidth={px(0.8)} />
        <path d={GEO.LAND} fill="none" stroke="#7FE6E6" strokeOpacity={0.1} strokeWidth={px(10)} strokeLinejoin="round" />
        <path d={GEO.LAND} fill="none" stroke="#7FE6E6" strokeOpacity={0.16} strokeWidth={px(4)} strokeLinejoin="round" />
        <path d={GEO.LAND} fill="url(#wland)" />

        {regions.map((r) => (
          <path key={r.id} d={GEO.REGION_PATHS[r.id]} fill={REGION_COLOR[r.id]} className="cursor-pointer transition-[fill-opacity] duration-300"
            fillOpacity={lit === r.id ? 0.42 : focus ? 0.06 : 0.24} stroke={REGION_COLOR[r.id]} strokeOpacity={0.3} strokeWidth={px(0.6)}
            onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(undefined)} onClick={() => onRegion(r.id === focus ? undefined : r.id)} />
        ))}
        <g pointerEvents="none">
          <path d={GEO.PARKS} fill="#7BCF8E" fillOpacity={0.12} />
          <path d={GEO.MARSH} stroke="#9BE3A6" strokeOpacity={0.38} strokeWidth={px(0.8)} strokeLinecap="round" />
          {GEO.PEAKS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i ? 34 : 50} fill="url(#wpeak)" />)}
          <path d={GEO.RELIEF} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={px(0.7)} />
          <path d={GEO.URBAN} fill="#FFAD36" fillOpacity={0.16} />
          <path d={GEO.LIGHTS} stroke="#FFE3B0" strokeOpacity={0.85} strokeWidth={px(1.4)} strokeLinecap="round" />
          <path d={GEO.LAKES} fill="#2B7590" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.7)} />
          <path d={GEO.RIVERS} fill="none" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.8)} strokeLinecap="round" />
          <path d={GEO.COUNTY_LINES} fill="none" stroke="#fff" strokeOpacity={0.06} strokeWidth={px(0.5)} />
          <path d={GEO.ROADS_MINOR} fill="none" stroke="#FFC76B" strokeOpacity={0.2} strokeWidth={px(0.6)} strokeLinecap="round" />
          <path d={GEO.ROADS_MAJOR} fill="none" stroke="#1A1220" strokeOpacity={0.55} strokeWidth={px(2.6)} strokeLinecap="round" strokeLinejoin="round" />
          <path d={GEO.ROADS_MAJOR} fill="none" stroke="#FFC76B" strokeOpacity={0.8} strokeWidth={px(1.2)} strokeLinecap="round" strokeLinejoin="round" />
          <path d={GEO.REEF} fill="none" stroke="#8FE6EA" strokeOpacity={0.7} strokeWidth={px(1.3)} strokeDasharray={`${px(0.1)} ${px(3.2)}`} strokeLinecap="round" />
          <path d={GEO.BORDERS} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={px(1)} strokeDasharray={`${px(3)} ${px(2.5)}`} />
          <path d={GEO.LAND} fill="none" stroke="#fff" strokeOpacity={0.34} strokeWidth={px(0.8)} strokeLinejoin="round" />
          {focus && <path d={WORLD + GEO.REGION_PATHS[focus]} fillRule="evenodd" fill="#0D0815" fillOpacity={0.45} />}
          {lit && <path d={GEO.REGION_PATHS[lit]} fill="none" stroke={REGION_COLOR[lit]} strokeOpacity={0.6} strokeWidth={px(4)} filter="url(#wglow)" />}
          {lit && <path d={GEO.REGION_PATHS[lit]} fill="none" stroke={REGION_COLOR[lit]} strokeOpacity={0.95} strokeWidth={px(1.6)} strokeLinejoin="round" />}
        </g>

        {pins.map((c) => {
          const one = c.items.length === 1;
          const tint = new Set(c.items.map((p) => p.type)).size === 1 ? PLACE_COLOR[c.items[0].type] : '#fff';
          const r = one ? px(6) : px(9.5);
          const name = one ? t(c.items[0].name) : c.items.map((p) => t(p.name)).join(' · ');
          return (
            <g key={c.items.map((p) => p.id).join()} className="cursor-pointer" onClick={() => onRegion(c.items[0].region)}>
              <title>{name}</title>
              <circle cx={c.x} cy={c.y} r={r * 2.1} fill={tint} opacity={0.18} />
              <circle cx={c.x} cy={c.y} r={r} fill={tint} stroke="#1A1220" strokeWidth={px(2)} />
              {!one && <text x={c.x} y={c.y + px(3.6)} textAnchor="middle" fontWeight={900} fontSize={px(10.5)} fill="#1A1220">{c.items.length}</text>}
              {one && labels.has(c.items[0].id) && (() => {
                const l = labels.get(c.items[0].id)!;
                return <text x={l.x} y={l.y} textAnchor={l.anchor} fontWeight={700} fontSize={px(12.5)} fill="#fff" stroke="#1A1220" strokeWidth={px(3.5)} paintOrder="stroke" strokeLinejoin="round">{name}</text>;
              })()}
            </g>
          );
        })}

        {!focus && regions.map((r) => {
          const rot = LABEL_ROTATE[r.id] ?? 0, fs = px(17);
          return (
            <text key={r.id} x={r.center.x} y={r.center.y + fs * 0.35} textAnchor="middle" fontWeight={900} fontStyle="italic" fontSize={fs} pointerEvents="none"
              transform={rot ? `rotate(${rot} ${r.center.x} ${r.center.y})` : undefined} fill="#fff" stroke="#1A1220" strokeWidth={px(4.5)} paintOrder="stroke" strokeLinejoin="round"
              opacity={hover && hover !== r.id ? 0.55 : 1} className="transition-opacity">{r.name}</text>
          );
        })}
        {!focus && <text x={915} y={1358} textAnchor="end" fontWeight={900} fontStyle="italic" fontSize={px(34)} letterSpacing={px(7)} fill="#fff" opacity={0.09}>LEONIDA</text>}
      </svg>
      <div className="absolute left-5 bottom-5 grid place-items-center size-14 rounded-full bg-[#1a1220]/60 border border-white/25 pointer-events-none" aria-hidden>
        <svg viewBox="-20 -24 40 44" className="size-10"><text y={-14} textAnchor="middle" fontWeight={900} fontSize={9} fill="#fff">N</text><polygon points="0,-11 4,1 0,-2 -4,1" fill="#FFAD36" /><polygon points="0,13 4,1 0,4 -4,1" fill="rgb(255 255 255 / 0.45)" /></svg>
      </div>
    </div>
  );
}
