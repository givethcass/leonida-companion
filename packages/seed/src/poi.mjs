// What the map shows, by group and category. The categories and their counts are the game's, as the fan map
// gta6map.io lists them (checked 2026-12-09; it collects them from the released game). Its icons and base map
// are not used: the app draws its own. Story missions are the app's own data (story.mjs). Where each point sits
// is the app's guess: the counts are spread over the app's six regions on the right kind of ground (city,
// highway, coast, sea) because the app's map is its own island, not the game's.
import { tr } from './text.mjs';

// Groups, in the order the panel lists them. color: the pin's color on the map.
export const POI_GROUPS = [
  { id: 'important', name: tr('Importante', 'Important'), color: '#FFAD36' },
  { id: 'missions', name: tr('Misiones', 'Missions'), color: '#FF8FB8' },
  { id: 'crime', name: tr('Robos', 'Robberies'), color: '#FF6B6B' },
  { id: 'activities', name: tr('Actividades', 'Activities'), color: '#5FD6C4' },
  { id: 'stunts', name: tr('Acrobacias', 'Stunts'), color: '#FF9A5C' },
  { id: 'collectibles', name: tr('Coleccionables', 'Collectibles'), color: '#C59BFF' },
  { id: 'cards', name: tr('Cartas coleccionables', 'Collectible cards'), color: '#FFD86B' },
  { id: 'vehicles', name: tr('Vehículos', 'Vehicles'), color: '#6CC4FF' },
  { id: 'weapons', name: tr('Armas', 'Weapons'), color: '#B9B2FF' },
  { id: 'style', name: tr('Estilo', 'Style'), color: '#FF7AD9' },
  { id: 'food', name: tr('Comida y bebida', 'Food & drink'), color: '#A8E06C' },
];

// Where a category's points go: city (built-up), town (city or along a highway), road (along a highway),
// coast (by the water), sea (just offshore), wild (outside the cities), any (anywhere on land).
// w: extra weight per region, in REGIONS order (mount-kalaga, ambrosia, port-gellhorn, grassrivers, vice-city,
// leonida-keys). rate: share the demo player has found; collect / done: take it from their collectibles or
// their 100% progress instead.
const C = (id, group, name, one, total, icon, at, o = {}) => ({ id, group, name, one, total, icon, at, ...o });
const CARD = tr('Carta', 'Card');
const card = (id, name, total) => C(id, 'cards', name, CARD, total, 'card', 'any', { collect: 'cards', w: [1, 1, 1.4, 0.5, 3, 1.6] });
const AMMU = tr('Ammu-Nation', 'Ammu-Nation');

