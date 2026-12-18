# 0007. Mapa sobre la Florida real y arte pintado por código

Fecha: 2026-12-02 · Estado: aceptada

## Contexto

Giveth vio el mapa demasiado sencillo (una costa inventada) y pidió referencias de alta precisión, además de mejores imágenes en Comunidad y el resto de la app. El proyecto no usa arte, mapas ni capturas de Rockstar.

## Decisión

- **Mapa**: Leonida parodia a Florida, así que el mapa es la Florida real hecha con datos de dominio público (límites del Censo de EE. UU. y Natural Earth 10m): costa y cayos, lagos, ríos, autopistas, ciudades, parques y profundidad del mar. Cada región cubre la zona real que parodia, armada con condados reales. No se calca el mapa oficial ni mapas de fans. El script vive en `tools/map` y genera `ui/map/geo.ts` y `seed/src/geo.mjs`; los lugares del seed se escriben como coordenadas reales y se proyectan.
- **Arte**: las escenas de región, la portada, Online y las seis fotos de Comunidad son pinturas hechas por código (`tools/art`, canvas con nubes de ruido, reflejos, bloom y grano) exportadas a JPG. Los dibujos vectoriales quedan como respaldo.

## Consecuencias

- El mapa se ve preciso y se puede regenerar; las ubicaciones siguen siendo una estimación de la app y así se dice en pantalla.
- Las imágenes suman unos 1.9 MB a la demo.
- Imágenes con IA serían otra opción si se quieren fotos realistas; quedan fuera por ahora.
