# 3D Roblox-style shorts: how to work here

The user gives a topic (often with a reference video) and wants a finished short back. Reply in German. Commands per step are in `README.md`.

## Start of a new session
Installed packages, models and videos are not in git. Run `./setup.sh` in the background first if `.venv` or `web/models` is missing.
The ElevenLabs connector must be on; if it is missing, say so.

## Order of work
1. **Story**: short hook, build-up, twist, strong ending, about 30-45 s. Follow a reference in style and pacing, but keep characters and story original. Save the script in `scripts/<short>.md`.
2. **Voice**: make it yourself with ElevenLabs, voice Chase `6AeMEyThQGg0j3LDTqnQ`, model `eleven_v4`, one take (credits are limited). Save `audio/raw/<short>.mp3` and `.words.json`, then `npm run voice` makes it high and fast with FFmpeg.
3. **Models**: Blender scripts in `blender/`. Reuse the cast and props, add what the story needs. Different stories get different towns: `town.js` (modern, Hammer series) and `oldtown.js` (sunset old town, Huss series) and `octopus.js` + `ocean.js` (white island town on a giant octopus, sea above and below) exist; a new series gets its own.
4. **Animation**: Three.js, `web/film/<short>.js` on `director.js`. Full scenes, lively moves, 3D pop-up words, signs and cards. Every cut is timed from the narration words.
5. **Sound**: music and effects (pops, whooshes, boings) written in JavaScript, `audio/<short>.mjs` with `synth.mjs`. No samples.
6. **Final**: Remotion word-by-word captions, each on its beat (`remotion/shorts.js`), then `npm run film` and `npm run make`.

`web/film/hammer.js` and `audio/hammer.mjs` are the examples to copy from.

## Quality checks before sending
- Look at stills of every shot, then a small preview of all frames (`--width 270 --samples 2`), then the final video.
- Faces free, titles and numbers inside the frame, held objects visible, no flicker, no blown-out light.
- Final file: 1080x1920, 30 fps, H.264 yuv420p with AAC, about -14.5 LUFS, captions in sync. Check it, then send the MP4 in the chat so it can be saved on a phone and uploaded to TikTok, with a ready TikTok caption and hashtags.
- Render in the background (roughly 1-1.5 hours for 45 s) and tell the user honestly how long is left.

## Saving
Commit and push sources to `main`. Never commit keys, `.env` files, packages, rendered frames or videos; the repository is public.

## Hammer series rules (from the user)
- One hammer per power: after he steals a power the hammer looks like that power and nothing else. He never uses two at once; to use another he switches hammers.
- Every floor's monsters must look dangerous and detailed, like the Frost King. Dungeon entrance: huge and frightening.
- New models can be checked with `npm run film -- gallery --stills 0,1,2`.
- Parts so far: `dungeon` (floors 1-5), `shadow` (floor 6, his shadow becomes a friend, ends happily with THE END). The user wants the series to end with part 2: no part 3, no further floors.
- Music: the user did not like the bouncy town groove in the dungeon. Use the dark modern beat kit `audio/beat.mjs` (one steady tempo, real drops), as in `audio/shadow.mjs`, for dungeon and fight stories.

## Default format for every new short: "In this town…" (user's choice, January 2027)
Reference: a 75 s TikTok with 13.5 M views (a town where losing a dance battle gives you a new name). Copy the format, never its characters, names, logos, dance clip or lines.
- **Premise in one sentence** in the first 2 s: "In this town, if you …, …". One absurd rule everybody gets at once. The opening picture already shows something huge or strange.
- **Running gag**: one funny made-up word or move that returns every few seconds, always with the same camera jump, sound and hit.
- **Escalation**: ordinary people one after another (grandma, mailman, mayor, a whole club), each with a small joke, numbers getting bigger, days on signs.
- **Hero** appears in the middle, trains secretly, challenges the giant. Twist verdict, then an **open question** for the comments ("Who won?") and a playful follow sign at the end. About 60-75 s.
- **Look**: bright midday sun, deep blue sky, strong colours, clean plastic shapes, crisp shadows, tiny crowd against a giant, lots of city behind it. Faces simple and dry: half-closed eyes, small mouths, deadpan looks.
- **Camera**: a new shot about every 1-1.5 s, mostly chest-up portraits facing the camera, low angles for the giant, hard cuts, small push-ins on the gag.
- **Props**: name tags on shirts, plain white signs, speech bubbles and scoreboards that pop in at the top with black text and one red or blue word.
- **Captions**: one word at a time, small, white with a thin black outline, a little above the middle of the lower half (about 58% of the height), never covering a sign. Not the big coloured ones.
- **Sound**: about -14 LUFS, steady, music quietly underneath, one signature sound for the gag.

### Directing rules (from the workflow tutorial the user sent)
- **Six steps**: references, study (characters, lighting, camera, captions, speed), engine, story, voice and sync, review and fix. Review means: watch it, list what is weak, fix it, look again.
- **Story**: strange rule, then something feels off, then a surprising twist. For power stories: a public test, a wrong result, someone walks away, one tiny move with a huge effect, one quiet last line.
- **Cuts** sit on an action (a turn, a fall, a door, a look), not just on a timer; still one every 1-2 s.
- **Camera** has a reason: follow him, over the shoulder, pull back when he is alone, close-up for a feeling. Same small set of moves in the whole video.
- **If you see it, you hear it**: steps, falls, doors, cloth, every visible action gets its own sound.
- **Acting**: the face changes before the body moves; blinks, looks, raised brows, mouth shapes, a short hold on the reaction.
- **Detail wanted**: layered hair strands, cloth folds and seams on shirts, belts, bags, shoes, accessories; soft light with contact shadows, a blurred foreground, coloured light from screens; interiors too (school hall, classroom), not only streets.
- Two caption looks: small white single words as standard, one big coloured word for the punchline only.
