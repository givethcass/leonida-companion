# 0006. El contenido del juego es el real; el avance del jugador sigue siendo ilustrativo

Fecha: 2026-12-02 · Estado: aceptada · Reemplaza en parte a [0003](0003-datos-inventados.md)

Con el juego ya publicado (19 nov 2026), la app usa lo que existe de verdad: el prólogo y los 5 capítulos, las 91 misiones principales en orden con quién las juega, los 4 golpes grandes, el elenco oficial de Rockstar, las líneas de Strangers & Freaks y las que tienen trofeo propio, los 35 requisitos del 100% con sus totales, los 55 trofeos, los condados y lugares de Leonida, los autos con nombre confirmado y seis guías de inicio reescritas.

Criterio: un dato entra si lo dan Rockstar o dos guías que coinciden (GamesRadar, Red Bull, PowerPyx, Push Square). Cuando solo hay una fuente se anota en el código (por ejemplo, los tres títulos que GamesRadar oculta por spoiler vienen solo de GTABase y quién juega cada misión viene de sus etiquetas). Informe con fuentes: https://claude.ai/artifact/1yBoQnj9eqif9gRChPR5MD

Sigue siendo ilustrativo y la app lo dice: el avance de Neon_Gator (62 de 91 misiones, trofeos ganados, valores de Salud, Resistencia y Focus), el reparto de coleccionables por región (los totales son reales), la ubicación de los garajes, la posición de cada punto en el mapa (el dibujo es propio), la capa de Comunidad y la fecha de Online. No se inventan notas de parche y se quitan las medallas por misión, que no existen en GTA 6.

Las misiones que el jugador no ha alcanzado quedan detrás de un escudo anti-spoilers, activado por defecto, que también oculta las descripciones de trofeos de historia.

El inglés de cada texto del seed vive junto al español con `tr()` y llega a `@leonida/i18n` desde `@leonida/seed/en`. Una prueba revisa que todo texto de pantalla y del seed tenga inglés.
