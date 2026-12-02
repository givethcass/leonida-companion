// Leonida as the released game shows it (report: "GTA 6: contenido real para Leonida Companion").
// Region, county, place and character names are real. The app's map is real Florida geography (the
// state Leonida parodies), so positions are real-world [lon, lat] spots that stand in for each place,
// projected onto the 1000 x 1400 grid. They are the app's guess, not the game's map. Sponsors are invented.
import { project } from './geo.mjs';
import { tr } from './text.mjs';

const at = (lon, lat) => project([lon, lat]);

export const REGIONS = [
  { id: 'mount-kalaga', name: 'Mount Kalaga', county: 'Lummox', kind: tr('Parque nacional', 'National park'), center: at(-82.85, 29.55),
    blurb: tr('Bosque y montaña al norte: lugares de meditación, estudio de animales, paracaidismo y la mina MacAlister.',
      'Forest and mountains up north: meditation spots, wildlife, skydiving and the MacAlister mine.') },
  { id: 'ambrosia', name: 'Ambrosia', county: 'Kelly', kind: tr('Pueblo industrial', 'Industrial town'), center: at(-81.55, 27.75),
    blurb: tr('El pueblo de la refinería de azúcar Allied Crystal, en el condado de Kelly.', 'Home of the Allied Crystal sugar refinery, in Kelly County.') },
  { id: 'port-gellhorn', name: 'Port Gellhorn', county: 'Kelly', kind: tr('Costa del golfo', 'Gulf coast'), center: at(-85.05, 30.62),
    blurb: tr('Puerto venido a menos en el golfo, con la prisión estatal cerca. Aquí pasa el capítulo 2.',
      'A faded port on the gulf, near the state prison. Chapter 2 happens here.') },
  { id: 'grassrivers', name: 'Grassrivers', county: 'Mariana', kind: tr('Humedales', 'Wetlands'), center: at(-81.12, 26.12),
    blurb: tr('Pantanos y humedales del condado de Mariana, al sur del estado.', 'Swamps and wetlands in Mariana County, in the south of the state.') },
  { id: 'vice-city', name: 'Vice City', county: 'Vice-Dale', kind: tr('Ciudad', 'City'), center: at(-79.93, 26.02),
    blurb: tr('Más de 20 barrios, de Downtown y Little Cuba a Ocean Beach y Starfish Island. Aquí pasan los capítulos 3 a 5.',
      'Over 20 neighborhoods, from Downtown and Little Cuba to Ocean Beach and Starfish Island. Chapters 3 to 5 happen here.') },
  { id: 'leonida-keys', name: 'Leonida Keys', county: 'Mariana', kind: tr('Cayos', 'Keys'), center: at(-80.98, 24.38),
    blurb: tr('Donde empieza la historia: Key Lento, la casa de Jason y la marina de Brian Heder.',
      "Where the story starts: Key Lento, Jason's house and Brian Heder's marina.") },
];

// The five counties of Leonida. Leonard has none of the six regions the first trailer showed.
export const COUNTIES = ['Mariana', 'Vice-Dale', 'Kelly', 'Leonard', 'Lummox'];

// Real places. type: shop | safehouse | landmark | service. Each sits on the real-world spot it parodies
// (Key Largo for Key Lento, Opa-locka for Tisha-Wocka...) or, when that is unknown, a plausible one.
export const PLACES = [
  ['leonida-keys', tr('Casa de Jason en Key Lento', "Jason's house in Key Lento"), 'safehouse', at(-80.44, 25.1)],
  ['leonida-keys', tr('Marina de Brian Heder', "Brian Heder's marina"), 'service', at(-80.63, 24.93)],
  ['leonida-keys', 'Mile Zero Air Station', 'landmark', at(-81.69, 24.575)],
  ['leonida-keys', tr('Outer Keys: tesoros bajo el agua', 'Outer Keys: underwater finds'), 'landmark', at(-82.1, 24.55)],
  ['grassrivers', 'Pelican Valley', 'landmark', at(-81.36, 25.86)],
  ['grassrivers', 'Watson Bay', 'landmark', at(-80.92, 25.15)],
  ['port-gellhorn', 'Leonida State Prison', 'landmark', at(-85.15, 30.45)],
  ['port-gellhorn', 'Gellhorn International Raceway', 'landmark', at(-85.55, 30.3)],
  ['port-gellhorn', 'Avery Pawn', 'shop', at(-85.66, 30.16)],
  ['port-gellhorn', 'Kingpin Bowling', 'shop', at(-85.8, 30.19)],
  ['port-gellhorn', tr('Moses, perista', 'Moses, fence'), 'service', at(-85.42, 29.95)],
  ['port-gellhorn', tr('Dunk, perista', 'Dunk, fence'), 'service', at(-85.3, 29.81)],
  ['ambrosia', tr('Refinería Allied Crystal', 'Allied Crystal refinery'), 'landmark', at(-80.93, 26.755)],
  ['mount-kalaga', 'Mount Kalaga National Park', 'landmark', at(-81.78, 29.22)],
  ['mount-kalaga', tr('Meditación en Mount Kalaga', 'Mount Kalaga meditation spot'), 'landmark', at(-81.6, 29.06)],
  ['mount-kalaga', tr('Mina MacAlister', 'MacAlister mine'), 'landmark', at(-82.75, 30.33)],
  ['mount-kalaga', 'Grayson', 'landmark', at(-82.12, 29.94)],
  ['vice-city', tr('Refugio en Ocean Beach', 'Ocean Beach safehouse'), 'safehouse', at(-80.125, 25.8)],
  ['vice-city', tr('Yasmani, perista de Little Cuba', 'Yasmani, Little Cuba fence'), 'service', at(-80.23, 25.765)],
  ['vice-city', tr('Tyrone, perista', 'Tyrone, fence'), 'service', at(-80.25, 25.94)],
  ['vice-city', 'Only Raw Records', 'landmark', at(-80.2, 25.805)],
  ['vice-city', 'Club Jack of Hearts', 'landmark', at(-80.14, 26.12)],
  ['vice-city', tr('Aeropuerto VCIA', 'VCIA airport'), 'landmark', at(-80.29, 25.795)],
  ['vice-city', 'Tisha-Wocka Flea Market', 'shop', at(-80.25, 25.9)],
  ['vice-city', 'Starfish Island', 'landmark', at(-80.165, 25.772)],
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
  { id: 'refugio-en-ocean-beach', name: 'Refugio en Ocean Beach', kind: 'safehouse', region: 'vice-city' },
  ...['vice-city', 'vice-city', 'vice-city', 'leonida-keys', 'port-gellhorn', 'ambrosia', 'grassrivers', 'mount-kalaga']
    .map((region, i) => ({ id: `garaje-${i + 1}`, name: `Garaje ${i + 1}`, kind: 'garage', region })),
];

// Invented sponsors for "Patrocinado" cards (no ad SDK, as in the Gears POC).
export const SPONSORS = [
  { id: 'tropi-cola', name: 'Tropi-Cola', line: tr('Burbujas con sabor a atardecer.', 'Bubbles that taste like sunset.') },
  { id: 'gator-energy', name: 'Gator Energy', line: tr('Muerde el día.', 'Bite the day.') },
  { id: 'palmera-bank', name: 'Banco Palmera', line: tr('Tu dinero, bajo la sombra.', 'Your money, in the shade.') },
];
