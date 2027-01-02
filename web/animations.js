// Step 2 - Three.js. Every animation lives here. To add one, add an entry to
// this list; the viewer, video renderer and GLB exporter pick it up by name.
// pose(t) gets t from 0 to 1 across the clip. See rig.js for the pose format.
import { wave, bump, keys, add, ease } from './rig.js';

const breathe = t => ({
  Spine: [1.5 * wave(t), 0, 0], Head: [-1.5 * wave(t, -.08), 0, 0],
  UpperArmL: [2 * wave(t, -.1), 0, 4 + 1.5 * wave(t)], UpperArmR: [2 * wave(t, -.1), 0, -4 - 1.5 * wave(t)],
  LowerArmL: [-7, 0, 0], LowerArmR: [-7, 0, 0],
});
// bend both legs by k (0 to 1), feet staying flat
const crouch = k => ({
  UpperLegL: [-52 * k, 0, 0], UpperLegR: [-52 * k, 0, 0], LowerLegL: [96 * k, 0, 0], LowerLegR: [96 * k, 0, 0],
  FootL: [-44 * k, 0, 0], FootR: [-44 * k, 0, 0],
});
// one side of a walk or run; the other side is the same, half a cycle later
const stride = (t, s, o) => {
  const thigh = -o.lean - o.thigh * wave(t);
  const knee = o.knee + o.lift * bump((t + 1.03) % 1, .97, .3) + o.lift * bump((t + .03) % 1, -.03, .3);
  const roll = -o.heel * bump(t, .27, .14) + o.toe * bump(t, .78, .16);
  return {
    ['UpperLeg' + s]: [thigh, 0, 0], ['LowerLeg' + s]: [knee, 0, 0], ['Foot' + s]: [-thigh - knee + roll, 0, 0],
    ['UpperArm' + s]: [o.arm * wave(t, -.03), 0, (s === 'L' ? 1 : -1) * o.out],
    ['LowerArm' + s]: [-o.elbow - o.pump * (1 - wave(t, -.08)), 0, 0],
  };
};
const WALK = { lean: 2, thigh: 27, knee: 5, lift: 42, heel: 16, toe: 20, arm: 32, out: 4, elbow: 8, pump: 8 };
const RUN = { lean: 14, thigh: 46, knee: 16, lift: 82, heel: 6, toe: 30, arm: 52, out: 7, elbow: 68, pump: 12 };

