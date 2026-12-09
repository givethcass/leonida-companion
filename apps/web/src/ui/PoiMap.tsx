// The map of Leonida for the website, with every kind of place: the same public-domain geometry as the app
// (Florida reshaped into an island, see apps/mobile/src/ui/map/geo.ts) and the same icons and grouping
// (apps/mobile/src/ui/map/poi.ts), drawn as SVG. Drag to move, wheel or the buttons to zoom. Points group into
// numbered bubbles from afar; up close every point is its own pin, with its name on hover.
import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import * as GEO from '@geo';
import { GLYPHS, bubbles, type Glyph } from '@poi';
import type { MapArea, Poi, Region, RegionId } from '../lib/api';
import { useT } from '../lib/app';
import { REGION_COLOR } from '../lib/content';

type Box = [number, number, number, number];
type View = { cx: number; cy: number; u: number };
export type PoiMapHandle = { fit: (b: Box | null) => void; focus: (p: { x: number; y: number }) => void };

const WORLD = 'M-3000 -3000H4000V4400H-3000Z';
const MIN_U = 0.08;
/** All of Leonida with a little sea around it. */
const HOME: Box = [GEO.STATE_BOX[0] - 30, GEO.STATE_BOX[1] - 20, GEO.STATE_BOX[2] + 30, GEO.STATE_BOX[3] + 30];
const LABEL_ROTATE: Partial<Record<RegionId, number>> = { 'vice-city': -90, 'port-gellhorn': -65 };
const ease = (k: number) => 1 - (1 - k) ** 3;

interface Props {
  regions: Region[];
  areas: MapArea[];
  points: Poi[];
  styleOf: (p: Poi) => { color: string; icon: string };
  stateOf: (p: Poi) => { found: boolean; fav: boolean };
  labelOf: (p: Poi) => string;
  /** A region to light while the rest falls into shadow. */
  focus?: RegionId;
  selected?: string;
  onSelect: (p: Poi | null) => void;
  /** Room the overlays take on each side, so fitting centers things in what is left. */
  pad?: { top?: number; right?: number; bottom?: number; left?: number };
  /** A line on how to move around, until the first drag or zoom. */
  hint?: string;
}

function GlyphPaths({ glyph, x, y, size, stroke, width }: { glyph: Glyph; x: number; y: number; size: number; stroke: string; width: number }) {
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {glyph.map((s, i) => (typeof s === 'string' ? <path key={i} d={s} /> : <circle key={i} cx={s.cx} cy={s.cy} r={s.r} />))}
    </g>
  );
}

