// The app's own social layer: photos and a weekly photo contest, weekly challenges, creators and a head-to-head
// with a friend.
// All of it is illustrative (invented gamertags), built around real activities of the game.
import { tr } from './text.mjs';

// Photo mode settings, shown with each photo.
const CLEAR = tr('Despejado', 'Clear'), HAZE = tr('Bruma', 'Haze'), DRIZZLE = tr('Llovizna', 'Drizzle'), FOG = tr('Niebla', 'Fog'), STORM = tr('Tormenta', 'Storm');
const WARM = tr('Cálido', 'Warm'), NATURAL = tr('Natural', 'Natural'), NEON = tr('Neón', 'Neon'), FILM = tr('Película', 'Film'), BLUE = tr('Hora azul', 'Blue hour'), COLD = tr('Frío', 'Cold');

// Photos from other players. art names a painting in apps/mobile/assets/art (photo-* are 4:5, the rest 3:2);
// place is the gta6map.io marker where it was taken (see gta6map.mjs).
// [author, region, art, place, caption, likes, comments, hours before the demo clock, [game time, weather, filter, lens], replies, followed]
export const PHOTOS = [
  ['StormChaser', 'ambrosia', 'photo-storm', 'v3p9rkzg', tr('Tormenta sobre Lake Leonida. Esperé dos días de juego por este rayo', 'Storm over Lake Leonida. I waited two in-game days for this bolt'), 7020, 455, 26, ['20:14', STORM, COLD, '16 mm'],
    [['VicePix', tr('Dos días por un rayo. Valió cada minuto', 'Two days for one bolt. Worth every minute')], ['KeyKeeper', tr('¿Cómo hiciste que no saliera movida?', 'How did you keep it from blurring?')]], true],
  ['VicePix', 'vice-city', 'photo-neon', 'xyygbavn', tr('Neón en Ocean Beach', 'Neon in Ocean Beach'), 6210, 388, 14, ['23:05', DRIZZLE, NEON, '35 mm'],
    [['NightOwl_VC', tr('La llovizna le queda perfecta', 'The drizzle suits it perfectly')], ['SunsetSally', tr('Ocean Beach de noche no falla', 'Ocean Beach at night never misses')]], true],
  ['NightOwl_VC', 'vice-city', 'photo-ferris', 'rq96xd74', tr('La rueda de la fortuna desde el muelle', 'The Ferris wheel from the pier'), 5340, 241, 3, ['22:30', CLEAR, NEON, '28 mm'],
    [['VicePix', tr('Esos reflejos en el agua', 'Those reflections on the water')], ['GulfDrifter', tr('Fondo de pantalla, ya', 'Wallpaper, done')]], false],
  ['SunsetSally', 'leonida-keys', 'photo-keys', 'pakhwrf2', tr('Atardecer en Key Lento, desde el muelle', 'Sunset in Key Lento, from the dock'), 4820, 212, 5, ['19:12', CLEAR, WARM, '24 mm'],
    [['KeyKeeper', tr('Los Cayos a esta hora son otra cosa', 'The Keys at this hour are something else')], ['MarshRunner', tr('El velero rojo es el detalle', 'The red sailboat is the touch')]], true],
  ['KeyKeeper', 'vice-city', 'photo-lighthouse', 'b2z35q84', tr('El faro de Catalan Key se enciende', 'The Catalan Key lighthouse switches on'), 4470, 150, 7, ['19:58', CLEAR, BLUE, '35 mm'],
    [['StormChaser', tr('Justo cuando prende el haz. Timing perfecto', 'Right as the beam comes on. Perfect timing')], ['DecoDiver', tr('No sabía que se podía subir', "Didn't know you could climb it")]], false],
  ['GatorGuide', 'grassrivers', 'photo-gator', 'cvfspase', tr('Un caimán a tres metros, en Grassrivers', 'A gator three meters away, in Grassrivers'), 3910, 164, 9, ['07:40', HAZE, NATURAL, '85 mm'],
    [['MarshRunner', tr('Tres metros es demasiado cerca', 'Three meters is way too close')], ['KalagaHiker', tr('Esa luz entre los cipreses', 'That light through the cypress')]], false],
  ['DecoDiver', 'vice-city', 'vice-city', 'dmy5vch6', tr('Hora azul en Vice Beach, todos los hoteles encendidos', 'Blue hour on Vice Beach, every hotel lit up'), 3650, 120, 31, ['20:02', CLEAR, NEON, '24 mm'],
    [['VicePix', tr('La fila completa de hoteles, qué bien', 'The whole row of hotels, nice')], ['NightOwl_VC', tr('Falta el Lido encendido, ja', 'The Lido sign is missing, ha')]], false],
  ['MarshRunner', 'grassrivers', 'photo-airboat', 'qkbnb0d4', tr('Aerodeslizador al amanecer, saliendo de las cabañas de pesca', 'Airboat at sunrise, leaving the fishing shacks'), 3120, 88, 11, ['06:55', HAZE, NATURAL, '70 mm'],
    [['GatorGuide', tr('Sal temprano y la niebla hace todo', 'Go out early and the mist does the rest')], ['SunsetSally', tr('Qué paz', 'So peaceful')]], false],
  ['KalagaHiker', 'mount-kalaga', 'photo-kalaga', 'gkfztag7', tr('Niebla al amanecer en Mount Kalaga', 'Morning fog on Mount Kalaga'), 2780, 96, 20, ['06:20', FOG, FILM, '50 mm'],
    [['StormChaser', tr('El filtro de película le sienta', 'The film filter suits it')], ['GatorGuide', tr('Sube al mirador a las 6 y espera', 'Climb to the lookout at 6 and wait')]], false],
  ['BeachBum305', 'port-gellhorn', 'port-gellhorn', 'k677byk3', tr('La feria de Port Gellhorn vista desde la playa', 'The Port Gellhorn fair seen from the beach'), 2540, 73, 38, ['18:40', CLEAR, WARM, '35 mm'],
    [['GulfDrifter', tr('La torre de salvavidas, clásico', 'The lifeguard tower, a classic')], ['DecoDiver', tr('El Golfo siempre gana', 'The Gulf always wins')]], false],
  ['GulfDrifter', 'port-gellhorn', 'photo-gellhorn', 'ch3hjx08', tr('Port Gellhorn, fuera de temporada', 'Port Gellhorn, off season'), 2310, 64, 33, ['17:30', HAZE, FILM, '50 mm'],
    [['BeachBum305', tr('Fuera de temporada tiene su encanto', 'Off season has its charm')], ['RustBelt', tr('Pura nostalgia', 'Pure nostalgia')]], false],
  ['RustBelt', 'ambrosia', 'photo-ambrosia', 'z1cvtjc9', tr('La refinería de Ambrosia de noche', 'The Ambrosia refinery at night'), 1940, 51, 27, ['23:40', CLEAR, COLD, '85 mm'],
    [['StormChaser', tr('Ambrosia de noche es otro planeta', 'Ambrosia at night is another planet')], ['GulfDrifter', tr('Ese humo con la luz', 'That smoke in the light')]], false],
];
// The photo of the week (the most liked of the last seven days).
export const FEATURED_PHOTO = 'ph1';
// This week's photo contest. top: the leading photos, by index in PHOTOS.
export const CONTEST = { theme: tr('Último atardecer', 'Last sunset'), brief: tr('Tu mejor atardecer para despedir el año, en cualquier rincón de Leonida.', 'Your best sunset to see the year out, anywhere in Leonida.'), entries: 3960, top: [9, 4, 10] };
// The player's own photos, to enter the contest with. [art, region, place, caption, game time]
export const MY_PHOTOS = [
  ['leonida-keys', 'leonida-keys', 'nws8m4yh', tr('El puente largo de los Cayos', 'The long bridge across the Keys'), '18:55'],
  ['grassrivers', 'grassrivers', 'cvfspase', tr('Atardecer en el pantano', 'Sunset over the swamp'), '19:20'],
  ['mount-kalaga', 'mount-kalaga', 'gkfztag7', tr('Mount Kalaga desde el lago', 'Mount Kalaga from the lake'), '19:05'],
  ['ambrosia', 'ambrosia', 'z1cvtjc9', tr('Campos de Ambrosia al caer el sol', 'Ambrosia fields at sundown'), '18:30'],
];

// Weekly challenges of the app. collect links a challenge to a collectible kind.
export const CHALLENGES = [
  { id: 'flamingo-hunt', title: tr('Cacería de flamencos', 'Flamingo hunt'), goal: 5, unit: tr('flamencos de cocaína', 'cocaine flamingos'),
    done: 3, players: 182400, community: { goal: 50000, done: 31250 } },
  { id: 'deep-breath', title: tr('Respira hondo', 'Deep breath'), goal: 3, unit: tr('lugares de meditación', 'meditation spots'), done: 1, players: 96300 },
  { id: 'golden-gun', title: tr('Pulso de oro', 'Golden aim'), goal: 3, unit: tr('oros en el campo de tiro', 'shooting range golds'), done: 3, players: 121700 },
];
export const CHALLENGE_ENDS = '2026-12-31T23:59:00-06:00';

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