export const POI_CATEGORIES = [
  C('safehouse', 'important', tr('Pisos francos', 'Safehouses'), tr('Piso franco', 'Safehouse'), 5, 'house', 'town', {
    w: [0.5, 0.5, 1, 0.5, 2, 0], found: 2,
    fixed: [['leonida-keys', [-80.44, 25.1], tr('Casa de Jason en Key Lento', "Jason's house in Key Lento")], ['vice-city', [-80.13, 25.82], tr('Refugio en Ocean Beach', 'Ocean Beach safehouse')]],
  }),
  C('garage', 'important', tr('Garajes', 'Garages'), tr('Garaje', 'Garage'), 21, 'garage', 'town', { w: [0.6, 0.8, 1, 0.6, 2.5, 1.2], found: 7 }),

  C('story', 'missions', tr('Misiones de la historia', 'Story missions'), tr('Misión', 'Mission'), 91, 'flag', 'story'),
  C('random-event', 'missions', tr('Eventos aleatorios', 'Random events'), tr('Evento aleatorio', 'Random event'), 121, 'bang', 'road', { rate: 0.4 }),

  C('smash-n-grab', 'crime', tr('Robos relámpago', "Smash 'n' Grabs"), tr('Robo relámpago', "Smash 'n' Grab"), 35, 'shatter', 'city', { done: 'quick-hits' }),
  C('atm', 'crime', tr('Cajeros automáticos', 'ATMs'), tr('Cajero automático', 'ATM'), 348, 'atm', 'town', { rate: 0.55 }),
  C('payday-loan', 'crime', tr('Préstamos rápidos', 'Payday loans'), tr('Préstamo rápido', 'Payday loan'), 7, 'cash', 'city', { done: 'loans' }),
  C('bank', 'crime', tr('Bancos', 'Banks'), tr('Banco', 'Bank'), 14, 'bank', 'city', { done: 'banks' }),
  C('big-bank', 'crime', tr('Grandes bancos', 'Big banks'), tr('Gran banco', 'Big bank'), 8, 'vault', 'city', { w: [0.3, 0.5, 0.8, 0.3, 3, 0.5], done: 'vaults' }),
  C('gang-operation', 'crime', tr('Operaciones ilegales', 'Illegal operations'), tr('Operación ilegal', 'Illegal operation'), 40, 'skull', 'wild', { w: [1, 1.4, 1.4, 1.2, 1.6, 1], done: 'gang-ops' }),
  C('fence', 'crime', tr('Peristas', 'Fences'), tr('Perista', 'Fence'), 14, 'tag', 'town', { rate: 0.64 }),
  C('safe', 'crime', tr('Cajas fuertes', 'Safes'), tr('Caja fuerte', 'Safe'), 133, 'safe', 'town', { done: 'robberies' }),

  C('fishing', 'activities', tr('Zonas de pesca', 'Fishing spots'), tr('Zona de pesca', 'Fishing spot'), 35, 'fish', 'coast', { w: [1, 0.6, 1.4, 1.2, 0.8, 2], rate: 0.31 }),
  C('golf', 'activities', tr('Golf', 'Golf'), tr('Campo de golf', 'Golf course'), 6, 'golf', 'town', { rate: 0.5 }),
  C('basketball', 'activities', tr('Canastas de baloncesto', 'Basketball hoops'), tr('Canasta', 'Hoop'), 100, 'hoop', 'city', { collect: 'hoops' }),
  C('pool', 'activities', tr('Mesas de billar', 'Pool tables'), tr('Mesa de billar', 'Pool table'), 17, 'pool', 'city', { done: 'pool' }),
  C('race', 'activities', tr('Carreras', 'Races'), tr('Carrera', 'Race'), 53, 'checker', 'road', { done: 'races' }),
  C('shooting-range', 'activities', tr('Campos de tiro', 'Shooting ranges'), tr('Campo de tiro', 'Shooting range'), 15, 'target', 'town', { done: 'shooting' }),
  C('arcade', 'activities', tr('Máquinas recreativas', 'Arcade machines'), tr('Máquina recreativa', 'Arcade machine'), 31, 'joystick', 'city', { rate: 0.42 }),
  C('drone-race', 'activities', tr('Carreras de drones', 'Drone races'), tr('Carrera de drones', 'Drone race'), 42, 'drone', 'any', { done: 'drones' }),
  C('gym', 'activities', tr('Gimnasios', 'Gyms'), tr('Gimnasio', 'Gym'), 10, 'dumbbell', 'city', { rate: 0.5 }),
  C('nightclub', 'activities', tr('Discotecas', 'Nightclubs'), tr('Discoteca', 'Nightclub'), 6, 'disco', 'city', { w: [0.2, 0.2, 0.5, 0.2, 4, 0.5], rate: 0.67 }),
  C('meditation', 'activities', tr('Puntos de meditación', 'Meditation spots'), tr('Punto de meditación', 'Meditation spot'), 11, 'lotus', 'wild', { w: [5, 0.6, 0.8, 0.5, 0.4, 1.6], collect: 'meditation' }),

  C('stunt-jump', 'stunts', tr('Saltos acrobáticos', 'Stunt jumps'), tr('Salto acrobático', 'Stunt jump'), 130, 'ramp', 'road', { done: 'stunts' }),
  C('under-the-bridge', 'stunts', tr('Vuelos bajo puentes', 'Under the bridges'), tr('Vuelo bajo puente', 'Under the bridge'), 202, 'bridge', 'bridge', { w: [1, 1, 1, 1, 1, 0.45], done: 'stunts' }),
  C('knife-flight', 'stunts', tr('Vuelos a cuchillo', 'Knife flights'), tr('Vuelo a cuchillo', 'Knife flight'), 40, 'plane', 'city', { done: 'stunts' }),
  C('base-jump', 'stunts', tr('Saltos BASE', 'BASE jumps'), tr('Salto BASE', 'BASE jump'), 25, 'parachute', 'any', { w: [4, 0.6, 1, 0.3, 2.5, 0.8], done: 'stunts' }),

  C('waink-landmark', 'collectibles', tr('Lugares emblemáticos de WAiNK', 'WAiNK landmarks'), tr('Lugar WAiNK', 'WAiNK landmark'), 31, 'scan', 'town', { collect: 'wainK' }),
  C('waink-sculpture', 'collectibles', tr('Esculturas de WAiNK', 'WAiNK sculptures'), tr('Escultura WAiNK', 'WAiNK sculpture'), 23, 'statue', 'town', { collect: 'wainK' }),
  C('waink-curiosity', 'collectibles', tr('Curiosidades de WAiNK', 'WAiNK curiosities'), tr('Curiosidad WAiNK', 'WAiNK curiosity'), 35, 'eye', 'any', { collect: 'wainK' }),
  C('peewee-billboard', 'collectibles', tr('Vallas publicitarias de Peewees', 'Peewees billboards'), tr('Valla de Peewees', 'Peewees billboard'), 4, 'billboard', 'road', { rate: 0.5 }),
  C('no-flusher-tag', 'collectibles', tr('Marcas de los No Flushers', 'No Flusher tags'), tr('Marca No Flusher', 'No Flusher tag'), 15, 'spray', 'any', { rate: 0.33 }),
  C('book-swap', 'collectibles', tr('Intercambio de libros', 'Book swaps'), tr('Estante de intercambio', 'Book swap shelf'), 7, 'book', 'town', { rate: 0.43 }),
  C('magazine', 'collectibles', tr('Revistas', 'Magazines'), tr('Revista', 'Magazine'), 75, 'magazine', 'any', { collect: 'magazines' }),
  C('playlist', 'collectibles', tr('Listas de reproducción únicas', 'Unique playlists'), tr('Lista única', 'Unique playlist'), 7, 'music', 'town', { rate: 0.57 }),
  C('mural', 'collectibles', tr('Murales', 'Murals'), tr('Mural', 'Mural'), 5, 'brush', 'city', { rate: 0.6 }),
  C('meteorite', 'collectibles', tr('Meteoritos', 'Meteorites'), tr('Meteorito', 'Meteorite'), 298, 'meteor', 'wild', { rate: 0.24 }),
  C('cocaine-flamingo', 'collectibles', tr('Flamencos con cocaína', 'Cocaine flamingos'), tr('Flamenco con cocaína', 'Cocaine flamingo'), 123, 'flamingo', 'coast', { collect: 'flamingos' }),
  C('ahol-street-art', 'collectibles', tr('Arte urbano de Ahol', 'Ahol street art'), tr('Pinta de Ahol', 'Ahol piece'), 112, 'tag-art', 'city', { rate: 0.3 }),
  C('kenton-treasure', 'collectibles', tr('Tesoros de Kenton', "Kenton's treasures"), tr('Tesoro de Kenton', "Kenton's treasure"), 41, 'chest', 'wild', { done: 'kenton-sets' }),
  C('underwater', 'collectibles', tr('Descubrimientos submarinos', 'Underwater discoveries'), tr('Descubrimiento submarino', 'Underwater discovery'), 33, 'anchor', 'sea', { w: [0.2, 0, 1, 0.6, 1.2, 3], collect: 'underwater' }),
  C('luxury-watch', 'collectibles', tr('Relojes de lujo', 'Luxury watches'), tr('Reloj de lujo', 'Luxury watch'), 37, 'watch', 'town', { rate: 0.3 }),
  C('loot-box', 'collectibles', tr('Cajas de botín amarillas', 'Yellow loot boxes'), tr('Caja de botín', 'Loot box'), 82, 'box', 'any', { rate: 0.35 }),
  C('style-magazine', 'collectibles', tr('Revistas de estilo', 'Style magazines'), tr('Revista de estilo', 'Style magazine'), 45, 'hanger', 'town', { done: 'styles' }),

  card('card-nine1nine', 'NINE1NINE', 36),
  card('card-jack-of-hearts', 'Jack of Hearts', 36),
  card('card-delights', 'Delights', 18),
  card('card-vc-flamingos', 'Vice City Flamingos', 24),
  card('card-vc-narcos', 'Vice City Narcos', 24),
  card('card-vc-manatees', 'Vice City Manatees', 24),
  card('card-vc-futbol', tr('Vice City Club de Fútbol', 'Vice City Club de Fútbol'), 30),
  card('card-lc-swingers', 'Liberty City Swingers', 24),
  card('card-lc-penetrators', 'Liberty City Penetrators', 24),
  card('card-lc-wrath', 'Liberty City Wrath', 24),
  card('card-ls-corkers', 'Los Santos Corkers', 24),
  card('card-ls-panic', 'Los Santos Panic', 24),
  card('card-ls-pounders', 'Los Santos Pounders', 24),
  card('card-wrestling', tr('Lucha libre clandestina', 'Backyard Wrestling'), 12),
  card('card-top-hooker', "America's Next Top Hooker", 24),
  card('card-ratface', tr('Leyendas de Ratface', 'The Legends of Ratface'), 36),
  card('card-right-wing', tr('Right Wing: el héroe de América', "Right Wing: America's Hero"), 36),
  card('card-ed-comics', tr('Universo ED Comics', 'ED Comics Universe'), 36),

  C('standout-vehicle', 'vehicles', tr('Vehículos destacados', 'Standout vehicles'), tr('Vehículo destacado', 'Standout vehicle'), 268, 'car', 'town', { done: 'vehicles' }),
  C('randy-wish-list', 'vehicles', tr('Lista de deseos de Randy', "Randy's Wish List"), tr('Encargo de Randy', "Randy's request"), 9, 'list', 'any', { rate: 0.33 }),
  C('moses-vehicle', 'vehicles', tr('Vehículos para Moses', 'Vehicles for Moses'), tr('Vehículo para Moses', 'Vehicle for Moses'), 7, 'list', 'any', { w: [1, 1, 3, 1, 1, 1], rate: 0.57 }),
  C('wyman-car', 'vehicles', tr('Encuentra coches para Wyman', 'Find cars for Wyman'), tr('Coche para Wyman', 'Car for Wyman'), 15, 'search', 'town', { rate: 0.2 }),
  C('mod-shop', 'vehicles', tr('Talleres de modificación', 'Vehicle mod shops'), tr('Taller', 'Mod shop'), 14, 'wrench', 'town', { rate: 0.79 }),
  C('pay-n-spray', 'vehicles', tr("Pay 'n' Sprays", "Pay 'n' Sprays"), tr("Pay 'n' Spray", "Pay 'n' Spray"), 19, 'roller', 'town', { rate: 0.74 }),
  C('gas-station', 'vehicles', tr('Gasolineras', 'Gas stations'), tr('Gasolinera', 'Gas station'), 57, 'fuel', 'road', { rate: 0.7 }),
  C('car-wash', 'vehicles', tr('Lavaderos de coche', 'Car washes'), tr('Lavadero', 'Car wash'), 6, 'drops', 'city', { rate: 0.5 }),
  C('ev-charger', 'vehicles', tr('Cargadores eléctricos', 'Electric chargers'), tr('Cargador eléctrico', 'Electric charger'), 126, 'plug', 'town', { rate: 0.52 }),
  C('bus-stop', 'vehicles', tr('Paradas de autobús', 'Bus stops'), tr('Parada de autobús', 'Bus stop'), 287, 'bus', 'road', { rate: 0.6 }),
  C('train-station', 'vehicles', tr('Estaciones de tren', 'Train stations'), tr('Estación de tren', 'Train station'), 31, 'train', 'town', { rate: 0.55 }),
  C('ferry', 'vehicles', tr('Terminales de ferri', 'Ferry terminals'), tr('Terminal de ferri', 'Ferry terminal'), 2, 'ship', 'coast', { w: [0, 0, 1, 0, 1, 2], rate: 0.5 }),
  C('airport', 'vehicles', tr('Aeropuertos y aeródromos', 'Airports & airfields'), tr('Aeródromo', 'Airfield'), 10, 'plane', 'any', { rate: 0.6 }),
  C('helipad', 'vehicles', tr('Helipuertos', 'Helipads'), tr('Helipuerto', 'Helipad'), 56, 'heli', 'city', { rate: 0.45 }),
  C('rental', 'vehicles', tr('Vehículos de alquiler', 'Rental vehicles'), tr('Alquiler', 'Rental'), 3, 'key', 'coast', { rate: 0.67 }),

  C('unique-weapon', 'weapons', tr('Armas únicas', 'Unique weapons'), tr('Arma única', 'Unique weapon'), 113, 'gun', 'any', { done: 'weapons' }),
  C('ammu-everyday', 'weapons', tr('Para el día a día', 'Everyday'), AMMU, 12, 'store', 'town', { rate: 0.75 }),
  C('ammu-premium', 'weapons', tr('Prémium', 'Premium'), AMMU, 5, 'diamond', 'city', { rate: 0.6 }),
  C('ammu-hunting', 'weapons', tr('Caza', 'Hunting'), AMMU, 2, 'crosshair', 'wild', { w: [3, 1, 1, 2, 0, 0], rate: 0.5 }),
  C('pawn', 'weapons', tr('Empeños', 'Pawn'), tr('Casa de empeño', 'Pawn shop'), 5, 'tag', 'town', { rate: 0.6 }),

  C('casual', 'style', tr('Informal y urbana', 'Casual & street'), tr('Tienda de ropa', 'Clothing store'), 17, 'shirt', 'city', { rate: 0.65 }),
  C('sportswear', 'style', tr('Ropa deportiva', 'Sportswear'), tr('Tienda deportiva', 'Sportswear store'), 11, 'cap', 'city', { rate: 0.55 }),
  C('formal', 'style', tr('Formal', 'Formal'), tr('Sastrería', 'Tailor'), 10, 'tie', 'city', { rate: 0.5 }),
  C('souvenir', 'style', tr('Souvenirs y ropa de baño', 'Souvenir & swimwear'), tr('Tienda de playa', 'Beach shop'), 24, 'sun', 'coast', { rate: 0.58 }),
  C('thrift', 'style', tr('Segunda mano', 'Thrift'), tr('Tienda de segunda mano', 'Thrift shop'), 5, 'tag', 'town', { rate: 0.6 }),
  C('footwear', 'style', tr('Calzado', 'Footwear'), tr('Zapatería', 'Shoe store'), 17, 'shoe', 'city', { rate: 0.53 }),
  C('barber', 'style', tr('Peluquería y belleza', 'Hair & beauty'), tr('Peluquería', 'Barber'), 18, 'scissors', 'town', { rate: 0.5 }),
  C('tattoo', 'style', tr('Estudios de tatuajes', 'Tattoo parlors'), tr('Estudio de tatuajes', 'Tattoo parlor'), 11, 'needle', 'city', { rate: 0.45 }),
  C('electronics', 'style', tr('Dispositivos electrónicos', 'Electronics'), tr('Electrónica', 'Electronics store'), 18, 'phone', 'city', { rate: 0.5 }),

  C('convenience', 'food', tr('Minisúpers', 'Convenience stores'), tr('Minisúper', 'Convenience store'), 72, 'basket', 'town', { rate: 0.7 }),
  C('fast-food', 'food', tr('Comida rápida', 'Fast food'), tr('Local de comida rápida', 'Fast food place'), 35, 'burger', 'town', { rate: 0.66 }),
  C('cafe', 'food', tr('Cafeterías y comida para llevar', 'Cafes & takeout'), tr('Cafetería', 'Cafe'), 107, 'cup', 'city', { rate: 0.5 }),
  C('liquor', 'food', tr('Licorerías', 'Liquor stores'), tr('Licorería', 'Liquor store'), 14, 'bottle', 'town', { rate: 0.57 }),
  C('bar', 'food', tr('Bares', 'Bars'), tr('Bar', 'Bar'), 159, 'beer', 'city', { rate: 0.45 }),
  C('street-food', 'food', tr('Comida callejera', 'Street food'), tr('Puesto de comida', 'Food stand'), 162, 'taco', 'town', { rate: 0.4 }),
];

