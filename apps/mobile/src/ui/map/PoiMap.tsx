// The big map: the game's map (gtadb.org's reconstruction, in tiles) with every point the panel lets through. Drag to move, pinch or scroll to zoom, or
// use the buttons. Zoomed out, nearby points gather into numbered bubbles (tap one to zoom into it); zoomed in,
// each point is a pin with its own icon, a check once found and a star when saved. Region names show from
// afar and the names of towns and neighborhoods up close.
import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Linking, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import type { MapArea, MapSource, Poi, Region, RegionId } from '@/api/types';
import { useT } from '@/lib/lang';
import { Icon } from '../Icon';
import { color, font } from '../theme';
import { MapRegions, MapTiles, tilesOf } from './Base';
import * as GEO from './geo';
import { bubbles, GLYPHS, type Glyph } from './poi';
import { MAP_CREDIT, SEA } from './tiles';

export interface PinStyle { color: string; icon: string }
export interface PinState { found: boolean; fav: boolean }
type View3 = { cx: number; cy: number; u: number };
type Box = [number, number, number, number];
type Touch = { pageX: number; pageY: number };

export interface PoiMapHandle {
  /** Glides the view to hold `box` (map units), leaving room for the panels over the map. */
  fit: (box: Box | null) => void;
  /** Glides to a point at street level. */
  focus: (p: { x: number; y: number }) => void;
}

interface Props {
  regions: Region[];
  areas: MapArea[];
  points: Poi[];
  styleOf: (p: Poi) => PinStyle;
  stateOf: (p: Poi) => PinState;
  labelOf: (p: Poi) => string;
  selected?: string;
  onSelect: (p: Poi | null) => void;
  onRegion?: (id: RegionId) => void;
  /** Where the points come from, credited on the map. */
  source?: MapSource;
  /** Room the overlays take, in points: the map still fills the frame but fits content inside the rest. */
  pad?: { top: number; bottom: number; left?: number; right?: number };
  /** The box to open on (map units) instead of all of Leonida. */
  initial?: Box;
  /** A driving order to draw under the pins (the route to 100%). */
  route?: { x: number; y: number }[];
}

const MIN_U = 0.09;
/** All of Leonida with a little sea around it. */
const HOME: Box = [GEO.STATE_BOX[0] - 30, GEO.STATE_BOX[1] - 20, GEO.STATE_BOX[2] + 30, GEO.STATE_BOX[3] + 50];
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function GlyphPaths({ glyph, x, y, size, stroke, width }: { glyph: Glyph; x: number; y: number; size: number; stroke: string; width: number }) {
  const k = size / 24;
  return (
    <G transform={`translate(${x - size / 2} ${y - size / 2}) scale(${k})`} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {glyph.map((s, i) => (typeof s === 'string' ? <Path key={i} d={s} /> : <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} />))}
    </G>
  );
}

