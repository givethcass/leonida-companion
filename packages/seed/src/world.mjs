// The six region names are public (press coverage of the official map). Everything inside
// them (places, shops, missions, vehicles, brands) is invented for this concept.
// Map coordinates are on a 1000 x 1400 grid, north at the top.
export const REGIONS = [
  { id: 'mount-kalaga', name: 'Mount Kalaga', kind: 'Parque nacional', center: [360, 170], blurb: 'Bosque, lagos y caminos de terracería al norte del estado.' },
  { id: 'ambrosia', name: 'Ambrosia', kind: 'Pueblo industrial', center: [600, 330], blurb: 'Refinería de azúcar, talleres y bandas de moteros.' },
  { id: 'port-gellhorn', name: 'Port Gellhorn', kind: 'Costa olvidada', center: [170, 470], blurb: 'Antiguo puerto turístico venido a menos en el golfo.' },
  { id: 'grassrivers', name: 'Grassrivers', kind: 'Humedales', center: [560, 760], blurb: 'Pantanos, hidroplanos y caimanes en todas partes.' },
  { id: 'vice-city', name: 'Vice City', kind: 'Ciudad', center: [820, 1000], blurb: 'Playas, rascacielos y vida nocturna en la costa este.' },
  { id: 'leonida-keys', name: 'Leonida Keys', kind: 'Cayos', center: [560, 1310], blurb: 'Cadena de islas unidas por puentes largos.' },
];

// Invented places. type: shop | safehouse | landmark | service
export const PLACES = [
  ['mount-kalaga', 'Mirador del Halcón', 'landmark', [330, 120]],
  ['mount-kalaga', 'Cabaña Pino Seco', 'safehouse', [410, 210]],
  ['mount-kalaga', 'Armería Ruta 9', 'shop', [280, 230]],
  ['mount-kalaga', 'Lago Tres Cruces', 'landmark', [460, 140]],
  ['ambrosia', 'Refinería Dulce Norte', 'landmark', [620, 300]],
  ['ambrosia', 'Taller Cromo & Grasa', 'service', [570, 360]],
  ['ambrosia', 'Bar El Pistón', 'shop', [650, 380]],
  ['ambrosia', 'Motel Caña Brava', 'safehouse', [540, 290]],
  ['port-gellhorn', 'Muelle Viejo', 'landmark', [130, 460]],
  ['port-gellhorn', 'Gasolinera Sol Poniente', 'shop', [200, 520]],
  ['port-gellhorn', 'Casa rodante de la bahía', 'safehouse', [160, 410]],
  ['port-gellhorn', 'Hotel Flamenco Azul', 'landmark', [230, 450]],
  ['grassrivers', 'Embarcadero Garza', 'service', [520, 720]],
  ['grassrivers', 'Tienda de carnada Lodo Fino', 'shop', [600, 800]],
  ['grassrivers', 'Torre de observación', 'landmark', [480, 790]],
  ['grassrivers', 'Palafito del pantano', 'safehouse', [620, 700]],
  ['vice-city', 'Bulevar Coral', 'landmark', [860, 960]],
  ['vice-city', 'Taller Neón Custom', 'service', [780, 1040]],
  ['vice-city', 'Boutique Palma Rosa', 'shop', [840, 1080]],
  ['vice-city', 'Estudio de tatuaje Mantarraya', 'shop', [800, 940]],
  ['vice-city', 'Departamento en Ocean Strip', 'safehouse', [900, 1010]],
  ['vice-city', 'Club Marea Alta', 'landmark', [880, 1110]],
  ['vice-city', 'Garaje de la calle 8', 'safehouse', [760, 990]],
  ['leonida-keys', 'Puente de las Siete Millas', 'landmark', [500, 1290]],
  ['leonida-keys', 'Marina Cayo Hueso Chico', 'service', [620, 1340]],
  ['leonida-keys', 'Bar de playa La Concha', 'shop', [430, 1320]],
  ['leonida-keys', 'Casa de playa en Cayo Pelícano', 'safehouse', [680, 1300]],
];

// Story: 10 chapters of 5 missions. who: jason | lucia | duo
export const CHAPTERS = [
  { n: 1, title: 'Golpe de suerte', region: 'vice-city' },
  { n: 2, title: 'Cuentas pendientes', region: 'vice-city' },
  { n: 3, title: 'Sal y azúcar', region: 'ambrosia' },
  { n: 4, title: 'Aguas bajas', region: 'grassrivers' },
  { n: 5, title: 'Fuera de temporada', region: 'port-gellhorn' },
  { n: 6, title: 'Cumbre', region: 'mount-kalaga' },
  { n: 7, title: 'Puentes largos', region: 'leonida-keys' },
  { n: 8, title: 'Ciudad mágica', region: 'vice-city' },
  { n: 9, title: 'Todo o nada', region: 'grassrivers' },
  { n: 10, title: 'El último atardecer', region: 'vice-city' },
];

