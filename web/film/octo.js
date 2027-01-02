// Short: a whole town lives on a giant octopus. He sings a sad song every night, and one night something sings back.
import * as THREE from 'three';
import { createTown } from './town.js';
import { loadFont } from './signs.js';
import { createDirector, smooth, rand } from './director.js';
import { look as base } from './hammer.js';
import { createOcean, wave } from './ocean.js';
import { createOcto, buildTown, buildCountry } from './octopus.js';
import { burst } from './effects.js';

export const words = await (await fetch('./octo.words.json')).json();
export const DURATION = Math.ceil((words.at(-1).end + 2.6) * 30) / 30;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, S = smooth;
export const look = { ...base, sunDir: V3(-.45, .8, .55), sunColor: 0xfff2d8, sun: 3.3, skyLight: 0xa6d2ff, sky: 2.0, fillSky: 0xb4dcff, fillGround: 0x7fc4d8, fill: .9, exposure: .84, saturation: 1.18, bloom: .3 };
const NIGHT = { sunDir: V3(.35, .75, .6), sunColor: 0xa9c0ff, sun: 1.7, skyLight: 0x5a78e0, sky: 1.25, fillSky: 0x5a70d8, fillGround: 0x2f4a8a, fill: .75, bloom: .5, glowFrom: 1.0, exposure: 1.05 };
const WET = { sunDir: V3(-.1, .85, .5), sunColor: 0xfff0dc, sun: 2.2, skyLight: 0x4fb8e8, sky: 1.5, fillSky: 0x4fb0e0, fillGround: 0x1f5fa0, fill: .9, bloom: .45, glowFrom: 1.1, exposure: 1.0 };
const DEEP = { sunDir: V3(.15, .75, .65), sunColor: 0xd8c8ff, sun: 1.5, skyLight: 0x8a78e8, sky: 1.0, fillSky: 0x8a80e0, fillGround: 0x4a3a90, fill: .7, bloom: .6, glowFrom: .9, exposure: 1.08 };
const clean = s => s.toLowerCase().replace(/[^a-z']/g, ''), list = words.map(w => clean(w.text));
const on = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error('Not in the script: ' + s); return words[i + k].start - .04; };

const DARK = { ...DEEP, sunColor: 0x7f9cff, sun: .22, skyLight: 0x4058c8, sky: .2, fillSky: 0x4a68d8, fillGround: 0x141c50, fill: .24 };

export async function createShot(aspect, renderer) {
  const town = await createTown({ packs: ['octo'], layout: () => {} }); await loadFont();
  const folk = ['max', 'dana', 'ruby', 'leo', 'ivy', 'bob', 'grant', 'cab'];
  const baby = createOcto(town.kit, { color: '#ff6a4d', spot: '#ffb08c', land: 'town' });
  const mama = createOcto(town.kit, { color: '#6a4be8', spot: '#7ff0ff', glow: '#4fe6ff', land: 'country', iris: '#ffc23a', irisGlow: .9, tint: { Belly: '#c79cff', Sucker: '#a8f4ff', Iris: '#ff9a2e', Iris2: '#ffe27a', Blush: '#ff7fd0' } });
  buildTown(town, baby); const country = buildCountry(town.kit, mama);
  const d = await createDirector({ town, aspect, renderer, duration: DURATION, cast: [...folk, 'finn', 'mayor', 'gus'] });
  for (const [n, k] of [['Bus', 1], ['DeepEye', 2], ['DeepLid', 4], ['Cannon', 4], ['Sub', 1], ['Screw', 1], ['Penguin', 1], ['Fish', 60], ['Jelly', 16], ['Note', 40], ['Heart', 40], ['SignBaby', 1], ['SignMama', 1]]) d.prop(n, k);
  for (const n of ['Fish', 'Note', 'Heart']) d.props[n].forEach((h, i) => { h.tint = { Fish: ['#ffb02e', '#ff5b9c', '#ffe14a', '#4fe0ff'], Note: ['#8fe9ff', '#ffffff', '#c7a8ff'], Heart: ['#ff4f86', '#ff86b0', '#ff3b5f'] }[n][i % { Fish: 4, Note: 3, Heart: 3 }[n]]; });
  const before = new Set(town.statics); town.finish();
  const isle = new THREE.Group(); for (const o of town.statics.filter(o => !before.has(o) && !/Mountains|Cloud|Balloon|Tower/.test(o.name))) { o.frustumCulled = false; isle.add(o); } baby.add(isle);
  for (const o of town.statics) if (o.parent !== isle && !o.isLight) o.visible = false;
  d.scene.add(baby, mama); const sea = createOcean(d.scene);
  // the glass dome of the bathtub submarine
  const glass = new THREE.Mesh(town.kit.Dome[0].geometry, new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, transparent: true, opacity: .07, roughness: .04, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 })); glass.renderOrder = 6; glass.visible = false; d.scene.add(glass);
  const ctx = { glass, d, town, baby, mama, sea, country, isle, folk, on };
  const { shots } = await import('./octo-shots.js'); const all = shots(ctx, { NIGHT, WET, DEEP, DARK, V3 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1200, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x03081f, fog: false })); floor.position.y = -330; d.scene.add(floor);      // the deep, seen through clear water
  let cur; d.onCull = s => { cur = s; const wet = s.sea?.[0] && ['blue', 'abyss', 'glow'].includes(s.sea[0]); town.sky.visible = !wet; floor.visible = s.sea?.[0] === 'ink'; isle.visible = true; town.sky.material.uniforms.dusk.value = s.dusk ?? 0; for (const b of town.balloons) b.s = 0; };
  const put = (o, p, u) => { o.visible = !!p; if (!p) return; const q = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, t: u + 3, ...p(u) }; o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx, q.ry, q.rz); o.scale.setScalar(q.s); o.updateMatrixWorld(true); o.octo.set(q); o.now = q; };
  // octopuses move before people and effects, because both stand on them
  const shotsReady = all.map(s => { const fx = s.fx, ppl = s.people ?? []; return { ...s, people: ppl, fx: (u, T) => { fx?.(u, T); } }; });
  d.shots(shotsReady); const update = d.update;
  d.update = t => { const u = Math.min(cur.len, Math.max(0, t - cur.at)); glass.visible = false; put(baby, cur.baby, u); put(mama, cur.mama, u); country.visible = !cur.secret;
    update(t); town.sky.position.copy(d.camera.position); town.sky.updateMatrixWorld();
    const foot = o => o.visible && Math.abs(o.position.y) < 40 * o.scale.x ? [o.position.x, o.position.z, o.scale.x, o.rotation.y] : undefined, [mood, o = {}] = cur.sea ?? ['day'];
    sea.set(mood, t, d.camera, { w1: foot(baby), w2: foot(mama), sun: (cur.look ?? look).sunDir ?? look.sunDir, go: 1, ...(typeof o === 'function' ? o(u) : o) }); };
  return d;
}
export { wave };
