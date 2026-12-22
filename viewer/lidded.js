// One eye of each of some creatures, very near, as they stand where they were made: from before it and from its side, open, half shut and shut.
//   bro-headless viewer/bare viewer/lidded.js -- <home> <out dir> <skins with commas> [how many eyes wide a picture is, 9]
// (No act is worked out for it, so it takes a few seconds for each.)
import { furred } from '../lib/look/furred.js';
import { eyes } from '../lib/look/life.js';
const fs = require('fs'), [home, out, which, across = '9'] = scriptArgs, scene = document.querySelector('canvas').getContext('scene'); let k = 0;
scene.createLight({ type: 'directional', direction: [-0.75, -0.55, -0.35], color: [1, 0.96, 0.9], intensity: 100000, castsShadow: true }); scene.setAtmosphere({ groundAlbedo: [0.3, 0.3, 0.3] }); scene.setExposure({ mode: 'fixed', ev: 14.3 }); scene.setMSAA(8);
for (const name of which.split(',')) {
    const J = JSON.parse(fs.readFileSync(`${home}/viewer/worn/${name}.json`, 'utf8')), it = furred(scene, `${home}/viewer/worn`, name), at = new Float32Array(16 * J.bones.length); J.bones.forEach(([, p], i) => { for (let e = 0; e < 4; e++) at[16 * i + 5 * e] = 1; at.set(p, 16 * i + 12); });
    const [x, y, z, r] = eyes((() => { const raw = fs.readFileSync(`${home}/viewer/worn/${name}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), L = {}; let from = 0; for (const [n, [kind, long]] of Object.entries(J.lists)) { L[n] = new globalThis[kind](all, from, long); from += 4 * long; } return L; })()).at;
    if (!(r > 0.001)) { console.log(`LIDDED - ${name}: no eye found`); it.destroy(); continue; }
    for (const [turn, lid] of [[0.55, 0], [1.35, 0], [1.35, 0.5], [1.35, 1]]) {
        const d = Number(across) * r / (2 * Math.tan(12 * Math.PI / 180)); it.pose(at, null, undefined, 0, { lid, gaze: [0, 0], breath: 0 });
        scene.setCamera({ eye: [x + d * Math.sin(turn), y + 0.12 * d, z + d * Math.cos(turn)], target: [x, y, z], fov: 24, near: 0.02 * d, far: 400 }); for (let i = 0; i < 4; i++) advanceTime(17); perf.settle(); screenshot(`${out}/e_${String(k++).padStart(2, '0')}.png`);
    }
    console.log(`LIDDED ${name}: an eye of ${(1000 * r).toFixed(0)} mm`); it.destroy();
}
console.log('LIDDED done');