export const MISSION_WORDS = [
  'Entrega urgente', 'Ruta panorámica', 'Mal momento', 'Llamada perdida', 'Sin testigos',
  'Marea roja', 'Doble o nada', 'Precio justo', 'Visita sorpresa', 'Último aviso',
  'Cambio de planes', 'Mucho calor', 'Viejos amigos', 'Carga pesada', 'Media noche',
  'Pista falsa', 'Paso a desnivel', 'Señal débil', 'Tormenta tropical', 'Cara o cruz',
  'Agua salada', 'Línea directa', 'Hora pico', 'Plan B', 'Buena racha',
  'Silencio', 'Contra reloj', 'Fiesta privada', 'Atajo', 'Mano a mano',
  'Peaje', 'Lluvia de billetes', 'Sin frenos', 'Luna llena', 'Estática',
  'Brillo de neón', 'Arena movediza', 'Gran apuesta', 'Puerto seguro', 'Cuenta regresiva',
  'Alta mar', 'Tierra firme', 'Corte de luz', 'Paraíso', 'Todo incluido',
  'Último baile', 'Vuelo nocturno', 'Sin salida', 'Amanecer', 'Atardecer',
];

export const COLLECTIBLE_KINDS = [
  { id: 'postcards', name: 'Postales de Leonida', total: 50 },
  { id: 'murals', name: 'Murales', total: 30 },
  { id: 'gator-stickers', name: 'Calcomanías de caimán', total: 40 },
  { id: 'lost-tapes', name: 'Casetes perdidos', total: 20 },
];

// Invented parody makers and models.
export const VEHICLES = [
  ['Sorella', 'Brisa GT', 'Deportivo', 228], ['Sorella', 'Vela', 'Convertible', 205], ['Kaimán', 'Pantano 4x4', 'Todoterreno', 168],
  ['Kaimán', 'Marisma', 'Pickup', 172], ['Oceanic', 'Coral', 'Sedán', 190], ['Oceanic', 'Bahía', 'Familiar', 176],
  ['Rayo', 'Fénix', 'Muscle', 236], ['Rayo', 'Cometa', 'Muscle', 224], ['Palmar', 'Ola', 'Moto', 214],
  ['Palmar', 'Arena', 'Moto todoterreno', 160], ['Vesta', 'Luna', 'Superdeportivo', 298], ['Vesta', 'Eclipse', 'Superdeportivo', 312],
  ['Garza', 'Hidro 3', 'Hidroplano', 96], ['Garza', 'Cayo', 'Lancha', 118], ['Garza', 'Marlín', 'Lancha', 132],
  ['Flamenco', 'Rosa', 'Compacto', 158], ['Flamenco', 'Tropic', 'Compacto', 164], ['Atlas', 'Mula', 'Camión', 120],
  ['Atlas', 'Bisonte', 'SUV', 182], ['Atlas', 'Toro', 'SUV', 188], ['Rayo', 'Trueno', 'Clásico', 198],
  ['Sorella', 'Dolce', 'Clásico', 186], ['Halcón', 'Patrulla X', 'Helicóptero', 240], ['Halcón', 'Gaviota', 'Avioneta', 260],
];

export const PROPERTY_TYPES = [
  { id: 'car-wash', name: 'Autolavado Espuma Rosa', region: 'vice-city', price: 450000, weekly: 18000 },
  { id: 'bait-shop', name: 'Tienda de carnada Lodo Fino', region: 'grassrivers', price: 180000, weekly: 6500 },
  { id: 'motel', name: 'Motel Caña Brava', region: 'ambrosia', price: 320000, weekly: 12000 },
  { id: 'beach-bar', name: 'Bar de playa La Concha', region: 'leonida-keys', price: 610000, weekly: 24000 },
  { id: 'nightclub', name: 'Club Marea Alta', region: 'vice-city', price: 1450000, weekly: 52000 },
  { id: 'marina', name: 'Marina Cayo Hueso Chico', region: 'leonida-keys', price: 980000, weekly: 35000 },
];

// Invented sponsors for "Patrocinado" cards (no ad SDK, as in the Gears POC).
export const SPONSORS = [
  { id: 'tropi-cola', name: 'Tropi-Cola', line: 'Burbujas con sabor a atardecer.' },
  { id: 'gator-energy', name: 'Gator Energy', line: 'Muerde el día.' },
  { id: 'palmera-bank', name: 'Banco Palmera', line: 'Tu dinero, bajo la sombra.' },
];
