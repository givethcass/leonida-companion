// The story as the released game has it: a prologue and 5 chapters, 91 main missions in order
// (GamesRadar and Red Bull lists). Who plays each one comes from GTABase's per-mission tags
// (J = Jason, L = Lucia, D = both). GamesRadar hides three titles as spoilers; those three come from
// GTABase alone, and the app keeps every mission the player hasn't reached behind its spoiler shield.
import { tr } from './text.mjs';

export const CHAPTERS = [
  { n: 1, title: 'Just Like Paradise', region: 'leonida-keys', focus: 'jason', trophy: 'paradise-lost',
    summary: tr('Incluye el prólogo. Sobre todo Jason, en los Cayos; Lucia sale de prisión antes de que termine.',
      'Includes the prologue. Mostly Jason, in the Keys; Lucia gets out of prison before it ends.') },
  { n: 2, title: 'Paradise Lost', region: 'port-gellhorn', focus: 'lucia', trophy: 'tits-ass-drug-money',
    summary: tr('Sobre todo Lucia, en Port Gellhorn. Jason vuelve al final y desde Coffee Break puedes cambiar de personaje cuando quieras.',
      'Mostly Lucia, in Port Gellhorn. Jason comes back at the end, and from Coffee Break you can switch characters at any time.') },
  { n: 3, title: 'T*ts, Ass, Drug Money', region: 'vice-city', focus: 'duo', trophy: 'vice-city-baby',
    summary: tr('Los dos llegan a Vice City. Es el capítulo más largo y tiene dos golpes grandes.',
      'The two of them reach Vice City. It is the longest chapter and has two big heists.') },
  { n: 4, title: 'Vice City, Baby', region: 'vice-city', focus: 'duo', trophy: 'top-of-the-world-ma',
    summary: tr('Los dos en Vice City, desde Ocean Beach. Otros dos golpes grandes.', 'Both of them in Vice City, starting in Ocean Beach. Two more big heists.') },
  { n: 5, title: 'Top of the World, Ma', region: 'vice-city', focus: 'duo', trophy: 'you-gotta-know-when-to-get-off',
    summary: tr('El cierre de la historia, en Vice City.', 'The end of the story, in Vice City.') },
];

// [title, who, options]. options.region overrides the chapter's region; options.heist marks the big jobs.
const J = 'jason', L = 'lucia', D = 'duo';
export const MISSIONS = {
  1: [
    ['Prologue', L], ['Gone Fishing', J], ['Gear Up', J], ['Just a Scratch', J], ['Lab Fees', J], ['Unwanted Attention', J],
    ['Pipework', J], ['Hey Arnold!', J], ['Island Dreams', J], ['Feng Shui', J], ['Coming Home', J], ['Buck Me', J],
    ['Clean Up After Donnie', J], ['Down to Earth', J], ['Clear Skies', J], ['Day Release', D, { region: 'port-gellhorn' }],
    ['Swamped', J, { region: 'grassrivers' }], ['Don Gone', J], ['Recalibration', J], ['Tourist Trap', D], ['Home Sweet Home', L], ['Discharge Time', D],
  ],
  2: [
    ["What's in the Bag?", L], ['Ambulance Chaser', L], ['Just Moved In', L], ["Girls' Trip", L], ['Moses', L], ['Daily Driver', L],
    ['Slam Dunk', L], ['Breakfast Run', L], ['Coffee Break', D], ['Afternoon Delight', D], ['Checking Out', D],
  ],
  3: [
    ['Welcome to Vice City', D], ["Dealer's Choice", J], ['Meet the Heders', D], ['Dubious Provenance', D], ['Mami Knows Best', L],
    ['South Leonida Estate', L], ['Tyrone', J], ['Here, Kitty Kitty', J], ['Car Service', L], ['Top Billing', D], ['Boobie Time', J],
    ['First Impressions', D], ['Caught Slipping', D], ['Crosstown Traffic', D], ['Credit Check', D], ['Steal the Zorrusso for Randy', D],
    ['Sinfrontera National Bank', D, { heist: true }], ['Security Expert', D], ['Ride or Die', J], ['Company Property', D],
    ['The Missing Link', D], ['Safe Word', D], ['Cooties', L], ['Bricked Up', D], ['Hidden Charges', D], ['The Cartel Heist', D, { heist: true }],
  ],
  4: [
    ['Ocean Beach', D], ['Another Life', L], ['Company Cars', D], ['Lawyer Up', D], ['Party Hard', D], ['Heavy Lifting', D],
    ['Photo/Shoot', D], ['Making Gainz', L], ['Watch It', J], ['Cash Injections', L], ['Amateur Hour', L], ['Dirty Work', D],
    ['Too Much Baggage', J], ['Adventures in Babysitting', J], ['Fresh Evidence', J], ['Power Play', D], ["Child's Play", D],
    ['Headliners', D], ['Close Surveillance', J], ['Delivery Method', J], ['Team Building', L], ['Fully Catered', D, { heist: true }],
    ['VCIA Takedown', D, { heist: true }], ['Sunset', D], ['Starting From Zero', D],
  ],
  5: [
    ['Bird in the Hand', D], ['Taking Liberties', D], ['VC Baby', D], ['Doggie Bag', D], ['Operation Savage Glory', D],
    ['Protective Custody', D], ['The End of the Road', D],
  ],
};

