// A creature that goes in worlds (one with a `game`), doing something, seen from somewhere, on plain ground:  tools/see.sh
//   see.js -- <creature> <out> <what>...      out_00.png ...
//   <what>: <doing>[@<s>[..<s>/<how many>]][:<part>[/<side>[/<how near>]]]      `walk@2..3/6:all/side` is six pictures of it walking, from 2 s to 3 s after it set off
//     doing: rest, a pace it has (walk, trot ...), `turn` (walking round to its left), a pose it takes, `cold` (its other colours)
//     part:  all, or a bone whose skin is to fill the picture (head, leg1.2, tail3); several with +
//     side:  three, side, right, front, back, top, low
import { creature } from "../lib/index.js";
import { HOME } from "../tools/home.js";
const fs = require('fs'), [name, out, ...whats] = scriptArgs, scene = document.querySelector('canvas').getContext('scene'), T0 = Date.now(), it = await creature(scene, name, { worn: `${HOME}/viewer/worn`, audio: false });
console.log(`SEE ${name} made in ${Date.now() - T0} ms`);
scene.createLight({ type: 'directional', direction: [-0.55, -0.62, -0.38], color: [1, 0.96, 0.9], intensity: 100000, castsShadow: true }); scene.setAtmosphere({ groundAlbedo: [0.34, 0.31, 0.25] }); scene.setExposure({ mode: 'fixed', ev: 14.3 }); scene.setMSAA(8);
scene.createMesh({ name: 'ground', mesh: 'plane', halfW: 60, halfD: 60, color: [0.30, 0.25, 0.19], roughness: 0.95 });
// Where each bone's skin is about it, as made: what a picture of it must hold.
const skin = it.kind.skins[0][0], about = JSON.parse(fs.readFileSync(`${HOME}/viewer/worn/${skin}.json`, 'utf8')), raw = fs.readFileSync(`${HOME}/viewer/worn/${skin}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), list = (k) => { let at = 0; for (const [n, [type, count]] of Object.entries(about.lists)) { if (n === k) return new ({ Float32Array, Uint32Array })[type](all, at, count); at += 4 * count; } return null; };
const P = list('skinP') ?? list('place'), wide = P === list('place') ? 4 : 3, B = list('skinB') ?? list('bone'), step = about.covered ? 3 : P.length / (about.count ?? P.length / 3), names = it.looks[0].drawn.names, boxes = names.map(() => [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]);
for (let v = 0; v * step < P.length; v++) { const [lo, hi] = boxes[B[4 * v]]; for (let e = 0; e < 3; e++) { const p = P[step * v + e]; if (p < lo[e]) lo[e] = p; if (p > hi[e]) hi[e] = p; } }
const SIDES = { three: [0.72, 0.34, 0.72], side: [1, 0.12, 0], right: [-1, 0.12, 0], front: [0.12, 0.16, 1], back: [0.55, 0.42, -0.85], top: [0.02, 1, 0.01], low: [0.8, 0.02, 0.5] };
const aim = (part, side, near) => {
    const which = part === 'all' ? names : names.filter((n) => part.split('+').some((p) => n === p || n.startsWith(`${p}.`))); if (!which.length) throw new Error(`SEE: ${name} has no ${part} (it has ${names.join(' ')})`);
    const d = SIDES[side] ?? SIDES.three, l = Math.hypot(...d), s = Math.sin(it.yaw), c = Math.cos(it.yaw), way = [(d[0] * c + d[2] * s) / l, d[1] / l, (-d[0] * s + d[2] * c) / l], up = side === 'top' ? [s, 0, c] : [0, 1, 0], unit = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], X = unit(cross(up, way)), Y = cross(way, X), axes = [X, Y, way];
    // (How far it reaches across the picture, up it, and toward the eye.)
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const n of which) { const i = names.indexOf(n), [a, b] = boxes[i], W = it.rig.boneWorld(it.looks[0].order[i]), r = it.looks[0].drawn.rest(n); if (a[0] > b[0]) continue; for (let k = 0; k < 8; k++) { const p = [0, 1, 2].map((e) => (k >> e & 1 ? b[e] : a[e]) - r[e]), w = [0, 1, 2].map((e) => W[12 + e] + W[e] * p[0] + W[4 + e] * p[1] + W[8 + e] * p[2]); axes.forEach((q, e) => { const v = q[0] * w[0] + q[1] * w[1] + q[2] * w[2]; if (v < lo[e]) lo[e] = v; if (v > hi[e]) hi[e] = v; }); } }
    const m = lo.map((v, e) => (v + hi[e]) / 2), mid = [0, 1, 2].map((e) => axes.reduce((t, q, k) => t + q[e] * m[k], 0)), fov = 26, T = Math.tan(fov * Math.PI / 360), far = (1.12 * Math.max(hi[1] - lo[1], (hi[0] - lo[0]) * innerHeight / innerWidth) / 2 / T + (hi[2] - lo[2]) / 2) / near;
    scene.setCamera({ eye: mid.map((v, e) => v + way[e] * far), target: mid, fov, near: 0.02, far: 500, up });
};
const { speeds } = it.kind, poses = it.describe().poses; let shot = 0;
for (const what of whats) {
    const [, doing, from = '1', to, many = '1', part = 'all', side = 'three', near = '1'] = /^([a-z]+)(?:@([\d.]+?)(?:\.\.([\d.]+)\/(\d+))?)?(?::([^/]+)(?:\/([a-z]+)(?:\/([\d.]+))?)?)?$/.exec(what) ?? [];
    if (!doing || (!speeds[doing] && !poses.includes(doing) && !['rest', 'turn', 'cold'].includes(doing))) throw new Error(`SEE: what is "${what}"? (${name} does: rest turn cold ${Object.keys(speeds).join(' ')} ${poses.join(' ')})`);
    it.stop().place(0, 0, 0); for (const p of poses) it.pose(p, poses.includes(doing) && p === doing ? 1 : 0); it.looks[0].drawn.warm?.(doing === 'cold' ? 0 : 1); for (let k = 0; k < 90; k++) it.step(1 / 60);
    if (speeds[doing]) it.go(speeds[doing]); if (doing === 'turn') it.go(speeds.walk, 0.8 * (it.kind.turns ?? 1)); let t = 0;
    for (let k = 0; k < +many; k++) { const at = +from + (to ? (+to - +from) * k / (+many - 1) : 0); for (; t < at - 1e-6; t += 1 / 60) it.step(1 / 60); aim(part, side, +near); for (let q = 0; q < 2; q++) { advanceTime(17); flush(); } perf.settle(); screenshot(`${out}_${String(shot++).padStart(2, '0')}.png`); }
}
console.log(`SEE ${shot} pictures`);
