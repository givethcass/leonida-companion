// Leonida as the released game shows it (report: "GTA 6: contenido real para Leonida Companion").
// Region, county, place and character names are real. Map positions are on the app's own drawing
// (1000 x 1400 grid, north at the top), not the game's map. Sponsors are invented brands.
import { tr } from './text.mjs';

export const REGIONS = [
  { id: 'mount-kalaga', name: 'Mount Kalaga', county: 'Lummox', kind: tr('Parque nacional', 'National park'), center: [360, 170],
    blurb: tr('Bosque y montaña al norte: lugares de meditación, estudio de animales, paracaidismo y la mina MacAlister.',
      'Forest and mountains up north: meditation spots, wildlife, skydiving and the MacAlister mine.') },
  { id: 'ambrosia', name: 'Ambrosia', county: 'Kelly', kind: tr('Pueblo industrial', 'Industrial town'), center: [600, 330],
    blurb: tr('El pueblo de la refinería de azúcar Allied Crystal, en el condado de Kelly.', 'Home of the Allied Crystal sugar refinery, in Kelly County.') },
  { id: 'port-gellhorn', name: 'Port Gellhorn', county: 'Kelly', kind: tr('Costa del golfo', 'Gulf coast'), center: [170, 470],
    blurb: tr('Puerto venido a menos en el golfo, con la prisión estatal cerca. Aquí pasa el capítulo 2.',
      'A faded port on the gulf, near the state prison. Chapter 2 happens here.') },
  { id: 'grassrivers', name: 'Grassrivers', county: 'Mariana', kind: tr('Humedales', 'Wetlands'), center: [560, 760],
    blurb: tr('Pantanos y humedales del condado de Mariana, al sur del estado.', 'Swamps and wetlands in Mariana County, in the south of the state.') },
  { id: 'vice-city', name: 'Vice City', county: 'Vice-Dale', kind: tr('Ciudad', 'City'), center: [820, 1000],
    blurb: tr('Más de 20 barrios, de Downtown y Little Cuba a Ocean Beach y Starfish Island. Aquí pasan los capítulos 3 a 5.',
      'Over 20 neighborhoods, from Downtown and Little Cuba to Ocean Beach and Starfish Island. Chapters 3 to 5 happen here.') },
  { id: 'leonida-keys', name: 'Leonida Keys', county: 'Mariana', kind: tr('Cayos', 'Keys'), center: [560, 1310],
    blurb: tr('Donde empieza la historia: Key Lento, la casa de Jason y la marina de Brian Heder.',
      "Where the story starts: Key Lento, Jason's house and Brian Heder's marina.") },
];

// The five counties of Leonida. Leonard has none of the six regions the first trailer showed.
export const COUNTIES = ['Mariana', 'Vice-Dale', 'Kelly', 'Leonard', 'Lummox'];

// Real places. type: shop | safehouse | landmark | service. Positions are the app's own.
export const PLACES = [
  ['leonida-keys', tr('Casa de Jason en Key Lento', "Jason's house in Key Lento"), 'safehouse', [690, 1302]],
  ['leonida-keys', tr('Marina de Brian Heder', "Brian Heder's marina"), 'service', [575, 1318]],
  ['leonida-keys', 'Mile Zero Air Station', 'landmark', [420, 1318]],
  ['leonida-keys', tr('Outer Keys: tesoros bajo el agua', 'Outer Keys: underwater finds'), 'landmark', [500, 1292]],
  ['grassrivers', 'Pelican Valley', 'landmark', [520, 720]],
  ['grassrivers', 'Watson Bay', 'landmark', [610, 805]],
  ['port-gellhorn', 'Leonida State Prison', 'landmark', [160, 410]],
  ['port-gellhorn', 'Gellhorn International Raceway', 'landmark', [200, 525]],
  ['port-gellhorn', 'Avery Pawn', 'shop', [235, 450]],
  ['port-gellhorn', 'Kingpin Bowling', 'shop', [120, 475]],
  ['port-gellhorn', tr('Moses, perista', 'Moses, fence'), 'service', [255, 500]],
  ['port-gellhorn', tr('Dunk, perista', 'Dunk, fence'), 'service', [180, 365]],
  ['ambrosia', tr('Refinería Allied Crystal', 'Allied Crystal refinery'), 'landmark', [620, 300]],
  ['mount-kalaga', 'Mount Kalaga National Park', 'landmark', [330, 120]],
  ['mount-kalaga', tr('Meditación en Mount Kalaga', 'Mount Kalaga meditation spot'), 'landmark', [410, 210]],
  ['mount-kalaga', tr('Mina MacAlister', 'MacAlister mine'), 'landmark', [460, 140]],
  ['mount-kalaga', 'Grayson', 'landmark', [280, 230]],
  ['vice-city', tr('Refugio en Ocean Beach', 'Ocean Beach safehouse'), 'safehouse', [900, 1010]],
  ['vice-city', tr('Yasmani, perista de Little Cuba', 'Yasmani, Little Cuba fence'), 'service', [780, 1040]],
  ['vice-city', tr('Tyrone, perista', 'Tyrone, fence'), 'service', [745, 1100]],
  ['vice-city', 'Only Raw Records', 'landmark', [840, 960]],
  ['vice-city', 'Club Jack of Hearts', 'landmark', [880, 1110]],
  ['vice-city', tr('Aeropuerto VCIA', 'VCIA airport'), 'landmark', [760, 960]],
  ['vice-city', 'Tisha-Wocka Flea Market', 'shop', [800, 1080]],
  ['vice-city', 'Starfish Island', 'landmark', [930, 1060]],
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
