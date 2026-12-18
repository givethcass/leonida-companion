# 0009. Mapa como isla, con el acomodo del juego

Fecha: 2026-12-02 · Estado: reemplazada por [0013](0013-mapa-del-juego-y-ubicaciones-reales.md) · Reemplazaba [0008](0008-mapa-a-medio-camino.md)

## Contexto

El mapa de 0008 todavía se leía como Florida. Giveth compartió un mapa de referencia de Leonida (una isla con los condados acomodados de cierta forma) y pidió basarse en él.

## Decisión

- La referencia se usa solo como guía de acomodo: dónde queda cada zona y la silueta general de isla. No se calca su contorno ni ningún dibujo; cada costa del mapa sigue siendo Florida real de dominio público.
- La Florida real se corta en dos (`layout()` en `packages/seed/src/geo.mjs`). La península se reacomoda fila por fila entre las costas de la isla. El Panhandle se dobla alrededor del noroeste como una banda con la costa del golfo hacia afuera: su extremo este queda como costa norte (Mount Kalaga) y el resto como costa oeste (Port Gellhorn). La banda tapa las fronteras rectas con Georgia y Alabama, y lo que la península tenga debajo se descarta.
- Sin tierra vecina: Leonida es una isla. El fondo marino ya no viene de Natural Earth porque no encaja con la costa nueva; se calcula por distancia a la costa.
- Inventado: una isla grande al final de los Cayos, unas islas chicas frente a las costas norte y oeste, las islas de la bahía de Vice City, la sierra de Mount Kalaga y el fondo marino.
- Los condados del extremo este del Panhandle pasan a Mount Kalaga, y los lugares de Port Gellhorn se reparten por la costa oeste.

## Consecuencias

- El mapa se parece en acomodo al de la referencia, pero su costa es real y reconocible solo en detalle (bahías, islas barrera).
- La misma función ubica regiones y lugares y dibuja el mapa, así que siempre coinciden.
- Cambiar la forma es editar `BEND`, medir con `MEASURE=1` y regenerar con `npm run build` en `tools/map`.
