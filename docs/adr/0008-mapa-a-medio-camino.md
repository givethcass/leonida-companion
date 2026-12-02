# 0008. Mapa a medio camino entre Florida y Leonida

Fecha: 2026-12-02 · Estado: reemplazada por [0009](0009-mapa-isla-con-acomodo-del-juego.md) · Ajusta [0007](0007-mapa-real-y-arte-pintado-por-codigo.md)

## Contexto

Con el mapa de 0007 la app mostraba la Florida real tal cual. Giveth pidió que no fuera idéntico a Florida y que buscara un punto medio entre lo real y el mapa ficticio del juego, sin copiar el mapa del juego.

## Decisión

- El mapa sigue saliendo de datos de dominio público, pero pasa por una deformación propia (`bend()` en `packages/seed/src/geo.mjs`): el Panhandle se pliega hacia la península, el centro del estado se acorta, Vice City y los Cayos se agrandan con lentes, y un ruido suave cambia el contorno de la costa.
- Se agregan elementos inventados: islas en la bahía de Vice City y la sierra de Mount Kalaga.
- La misma función ubica regiones y lugares del seed y dibuja el mapa, así que siempre coinciden.
- No se calca el mapa del juego ni mapas de fans; la deformación se ajustó a ojo con el diseño general (regiones más compactas, Vice City dominante al sureste).

## Consecuencias

- El mapa conserva el detalle de una costa real pero ya no es Florida; el texto de la pantalla lo explica en español e inglés.
- Cambiar la forma es editar `BEND`, medir con `MEASURE=1` y regenerar con `npm run build` en `tools/map`.
