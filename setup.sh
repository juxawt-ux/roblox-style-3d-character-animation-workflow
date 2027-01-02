#!/bin/bash
# Installs the whole workflow from scratch. Needs: uv, node 20+, ffmpeg,
# and Playwright with Chromium (npm i -g playwright && playwright install chromium).
set -euo pipefail
cd "$(dirname "$0")"
[ -x .venv/bin/python ] || uv venv --python 3.13 .venv
uv pip install --python .venv/bin/python bpy==5.3.1
npm install --no-fund --no-audit
J=node_modules/three/examples/jsm
mkdir -p web/vendor/jsm/{loaders,controls,exporters,utils,geometries,libs} public web/models out
cp node_modules/three/build/three.{core,module}.js web/vendor/
cp $J/loaders/{GLTFLoader,TTFLoader,FontLoader}.js web/vendor/jsm/loaders/
cp $J/controls/OrbitControls.js web/vendor/jsm/controls/
cp $J/exporters/GLTFExporter.js web/vendor/jsm/exporters/
cp $J/utils/{BufferGeometryUtils,SkeletonUtils}.js web/vendor/jsm/utils/
cp $J/geometries/TextGeometry.js web/vendor/jsm/geometries/
cp node_modules/opentype.js/dist/opentype.module.js web/vendor/jsm/libs/
sed -i "s#^import opentype from .*#import opentype from '../libs/opentype.module.js';#" web/vendor/jsm/loaders/TTFLoader.js
npm run --silent model
npm run --silent cast
npm run --silent town
npm run --silent flood
npm run --silent dungeon
npm run --silent powers
npm run --silent oldtown
npm run --silent octo
