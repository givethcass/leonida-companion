# Map build

Leonida is the game's parody of Florida, so the app's map is real Florida drawn from public-domain data:

- **US Census cartographic boundaries** (counties and states, via [us-atlas](https://github.com/topojson/us-atlas)): the Florida border and the county groups each region is made of.
- **Natural Earth 10m** (public domain): coastline and keys, lakes, rivers, highways, urban areas, parks and the sea floor (200 m, 1,000 m and 3,000 m).

Nothing is traced from Rockstar's map or from fan maps. Each of the six regions covers the real area it parodies (Vice City over the Miami to Palm Beach coast, the Keys, the Everglades for Grassrivers, the sugar country by the lake for Ambrosia, north-central Florida for Mount Kalaga, the Panhandle's Forgotten Coast for Port Gellhorn). Mount Kalaga's relief is invented, since Florida is flat.

```sh
cd tools/map
npm install
npm run fetch   # downloads the sources into data/
npm run build   # writes ui/map/geo.ts, seed/src/geo.mjs and data/preview.svg
```

The projection is Mercator fitted to the app's 1000 x 1400 grid. `packages/seed/src/geo.mjs` exposes `project([lon, lat])`, so places in the seed are written as real coordinates.
