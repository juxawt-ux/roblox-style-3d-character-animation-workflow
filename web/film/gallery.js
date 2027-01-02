// Not a short: lays out new models so they can be checked as stills.
//   npm run film -- gallery --stills 0,1,2 --width 1080 --samples 4
import * as THREE from 'three';
import { createTown } from './town.js';
import { loadFont } from './signs.js';
import { createDirector } from './director.js';
import { look as base } from './hammer.js';
export const words = [], DURATION = 10, look = base;
const PAGES = [['HamLightning', 'HamMud', 'HamMoon', 'HamShadow', 'HamWind', 'HamMetal', 'HamSpike', 'HamTime'], ['HamSonic', 'HamSea', 'HamInferno', 'HamEarth', 'HamPoison', 'HamFrost', 'HamLegend', 'RockTeeth'], ['Slime', 'Imp', 'SlimeTeal', 'Bat']];
export async function createShot(aspect, renderer) {
  const town = await createTown({ packs: ['dungeon', 'powers'] }); await loadFont();
  const d = await createDirector({ town, aspect, renderer, duration: DURATION, cast: ['hero'] });
  for (const n of new Set([...PAGES.flat(), 'Maw', 'Fangs', 'SpiderBody', 'DeadTree'])) d.prop(n, 1); d.prop('ImpWing', 2); d.prop('SpiderLeg', 8); town.finish();
  d.shots([...PAGES.map((p, k) => ({ at: k, size: 30, ahead: .5, cam: [[0, [0, 9, 40], [0, 9, 0], 36], [1, [0, 9, 40], [0, 9, 0], 36]], fx: (u, T) => p.forEach((n, i) => T.use(n, { x: [-3.6, 3.6][i % 2], y: 16.2 - 5.4 * (i >> 1) + (n === 'Imp' ? 2 : 0), ry: -.35, s: k === 1 && i === 7 ? .5 : 1.15 })) })),
    { at: 3, night: 1, clear: 1, size: 60, cam: [[0, [7, 5, 14], [0, 20, -34], 70], [1, [7, 5, 14], [0, 20, -34], 70]], people: [{ who: 'hero', s: 1.12, z: -14, ry: Math.PI, clip: 'Idle', hold: { name: 'HamLightning' } }], fx: (u, T) => { T.use('Maw', { z: -34 }); T.use('Fangs', { z: -33, y: 9 }); T.light(0, 0, 10, -18, '#b45cff', 900); T.use('DeadTree', { x: -19, z: -24 }); } },
    { at: 4, size: 30, cam: [[0, [5, 7, 18], [0, 3, 0], 50], [1, [5, 7, 18], [0, 3, 0], 50]], fx: (u, T) => { T.use('SpiderBody', { y: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) T.use('SpiderLeg', { x: s * 1.2, y: 3, z: 1 - .7 * i + .5, ry: s > 0 ? .6 - .45 * i + .0 : Math.PI - .6 + .45 * i }); } }]);
  d.scene.environment = null; return d;
}
