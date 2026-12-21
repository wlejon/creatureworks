// A creature's own body fitted to a photograph of it, by gradient through its own skeleton and skin (bro.tensor's tape: skeletonFk, then
// skinMesh, then rasterizeMesh's soft coverage against the photograph's matte). First its pose: how each of its joints is turned, and where
// it stands, so its outline is the photograph's. Then, in that pose, its shape: small smooth moves of its skin at rest, the same on both its
// sides and only up, down, forward and back (a side view does not see its width), so what is built stays and only what the photograph
// shows otherwise moves. Its bones, weights and triangles are as they were.
//   posefit.js <creature> <picture.png> <out.json> [cell]
//   -> out.json: { iou: { start, pose, shape }, M (its placement over its growth), set: { M, where, K, D } (its placement as it is, the camera's
//      metres a pixel and distance, to put it where it was fitted), joints (photograph px), turned: { <bone>: [x, y, z] rad }, moved: { <bone>: cm, the most its skin moved about it } },
//      <out>_pose.png and <out>_shape.png (the photograph's matte grey, the fit over it: red where it is and the photograph is not, blue the
//      other way; its joints as dots), and <out>_flesh.bin, its skin with those moves at rest (bodies/own.js's file: tools/make.sh skin uses it)
// Run on GPU 0 with the workshop's library: CUDA_VISIBLE_DEVICES=0 bro-headless --grant files ../broworkshop/demos/menagerie pictures/posefit.js -- ...
import { bodyOf } from '../bodies/load.js';
import { HOME, BESIDE } from '../tools/home.js';
const [name, picture, out, cellArg = '0.006'] = bro.app.argv, began = Date.now(), say = (s) => console.log(`POSEFIT ${((Date.now() - began) / 1000).toFixed(0)} s: ${s}`);
const fs = require('fs'), T = bro.tensor; T.init();
// The frame; metres a pixel the camera sees (its scale is fitted); how far off it stands (near enough that its view is wider than
// rasterizeMesh's narrowest, 0.1 rad, and far enough that it is nearly flat, as a photograph from well off is).
const FW = 1216, FH = 832, K0 = 0.001, D = 4;
const path = (p) => (p.includes(':') ? p : `${HOME}/${p}`);
const BIREFNET = `${BESIDE}/brovisionml/weights/triposplat/background_removal/birefnet.safetensors`;

// --- the photograph's outline ---------------------------------------------------------------------------------------------------------
const cut = bro.vision.loadBirefnet(BIREFNET, { device: 'gpu', modelSize: 1024 }), c = cut.removeBackground(path(picture)), on = new Float32Array(FW * FH);
for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) on[y * FW + x] = c.alpha[Math.min(c.height - 1, Math.floor(y * c.height / FH)) * c.width + Math.min(c.width - 1, Math.floor(x * c.width / FW))] > 0.5 ? 1 : 0;
let x0 = FW, x1 = 0, y0 = FH, y1 = 0; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (on[y * FW + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }

// --- its body: skin, bones, weights -------------------------------------------------------------------------------------------------
const body = (await bodyOf(name))(Number(cellArg)), P = body.mesh.positions, faces = Int32Array.from(body.mesh.indices), n = P.length / 3;
const bones = body.frame.bones, B = bones.length, parents = bones.map(([, , p]) => p);
if (parents.some((p, i) => p >= i)) throw new Error('POSEFIT: its bones are not each after their parent');
const t = (arr, r, cc) => { const x = T.createTensor(r, cc); x.upload(arr instanceof Float32Array ? arr : Float32Array.from(arr)); return x; };
const restPos = t(bones.flatMap(([, at, p]) => (p < 0 ? at : at.map((v, k) => v - bones[p][1][k]))), B, 3), restQuat = t(bones.flatMap(() => [0, 0, 0, 1]), B, 4);
const bind = t(bones.flatMap(([, at]) => at), B, 3), J = t(Float32Array.from(body.skin.boneIndices), n, 4), Wt = t(Float32Array.from(body.skin.boneWeights), n, 4);
const pbr = t(new Float32Array(n * 6).map((_, i) => [0.8, 0.8, 0.8, 0.6, 0, 0][i % 6]), n, 6), light = t([0.3, 0.6, 1, 1, 1, 1, 0.3], 1, 7);
const look = t([D, 0, 0, 0, 0, 0, 0, 1, 0, 2 * Math.atan(FH * K0 / 2 / D)], 1, 10), ones = t(new Float32Array(n).fill(1), n, 1);
// (Where it stands to begin with: its length over the photograph's, its nose to its front, its feet on its lowest row.)
let zl = 1e9, zh = -1e9, yl = 1e9; for (let i = 0; i < n; i++) { zl = Math.min(zl, P[3 * i + 2]); zh = Math.max(zh, P[3 * i + 2]); yl = Math.min(yl, P[3 * i + 1]); }
const s0 = (x1 - x0) * K0 / (zh - zl), t0 = [0, (FH / 2 - y1) * K0 - s0 * yl, (FW / 2 - x0) * K0 - s0 * zh];
console.log(`POSEFIT outline x ${x0}-${x1} y ${y0}-${y1}; body z ${zl.toFixed(3)}-${zh.toFixed(3)} from y ${yl.toFixed(3)}; grown ${s0.toFixed(3)}, set ${t0.map((v) => v.toFixed(3))}`);

// --- its shape's moves: a few hundred places on its skin, each moving those near it (the same on both its sides) -------------------------
const KB = 160, pick = [0], far = new Float32Array(n).fill(1e9), at = (i) => [Math.abs(P[3 * i]), P[3 * i + 1], P[3 * i + 2]];
let gap = 0;
while (pick.length < KB) {
    const q = at(pick.at(-1)); let best = 0;
    for (let i = 0; i < n; i++) { const p = at(i), d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < far[i]) far[i] = d; if (far[i] > far[best]) best = i; }
    gap = far[best]; pick.push(best);
}
const sig = 0.8 * gap, basis = new Float32Array(n * KB);
for (let i = 0; i < n; i++) {
    const p = at(i); let sum = 0;
    for (let k = 0; k < KB; k++) { const q = at(pick[k]), d2 = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2, g = Math.exp(-d2 / (2 * sig * sig)); basis[i * KB + k] = g; sum += g; }
    for (let k = 0; k < KB; k++) basis[i * KB + k] /= sum || 1;
}
const Bm = t(basis, n, KB), keep = t(new Float32Array(KB * 3).map((_, i) => (i % 3 ? 1 : 0)), KB, 3), rest0 = t(P, n, 3);
say(`${n} vertices, ${B} bones, ${KB} places to move its skin by (each ${(100 * sig).toFixed(1)} cm about)`);

