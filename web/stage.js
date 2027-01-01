// The set: renderer, lights, studded baseplate, camera and the animated character.
// The viewer page and the video renderer both use this, so they always match.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from './vendor/jsm/controls/OrbitControls.js';
import { compile } from './rig.js';
import { animations } from './animations.js';

const SKY = 0x8fd3ff, PLATE = 0x3f9e4d;

export async function createStage(canvas, model = './models/character.glb') {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 20, 46);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa8c9a0, 1.9));
  const sun = new THREE.DirectionalLight(0xfff3dc, 2.5);
  sun.position.set(6, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 30 });
  sun.shadow.bias = -.0004;
  sun.shadow.normalBias = .03;
  scene.add(sun);

  // studs are one per stud; their tops sit at y = 0, where the shoes land
  const N = 72, green = new THREE.MeshStandardMaterial({ color: PLATE, roughness: .6 });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(140, 140).rotateX(-Math.PI / 2), green);
  plate.position.y = -.14;
  const studs = new THREE.InstancedMesh(new THREE.CylinderGeometry(.29, .3, .14, 18).translate(0, -.07, 0), green, N * N);
  const m = new THREE.Matrix4();
  for (let i = 0; i < N * N; i++) studs.setMatrixAt(i, m.makeTranslation(i % N - N / 2 + .5, 0, Math.floor(i / N) - N / 2 + .5));
  plate.receiveShadow = studs.receiveShadow = true;
  scene.add(plate, studs);

  const character = (await new GLTFLoader().loadAsync(model)).scene;
  character.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  scene.add(character);

  const mixer = new THREE.AnimationMixer(character);
  const clips = animations.map(d => compile(character, d));
  const actions = Object.fromEntries(clips.map(c => [c.name, mixer.clipAction(c)]));

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 120);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, enablePan: false, maxPolarAngle: 1.55, minDistance: 7, maxDistance: 30 });
  const ANGLES = { front: [0, .12], hero: [.55, .16], side: [1.571, .1], back: [3.142, .16] };
  let angle = 'hero';
  const setCamera = name => {
    const [yaw, pitch] = ANGLES[angle = name] ?? ANGLES.hero, d = 17.5 * Math.max(1, .8 / camera.aspect);
    controls.target.set(0, 3.35, 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(d).add(controls.target);
    controls.update();
  };

  let current, offset = 0, speed = 0;
  const stage = {
    character, clips, camera, angles: Object.keys(ANGLES),
    get clip() { return current?.getClip(); },
    get time() { return current?.time ?? 0; },
    play(name, fade = .25) {
      const next = actions[name];
      if (!next) throw new Error(`No animation called "${name}". Available: ${Object.keys(actions).join(', ')}`);
      if (next === current) return;
      next.reset().setEffectiveWeight(1).play();
      if (current && fade) next.crossFadeFrom(current, fade, false); else current?.stop();
      current = next;
    },
    step(dt) {                                       // advance by dt seconds
      mixer.update(dt);
      speed += ((stage.clip?.userData.speed ?? 0) - speed) * (1 - Math.exp(-dt * 14));
      offset = (offset + speed * dt) % 1;
      studs.position.z = -offset;
    },
    seek(t) {                                        // jump to a time in the current clip
      for (const a of Object.values(actions)) if (a !== current) a.stop();
      current.stopFading().setEffectiveWeight(1).time = t;
      mixer.update(0);
    },
    settle() { speed = stage.clip.userData.speed; },  // skip the floor's speed-up
    setCamera,
    resize(w, h, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      setCamera(angle);
    },
    draw() { controls.update(); renderer.render(scene, camera); },
  };
  return stage;
}
