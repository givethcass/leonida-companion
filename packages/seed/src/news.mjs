// News and guides. Facts come from the report (launch, editions, patch 1.003, The Game Awards); the six
// starter guides are rewritten from VGC and Red Bull, not copied. No invented patch notes. The community
// challenge is the app's own, and the Online announcement is hypothetical.
import { tr } from './text.mjs';

// [publishedAt, kind, title, summary, body paragraphs]
export const NEWS = [
  ['2026-11-19T08:00:00-06:00', 'launch', tr('Leonida abre sus puertas', 'Leonida opens its doors'),
    tr('Ya está disponible en PS5 y Xbox Series X|S. La versión de PC todavía no tiene fecha.', 'Out now on PS5 and Xbox Series X|S. The PC version has no date yet.'),
    [
      tr('Hay dos ediciones: Estándar ($79.99) y Ultimate ($99.99). La Ultimate suma el Grotti Cheetah ’95, armas, ropa, tatuajes y negocios propios.',
        'There are two editions: Standard ($79.99) and Ultimate ($99.99). Ultimate adds the Grotti Cheetah ’95, weapons, outfits, tattoos and businesses of your own.'),
      tr('La descarga ocupa hasta 212 GB. Clasificación ESRB M y PEGI 18.', 'The download takes up to 212 GB. Rated ESRB M and PEGI 18.'),
    ]],
  ['2026-11-19T12:00:00-06:00', 'guide', tr('Guarda tu efectivo', 'Keep your cash safe'),
    tr('No hay cuenta de banco hasta la misión Buck Me. Mientras, esconde el dinero en casa.', "There's no bank account until the Buck Me mission. Until then, hide your money at home."),
    [
      tr('Buck Me llega tras una o dos horas de juego. Antes de eso, todo lo que ganas lo traes encima.', 'Buck Me arrives one or two hours in. Before that, everything you earn is on you.'),
      tr('Si mueres o te arrestan, pierdes el efectivo que cargas. Escóndelo bajo las tablas del cuarto de Jason.', "If you die or get arrested, you lose the cash you carry. Hide it under the floorboards in Jason's room."),
    ]],
  ['2026-11-20T10:00:00-06:00', 'guide', tr('Usa el modo Focus', 'Use Focus mode'),
    tr('Ralentiza el tiempo y marca enemigos, objetos y dinero.', 'It slows time down and marks enemies, items and money.'),
    [
      tr('También revela los códigos de las cajas fuertes y las puertas con alarma.', 'It also reveals safe codes and alarmed doors.'),
      tr('Dale de comer a Dolores, la serpiente de Jason, para un empujón temporal de Focus.', "Feed Dolores, Jason's snake, for a temporary Focus boost."),
      tr('Las actividades tranquilas suben tu Focus y esa mejora es permanente.', 'Calm activities raise your Focus, and that gain is permanent.'),
    ]],
  ['2026-11-21T11:00:00-06:00', 'guide', tr('El día dura más', 'Days last longer'),
    tr('El ciclo de día y noche es mucho más largo que en otros GTA.', 'The day and night cycle is much longer than in other GTA games.'),
    [
      tr('De noche cierran las tiendas y la policía responde distinto.', 'At night shops close and the police respond differently.'),
      tr('Si quieres saltarte la noche, duerme en casa de Jason.', "To skip the night, sleep at Jason's house."),
    ]],
  ['2026-11-23T09:00:00-06:00', 'guide', tr('Viaje rápido sin mapa', 'Fast travel without the map'),
    tr('Hay tres formas de moverte rápido. La más barata es cambiar de personaje.', 'There are three ways to get around fast. The cheapest is switching characters.'),
    [
      tr('Taxi RydeMe: por $100 extra llegas al instante.', 'RydeMe taxi: $100 extra gets you there instantly.'),
      tr('Transporte público, con horarios.', 'Public transport, on a schedule.'),
      tr('Cambiar de personaje: desde Coffee Break es lo más rápido y barato.', "Switching characters: from Coffee Break on it's the fastest and cheapest."),
    ]],
  ['2026-11-25T12:00:00-06:00', 'guide', tr('Robos con plan', 'Robberies with a plan'),
    tr('Revisa la seguridad y el botín antes de entrar. Lo mediano y lo alto, mejor en pareja.', 'Check security and the loot before you go in. Medium and high jobs are better as a pair.'),
    [
      tr('Deja los bancos y las casas de préstamo para el capítulo 3.', 'Leave banks and loan stores for chapter 3.'),
      tr('El botín se vende con peristas y cada uno paga distinto: Yasmani en Little Cuba, Tyrone, Moses y Dunk.', 'Loot is sold to fences, and each pays differently: Yasmani in Little Cuba, Tyrone, Moses and Dunk.'),
    ]],
  ['2026-11-26T10:00:00-06:00', 'guide', tr('Autos robados sin dolor', 'Stolen cars, no pain'),
    tr('Los autos tienen alarma y rastreador; la app WAiNK te los muestra.', 'Cars have alarms and trackers; the WAiNK app shows them to you.'),
    [
      tr('Registra los robados en Pay ’n’ Spray y pídelos después con la app Scooter Bros.', 'Register stolen cars at Pay ’n’ Spray and order them later with the Scooter Bros app.'),
      tr('Desde la misión Just a Scratch puedes llamar al mecánico para que repare tu auto donde estés.', 'From the Just a Scratch mission on, you can call the mechanic to fix your car wherever you are.'),
    ]],
  ['2026-11-27T09:00:00-06:00', 'guide', tr('Baja el calor policial', 'Lose the heat'),
    tr('La policía te reconoce por tu cara, tu ropa, tu arma, tu auto, las cámaras y tu pareja.', 'The police know you by your face, outfit, weapon, car, the cameras and your partner.'),
    [
      tr('Ponte gorra o pañuelo, cambia de ropa o de auto y guarda el arma.', 'Put on a cap or bandana, change outfits or cars, and holster your weapon.'),
      tr('Borra las grabaciones de las cámaras o sepárense un rato.', 'Wipe the camera footage, or split up for a while.'),
    ]],
  ['2026-11-28T11:00:00-06:00', 'event', tr('Reto de la comunidad: flamencos', 'Community challenge: flamingos'),
    tr('Esta semana, la comunidad de la app busca 50,000 flamencos de cocaína. Tu avance cuenta solo.', 'This week the app community is hunting 50,000 cocaine flamingos. Your progress counts automatically.'),
    [tr('Es un reto de Leonida Companion, no del juego. Ve tu avance en Comunidad.', "It's a Leonida Companion challenge, not an in-game one. Track it in Social.")]],
  ['2026-11-29T10:00:00-06:00', 'event', tr('Ocho nominaciones en The Game Awards', 'Eight nominations at The Game Awards'),
    tr('La ceremonia es el 10 de diciembre.', 'The ceremony is on December 10.'), []],
  ['2026-11-30T09:00:00-06:00', 'patch', tr('Parche 1.003', 'Patch 1.003'),
    tr('Ya se descarga en PS5 y Xbox Series X|S.', 'Downloading now on PS5 and Xbox Series X|S.'),
    [tr('Las notas completas están en el sitio de soporte de Rockstar.', 'Full notes are on the Rockstar support site.')]],
  ['2027-04-07T10:00:00-06:00', 'online', tr('Online llega el 14 de abril', 'Online arrives April 14'),
    tr('Anuncio hipotético para la demo: crews, negocios compartidos y eventos semanales.', 'A hypothetical announcement for the demo: crews, shared businesses and weekly events.'),
    [tr('Rockstar no ha anunciado un modo Online. Esta fecha solo existe en la demo.', "Rockstar hasn't announced an Online mode. This date only exists in the demo.")]],
];
