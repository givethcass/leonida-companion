// Renders the nine key screens from the seed. Spanish is the source text; t() translates.
const D = DATA;
let LANG = 'es';
const compiled = CAT.templates.map(([es, en]) => {
  const names = [...es.matchAll(/\{(\w)\}/g)].map((m) => m[1]);
  const re = new RegExp('^' + es.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\w)\\?\}/g, '(.+?)') + '$');
  return { re, names, en };
});
function t(s, vars) {
  if (vars) s = s.replace(/\{(\w)\}/g, (_, k) => vars[k]);
  if (LANG === 'es' || s == null) return s;
  if (s in CAT.exact) return CAT.exact[s];
  for (const { re, names, en } of compiled) { const m = s.match(re); if (m) return names.reduce((o, n, i) => o.replace(`{${n}}`, t(m[i + 1])), en); }
  return s;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const T = (s, v) => esc(t(s, v));
const money = (n) => n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}K` : `$${n}`;
const num = (n) => n.toLocaleString(LANG === 'es' ? 'es-MX' : 'en-US');
const NOW = Date.parse(D.meta.now);
const ago = (iso) => { const d = Math.floor((NOW - Date.parse(iso)) / 864e5); return d <= 0 ? T('Hoy') : d === 1 ? T('Ayer') : T('Hace {a} días', { a: d }); };
const region = (id) => D.regions.find((r) => r.id === id);
const P = D.player;
const current = D.missions.find((m) => m.status === 'current');
const chapter = (n) => D.chapters.find((c) => c.n === n);
const TYPE = { shop: ['Tiendas', '#FFAD36'], safehouse: ['Escondites', '#FF8FB8'], landmark: ['Lugares', '#FFFFFF'], service: ['Servicios', '#5FD3A0'] };
const RC = { 'mount-kalaga': '#5FD3A0', ambrosia: '#FFAD36', 'port-gellhorn': '#9EC7FF', grassrivers: '#7BCF8E', 'vice-city': '#FF8FB8', 'leonida-keys': '#6FE0E0' };

function phone(tab, body) {
  const tabs = [['home', 'Inicio'], ['news', 'Noticias'], ['map', 'Mapa'], ['story', 'Historia'], ['social', 'Comunidad']];
  return `<div class="ph"><div class="sc"><div class="sb"><span>9:41</span><span>5G</span></div><div class="bd">${body}</div>
  <div class="nav">${tabs.map(([k, l]) => `<span class="${k === tab ? 'on' : ''}"><svg><use href="#i-${k}"/></svg>${T(l)}</span>`).join('')}</div></div></div>`;
}
function skyArt(h = 150) {
  return `<svg class="art" viewBox="0 0 280 ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle class="sun" cx="185" cy="${h - 54}" r="34" fill="#ffe08a" opacity=".85"/>
    <g fill="#ffc76b" opacity=".5"><rect x="0" y="${h - 40}" width="280" height="3"/><rect x="0" y="${h - 32}" width="280" height="2"/></g>
    <path d="M0 ${h}V${h - 32}h18v-14h10v14h14v-22h12v22h20v-30h8v30h16v-18h14v18h168v${32}z" fill="#58365f" opacity=".55"/>
    <g color="#3a2240"><use href="#palm" x="6" y="${h - 128}" width="56" height="128"/><use href="#palm" x="214" y="${h - 112}" width="46" height="112"/><use href="#palm" x="240" y="${h - 138}" width="40" height="138"/></g></svg>`;
}
const LAND = 'M60 360 L110 110 L420 70 L700 60 L820 110 L850 300 L870 520 L910 720 L955 900 L965 1060 L930 1160 L860 1220 L780 1215 L700 1150 L630 1060 L560 960 L480 870 L430 760 L390 640 L320 560 L230 540 L140 500 Z';
const KEYS = [[420, 1318, 40, 12], [500, 1292, 46, 11], [575, 1318, 34, 10], [630, 1340, 42, 12], [690, 1302, 36, 11], [740, 1270, 28, 9]];
function mapSvg({ focus, types = ['shop', 'safehouse', 'landmark', 'service'], labels = true } = {}) {
  const vb = focus ? (() => { const c = region(focus).center; return `${c.x - 300} ${c.y - 170} 600 336`; })() : '0 0 1000 1400';
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" style="${focus ? 'height:100%' : ''}" role="img" aria-label="${T('Mapa')}"><defs><clipPath id="land${focus || ''}"><path d="${LAND}"/>${KEYS.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}</clipPath></defs>
  <rect x="-500" y="-500" width="2000" height="2400" fill="#2d5b78"/>
  <g fill="none" stroke="#ffffff10" stroke-width="2">${[...Array(14)].map((_, i) => `<path d="M-500 ${i * 110} q500 -40 2000 0"/>`).join('')}</g>
  <path d="${LAND}" fill="#3c2a48" stroke="#ffffff30" stroke-width="3"/>${KEYS.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3c2a48" stroke="#ffffff30" stroke-width="3"/>`).join('')}
  <path d="M420 1318 L740 1270" stroke="#ffffff40" stroke-width="3" stroke-dasharray="6 6"/>
  <g clip-path="url(#land${focus || ''})" opacity=".32">${D.regions.map((r) => `<circle cx="${r.center.x}" cy="${r.center.y}" r="${r.id === 'leonida-keys' ? 230 : 210}" fill="${RC[r.id]}"/>`).join('')}</g>
  <path d="M590 980 Q700 940 820 960 L860 1040" stroke="#ffffff22" stroke-width="5" fill="none"/>
  ${D.places.filter((p) => types.includes(p.type) && (!focus || p.region === focus)).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${focus ? 11 : 13}" fill="${TYPE[p.type][1]}" stroke="#1a1220" stroke-width="4"/>`).join('')}
  ${labels && !focus ? D.regions.filter((r) => !focus || r.id === focus).map((r) => `<text x="${r.center.x}" y="${r.center.y + (focus ? -60 : 0)}" text-anchor="middle" font-family="Inter Tight,Arial" font-weight="800" font-size="${focus ? 40 : 38}" fill="#fff" stroke="#1a1220" stroke-width="8" paint-order="stroke">${esc(r.name)}</text>`).join('') : ''}
  </svg>`;
}
function carArt(cls, color) {
  const fill = { 'Rosa atardecer': '#FF8FB8', Turquesa: '#4FD6D6', 'Blanco perla': '#F3EEF5', 'Negro mate': '#2A2230', 'Naranja mango': '#FFAD36', 'Verde pantano': '#6FA36A' }[color] || '#FFAD36';
  if (/Lancha|Hidro/.test(cls)) return `<svg viewBox="0 0 64 40"><path d="M4 26h50l6-8H24l-6-6h-8l-2 6H6z" fill="${fill}"/><path d="M0 32q8-4 16 0t16 0 16 0 16 0" stroke="#9ED8FF" stroke-width="2" fill="none"/></svg>`;
  if (/Moto/.test(cls)) return `<svg viewBox="0 0 64 40"><circle cx="14" cy="28" r="8" fill="none" stroke="#fff" stroke-width="3"/><circle cx="50" cy="28" r="8" fill="none" stroke="#fff" stroke-width="3"/><path d="M14 28l12-12h14l10 12M30 16l-4-6h8" stroke="${fill}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 64 40"><path d="M4 28v-6l8-2 8-8h22l10 8 8 2v6z" fill="${fill}"/><path d="M22 14h8v6h-14zM34 14h7l6 6H34z" fill="#1a1220" opacity=".55"/><circle cx="16" cy="29" r="6" fill="#120c17" stroke="#fff" stroke-width="2"/><circle cx="48" cy="29" r="6" fill="#120c17" stroke="#fff" stroke-width="2"/></svg>`;
}

const S = {};
S.home = () => {
  const vc = D.collectibles.reduce((s, c) => s + (c.perRegion.find((r) => r.region === 'vice-city').total - c.perRegion.find((r) => r.region === 'vice-city').found), 0);
  const feat = D.news.filter((n) => Date.parse(n.publishedAt) <= NOW).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  const sp = D.sponsors[0];
  return phone('home', `
  <div class="sky" style="height:150px">${skyArt(150)}<div class="t"><div class="ov">${T('Cap. {a}', { a: current.chapter })} · ${esc(region(current.region).name)}</div><div class="h">${T('Sigue donde te quedaste')}</div></div></div>
  <div class="card"><div class="row"><span class="ov">${T('Historia')}</span><b>${P.storyPercent}%</b></div><div class="pg" style="margin:7px 0 6px"><i style="width:${P.storyPercent}%"></i></div><div class="row"><span class="mut">${T('Misión actual')}</span><b>${T(current.title)}</b></div></div>
  <div class="two"><div class="card"><div class="ov">Jason</div><div class="big">${money(P.money.jason)}</div></div><div class="card"><div class="ov">Lucia</div><div class="big">${money(P.money.lucia)}</div></div></div>
  <div class="card"><div class="row"><span><span class="ov">${T('Te falta en {a}', { a: 'Vice City' })}</span><br><b>${T('{a} coleccionables', { a: vc })}</b></span><span>›</span></div></div>
  <div class="card"><div class="row"><span class="pill pink">${T('Destacada')}</span><span class="mut">${ago(feat.publishedAt)}</span></div><b style="display:block;margin-top:6px;font-size:13px">${T(feat.title)}</b></div>
  <div class="card" style="background:linear-gradient(90deg,#ff8fb833,#ffad3622)"><div class="row"><span><span class="pill">${T('Patrocinado')}</span> <b>${esc(sp.name)}</b></span></div><div class="mut" style="font-size:11.5px;margin-top:4px">${T(sp.line)}</div></div>`);
};
S.news = () => {
  const KIND = { launch: ['Lanzamiento', 'amber'], patch: ['Parche', ''], guide: ['Guía', 'ok'], 'known-issue': ['Problema conocido', 'pink'], event: ['Evento', 'amber'], online: ['Online, próximamente', 'pink'] };
  const items = D.news.filter((n) => Date.parse(n.publishedAt) <= NOW).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const [first, ...rest] = items;
  return phone('news', `<div class="h">${T('Noticias')}</div>
  <div class="sky" style="height:120px">${skyArt(120)}<div class="t"><span class="pill amber">${T(KIND[first.kind][0])}</span><div style="font-weight:800;font-size:15px;margin-top:4px">${T(first.title)}</div></div></div>
  <div class="mut" style="font-size:12px">${T(first.summary)}</div>
  <div class="list">${rest.map((n) => `<div class="li"><div class="grow"><span class="pill ${KIND[n.kind][1]}">${T(KIND[n.kind][0])}</span><b style="margin-top:4px">${T(n.title)}</b><small>${ago(n.publishedAt)}</small></div></div>`).join('')}</div>`);
};
S.map = () => phone('map', `<div class="row"><div class="h">Leonida</div><span class="pill amber">${T('{a} lugares', { a: D.places.length })}</span></div>
  <div class="chips">${Object.values(TYPE).map(([l, c], i) => `<span class="chip ${i < 3 ? 'on' : ''}"><i class="dot" style="width:8px;height:8px;background:${c}"></i>${T(l)}</span>`).join('')}</div>
  <div class="map">${mapSvg({ types: ['shop', 'safehouse', 'landmark'] })}</div>`);
S.region = () => {
  const r = region('vice-city');
  const places = D.places.filter((p) => p.region === r.id);
  const col = D.collectibles.map((c) => ({ name: c.name, ...c.perRegion.find((x) => x.region === r.id) }));
  const tot = col.reduce((s, c) => s + c.total, 0), found = col.reduce((s, c) => s + c.found, 0);
  return phone('map', `<div><div class="ov">${T(r.kind)}</div><div class="h">${esc(r.name)}</div><div class="mut" style="font-size:12px;margin-top:3px">${T(r.blurb)}</div></div>
  <div class="map" style="height:150px">${mapSvg({ focus: r.id })}</div>
  <div class="card"><div class="row"><span class="ov">${T('Progreso en la región')}</span><b>${found}/${tot}</b></div><div class="pg" style="margin-top:7px"><i style="width:${(found / tot) * 100}%"></i></div>
  ${col.map((c) => `<div class="row" style="margin-top:6px"><span class="mut">${T(c.name)}</span><b>${c.found}/${c.total}</b></div>`).join('')}</div>
  <div class="list">${places.slice(0, 3).map((p) => `<div class="li"><i class="dot" style="background:${TYPE[p.type][1]}"></i><div class="grow"><b>${esc(p.name)}</b><small>${T(TYPE[p.type][0])}</small></div><span>›</span></div>`).join('')}</div>`);
};
S.missions = () => {
  const chs = [6, 7, 8].map((n) => ({ ch: chapter(n), ms: D.missions.filter((m) => m.chapter === n) }));
  const MED = { gold: ['Oro', '#FFD166'], silver: ['Plata', '#DCCFE3'], bronze: ['Bronce', '#E0956A'] };
  const WHO = { jason: 'Jason', lucia: 'Lucia', duo: 'Dúo' };
  return phone('story', `<div class="row"><div class="h">${T('Mi historia')}</div><b>${P.storyPercent}%</b></div>
  <div class="pg"><i style="width:${P.storyPercent}%"></i></div>
  <div class="chips"><span class="chip on">${T('Misiones')}</span><span class="chip">${T('Garaje')}</span><span class="chip">${T('Propiedades')}</span><span class="chip">${T('Coleccionables')}</span></div>
  ${chs.map(({ ch, ms }) => `<div><div class="ov" style="margin:2px 0 5px">${T('Capítulo {a}', { a: ch.n })} · ${T(ch.title)}</div><div class="list">${ms.slice(0, ch.n === 7 ? 5 : 2).map((m) => `<div class="li" style="${m.status === 'current' ? 'box-shadow:inset 0 0 0 1.5px var(--primary)' : m.status === 'locked' ? 'opacity:.5' : ''};padding:6px 10px">
    <i class="dot" style="background:${m.status === 'done' ? MED[m.medal][1] : m.status === 'current' ? 'var(--primary)' : '#ffffff33'}"></i>
    <div class="grow"><b>${T(m.title)}</b><small>${esc(WHO[m.who] === 'Dúo' ? T('Dúo') : WHO[m.who])} · ${m.status === 'done' ? T(MED[m.medal][0]) : m.status === 'current' ? T('En curso') : T('Bloqueada')}</small></div></div>`).join('')}</div></div>`).join('')}`);
};
S.stats = () => {
  const J = P.stats.jason, L = P.stats.lucia;
  const rows = [['Distancia', `${J.distanceKm} km`, `${L.distanceKm} km`], ['Estrellas máx.', '★'.repeat(J.wantedMaxStars), '★'.repeat(L.wantedMaxStars)], ['Veces buscado', J.timesWanted, L.timesWanted], ['Tiros a la cabeza', J.headshots, L.headshots], ['Vehículos robados', J.vehiclesStolen, L.vehiclesStolen]];
  const maxH = Math.max(...P.timeByRegion.map((r) => r.hours));
  return phone('story', `<div class="h">Jason <span style="color:var(--subtle);font-weight:600">vs</span> Lucia</div>
  <div class="card"><div class="vs"><span class="l" style="color:var(--primary)">Jason</span><span></span><span class="r" style="color:var(--hi)">Lucia</span>
  ${rows.map(([k, a, b]) => `<span class="l">${a}</span><span class="c">${T(k)}</span><span class="r">${b}</span>`).join('')}</div></div>
  <div class="card"><div class="ov" style="margin-bottom:6px">${T('Juntos')}</div><div class="row"><span class="mut">${T('Misiones en dúo')}</span><b>${P.stats.duo.missionsTogether}</b></div><div class="row"><span class="mut">${T('Medallas de oro')}</span><b>${P.stats.duo.goldMedals}</b></div><div class="row"><span class="mut">${T('Fotos')}</span><b>${P.stats.duo.photosTaken}</b></div></div>
  <div class="card"><div class="ov" style="margin-bottom:6px">${T('Tiempo por región')} · ${T('{a} h', { a: P.playtimeHours })}</div><div style="display:grid;gap:5px">${[...P.timeByRegion].sort((a, b) => b.hours - a.hours).map((r) => `<div class="hbar"><span>${esc(region(r.region).name)}</span><span class="pg"><i style="width:${(r.hours / maxH) * 100}%;background:${RC[r.region]}"></i></span><span>${r.hours}</span></div>`).join('')}</div></div>
  <div class="card"><div class="ov">${T('Curiosidades')}</div><div style="font-size:12px;margin-top:4px">${T(P.curiosities[0])}</div></div>`);
};
S.garage = () => {
  const veh = (id) => D.vehicles.find((v) => v.id === id);
  const fav = D.garage.find((g) => g.favorite); const fv = veh(fav.vehicleId);
  return phone('story', `<div class="row"><div class="h">${T('Garaje')}</div><span class="pill">${D.garage.length}</span></div>
  <div class="sky" style="height:128px;background:linear-gradient(180deg,#ff8fb8,#ffad36)"><div style="position:absolute;inset:14px 50px 26px;z-index:1">${carArt(fv.class, fav.color).replace('<svg', '<svg style="width:100%;height:100%"')}</div><div class="t"><span class="pill amber">${T('Favorito')}</span> <b style="font-size:15px">${esc(fv.make)} ${esc(fv.model)}</b></div></div>
  <div class="row"><span class="mut">${T(fv.class)} · ${T(fav.color)}</span><b>${fv.topSpeedKmh} km/h</b></div>
  <div class="chips">${fav.mods.map((m) => `<span class="chip">${T(m)}</span>`).join('')}</div>
  <div class="list">${D.garage.filter((g) => !g.favorite).slice(0, 4).map((g) => { const v = veh(g.vehicleId); return `<div class="li car">${carArt(v.class, g.color)}<div class="grow"><b>${esc(v.make)} ${esc(v.model)}</b><small>${T(v.class)} · ${esc(g.owner === 'duo' ? T('Dúo') : g.owner[0].toUpperCase() + g.owner.slice(1))}</small></div></div>`; }).join('')}</div>`);
};
S.props = () => {
  const owned = D.properties.filter((p) => p.owned), sale = D.properties.filter((p) => !p.owned);
  const weekly = owned.reduce((s, p) => s + p.weekly, 0);
  return phone('story', `<div class="h">${T('Propiedades')}</div>
  <div class="card" style="background:linear-gradient(120deg,#ff8fb844,#ffad3633)"><div class="ov">${T('Ingreso semanal')}</div><div class="big" style="font-size:26px">${money(weekly)}</div><div class="mut" style="font-size:11.5px">${owned.length} ${T('Tuya').toLowerCase()} · ${T('Ganado')} ${money(owned.reduce((s, p) => s + p.earnedToDate, 0))}</div></div>
  <div class="list">${owned.map((p) => `<div class="li"><i class="dot" style="background:${RC[p.region]}"></i><div class="grow"><b>${esc(p.name)}</b><small>${esc(region(p.region).name)} · ${T('Ganado')} ${money(p.earnedToDate)}</small></div><span class="pill ok">+${money(p.weekly)}</span></div>`).join('')}</div>
  <div class="ov">${T('En venta')}</div>
  <div class="list">${sale.map((p) => `<div class="li" style="opacity:.85"><i class="dot" style="background:${RC[p.region]}"></i><div class="grow"><b>${esc(p.name)}</b><small>${esc(region(p.region).name)} · +${money(p.weekly)}</small></div><b>${money(p.price)}</b></div>`).join('')}</div>`);
};
S.social = () => {
  const hues = [['#ff8fb8', '#ffad36'], ['#2bc5c8', '#1a6f9c'], ['#77466c', '#2a1c36'], ['#ffad36', '#ff6f5e'], ['#5fd3a0', '#1d6a5a'], ['#ff6fae', '#58365f']];
  return phone('social', `<div class="h">${T('Comunidad')}</div>
  <div class="card" style="background:linear-gradient(160deg,#58365f,#2a1c36);box-shadow:inset 0 0 0 1px #ff8fb855"><span class="pill pink">${T('Online, próximamente')}</span>
  <div style="font-weight:800;font-size:15px;margin:6px 0 2px">Online · Leonida</div><div class="mut" style="font-size:11.5px">${T('Anuncio hipotético para la demo: crews, negocios compartidos y eventos semanales.')}</div>
  <div class="cta" style="margin-top:9px">${T('Avísame cuando llegue')}</div></div>
  <div class="card"><div class="row"><span class="ov">${T('Reto de la semana')}</span><span class="pill amber">3 / 5</span></div><b style="display:block;margin-top:5px;font-size:13px">${T('Fin de semana de atardeceres')}</b><div class="pg" style="margin-top:6px"><i style="width:60%"></i></div></div>
  <div class="ov">${T('Fotos de la comunidad')}</div>
  <div class="photos">${hues.map(([a, b], i) => `<i style="background:linear-gradient(160deg,${a},${b})"><svg viewBox="0 0 60 60" preserveAspectRatio="xMidYMax slice"><circle cx="${20 + i * 5}" cy="34" r="10" fill="#ffe08a" opacity=".7"/><g color="#1a122099"><use href="#palm" x="${i % 2 ? 34 : 2}" y="14" width="24" height="46"/></g></svg></i>`).join('')}</div>`);
};

const SCREENS = [
  ['home', 'Inicio', 'Progreso, dinero de los dos, lo que te falta y la noticia del día.'],
  ['news', 'Noticias', 'Parches, guías, eventos y problemas conocidos.'],
  ['map', 'Mapa', 'Leonida con sus 6 regiones y capas que se pueden filtrar.'],
  ['region', 'Ficha de región', 'Vice City: coleccionables pendientes y lugares.'],
  ['missions', 'Mi historia · Misiones', 'Capítulos, medallas y la misión en curso.'],
  ['stats', 'Mi historia · Jason vs Lucia', 'Stats por protagonista, tiempo por región y curiosidades.'],
  ['garage', 'Mi historia · Garaje', 'Autos, mejoras y dónde están guardados.'],
  ['props', 'Mi historia · Propiedades', 'Negocios propios, ingresos y los que están en venta.'],
  ['social', 'Comunidad', 'Online próximamente, reto semanal y fotos.'],
];
function render() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach((el) => {
    const s = t(el.getAttribute('data-t'));
    const span = el.querySelector('span'); if (span) span.textContent = s; else el.textContent = s;
  });
  document.getElementById('grid').innerHTML = SCREENS.map(([k, title, note]) => `<figure>${S[k]()}<figcaption><b>${T(title)}</b>${T(note)}</figcaption></figure>`).join('');
  document.getElementById('lang-es').setAttribute('aria-pressed', LANG === 'es');
  document.getElementById('lang-en').setAttribute('aria-pressed', LANG === 'en');
}
function setLang(l) { LANG = l; try { localStorage.setItem('leonida-lang', l); } catch (e) {} render(); }
document.getElementById('lang-es').onclick = () => setLang('es');
document.getElementById('lang-en').onclick = () => setLang('en');
try { LANG = localStorage.getItem('leonida-lang') || 'es'; } catch (e) {}
render();