// Named spots a point can be "near", as [name, region, [lon, lat]] on real Florida (see world.mjs).
export const AREAS = [
  ['Key Lento', 'leonida-keys', [-80.44, 25.1]],
  ['Mile Zero', 'leonida-keys', [-81.69, 24.575]],
  ['Outer Keys', 'leonida-keys', [-82.0, 24.15]],
  ['Pelican Valley', 'grassrivers', [-81.36, 25.86]],
  ['Watson Bay', 'grassrivers', [-80.92, 25.15]],
  ['Port Gellhorn', 'port-gellhorn', [-86.5, 30.55]],
  ['Gellhorn Raceway', 'port-gellhorn', [-85.55, 30.3]],
  ['Ambrosia', 'ambrosia', [-80.93, 26.755]],
  ['Mount Kalaga', 'mount-kalaga', [-81.78, 29.22]],
  ['Grayson', 'mount-kalaga', [-82.12, 29.94]],
  ['MacAlister', 'mount-kalaga', [-82.5, 29.5]],
  ['Ocean Beach', 'vice-city', [-80.13, 25.82]],
  ['Little Cuba', 'vice-city', [-80.23, 25.765]],
  ['Downtown', 'vice-city', [-80.19, 25.775]],
  ['Starfish Island', 'vice-city', [-80.165, 25.772]],
  ['Tisha-Wocka', 'vice-city', [-80.25, 25.9]],
];
