// Words, signs and cards that live inside the 3D scene: lit, shadowed, and
// hidden by anything that passes in front of them.
import * as THREE from 'three';
import { TTFLoader } from '../vendor/jsm/loaders/TTFLoader.js';
import { Font } from '../vendor/jsm/loaders/FontLoader.js';
import { TextGeometry } from '../vendor/jsm/geometries/TextGeometry.js';

let font;
export const loadFont = async () => font ??= new Font(await new TTFLoader().loadAsync('./Poppins-ExtraBold.ttf'));
const mat = (color, glow = 0, roughness = .4) => new THREE.MeshStandardMaterial({ color, roughness, emissive: color, emissiveIntensity: glow });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

// solid bevelled lettering, centred on its own middle
export function text(str, size, color, { depth = size * .22, glow = 0 } = {}) {
  const g = new TextGeometry(str, { font, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: size * .035, bevelSize: size * .025, bevelSegments: 2 });
  g.computeBoundingBox(); const b = g.boundingBox;
  g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
  const o = mesh(g, mat(color, glow)); o.userData.width = b.max.x - b.min.x; return o;
}
// rounded panel with a contrasting frame
export function panel(w, h, d, face, frame, r = .6) {
  const shape = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (w, h, d, r, m) => mesh(new THREE.ExtrudeGeometry(shape(w, h, r), { depth: d, curveSegments: 6, bevelThickness: .1, bevelSize: .1, bevelSegments: 2 }), m);
  const g = new THREE.Group(), t = Math.min(w, h) * .07, back = slab(w, h, d, r, mat(frame)), front = slab(w - 2 * t, h - 2 * t, .12, r * .8, mat(face, 0, .5));
  front.position.z = d + .1; g.add(back, front); g.userData.front = d + .32; return g;
}
// a card that flips from one message to another; set(k) with k from 0 to 1
export function flipCard(w, h, a, b) {
  const g = new THREE.Group();
  [a, b].forEach(([str, face, ink], i) => {
    const p = panel(w, h, .25, face, '#ffffff', .8), t = text(str, h * .5, ink, { glow: .15 });
    t.position.z = p.userData.front; p.add(t); p.position.z = .05;
    const side = new THREE.Group(); side.add(p); side.rotation.x = i * Math.PI; g.add(side);
  });
  g.userData.set = k => { g.rotation.x = -k * Math.PI; };
  return g;
}
// a word whose letters spring up one after another; set(t) is seconds since it started
export function popWord(str, size, colors, { gap = .05, arch = .12, fan = .05, rimColor = '#ffffff', glow = .38 } = {}) {
  const g = new THREE.Group(), letters = [...str].map((c, i) => {
    if (c === ' ') { const l = new THREE.Group(); l.userData.w = size * .3; g.add(l); return l; }
    const rim = text(c, size, rimColor, { depth: size * .2, glow: .3 }), ink = text(c, size, colors[i % colors.length], { depth: size * .34, glow }), l = new THREE.Group();
    rim.scale.set(1.16, 1.13, 1); rim.position.z = -size * .06; l.add(rim, ink); l.userData.w = ink.userData.width; g.add(l); return l;
  });
  const total = letters.reduce((s, l) => s + l.userData.w + size * .17, 0); let x = -total / 2;
  letters.forEach((l, i) => { const w = l.userData.w + size * .17, k = (x + w / 2) / (total / 2); l.userData.home = [x + w / 2, -arch * size * k * k * 3, -k * fan * 4, i * gap]; x += w; });
  g.userData.set = t => letters.forEach((l, i) => {
    const [hx, hy, hr, t0] = l.userData.home, q = t - t0, s = q <= 0 ? 0 : 1 - Math.exp(-9 * q) * Math.cos(21 * q);
    l.visible = q > 0; l.scale.setScalar(Math.max(.001, s));
    l.position.set(hx, hy - size * .9 * (1 - Math.min(1, s)) + Math.sin(q * 5 + i) * size * .05, 0);
    l.rotation.z = hr + Math.exp(-5 * Math.max(0, q)) * Math.sin(20 * q) * .35;
  });
  return g;
}
