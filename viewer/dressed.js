// A worn creature in two coats, the one it wears and the one its pelt.js says (bodies/pelt.js), from the same places in the same light.
//   bro-headless viewer/bare viewer/dressed.js -- <creature> <out> <act> <what>...          <out>_00.png ... in pairs: as it is worn, then as pelt.js has it
//   (first, and after any change to it: body 500 viewer/growpelt.js <creature>)
//   ... viewer/dressedcost.js -- <creature> cost <act> <what>...                            what a frame of each costs, and no pictures
//   <what>: <rest or s>[:<bone>[:<how high the picture is, m>[:<x,y,z: from which way>]]]        rest:head:0.45:1,0.2,1
import { gone } from './gone.js';
import { furred } from '../lib/look/furred.js';
import { pelted } from '../lib/look/pelt.js';
import { kept } from '../bodies/kept.js';
import { heldBy } from '../bodies/plain.js';
import { HOME } from '../tools/home.js';
const fs = require('fs'), [name, out, act, ...whats] = scriptArgs, costs = out === 'cost', scene = document.querySelector('canvas').getContext('scene'), FOV = 24, unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const sun = scene.createLight({ type: 'directional', direction: [-0.55, -0.62, -0.38], color: [1, 0.96, 0.9], intensity: 100000, castsShadow: true }); scene.setAtmosphere({ groundAlbedo: [0.3, 0.3, 0.3] }); scene.setExposure({ mode: 'fixed', ev: 14.3 }); scene.setMSAA(8);
scene.createMesh({ name: 'floor', mesh: 'plane', halfW: 200, halfD: 200, color: '#8d8880', roughness: 0.95 });

/** The creature with its skin, eyes and lids as it wears them and no coat, and that of its pelt.js over it. */
function dressed() {
    const d = furred(scene, `${HOME}/viewer/worn`, name, { shells: 0 }), about = JSON.parse(fs.readFileSync(`${HOME}/viewer/worn/${name}.json`, 'utf8')), names = about.bones.map(([b]) => b);
    const { look, coat } = kept(`${name}_pelt`, [`creatures/${name}/pelt.js`, `creatures/${name}/coat.js`, 'bodies/pelt.js', `viewer/worn/${name}.json`], () => { throw new Error(`DRESSED FAIL: ${name}'s pelt is not grown yet as it is said now: body 500 viewer/growpelt.js ${name}`); });
    console.log(`DRESSED ${name} by its pelt.js: ${coat.count} cards`);
    const node = pelted(scene, coat, heldBy(names.length)(coat.W, coat.B), look), M = new Float32Array(16 * names.length);
    return { ...d, pose(at, ...more) { d.pose(at, ...more); for (const [i, [, r]] of about.bones.entries()) for (let k = 0; k < 3; k++) { const o = 16 * i, x = at[o + k], y = at[o + 4 + k], z = at[o + 8 + k]; M[o + k] = x; M[o + 4 + k] = y; M[o + 8 + k] = z; M[o + 12 + k] = at[o + 12 + k] - x * r[0] - y * r[1] - z * r[2]; M[o + 15] = 1; } node.setSkinningMatrices(M); },
        move(x, y, z, yaw = 0) { d.move(x, y, z, yaw); node.setPosition(x, y, z); node.setRotation(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); }, destroy() { d.destroy(); node.destroy(); } };
}
let shot = 0; const told = document.body.appendChild(document.createElement('div')); told.style.cssText = 'position:fixed;left:14px;top:10px;font:600 26px sans-serif;color:#fff;background:#0009;padding:2px 10px;border-radius:5px';
for (const which of ['as it is worn', 'pelt.js']) {
    const worn = which === 'pelt.js' ? dressed() : furred(scene, `${HOME}/viewer/worn`, name), g = gone(scene, HOME, act, undefined, undefined, undefined, 1, 1, worn), rest = new Float32Array(16 * g.names.length); g.names.forEach((n, i) => { for (const k of [0, 5, 10, 15]) rest[16 * i + k] = 1; rest.set(g.rest(n), 16 * i + 12); });
    if (which !== 'pelt.js') console.log(`DRESSED ${name} as it is worn: ${worn.strands} cards`);
    whats.forEach((what, i) => {
        const [when, bone = 'chest', high = '1.1', from = '0.75,0.25,0.75'] = what.split(':'), t = Number(when), stand = () => (when === 'rest' ? g.stand(rest) : g.draw(t)), at = when === 'rest' ? g.rest(bone) : g.carried(bone)(t, g.rest(bone)).at, far = Number(high) / 2 / Math.tan(FOV * Math.PI / 360), yaw = when === 'rest' ? 0 : g.where(t)[3] ?? 0, [x, y, z] = unit(from.split(',').map(Number)), way = [x * Math.cos(yaw) + z * Math.sin(yaw), y, z * Math.cos(yaw) - x * Math.sin(yaw)];
        sun.direction = unit([-way[0] - 0.7 * way[2], -Math.max(0.5, way[1] + 0.35), -way[2] + 0.7 * way[0]]); const aim = bone === 'chest' ? [at[0], at[1] - 0.12, at[2]] : at;
        scene.setCamera({ eye: aim.map((v, e) => v + far * way[e]), target: aim, fov: FOV, near: 0.03 * far, far: 400 }); for (const u of [0.1, 0.05, 0]) { if (when === 'rest') stand(); else g.draw(Math.max(0, t - u)); advanceTime(17); }
        if (costs) { const m = perf.measure({ frames: 90, warm: 20, step: stand, stepMs: 1000 / 60, kernels: true }), mid = (v) => (typeof v === 'number' ? v : v?.mean ?? v?.median ?? v?.p50 ?? NaN); console.log(`DRESSED COST ${which}, ${what}: drawn ${mid(m.gpu).toFixed(2)} ms, carried ${mid(m.kernels).toFixed(2)} ms, all ${mid(m.total).toFixed(2)} ms a frame`); return; }
        for (let k = 0; k < 12; k++) { stand(); advanceTime(17); } told.textContent = `${which}, ${when === 'rest' ? 'at rest' : `${act} ${when}`}`; perf.settle(); screenshot(`${out}_${String(2 * i + (which === 'pelt.js' ? 1 : 0)).padStart(2, '0')}.png`); shot++;
    });
    g.leave(); worn.destroy();
}
console.log(`DRESSED ${shot} pictures`);
