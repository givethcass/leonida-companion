// Mapa: the game's map (gtadb.org's reconstruction) with the game's own places, 111 kinds from gta6map.io (used
// with permission), and the player's progress on each, like the app's map. A sidebar on the left holds the progress, search, the "still to find",
// favorites and spoiler filters, and every group and category to show, hide or show alone; the map fills the
// rest. A region (#/mapa/<region>) lights that region and counts only what is in it; a point
// (#/mapa/punto/<id>) opens on its card, so a place can be shared as a link.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { boxOf, fold, GROUP_GLYPH } from '@poi';
import { api, type MapArea, type MapSource, type Poi, type PoiCategory, type PoiGroup, type Region, type RegionDetail, type RegionId } from '../lib/api';
import { useApp } from '../lib/app';
import { ART, REGION_COLOR } from '../lib/content';
import { useMarks } from '../lib/marks';
import { Icon, Progress } from '../ui/bits';
import { PoiIcon } from '../ui/PoiIcon';
import { PoiMap, type PoiMapHandle } from '../ui/PoiMap';

// What shows the first time: the story, the robberies and everything there is to collect.
const FIRST = new Set(['important', 'missions', 'crime', 'collectibles', 'cards']);
const fmt = (n: number) => n.toLocaleString('en-US');
type Hit = { key: string; label: string; sub: string; icon?: string; tint?: string; run: () => void };
type Filters = { hidden: Set<string> | null; missing: boolean; favOnly: boolean; shield: boolean };
// The filters outlive the page, so choosing a region (a new route) keeps what is shown.
const saved: Filters = { hidden: null, missing: false, favOnly: false, shield: true };

