# Octopus town (41 s)

Reference for the idea: @goopie.yt (town on a giant turtle). Own story, own animal, own twist.

"In this town, our whole city lives on the back of a giant octopus! It even shoots the school bus to school! But every
night, he sings the same sad song. And last night, something sang back! Two eyes opened under our town, each one bigger
than our school. Sea monster! But our octopus was crying. So me and my penguin went down. The monster opened its mouth,
and sang his song. It was his mom! Our giant octopus is just a baby! And on her back? A whole country! So, baby or mama?"

- voice: `audio/octo-take.py` cuts the take (new words, pauses for the song), then `npm run voice -- octo`
- models: `npm run octo` (octopus parts, island houses, bathtub submarine, penguin) and Finn in `blender/cast.py`
- rig: `web/film/octopus.js` (arms bent along curves, eyes, mouth, town and country), sea: `web/film/ocean.js`
- shots: `web/film/octo-shots.js`, 25 of them, every cue taken from the spoken words
- sound: `audio/octo.mjs`; the octopus' song is one tune, mama sings it two octaves lower
- the country on mama's back stays hidden (`secret: 1`) until "a whole country"
