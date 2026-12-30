// Builds every record of the demo from a fixed seed. Same seed, same data, every run.
// The game's content (story, places, collectible totals, trophies, guides) is real; the player's
// progress through it (Neon_Gator) and the community layer are illustrative.
import { createRng, clamp } from './rng.mjs';
import { LAUNCH, DEMO_NOW, ONLINE_DAY, DEMO_MOMENTS, SEED } from './constants.mjs';
import { REGIONS, COUNTIES, PLACES, CHARACTERS, VEHICLES, COLORS, MODS, PROPERTIES, SPONSORS } from './world.mjs';
import { CHAPTERS, MISSIONS, SIDE_LINES } from './story.mjs';
import { CHAPTER_GUIDE, MISSION_GUIDE, SOURCES } from './mission-guide.mjs';
import { COLLECTIBLE_KINDS, COMPLETION, TROPHIES } from './progress.mjs';
import { NEWS } from './news.mjs';
import { PHOTOS, FEATURED_PHOTO, CONTEST, MY_PHOTOS, CHALLENGES, CHALLENGE_ENDS, CREATORS, RIVAL } from './community.mjs';
import { MARKERS } from './gta6map.mjs';
import { buildPois } from './pois.mjs';
import { buildRoute, REQ_OF, SWEEP_NAMES } from './route.mjs';

const HOUR = 3600e3;
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const iso = (ms) => new Date(ms).toISOString();

/** Splits `total` over weights as whole numbers that add up exactly (largest remainder). */
function spread(total, weights) {
  const sum = weights.reduce((s, w) => s + w, 0);
  const raw = weights.map((w) => (total * w) / sum);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((s, n) => s + n, 0);
  raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out;
}

// The demo player: 62 of 91 missions done (68%), now on "Lawyer Up" in chapter 4.
const DEMO_DONE = 62;
// Illustrative progress on the parts of 100% that are not collectibles.
const COMPLETION_DONE = {
  'odd-jobs': 47, 'card-sets': 4, 'kenton-sets': 2, 'bret-decks': 4, styles: 23, vehicles: 131, weapons: 29, animals: 44, playlists: 2,
  stunts: 86, races: 9, 'race-challenges': 3, shooting: 12, drones: 6, challenges: 38, pool: 2, minigolf: 2, arcade: 4,
  'gang-ops': 14, banks: 6, loans: 3, vaults: 2, robberies: 21, 'quick-hits': 15,
  'launder-drugs': 64000, 'launder-jewels': 41000, 'launder-bills': 120000, 'launder-cars': 75000,
};
// Trophies earned that are not tied to a mission or chapter.
const EARNED = new Set(['in-the-beginning', 'baited-my-tackle', 'spin-on-this', 'on-the-spot', 'dont-touch-my-deck', 'hot-together', 'retail-therapy',
  'sneakthief', 'a-classic-blitz-play', 'stick-fiddler', 'lets-go-bowling', 'capital-offense', 'gunslinger', 'master-of-none', 'treat-yo-self']);
const SIDE_DONE = { 'dr-merle': 1, freddie: 1, kirk: 3, kyle: 2, alvan: 2, yago: 2, 'papa-audacity': 3, 'pilot-pete': 0, kenton: 1, billy: 2, andy: 1, randy: 3, tyrone: 2 };
const OWNED_PROPERTIES = new Set(['casa-de-jason-en-key-lento', 'piso-franco-en-bayside', 'garaje-1', 'garaje-4', 'garaje-5']);

/**
 * `profile` builds a new player instead of the demo's Neon_Gator: the one the installable app sets up on first
 * launch. Only what they told the app counts (name, console, edition, how far into the story); everything else
 * starts at zero and fills in as they mark it.
 */