// Side missions. The Strangers & Freaks trophy asks for the 8 lines marked sf (PowerPyx); the rest have
// a trophy of their own. `from` is the chapter where a line opens (0 = any time); `only` limits it to one protagonist.
export const SIDE_LINES = [
  { id: 'dr-merle', contact: 'Dr. Merle', sf: true, missions: 1, from: 0, about: tr('Las pintas de No Flushers', 'The No Flushers graffiti') },
  { id: 'freddie', contact: 'Freddie', sf: true, missions: 1, from: 0, about: tr('Probar sus defensas', 'Testing his defenses') },
  { id: 'kirk', contact: 'Kirk', sf: true, missions: 3, from: 1, about: tr('Buscar al Skunk Ape, de noche', 'Hunting the Skunk Ape, at night') },
  { id: 'kyle', contact: 'Kyle', sf: true, missions: 3, from: 2, about: tr('La granja McKittrick y sus químicos', 'The McKittrick farm and its chemicals') },
  { id: 'alvan', contact: 'Alvan', sf: true, missions: 2, from: 2, about: tr('Turistas desaparecidos en Port Gellhorn', 'Missing tourists in Port Gellhorn') },
  { id: 'yago', contact: 'Yago', sf: true, missions: 4, from: 3, about: tr('Carreras callejeras; dos son solo con Jason', 'Street races; two are Jason only') },
  { id: 'papa-audacity', contact: 'Papa Audacity', sf: true, missions: 6, from: 3, about: tr('El Doble Desconocido y sus acrobacias', 'The Unknown Double and his stunts') },
  { id: 'pilot-pete', contact: 'Pilot Pete', sf: true, missions: 5, from: 4, only: 'jason', about: tr('Vuelos y entregas', 'Flights and deliveries') },
  { id: 'kenton', contact: 'Kenton', missions: 3, trophy: 'this-was-no-boat-accident', about: tr('Sitios de buceo', 'Dive sites') },
  { id: 'billy', contact: 'Billy', missions: 5, trophy: 'the-lone-rider', about: tr('Los Thrillbillies', 'The Thrillbillies') },
  { id: 'andy', contact: 'Andy', missions: 5, only: 'lucia', trophy: 'road-to-rehabilitation', about: tr('Cellerica', 'Cellerica') },
  { id: 'randy', contact: 'Randy', missions: 5, trophy: 'supply-demand', about: tr('Lista de deseos de autos y cartas', 'A wish list of cars and cards') },
  { id: 'tyrone', contact: 'Tyrone', missions: 2, trophy: 'spin-on-this', about: tr('Encargos del perista de Vice City', 'Jobs for the Vice City fence') },
  { id: 'bret-vogel', contact: 'Bret Vogel', only: 'jason', trophy: 'fair-game', about: tr('Cacería: 15 mazos de objetivos', 'Hunting: 15 target decks') },
  { id: 'cal', contact: 'Cal', trophy: 'baited-my-tackle', about: tr('Retos de pesca', 'Fishing challenges') },
];
