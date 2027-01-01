// Writes out/character-animated.glb: the model with every Three.js clip baked in.
// Opens in Blender and in most game engines.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { openStudio } from './browser.mjs';
const studio = await openStudio();
try {
  const data = await studio.page.evaluate(async () => {
    const { GLTFExporter } = await import('./vendor/jsm/exporters/GLTFExporter.js');
    const { character, clips } = studio.stage;
    const buf = await new GLTFExporter().parseAsync(character, { binary: true, animations: clips, onlyVisible: false });
    const url = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(new Blob([buf])); });
    return url.split(',')[1];
  });
  const out = fileURLToPath(new URL('../out/character-animated.glb', import.meta.url));
  await writeFile(out, Buffer.from(data, 'base64'));
  console.log('Saved', out);
} finally { await studio.close(); }
