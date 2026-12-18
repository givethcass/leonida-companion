# 0011. Mapa con todos los lugares del juego

Fecha: 2026-12-09 · Estado: aceptada; las ubicaciones aproximadas las reemplaza [0013](0013-mapa-del-juego-y-ubicaciones-reales.md)

## Contexto

Giveth pidió tomar como base las funciones de gta6map.io, un mapa de fans de GTA 6: unos 4,700 puntos en 11 grupos y 96 categorías, filtros por grupo y categoría, "solo esta categoría", contador de encontrados y favoritos. Pidió también usar su información y sus gráficos como referencia para hacer algo mejor.

Ese sitio usa imágenes de terceros: los pines con forma de gota son íconos del juego de Rockstar, los íconos redondos vienen de colecciones abiertas y el fondo son mosaicos de gtadb.org (CC BY 4.0) hechos con capturas del juego. Sus coordenadas son del mapa del juego, que no coincide con nuestra isla.

## Decisión

- Tomamos los datos del juego: los grupos, las categorías, sus nombres y cuántos hay de cada una. Los textos son nuestros.
- No copiamos ningún archivo gráfico. Los 79 íconos del mapa están dibujados para Leonida Companion (`apps/mobile/src/ui/map/poi.ts`, líneas en una cuadrícula de 24, con el estilo de los demás íconos de la app). El fondo sigue siendo nuestra isla hecha con datos de dominio público (ADR 0009).
- Los puntos los reparte el seed: cada categoría se divide entre las regiones según cuánto terreno adecuado tienen, y cada punto cae en una celda del tipo correcto (ciudad, carretera, costa o mar) de su región (`tools/map/build-spots.mjs`, `packages/seed/src/pois.mjs`). Son ubicaciones aproximadas y la app lo dice.
- Lo encontrado sale de la partida del jugador de demo (el 68 % de Neon_Gator), no de marcar a mano desde cero. El jugador puede marcar o desmarcar y guardar favoritos; eso se guarda en el dispositivo con la misma clave en la app y en la web.
- Lo que agregamos sobre el sitio de referencia: modo "Me falta", escudo anti-spoilers (quita del mapa las misiones que todavía no juegas), búsqueda de regiones, barrios, categorías y lugares, burbujas que agrupan por color de grupo al alejar, nivel de calle con manzanas al acercar, ficha de cada lugar para marcarlo, guardarlo o compartirlo (en la web, con enlace directo), conteos por región, panel deslizable en el teléfono, panel lateral en la tablet y barra lateral en la web.
- Contrato v0.4.0: `/map/poi/groups`, `/map/poi` (con `region` y `cat`) y `/map/areas`.

## Consecuencias

- Si cambia la geometría del mapa hay que correr `build-spots.mjs` para que los puntos sigan cayendo en tierra (`npm run build` en `tools/map` ya lo hace).
- Las páginas de región siguen mostrando sus coleccionables con el reparto anterior del seed; el mapa cuenta por su cuenta. Unificarlos queda pendiente.
- No hay ningún archivo de gta6map.io ni de gtadb.org en el repositorio.