export function Mapa({ region, point }: { region?: string; point?: string }) {
  const { go, t, lang } = useApp();
  // Read once: the points do not change with the demo clock, and a new array each render would re-run every effect.
  const regions = useMemo(() => api.get<Region[]>('/map/regions'), []);
  const groups = useMemo(() => api.get<PoiGroup[]>('/map/poi/groups'), []);
  const all = useMemo(() => api.get<Poi[]>('/map/poi'), []);
  const areas = useMemo(() => api.get<MapArea[]>('/map/areas'), []);
  const source = useMemo(() => api.get<MapSource>('/map/source'), []);
  const marks = useMarks();
  const map = useRef<PoiMapHandle>(null);
  const focus = regions.some((r) => r.id === region) ? (region as RegionId) : undefined;
  const points = useMemo(() => (focus ? all.filter((p) => p.region === focus) : all), [all, focus]);

  const cats = useMemo(() => new Map(groups.flatMap((g) => g.categories.map((c) => [c.id, { cat: c, group: g }] as const))), [groups]);
  const [hidden, setHidden] = useState<Set<string>>(() => saved.hidden ?? new Set(groups.filter((g) => !FIRST.has(g.id)).flatMap((g) => g.categories.map((c) => c.id))));
  const [missing, setMissing] = useState(saved.missing);
  const [favOnly, setFavOnly] = useState(saved.favOnly);
  const [shield, setShield] = useState(saved.shield);
  useEffect(() => { Object.assign(saved, { hidden, missing, favOnly, shield }); }, [hidden, missing, favOnly, shield]);
  const [selected, setSelected] = useState<string | undefined>(point);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const list = useRef<HTMLDivElement>(null);
  // The rail: open a group and scroll the list to it.
  const jump = (id: string) => {
    setClosed((s) => { const n = new Set(s); n.delete(id); return n; });
    requestAnimationFrame(() => {
      const el = list.current?.querySelector<HTMLElement>(`[data-group="${id}"]`);
      if (el && list.current) list.current.scrollTo({ top: el.offsetTop - 12, behavior: 'smooth' });
    });
  };
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const labelOf = useCallback((p: Poi) => {
    if (p.spoiler && shield) return t('Misión oculta');
    // The game's own names stay as they are; story titles are the app's and translate.
    return p.name ? (p.exact ? p.name : t(p.name)) : `${t(cats.get(p.cat)!.cat.one)} ${p.n}`;
  }, [cats, shield, t]);
  const styleOf = useCallback((p: Poi) => { const k = cats.get(p.cat)!; return { color: k.group.color, icon: k.cat.icon }; }, [cats]);
  const stateOf = useCallback((p: Poi) => ({ found: marks.isFound(p), fav: marks.isFav(p.id) }), [marks]);

  const visible = useMemo(() => points.filter((p) => !hidden.has(p.cat) && (!shield || !p.spoiler) && (!missing || !marks.isFound(p)) && (!favOnly || marks.isFav(p.id))),
    [points, hidden, shield, missing, favOnly, marks]);
  // Per category: how many there are here, how many are found and how many the shield hides.
  const counts = useMemo(() => {
    const m = new Map<string, { total: number; found: number; spoilers: number }>();
    for (const p of points) {
      const c = m.get(p.cat) ?? { total: 0, found: 0, spoilers: 0 };
      c.total++; if (marks.isFound(p)) c.found++; if (p.spoiler) c.spoilers++;
      m.set(p.cat, c);
    }
    return m;
  }, [points, marks]);
  const totalFound = [...counts.values()].reduce((s, c) => s + c.found, 0);
  const sel = selected ? all.find((p) => p.id === selected) : undefined;

  // A shared link opens on its point.
  useEffect(() => {
    const p = point ? all.find((x) => x.id === point) : undefined;
    if (!p) return;
    setHidden((h) => { if (!h.has(p.cat)) return h; const n = new Set(h); n.delete(p.cat); return n; });
    if (p.spoiler) setShield(false);
    map.current?.focus(p);
  }, [point, all]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSelected(undefined); setQuery(''); } };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const only = (ids: string[]) => {
    setHidden(new Set([...cats.keys()].filter((id) => !ids.includes(id))));
    setMissing(false); setFavOnly(false);
    map.current?.fit(boxOf(points.filter((p) => ids.includes(p.cat) && (!shield || !p.spoiler)), 40));
  };
  const toggleCat = (id: string) => setHidden((h) => { const n = new Set(h); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleGroup = (g: PoiGroup) => setHidden((h) => {
    const n = new Set(h); const on = g.categories.some((c) => !h.has(c.id));
    for (const c of g.categories) if (on) n.add(c.id); else n.delete(c.id);
    return n;
  });
  // Focus once the card is open, so the point centers in the room the card leaves.
  const show = (p: Poi) => { setHidden((h) => { if (!h.has(p.cat)) return h; const n = new Set(h); n.delete(p.cat); return n; }); setSelected(p.id); requestAnimationFrame(() => map.current?.focus(p)); };
  const copy = async (p: Poi) => {
    const link = `${location.href.split('#')[0]}#/mapa/punto/${p.id}`;
    try { await navigator.clipboard.writeText(link); } catch { /* not allowed here */ }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };

  const hits = useMemo<Hit[]>(() => {
    const q = fold(query.trim());
    if (q.length < 2) return [];
    const out: Hit[] = [];
    for (const r of regions) if (fold(r.name).includes(q)) out.push({ key: r.id, label: r.name, sub: t('Región'), run: () => go(`mapa/${r.id}`) });
    for (const a of areas) if (fold(a.name).includes(q)) out.push({ key: a.name, label: a.name, sub: regions.find((r) => r.id === a.region)?.name ?? '', run: () => map.current?.fit([a.x - 60, a.y - 60, a.x + 60, a.y + 60]) });
    for (const { cat, group } of cats.values()) {
      if (fold(t(cat.name)).includes(q) || fold(t(cat.one)).includes(q)) out.push({ key: cat.id, label: t(cat.name), sub: `${t(group.name)} · ${fmt(cat.total)}`, icon: cat.icon, tint: group.color, run: () => only([cat.id]) });
    }
    for (const p of points) if (p.name && !(p.spoiler && shield) && fold(labelOf(p)).includes(q)) {
      const k = cats.get(p.cat)!;
      out.push({ key: p.id, label: labelOf(p), sub: `${t(k.cat.one)} · ${p.area}`, icon: k.cat.icon, tint: k.group.color, run: () => show(p) });
    }
    return out.slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, cats, regions, areas, points, shield, t]);

  return (
    <div className="h-[calc(100vh-76px)] min-h-[620px] flex border-t border-white/10">
      <aside className="w-[440px] shrink-0 flex flex-col bg-[#1a1220] border-r border-white/10">
        <div className="p-6 pb-4 border-b border-white/10 space-y-4">
          <div>
            <div className="eyebrow text-[11px] text-subtle">{focus ? t('Contando solo {a}', { a: regions.find((r) => r.id === focus)!.name }) : t('Encontrado')}</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="display text-[44px] tabular">{fmt(totalFound)}</span>
              <span className="text-subtle font-bold tabular">/ {fmt(points.length)}</span>
            </div>
            <Progress value={totalFound / Math.max(points.length, 1)} className="mt-2" />
          </div>
          <div className="relative">
            <label className="flex items-center gap-2.5 h-12 px-4 rounded-2xl bg-white/6 border border-white/12 focus-within:border-amber">
              <Icon name="pin" className="size-[18px] text-subtle shrink-0" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Buscar en Leonida')} aria-label={t('Buscar en Leonida')}
                onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) { hits[0].run(); setQuery(''); } }} style={{ outline: 'none' }}
                className="flex-1 min-w-0 bg-transparent outline-none focus-visible:outline-none text-[15px] font-semibold placeholder:text-subtle" />
              {query && <button onClick={() => setQuery('')} aria-label={t('Borrar búsqueda')} className="text-subtle hover:text-white text-xl leading-none">×</button>}
            </label>
            {fold(query.trim()).length >= 2 && (
              <div className="absolute z-20 left-0 right-0 top-[calc(100%+6px)] rounded-2xl bg-[#241830] border border-white/15 shadow-2xl p-1.5">
                {hits.length ? hits.map((h) => (
                  <button key={h.key} onClick={() => { h.run(); setQuery(''); }} className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/8 text-left">
                    {h.icon ? <PoiIcon icon={h.icon} tint={h.tint!} size={30} /> : <span className="grid place-items-center size-[30px] rounded-full bg-white/10"><Icon name="map" className="size-4 text-muted" /></span>}
                    <span className="min-w-0"><span className="block font-bold truncate">{h.label}</span><span className="block text-xs text-subtle truncate">{h.sub}</span></span>
                  </button>
                )) : <div className="p-3 text-sm text-subtle">{t('Sin resultados')}</div>}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip on={missing} tint="#FFAD36" onClick={() => setMissing((v) => !v)}>{t('Me falta')}</Chip>
            <Chip on={favOnly} tint="#FFAD36" onClick={() => setFavOnly((v) => !v)} label={t('Solo favoritos')}>★ {marks.favCount}</Chip>
            <Chip on={shield} tint="#5FD3A0" onClick={() => setShield((v) => !v)}><Icon name="shield" className="size-4" />{t('Escudo anti-spoilers')}</Chip>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex">
        <nav aria-label={t('Grupos')} className="w-[60px] shrink-0 overflow-y-auto py-3 flex flex-col items-center gap-1 border-r border-white/10 [scrollbar-width:none]">
          {groups.map((g) => {
            const on = g.categories.some((c) => counts.has(c.id) && !hidden.has(c.id));
            if (!g.categories.some((c) => counts.has(c.id))) return null;
            return (
              <button key={g.id} onClick={() => jump(g.id)} title={t(g.name)} aria-label={t('Ir a {a}', { a: t(g.name) })}
                className={`size-11 grid place-items-center rounded-xl transition-colors hover:bg-white/10 ${on ? 'bg-white/8' : ''}`}>
                <PoiIcon icon={GROUP_GLYPH[g.id] ?? 'bang'} tint={on ? g.color : '#8f7f9b'} size={24} plain />
              </button>
            );
          })}
        </nav>
        <div ref={list} className="relative flex-1 min-w-0 overflow-y-auto p-5 pt-5 space-y-5 [scrollbar-width:thin]">
          {focus && <RegionCard id={focus} />}
          <div className="flex gap-2">
            <button onClick={() => { setHidden(new Set()); map.current?.fit(null); }} className="h-9 px-4 rounded-full bg-white/8 hover:bg-white/14 text-sm font-bold">{t('Mostrar todo')}</button>
            <button onClick={() => setHidden(new Set(cats.keys()))} className="h-9 px-4 rounded-full bg-white/8 hover:bg-white/14 text-sm font-bold">{t('Ocultar todo')}</button>
          </div>
          <p className="text-xs text-subtle -mt-2">{t('Haz clic en una categoría para mostrarla u ocultarla; pasa el cursor y elige Solo para ver solo esa.')}</p>
          {groups.map((g) => {
            const here = g.categories.filter((c) => counts.has(c.id));
            if (!here.length) return null;
            const on = here.filter((c) => !hidden.has(c.id)).length;
            const total = here.reduce((s, c) => s + counts.get(c.id)!.total, 0);
            const found = here.reduce((s, c) => s + counts.get(c.id)!.found, 0);
            const open = !closed.has(g.id);
            return (
              <section key={g.id} data-group={g.id}>
                <div className="flex items-center gap-2">
                  <button onClick={() => setClosed((s) => { const n = new Set(s); if (n.has(g.id)) n.delete(g.id); else n.add(g.id); return n; })} aria-expanded={open}
                    className="flex-1 flex items-center gap-2.5 h-9 text-left min-w-0 group/head">
                    <svg viewBox="0 0 24 24" className={`size-4 text-subtle transition-transform ${open ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
                    <span className="eyebrow text-[12px] text-muted group-hover/head:text-white truncate">{t(g.name)}</span>
                    <span className="ml-auto text-xs text-subtle font-bold tabular whitespace-nowrap">{fmt(found)}/{fmt(total)}</span>
                  </button>
                  <button onClick={() => toggleGroup(g)} role="checkbox" aria-checked={on > 0} aria-label={t('Mostrar u ocultar {a}', { a: t(g.name) })} title={t('Mostrar u ocultar {a}', { a: t(g.name) })}
                    className={`size-9 grid place-items-center rounded-lg hover:bg-white/10 ${on > 0 ? 'text-white' : 'text-subtle'}`}>
                    <Icon name={on > 0 ? 'eye' : 'eyeOff'} className="size-5" />
                  </button>
                </div>
                {open && (
                  <div className="space-y-1.5 mt-2">
                    {here.map((c) => <CatRow key={c.id} c={c} tint={g.color} n={counts.get(c.id)!} on={!hidden.has(c.id)} shield={shield} onToggle={() => toggleCat(c.id)} onOnly={() => only([c.id])} />)}
                  </div>
                )}
              </section>
            );
          })}
          <section>
            <div className="eyebrow text-[11px] text-subtle mb-2">{t('Regiones')}</div>
            <div className="space-y-1">
              {focus && (
                <a href="#/mapa" className="flex items-center gap-3 px-3 h-11 rounded-xl hover:bg-white/6 font-bold">
                  <Icon name="back" className="size-4 text-subtle" />{t('Toda Leonida')}
                </a>
              )}
              {regions.map((r) => (
                <a key={r.id} href={`#/mapa/${r.id}`} aria-current={r.id === focus ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 h-11 rounded-xl hover:bg-white/6 ${r.id === focus ? 'bg-white/8' : ''}`}>
                  <span className="size-2.5 rounded-full" style={{ background: REGION_COLOR[r.id] }} />
                  <span className="font-bold flex-1">{r.name}</span>
                  <span className="text-xs text-subtle font-bold">{t('Faltan {a}', { a: r.left ?? 0 })}</span>
                </a>
              ))}
            </div>
          </section>
          <p className="text-subtle text-xs leading-relaxed pb-2">{t('El mapa es el del juego, reconstruido por la comunidad de gtadb.org (CC BY 4.0). Las ubicaciones, sus nombres y categorías son las de gta6map.io, con su permiso. Solo las misiones de la historia van en un punto aproximado de su región.')}</p>
        </div>
        </div>
      </aside>

      <div className="relative flex-1 min-w-0">
        <PoiMap ref={map} regions={regions} areas={areas} points={visible} styleOf={styleOf} stateOf={stateOf} labelOf={labelOf}
          focus={focus} selected={selected} onSelect={(p) => setSelected(p?.id)} pad={sel ? { right: 400 } : {}} source={source}
          hint={t('Arrastra para moverte, rueda para acercar. Cada punto está donde lo pone el juego.')} />
        {sel && (
          <PlaceCard key={sel.id} p={sel} label={labelOf(sel)} k={cats.get(sel.cat)!} region={regions.find((r) => r.id === sel.region)!}
            found={marks.isFound(sel)} fav={marks.isFav(sel.id)} hiddenMission={!!sel.spoiler && shield} copied={copied}
            link={sel.exact ? `${lang === 'en' ? source.link : source.linkEs}${encodeURIComponent(sel.id)}` : undefined} linkName={source.name}
            onFound={() => marks.toggleFound(sel)} onFav={() => marks.toggleFav(sel.id)} onCopy={() => copy(sel)} onOnly={() => only([sel.cat])} onClose={() => setSelected(undefined)} />
        )}
      </div>
    </div>
  );
}

function Chip({ on, tint, onClick, label, children }: { on: boolean; tint: string; onClick: () => void; label?: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} role="checkbox" aria-checked={on} aria-label={label}
      className={`h-9 px-3.5 rounded-full inline-flex items-center gap-2 text-sm font-bold border transition-colors ${on ? 'text-white' : 'text-subtle border-white/12 hover:border-white/30'}`}
      style={on ? { borderColor: tint, background: `${tint}22` } : undefined}>
      {children}
    </button>
  );
}

function CatRow({ c, tint, n, on, shield, onToggle, onOnly }: { c: PoiCategory; tint: string; n: { total: number; found: number; spoilers: number }; on: boolean; shield: boolean; onToggle: () => void; onOnly: () => void }) {
  const { t } = useApp();
  const done = n.found === n.total;
  return (
    <div className={`group relative rounded-xl border transition-colors ${on ? 'bg-white/8 border-white/10 hover:bg-white/12' : 'bg-white/[0.02] border-transparent hover:bg-white/6'}`}>
      <button onClick={onToggle} role="checkbox" aria-checked={on} className="w-full flex items-center gap-3 h-12 pl-2.5 pr-16 text-left">
        <PoiIcon icon={c.icon} tint={tint} size={30} muted={!on} />
        <span className="min-w-0 flex-1">
          <span className={`block text-[14px] font-bold truncate ${on ? '' : 'text-subtle'}`}>{t(c.name)}</span>
          {shield && n.spoilers > 0 && <span className="block text-[11px] text-subtle -mt-0.5">{t('{a} ocultas', { a: n.spoilers })}</span>}
        </span>
      </button>
      <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-bold tabular pointer-events-none group-hover:opacity-0 transition-opacity ${done ? 'text-mint' : on ? 'text-muted' : 'text-subtle'}`}>{n.found}/{n.total}</span>
      <button onClick={onOnly} aria-label={t('Ver solo {a}', { a: t(c.name) })}
        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 px-2.5 rounded-md bg-white text-bg text-[12px] font-extrabold opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity">{t('Solo')}</button>
    </div>
  );
}

function RegionCard({ id }: { id: RegionId }) {
  const { t } = useApp();
  const d = api.get<RegionDetail>(`/map/regions/${id}`);
  const tint = REGION_COLOR[id];
  return (
    <div className="rounded-[22px] overflow-hidden border border-white/10 bg-white/4">
      <div className="relative h-28">
        <img src={ART[id]} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] via-[#1a1220]/40 to-transparent" />
        <div className="absolute left-4 bottom-3">
          <div className="eyebrow text-[10px] text-white/85 flex items-center gap-1.5 [text-shadow:0_1px_6px_rgb(0_0_0/0.6)]"><span className="size-2 rounded-full" style={{ background: tint }} />{t(d.region.kind)} · {t('Condado de {a}', { a: d.region.county })}</div>
          <div className="display text-[30px] mt-1">{d.region.name}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 p-3">
        <div className="rounded-xl bg-white/5 px-3 py-2"><div className="display text-[22px] tabular" style={{ color: tint }}>{d.missions.done}/{d.missions.total}</div><div className="eyebrow text-[10px] text-subtle mt-0.5">{t('Misiones')}</div></div>
        <div className="rounded-xl bg-white/5 px-3 py-2"><div className="display text-[22px] tabular" style={{ color: tint }}>{t('{a} h', { a: d.hours })}</div><div className="eyebrow text-[10px] text-subtle mt-0.5">{t('Tiempo de juego')}</div></div>
      </div>
    </div>
  );
}

function PlaceCard({ p, label, k, region, found, fav, hiddenMission, copied, link, linkName, onFound, onFav, onCopy, onOnly, onClose }: {
  p: Poi; label: string; k: { cat: PoiCategory; group: PoiGroup }; region: Region; found: boolean; fav: boolean; hiddenMission: boolean; copied: boolean;
  /** The place's page on gta6map.io, for the game's own places. */ link?: string; linkName: string;
  onFound: () => void; onFav: () => void; onCopy: () => void; onOnly: () => void; onClose: () => void;
}) {
  const { t } = useApp();
  const story = p.cat === 'story';
  const status = story ? (p.status === 'done' ? t('Completada') : p.status === 'current' ? t('Ahora') : t('Bloqueada')) : found ? t('Encontrado') : t('Te falta');
  const good = found || p.status === 'current';
  const btn = 'h-10 px-4 rounded-full inline-flex items-center justify-center gap-2 text-sm font-bold border transition-colors';
  return (
    <div className="absolute top-5 right-5 w-[370px] rounded-[24px] bg-[#1a1220]/95 backdrop-blur-xl border border-white/15 shadow-2xl p-5 animate-rise" role="dialog" aria-label={label}>
      <div className="flex items-start gap-3.5">
        <PoiIcon icon={hiddenMission ? 'lock' : k.cat.icon} tint={k.group.color} size={52} found={found} />
        <div className="flex-1 min-w-0">
          <div className="eyebrow text-[11px] truncate" style={{ color: k.group.color }}>{t(k.cat.name)}</div>
          <div className="font-extrabold text-[21px] leading-tight mt-1">{label}</div>
          <div className="text-subtle text-sm mt-1">{t('Cerca de {a}', { a: p.area })} · {region.name}{story && p.chapter ? ` · ${t('Cap. {a}', { a: p.chapter })}` : ''}</div>
        </div>
        <button onClick={onClose} aria-label={t('Cerrar')} className="grid place-items-center size-8 rounded-full bg-white/8 hover:bg-white/15 text-lg leading-none shrink-0">×</button>
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-4">
        <span className="h-7 px-3 rounded-full inline-flex items-center text-xs font-extrabold" style={{ background: good ? 'rgb(95 211 160 / 0.18)' : 'rgb(255 173 54 / 0.18)', color: found ? '#5FD3A0' : p.status === 'current' ? '#FF8FB8' : '#FFAD36' }}>{status}</span>
        {hiddenMission && <span className="text-xs text-subtle">{t('El escudo anti-spoilers oculta su nombre.')}</span>}
      </div>
      {k.cat.desc && <p className="text-[14px] leading-relaxed text-muted mt-3">{t(k.cat.desc)}</p>}
      <div className="flex gap-2 mt-4">
        {story
          ? <a href="#/historia/story" className={`${btn} flex-1 bg-amber text-on-amber border-amber hover:brightness-110`}>{t('Ver en Mi historia')}</a>
          : <button onClick={onFound} className={`${btn} flex-1 ${found ? 'bg-mint/15 border-mint/50 text-mint' : 'bg-amber text-on-amber border-amber hover:brightness-110'}`}><Icon name="check" className="size-4" />{found ? t('Desmarcar') : t('Marcar encontrado')}</button>}
        <button onClick={onFav} aria-pressed={fav} className={`${btn} ${fav ? 'bg-amber/15 border-amber/60 text-amber' : 'bg-white/6 border-white/15 hover:border-white/35'}`}><Icon name="star" className="size-4" fill={fav} />{fav ? t('Guardado') : t('Guardar')}</button>
      </div>
      <div className="flex items-center justify-between mt-3">
        <button onClick={onOnly} className="text-sm font-bold text-amber hover:underline">{t('Ver solo esta categoría')} →</button>
        <button onClick={onCopy} className="text-sm font-bold text-subtle hover:text-white inline-flex items-center gap-1.5"><Icon name="pin" className="size-4" />{copied ? t('Enlace copiado') : t('Copiar enlace')}</button>
      </div>
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-sm font-bold text-subtle hover:text-white">
          {t('Ver en {a}', { a: linkName })}<span aria-hidden>↗</span>
        </a>
      )}
    </div>
  );
}
