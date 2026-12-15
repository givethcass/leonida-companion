// What the map shows, by group and category. Every point but the story missions is a real place in the game:
// positions, in-game names and categories come from the fan map gta6map.io, used with its permission (granted
// 2026-12-15; see gta6map.mjs). Its descriptions, translations, pictures and icons are not used: the app names
// the categories in Spanish and English itself and draws its own icons. Story missions are the app's own data
// (story.mjs) and the only points whose place is a guess.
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
  { id: 'places', name: tr('Lugares', 'Local places'), color: '#E9DCC0' },
];

// src: the category's id on gta6map.io, whose markers become its points (null: the app's own). rate: the share
// the demo player has found; collect / done: take it from their collectibles or their 100% progress instead;
// found: an exact number, or the names of the places found.
const C = (id, group, src, name, one, icon, o = {}) => ({ id, group, src, name, one, icon, ...o });
const CARD = tr('Carta', 'Card');
const card = (id, src, name) => C(id, 'cards', src, name, CARD, 'card', { collect: 'cards' });
const AMMU = tr('Ammu-Nation', 'Ammu-Nation');

export const POI_CATEGORIES = [
  C('safehouse', 'important', 'safehouse', tr('Pisos francos', 'Safehouses'), tr('Piso franco', 'Safehouse'), 'house', { found: ["Jason's House", 'Bayside Apartments, 201'] }),
  C('garage', 'important', 'garage', tr('Garajes', 'Garages'), tr('Garaje', 'Garage'), 'garage', { found: 7 }),

  C('story', 'missions', null, tr('Misiones de la historia', 'Story missions'), tr('Misión', 'Mission'), 'flag'),
  C('random-event', 'missions', 'random-event', tr('Eventos aleatorios', 'Random events'), tr('Evento aleatorio', 'Random event'), 'bang', { rate: 0.4 }),
  C('easter-egg', 'missions', 'easter-egg', tr('Easter eggs', 'Easter eggs'), tr('Easter egg', 'Easter egg'), 'egg', { rate: 0.22 }),

  C('smash-n-grab', 'crime', 'smash-n-grab', tr('Robos relámpago', "Smash 'n' Grabs"), tr('Robo relámpago', "Smash 'n' Grab"), 'shatter', { done: 'quick-hits' }),
  C('atm', 'crime', 'atm', tr('Cajeros automáticos', 'ATMs'), tr('Cajero automático', 'ATM'), 'atm', { rate: 0.55 }),
  C('payday-loan', 'crime', 'payday-loan', tr('Préstamos rápidos', 'Payday loans'), tr('Préstamo rápido', 'Payday loan'), 'cash', { done: 'loans' }),
  C('bank', 'crime', 'bank', tr('Bancos', 'Banks'), tr('Banco', 'Bank'), 'bank', { done: 'banks' }),
  C('big-bank', 'crime', 'big-bank', tr('Grandes bancos', 'Big banks'), tr('Gran banco', 'Big bank'), 'vault', { done: 'vaults' }),
  C('gang-operation', 'crime', 'gang-operation', tr('Operaciones ilegales', 'Illegal operations'), tr('Operación ilegal', 'Illegal operation'), 'skull', { done: 'gang-ops' }),
  C('kitty-litter-lab', 'crime', 'kitty-litter-lab', tr('Laboratorios de Kitty Litter', 'Kitty Litter labs'), tr('Laboratorio', 'Lab'), 'lab', { rate: 0.35 }),
  C('gang-compound', 'crime', 'gang-compound', tr('Guaridas de pandillas', 'Gang compounds'), tr('Guarida', 'Compound'), 'fort', { rate: 0.5 }),
  C('fence', 'crime', 'fence', tr('Peristas', 'Fences'), tr('Perista', 'Fence'), 'tag', { rate: 0.64 }),
  C('safe', 'crime', 'safe', tr('Cajas fuertes', 'Safes'), tr('Caja fuerte', 'Safe'), 'safe', { done: 'robberies' }),

  C('fishing', 'activities', 'fishing', tr('Zonas de pesca', 'Fishing spots'), tr('Zona de pesca', 'Fishing spot'), 'fish', { rate: 0.31 }),
  C('unique-animal', 'activities', 'unique-animal', tr('Animales únicos', 'Unique animals'), tr('Animal único', 'Unique animal'), 'paw', { rate: 0.33 }),
  C('rare-animal', 'activities', 'rare-animal', tr('Animales raros', 'Rare animals'), tr('Animal raro', 'Rare animal'), 'paw', { rate: 0.25 }),
  C('other-animal', 'activities', 'other-animal', tr('Otros animales', 'Other animals'), tr('Animal', 'Animal'), 'paw', { rate: 0.34 }),
  C('golf', 'activities', 'golf', tr('Golf', 'Golf'), tr('Campo de golf', 'Golf course'), 'golf', { rate: 0.4 }),
  C('basketball', 'activities', 'basketball', tr('Canastas de baloncesto', 'Basketball hoops'), tr('Canasta', 'Hoop'), 'hoop', { collect: 'hoops' }),
  C('pool', 'activities', 'pool', tr('Mesas de billar', 'Pool tables'), tr('Mesa de billar', 'Pool table'), 'pool', { done: 'pool' }),
  C('race', 'activities', 'race', tr('Carreras', 'Races'), tr('Carrera', 'Race'), 'checker', { done: 'races' }),
  C('shooting-range', 'activities', 'shooting-range', tr('Campos de tiro', 'Shooting ranges'), tr('Campo de tiro', 'Shooting range'), 'target', { done: 'shooting' }),
  C('arcade', 'activities', 'arcade', tr('Máquinas recreativas', 'Arcade machines'), tr('Máquina recreativa', 'Arcade machine'), 'joystick', { rate: 0.42 }),
  C('drone-race', 'activities', 'drone-race', tr('Carreras de drones', 'Drone races'), tr('Carrera de drones', 'Drone race'), 'drone', { done: 'drones' }),
  C('gym', 'activities', 'gym', tr('Gimnasios', 'Gyms'), tr('Gimnasio', 'Gym'), 'dumbbell', { rate: 0.5 }),
  C('nightclub', 'activities', 'nightclub', tr('Discotecas', 'Clubs'), tr('Discoteca', 'Club'), 'disco', { rate: 0.6 }),
  C('meditation', 'activities', 'meditation', tr('Puntos de meditación', 'Meditation spots'), tr('Punto de meditación', 'Meditation spot'), 'lotus', { collect: 'meditation' }),

  C('stunt-jump', 'stunts', 'stunt-jump', tr('Saltos acrobáticos', 'Stunt jumps'), tr('Salto acrobático', 'Stunt jump'), 'ramp', { done: 'stunts' }),
  C('under-the-bridge', 'stunts', 'under-the-bridge', tr('Vuelos bajo puentes', 'Under the bridges'), tr('Vuelo bajo puente', 'Under the bridge'), 'bridge', { done: 'stunts' }),
  C('knife-flight', 'stunts', 'knife-flight', tr('Vuelos a cuchillo', 'Knife flights'), tr('Vuelo a cuchillo', 'Knife flight'), 'plane', { done: 'stunts' }),
  C('base-jump', 'stunts', 'base-jump', tr('Saltos BASE', 'BASE jumps'), tr('Salto BASE', 'BASE jump'), 'parachute', { done: 'stunts' }),

  C('waink-landmark', 'collectibles', 'waink-landmark', tr('Lugares emblemáticos de WAiNK', 'WAiNK landmarks'), tr('Lugar WAiNK', 'WAiNK landmark'), 'scan', { collect: 'wainK' }),
  C('waink-sculpture', 'collectibles', 'waink-sculpture', tr('Esculturas de WAiNK', 'WAiNK sculptures'), tr('Escultura WAiNK', 'WAiNK sculpture'), 'statue', { collect: 'wainK' }),
  C('waink-curiosity', 'collectibles', 'waink-curiosity', tr('Curiosidades de WAiNK', 'WAiNK curiosities'), tr('Curiosidad WAiNK', 'WAiNK curiosity'), 'eye', { collect: 'wainK' }),
  C('peewee-billboard', 'collectibles', 'peewee-billboard', tr('Vallas publicitarias de Peewees', 'Peewees billboards'), tr('Valla de Peewees', 'Peewees billboard'), 'billboard', { rate: 0.5 }),
  C('no-flusher-tag', 'collectibles', 'noflusher-tag', tr('Marcas de los No Flushers', 'No Flusher tags'), tr('Marca No Flusher', 'No Flusher tag'), 'spray', { rate: 0.33 }),
  C('book-swap', 'collectibles', 'book-swap', tr('Intercambio de libros', 'Book swaps'), tr('Estante de intercambio', 'Book swap shelf'), 'book', { rate: 0.43 }),
  C('magazine', 'collectibles', 'magazine', tr('Revistas', 'Magazines'), tr('Revista', 'Magazine'), 'magazine', { collect: 'magazines' }),
  C('playlist', 'collectibles', 'playlist', tr('Listas de reproducción únicas', 'Unique playlists'), tr('Lista única', 'Unique playlist'), 'music', { rate: 0.57 }),
  C('mural', 'collectibles', 'mural', tr('Murales', 'Murals'), tr('Mural', 'Mural'), 'brush', { rate: 0.6 }),
  C('meteorite', 'collectibles', 'meteorite', tr('Meteoritos', 'Meteorites'), tr('Meteorito', 'Meteorite'), 'meteor', { rate: 0.24 }),
  C('cocaine-flamingo', 'collectibles', 'cocaine-flamingo', tr('Flamencos con cocaína', 'Cocaine flamingos'), tr('Flamenco con cocaína', 'Cocaine flamingo'), 'flamingo', { collect: 'flamingos' }),
  C('ahol-street-art', 'collectibles', 'ahol-street-art', tr('Arte urbano de Ahol', 'Ahol street art'), tr('Pinta de Ahol', 'Ahol piece'), 'tag-art', { rate: 0.3 }),
  C('gold-doubloon', 'collectibles', 'gold-doubloon', tr('Doblones de oro', 'Gold doubloons'), tr('Doblón de oro', 'Gold doubloon'), 'coin', { rate: 0.28 }),
  C('kenton-treasure', 'collectibles', 'kenton-treasure', tr('Tesoros de Kenton', "Kenton's treasures"), tr('Tesoro de Kenton', "Kenton's treasure"), 'chest', { done: 'kenton-sets' }),
  C('underwater', 'collectibles', 'underwater-discovery', tr('Descubrimientos submarinos', 'Underwater discoveries'), tr('Descubrimiento submarino', 'Underwater discovery'), 'anchor', { collect: 'underwater' }),
  C('luxury-watch', 'collectibles', 'luxury-watch', tr('Relojes de lujo', 'Luxury watches'), tr('Reloj de lujo', 'Luxury watch'), 'watch', { rate: 0.3 }),
  C('loot-box', 'collectibles', 'yellow-loot-box', tr('Cajas de botín amarillas', 'Yellow loot boxes'), tr('Caja de botín', 'Loot box'), 'box', { rate: 0.35 }),
  C('scoop-container', 'collectibles', 'scoop-container', tr('Contenedores de Scoop', 'Scoop containers'), tr('Contenedor de Scoop', 'Scoop container'), 'tub', { rate: 0.27 }),
  C('style-magazine', 'collectibles', 'style-magazine', tr('Revistas de estilo', 'Style magazines'), tr('Revista de estilo', 'Style magazine'), 'hanger', { done: 'styles' }),

  card('card-nine1nine', 'card-nine1nine', 'NINE1NINE'),
  card('card-jack-of-hearts', 'card-jack-of-hearts', 'Jack of Hearts'),
  card('card-delights', 'card-delights', 'Delights'),
  card('card-vc-flamingos', 'card-vice-city-flamingos', 'Vice City Flamingos'),
  card('card-vc-narcos', 'card-vice-city-narcos', 'Vice City Narcos'),
  card('card-vc-manatees', 'card-vice-city-manatees', 'Vice City Manatees'),
  card('card-vc-futbol', 'card-vice-city-club-de-futbol', tr('Vice City Club de Fútbol', 'Vice City Club de Fútbol')),
  card('card-lc-swingers', 'card-liberty-city-swingers', 'Liberty City Swingers'),
  card('card-lc-penetrators', 'card-liberty-city-penetrators', 'Liberty City Penetrators'),
  card('card-lc-wrath', 'card-liberty-city-wrath', 'Liberty City Wrath'),
  card('card-ls-corkers', 'card-los-santos-corkers', 'Los Santos Corkers'),
  card('card-ls-panic', 'card-los-santos-panic', 'Los Santos Panic'),
  card('card-ls-pounders', 'card-los-santos-pounders', 'Los Santos Pounders'),
  card('card-wrestling', 'card-backyard-wrestling', tr('Lucha libre clandestina', 'Backyard Wrestling')),
  card('card-top-hooker', 'card-americas-next-top-hooker', "America's Next Top Hooker"),
  card('card-ratface', 'card-legends-of-ratface', tr('Leyendas de Ratface', 'The Legends of Ratface')),
  card('card-right-wing', 'card-right-wing', tr('Right Wing: el héroe de América', "Right Wing: America's Hero")),
  card('card-ed-comics', 'card-ed-comics', tr('Universo ED Comics', 'ED Comics Universe')),

  C('standout-vehicle', 'vehicles', 'standout-vehicle', tr('Vehículos destacados', 'Standout vehicles'), tr('Vehículo destacado', 'Standout vehicle'), 'car', { done: 'vehicles' }),
  C('randy-wish-list', 'vehicles', 'vehicle-request-randy', tr('Lista de deseos de Randy', "Randy's Wish List"), tr('Encargo de Randy', "Randy's request"), 'list', { rate: 0.3 }),
  C('moses-vehicle', 'vehicles', 'vehicle-request-moses', tr('Vehículos para Moses', 'Vehicles for Moses'), tr('Vehículo para Moses', 'Vehicle for Moses'), 'list', { rate: 0.57 }),
  C('wyman-car', 'vehicles', 'wyman-car', tr('Encuentra coches para Wyman', 'Find cars for Wyman'), tr('Coche para Wyman', 'Car for Wyman'), 'search', { rate: 0.2 }),
  C('mod-shop', 'vehicles', 'vehicle-mod-shop', tr('Talleres de modificación', 'Vehicle mod shops'), tr('Taller', 'Mod shop'), 'wrench', { rate: 0.79 }),
  C('pay-n-spray', 'vehicles', 'pay-n-spray', tr("Pay 'n' Sprays", "Pay 'n' Sprays"), tr("Pay 'n' Spray", "Pay 'n' Spray"), 'roller', { rate: 0.74 }),
  C('gas-station', 'vehicles', 'gas-station', tr('Gasolineras', 'Gas stations'), tr('Gasolinera', 'Gas station'), 'fuel', { rate: 0.7 }),
  C('car-wash', 'vehicles', 'car-wash', tr('Lavaderos de coche', 'Car washes'), tr('Lavadero', 'Car wash'), 'drops', { rate: 0.5 }),
  C('ev-charger', 'vehicles', 'ev-charger', tr('Cargadores eléctricos', 'Electric chargers'), tr('Cargador eléctrico', 'Electric charger'), 'plug', { rate: 0.52 }),
  C('bus-stop', 'vehicles', 'bus-stop', tr('Paradas de autobús', 'Bus stops'), tr('Parada de autobús', 'Bus stop'), 'bus', { rate: 0.6 }),
  C('train-station', 'vehicles', 'train-station', tr('Estaciones de tren', 'Train stations'), tr('Estación de tren', 'Train station'), 'train', { rate: 0.55 }),
  C('ferry', 'vehicles', 'ferry-terminal', tr('Terminales de ferri', 'Ferry terminals'), tr('Terminal de ferri', 'Ferry terminal'), 'ship', { rate: 0.5 }),
  C('airport', 'vehicles', 'airport', tr('Aeropuertos y aeródromos', 'Airports & airfields'), tr('Aeródromo', 'Airfield'), 'plane', { rate: 0.6 }),
  C('helipad', 'vehicles', 'helipad', tr('Helipuertos', 'Helipads'), tr('Helipuerto', 'Helipad'), 'heli', { rate: 0.45 }),
  C('rental', 'vehicles', 'vehicle-rental', tr('Vehículos de alquiler', 'Vehicle rentals'), tr('Alquiler', 'Rental'), 'key', { rate: 0.67 }),

  C('unique-weapon', 'weapons', 'unique-weapon', tr('Armas únicas', 'Unique weapons'), tr('Arma única', 'Unique weapon'), 'gun', { done: 'weapons' }),
  C('ammu-everyday', 'weapons', 'ammu-nation-standard', tr('Para el día a día', 'Everyday'), AMMU, 'store', { rate: 0.75 }),
  C('ammu-premium', 'weapons', 'ammu-nation-high-end', tr('Prémium', 'Premium'), AMMU, 'diamond', { rate: 0.6 }),
  C('ammu-hunting', 'weapons', 'ammu-nation-hunting', tr('Caza', 'Hunting'), AMMU, 'crosshair', { rate: 0.5 }),
  C('pawn', 'weapons', 'ammu-nation-pawn', tr('Empeños', 'Pawn'), tr('Casa de empeño', 'Pawn shop'), 'tag', { rate: 0.6 }),

  C('casual', 'style', 'casual-street', tr('Informal y urbana', 'Casual & street'), tr('Tienda de ropa', 'Clothing store'), 'shirt', { rate: 0.65 }),
  C('sportswear', 'style', 'sportswear', tr('Ropa deportiva', 'Sportswear'), tr('Tienda deportiva', 'Sportswear store'), 'cap', { rate: 0.55 }),
  C('formal', 'style', 'formal', tr('Formal', 'Formal'), tr('Sastrería', 'Tailor'), 'tie', { rate: 0.5 }),
  C('souvenir', 'style', 'souvenir-swimwear', tr('Souvenirs y ropa de baño', 'Souvenir & swimwear'), tr('Tienda de playa', 'Beach shop'), 'sun', { rate: 0.58 }),
  C('thrift', 'style', 'thrift', tr('Segunda mano', 'Thrift'), tr('Tienda de segunda mano', 'Thrift shop'), 'tag', { rate: 0.6 }),
  C('footwear', 'style', 'footwear', tr('Calzado', 'Footwear'), tr('Zapatería', 'Shoe store'), 'shoe', { rate: 0.53 }),
  C('barber', 'style', 'haircut', tr('Peluquería y belleza', 'Hair & beauty'), tr('Peluquería', 'Barber'), 'scissors', { rate: 0.5 }),
  C('tattoo', 'style', 'tattoo', tr('Estudios de tatuajes', 'Tattoo parlors'), tr('Estudio de tatuajes', 'Tattoo parlor'), 'needle', { rate: 0.45 }),
  C('electronics', 'style', 'electronics', tr('Dispositivos electrónicos', 'Electronics'), tr('Electrónica', 'Electronics store'), 'phone', { rate: 0.5 }),

  C('convenience', 'food', 'convenience-store', tr('Minisúpers', 'Convenience stores'), tr('Minisúper', 'Convenience store'), 'basket', { rate: 0.7 }),
  C('fast-food', 'food', 'food-and-drink', tr('Comida rápida', 'Fast food'), tr('Local de comida rápida', 'Fast food place'), 'burger', { rate: 0.66 }),
  C('cafe', 'food', 'cafe-takeout', tr('Cafeterías y comida para llevar', 'Cafes & takeout'), tr('Cafetería', 'Cafe'), 'cup', { rate: 0.5 }),
  C('liquor', 'food', 'liquor-store', tr('Licorerías', 'Liquor stores'), tr('Licorería', 'Liquor store'), 'bottle', { rate: 0.57 }),
  C('bar', 'food', 'bar', tr('Bares', 'Bars'), tr('Bar', 'Bar'), 'beer', { rate: 0.45 }),
  C('street-food', 'food', 'street-food', tr('Comida callejera', 'Street food'), tr('Puesto de comida', 'Food stand'), 'taco', { rate: 0.4 }),

  C('city-town', 'places', 'city-town', tr('Ciudades y pueblos', 'Cities & towns'), tr('Ciudad', 'City'), 'city', { rate: 0.9 }),
  C('landmark', 'places', 'landmark', tr('Lugares emblemáticos', 'Landmarks'), tr('Lugar emblemático', 'Landmark'), 'monument', { rate: 0.55 }),
  C('marina', 'places', 'marina', tr('Marinas', 'Marinas'), tr('Marina', 'Marina'), 'boat', { rate: 0.5 }),
  C('police-station', 'places', 'police-station', tr('Comisarías', 'Police stations'), tr('Comisaría', 'Police station'), 'badge', { rate: 0.4 }),
  C('fire-station', 'places', 'fire-station', tr('Estaciones de bomberos', 'Fire stations'), tr('Estación de bomberos', 'Fire station'), 'flame', { rate: 0.5 }),
  C('hospital', 'places', 'hospital', tr('Hospitales', 'Hospitals'), tr('Hospital', 'Hospital'), 'cross', { rate: 0.5 }),
  C('cinema', 'places', 'cinema', tr('Cines', 'Cinemas'), tr('Cine', 'Cinema'), 'film', { rate: 1 }),
];
