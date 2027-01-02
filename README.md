# roblox-style-3d-character-animation-workflow


| Step | Tool | Files | Command |
|---|---|---|---|
| 1. Model characters and town | Blender 5.3 | `blender/cast.py`, `blender/town.py`, `blender/dungeon.py`, `blender/powers.py` (one hammer per power, monsters, skull gate), `blender/flood.py`, `blender/oldtown.py`, `blender/octo.py` (giant octopus, island town, bathtub submarine) | `npm run cast`, `npm run town`, `npm run dungeon`, `npm run powers`, `npm run flood`, `npm run oldtown`, `npm run octo` |
| 2. Animate, light, 3D words and signs | Three.js | `web/animations.js` (moves), `web/film/<shot>.js` (shot), `web/film/signs.js` | `npm run film -- gravity` |
| 3a. Voice | ElevenLabs, then FFmpeg | `audio/raw/<shot>.mp3` and `.words.json` | `npm run voice -- gravity --pitch 1.3 --speed 1.2` |
| 3b. Effects and music | plain JavaScript | `audio/synth.mjs`, `audio/<shot>.mjs` | runs inside `make` |
| 4. Captions, mix, final video | Remotion | `remotion/` | `npm run make -- gravity`, saves `out/gravity.mp4` |

- Everything is timed from `web/film/<shot>.words.json`, written by the voice step. Change the voice and the
  camera, sign flip, music drop and captions move with it. Re-render with `npm run film -- gravity --fresh`.
- Films with many shots (`web/film/hammer.js`) run on `web/film/director.js`: each shot is a small block with a start word, camera, people and effects.
- The hammer voice uses `npm run voice -- hammer --deep 50.62` (monster voice for the last line).
- Hammer part two (shadow world) is the short `shadow`: `npm run film -- shadow`, then `npm run make -- shadow`.
- New sound under a finished video without rendering again: `npm run remix -- dungeon old.mp4 new.mp4`
- Quick look at a few moments: `tools/stills.sh gravity 0,1.5,3`
- Edit captions live: `npm run studio`
- Move viewer for single characters: `npm run serve`
- Install on a new machine: `./setup.sh`
