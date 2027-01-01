// Turns pose functions into Three.js AnimationClips.
//
// A pose is a plain object. Angles are in degrees, [x, y, z] per joint:
//   x  swing: NEGATIVE = forward/up, positive = back. Knees bend +x, elbows -x.
//   y  twist   z  sideways: left arm out = +z, right arm out = -z
// Joints: Hips Spine Head, and with L/R on the end:
//   UpperArm LowerArm Hand UpperLeg LowerLeg Foot
// Extras:
//   air    studs off the ground (feet are otherwise placed on the floor for you)
//   spin   whole-body turn in degrees
//   blink  0 open to 1 shut      mouth  [width, height] scale of the smile
//   shock  0 to 1: open mouth, raised brows, wide eyes (cast models only)
import * as THREE from 'three';

const FPS = 30;
const JOINTS = ['Hips', 'Spine', 'Head'].concat(
  ...['L', 'R'].map(s => ['UpperArm', 'LowerArm', 'Hand', 'UpperLeg', 'LowerLeg', 'Foot'].map(j => j + s)));
const SOLE = [[-.49, .63], [.49, .63], [-.49, -.51], [.49, -.51]].map(([x, z]) => new THREE.Vector3(x, -.34, z));
const TAU = Math.PI * 2, rad = THREE.MathUtils.degToRad;

// ---- helpers for writing poses ----
export const wave = (t, offset = 0) => Math.sin((t + offset) * TAU);   // t in 0..1
export const bump = (t, at, width) => {                                // smooth 0-1-0
  const d = Math.abs(t - at) / width;
  return d >= 1 ? 0 : .5 + .5 * Math.cos(d * Math.PI);
};
export const ease = {
  linear: k => k,
  in: k => k * k,
  out: k => 1 - (1 - k) ** 2,
  inOut: k => k * k * (3 - 2 * k),
  back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,              // overshoots, then settles
};
const mixVal = (a, b, k) => Array.isArray(a) || Array.isArray(b)
  ? [0, 1, 2].map(i => mixVal(a?.[i] ?? 0, b?.[i] ?? 0, k)) : (a ?? 0) + ((b ?? 0) - (a ?? 0)) * k;
export const mix = (a, b, k) => {
  const out = {};
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const rest = n === 'mouth' ? [1, 1] : undefined;
    out[n] = mixVal(a[n] ?? rest, b[n] ?? rest, k);
  }
  return out;
};
export const add = (...poses) => poses.reduce((a, b) => {
  const out = { ...a };
  for (const n in b) out[n] = n === 'mouth' || !(n in a) ? b[n]
    : Array.isArray(b[n]) ? [0, 1, 2].map(i => (a[n][i] ?? 0) + (b[n][i] ?? 0)) : a[n] + b[n];
  return out;
}, {});
// keys([[time, pose, ease], ...]): classic keyframes, with time in 0..1
export const keys = list => t => {
  let i = list.findIndex(k => k[0] > t);
  if (i === -1) return list.at(-1)[1];
  if (i === 0) return list[0][1];
  const [t0, a] = list[i - 1], [t1, b, e = ease.inOut] = list[i];
  return mix(a, b, e((t - t0) / (t1 - t0)));
};

