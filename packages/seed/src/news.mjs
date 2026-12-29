// News and guides. Facts come from the report (launch, editions, patch 1.003, The Game Awards); the six
// starter guides are rewritten from VGC and Red Bull, not copied. No invented patch notes. The community
// challenge and photo contest are the app's own, and the Online announcement is hypothetical.
// 2026-12-18 update, each fact in two sources that agree: Take-Two's launch release and Vice (sales);
// Tbreak and GamerTagMythras (patches 1.002.002, 1.003 and 1.003.001, no PC or Online date);
// Wikipedia and TechPowerUp (The Game Awards 2026).
// 2026-12-26 update: GamesBeat and The Next Web (Circana, November 2026 in the US); Dexerto and Beebom (trophy
// rates on PSNProfiles, PS5 only, since the Xbox figures they give disagree); GamerHeadlines and TheClick (no patch
// after 1.003.001 as of Dec 23-24); FinChannel and Vice (no snow or holiday update in GTA VI, the clips are mods).
// 2026-12-29 update: Dexerto and Insider Gaming (a hidden Reduce Vignetting setting, found by a dataminer, not
// announced by Rockstar).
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
  ['2026-11-20T09:00:00-06:00', 'launch', tr('Récord en el primer día', 'A record first day'),
    tr('Take-Two reporta $3,790 millones en ventas el día del lanzamiento.', 'Take-Two reports $3.79 billion in sales on launch day.'),
    [
      tr('Es la cifra de venta al público en todo el mundo hasta el cierre del 19 de noviembre, según la estimación de Take-Two.', "That's worldwide retail sales through the end of November 19, by Take-Two's own estimate."),
      tr('Antes del lanzamiento ya se habían vendido 32.5 millones de copias. Las cifras más recientes que circulan son estimaciones de terceros.', 'It had already sold 32.5 million copies before launch. The newer figures going around are third-party estimates.'),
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
  ['2026-11-23T15:00:00-06:00', 'patch', tr('Parche 1.002.002', 'Patch 1.002.002'),
    tr('Primer parche tras el lanzamiento, con siete arreglos.', 'The first patch since launch, with seven fixes.'),
    [tr('Corrige cierres del juego, clima que se quedaba fijo, guardado automático, llamadas que no entraban, un nivel de búsqueda imposible de perder, la barra del gimnasio y parejas que no entregaban la bolsa del perista.',
      "It fixes crashes, weather getting stuck, autosave, phone calls that didn't come through, a Wanted level you couldn't lose, the gym deadlift bar and partners not handing over the fence bag.")]],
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
  ['2026-11-29T10:00:00-06:00', 'event', tr('Nueve nominaciones en The Game Awards', 'Nine nominations at The Game Awards'),
    tr('La ceremonia es el 10 de diciembre.', 'The ceremony is on December 10.'), []],
  ['2026-11-30T09:00:00-06:00', 'patch', tr('Parche 1.003', 'Patch 1.003'),
    tr('Ya se descarga en PS5 y Xbox Series X|S.', 'Downloading now on PS5 and Xbox Series X|S.'),
    [
      tr('Trae más de 100 arreglos: misiones que no avanzaban en todos los capítulos, cierres, pantallas negras, clima y GPS.', 'It brings more than 100 fixes: missions that would not progress in every chapter, crashes, black screens, weather and GPS.'),
      tr('Las notas completas están en el sitio de soporte de Rockstar.', 'Full notes are on the Rockstar support site.'),
    ]],
  ['2026-12-07T10:00:00-06:00', 'event', tr('Concurso de fotos: Hora dorada', 'Photo contest: Golden hour'),
    tr('Comparte tu mejor atardecer o amanecer en Leonida antes de Navidad.', 'Share your best sunset or sunrise in Leonida before Christmas.'),
    [tr('Es un concurso de Leonida Companion, no del juego. Participa desde Comunidad.', "It's a Leonida Companion contest, not an in-game one. Enter from Social.")]],
  ['2026-12-08T10:00:00-06:00', 'patch', tr('Parche 1.003.001', 'Patch 1.003.001'),
    tr('Arregla Fully Catered, Power Play y The Cartel Heist.', 'It fixes Fully Catered, Power Play and The Cartel Heist.'),
    [
      tr('Además corrige guardados automáticos, niveles de búsqueda, modelos de personaje que desaparecían y textos del juego.', 'It also fixes autosaves, Wanted levels, character models that went missing and in-game text.'),
      tr('Pesa unos 600 MB en PS5. Las notas completas están en el sitio de soporte de Rockstar.', 'It is about 600 MB on PS5. Full notes are on the Rockstar support site.'),
    ]],
  ['2026-12-09T09:00:00-06:00', 'launch', tr('PC y Online, todavía sin fecha', 'PC and Online, still no date'),
    tr('Rockstar no ha anunciado fecha para la versión de PC ni para un modo Online.', "Rockstar hasn't announced a date for the PC version or an Online mode."),
    [tr('Por ahora el juego está solo en PS5 y Xbox Series X|S. Ojo con descargas de PC que circulan: algunas traen malware.', 'For now the game is on PS5 and Xbox Series X|S only. Beware of PC downloads going around: some carry malware.')]],
  ['2026-12-10T22:00:00-06:00', 'event', tr('Juego del Año en The Game Awards', 'Game of the Year at The Game Awards'),
    tr('Ganó ocho premios, entre ellos Juego del Año.', 'It won eight awards, Game of the Year among them.'),
    [
      tr('También Mejor dirección, Mejor narrativa, Mejor música, Mejor diseño de audio, Mejor acción y aventura, el voto del público y Mejor actuación para Manni L. Perez, la voz de Lucia.',
        'Also Best Game Direction, Best Narrative, Best Score and Music, Best Audio Design, Best Action/Adventure, Players’ Voice and Best Performance for Manni L. Perez as Lucia.'),
      tr('La única categoría que no ganó fue Mejor dirección de arte.', 'The only category it lost was Best Art Direction.'),
    ]],
  ['2026-12-17T11:00:00-06:00', 'launch', tr('El mejor noviembre en EE. UU.', 'The best November in the US'),
    tr('Según Circana, es el lanzamiento con más ventas en dólares en la historia de Estados Unidos.', 'Circana says it is the biggest launch in US history by dollar sales.'),
    [
      tr('El gasto en videojuegos en Estados Unidos llegó a $7,135 millones en noviembre, 31% más que hace un año y récord para ese mes.', 'US video game spending reached $7.135 billion in November, up 31% on last year and a record for the month.'),
      tr('Fue el juego más vendido del mes y del año, y ya es el más vendido de la historia en PS5 y en Xbox Series. Circana solo mide ventas en Estados Unidos.', "It was the best-selling game of the month and of the year, and it's already the best seller ever on PS5 and Xbox Series. Circana only tracks US sales."),
    ]],
  ['2026-12-21T12:00:00-06:00', 'event', tr('Solo 1 de cada 9 terminó la historia', 'Only 1 in 9 has finished the story'),
    tr('Un mes después, cerca del 11% de los jugadores de PS5 tiene el trofeo de la última misión.', 'A month in, about 11% of PS5 players have the trophy for the final mission.'),
    [
      tr('El capítulo 3 es donde más gente se queda: lo termina el 28%. El capítulo 4, el 13%, y el platino, el 0.1%.', 'Chapter 3 is where most people stall: 28% finish it. Chapter 4, 13%, and the platinum, 0.1%.'),
      tr('Son datos de PSNProfiles, que solo cuenta a quienes registran sus trofeos. ¿Cómo vas tú? Revísalo en Historia.', 'The figures come from PSNProfiles, which only counts players who track their trophies. How are you doing? Check Story.'),
    ]],
  ['2026-12-23T10:00:00-06:00', 'known-issue', tr('Ni parche 1.004 ni nieve', 'No patch 1.004, no snow'),
    tr('El último parche sigue siendo 1.003.001, del 8 de diciembre. Las notas de un "1.004" que circulan son falsas.', 'The latest patch is still 1.003.001, from December 8. The "1.004" notes going around are fake.'),
    [
      tr('Rockstar tampoco ha anunciado nieve ni un evento navideño en Leonida. Los videos con nieve salen de mods que activan archivos sin terminar.', "Rockstar hasn't announced snow or a holiday event in Leonida either. The snowy clips come from mods that switch on unfinished files."),
      tr('La nieve navideña de Rockstar es para GTA Online (GTA V), del 17 de diciembre al 6 de enero.', "Rockstar's holiday snow is for GTA Online (GTA V), from December 17 to January 6."),
    ]],
  ['2026-12-26T10:00:00-06:00', 'event', tr('Concurso de fotos: Último atardecer', 'Photo contest: Last sunset'),
    tr('Despide el año con tu mejor atardecer en Leonida. Cierra el 31 de diciembre.', 'See the year out with your best Leonida sunset. Closes December 31.'),
    [
      tr('SunsetSally ganó Hora dorada con un atardecer en Key Lento, entre más de 18,000 fotos.', 'SunsetSally won Golden hour with a Key Lento sunset, out of more than 18,000 photos.'),
      tr('Es un concurso de Leonida Companion, no del juego. Participa desde Comunidad.', "It's a Leonida Companion contest, not an in-game one. Enter from Social."),
    ]],
  ['2026-12-27T11:00:00-06:00', 'known-issue', tr('Viene un ajuste para la viñeta', 'A vignette setting is on the way'),
    tr('En los archivos del juego apareció la opción "Reducir viñeta", que suaviza los bordes oscuros de la pantalla. Todavía no se puede activar.', 'A "Reduce Vignetting" option has turned up in the game files. It softens the dark edges of the screen, but you can\'t turn it on yet.'),
    [
      tr('La encontró un dataminer y Rockstar no la ha anunciado. Según esa persona, Rockstar puede activarla desde sus servidores, sin parche.', "A dataminer found it and Rockstar hasn't announced it. The dataminer says Rockstar can switch it on from its servers, with no patch."),
      tr('No se sabe cuándo llegará ni si quitará el efecto del todo. Rockstar ya había dicho que la viñeta es una decisión artística.', "There's no word on when it arrives or whether it removes the effect completely. Rockstar has said the vignette is an artistic choice."),
    ]],
  ['2027-04-07T10:00:00-06:00', 'online', tr('Online llega el 14 de abril', 'Online arrives April 14'),
    tr('Anuncio hipotético para la demo: crews, negocios compartidos y eventos semanales.', 'A hypothetical announcement for the demo: crews, shared businesses and weekly events.'),
    [tr('Rockstar no ha anunciado un modo Online. Esta fecha solo existe en la demo.', "Rockstar hasn't announced an Online mode. This date only exists in the demo.")]],
];