export const PoiMap = forwardRef<PoiMapHandle, Props>(function PoiMap({ regions, areas, points, styleOf, stateOf, labelOf, selected, onSelect, onRegion, source, pad = { top: 0, bottom: 0 }, initial, route }, ref) {
  const t = useT();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View3 | null>(null);
  const viewRef = useRef<View3 | null>(null);
  viewRef.current = view;
  const anim = useRef(0);
  const host = useRef<{ measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null>(null);

  const padL = pad.left ?? 0, padR = pad.right ?? 0;
  /** The view that holds `box` inside the part of the frame the overlays leave free. */
  const viewFor = useCallback((b: Box, w = size.w, h = size.h): View3 => {
    const fw = Math.max(w - padL - padR, 60), fh = Math.max(h - pad.top - pad.bottom, 60);
    const u = Math.max(MIN_U, Math.max((b[2] - b[0]) / fw, (b[3] - b[1]) / fh));
    // Shift the center so the box sits in the middle of the free part, not of the whole frame.
    return { u, cx: (b[0] + b[2]) / 2 - ((padL - padR) / 2) * u, cy: (b[1] + b[3]) / 2 - ((pad.top - pad.bottom) / 2) * u };
  }, [size.w, size.h, pad.top, pad.bottom, padL, padR]);
  const home = useCallback((w = size.w, h = size.h) => viewFor(HOME, w, h), [viewFor, size.w, size.h]);
  const maxU = size.w ? home().u * 1.25 : 10;
  const clampU = (u: number) => Math.min(maxU, Math.max(MIN_U, u));

  const glide = useCallback((to: View3) => {
    const from = viewRef.current;
    cancelAnimationFrame(anim.current);
    if (!from) { setView(to); return; }
    const t0 = Date.now(), dur = 420;
    // Zoom moves in log space so a big zoom does not rush at the end.
    const lu0 = Math.log(from.u), lu1 = Math.log(to.u);
    const step = () => {
      const k = ease(Math.min(1, (Date.now() - t0) / dur));
      setView({ cx: from.cx + (to.cx - from.cx) * k, cy: from.cy + (to.cy - from.cy) * k, u: Math.exp(lu0 + (lu1 - lu0) * k) });
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }, []);

  useImperativeHandle(ref, () => ({
    fit: (b) => { if (size.w) glide(b ? viewFor(b) : home()); },
    focus: (p) => { if (size.w) { const v = viewOf({ cx: p.x, cy: p.y, u: Math.min(viewRef.current?.u ?? 1, 0.32) }); glide(v); } },
  }));

  // Keep a point in the free part: shift by the overlays like viewFor does.
  const viewOf = (v: View3): View3 => ({ ...v, cx: v.cx - ((padL - padR) / 2) * v.u, cy: v.cy - ((pad.top - pad.bottom) / 2) * v.u });

  useEffect(() => { if (size.w && !viewRef.current) setView(initial ? viewFor(initial) : home()); }, [size.w, size.h, home, initial, viewFor]);

  const zoomAt = useCallback((factor: number, sx?: number, sy?: number) => {
    const v = viewRef.current; if (!v) return;
    const u = Math.min(maxU, Math.max(MIN_U, v.u * factor));
    // Keep the map point under (sx, sy) where it is.
    const ax = sx ?? size.w / 2, ay = sy ?? size.h / 2;
    const mx = v.cx + (ax - size.w / 2) * v.u, my = v.cy + (ay - size.h / 2) * v.u;
    setView({ u, cx: mx - (ax - size.w / 2) * u, cy: my - (ay - size.h / 2) * u });
  }, [maxU, size.w, size.h]);

  // Drag to move, two fingers to zoom. Taps go through to the pins.
  const start = useRef<{ v: View3; dist: number; mid: [number, number] } | null>(null);
  const origin = useRef<[number, number]>([0, 0]);
  const responder = useMemo(() => {
    const touches = (e: { nativeEvent: { touches?: readonly Touch[] } }) => e.nativeEvent.touches ?? [];
    const pinch = (ts: readonly Touch[]) => ({ dist: Math.hypot(ts[0].pageX - ts[1].pageX, ts[0].pageY - ts[1].pageY), mid: [(ts[0].pageX + ts[1].pageX) / 2, (ts[0].pageY + ts[1].pageY) / 2] as [number, number] });
    return PanResponder.create({
      onMoveShouldSetPanResponder: (e, g) => touches(e).length > 1 || Math.abs(g.dx) + Math.abs(g.dy) > 5,
      onMoveShouldSetPanResponderCapture: (e, g) => touches(e).length > 1 || Math.abs(g.dx) + Math.abs(g.dy) > 5,
      onPanResponderGrant: (e) => {
        cancelAnimationFrame(anim.current);
        const ts = touches(e);
        start.current = { v: viewRef.current!, ...(ts.length > 1 ? pinch(ts) : { dist: 0, mid: [0, 0] }) };
        host.current?.measureInWindow?.((x, y, w, h) => { origin.current = [x + w / 2, y + h / 2]; });
      },
      onPanResponderMove: (e, g) => {
        const s = start.current; if (!s?.v) return;
        const ts = touches(e);
        if (ts.length > 1) {
          const p = pinch(ts);
          if (!s.dist) { start.current = { v: viewRef.current!, ...p }; return; }
          // The map point under the fingers' first midpoint follows the midpoint as it moves.
          const u = Math.min(maxU, Math.max(MIN_U, (s.v.u * s.dist) / p.dist));
          const [ox, oy] = origin.current;
          const mx = s.v.cx + (s.mid[0] - ox) * s.v.u, my = s.v.cy + (s.mid[1] - oy) * s.v.u;
          setView({ u, cx: mx - (p.mid[0] - ox) * u, cy: my - (p.mid[1] - oy) * u });
        } else {
          setView({ ...s.v, cx: s.v.cx - g.dx * s.v.u, cy: s.v.cy - g.dy * s.v.u });
        }
      },
      onPanResponderTerminationRequest: () => false,
    });
  }, [maxU]);

  // Mouse wheel and trackpad on the web.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = host.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const on = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, [zoomAt]);

  // Lines and pins are sized in points; the drawing redraws only when the zoom moves a step.
  const u = view?.u ?? 1;
  const step = Math.exp(Math.round(Math.log(u) * 8) / 8);
  const detail = step < 0.7;
  const base = useMemo(() => <MapRegions u={step} regions={regions} detail={detail} onRegion={onRegion} />, [step, regions, onRegion, detail]);
  // The map's tiles redraw only when the set of tiles changes.
  const tiles = view && size.w ? tilesOf([view.cx - (size.w * u) / 2, view.cy - (size.h * u) / 2, view.cx + (size.w * u) / 2, view.cy + (size.h * u) / 2], u) : [];
  const tileKey = tiles.map((k) => k.key).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tileLayer = useMemo(() => <MapTiles tiles={tiles} over={step * 0.6} />, [tileKey, step]);
  // The chosen point never hides in a bubble.
  const groups = useMemo(() => {
    const rest = selected ? points.filter((p) => p.id !== selected) : points;
    const out = bubbles(rest, 42 * step, (p) => p.cat);
    const s = selected ? points.find((p) => p.id === selected) : undefined;
    if (s) out.push({ x: s.x, y: s.y, items: [s] });
    return out;
  }, [points, step, selected]);

  if (!size.w || !view) return <View ref={host as never} style={StyleSheet.absoluteFill} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} />;

  const vw = size.w * u, vh = size.h * u, vx = view.cx - vw / 2, vy = view.cy - vh / 2;
  const px = (n: number) => n * u;
  const inView = (x: number, y: number, m: number) => x > vx - m && x < vx + vw + m && y > vy - m && y < vy + vh + m;
  const shown = groups.filter((b) => inView(b.x, b.y, px(30)));
  const far = u > 0.9, near = u < 0.75;
  const sel = selected ? points.find((p) => p.id === selected) : undefined;

  return (
    <View ref={host as never} style={[StyleSheet.absoluteFill, Platform.OS === 'web' && ({ touchAction: 'none', cursor: 'grab' } as object)]}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} {...responder.panHandlers}>
      <Svg width="100%" height="100%" viewBox={`${vx} ${vy} ${vw} ${vh}`} accessibilityLabel={t('Mapa de Leonida')}>
        <Rect x={vx} y={vy} width={vw} height={vh} fill={SEA} onPress={() => onSelect(null)} />
        {tileLayer}
        {base}
        {route && route.length > 1 && (
          <G pointerEvents="none">
            <Polyline points={route.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#1A1220" strokeOpacity={0.55} strokeWidth={px(6)} strokeLinejoin="round" strokeLinecap="round" />
            <Polyline points={route.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={color.primary} strokeWidth={px(2.6)} strokeDasharray={`${px(6)} ${px(4)}`} strokeLinejoin="round" strokeLinecap="round" />
          </G>
        )}

        {/* Towns and neighborhoods up close; region names from afar. */}
        {near && areas.filter((a) => inView(a.x, a.y, px(80))).map((a) => (
          <G key={a.name}>
            <SvgText x={a.x} y={a.y} textAnchor="middle" fontFamily={font.blackItalic} fontWeight="900" fontStyle="italic" fontSize={px(13)} fill="#1A1220" stroke="#1A1220" strokeWidth={px(3.5)} strokeLinejoin="round" opacity={0.7}>{a.name}</SvgText>
            <SvgText x={a.x} y={a.y} textAnchor="middle" fontFamily={font.blackItalic} fontWeight="900" fontStyle="italic" fontSize={px(13)} fill="#FFFFFF" opacity={0.75}>{a.name}</SvgText>
          </G>
        ))}

        {shown.map((b) => {
          if (b.items.length === 1) {
            const p = b.items[0];
            const st = styleOf(p), s = stateOf(p);
            const current = p.status === 'current';
            const r = px(current ? 13 : 11);
            return (
              <G key={p.id} onPress={() => onSelect(p)}>
                {current && <Circle cx={p.x} cy={p.y} r={px(21)} fill={st.color} opacity={0.25} />}
                <Rect x={p.x - r} y={p.y - r + px(1.5)} width={2 * r} height={2 * r} rx={r * 0.56} fill="#0D0815" opacity={0.45} />
                <Rect x={p.x - r} y={p.y - r} width={2 * r} height={2 * r} rx={r * 0.56} fill={s.found ? '#2A1C35' : st.color} stroke={s.found ? st.color : '#1A1220'} strokeWidth={px(s.found ? 1.6 : 1.4)} opacity={s.found ? 0.82 : 1} />
                <GlyphPaths glyph={GLYPHS[p.spoiler ? 'lock' : st.icon] ?? GLYPHS.bang} x={p.x} y={p.y} size={px(current ? 16 : 13.5)} stroke={s.found ? st.color : '#1A1220'} width={2.3} />
                {s.found && (
                  <G>
                    <Circle cx={p.x + px(8.5)} cy={p.y - px(8.5)} r={px(5.2)} fill="#5FD3A0" stroke="#1A1220" strokeWidth={px(1.2)} />
                    <GlyphPaths glyph={GLYPHS.check} x={p.x + px(8.5)} y={p.y - px(8.5)} size={px(7)} stroke="#1A1220" width={3.6} />
                  </G>
                )}
                {s.fav && (
                  <G>
                    <Circle cx={p.x - px(8.5)} cy={p.y - px(8.5)} r={px(5.2)} fill="#FFAD36" stroke="#1A1220" strokeWidth={px(1.2)} />
                    <GlyphPaths glyph={GLYPHS.star} x={p.x - px(8.5)} y={p.y - px(8.5)} size={px(7)} stroke="#1A1220" width={3} />
                  </G>
                )}
              </G>
            );
          }
          // A bubble holds one kind of place: its badge, with how many there are, so the map shows exactly what is turned on.
          const p0 = b.items[0];
          const st0 = styleOf(p0);
          const allFound = b.items.every((p) => stateOf(p).found);
          const r = px(12);
          const n = String(b.items.length);
          const cw = px(7 + n.length * 6);
          return (
            <G key={p0.cat + p0.id + b.items.length} onPress={() => { onSelect(null); glide({ cx: b.x, cy: b.y, u: Math.max(MIN_U, u / 2.6) }); }}>
              <Rect x={b.x - r} y={b.y - r + px(1.5)} width={2 * r} height={2 * r} rx={r * 0.56} fill="#0D0815" opacity={0.45} />
              <Rect x={b.x - r} y={b.y - r} width={2 * r} height={2 * r} rx={r * 0.56} fill={allFound ? '#2A1C35' : st0.color} stroke={allFound ? st0.color : '#1A1220'} strokeWidth={px(1.4)} opacity={allFound ? 0.85 : 1} />
              <GlyphPaths glyph={GLYPHS[p0.spoiler ? 'lock' : st0.icon] ?? GLYPHS.bang} x={b.x} y={b.y} size={px(14.5)} stroke={allFound ? st0.color : '#1A1220'} width={2.3} />
              <Rect x={b.x + r - cw / 2 - px(1)} y={b.y - r - px(6)} width={cw} height={px(13)} rx={px(6.5)} fill="#1A1220" stroke={st0.color} strokeWidth={px(1.2)} />
              <SvgText x={b.x + r - px(1)} y={b.y - r + px(3.6)} textAnchor="middle" fontFamily={font.black} fontWeight="900" fontSize={px(9.5)} fill="#FFFFFF">{n}</SvgText>
            </G>
          );
        })}

        {sel && <Circle cx={sel.x} cy={sel.y} r={px(17)} fill="none" stroke="#FFFFFF" strokeWidth={px(2.4)} />}
        {sel && near && (
          <G pointerEvents="none">
            <SvgText x={sel.x} y={sel.y + px(32)} textAnchor="middle" fontFamily={font.bold} fontWeight="700" fontSize={px(12)} fill="#1A1220" stroke="#1A1220" strokeWidth={px(4)} strokeLinejoin="round">{labelOf(sel)}</SvgText>
            <SvgText x={sel.x} y={sel.y + px(32)} textAnchor="middle" fontFamily={font.bold} fontWeight="700" fontSize={px(12)} fill="#FFFFFF">{labelOf(sel)}</SvgText>
          </G>
        )}

        {far && regions.map((r) => {
          const fs = px(15);
          const props = { x: r.center.x, y: r.center.y + fs * 0.35, textAnchor: 'middle' as const, fontFamily: font.blackItalic, fontWeight: '900' as const, fontStyle: 'italic' as const, fontSize: fs };
          return (
            <G key={r.id} onPress={onRegion ? () => onRegion(r.id) : undefined} opacity={0.92}>
              <SvgText {...props} fill="#1A1220" stroke="#1A1220" strokeWidth={px(4)} strokeLinejoin="round">{r.name}</SvgText>
              <SvgText {...props} fill="#FFFFFF">{r.name}</SvgText>
            </G>
          );
        })}
      </Svg>

      {/* Credits: the map is gtadb.org's (CC BY 4.0), the places gta6map.io's. */}
      <View pointerEvents="box-none" style={[st.credit, { bottom: pad.bottom + 6, left: padL + 8 }]}>
        <Text style={st.creditText} onPress={() => Linking.openURL(MAP_CREDIT.url)} accessibilityRole="link">{t('Mapa: {a} ({b})', { a: MAP_CREDIT.name, b: MAP_CREDIT.license })}</Text>
        {source && <Text style={st.creditText} onPress={() => Linking.openURL(source.url)} accessibilityRole="link">{t('Ubicaciones: {a}', { a: source.name })}</Text>}
      </View>

      <View pointerEvents="box-none" style={[st.controls, { top: pad.top + 8, right: padR + 12 }]}>
        <Ctl label={t('Acercar')} onPress={() => zoomAt(1 / 1.8)}><Text style={st.sign}>+</Text></Ctl>
        <Ctl label={t('Alejar')} onPress={() => zoomAt(1.8)}><Text style={st.sign}>−</Text></Ctl>
        <Ctl label={t('Ver toda Leonida')} onPress={() => glide(home())}><Icon name="globe" size={18} /></Ctl>
      </View>
    </View>
  );
});

const Ctl = memo(function Ctl({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [st.ctl, pressed && { backgroundColor: 'rgba(26,18,32,0.95)' }]}>
      {children}
    </Pressable>
  );
});

const st = StyleSheet.create({
  controls: { position: 'absolute', gap: 8 },
  credit: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap', gap: 4, maxWidth: 300 },
  creditText: { fontFamily: font.bold, fontSize: 10, color: 'rgba(255,255,255,0.85)', backgroundColor: 'rgba(26,18,32,0.62)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  ctl: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,18,32,0.78)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  sign: { fontFamily: font.black, fontSize: 22, lineHeight: 24, color: color.text, marginTop: -2 },
});
