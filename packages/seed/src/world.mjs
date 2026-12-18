// Leonida as the released game shows it (report: "GTA 6: contenido real para Leonida Companion").
// Region, county, place and character names are real. The map is gtadb.org's reconstruction of the game's map
// (CC BY 4.0), on a grid of 16 game units (see gtadb.mjs). Places sit where the game has them: on their marker
// from gta6map.io (used with permission, see gta6map.mjs) or, for a few, on gtadb's landmark. Region names go
// where each region is widest. Sponsors are invented.
import { g, REGION_CENTER } from './gtadb.mjs';
import { CATEGORIES, MARKERS } from './gta6map.mjs';
import { tr } from './text.mjs';

const MARKED = new Map();
for (const line of MARKERS.split('\n')) {
  const [, c, x, y, , name] = line.split('\t');
  const key = `${CATEGORIES[Number(c)]}:${name}`;
  if (!MARKED.has(key)) MARKED.set(key, { x: Number(x), y: Number(y) });
}
/** A gta6map.io marker's place on the grid, by its category and name. */
const on = (cat, name) => {
  const p = MARKED.get(`${cat}:${name}`);
  if (!p) throw new Error(`gta6map.io has no ${cat} named "${name}"`);
  return p;
};
const center = (id) => ({ ...REGION_CENTER[id] });

export const REGIONS = [
  { id: 'mount-kalaga', name: 'Mount Kalaga', county: 'Lummox', kind: tr('Parque nacional', 'National park'), center: center('mount-kalaga'),
    blurb: tr('Bosque y montaña al norte: lugares de meditación, estudio de animales, paracaidismo y la mina MacAlister.',
      'Forest and mountains up north: meditation spots, wildlife, skydiving and the MacAlister mine.') },
  { id: 'ambrosia', name: 'Ambrosia', county: 'Kelly', kind: tr('Pueblo industrial', 'Industrial town'), center: center('ambrosia'),
    blurb: tr('El pueblo de la refinería de azúcar Allied Crystal, en el condado de Kelly.', 'Home of the Allied Crystal sugar refinery, in Kelly County.') },
  { id: 'port-gellhorn', name: 'Port Gellhorn', county: 'Kelly', kind: tr('Costa del golfo', 'Gulf coast'), center: center('port-gellhorn'),
    blurb: tr('Puerto venido a menos en el golfo, con la prisión estatal cerca. Aquí pasa el capítulo 2.',
      'A faded port on the gulf, near the state prison. Chapter 2 happens here.') },
  { id: 'grassrivers', name: 'Grassrivers', county: 'Mariana', kind: tr('Humedales', 'Wetlands'), center: center('grassrivers'),
    blurb: tr('Pantanos y humedales del condado de Mariana, al sur del estado.', 'Swamps and wetlands in Mariana County, in the south of the state.') },
  { id: 'vice-city', name: 'Vice City', county: 'Vice-Dale', kind: tr('Ciudad', 'City'), center: center('vice-city'),
    blurb: tr('Más de 20 barrios, de Downtown y Little Cuba a Ocean Beach y Starfish Island. Aquí pasan los capítulos 3 a 5.',
      'Over 20 neighborhoods, from Downtown and Little Cuba to Ocean Beach and Starfish Island. Chapters 3 to 5 happen here.') },
  { id: 'leonida-keys', name: 'Leonida Keys', county: 'Mariana', kind: tr('Cayos', 'Keys'), center: center('leonida-keys'),
    blurb: tr('Donde empieza la historia: Key Lento, la casa de Jason y la marina de Brian Heder.',
      "Where the story starts: Key Lento, Jason's house and Brian Heder's marina.") },
];

// The five counties of Leonida. Leonard has none of the six regions the first trailer showed.
export const COUNTIES = ['Mariana', 'Vice-Dale', 'Kelly', 'Leonard', 'Lummox'];

