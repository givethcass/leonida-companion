// The simulated backend. Every answer comes from the deterministic seed; time-dependent answers take `at`
// (the demo clock) so the whole app can jump between the demo moments.
import { generate } from '@leonida/seed';

const byNewest = (a, b) => b.publishedAt.localeCompare(a.publishedAt);

/** `opts`: a seed number (as before), or { seed, profile } for a new player set up in the app (see generate). */
export function createApi(opts) {
  const { seed, profile } = typeof opts === 'number' ? { seed: opts } : opts ?? {};
  const d = generate({ ...(seed !== undefined && { seed }), ...(profile && { profile }) });
  const region = (id) => d.regions.find((r) => r.id === id);
  const chapter = (n) => d.chapters.find((c) => c.n === n);
  const visibleNews = (at) => d.news.filter((n) => n.publishedAt <= at).sort(byNewest);
  const leftIn = (regionId) => d.collectibles.reduce((s, c) => {
    const r = c.perRegion.find((x) => x.region === regionId);
    return s + (r.total - r.found);
  }, 0);
  const online = (at) => {
    const ann = d.news.find((n) => n.kind === 'online');
    return { announced: at >= ann.publishedAt, live: at >= new Date(d.meta.onlineDay).toISOString(), day: new Date(d.meta.onlineDay).toISOString() };
  };

  const routes = [
    ['GET', /^\/clock$/, () => d.meta.moments.map((m) => ({ ...m, at: new Date(m.at).toISOString() }))],
    ['GET', /^\/me$/, () => d.player],
    ['GET', /^\/home$/, (_, q) => {
      const at = q.at ?? new Date(d.meta.now).toISOString();
      const current = d.missions.find((m) => m.id === d.player.currentMissionId);
      const day = Math.floor(Date.parse(at) / 864e5);
      return {
        player: d.player,
        currentMission: current,
        chapterTitle: chapter(current.chapter).title,
        featured: visibleNews(at)[0],
        toFind: d.regions.map((r) => ({ region: r.id, left: leftIn(r.id) })).sort((a, b) => b.left - a.left),
        sponsor: d.sponsors[day % d.sponsors.length],
        online: online(at),
      };
    }],
    ['GET', /^\/story\/chapters$/, () => d.chapters],
    ['GET', /^\/story\/missions$/, () => d.missions],
    ['GET', /^\/story\/characters$/, () => d.characters],
    ['GET', /^\/story\/side-missions$/, () => d.sideLines],
    ['GET', /^\/map\/regions$/, () => d.regions.map((r) => ({ ...r, left: leftIn(r.id) }))],
    ['GET', /^\/map\/regions\/([\w-]+)$/, ([id]) => {
      const r = region(id);
      if (!r) return null;
      const ms = d.missions.filter((m) => m.region === id);
      return {
        region: r,
        places: d.places.filter((p) => p.region === id),
        collectibles: d.collectibles.map((c) => ({ id: c.id, name: c.name, ...c.perRegion.find((x) => x.region === id) })),
        missions: { done: ms.filter((m) => m.status === 'done').length, total: ms.length },
        hours: d.player.timeByRegion.find((x) => x.region === id).hours,
      };
    }],
    ['GET', /^\/map\/poi\/groups$/, () => d.poi.groups],
    ['GET', /^\/map\/areas$/, () => d.poi.areas],
    ['GET', /^\/map\/source$/, () => d.poi.source],
    ['GET', /^\/map\/poi$/, (_, q) => d.poi.points.filter((p) => (!q.region || p.region === q.region) && (!q.cat || p.cat === q.cat))],
    ['GET', /^\/map\/places$/, (_, q) => d.places.filter((p) => (!q.region || p.region === q.region) && (!q.type || p.type === q.type))],
    ['GET', /^\/me\/collectibles$/, () => d.collectibles],
    ['GET', /^\/me\/completion$/, () => ({ percent: d.player.completionPercent, unlocked: d.player.storyPercent === 100, items: d.completion })],
    ['GET', /^\/route$/, () => d.route],
    ['GET', /^\/me\/trophies$/, () => d.trophies],
    ['GET', /^\/vehicles$/, () => d.vehicles],
    ['GET', /^\/me\/garage$/, () => d.garage],
    ['GET', /^\/properties$/, () => d.properties],
    ['GET', /^\/community$/, () => d.community],
    ['GET', /^\/news$/, (_, q) => visibleNews(q.at ?? new Date(d.meta.now).toISOString())],
    ['GET', /^\/news\/([\w-]+)$/, ([id], q) => {
      const n = d.news.find((x) => x.id === id);
      return n && n.publishedAt <= (q.at ?? new Date(d.meta.now).toISOString()) ? n : null;
    }],
  ];

  /** Answers one request like the HTTP API would. */
  function handle({ method = 'GET', path, query = {} }) {
    for (const [m, re, fn] of routes) {
      const match = method === m && re.exec(path);
      if (!match) continue;
      const body = fn(match.slice(1), query);
      return body == null ? { status: 404, body: { code: 'not_found', message: 'No encontrado' } } : { status: 200, body };
    }
    return { status: 404, body: { code: 'no_route', message: `Sin ruta para ${method} ${path}` } };
  }

  return { handle, data: d };
}
