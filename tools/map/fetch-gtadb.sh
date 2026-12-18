#!/bin/sh
# Downloads gtadb.org's GTA VI map into tools/map/data/gtadb (not committed): its landmarks and the "day"
# tiles, zoom 0 to 5. CC BY 4.0, "gtadb.org and all contributors" (https://github.com/rolux/gtadb.org).
# The project asks for git rather than requests to the live site, so this is a sparse clone at a fixed commit.
set -e
REV=d9a123218243bbad5d963015d9d6d5a231fe5761
mkdir -p data && cd data
[ -d gtadb ] || git clone --quiet --filter=blob:none --no-checkout --sparse https://github.com/rolux/gtadb.org gtadb
cd gtadb
git sparse-checkout set --no-cone /LICENSE-DATA /map/data/6/landmarks.json \
  /maps/tiles/6/day/0/ /maps/tiles/6/day/1/ /maps/tiles/6/day/2/ /maps/tiles/6/day/3/ /maps/tiles/6/day/4/ /maps/tiles/6/day/5/
git fetch --quiet --depth 1 --filter=blob:none origin $REV
git checkout --quiet $REV
