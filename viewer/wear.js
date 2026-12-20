// Works out, once, what a furred or hided creature's skin is, and keeps it for carry.js, which carries it by its bones on the GPU.
//   bro-headless --no-gpu --grant files demos/dom-lab viewer/wear.js -- <creature> <flesh.bin> <out: .json and .bin>
import { BODY, necked } from "../app/body.js";
import { dress } from "../app/coat.js";
import { skinner } from "../app/skin.js";
const fs = require('fs');
// (evens: how many times over its skin is evened as it is carried, 36 unless said. One made coarser wants fewer: as the square of its cell.)
const [creature, path, out, evens] = bro.app.argv, t0 = Date.now();
const say = (s) => console.log(`WEAR ${out.split('/').pop()} ${((Date.now() - t0) / 1000).toFixed(1)} s: ${s}`);

const raw = fs.readFileSync(path), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
const cell = Number(all[0].toFixed(5)), built = BODY[creature](cell), n = built.mesh.positions.length / 3;
if (all.length !== 1 + 11 * n) throw new Error(`${path} is of another mesh`);
const P = all.slice(1, 1 + 3 * n), body = necked(creature, built, P), { frame, skin, mesh } = body, I = mesh.indices, low = all.subarray(1 + 3 * n, 1 + 4 * n), high = all.subarray(1 + 4 * n, 1 + 5 * n), Fl = all.subarray(1 + 5 * n, 1 + 8 * n), Fh = all.subarray(1 + 8 * n);
body.cell = cell;
// (A stag is a hind with a rutting neck: thick to its shoulders, hung with a dark mane.)
const stag = out.split('/').pop() === 'stag', [N0, HEAD] = ['neck0', 'head'].map((b) => frame.at[frame.bones.findIndex(([m]) => m === b)]), soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far along its neck (0..1), how much it is neck, and the way out from its middle line. */
const necks = (i) => { const d = [0, 1, 2].map((a) => HEAD[a] - N0[a]), p = [0, 1, 2].map((a) => P[3 * i + a] - N0[a]), t = (p[1] * d[1] + p[2] * d[2]) / (d[1] ** 2 + d[2] ** 2), o = p.map((v, a) => v - t * d[a]), r = Math.hypot(...o); return { t, o, r, much: soft(-0.2, 0.5, t) * soft(0.98, 0.72, t) * soft(0.36, 0.22, r) * soft(0.6, 0.78, P[3 * i + 1]), under: (o[2] - o[1]) / (r * 1.414 || 1) }; };
const neckOf = stag && Array.from({ length: n }, (_, i) => necks(i));
// (Its nape draws in toward its head: as thick there as at its shoulders, it stands up in a hump when he lowers it.)
if (stag) for (let i = 0; i < n; i++) { const { o, r, t, much, under } = neckOf[i], nape = soft(0.35, 0.85, t) * soft(1.08, 0.92, t) * soft(0.36, 0.22, r) * Math.max(0, -under), k = much * (0.14 + 0.1 * Math.min(0, under) + 0.4 * Math.max(0, under)) - 0.3 * nape; for (let a = 0; a < 3; a++) P[3 * i + a] += k * o[a]; }
const W4 = skin.boneWeights, B4 = skin.boneIndices, sk = skinner(body, P);
// (What colour a place is goes by the way it faces: evened, because where a belly is nearly flat the skin steps with the cells it was cut from, and its coat would be painted in boxes.)
const faces = evened(sk.N, 3, 14); for (let i = 0; i < n; i++) { const l = Math.hypot(faces[3 * i], faces[3 * i + 1], faces[3 * i + 2]) || 1; for (let a = 0; a < 3; a++) faces[3 * i + a] /= l; }
const dressed = dress(creature, body, P, faces, sk.whole);
if (stag) {
    const long = 0.07, short = dressed.hair.length / long; dressed.hair = { ...dressed.hair, length: long, shells: 40, density: 650 };
    for (let i = 0; i < n; i++) { if (!sk.whole[i]) { dressed.colors[4 * i + 3] *= short; continue; } const { t, much, under } = neckOf[i], mane = Math.min(1, 1.6 * much) * soft(1, 0.8, t), dark = 0.85 * mane * (0.75 + 0.25 * Math.max(0, under)); for (const [a, v] of [0.034, 0.02, 0.012].entries()) dressed.colors[4 * i + a] += (v - 0.82 * dressed.colors[4 * i + a]) * dark - 0.18 * dressed.colors[4 * i + a] * (1 - dark); dressed.colors[4 * i + 3] *= short + (0.95 - short) * mane * (0.55 + 0.45 * Math.max(0, under)); }
}
/** A value (m numbers) at each place of the skin, evened over its neighbours. */
function evened(A, m, times) {
    const { start, near, whole } = sk; let a = Float32Array.from(A), b = Float32Array.from(A);
    for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) if (whole[i]) for (let c = 0; c < m; c++) { let v = 0; for (let e = start[i]; e < start[i + 1]; e++) v += a[m * near[e] + c]; b[m * i + c] = 0.5 * a[m * i + c] + 0.5 * v / (start[i + 1] - start[i]); } [a, b] = [b, a]; }
    return a;
}
for (const F of [Fl, Fh]) F.set(evened(F, 3, 4));
for (const h of [low, high]) h.set(evened(h, 1, 6));
if (dressed.hair) dressed.colors.set(evened(dressed.colors, 4, 4));
const root = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); }
// (What is not its skin, an ear, an eye, a tusk, moved whole with it.)
{
    const was = mesh.positions, sets = new Map();
    for (let i = 0; i < n; i++) if (!sk.whole[i]) { const b = frame.bones[B4[4 * i]][0], key = b.startsWith('ear') ? b : find(i); if (!sets.has(key)) sets.set(key, []); sets.get(key).push(i); }
    for (const set of sets.values()) for (let a = 0; a < 3; a++) { const d = set.reduce((v, i) => v + P[3 * i + a] - was[3 * i + a], 0) / set.length; for (const i of set) P[3 * i + a] = was[3 * i + a] + d; }
}
// (Its eyes: the flesh about each lies low, and none is sunk under it or stands out of it.)
{
    const balls = new Map();
    for (let i = 0; i < n; i++) if (dressed.eye[i] && dressed.colors[4 * i] < 0.005) { const r = find(i); if (!balls.has(r)) balls.set(r, []); balls.get(r).push(i); }
    for (const ball of balls.values()) {
        const c = [0, 1, 2].map((a) => ball.reduce((v, i) => v + P[3 * i + a], 0) / ball.length), far = (i) => Math.hypot(P[3 * i] - c[0], P[3 * i + 1] - c[1], P[3 * i + 2] - c[2]); let r = 0; for (const i of ball) r = Math.max(r, far(i));
        let by = -1, least = Infinity;
        for (let i = 0; i < n; i++) if (sk.whole[i]) {
            const d = far(i); if (d < least) { least = d; by = i; }
            const t = Math.max(0, Math.min(1, (d - 1.3 * r) / (2.5 * r))), g = t * t * (3 - 2 * t); low[i] *= g; high[i] *= g;
            if (dressed.crease) { dressed.crease[i] *= g; for (let a = 0; a < 3; a++) dressed.colors[4 * i + a] *= 0.4 + 0.6 * g; }
        }
        const way = [0, 1, 2].map((a) => sk.N[3 * by + a]), deep = way.reduce((v, o, a) => v + o * (P[3 * by + a] - c[a]), 0), lift = Math.max(0, deep - (dressed.sunk ?? 0.2) * r) + Math.min(0, deep + 0.75 * r);
        // (Its lids, if it has them, go with it.)
        const lids = []; for (let i = 0; i < n; i++) if (!sk.whole[i] && !dressed.eye[i] && far(i) < 1.6 * r) lids.push(i);
        for (const i of [...ball, ...lids]) for (let a = 0; a < 3; a++) P[3 * i + a] += lift * way[a];
    }
}
/** Whose work moves the flesh at each vertex: a share for each leg, evened over the skin. */
function shares() {
    if (!frame.legs.length) return [new Float32Array(n).fill(1)];   // (no legs: all of it works alike)
    const of = (fore, side) => { const i = frame.legs.findIndex((l) => l.fore === fore && l.side === side); return i < 0 ? of(!fore, side) : i; };   // (one on two feet has no others)
    const worker = frame.bones.map(([name]) => { const m = /^leg(\d)/.exec(name); return m ? [Number(m[1]), Number(m[1])] : /pelvis|loin|tail/.test(name) ? [of(false, 1), of(false, -1)] : [of(true, 1), of(true, -1)]; });
    const share = frame.legs.map(() => new Float32Array(n)), { start, near } = sk;
    for (let i = 0; i < n; i++) { const left = Math.max(0, Math.min(1, 0.5 + P[3 * i] / 0.08)); for (let k = 0; k < 4; k++) { const g = W4[4 * i + k], [a, b] = worker[B4[4 * i + k]]; share[a][i] += g * left; share[b][i] += g * (1 - left); } }
    return share.map((s) => { let a = s, b = new Float32Array(n); for (let k = 0; k < 60; k++) { for (let i = 0; i < n; i++) { let v = 0; for (let e = start[i]; e < start[i + 1]; e++) v += a[near[e]]; b[i] = start[i + 1] > start[i] ? v / (start[i + 1] - start[i]) : a[i]; } [a, b] = [b, a]; } return a; });
}
say(`${n} vertices, dressed`);
if (frame.legs.length > 4) throw new Error('more than 4 legs: shares are 4 to a vertex');
// Each list's items are 4 numbers a vertex (but its corners and triangles): what carry.bk reads.
const { W, B, chains, much, own, pairs, start, whole, N, V0 } = skinner(body, P).within, four = (f) => { const a = new Float32Array(4 * n); for (let i = 0; i < n; i++) { const v = f(i); for (let k = 0; k < 4; k++) a[4 * i + k] = v[k] ?? 0; } return a; }, at3 = (A, i) => [A[3 * i], A[3 * i + 1], A[3 * i + 2]], share = shares();
// (Its claws go as the skin they grow from does: that, near a joint, goes with more than one bone. `parts`: coat.js's.)
if (dressed.parts) {
    const pieces = new Map(); for (let i = 0; i < n; i++) if (!whole[i] && /^leg/.test(frame.bones[B[4 * i]][0])) { const r = find(i); if (!pieces.has(r)) pieces.set(r, []); pieces.get(r).push(i); }
    for (const piece of pieces.values()) {
        // (A horn's first ring is its root: where that is, about, and the skin nearest it.)
        const ring = piece.slice(0, 13), c = [0, 1, 2].map((a) => ring.reduce((v, i) => v + P[3 * i + a], 0) / ring.length); let by = 0, least = Infinity;
        for (let i = 0; i < n; i++) if (whole[i]) { const d = (P[3 * i] - c[0]) ** 2 + (P[3 * i + 1] - c[1]) ** 2 + (P[3 * i + 2] - c[2]) ** 2; if (d < least) { least = d; by = i; } }
        for (const i of piece) for (let k = 0; k < 4; k++) { W[4 * i + k] = W[4 * by + k]; B[4 * i + k] = B[4 * by + k]; }
    }
}
const lists = {
    place: four((i) => [...at3(P, i), whole[i]]), faces: four((i) => at3(N, i)), weight: W, bone: B, along: four((i) => chains.map((c) => c.s[i])), form: four((i) => [...at3(own, i), Math.min(1, much[i])]),
    low: four((i) => [...at3(Fl, i), low[i] + (dressed.crease ? dressed.crease[i] : 0)]), high: four((i) => [...at3(Fh, i), high[i] + (dressed.crease ? dressed.crease[i] : 0)]), share: four((i) => share.map((s) => s[i])),
    start: Uint32Array.from(start), pairs, colors: dressed.colors, uvs: dressed.uvs, triangles: Uint32Array.from(I), eye: Uint32Array.from(dressed.eye),
};
const bytes = Object.values(lists).map((a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)), all4 = new Uint8Array(bytes.reduce((v, a) => v + a.length, 0)); let at = 0; for (const a of bytes) { all4.set(a, at); at += a.length; }
fs.writeFileSync(`${out}.bin`, all4);
fs.writeFileSync(`${out}.json`, JSON.stringify({ count: n, volume: V0, lists: Object.fromEntries(Object.entries(lists).map(([k, a]) => [k, [a.constructor.name, a.length]])), bones: frame.bones.map(([b], i) => [b, frame.at[i]]), chains: chains.map(({ bones, rest, parts }) => ({ bones, rest, parts })), rough: dressed.rough, hangs: dressed.hangs, hair: dressed.hair ?? null, look: body.look ?? null, ...(evens ? { evens: Number(evens) } : {}) }));
say(`done, ${(all4.length / 1e6).toFixed(0)} MB`);