// ---- compiler ----
// def = { name, duration, pose(t), plant?, travel? }
//   free    leave the body where it is (falling, floating)
//   plant   keep the feet flat and over the same spot while the hips move
//   travel  walk cycle: measures the stride so the floor can scroll to match
export function compile(root, def) {
  const bone = n => {
    const b = root.getObjectByName(n);
    if (!b) throw new Error(`Model has no bone called "${n}"`);
    return b;
  };
  const rootBone = bone('Root'), joints = JOINTS.map(bone), feet = [bone('FootL'), bone('FootR')];
  const has = n => !!root.getObjectByName(n);
  const face = ['EyeL', 'EyeR', 'Mouth'].map(bone);
  const all = [rootBone, ...joints, ...face];
  const rest = all.map(b => [b.position.clone(), b.quaternion.clone(), b.scale.clone()]);
  const brow = root.getObjectByName('Brows')?.position.clone();
  const n = Math.round(def.duration * FPS), times = [], data = joints.map(() => []);
  const pos = [], spin = [], eyes = [], mouth = [], contact = [], open = [], brows = [];
  const v = new THREE.Vector3(), e = new THREE.Euler(), q = new THREE.Quaternion(), flat = new THREE.Quaternion();

  for (let f = 0; f <= n; f++) {
    const p = def.pose(f / n);
    for (const key in p) if (!JOINTS.includes(key) && !['air', 'spin', 'blink', 'mouth', 'shock'].includes(key))
      throw new Error(`${def.name}: unknown joint "${key}"`);
    joints.forEach((b, i) => {
      const [x = 0, y = 0, z = 0] = p[JOINTS[i]] ?? [];
      b.quaternion.setFromEuler(e.set(rad(x), rad(y), rad(z), 'YXZ'));
      b.quaternion.toArray(data[i], f * 4);
    });
    rootBone.position.set(0, 0, 0);
    rootBone.quaternion.identity();
    root.updateWorldMatrix(true, true);
    if (def.plant) for (const b of feet) {            // standing feet lie flat, whatever the legs do
      b.parent.getWorldQuaternion(q);
      e.setFromQuaternion(q, 'YXZ');
      flat.setFromEuler(e.set(0, e.y, 0, 'YXZ')).premultiply(q.invert());
      b.quaternion.slerp(flat, 1 - Math.min(1, (p.air ?? 0) / .25)).toArray(data[joints.indexOf(b)], f * 4);
      b.updateWorldMatrix(false, true);
    }

    // put the lowest corner of either shoe exactly on the floor
    const low = feet.map(b => Math.min(...SOLE.map(c => b.localToWorld(v.copy(c)).y)));
    const at = feet.map(b => b.getWorldPosition(new THREE.Vector3()));
    contact.push(at.map(a => a.z));
    if (def.free) pos.push(0, 0, 0);
    else pos.push(def.plant ? -(at[0].x + at[1].x) / 2 : 0, (p.air ?? 0) - Math.min(...low),
             def.plant ? -(at[0].z + at[1].z) / 2 : 0);
    rootBone.quaternion.setFromEuler(e.set(0, rad(p.spin ?? 0), 0)).toArray(spin, f * 4);
    const shock = p.shock ?? 0, wide = 1 + .22 * shock, shut = Math.max(.001, 1 - shock), o = Math.max(.001, shock);
    eyes.push(wide, wide * (1 - .92 * Math.min(1, p.blink ?? 0)), 1);
    mouth.push((p.mouth?.[0] ?? 1) * shut, (p.mouth?.[1] ?? 1) * shut, 1);
    open.push(o, o, 1);
    if (brow) brows.push(brow.x, brow.y + .1 * shock, brow.z);
    times.push(f / FPS);
  }
  all.forEach((b, i) => { b.position.copy(rest[i][0]); b.quaternion.copy(rest[i][1]); b.scale.copy(rest[i][2]); });

  const clip = new THREE.AnimationClip(def.name, n / FPS, [
    new THREE.VectorKeyframeTrack('Root.position', times, pos),
    new THREE.QuaternionKeyframeTrack('Root.quaternion', times, spin),
    ...joints.map((b, i) => new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, times, data[i])),
    new THREE.VectorKeyframeTrack('EyeL.scale', times, eyes),
    new THREE.VectorKeyframeTrack('EyeR.scale', times, eyes),
    new THREE.VectorKeyframeTrack('Mouth.scale', times, mouth),
    ...has('MouthO') ? [new THREE.VectorKeyframeTrack('MouthO.scale', times, open)] : [],
    ...brow ? [new THREE.VectorKeyframeTrack('Brows.position', times, brows)] : [],
  ]);
  // the foot carrying the weight is the one moving backwards fastest
  let dist = 0;
  if (def.travel) for (let f = 0; f < n; f++) dist += Math.max(...[0, 1].map(i => contact[f][i] - contact[f + 1][i]));
  clip.userData = { speed: dist / n * FPS };   // studs per second
  return clip;
}
