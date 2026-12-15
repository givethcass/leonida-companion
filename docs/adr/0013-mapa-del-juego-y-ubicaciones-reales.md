# 0013. El mapa del juego y sus ubicaciones reales

Fecha: 2026-12-15 · Estado: aceptada · Reemplaza [0009](0009-mapa-isla-con-acomodo-del-juego.md) y las ubicaciones aproximadas de [0011](0011-mapa-con-todos-los-lugares.md)

## Contexto

Giveth pidió recrear el mapa de gta6map.io "tal cual" en la sección de mapa, para que cada jugador pueda llevar la cuenta exacta de lo que hay en el juego. Hasta ahora el mapa era la Florida real rehecha como isla (ADR 0009) y los puntos caían en lugares aproximados de su región (ADR 0011).

Al revisar el sitio:

- El fondo no es de gta6map.io: son los mosaicos "day" de gtadb.org, una reconstrucción del mapa del juego hecha por la comunidad, con licencia CC BY 4.0 (crédito "gtadb.org and all contributors"). Su repositorio público trae también 6,500 lugares con coordenadas del juego.
- Los términos de gta6map.io (actualizados el 2026-12-15) prohíben copiar sus marcadores sin permiso escrito. Giveth eligió usar el fondo de gtadb.org y pedirles permiso por correo. gta6map.io respondió que sí el mismo día: posiciones, nombres del juego y categorías de sus marcadores, con crédito y enlace. Sin sus descripciones, traducciones, capturas, imágenes ni íconos.
- Los pines con forma de gota del sitio son íconos de Rockstar y no se usan.

## Decisión

- El fondo del mapa es el de gtadb.org, en mosaicos de 512 px (zoom 0 a 5) que arma `tools/map/build-gtadb.mjs` a partir de una copia fija de su repositorio (`fetch-gtadb.sh`). Los cambios hechos a sus imágenes: unidas de 2 en 2 y recomprimidas, con el mar abierto alrededor. Los mosaicos de puro mar abierto no se generan (la lista va en `apps/mobile/src/ui/map/sea.ts`) y el mapa pinta ahí su color de mar. Los mosaicos no se guardan en git; se generan y se publican con la app.
- La cuadrícula del mapa pasa a 1 unidad = 16 unidades del juego, desde la esquina superior izquierda del mapa de gtadb (1072 × 1392). gtadb y gta6map.io usan las mismas coordenadas del juego, así que todo coincide sin ajustes.
- Las regiones no existen en el mapa del juego: cada una es la tierra más cercana a los lugares de gtadb de sus pueblos y condados, suavizada y trazada. Las etiquetas van donde la región es más ancha.
- Los 5,712 marcadores de gta6map.io (111 categorías en 11 grupos) se copiaron a mano desde el script de su sitio a `tools/map/sources/gta6map-2026-12-15.json` (el sitio no se puede consultar desde CI) y el builder los pone en la cuadrícula con su región (`packages/seed/src/gta6map.mjs`). Cada punto conserva el nombre del juego tal cual en los dos idiomas; los nombres de las categorías y los íconos siguen siendo nuestros. Se agregaron categorías que no teníamos (easter eggs, laboratorios, guaridas, animales, doblones, contenedores de Scoop y un grupo "Lugares" que empieza oculto) con 13 íconos nuevos.
- El id de cada punto exacto es su id en gta6map.io, así que las marcas de encontrado y favorito sobreviven a cambios de datos. Cada ficha tiene "Ver en gta6map.io", que abre su página (`#loc=<id>`, en español con `/es`).
- Solo las misiones de la historia siguen en un punto aproximado de su región (sus marcadores no están en los datos).
- Créditos en todos los mapas: "Mapa: gtadb.org (CC BY 4.0)" y "Ubicaciones: gta6map.io", con enlace, y en el pie de la web.
- Contrato v0.5.0: `exact` en `Poi`, rangos de la nueva cuadrícula y `/map/source` con el nombre, la página y el enlace de cada punto.
- Se retira el armado de la isla de Florida (`build-map.mjs`, `build-spots.mjs`, `packages/seed/src/geo.mjs`); queda en el historial de git.

## Consecuencias

- Para actualizar los puntos: copiar de nuevo los marcadores del sitio a `tools/map/sources/gta6map-AAAA-MM-DD.json` y correr `npm run data` en `tools/map`.
- La app publicada (GitHub Pages) sirve sus propios mosaicos; la app nativa los pide a esa misma dirección. La demo del artifact lleva solo hasta zoom 4 (`LEONIDA_TILE_MAX=4`) por el límite de archivos.
- Las páginas de región siguen con el reparto de coleccionables del seed; el mapa cuenta por su cuenta.