// --- the fit --------------------------------------------------------------------------------------------------------------------------
const tape = T.createTape(), turn = tape.param(t(new Float32Array(B * 3), B, 3)), M = tape.param(t([s0, 0, 0, 0, s0, 0, 0, 0, s0], 3, 3)), where = tape.param(t(t0, 1, 3));
const shape = tape.param(t(new Float32Array(KB * 3), KB, 3));
// (Its joints bend freely in the photograph's plane, about its side's axis; twisting, or bending sideways, which a side view hardly sees, costs.)
const TWIST = 3000, BEND = 3, MOVE = 2e5;
const sideways = t(bones.flatMap(() => [Math.sqrt(BEND), Math.sqrt(TWIST), Math.sqrt(TWIST)]), B, 3);
const aim = (w, h) => {
    const a = new Float32Array(w * h * 4), k = new Float32Array(w * h * 4), f = FW / w;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) s += on[(y * f + j) * FW + x * f + i]; a[(y * w + x) * 4 + 3] = s / (f * f); k[(y * w + x) * 4 + 3] = 1; }
    return [t(a, w * h, 4), t(k, w * h, 4)];
};
const square = (x) => tape.sumLoss(tape.mul(x, x));
const posed = (moved) => {
    const fk = tape.skeletonFk(parents, restPos, restQuat, turn), rest = moved ? tape.add(rest0, tape.matmul(Bm, tape.mul(shape, keep))) : rest0;
    const v = tape.skinMesh(rest, fk.bonePos, fk.boneQuat, J, Wt, { mode: 'dqs', bindPositions: bind });
    return { v: tape.add(tape.matmul(v, M), tape.matmul(ones, where)), fk };
};
const iouOf = (img, w, h, A) => { const a = img.download(), g = A.download(); let both = 0, any = 0; for (let i = 0; i < w * h; i++) { const p = a[4 * i + 3] > 0.5, q = g[4 * i + 3] > 0.5; both += p && q; any += p || q; } return +(both / any).toFixed(4); };
const iou = {}, pictures = {};
function run(stage, moved, plan) {
    for (const [w, lr, steps, sigPx] of plan) {
        const h = w * FH / FW, [A, Km] = aim(w, h), per = (w / 608) ** 2, opts = { width: w, height: h, sigma: (sigPx * 2 / h) ** 2, gamma: 0.05, background: [0, 0, 0] };
        for (let k = 0; k <= steps; k++) {
            tape.begin();
            const { v, fk } = posed(moved), img = tape.rasterizeMesh(v, faces, pbr, light, look, opts), d = tape.sub(tape.mul(img, Km), A);
            const said = square(d) / per;
            square(tape.scale(tape.mul(turn, sideways), Math.sqrt(per)));
            if (moved) square(tape.scale(shape, Math.sqrt(MOVE * per)));
            if (k === steps) { iou[stage] = iouOf(img, w, h, A); pictures[stage] = { img: img.download(), w, h, bones: fk.bonePos.download(), M: M.download(), where: where.download() }; say(`${stage} at ${w}: outline px ${said.toFixed(0)}, iou ${iou[stage]}`); break; }
            tape.backward(); tape.adamStep({ lr });
        }
    }
}
run('start', false, [[608, 0, 0, 1.2]]);
run('pose', false, [[304, 0.01, 200, 2.5], [608, 0.004, 120, 1.2]]);
run('shape', true, [[608, 0.002, 200, 1.2]]);

