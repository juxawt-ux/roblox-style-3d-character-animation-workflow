import { createStage } from './stage.js';

const $ = id => document.getElementById(id), canvas = $('view');
try {
  const stage = await createStage(canvas);
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, rate = 1, last = 0, capture = false;

  const press = (box, value) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.value === value));
  const choices = (box, list, pick) => {
    box.replaceChildren(...list.map(([value, label]) => Object.assign(document.createElement('button'), { value, textContent: label })));
    box.onclick = e => { const b = e.target.closest('button'); if (b) { press(box, b.value); pick(b.value); } };
  };
  const setPlaying = on => { playing = on; $('play').textContent = on ? 'Pause' : 'Play'; };
  const show = name => { stage.play(name); $('time').max = stage.clip.duration; };

  choices($('clips'), stage.clips.map(c => [c.name, c.name]), name => { show(name); setPlaying(true); });
  choices($('angles'), stage.angles.map(a => [a, a === 'hero' ? 'Angle' : a[0].toUpperCase() + a.slice(1)]), stage.setCamera);
  choices($('rates'), [['0.25', '¼×'], ['0.5', '½×'], ['1', '1×']], v => { rate = +v; });
  press($('angles'), 'hero'); press($('rates'), '1');
  const first = stage.clips.find(c => c.name.toLowerCase() === location.hash.slice(1)) ?? stage.clips[0];
  show(first.name); press($('clips'), first.name); setPlaying(playing);
  $('play').onclick = () => setPlaying(!playing);
  $('time').oninput = e => { setPlaying(false); stage.seek(+e.target.value); };

  const fit = () => capture || stage.resize(canvas.clientWidth, canvas.clientHeight, Math.min(devicePixelRatio, 2));
  const sizer = new ResizeObserver(fit); sizer.observe(canvas); fit();
  $('status').hidden = true;

  const loop = now => {
    if (capture) return;
    const dt = Math.min((now - last) / 1000, .1); last = now;
    if (playing) { stage.step(dt * rate); $('time').value = stage.time; }
    stage.draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // used by tools/render.mjs to draw exact frames
  window.studio = {
    stage,
    capture(w, h, angle) { capture = true; stage.resize(w, h, 1); stage.setCamera(angle); },
    frame(dt) { stage.step(dt); stage.draw(); return canvas.toDataURL('image/png'); },
  };
} catch (err) {
  console.error(err);
  $('status').textContent = `The 3D view could not start: ${err.message}`;
}
