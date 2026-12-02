#!/bin/sh
# Downloads the public-domain sources into tools/map/data (not committed).
set -e
mkdir -p data && cd data
NE=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
for f in ne_10m_land ne_10m_minor_islands ne_10m_lakes ne_10m_rivers_lake_centerlines ne_10m_roads ne_10m_urban_areas \
  ne_10m_parks_and_protected_lands_area ne_10m_bathymetry_K_200 ne_10m_bathymetry_J_1000 ne_10m_bathymetry_H_3000; do
  [ -f $f.geojson ] || curl -sSfo $f.geojson $NE/$f.geojson
done
[ -d us ] || { curl -sSfo us-atlas.tgz https://registry.npmjs.org/us-atlas/-/us-atlas-3.0.1.tgz && mkdir -p us && tar -xzf us-atlas.tgz -C us; }
