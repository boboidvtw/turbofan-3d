#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../dist prev
c++ -std=c++17 -O3 -ffast-math -pthread render.cpp -o render
node model.mjs
node --input-type=module <<'NODE'
import {makeStudio} from './light.mjs'
import fs from 'node:fs'
fs.writeFileSync('studio.dat',makeStudio(384))
NODE
case "$1" in
 movie) bash video.sh ;;
 thumbnails)
   node thumbs.mjs
   ./render 160 2 5 thumb.dat prev/thumb
   node fallback.mjs
   ./render 1120 2 6 fallback.dat prev/still
   python3 raster.py ;;
 *) exit 1 ;;
esac