export const animations = [
  {
    name: 'Idle', duration: 4, plant: true,
    pose: t => add(breathe(t * 2), {
      Head: [0, 14 * (bump(t, .35, .16) - bump(t, .68, .16)), 0],
      Hips: [0, 0, 1.2 * wave(t)], Spine: [0, 0, -1.2 * wave(t)],
      UpperLegL: [0, 0, -1.2 * wave(t)], UpperLegR: [0, 0, -1.2 * wave(t)],
      blink: bump(t, .2, .025) + bump(t, .74, .025),
    }),
  },
  {
    name: 'Walk', duration: 1, travel: true,
    pose: t => add(stride(t, 'L', WALK), stride((t + .5) % 1, 'R', WALK), {
      Hips: [2, -6 * wave(t), 2 * wave(t, .25)], Spine: [1, 11 * wave(t), -2.5 * wave(t, .25)],
      Head: [-2 + 1.5 * wave(2 * t), -5 * wave(t), 0],
    }),
  },
  {
    name: 'Run', duration: .6, travel: true,
    pose: t => add(stride(t, 'L', RUN), stride((t + .5) % 1, 'R', RUN), {
      Hips: [9, -9 * wave(t), 0], Spine: [7, 18 * wave(t), 0], Head: [-12 + 3 * wave(2 * t), -9 * wave(t), 0],
      air: .42 * (bump(t, .27, .17) + bump(t, .77, .17)), mouth: [1.1, 1.25],
    }),
  },
  {
    name: 'Flee', duration: .5, travel: true,               // running away, arms in the air
    pose: t => add(stride(t, 'L', RUN), stride((t + .5) % 1, 'R', RUN), {
      Hips: [6, -9 * wave(t), 0], Spine: [2, 16 * wave(t), 0], Head: [-8, -9 * wave(t), 0], UpperArmL: [-150, 0, 18], UpperArmR: [-150, 0, -18], LowerArmL: [50, 0, 0], LowerArmR: [50, 0, 0],
      air: .42 * (bump(t, .27, .17) + bump(t, .77, .17)), shock: 1,
    }),
  },
  {
    name: 'Jump', duration: 1.7, plant: true,
    pose: (() => {
      const stand = breathe(0);
      const load = { ...crouch(.9), Hips: [22, 0, 0], Spine: [14, 0, 0], Head: [-26, 0, 0],
        UpperArmL: [58, 0, 10], UpperArmR: [58, 0, -10], LowerArmL: [-12, 0, 0], LowerArmR: [-12, 0, 0] };
      const launch = { Hips: [-4, 0, 0], Spine: [-5, 0, 0], Head: [-10, 0, 0], air: .25, FootL: [42, 0, 0], FootR: [42, 0, 0],
        UpperArmL: [-158, 0, 12], UpperArmR: [-158, 0, -12], LowerArmL: [-10, 0, 0], LowerArmR: [-10, 0, 0], mouth: [1, 1.5] };
      const peak = { ...crouch(.75), FootL: [12, 0, 0], FootR: [12, 0, 0], Spine: [8, 0, 0], air: 1.9,
        UpperArmL: [-150, 0, 32], UpperArmR: [-150, 0, -32], LowerArmL: [-24, 0, 0], LowerArmR: [-24, 0, 0], mouth: [1.1, 1.7] };
      const fall = { ...crouch(.12), Spine: [4, 0, 0], Head: [10, 0, 0], air: .15,
        UpperArmL: [-60, 0, 62], UpperArmR: [-60, 0, -62], LowerArmL: [-18, 0, 0], LowerArmR: [-18, 0, 0] };
      const land = { ...crouch(1), Hips: [20, 0, 0], Spine: [16, 0, 0], Head: [-18, 0, 0], blink: 1,
        UpperArmL: [-22, 0, 34], UpperArmR: [-22, 0, -34], LowerArmL: [-26, 0, 0], LowerArmR: [-26, 0, 0] };
      return keys([[0, stand], [.2, load], [.26, load], [.34, launch, ease.in], [.5, peak, ease.out],
        [.64, fall, ease.in], [.72, land, ease.out], [.77, land], [1, stand]]);
    })(),
  },
  {
    name: 'Wave', duration: 2.6, plant: true,
    pose: t => {
      const up = keys([[0, {}], [.2, { air: 1 }, ease.back], [.78, { air: 1 }], [1, {}]])(t).air ?? 0;
      const w = up * wave(t * 4);
      return add(breathe(t), {
        UpperArmR: [0, 0, -146 * up + 5 * w], LowerArmR: [0, 0, 8 * up + 27 * w], HandR: [0, 0, 12 * up * wave(t * 4, -.1)],
        Hips: [0, 0, -2 * up], Spine: [0, -5 * up, -4 * up], Head: [-3 * up, -4 * up, 8 * up + 2 * w],
        UpperLegL: [0, 0, 2 * up], UpperLegR: [0, 0, 2 * up],
        blink: bump(t, .5, .035), mouth: [1 + .2 * up, 1 + .4 * up],
      });
    },
  },
  {
    name: 'Dance', duration: 2, plant: true,
    pose: t => {
      const beat = .5 - .5 * Math.cos(t * 4 * Math.PI * 2);           // four bounces
      const s = wave(t), q = wave(t * 2), l = Math.max(0, s), r = Math.max(0, -s);
      return add(crouch(.1 + .24 * beat), {
        Hips: [4, 16 * s, 7 * q], Spine: [3 + 4 * beat, -24 * s, -10 * q], Head: [-4 + 9 * beat, 12 * s, 6 * q],
        UpperLegL: [0, 0, 5 - 14 * q], UpperLegR: [0, 0, -5 - 14 * q],
        UpperArmL: [-35 - 115 * l, 0, 16 + 12 * l], LowerArmL: [-80 + 45 * l - 14 * beat, 0, 0],
        UpperArmR: [-35 - 115 * r, 0, -16 - 12 * r], LowerArmR: [-80 + 45 * r - 14 * beat, 0, 0],
        blink: bump(t, .5, .05), mouth: [1.15, 1.2 + .5 * beat],
      });
    },
  },
  {
    name: 'Float', duration: 1.6, free: true,               // weightless, arms and legs paddling
    pose: t => ({
      Hips: [-8 + 6 * wave(t), 8 * wave(t, .2), 5 * wave(t)], Spine: [-6 + 5 * wave(t, .3), -12 * wave(t, .1), 6 * wave(t, .15)],
      Head: [-6 + 8 * wave(t, .4), 14 * wave(t, .05), 6 * wave(t)],
      UpperArmL: [-40 + 46 * wave(t), 0, 74 + 26 * wave(t, .25)], LowerArmL: [-34 + 22 * wave(t, -.15), 0, 0],
      UpperArmR: [-40 + 46 * wave(t, .5), 0, -74 - 26 * wave(t, .7)], LowerArmR: [-34 + 22 * wave(t, .35), 0, 0],
      UpperLegL: [-28 + 34 * wave(t, .5), 0, 12], LowerLegL: [44 + 26 * wave(t, .3), 0, 0], FootL: [20, 0, 0],
      UpperLegR: [-28 + 34 * wave(t), 0, -12], LowerLegR: [44 + 26 * wave(t, .8), 0, 0], FootR: [20, 0, 0],
      shock: 1,
    }),
  },

  // ---- acting for the Huss story ----
  {
    name: 'Huss', duration: .6, plant: true,                // wind up, then shout through cupped hands
    pose: t => {
      const k = bump(t, .42, .34), load = bump(t, .02, .2) + bump(t, 1.02, .2);
      return add(crouch(.1 + .16 * k), {
        Hips: [7 * k - 3 * load, 0, 0], Spine: [13 * k - 9 * load, 0, 0], Head: [-10 * k - 6 * load, 0, 3 * wave(t)],
        UpperArmL: [-96 + 8 * load, -34, 30], LowerArmL: [-92, 0, 0], UpperArmR: [-96 + 8 * load, 34, -30], LowerArmR: [-92, 0, 0],
        mouth: [.95 + .25 * k, .8 + 1.3 * k], blink: .9 * k,
      });
    },
  },
  {
    name: 'Cheer', duration: .8, plant: true,
    pose: t => {
      const up = bump(t, .5, .32), dip = bump(t, 0, .2) + bump(t, 1, .2), s = wave(t);
      return add(crouch(.45 * dip), {
        air: 1.05 * up, Spine: [-5 * up + 9 * dip, 6 * s, 0], Head: [-9 * up, 0, 5 * s],
        UpperArmL: [-155 - 14 * up, 0, 22 + 12 * s], UpperArmR: [-155 - 14 * up, 0, -22 + 12 * s], LowerArmL: [-22 - 26 * dip, 0, 0], LowerArmR: [-22 - 26 * dip, 0, 0],
        mouth: [1.15, 1.5 + .4 * up],
      });
    },
  },
  {
    name: 'Sad', duration: 3, plant: true,
    pose: t => add(breathe(t), crouch(.06), {
      Hips: [3, 0, 1.5 * wave(t)], Spine: [15 + 2 * wave(t), 0, 0], Head: [13 + 2 * wave(t, .1), 9 * wave(t), 0],
      UpperArmL: [-14, 0, -2], UpperArmR: [-14, 0, 2], blink: .3 + .7 * bump(t, .5, .06), mouth: [.8, -.75],
    }),
  },
  {
    name: 'Shy', duration: 1.8, plant: true,                // fidgeting hands, knees in, looking away
    pose: t => add(crouch(.1), {
      Hips: [0, 14 * wave(t), 0], Spine: [9, 10 * wave(t, -.05), 0], Head: [9, 24 + 8 * wave(t, .1), -7],
      UpperArmL: [-34, -38, -4], LowerArmL: [-62 + 7 * wave(t * 3), 0, 0], UpperArmR: [-34, 38, 4], LowerArmR: [-62 - 7 * wave(t * 3), 0, 0],
      UpperLegL: [0, 0, -4], UpperLegR: [0, 0, 4], blink: .15 + bump(t, .3, .05) + bump(t, .8, .05), mouth: [.5, -.45],
    }),
  },
  {
    name: 'Proud', duration: 2, plant: true,                // fists on hips, chin up
    pose: t => add(breathe(t), {
      Spine: [-7, 0, 1.5 * wave(t)], Head: [-5, 8 * wave(t), 5 * wave(t, .1)], UpperArmL: [20, 20, 42], UpperArmR: [20, -20, -42],
      LowerArmL: [-20, 0, -92], LowerArmR: [-20, 0, 92], UpperLegL: [0, 0, 9], UpperLegR: [0, 0, -9], mouth: [1.15, 1.05], blink: bump(t, .7, .05),
    }),
  },
  {
    name: 'Panic', duration: .5, plant: true,               // hands on cheeks, shaking
    pose: t => add(crouch(.14), {
      Spine: [-5, 5 * wave(t), 2 * wave(t * 2)], Head: [-5, 9 * wave(t), 0],
      UpperArmL: [-100, -14, 38], UpperArmR: [-100, 14, -38], LowerArmL: [-118, 0, 0], LowerArmR: [-118, 0, 0], shock: 1,
    }),
  },
  {
    name: 'Speech', duration: 1.2, plant: true,             // one arm punching the air
    pose: t => {
      const k = bump(t, .3, .3), j = bump(t, .8, .25);
      return add(breathe(t), { Spine: [6 * k, -9 * k + 6 * j, 0], Head: [-5 * k, 7 * wave(t), 0], UpperArmR: [-150 + 32 * k, 0, -16], LowerArmR: [-58 + 46 * k, 0, 0],
        UpperArmL: [-36 - 22 * j, 0, 10], LowerArmL: [-62, 0, 0], mouth: [1, .6 + 1.3 * k + 1.1 * j] });
    },
  },
  {
    name: 'Bite', duration: 1, plant: true,                 // slice held in both hands up to the mouth
    pose: t => {
      const k = bump(t, .5, .5);
      return add(breathe(t), { Spine: [5 * k, 0, 0], Head: [9 * k, 0, 0], UpperArmL: [-62 - 9 * k, -30, 4], UpperArmR: [-62 - 9 * k, 30, -4],
        LowerArmL: [-66 - 14 * k, 0, 0], LowerArmR: [-66 - 14 * k, 0, 0], mouth: [1, .5 + 1.2 * (1 - k)], blink: k });
    },
  },

  // ---- acting for the hammer story ----
  {
    name: 'Pull', duration: .9, plant: true,                // both fists on a handle, heaving
    pose: t => {
      const k = .5 + .5 * wave(t), j = wave(t * 6) * 2;
      return add(crouch(.34 + .2 * k), { Hips: [14 - 12 * k, 0, 0], Spine: [16 - 20 * k, j, 0], Head: [-8 + 12 * k, 0, j],
        UpperArmL: [-62 + 12 * k, -36, 4], UpperArmR: [-62 + 12 * k, 36, -4], LowerArmL: [-22 + 14 * k, 0, 0], LowerArmR: [-22 + 14 * k, 0, 0],
        UpperLegL: [0, 0, 10], UpperLegR: [0, 0, -10], blink: .75 + .2 * k, mouth: [1.1, .45] });
    },
  },
  {
    name: 'Raise', duration: 2, plant: true,                // trophy in the right hand, other fist out
    pose: t => add(breathe(t), {
      Spine: [-7, -8 + 3 * wave(t), 5], Head: [-9, 4 * wave(t), 5], UpperArmR: [-8, 0, -158 + 5 * wave(t * 2)], LowerArmR: [-6, 0, 0],
      UpperArmL: [-28, 0, 44 + 4 * wave(t * 2)], LowerArmL: [-52, 0, 0], UpperLegL: [0, 0, 11], UpperLegR: [0, 0, -11], mouth: [1.2, 1.55], blink: bump(t, .6, .05),
    }),
  },
  {
    name: 'Show', duration: 2, plant: true,                 // holding a small thing out and staring at it
    pose: t => add(breathe(t), { Spine: [3, 0, 0], Head: [13, -7, 0], UpperArmR: [-74, 20, -3], LowerArmR: [-26, 0, 0], UpperArmL: [-6, 0, 3],
      mouth: [.55, -.35], blink: .25 + bump(t, .25, .04) + bump(t, .36, .04) + bump(t, .8, .04) }),
  },
  {
    name: 'Laugh', duration: .5, plant: true,
    pose: t => { const k = .5 + .5 * wave(t); return add(crouch(.1 + .07 * k), { Hips: [6, 0, 0], Spine: [4 + 11 * k, 0, 3], Head: [-16 + 10 * k, 0, 5],
      UpperArmL: [-46, -42, 0], LowerArmL: [-74, 0, 0], UpperArmR: [-88 - 10 * k, 0, -10], LowerArmR: [-12, 0, 0], blink: 1, mouth: [1.3, 1.6 + .6 * k] }); },
  },
  {
    name: 'Hug', duration: 2, plant: true,                  // arms wide around someone on each side
    pose: t => add(breathe(t), { Spine: [3, 5 * wave(t), 3 * wave(t)], Head: [4, 8 * wave(t), 5 * wave(t)], UpperArmL: [-32, 0, 62 + 3 * wave(t)], UpperArmR: [-32, 0, -62 - 3 * wave(t)], LowerArmL: [-34, 0, 0], LowerArmR: [-34, 0, 0], mouth: [1.2, 1.1], blink: 1 }),
  },
  {
    name: 'Swing', duration: .7, plant: true,               // overhead wind-up, smash, hold
    pose: keys([[0, { ...crouch(.15), Spine: [-14, 0, 0], Hips: [-5, 0, 0], UpperArmL: [-168, -14, 6], UpperArmR: [-168, 14, -6], LowerArmL: [-34, 0, 0], LowerArmR: [-34, 0, 0], mouth: [1.1, 1.6] }],
      [.3, { ...crouch(.28), Spine: [-22, 0, 0], Hips: [-8, 0, 0], UpperArmL: [-182, -14, 6], UpperArmR: [-182, 14, -6], LowerArmL: [-46, 0, 0], LowerArmR: [-46, 0, 0], mouth: [1.2, 1.9] }],
      [.5, { ...crouch(.62), Spine: [30, 0, 0], Hips: [20, 0, 0], Head: [-26, 0, 0], UpperArmL: [-58, -14, 4], UpperArmR: [-58, 14, -4], LowerArmL: [-6, 0, 0], LowerArmR: [-6, 0, 0], mouth: [1.2, 1.9] }, ease.in],
      [1, { ...crouch(.5), Spine: [25, 0, 0], Hips: [18, 0, 0], Head: [-22, 0, 0], UpperArmL: [-55, -14, 4], UpperArmR: [-55, 14, -4], LowerArmL: [-6, 0, 0], LowerArmR: [-6, 0, 0], mouth: [1.2, 1.5] }]]),
  },
  {
    name: 'Hit', duration: .5, plant: true,                 // one-handed tap
    pose: keys([[0, { Spine: [-8, 0, 0], UpperArmR: [-150, 0, -8], LowerArmR: [-40, 0, 0], UpperArmL: [-20, 0, 24], mouth: [.8, .6] }], [.45, { Spine: [-10, 0, 0], UpperArmR: [-165, 0, -8], LowerArmR: [-50, 0, 0], UpperArmL: [-24, 0, 28], mouth: [.8, .6] }],
      [.7, { ...crouch(.2), Spine: [18, 0, 0], UpperArmR: [-78, 0, -4], LowerArmR: [-8, 0, 0], UpperArmL: [14, 0, 24], mouth: [.8, .6] }, ease.in], [1, { ...crouch(.16), Spine: [14, 0, 0], UpperArmR: [-82, 0, -4], LowerArmR: [-8, 0, 0], UpperArmL: [10, 0, 24], mouth: [.8, .6] }]]),
  },
  {
    name: 'Blast', duration: .6, plant: true,               // weapon aimed up at the enemy, recoiling
    pose: t => add(crouch(.28), { Hips: [6, 0, 0], Spine: [9 + 2 * wave(t * 2), 0, 2 * wave(t * 3)], Head: [-16, 0, 0], UpperLegL: [-16, 0, 6], UpperLegR: [18, 0, -6],
      UpperArmL: [24, 0, 42], UpperArmR: [-146 + 4 * wave(t * 3), 0, -16], LowerArmL: [-30, 0, 0], LowerArmR: [-10, 0, 0], mouth: [1.2, 1.8] }),
  },
  {
    name: 'Stomp', duration: 1.5, travel: true,             // slow, heavy, arms out
    pose: t => add(stride(t, 'L', { ...WALK, thigh: 31, lift: 56, arm: 26, out: 20, elbow: 34, lean: 0 }), stride((t + .5) % 1, 'R', { ...WALK, thigh: 31, lift: 56, arm: 26, out: 20, elbow: 34, lean: 0 }),
      { Hips: [6, -9 * wave(t), 6 * wave(t, .25)], Spine: [10, 14 * wave(t), -7 * wave(t, .25)], Head: [-4, -5 * wave(t), 0], mouth: [1.1, 1.3] }),
  },
  {
    name: 'Roar', duration: 1.2, plant: true,
    pose: t => add(crouch(.22), { Hips: [-4, 0, 0], Spine: [-15 + 2 * wave(t * 6), 0, 0], Head: [-14, 7 * wave(t * 3), 0], UpperArmL: [-52, 0, 72 + 4 * wave(t * 5)], UpperArmR: [-52, 0, -72 - 4 * wave(t * 5)],
      LowerArmL: [-88, 0, 0], LowerArmR: [-88, 0, 0], UpperLegL: [0, 0, 12], UpperLegR: [0, 0, -12], mouth: [1.35, 2.4] }),
  },
  {
    name: 'Chomp', duration: .32, plant: true,
    pose: t => add(crouch(.15), { Spine: [8, 0, 0], Head: [-6 + 9 * wave(t), 0, 0], UpperArmL: [-70, -34, 0], UpperArmR: [-70, 34, 0], LowerArmL: [-84, 0, 0], LowerArmR: [-84, 0, 0], UpperLegL: [0, 0, 10], UpperLegR: [0, 0, -10], mouth: [1.2, 1.3 + 1.2 * wave(t)] }),
  },
  {
    name: 'Reach', duration: .7, plant: true,               // grabbing upwards, pushing to the front
    pose: t => add(crouch(.1 + .08 * wave(t * 2)), { Spine: [12, 7 * wave(t), 0], Head: [-20, 0, 5 * wave(t)], UpperArmL: [-136 + 16 * wave(t), 0, 8], UpperArmR: [-136 - 16 * wave(t), 0, -8],
      LowerArmL: [-16 + 12 * wave(t, .2), 0, 0], LowerArmR: [-16 - 12 * wave(t, .2), 0, 0], mouth: [1.15, 1.6] }),
  },
  // ---- the flood story ----
  {
    name: 'Climb', duration: .7, free: true,                // hand over hand up a wall
    pose: t => ({
      Hips: [6, 0, 6 * wave(t)], Spine: [4, 8 * wave(t), 0], Head: [-26, 0, 0],
      UpperArmL: [-128 + 34 * wave(t), 0, 12], LowerArmL: [-28 - 26 * wave(t), 0, 0], UpperArmR: [-128 - 34 * wave(t), 0, -12], LowerArmR: [-28 + 26 * wave(t), 0, 0],
      UpperLegL: [-46 + 30 * wave(t), 0, 14], LowerLegL: [66 - 20 * wave(t), 0, 0], UpperLegR: [-46 - 30 * wave(t), 0, -14], LowerLegR: [66 + 20 * wave(t), 0, 0], mouth: [.7, .8],
    }),
  },
  {
    name: 'Swim', duration: 1.1, free: true,                // stuck in deep money, both arms waving for help
    pose: t => ({
      Spine: [3, 9 * wave(t), 6 * wave(t, .2)], Head: [-16, 0, 7 * wave(t)],
      UpperArmL: [-20, 0, 128 + 24 * wave(t)], UpperArmR: [-20, 0, -128 + 24 * wave(t)], LowerArmL: [-22 + 14 * wave(t, .3), 0, 0], LowerArmR: [-22 - 14 * wave(t, .3), 0, 0], mouth: [1.15, 1.7], shock: 1,
    }),
  },
];