// Real places. type: shop | safehouse | landmark | service.
export const PLACES = [
  ['leonida-keys', tr('Casa de Jason en Key Lento', "Jason's house in Key Lento"), 'safehouse', on('safehouse', "Jason's House")],
  ['leonida-keys', tr('Marina de Brian Heder', "Brian Heder's marina"), 'service', on('marina', "Brian's Boat Works & Marina")],
  ['leonida-keys', 'Mile Zero Air Station', 'landmark', g(-6956, -6403)],
  ['leonida-keys', 'Key Lento Marina Club', 'service', on('marina', 'Key Lento Marina Club')],
  ['grassrivers', tr('Mirador de Pelican Valley', 'Pelican Valley Observation Tower'), 'landmark', on('waink-landmark', 'Pelican Valley Observation Tower')],
  ['grassrivers', 'Watson Bay', 'landmark', on('city-town', 'Watson Bay')],
  ['grassrivers', 'Hamlet', 'landmark', on('city-town', 'Hamlet')],
  ['port-gellhorn', 'Leonida State Prison', 'landmark', g(-5045, 1822)],
  ['port-gellhorn', 'Gellhorn International Raceway', 'landmark', on('landmark', 'Gellhorn International Raceway')],
  ['port-gellhorn', 'Avery Pawn', 'shop', on('smash-n-grab', 'Avery Pawn')],
  ['port-gellhorn', 'Kingpin Bowling', 'shop', on('gang-operation', 'Kingpin Bowling')],
  ['port-gellhorn', tr('Moses, perista', 'Moses, fence'), 'service', on('fence', 'Moses')],
  ['port-gellhorn', tr('Dunk, perista', 'Dunk, fence'), 'service', on('fence', "Dunk's Trailer")],
  ['ambrosia', tr('Refinería Allied Crystal', 'Allied Crystal refinery'), 'landmark', on('landmark', 'Allied Crystal')],
  ['ambrosia', 'Ambrosia Raceway Park', 'landmark', on('landmark', 'Ambrosia Raceway Park')],
  ['mount-kalaga', 'Mount Kalaga National Park', 'landmark', on('landmark', 'Mount Kalaga National Park')],
  ['mount-kalaga', tr('Meditación junto a la cascada', 'Waterfall meditation'), 'landmark', on('meditation', 'Waterfall Meditation')],
  ['mount-kalaga', tr('Mina de oro MacAlister', 'MacAlister gold mine'), 'landmark', on('drone-race', 'Top Fun Drones - MacAlister Gold Mine')],
  ['mount-kalaga', 'Grayson', 'landmark', on('train-station', 'Grayson')],
  ['vice-city', tr('Piso franco en Bayside', 'Bayside safehouse'), 'safehouse', on('safehouse', 'Bayside Apartments, 201')],
  ['vice-city', tr('Yasmani, perista de Little Cuba', 'Yasmani, Little Cuba fence'), 'service', on('fence', 'Yasmani')],
  ['vice-city', tr('Tyrone, perista', 'Tyrone, fence'), 'service', on('fence', 'Tyrone')],
  ['vice-city', 'Club Jack of Hearts', 'landmark', on('nightclub', 'Jack of Hearts')],
  ['vice-city', tr('Aeropuerto VCIA', 'VCIA airport'), 'landmark', on('landmark', 'Vice City International Airport')],
  ['vice-city', 'Tisha-Wocka Flea Market', 'shop', g(-2707, 785)],
  ['vice-city', 'Vice Beach Marina', 'service', on('marina', 'Vice Beach Marina (Ocean Beach)')],
];

