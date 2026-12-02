# Map build

Leonida is the game's parody of Florida. The app's map sits halfway between the two: it starts from real Florida, drawn from public-domain data, and bends it toward the game's layout, so it is neither the real state nor a copy of the game's map.

Sources (both public domain):

- **US Census cartographic boundaries** (counties and states, via [us-atlas](https://github.com/topojson/us-atlas)): the Florida border and the county groups each region is made of.
- **Natural Earth 10m**: coastline and keys, lakes, rivers, highways, urban areas, parks and the sea floor (200 m, 1,000 m and 3,000 m).

The bend lives in `packages/seed/src/geo.mjs` (`BEND` and `bend()`), so the seed and the drawn map use the same function and always line up:

1. **Fold**: the Panhandle is squeezed in toward the peninsula and tilted down.
2. **Middle**: central Leonida is shortened.
3. **Lenses**: Vice City and the Keys get more room.
4. **Warp**: a smooth noise warp gives the coast its own outline.
5. **Fit**: the result fills the app's 1000 x 1400 grid, with sea left on the east and south for the Vice City and Keys names.

Invented on top: four small islands in Vice City's bay and the Mount Kalaga hills (Florida is flat). Nothing is traced from Rockstar's map or from fan maps.

```sh
cd tools/map
npm install
npm run fetch   # downloads the sources into data/
npm run build   # writes apps/mobile/src/ui/map/geo.ts and data/preview.svg
MEASURE=1 node build-map.mjs data/ /dev/null   # after changing BEND: prints the fit to paste into BEND.fit
```

Places in the seed are written as real coordinates with `at(lon, lat)`, which runs them through the same bend.
