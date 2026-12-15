# Map build

Leonida's map is the game's own map: [gtadb.org](https://gtadb.org)'s community reconstruction of the GTA VI map, and the places on it come from the fan map [gta6map.io](https://gta6map.io).

Sources and what they allow:

- **gtadb.org** ([repository](https://github.com/rolux/gtadb.org)): the "day" map tiles and 6,500 landmarks with their game coordinates. CC BY 4.0, credit "gtadb.org and all contributors". The project asks for git, not requests to the live site, so `fetch-gtadb.sh` makes a sparse clone at a fixed commit into `data/gtadb` (not committed). Changes made here: tiles merged 2 x 2 into 512-pixel tiles and re-encoded, with the open sea around them.
- **gta6map.io**: the position, in-game name and category of 5,712 markers, used with the site's written permission (granted to the project by email on 2026-12-15). Not used: their descriptions, translations, screenshots, pictures or icons. The app credits them on every map ("Locations: gta6map.io") and links each place to its page there. The markers come bundled in the site's own script, so they are copied by hand into `sources/gta6map-YYYY-MM-DD.json` (newest wins); the site cannot be fetched from CI.

Both use the game's coordinates (x east, y north, about a meter a unit), so they line up with no fitting.

```sh
cd tools/map
npm install
npm run fetch   # gtadb's landmarks and tiles into data/
npm run build   # everything below (about 2 minutes, most of it tiles)
npm run data    # everything but the tiles
```

`build-gtadb.mjs` writes:

- `apps/mobile/public/tiles/{z}/{x}_{y}.jpg`: zoom 0 to 5 (1,182 tiles; not committed, rebuilt by `npm run build`). The app and the website serve them from their own site. Tiles that are nothing but open sea are left out and listed in `apps/mobile/src/ui/map/sea.ts`, so the map draws its sea color there instead.
- `apps/mobile/src/ui/map/geo.ts`: the grid (1 unit = 16 game units, x east and y south from the top-left of gtadb's day map), the tile levels, and each region's outline and box.
- `packages/seed/src/gta6map.mjs`: gta6map.io's markers on the grid, with the region each falls in.
- `packages/seed/src/gtadb.mjs`: where each region's name goes, 50 towns and neighborhoods for "near X", and a helper to put a game position on the grid.
- `packages/seed/src/spots.mjs`: land cells by region, flagged city, near a highway or coast. Only story missions use them: the game's mission markers are not in the data, so their spot is a guess in the right region.

The game has no region borders, so each region is the land nearest to the landmarks of its towns and counties (`REGION_OF` in the builder), smoothed and traced.
