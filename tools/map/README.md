# Map build

Leonida is the game's parody of Florida, and the game's map is an island. The app's map starts from real Florida, drawn from public-domain data, and reshapes it into an island laid out like the game's (where each area sits, used as a guide only), so every coastline on it is still real Florida and nothing is traced from the game's map or from fan maps.

Sources (both public domain):

- **US Census cartographic boundaries** (counties and states, via [us-atlas](https://github.com/topojson/us-atlas)): the Florida border and the county groups each region is made of.
- **Natural Earth 10m**: coastline and keys, lakes, rivers, highways, urban areas and parks.

The reshaping lives in `packages/seed/src/geo.mjs` (`BEND` and `layout()`), so the seed and the drawn map use the same function and always line up. Real Florida is cut in two at `arm.cut`:

1. **Peninsula**: every latitude is stretched between its own coasts and laid between the island's coasts (`W` and `E`) at a new height (`row`), which shortens the north and gives the south more room.
2. **Panhandle**: bent around the island's northwest along an ellipse, Gulf coast out. Its east end becomes the north coast (Mount Kalaga) and the rest the west coast (Port Gellhorn). It covers the peninsula's straight state lines, and whatever of the peninsula falls under it is dropped, so nothing shows twice.
3. **Lenses**: Vice City and the far Keys get more room.
4. **Warp**: a smooth noise warp gives the coast its own outline.
5. **Fit**: the result fills the app's 1000 x 1400 grid, with sea left on the east and south for the Vice City and Keys names.

Invented on top: the island at the end of the Keys and a few small ones off the coasts (`BEND.isles`), four small islands in Vice City's bay, the Mount Kalaga hills (Florida is flat) and the sea floor, which follows the distance to the new coast because the real one no longer fits.

```sh
cd tools/map
npm install
npm run fetch   # downloads the sources into data/
npm run build   # writes apps/mobile/src/ui/map/geo.ts and data/preview.svg
MEASURE=1 node build-map.mjs data/ /dev/null   # after changing BEND: prints the fit to paste into BEND.fit
```

Places in the seed are written as real coordinates with `at(lon, lat)`, which runs them through the same `layout()`.