/** The drawing under the points. Sizes are in screen pixels times `u`, so lines keep their weight at any zoom. */
const Base = memo(function Base({ u, regions, focus, detail }: { u: number; regions: Region[]; focus?: RegionId; detail: boolean }) {
  const px = (n: number) => n * u;
  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id="psea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2F7F95" /><stop offset="1" stopColor="#225E7A" /></linearGradient>
        <linearGradient id="pland" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#442858" /><stop offset="1" stopColor="#2B1A38" /></linearGradient>
        <radialGradient id="ppeak"><stop offset="0" stopColor="#fff" stopOpacity="0.22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <pattern id="pblocks" patternUnits="userSpaceOnUse" width={7} height={5} patternTransform="rotate(-9)">
          <path d="M0 0H7M0 0V5" stroke="#FFE3B0" strokeOpacity={0.3} strokeWidth={0.45} />
          <path d="M0 2.5H7" stroke="#FFE3B0" strokeOpacity={0.12} strokeWidth={0.25} />
        </pattern>
      </defs>
      <path d={WORLD} fill="url(#psea)" />
      <path d={GEO.DEEP} fill="#1D4E6B" />
      <path d={GEO.DEEPER} fill="#173F5C" />
      <path d={GEO.DEEPEST} fill="#12304B" />
      <path d={GEO.DEEP} fill="none" stroke="#8FE6EA" strokeOpacity={0.16} strokeWidth={px(0.8)} />
      <path d={GEO.LAND} fill="none" stroke="#7FE6E6" strokeOpacity={0.1} strokeWidth={px(10)} strokeLinejoin="round" />
      <path d={GEO.LAND} fill="none" stroke="#7FE6E6" strokeOpacity={0.16} strokeWidth={px(4)} strokeLinejoin="round" />
      <path d={GEO.LAND} fill="url(#pland)" />
      {regions.map((r) => (
        <path key={r.id} d={GEO.REGION_PATHS[r.id]} fill={REGION_COLOR[r.id]} fillOpacity={focus && focus !== r.id ? 0.06 : detail ? 0.12 : 0.24}
          stroke={REGION_COLOR[r.id]} strokeOpacity={0.3} strokeWidth={px(0.6)} />
      ))}
      <path d={GEO.PARKS} fill="#7BCF8E" fillOpacity={0.12} />
      <path d={GEO.MARSH} stroke="#9BE3A6" strokeOpacity={0.38} strokeWidth={px(0.8)} strokeLinecap="round" />
      {GEO.PEAKS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i ? 34 : 50} fill="url(#ppeak)" />)}
      <path d={GEO.RELIEF} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={px(0.7)} />
      <path d={GEO.URBAN} fill="#FFAD36" fillOpacity={detail ? 0.1 : 0.16} />
      {detail && <path d={GEO.URBAN} fill="url(#pblocks)" />}
      <path d={GEO.LIGHTS} stroke="#FFE3B0" strokeOpacity={detail ? 0.5 : 0.85} strokeWidth={px(1.4)} strokeLinecap="round" />
      <path d={GEO.LAKES} fill="#2B7590" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.7)} />
      <path d={GEO.RIVERS} fill="none" stroke="#8FE6EA" strokeOpacity={0.45} strokeWidth={px(0.8)} strokeLinecap="round" />
      <path d={GEO.COUNTY_LINES} fill="none" stroke="#fff" strokeOpacity={0.06} strokeWidth={px(0.5)} />
      <path d={GEO.ROADS_MINOR} fill="none" stroke="#FFC76B" strokeOpacity={detail ? 0.45 : 0.2} strokeWidth={px(detail ? 1.1 : 0.6)} strokeLinecap="round" />
      <path d={GEO.ROADS_MAJOR} fill="none" stroke="#1A1220" strokeOpacity={0.55} strokeWidth={px(2.6)} strokeLinecap="round" strokeLinejoin="round" />
      <path d={GEO.ROADS_MAJOR} fill="none" stroke="#FFC76B" strokeOpacity={0.8} strokeWidth={px(1.2)} strokeLinecap="round" strokeLinejoin="round" />
      <path d={GEO.REEF} fill="none" stroke="#8FE6EA" strokeOpacity={0.7} strokeWidth={px(1.3)} strokeDasharray={`${px(0.1)} ${px(3.2)}`} strokeLinecap="round" />
      <path d={GEO.BORDERS} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={px(1)} strokeDasharray={`${px(3)} ${px(2.5)}`} />
      <path d={GEO.LAND} fill="none" stroke="#fff" strokeOpacity={0.34} strokeWidth={px(0.8)} strokeLinejoin="round" />
      {focus && <path d={WORLD + GEO.REGION_PATHS[focus]} fillRule="evenodd" fill="#0D0815" fillOpacity={0.45} />}
      {focus && <path d={GEO.REGION_PATHS[focus]} fill="none" stroke={REGION_COLOR[focus]} strokeOpacity={0.95} strokeWidth={px(1.6)} strokeLinejoin="round" />}
    </g>
  );
});

/** A region's box with some sea around it. */
const regionBox = (id: RegionId): Box => { const b = GEO.REGION_BOX[id] as Box; const m = Math.max(b[2] - b[0], b[3] - b[1]) * 0.06; return [b[0] - m, b[1] - m, b[2] + m, b[3] + m]; };

