// The old town at sunset: cobbled main street, gabled houses, brick clock tower,
// castle and windmills. Same street axis as town.js, so shots can use either.
import * as THREE from 'three';
import { ground } from './town.js';
const PI = Math.PI;
// rounded cobbles in rows, each in its own shade
const COBBLE = s => `vec2 q = p / vec2(${s.toFixed(2)}, ${(s * .72).toFixed(2)}); q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q), g = fract(q) - .5; float k = h21(id), e = max(abs(g.x), abs(g.y)) * .7 + length(g) * .42; c *= .78 + .42 * k; c *= 1. - .48 * smoothstep(.40, .50, e) * (1. - far); c *= .9 + .2 * fbm(p * .1);`;
export const dusk = { sunDir: new THREE.Vector3(-.6, .6, .8), sunColor: 0xffd2a4, sun: 4.1, skyLight: 0xc9a2e8, sky: 1.9, fillSky: 0xffb9a0, fillGround: 0xb07a68, fill: 1.05, exposure: .98, saturation: 1.14, bloom: .4, glowFrom: 1.5 };
export function oldTown({ scene, place, slab, r, lists }) {
  const flat = (mat, x, z, w, d, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), mat); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); };
  const grass = ground(0x9db548, 'c *= .82 + .36 * fbm(p * .09); c *= 1. + (.3 * vn(p * vec2(6., 3.)) - .15) * (1. - far);');
  const street = ground(0xb59a86, COBBLE(1.5), .7), walk = ground(0xd8bfa4, COBBLE(2.6), .75), square = ground(0xc9a58c, `float R = length(p - vec2(0., -78.)); ${COBBLE(1.9)} c *= 1. - .3 * smoothstep(.42, .48, abs(fract(R / 13.) - .5));`, .7);
  flat(grass, 0, -200, 2400, 2000, -.25); flat(street, 0, 60, 300, 420, 0);
  for (const s of [-1, 1]) for (const [a, b] of [[-40, 62], [72, 220]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(12, .6, b - a).translate(0, -.3, 0), walk); m.position.set(s * 19, .35, (a + b) / 2); m.receiveShadow = true; scene.add(m); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(54, 72).rotateX(-PI / 2), square); disc.position.set(0, .03, -78); disc.receiveShadow = true; scene.add(disc);
  // houses wall to wall along the street
  const W = [0, 13, 12, 14, 11.5, 13, 12.5, 12], order = { '-1': [1, 6, 2, 4, 3, 7, 5], 1: [3, 2, 5, 1, 7, 6, 4] };
  for (const s of [-1, 1]) for (const [top, bottom] of [[61, -36], [219, 73]]) { let z = top, i = top > 100 ? 2 : 0;
    while (z > bottom + 8) { if (s > 0 && z < 142 && z > 125) { place('OldDonuts', 34.6, 131.5, { ry: -PI / 2 }); z = 122.6; continue; }
      const n = order[s][i++ % 7]; if (s > 0 && z > 141 && z - W[n] < 140.4) { z = 140.2; continue; } place('Old' + n, s * 33, z - W[n] / 2, { ry: -s * PI / 2 }); z -= W[n] + .15; } }
  const AUTUMN = ['#e8782a', '#d8452f', '#f2a92e', '#c9552f', '#e89a3a'], leaf = () => AUTUMN[r() * 5 | 0];
  for (const s of [-1, 1]) for (let z = 206, i = 0; z > -34; z -= 15, i++) { if (Math.abs(z - 67) < 8 || (s > 0 && Math.abs(z - 131) < 12)) continue; i % 2 ? place('OldLamp', s * 14.4, z) : place('OldTree', s * 16, z, { s: .72 + .16 * r(), ry: r() * 6, tint: leaf(), y: .3 }); }
  for (const z of [-32, -14, 92, 112]) place('Lanterns', 0, z, { y: 14.5 });
  for (const [x, z, ry] of [[-19, 31, .9], [19.5, 42, -1], [-19, -24, 1.2], [19, 16, -1.2], [-19.4, 100, 1]]) place('Stall', x, z, { ry, y: .35 });
  for (const [x, z] of [[-15, 24], [-16.6, 23], [16, 34], [15.4, -6], [-15.6, -12], [16.8, 90], [-16, 84]]) place('Barrel', x, z, { y: .35, ry: r() * 6 });
  // the square
  place('OldTower', 0, -78, { y: .1 }); for (const x of [-31, 31]) place('Fountain', x, -62);
  for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, x = Math.cos(a) * 49, z = -78 + Math.sin(a) * 49; if (Math.abs(x) < 18 && z > -78) continue; place(i % 2 ? 'Cypress' : 'OldTree', x, z, { s: .9 + .3 * r(), ry: r() * 6, tint: i % 2 ? '#4f7f45' : leaf() }); }
  for (let i = 0; i < 15; i++) { const a = PI * (1 + (i + .5) / 15), n = 1 + (i * 3) % 7; place('Old' + n, Math.cos(a) * 72, -78 + Math.sin(a) * 66, { ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
  // the rest of the old town: crooked lanes of houses, then fields
  for (const s of [-1, 1]) for (const [x, f] of [[62, -1], [82, 1], [112, -1], [132, 1], [162, -1]]) for (let z = 200, i = x; z > -120; z -= 15.5, i++) { if (Math.abs(z - 67) < 8 || (x < 80 && z < -25)) continue; place('Far' + (1 + (r() * 6 | 0)), s * (x + 3 * Math.sin(z * .05)), z, { ry: s * f * PI / 2 + .12 * Math.sin(z), s: .9 + .15 * r() }); if (i % 3 === 0) place('Cypress', s * (x + f * -11), z + 7, { tint: '#4f7f45', s: .8 + .3 * r() }); }
  for (let i = 0; i < 90; i++) { const a = -PI * r(), d = 230 + 180 * r(); place(r() < .4 ? 'Cypress' : 'OldTree', Math.cos(a) * d, Math.sin(a) * d + 20, { s: 1 + r(), tint: r() < .4 ? '#5f8f45' : leaf(), ry: r() * 6 }); }
  place('Castle', -78, -330, { y: 48, s: 1.5, ry: .15 }); const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), grass); hill.scale.set(150, 62, 110); hill.position.set(-78, -6, -345); scene.add(hill);
  for (const [x, z, s, ry] of [[62, -250, 2.1, -.2], [118, -300, 2.3, -.35], [-170, -240, 1.9, .5], [190, -210, 1.9, -.6]]) place('Windmill', x, z, { y: 6, s, ry });
  lists.Hills = [place('Hills', 0, 60)];
  for (let i = 0; i < 11; i++) place('Cloud', (i % 6 - 2.5) * 125 + 50 * r(), -360 - 150 * r(), { y: 150 + 110 * r(), s: 2.4 + 2.2 * r() });
}