// Rockstar's official cast (game site, May 2025), plus the protagonists' confirmed details.
export const CHARACTERS = [
  { id: 'jason', name: 'Jason Duval', protagonist: true, role: tr('Protagonista', 'Protagonist'),
    blurb: tr('Veterano del ejército con infancia criminal. Vive en Key Lento, en una casa que le renta Brian Heder, y trabaja para traficantes locales. Tiene una serpiente, Dolores.',
      'An army veteran with a criminal childhood. He lives in Key Lento, in a house Brian Heder rents him, and works for local drug runners. He has a snake, Dolores.') },
  { id: 'lucia', name: 'Lucia Caminos', protagonist: true, role: tr('Protagonista', 'Protagonist'),
    blurb: tr('Su padre la entrenó como peleadora desde niña. Cayó presa por sacar adelante a su familia y sale de prisión en el capítulo 1. Es la primera protagonista mujer de un GTA principal.',
      'Her father trained her as a fighter from childhood. She went to prison trying to provide for her family and gets out in chapter 1. She is the first female lead of a main GTA.') },
  { id: 'brian', name: 'Brian Heder', role: tr('Traficante de los Cayos', 'Keys drug runner'),
    blurb: tr('Traficante veterano de los Cayos y casero de Jason. Lleva el negocio con su esposa, Lori.', "A veteran Keys drug runner and Jason's landlord. He runs the business with his wife, Lori.") },
  { id: 'cal', name: 'Cal Hampton', role: tr('Amigo de Jason', "Jason's friend"),
    blurb: tr('Amigo de Jason, ligado a Brian. Pone el toque cómico.', "Jason's friend, tied to Brian. The comic relief.") },
  { id: 'boobie', name: 'Boobie Ike', role: tr('Empresario de Vice City', 'Vice City businessman'),
    blurb: tr('Sus negocios legales (bienes raíces, un estudio de grabación, un club) nacieron del crimen.', 'His legit businesses (real estate, a recording studio, a club) grew out of crime.') },
  { id: 'drequan', name: "Dre'Quan Priest", role: tr('Dueño de Only Raw Records', 'Owner of Only Raw Records'),
    blurb: tr('Más buscavidas que gánster. Dirige el sello Only Raw Records.', 'More hustler than gangster. He runs the Only Raw Records label.') },
  { id: 'real-dimez', name: 'Real Dimez', role: tr('Dúo de rap', 'Rap duo'),
    blurb: tr('Bae-Luxe y Roxy, amigas desde la prepa, rapean y son estrellas de redes. Firmaron con Only Raw.', 'Bae-Luxe and Roxy, friends since high school, rap and are social media stars. Signed to Only Raw.') },
  { id: 'raul', name: 'Raul Bautista', role: tr('Ladrón de bancos', 'Bank robber'),
    blurb: tr('Ladrón de bancos curtido que siempre anda buscando talento.', 'A seasoned bank robber who is always looking for talent.') },
];

// Cars with confirmed names. Classes are the app's labels; the Cheetah '95 comes with the Ultimate edition.
export const VEHICLES = [
  { id: 'grotti-carbonizzare', make: 'Grotti', model: 'Carbonizzare', class: tr('Deportivo', 'Sports'), edition: 'standard' },
  { id: 'grotti-furia', make: 'Grotti', model: 'Furia', class: tr('Superdeportivo', 'Supercar'), edition: 'standard' },
  { id: 'tempesta', model: 'Tempesta', class: 'Superdeportivo', edition: 'standard' },
  { id: 'zorrusso', model: 'Zorrusso', class: 'Superdeportivo', edition: 'standard' },
  { id: 'grotti-cheetah-95', make: 'Grotti', model: "Cheetah '95", class: tr('Clásico deportivo', 'Sports classic'), edition: 'ultimate' },
];

export const COLORS = [tr('Rosa atardecer', 'Sunset pink'), tr('Turquesa', 'Turquoise'), tr('Blanco perla', 'Pearl white'), tr('Negro mate', 'Matte black'), tr('Naranja mango', 'Mango orange')];
export const MODS = [tr('Motor', 'Engine'), tr('Frenos', 'Brakes'), tr('Suspensión', 'Suspension'), tr('Blindaje', 'Armor'), tr('Turbo', 'Turbo'), tr('Rines', 'Wheels'), tr('Rastreador', 'Tracker')];

// Homes and the 8 garages of the Little Boxes trophy. Garage locations are illustrative.
export const PROPERTIES = [
  { id: 'casa-de-jason-en-key-lento', name: 'Casa de Jason en Key Lento', kind: 'home', region: 'leonida-keys' },
  { id: 'piso-franco-en-bayside', name: 'Piso franco en Bayside', kind: 'safehouse', region: 'vice-city' },
  ...['vice-city', 'vice-city', 'vice-city', 'leonida-keys', 'port-gellhorn', 'ambrosia', 'grassrivers', 'mount-kalaga']
    .map((region, i) => ({ id: `garaje-${i + 1}`, name: `Garaje ${i + 1}`, kind: 'garage', region })),
];

// Invented sponsors for "Patrocinado" cards (no ad SDK, as in the Gears POC).
export const SPONSORS = [
  { id: 'tropi-cola', name: 'Tropi-Cola', line: tr('Burbujas con sabor a atardecer.', 'Bubbles that taste like sunset.') },
  { id: 'gator-energy', name: 'Gator Energy', line: tr('Muerde el día.', 'Bite the day.') },
  { id: 'palmera-bank', name: 'Banco Palmera', line: tr('Tu dinero, bajo la sombra.', 'Your money, in the shade.') },
];
