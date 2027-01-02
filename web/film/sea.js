// A sea of banknotes. H() gives the height anywhere, so people, cars and loose notes
// can ride on the same waves the surface shows.
//   config: { level: studs or u => studs, front: u => z (a wave rolling towards +z), amp }
import * as THREE from 'three';
import { smooth, rand } from './director.js';
export const H = (c, x, z, u) => {
  const L = typeof c.level === 'function' ? c.level(u) : c.level, a = (c.amp ?? 1) * Math.min(1, L / 2.5);
  const w = a * (.55 * Math.sin(.17 * x + 1.5 * u) + .6 * Math.sin(.15 * z - 1.9 * u + .06 * x) + .3 * Math.sin(.41 * x + .33 * z + 2.6 * u) + .16 * Math.sin(.9 * x - .7 * z + 1.3 * u));
  if (!c.front) return L + w;
  const f = c.front(u) + 2.2 * Math.sin(.22 * x + u * 3) + 1.2 * Math.sin(.6 * x), k = 1 - smooth(z, f - 9, f + 1);
  return -.7 + (L + w + .7) * k + L * .32 * Math.exp(-(((z - f + 7) / 5) ** 2));
};
// notes lying over each other, tiling in both directions
const paper = () => {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  g.fillStyle = '#2c7d3d'; g.fillRect(0, 0, N, N);
  const GREENS = ['#4fbf5f', '#45b056', '#5cca6a', '#3fa64f', '#55c468'];
  for (let i = 0; i < 620; i++) {
    const x = rand(i) * N, y = rand(i + .5) * N, a = rand(i + .25) * 6.3, W = 205, D = 98;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
      if (Math.abs(x + dx - N / 2) > N / 2 + 130 || Math.abs(y + dy - N / 2) > N / 2 + 130) continue;
      g.save(); g.translate(x + dx, y + dy); g.rotate(a);
      g.shadowColor = 'rgba(4,40,16,.6)'; g.shadowBlur = 12; g.shadowOffsetX = 4; g.shadowOffsetY = 7;
      g.fillStyle = GREENS[i % 5]; g.fillRect(-W / 2, -D / 2, W, D); g.shadowColor = 'transparent';
      g.fillStyle = '#c9f2c0'; g.fillRect(-W / 2 + 11, -D / 2 + 11, W - 22, D - 22); g.fillStyle = '#8fdc92'; g.fillRect(-W / 2 + 17, -D / 2 + 17, W - 34, D - 34);
      g.fillStyle = GREENS[i % 5]; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.fillStyle = '#17652d'; g.font = '800 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 3);
      g.restore();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export function createSea(scene) {
  const NX = 120, NZ = 150, geo = new THREE.PlaneGeometry(1, 1, NX, NZ), p = geo.attributes.position, uv = geo.attributes.uv, map = paper();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 2.2, roughness: .75, side: THREE.DoubleSide, envMapIntensity: .8 }));
  mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.visible = false; scene.add(mesh);
  const far = (s, a, b) => s * a + s ** 5 * b;              // fine grid near the centre, coarse far away
  return {
    hide() { mesh.visible = false; },
    set(c, u, cx = 0, cz = 0) {
      if (!c.front && (typeof c.level === 'function' ? c.level(u) : c.level) < .03) return;
      mesh.visible = true;
      for (let j = 0, i = 0; j <= NZ; j++) for (let k = 0; k <= NX; k++, i++) {
        const x = cx + far(k / NX * 2 - 1, 60, 640), z = cz + far(j / NZ * 2 - 1, 75, 560);
        p.setXYZ(i, x, H(c, x, z, u), z); uv.setXY(i, x / 24, -z / 24);
      }
      p.needsUpdate = uv.needsUpdate = true; geo.computeVertexNormals();
    },
  };
}
