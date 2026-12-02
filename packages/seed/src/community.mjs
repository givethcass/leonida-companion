// The app's own social layer: photos, weekly challenges, creators and a head-to-head with a friend.
// All of it is illustrative (invented gamertags), built around real activities of the game.
import { tr } from './text.mjs';

// [author, region, caption, likes, hours before the demo clock]
export const PHOTOS = [
  ['SunsetSally', 'leonida-keys', tr('Atardecer en Key Lento, desde el muelle', 'Sunset in Key Lento, from the dock'), 4820, 5],
  ['GatorGuide', 'grassrivers', tr('Un caimán a tres metros, en Grassrivers', 'A gator three meters away, in Grassrivers'), 3910, 9],
  ['VicePix', 'vice-city', tr('Neón en Ocean Beach', 'Neon in Ocean Beach'), 6210, 14],
  ['KalagaHiker', 'mount-kalaga', tr('Niebla al amanecer en Mount Kalaga', 'Morning fog on Mount Kalaga'), 2780, 20],
  ['RustBelt', 'ambrosia', tr('La refinería de Ambrosia de noche', 'The Ambrosia refinery at night'), 1940, 27],
  ['GulfDrifter', 'port-gellhorn', tr('Port Gellhorn, fuera de temporada', 'Port Gellhorn, off season'), 2310, 33],
];

// Weekly challenges of the app. collect links a challenge to a collectible kind.
export const CHALLENGES = [
  { id: 'flamingo-hunt', title: tr('Cacería de flamencos', 'Flamingo hunt'), goal: 5, unit: tr('flamencos de cocaína', 'cocaine flamingos'),
    done: 3, players: 182400, community: { goal: 50000, done: 31250 } },
  { id: 'deep-breath', title: tr('Respira hondo', 'Deep breath'), goal: 3, unit: tr('lugares de meditación', 'meditation spots'), done: 1, players: 96300 },
  { id: 'golden-gun', title: tr('Pulso de oro', 'Golden aim'), goal: 3, unit: tr('oros en el campo de tiro', 'shooting range golds'), done: 3, players: 121700 },
];
export const CHALLENGE_ENDS = '2026-12-07T23:59:00-06:00';

export const CREATORS = [
  { id: 'map-maven', name: 'MapMaven', focus: tr('Rutas de coleccionables', 'Collectible routes'), followers: 412000, scene: 'mount-kalaga',
    featured: tr('Los 18 lugares de meditación en una sola ruta', 'All 18 meditation spots in one route') },
  { id: 'heist-helper', name: 'HeistHelper', focus: tr('Robos y peristas', 'Robberies and fences'), followers: 287000, scene: 'vice-city',
    featured: tr('A qué perista venderle cada botín', 'Which fence to sell each haul to') },
  { id: 'stunt-queen', name: 'StuntQueen', focus: tr('Acrobacias', 'Stunts'), followers: 198000, scene: 'leonida-keys',
    featured: tr('50 saltos fáciles para empezar las 300 acrobacias', '50 easy jumps to start on the 300 stunts') },
];

// A friend to compare with (Cara a cara).
export const RIVAL = { gamertag: 'Lucky_Manatee', platform: 'Xbox Series X|S' };
