// A creature of pieces (an insect, a spider, a bird) as it stands made, no act worked out: the whole of it, its head from near by, its side, its back.
//   bro-headless viewer/bare viewer/stood.js -- <home> <out dir> <names with commas> [nearer]
import { pieces } from './pieces.js';
import { BUG } from '../bodies/bugs.js';
import { FLIER } from '../bodies/flies.js';
import { BIRD } from '../bodies/birds.js';
const fs = require('fs'), [home, out, which, near = '1'] = scriptArgs, scene = document.querySelector('canvas').getContext('scene'), hook = fs.readFileSync(`${home}/viewer/piece.bk`, 'utf8'); let k = 0;
scene.createLight({ type: 'directional', direction: [-0.7, -0.6, -0.4], color: [1, 0.96, 0.9], intensity: 100000, castsShadow: true }); scene.setAtmosphere({ groundAlbedo: [0.3, 0.3, 0.3] }); scene.setExposure({ mode: 'fixed', ev: 14.3 }); scene.setMSAA(8);
for (const name of which.split(',')) {
    const began = Date.now(), body = (BUG[name] ?? FLIER[name] ?? BIRD[name])(), it = pieces(scene, body, hook), at = new Float32Array(16 * body.bones.length), P = body.positions, lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
    // (A bird is made with its eyes shut and its wings apart from it: those are left out.)
    const gone = (i) => { for (let b = i; b >= 0; b = body.bones[b].parent) if (/^(lid|under)[+-]|wing|^(upper|fore|hand|arm|cover)/.test(body.bones[b].name) && BIRD[name]) return true; return false; };
    body.bones.forEach((b, i) => { for (let e = 0; e < 4; e++) at[16 * i + 5 * e] = e < 3 && gone(i) ? 1e-5 : 1; at.set(b.at, 16 * i + 12); }); it.pose(at);
    const h = body.bones.findIndex((b) => b.name === 'head'), head = h < 0 ? body.bones[0].name : 'head', on = h < 0 ? 0 : h, box = (test) => { lo.fill(9e9); hi.fill(-9e9); for (let i = 0; i < P.length / 3; i++) if (test(i)) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P[3 * i + a]); hi[a] = Math.max(hi[a], P[3 * i + a]); } return { at: lo.map((v, a) => (v + hi[a]) / 2), size: Math.max(...hi.map((v, a) => v - lo[a])) }; };
    const all = box(() => true), body_ = box((i) => body.kind[i] < 3 && !gone(body.bone[i])), face = box((i) => body.bone[i] === on && body.kind[i] < 3);
    for (const [turn, up, of, much] of [[0.75, 0.28, body_, 1.05], [0.5, 0.12, face, 1.25], [1.45, 0.1, face, 1.5], [2.4, 0.75, body_, 0.8]]) {
        const d = much * of.size / Number(near) / (2 * Math.tan(12 * Math.PI / 180)), c = Math.cos(up);
        scene.setCamera({ eye: [of.at[0] + d * c * Math.sin(turn), of.at[1] + d * Math.sin(up), of.at[2] + d * c * Math.cos(turn)], target: of.at, fov: 24, near: 0.05 * d, far: 400 }); for (let i = 0; i < 3; i++) advanceTime(17); perf.settle(); screenshot(`${out}/e_${String(k++).padStart(2, '0')}.png`);
    }
    console.log(`STOOD ${name}: ${it.count} places, ${all.size.toFixed(2)} m, its ${head} ${face.size.toFixed(2)} m, ${Date.now() - began} ms`); it.destroy();
}
console.log('STOOD done');
