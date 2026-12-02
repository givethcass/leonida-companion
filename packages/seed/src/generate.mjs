// Builds every record of the demo from a fixed seed. Same seed, same data, every run.
import { createRng, clamp } from './rng.mjs';
import { LAUNCH, DEMO_NOW, ONLINE_DAY, DEMO_MOMENTS, SEED } from './constants.mjs';
import {
  REGIONS, PLACES, CHAPTERS, MISSION_WORDS, COLLECTIBLE_KINDS, VEHICLES, PROPERTY_TYPES, SPONSORS,
} from './world.mjs';

const HOUR = 3600e3;
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const iso = (ms) => new Date(ms).toISOString();

export function generate({ seed = SEED } = {}) {
  const rng = createRng(seed);
  const t0 = Date.parse(LAUNCH);
  const now = Date.parse(DEMO_NOW);

  // Regions and places
  const regions = REGIONS.map((r) => ({ ...r, center: { x: r.center[0], y: r.center[1] } }));
  const places = PLACES.map(([region, name, type, [x, y]]) => ({ id: slug(name), region, name, type, x, y }));

  // Story: 50 missions; the demo player has finished 34 (68%) and is in chapter 7.
  const DONE = 34;
  const words = rng.shuffle(MISSION_WORDS);
  const missions = [];
  let clock = t0 + 20 * HOUR;
  CHAPTERS.forEach((ch, ci) => {
    for (let k = 0; k < 5; k++) {
      const n = ci * 5 + k;
      const who = k === 4 ? 'duo' : rng.weighted([['jason', 4], ['lucia', 4], ['duo', 2]]);
      const done = n < DONE;
      const minutes = rng.int(9, 34);
      if (done) clock += rng.int(40, 300) * 60e3 + (rng.chance(0.25) ? rng.int(8, 20) * HOUR : 0);
      missions.push({
        id: `m${String(n + 1).padStart(2, '0')}`,
        chapter: ch.n,
        order: k + 1,
        title: words[n],
        who,
        region: rng.chance(0.75) ? ch.region : rng.pick(REGIONS).id,
        status: done ? 'done' : n === DONE ? 'current' : 'locked',
        ...(done && {
          completedAt: iso(Math.min(clock, now - HOUR)),
          medal: rng.weighted([['gold', 5], ['silver', 3], ['bronze', 2]]),
          minutes,
        }),
      });
    }
  });

  // Collectibles: share found per region, weighted toward places the story has visited.
  const visited = new Set(missions.filter((m) => m.status === 'done').map((m) => m.region));
  const collectibles = COLLECTIBLE_KINDS.map((kind) => {
    const perRegion = REGIONS.map((r, i) => {
      const base = Math.floor(kind.total / REGIONS.length) + (i < kind.total % REGIONS.length ? 1 : 0);
      const rate = visited.has(r.id) ? 0.55 + rng.float() * 0.35 : 0.1 + rng.float() * 0.2;
      return { region: r.id, total: base, found: clamp(Math.round(base * rate), 0, base) };
    });
    return { id: kind.id, name: kind.name, total: kind.total, found: perRegion.reduce((s, r) => s + r.found, 0), perRegion };
  });

  // Vehicles and garage (9 owned)
  const vehicles = VEHICLES.map(([make, model, cls, topSpeed]) => ({
    id: slug(`${make}-${model}`), make, model, class: cls, topSpeedKmh: topSpeed,
    price: Math.round((topSpeed * topSpeed * (cls.includes('Super') ? 18 : 6)) / 1000) * 1000,
  }));
  const owned = rng.sample(vehicles.filter((v) => !['Helicóptero', 'Avioneta'].includes(v.class)), 8)
    .concat(vehicles.find((v) => v.id === 'garza-cayo'));
  const MODS = ['Motor', 'Frenos', 'Suspensión', 'Blindaje', 'Turbo', 'Pintura', 'Rines', 'Neón'];
  const garage = owned.map((v, i) => ({
    vehicleId: v.id,
    owner: i % 3 === 0 ? 'lucia' : i % 3 === 1 ? 'jason' : 'duo',
    color: rng.pick(['Rosa atardecer', 'Turquesa', 'Blanco perla', 'Negro mate', 'Naranja mango', 'Verde pantano']),
    mods: rng.sample(MODS, rng.int(1, 5)).sort(),
    storedAt: rng.pick(places.filter((p) => p.type === 'safehouse')).id,
    acquiredAt: iso(t0 + rng.int(6, (now - t0) / HOUR - 4) * HOUR),
    favorite: i === 0,
  }));

  // Properties: owns three, the rest are for sale.
  const ownedProps = new Set(['car-wash', 'bait-shop', 'motel']);
  const properties = PROPERTY_TYPES.map((p) => ({
    ...p,
    owned: ownedProps.has(p.id),
    ...(ownedProps.has(p.id) && { earnedToDate: p.weekly * rng.int(1, 2) + rng.int(0, 9) * 1000 }),
  }));

  // Player
  const playHours = 58 + rng.int(0, 4);
  const regionShare = REGIONS.map((r) => [r.id, r.id === 'vice-city' ? 0.38 : visited.has(r.id) ? 0.1 + rng.float() * 0.08 : 0.02 + rng.float() * 0.03]);
  const shareTotal = regionShare.reduce((s, [, v]) => s + v, 0);
  const done = missions.filter((m) => m.status === 'done');
  const player = {
    id: 'p-neon-gator',
    gamertag: 'Neon_Gator',
    platform: 'PS5',
    startedAt: iso(t0 + 20 * HOUR),
    playtimeHours: playHours,
    storyPercent: Math.round((done.length / missions.length) * 100),
    currentMissionId: missions[DONE].id,
    money: { jason: 1240000 + rng.int(0, 9) * 1000, lucia: 938000 + rng.int(0, 9) * 1000 },
    stats: {
      jason: { distanceKm: 410 + rng.int(0, 60), wantedMaxStars: 5, timesWanted: rng.int(60, 90), headshots: rng.int(300, 420), vehiclesStolen: rng.int(120, 180) },
      lucia: { distanceKm: 380 + rng.int(0, 60), wantedMaxStars: 4, timesWanted: rng.int(40, 70), headshots: rng.int(340, 460), vehiclesStolen: rng.int(90, 140) },
      duo: { missionsTogether: done.filter((m) => m.who === 'duo').length, photosTaken: rng.int(180, 260), goldMedals: done.filter((m) => m.medal === 'gold').length },
    },
    timeByRegion: regionShare.map(([region, v]) => ({ region, hours: Math.round((v / shareTotal) * playHours * 10) / 10 })),
    curiosities: [
      `Lucia ha pasado ${rng.int(5, 9)} horas en lancha, más que Jason en auto deportivo.`,
      `Tu caimán más cercano: a ${rng.int(2, 6)} metros, en Grassrivers.`,
      `Has visto ${rng.int(30, 48)} atardeceres en el juego.`,
    ],
  };

  // News (Spanish source text; translations arrive with the i18n package)
  const news = [
    ['2026-11-19T08:00:00-06:00', 'launch', 'Leonida abre sus puertas', 'El juego ya está disponible en PS5 y Xbox Series X|S.'],
    ['2026-11-21T10:00:00-06:00', 'patch', 'Parche 1.01', 'Mejoras de estabilidad y corrección de guardado en la nube.'],
    ['2026-11-24T12:00:00-06:00', 'guide', 'Cinco miradores para tu primera semana', 'Nuestra ruta por Mount Kalaga y los cayos.'],
    ['2026-11-26T09:00:00-06:00', 'known-issue', 'Problema conocido: radio sin sonido', 'Algunas estaciones se quedan en silencio tras cargar partida. Ya trabajamos en ello.'],
    ['2026-11-28T11:00:00-06:00', 'event', 'Fin de semana de atardeceres', 'Fotos del modo foto con el cielo de Leonida; las mejores aparecen en Comunidad.'],
    ['2026-12-01T09:00:00-06:00', 'patch', 'Parche 1.02', 'Arregla la radio y mejora el tráfico en Vice City.'],
    ['2027-04-07T10:00:00-06:00', 'online', 'Online llega el 14 de abril', 'Anuncio hipotético para la demo: crews, negocios compartidos y eventos semanales.'],
  ].map(([at, kind, title, summary]) => ({ id: slug(title), publishedAt: new Date(at).toISOString(), kind, title, summary }));

  const sponsors = SPONSORS;
  const meta = { seed, launch: LAUNCH, now: DEMO_NOW, onlineDay: ONLINE_DAY, moments: DEMO_MOMENTS, contractVersion: '0.2.0' };

  const chapters = CHAPTERS.map((c) => ({ ...c }));
  return { meta, player, chapters, regions, places, missions, collectibles, vehicles, garage, properties, news, sponsors };
}