export function generate({ seed = SEED, profile } = {}) {
  const rng = createRng(seed);
  const fresh = !!profile;
  const DONE = fresh ? Math.max(0, Math.min(90, Math.round(profile.done ?? 0))) : DEMO_DONE;
  const t0 = Date.parse(LAUNCH);
  const now = Date.parse(DEMO_NOW);
  const startedAt = t0 + 20 * HOUR;

  // Regions and places
  const regions = REGIONS.map((r) => ({ ...r, center: { x: Math.round(r.center.x), y: Math.round(r.center.y) } }));
  const places = PLACES.map(([region, name, type, { x, y }]) => ({ id: slug(name), region, name, type, x: Math.round(x), y: Math.round(y) }));

  // Story
  const missions = [];
  let clock = startedAt;
  for (const ch of CHAPTERS) {
    MISSIONS[ch.n].forEach(([title, who, opt = {}], k) => {
      const n = missions.length;
      const done = n < DONE;
      if (done) clock += rng.int(30, 150) * 60e3 + (rng.chance(0.15) ? rng.int(6, 14) * HOUR : 0);
      missions.push({
        id: `m${String(n + 1).padStart(2, '0')}`, chapter: ch.n, order: k + 1, title, who, region: opt.region ?? ch.region,
        status: done ? 'done' : n === DONE ? 'current' : 'locked',
        ...(opt.heist && { heist: true }),
        ...MISSION_GUIDE[title],
        ...(done && { completedAt: iso(Math.min(clock, now - HOUR)), minutes: rng.int(12, 48) }),
      });
    });
  }
  const chapters = CHAPTERS.map((c) => {
    const { sources, ...guide } = CHAPTER_GUIDE[c.n];
    return { ...c, missions: missions.filter((m) => m.chapter === c.n).length, ...guide, sources: sources.map((k) => SOURCES[k]) };
  });
  const current = missions[DONE];
  const doneMissions = missions.filter((m) => m.status === 'done');

  const sideLines = SIDE_LINES.map(({ id, contact, about, sf = false, missions: total, from, only, trophy }) => {
    const done = fresh ? 0 : SIDE_DONE[id];
    const status = total != null
      ? (done === total ? 'done' : from != null && from > current.chapter ? 'locked' : 'active')
      : (!fresh && EARNED.has(trophy) ? 'done' : 'active');
    return { id, contact, about, sf, ...(total != null && { missions: total, done }), ...(from != null && { from }), ...(only && { only }), ...(trophy && { trophy }), status };
  });

  // Collectibles: real totals spread over the regions (estimate); found is the player's illustrative progress,
  // higher where the story has been.
  const visited = new Set(doneMissions.map((m) => m.region));
  const collectibles = COLLECTIBLE_KINDS.map((kind) => {
    const totals = spread(kind.total, kind.weights);
    const perRegion = REGIONS.map((r, i) => {
      const rate = fresh ? 0 : r.id === 'vice-city' ? 0.22 + rng.float() * 0.1 : visited.has(r.id) ? 0.28 + rng.float() * 0.2 : 0.04 + rng.float() * 0.08;
      return { region: r.id, total: totals[i], found: clamp(Math.round(totals[i] * rate), 0, totals[i]) };
    });
    return { id: kind.id, name: kind.name, total: kind.total, found: perRegion.reduce((s, r) => s + r.found, 0), estimated: true, perRegion };
  });
  const foundOf = (id) => collectibles.find((c) => c.id === id).found;

  // Player
  const playHours = fresh ? 0 : 61;
  const storyPercent = Math.round((doneMissions.length / missions.length) * 100);
  const completion = COMPLETION.map(([id, group, name, total, required, extra = {}]) => {
    const done = id === 'story' ? storyPercent : extra.collect ? foundOf(extra.collect) : fresh ? 0 : COMPLETION_DONE[id];
    return {
      id, group, name, ...(total != null && { total }), required, done,
      ...(extra.money && { unit: 'money' }), ...(extra.percent && { unit: 'percent' }), ...(extra.note && { note: extra.note }),
    };
  });
  const completionPercent = Math.round((completion.reduce((s, c) => s + Math.min(c.done / c.required, 1), 0) / completion.length) * 100);

  const missionDone = (title) => doneMissions.find((m) => m.title === title);
  const chapterDone = (n) => missions.filter((m) => m.chapter === n).every((m) => m.status === 'done') && missions.filter((m) => m.chapter === n).at(-1);
  const trophies = TROPHIES.map((x) => {
    const by = x.mission ? missionDone(x.mission) : x.chapter ? chapterDone(x.chapter) : null;
    const earnedAt = by ? by.completedAt : !fresh && EARNED.has(x.id) ? iso(startedAt + rng.int(4, (now - startedAt) / HOUR - 2) * HOUR) : undefined;
    const { mission, chapter, ...rest } = x;
    return { ...rest, ...(earnedAt && { earnedAt }) };
  });
  const earned = trophies.filter((t) => t.earnedAt).length;

  const regionShare = REGIONS.map((r) => [r.id, r.id === 'vice-city' ? 0.34 : visited.has(r.id) ? 0.12 + rng.float() * 0.08 : 0.02 + rng.float() * 0.03]);
  const shareTotal = regionShare.reduce((s, [, v]) => s + v, 0);
  const zeroStats = { health: 0, stamina: 0, focus: 0, profile: 'unknown', distanceKm: 0, wantedMaxStars: 0, timesWanted: 0, headshots: 0, vehiclesStolen: 0 };
  const player = fresh ? {
    id: 'p-me', gamertag: String(profile.gamertag || 'Player').slice(0, 24), platform: profile.platform || 'PS5', edition: profile.edition === 'ultimate' ? 'ultimate' : 'standard',
    startedAt: iso(startedAt), playtimeHours: 0, storyPercent, completionPercent, currentMissionId: current.id,
    money: { jason: 0, lucia: 0 }, familySavings: 0,
    trophies: { earned, total: trophies.length },
    stats: { jason: { ...zeroStats }, lucia: { ...zeroStats }, duo: { missionsTogether: doneMissions.filter((m) => m.who === 'duo').length, photosTaken: 0 } },
    timeByRegion: REGIONS.map((r) => ({ region: r.id, hours: 0 })),
    curiosities: [],
    fresh: true,
  } : {
    id: 'p-neon-gator', gamertag: 'Neon_Gator', platform: 'PS5', edition: 'standard',
    startedAt: iso(startedAt), playtimeHours: playHours, storyPercent, completionPercent, currentMissionId: current.id,
    money: { jason: 412000 + rng.int(0, 9) * 1000, lucia: 368000 + rng.int(0, 9) * 1000 },
    familySavings: 48500,
    trophies: { earned, total: trophies.length },
    stats: {
      jason: { health: 74, stamina: 58, focus: 63, profile: 'violent', distanceKm: 380 + rng.int(0, 60), wantedMaxStars: 5, timesWanted: rng.int(60, 90), headshots: rng.int(300, 420), vehiclesStolen: rng.int(120, 180) },
      lucia: { health: 66, stamina: 82, focus: 71, profile: 'hardened', distanceKm: 300 + rng.int(0, 60), wantedMaxStars: 4, timesWanted: rng.int(40, 70), headshots: rng.int(340, 460), vehiclesStolen: rng.int(90, 140) },
      duo: { missionsTogether: doneMissions.filter((m) => m.who === 'duo').length, photosTaken: rng.int(180, 260) },
    },
    timeByRegion: regionShare.map(([region, v]) => ({ region, hours: Math.round((v / shareTotal) * playHours * 10) / 10 })),
    curiosities: [
      `Lucia ha pasado ${rng.int(5, 9)} horas en lancha, más que Jason en auto deportivo.`,
      `Tu caimán más cercano: a ${rng.int(2, 6)} metros, en Grassrivers.`,
      `Le has dado de comer a Dolores ${rng.int(9, 16)} veces.`,
    ],
  };

  // Garage (cars with confirmed names; the Ultimate-only Cheetah is not in a Standard edition garage)
  const vehicles = VEHICLES.map((v) => ({ ...v }));
  const garage = fresh ? [] : ['grotti-carbonizzare', 'grotti-furia', 'tempesta', 'zorrusso'].map((vehicleId, i) => ({
    vehicleId,
    owner: ['jason', 'lucia', 'duo', 'jason'][i],
    color: COLORS[i],
    mods: rng.sample(MODS, rng.int(1, 4)).sort(),
    storedAt: i % 2 ? 'piso-franco-en-bayside' : 'casa-de-jason-en-key-lento',
    acquiredAt: iso(startedAt + rng.int(6, (now - startedAt) / HOUR - 4) * HOUR),
    favorite: i === 0,
  }));
  const properties = PROPERTIES.map((p) => ({ ...p, owned: !fresh && OWNED_PROPERTIES.has(p.id) }));

  const news = NEWS.map(([at, kind, title, summary, body]) => ({ id: slug(title), publishedAt: iso(Date.parse(at)), kind, title, summary, body }));

  // Community (illustrative). Photos are tagged with the gta6map.io marker where they were taken.
  const markerName = new Map(MARKERS.split('\n').map((line) => { const f = line.split('\t'); return [f[0], f[5]]; }));
  const placeOf = (ref) => { const name = markerName.get(ref); if (!name) throw new Error(`No map marker ${ref}`); return { id: ref, name }; };
  const flamingos = foundOf('flamingos');
  const community = {
    photos: PHOTOS.map(([author, region, art, place, caption, likes, comments, hoursAgo, [time, weather, filter, lens], replies, followed], i) => ({
      id: `ph${i + 1}`, author, region, art, place: placeOf(place), caption, likes, comments, takenAt: iso(now - hoursAgo * HOUR),
      mode: { time, weather, filter, lens }, replies: replies.map(([by, text]) => ({ author: by, text })), followed,
    })),
    featured: FEATURED_PHOTO,
    contest: { theme: CONTEST.theme, brief: CONTEST.brief, entries: CONTEST.entries, endsAt: iso(Date.parse(CHALLENGE_ENDS)), top: CONTEST.top.map((i) => `ph${i + 1}`) },
    mine: fresh ? [] : MY_PHOTOS.map(([art, region, place, caption, time], i) => ({ id: `my${i + 1}`, art, region, place: placeOf(place), caption, time })),
    challenges: CHALLENGES.map((c) => ({ ...c, endsAt: iso(Date.parse(CHALLENGE_ENDS)) })),
    creators: CREATORS.map((c) => ({ ...c })),
    rival: {
      ...RIVAL,
      rows: [
        // A new player is compared with the rival's own numbers (the demo's, which follow Neon_Gator's).
        { id: 'story', unit: 'percent', me: storyPercent, them: 74 },
        { id: 'trophies', unit: 'count', me: earned, them: 26 },
        { id: 'completion', unit: 'percent', me: completionPercent, them: fresh ? 41 : completionPercent - 4 },
        { id: 'playtime', unit: 'hours', me: playHours, them: 70 },
        { id: 'flamingos', unit: 'count', me: flamingos, them: fresh ? 47 : flamingos + 9 },
        { id: 'wainK', unit: 'count', me: foundOf('wainK'), them: fresh ? 38 : foundOf('wainK') - 7 },
        { id: 'stunts', unit: 'count', me: fresh ? 0 : COMPLETION_DONE.stunts, them: 140 },
        { id: 'races', unit: 'count', me: fresh ? 0 : COMPLETION_DONE.races, them: 6 },
      ],
    },
  };

  const characters = CHARACTERS.map((c) => ({ protagonist: false, ...c }));
  const poi = buildPois({ seed, missions, collectibles, completion, player, fresh });
  const meta = { seed, launch: LAUNCH, now: DEMO_NOW, onlineDay: ONLINE_DAY, moments: DEMO_MOMENTS, counties: COUNTIES, contractVersion: '0.9.0' };
  const route = { stages: buildRoute({ points: poi.points, missions, sideLines }), reqOf: REQ_OF, kinds: SWEEP_NAMES };
  return {
    meta, player, chapters, missions, characters, sideLines, regions, places, collectibles, completion, trophies,
    vehicles, garage, properties, news, community, sponsors: SPONSORS, poi, route,
  };
}