export const PoiMap = forwardRef<PoiMapHandle, Props>(function PoiMap({ regions, areas, points, styleOf, stateOf, labelOf, focus, selected, onSelect, pad = {}, hint }, ref) {
  const t = useT();
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View | null>(null);
  const viewRef = useRef<View | null>(null);
  viewRef.current = view;
  const anim = useRef(0);
  const [hover, setHover] = useState<Poi | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const [moved, setMoved] = useState(false);

  const pt = pad.top ?? 0, pr = pad.right ?? 0, pb = pad.bottom ?? 0, pl = pad.left ?? 0;
  const viewFor = useCallback((b: Box): View => {
    const fw = Math.max(size.w - pl - pr, 80), fh = Math.max(size.h - pt - pb, 80);
    const u = Math.max(MIN_U, (b[2] - b[0]) / fw, (b[3] - b[1]) / fh);
    return { u, cx: (b[0] + b[2]) / 2 - ((pl - pr) / 2) * u, cy: (b[1] + b[3]) / 2 - ((pt - pb) / 2) * u };
  }, [size.w, size.h, pt, pr, pb, pl]);
  const home = useCallback(() => viewFor(HOME), [viewFor]);
  const maxU = size.w ? home().u * 1.3 : 10;

  const glide = useCallback((to: View) => {
    const from = viewRef.current;
    cancelAnimationFrame(anim.current);
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) { setView(to); return; }
    const t0 = performance.now(), lu0 = Math.log(from.u), lu1 = Math.log(to.u);
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - t0) / 520));
      setView({ cx: from.cx + (to.cx - from.cx) * k, cy: from.cy + (to.cy - from.cy) * k, u: Math.exp(lu0 + (lu1 - lu0) * k) });
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }, []);

  const pointView = (p: { x: number; y: number }, from: number): View => {
    const u = Math.min(from, 0.42);
    return { u, cx: p.x - ((pl - pr) / 2) * u, cy: p.y - ((pt - pb) / 2) * u };
  };
  // A focus asked for before the map has a size (a shared link) waits for it.
  const pending = useRef<{ x: number; y: number } | null>(null);
  useImperativeHandle(ref, () => ({
    fit: (b) => { if (size.w) glide(b ? viewFor(b) : home()); },
    focus: (p) => { if (!size.w || !viewRef.current) { pending.current = p; return; } glide(pointView(p, viewRef.current.u)); },
  }));

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrap.current!);
    return () => ro.disconnect();
  }, []);
  // The first view, and the region's when the page opens on one.
  useEffect(() => {
    if (!size.w) return;
    const to = focus ? viewFor(regionBox(focus)) : home();
    if (!viewRef.current) { setView(to); if (pending.current) { const p = pending.current; pending.current = null; requestAnimationFrame(() => glide(pointView(p, to.u))); } } else glide(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w > 0, focus]);

  const zoomAt = useCallback((factor: number, sx?: number, sy?: number) => {
    const v = viewRef.current; if (!v) return;
    cancelAnimationFrame(anim.current);
    const u = Math.min(maxU, Math.max(MIN_U, v.u * factor));
    const ax = sx ?? size.w / 2, ay = sy ?? size.h / 2;
    const mx = v.cx + (ax - size.w / 2) * v.u, my = v.cy + (ay - size.h / 2) * v.u;
    return { u, cx: mx - (ax - size.w / 2) * u, cy: my - (ay - size.h / 2) * u };
  }, [maxU, size.w, size.h]);

  // Wheel and trackpad zoom around the pointer.
  useEffect(() => {
    const el = wrap.current!;
    const on = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const v = zoomAt(Math.exp(e.deltaY * (e.ctrlKey ? 0.012 : 0.0022)), e.clientX - r.left, e.clientY - r.top);
      if (v) { setView(v); setMoved(true); }
    };
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, [zoomAt]);

  // Drag to move. A press that does not move is a click and reaches the pin under it.
  const drag = useRef<{ x: number; y: number; v: View; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || !viewRef.current || (e.target as Element).closest('button')) return;
    cancelAnimationFrame(anim.current);
    drag.current = { x: e.clientX, y: e.clientY, v: viewRef.current, id: e.pointerId, moved: false };
    dragged.current = false;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    if (!d.moved) { d.moved = true; dragged.current = true; wrap.current?.setPointerCapture(d.id); setGrabbing(true); setHover(null); setMoved(true); }
    setView({ ...d.v, cx: d.v.cx - dx * d.v.u, cy: d.v.cy - dy * d.v.u });
  };
  const onPointerUp = () => { if (drag.current?.moved) wrap.current?.releasePointerCapture(drag.current.id); drag.current = null; setGrabbing(false); };
  const click = (fn: () => void) => () => { if (!dragged.current) fn(); };

  const u = view?.u ?? 1;
  // Lines and pins redraw only when the zoom moves a step.
  const step = Math.exp(Math.round(Math.log(u) * 8) / 8);
  const detail = step < 0.7;
  const base = useMemo(() => <Base u={step} regions={regions} focus={focus} detail={detail} />, [step, regions, focus, detail]);
  // The chosen point never hides in a bubble.
  const groups = useMemo(() => {
    const rest = selected ? points.filter((p) => p.id !== selected) : points;
    const out = bubbles(rest, 50 * step);
    const s = selected ? points.find((p) => p.id === selected) : undefined;
    if (s) out.push({ x: s.x, y: s.y, items: [s] });
    return out;
  }, [points, step, selected]);

  const vw = size.w * u, vh = size.h * u, vx = (view?.cx ?? 0) - vw / 2, vy = (view?.cy ?? 0) - vh / 2;
  const px = (n: number) => n * u;
  const inView = (x: number, y: number, m: number) => x > vx - m && x < vx + vw + m && y > vy - m && y < vy + vh + m;
  const far = u > 0.9, near = u < 0.8;
  const sel = selected ? points.find((p) => p.id === selected) : undefined;
  const screen = (p: { x: number; y: number }) => ({ left: (p.x - vx) / u, top: (p.y - vy) / u });
  const ctl = 'grid place-items-center size-11 rounded-full bg-[#1a1220]/80 backdrop-blur-md border border-white/20 hover:bg-[#1a1220] hover:border-white/40 transition-colors';

  return (
    <div ref={wrap} className={`relative size-full overflow-hidden bg-[#12304B] select-none touch-none ${grabbing ? 'cursor-grabbing' : 'cursor-grab'}`}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      onDoubleClick={(e) => { const r = wrap.current!.getBoundingClientRect(); const v = zoomAt(0.5, e.clientX - r.left, e.clientY - r.top); if (v) glide(v); }}>
      {view && size.w > 0 && (
        <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="absolute inset-0 size-full" role="img" aria-label={t('Mapa de Leonida')}>
          <rect x={vx} y={vy} width={vw} height={vh} fill="transparent" onClick={click(() => onSelect(null))} />
          {base}

          {near && areas.filter((a) => inView(a.x, a.y, px(90))).map((a) => (
            <text key={a.name} x={a.x} y={a.y} textAnchor="middle" fontWeight={900} fontStyle="italic" fontSize={px(14)} fill="#fff" fillOpacity={0.78}
              stroke="#1A1220" strokeOpacity={0.6} strokeWidth={px(3.5)} paintOrder="stroke" strokeLinejoin="round" pointerEvents="none">{a.name}</text>
          ))}

          {groups.filter((b) => inView(b.x, b.y, px(30))).map((b) => {
            if (b.items.length === 1) {
              const p = b.items[0], s = styleOf(p), m = stateOf(p);
              const current = p.status === 'current', on = sel?.id === p.id;
              const r = px(current ? 13 : 11);
              return (
                <g key={p.id} className="cursor-pointer" onClick={click(() => onSelect(p))}
                  onPointerEnter={() => { if (!drag.current?.moved) setHover(p); }} onPointerLeave={() => setHover((h) => (h?.id === p.id ? null : h))}>
                  {current && <circle cx={p.x} cy={p.y} r={px(21)} fill={s.color} opacity={0.25} />}
                  <circle cx={p.x} cy={p.y + px(1.5)} r={r} fill="#0D0815" opacity={0.45} />
                  <circle cx={p.x} cy={p.y} r={r} fill={m.found ? '#2A1C35' : s.color} stroke={m.found ? s.color : '#1A1220'} strokeWidth={px(m.found ? 1.6 : 1.4)} opacity={m.found ? 0.85 : 1} />
                  <GlyphPaths glyph={GLYPHS[p.spoiler ? 'lock' : s.icon] ?? GLYPHS.bang} x={p.x} y={p.y} size={px(current ? 16 : 13.5)} stroke={m.found ? s.color : '#1A1220'} width={2.3} />
                  {m.found && (
                    <g>
                      <circle cx={p.x + px(8.5)} cy={p.y - px(8.5)} r={px(5.2)} fill="#5FD3A0" stroke="#1A1220" strokeWidth={px(1.2)} />
                      <GlyphPaths glyph={GLYPHS.check} x={p.x + px(8.5)} y={p.y - px(8.5)} size={px(7)} stroke="#1A1220" width={3.6} />
                    </g>
                  )}
                  {m.fav && (
                    <g>
                      <circle cx={p.x - px(8.5)} cy={p.y - px(8.5)} r={px(5.2)} fill="#FFAD36" stroke="#1A1220" strokeWidth={px(1.2)} />
                      <GlyphPaths glyph={GLYPHS.star} x={p.x - px(8.5)} y={p.y - px(8.5)} size={px(7)} stroke="#1A1220" width={3} />
                    </g>
                  )}
                  {on && <circle cx={p.x} cy={p.y} r={px(17)} fill="none" stroke="#fff" strokeWidth={px(2.4)} />}
                </g>
              );
            }
            // A bubble: dark, with its count and a ring split by group, so a mixed bubble still tells what is inside.
            const shares = new Map<string, number>();
            for (const p of b.items) { const c = styleOf(p).color; shares.set(c, (shares.get(c) ?? 0) + 1); }
            const allFound = b.items.every((p) => stateOf(p).found);
            const r = px(12 + Math.min(Math.log10(b.items.length) * 4.5, 10));
            const circ = 2 * Math.PI * r;
            let at = 0;
            return (
              <g key={b.items[0].id + b.items.length} className="cursor-zoom-in"
                onClick={click(() => { onSelect(null); glide({ cx: b.x, cy: b.y, u: Math.max(MIN_U, u / 2.6) }); })}>
                <circle cx={b.x} cy={b.y + px(1.5)} r={r + px(2)} fill="#0D0815" opacity={0.4} />
                <circle cx={b.x} cy={b.y} r={r} fill="#1A1220" opacity={allFound ? 0.7 : 0.92} />
                <g transform={`rotate(-90 ${b.x} ${b.y})`}>
                  {[...shares].map(([c, n]) => {
                    const len = (n / b.items.length) * circ;
                    const seg = <circle key={c} cx={b.x} cy={b.y} r={r} fill="none" stroke={c} strokeWidth={px(3.2)} strokeDasharray={`${Math.max(len - px(1), px(0.5))} ${circ}`} strokeDashoffset={-at} opacity={allFound ? 0.55 : 1} />;
                    at += len;
                    return seg;
                  })}
                </g>
                <text x={b.x} y={b.y + px(4.2)} textAnchor="middle" fontWeight={900} fontSize={px(b.items.length > 99 ? 11 : 12.5)} fill={allFound ? 'rgb(255 255 255 / 0.6)' : '#fff'} pointerEvents="none">{b.items.length}</text>
              </g>
            );
          })}

          {far && regions.map((r) => {
            const rot = LABEL_ROTATE[r.id] ?? 0, fs = px(17);
            return (
              <text key={r.id} x={r.center.x} y={r.center.y + fs * 0.35} textAnchor="middle" fontWeight={900} fontStyle="italic" fontSize={fs} pointerEvents="none"
                transform={rot ? `rotate(${rot} ${r.center.x} ${r.center.y})` : undefined} fill="#fff" stroke="#1A1220" strokeWidth={px(4.5)} paintOrder="stroke" strokeLinejoin="round"
                opacity={focus && focus !== r.id ? 0.45 : 1}>{r.name}</text>
            );
          })}
        </svg>
      )}

      {hover && view && !grabbing && hover.id !== sel?.id && (
        <div className="absolute pointer-events-none -translate-x-1/2 -translate-y-full -mt-4 px-3 py-1.5 rounded-xl bg-[#1a1220]/95 border border-white/15 text-sm font-bold whitespace-nowrap shadow-xl"
          style={screen(hover)}>
          {labelOf(hover)}
        </div>
      )}

      {hint && (
        <div className={`absolute left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#1a1220]/75 backdrop-blur-md border border-white/12 text-xs font-semibold text-muted pointer-events-none whitespace-nowrap transition-opacity duration-500 ${moved ? 'opacity-0' : 'opacity-100'}`}
          style={{ bottom: pb + 24 }}>{hint}</div>
      )}
      <div className="absolute flex flex-col gap-2" style={{ right: 20, bottom: pb + 20 }}>
        <button className={ctl} onClick={() => { const v = zoomAt(0.5); if (v) glide(v); }} aria-label={t('Acercar')}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></button>
        <button className={ctl} onClick={() => { const v = zoomAt(2); if (v) glide(v); }} aria-label={t('Alejar')}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round"><path d="M5 12h14" /></svg></button>
        <button className={ctl} onClick={() => glide(focus ? viewFor(regionBox(focus)) : home())} aria-label={t('Ver toda Leonida')}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5Z" /></svg></button>
      </div>
      <div className="absolute left-5 grid place-items-center size-14 rounded-full bg-[#1a1220]/60 border border-white/25 pointer-events-none" style={{ bottom: pb + 20, left: pl + 20 }} aria-hidden>
        <svg viewBox="-20 -24 40 44" className="size-10"><text y={-14} textAnchor="middle" fontWeight={900} fontSize={9} fill="#fff">N</text><polygon points="0,-11 4,1 0,-2 -4,1" fill="#FFAD36" /><polygon points="0,13 4,1 0,4 -4,1" fill="rgb(255 255 255 / 0.45)" /></svg>
      </div>
    </div>
  );
});
