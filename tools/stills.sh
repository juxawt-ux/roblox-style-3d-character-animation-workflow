#!/bin/bash
# Contact sheet of a shot: tools/stills.sh gravity 0,1,2 [samples]
set -e; cd "$(dirname "$0")/.."
timeout 110 node tools/film.mjs "$1" --stills "$2" --width 540 --samples "${3:-8}"
IFS=, read -ra T <<< "$2"; A=(); for t in "${T[@]}"; do A+=(-i "out/$1-$t.png"); done
ffmpeg -y -loglevel error "${A[@]}" -filter_complex "hstack=${#T[@]}" "out/$1-sheet.png"; for t in "${T[@]}"; do rm "out/$1-$t.png"; done