// --- what it found --------------------------------------------------------------------------------------------------------------------
const base = path(out).replace(/\.json$/, '');
for (const stage of ['start', 'pose', 'shape']) {
    const { img, w, h, bones: bp, M: m, where: wh } = pictures[stage], rgba = new Uint8Array(w * h * 4), f = FW / w;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = img[4 * (y * w + x) + 3] > 0.5, q = on[(y * f) * FW + x * f] > 0, o = 4 * (y * w + x);
        rgba.set(p && q ? [150, 150, 150, 255] : p ? [220, 60, 50, 255] : q ? [50, 90, 220, 255] : [30, 30, 30, 255], o);
    }
    // (Its joints: each bone's place, turned and set as its skin is, seen as the camera sees it.)
    for (let b = 0; b < B; b++) {
        const v = [0, 1, 2].map((j) => bp[3 * b] * m[j] + bp[3 * b + 1] * m[3 + j] + bp[3 * b + 2] * m[6 + j] + wh[j]);
        const X = Math.round((FW / 2 - v[2] / K0) / f), Y = Math.round((FH / 2 - v[1] / K0) / f);
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (X + i >= 0 && Y + j >= 0 && X + i < w && Y + j < h) rgba.set([255, 230, 60, 255], 4 * ((Y + j) * w + X + i));
    }
    bro.image.encodePngFile(`${base}_${stage}.png`, rgba, w, h, 4);
}
const turned = turn.download(), cm = shape.download();
// (Its skin at rest, moved: each place by its share of each mover; how far the most moved place about each bone went.)
const R = Float32Array.from(P), moved = {};
for (let i = 0; i < n; i++) {
    let dy = 0, dz = 0; for (let k = 0; k < KB; k++) { const g = basis[i * KB + k]; dy += g * cm[3 * k + 1]; dz += g * cm[3 * k + 2]; }
    R[3 * i + 1] += dy; R[3 * i + 2] += dz;
    let top = 0, bi = 0; for (let j = 0; j < 4; j++) if (body.skin.boneWeights[4 * i + j] > top) { top = body.skin.boneWeights[4 * i + j]; bi = body.skin.boneIndices[4 * i + j]; }
    const nm = bones[bi][0]; moved[nm] = Math.max(moved[nm] ?? 0, +(100 * Math.hypot(dy, dz)).toFixed(1));
}
// (Its normals as built: its moves are a centimetre or two over several, too gentle to turn them; worked out again from its triangles, the
// pieces built the other way round, its claws, come out facing in. No muscle swells or sinks.)
const N = body.mesh.normals;
{ let w = 0, wi = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(R[3 * i] - P[3 * i], R[3 * i + 1] - P[3 * i + 1], R[3 * i + 2] - P[3 * i + 2]); if (d > w) { w = d; wi = i; } } say(`most moved: vertex ${wi} by ${(100 * w).toFixed(2)} cm, at ${[0, 1, 2].map((j) => P[3 * wi + j].toFixed(3))}`); }
const file = new Float32Array(1 + 11 * n); file[0] = Number(cellArg); file.set(R, 1); file.set(N, 1 + 5 * n); file.set(N, 1 + 8 * n);
fs.writeFileSync(`${base}_flesh.bin`, new Uint8Array(file.buffer));
// (How it was set over the photograph: grown by M's diagonal, longer than tall if its z grew more than its y, sheared by the rest of it;
// and where its joints came to lie in the photograph's pixels.)
const { M: Mf, where: Wf, bones: Bf } = pictures.shape, placed = (b) => [0, 1, 2].map((j) => Bf[3 * b] * Mf[j] + Bf[3 * b + 1] * Mf[3 + j] + Bf[3 * b + 2] * Mf[6 + j] + Wf[j]);
const joints = Object.fromEntries(bones.map(([nm], b) => { const v = placed(b); return [nm, [Math.round(FW / 2 - v[2] / K0), Math.round(FH / 2 - v[1] / K0)]]; }));
fs.writeFileSync(path(out), JSON.stringify({ picture, iou, M: Array.from(Mf, (v) => +(v / s0).toFixed(3)), set: { M: Array.from(Mf), where: Array.from(Wf), K: K0, D }, joints, turned: Object.fromEntries(bones.map(([nm], b) => [nm, [0, 1, 2].map((j) => +turned[3 * b + j].toFixed(3))])), moved }, null, 1));
say(`done: outline iou ${iou.start} as built, ${iou.pose} posed, ${iou.shape} reshaped`);
