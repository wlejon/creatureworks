// Where a feathered creature shows its bare skin as it moves: skin with no feather over it, though feathers grow (or should) about there.
//   tools/bald.sh <creature> [from s] [to s] [every s]
// For each moment, each part of its skin (creatures/<name>/look.js's plain skin, carried as its act carries it) is looked at from straight outside, a little way off: is there any part
// of a feather between? What is bare is gathered into patches, each told by how large it is, where on it that is at rest, and by how much its skin there is drawn out.
// (Or a bird of bodies/birds.js in real feathers, as itself or as <bird>:<act>. What of it is not meant to have any, its bill and what is about its eyes, is left out.)
//   its body.js: skinOf(), armsOf(), plumage(skin, arms) -> { small, big: [...] }, NAMES, coat;   its motion.js: bake() -> { all, count, bones }, RATE
import { V } from '../bodies/vec.js';
import { kept } from '../bodies/kept.js';
import { facing } from '../bodies/skin.js';
import { HOME } from '../tools/home.js';
const [name, from = '0', to = '1e9', every = '0.5'] = scriptArgs.filter((a) => !a.endsWith('.js')), SIZE = 0.012, LEAST = 4e-4;
/** A bird of bodies/birds.js that wears real feathers: its skin where some are asked for, those that grow on it (not its wings' and its tail's), and where its bones are in one of its acts: <bird>[:<act of tripspecs.js or birdspecs.js>]. */
async function ofBirds(whole) {
    const [who, told] = whole.split(':'), [{ BIRD }, { TRIP }, { PERCH, SOAR }] = await Promise.all([import('../bodies/birds.js'), import('../acts/tripspecs.js'), import('../acts/birdspecs.js')]); if (!BIRD[who]) throw new Error(`BALD: there is no ${who}: neither creatures/${who}/body.js nor a bird of bodies/birds.js`);
    const made = BIRD[who](), { worn, positions: P, normals, bone, bone2, blend, indices, bones, drape } = made; if (!worn) throw new Error(`BALD: ${who} wears no real feathers`);
    const spec = told ?? who, F = TRIP[spec] ? (await import('../motion/trip.js')).trip(made, TRIP[spec]) : SOAR[spec] ? (await import('../motion/soar.js')).soar(made, SOAR[spec]) : (await import('../motion/perch.js')).perch(made, PERCH[spec]);
    const part = (from, to, tris) => { const n = to - from, W = new Float32Array(4 * n), B = new Uint32Array(4 * n); for (let i = 0; i < n; i++) { W[4 * i] = 1 - blend[from + i]; W[4 * i + 1] = blend[from + i]; B[4 * i] = bone[from + i]; B[4 * i + 1] = bone2[from + i]; } return { P: P.slice(3 * from, 3 * to), W, B, I: tris.map((v) => v - from) }; }, some = (test) => { const I = []; for (let t = 0; t < indices.length; t += 3) if (test(indices[t]) && test(indices[t + 1]) && test(indices[t + 2])) I.push(indices[t], indices[t + 1], indices[t + 2]); return I; };
    const skin = part(0, worn.from, some((v) => v < worn.from && worn.asked[v])), small = part(worn.from, P.length / 3, some((v) => v >= worn.from && !(drape && drape.lies[v] > -0.5))); skin.N = facing(skin.P, Uint32Array.from(skin.I));
    small.each = 1; return { skin, small, time: F.time, coat: () => true, at: (t) => { const M = Float32Array.from(F.at(t)); bones.forEach(({ at: r }, b) => { const o = 16 * b; for (let e = 0; e < 3; e++) M[o + 12 + e] -= M[o + e] * r[0] + M[o + 4 + e] * r[1] + M[o + 8 + e] * r[2]; }); return M; } };
}
/** One drawn its own way, as its body.js and its motion.js have it. */
async function ofItsOwn() {
    const body = await import(`../creatures/${name}/${'body'}.js`), motion = await import(`../creatures/${name}/${'motion'}.js`), skin = body.skinOf(), act = kept(`${name}_act`, motion.FROM, motion.bake), { small } = body.plumage(skin, body.armsOf?.());
    return { skin, small, time: (act.count - 1) / motion.RATE, coat: body.coat, at: (t) => act.all.subarray(16 * act.bones * Math.round(t * motion.RATE), 16 * act.bones * (Math.round(t * motion.RATE) + 1)) };
}
const fs = require('fs'), OWN = `${HOME}/creatures/${name}/body.js`, own = fs.existsSync(OWN); if (own && !fs.readFileSync(OWN, 'utf8').includes('plumage')) throw new Error(`BALD: ${name} has no feathers (its body.js makes no plumage), so there is nothing to judge`);
const { skin, small, time, coat, at: stands } = await (own ? ofItsOwn() : ofBirds(name));
const posed = (P, W, B, M) => { const n = P.length / 3, Q = new Float32Array(3 * n); for (let v = 0; v < n; v++) for (let k = 0; k < 4; k++) { const w = W[4 * v + k]; if (!w) continue; const o = 16 * B[4 * v + k]; for (let r = 0; r < 3; r++) Q[3 * v + r] += w * (M[o + r] * P[3 * v] + M[o + 4 + r] * P[3 * v + 1] + M[o + 8 + r] * P[3 * v + 2] + M[o + 12 + r]); } return Q; };
const key = (x, y, z) => (Math.floor(x / SIZE) + 2048) * 16777216 + (Math.floor(y / SIZE) + 2048) * 4096 + Math.floor(z / SIZE) + 2048, T = skin.I.length / 3, at = (P, i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
const tri = (P, t) => { const [a, b, c] = [0, 1, 2].map((k) => at(P, skin.I[3 * t + k])), n = V.cross(V.sub(b, a), V.sub(c, a)), l = V.len(n); return { c: V.mul(V.add(V.add(a, b), c), 1 / 3), n: V.mul(n, 1 / (l || 1)), area: l / 2 }; };
const rest = Array.from({ length: T }, (_, t) => tri(skin.P, t)), out = rest.reduce((s, r, t) => s + V.dot(r.n, at(skin.N, skin.I[3 * t])), 0) > 0 ? 1 : -1;
let worst = 0;
for (let t = +from; t <= Math.min(+to, time); t += +every) {
    const M = stands(t), S = posed(skin.P, skin.W, skin.B, M), F = posed(small.P, small.W, small.B, M), cells = new Map();
    for (let i = 0; i < small.I.length; i += 3 * (small.each ?? 5)) { /* (one in five of a feather's pieces: they are millimetres across; every one of a larger bird's) */ const a = 3 * small.I[i], b = 3 * small.I[i + 1], c = 3 * small.I[i + 2], x = (F[a] + F[b] + F[c]) / 3, y = (F[a + 1] + F[b + 1] + F[c + 1]) / 3, z = (F[a + 2] + F[b + 2] + F[c + 2]) / 3, k = key(x, y, z), l = cells.get(k); if (l) l.push(x, y, z); else cells.set(k, [x, y, z]); }
    const bare = new Set(), now = []; /** (Is there any over the place c, straight out along n or less than 7 mm aside from there?) */
    const covered = ([x, y, z], n) => { const nx = n[0] * out, ny = n[1] * out, nz = n[2] * out; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const L = cells.get(key(x + a * SIZE, y + b * SIZE, z + c * SIZE)); if (L) for (let i = 0; i < L.length; i += 3) { const u = L[i] - x, v = L[i + 1] - y, w = L[i + 2] - z, h = u * nx + v * ny + w * nz; if (h > -0.0005 && u * u + v * v + w * w - h * h < 0.000049) return true; } } return false; };
    for (let q = 0; q < T; q++) { const s = now[q] = tri(S, q); if (!covered(s.c, s.n)) bare.add(q); }
    // (Patches: bare ones that share a corner.)
    const by = new Map(); for (const q of bare) for (let k = 0; k < 3; k++) { const v = skin.I[3 * q + k]; if (!by.has(v)) by.set(v, []); by.get(v).push(q); }
    const seen = new Set(), found = []; for (const q of bare) { if (seen.has(q)) continue; seen.add(q); const heap = [q]; for (let i = 0; i < heap.length; i++) for (let k = 0; k < 3; k++) for (const o of by.get(skin.I[3 * heap[i] + k])) if (!seen.has(o)) { seen.add(o); heap.push(o); } const area = heap.reduce((s, i) => s + now[i].area, 0), was = heap.reduce((s, i) => s + rest[i].area, 0); if (area < LEAST) continue; const mid = (L, e) => heap.reduce((s, i) => V.add(s, V.mul(L[i][e], L[i].area / (L === now ? area : was))), [0, 0, 0]), c = mid(rest, 'c'), g = heap.reduce((s, i) => { const d = coat(rest[i].c, V.mul(rest[i].n, out)); return s + (d ? rest[i].area : 0); }, 0) / was; found.push({ area, was, c, g, n: V.mul(mid(rest, 'n'), out) }); }
    // (What was never asked to grow any, a shank, a bill, is bare as it is meant to be: told, not judged.)
    for (const f of found) f.asked = f.g > 0.1 ? f.area * f.g : 0; found.sort((a, b) => b.asked - a.asked || b.area - a.area); if (found[0]) worst = Math.max(worst, found[0].asked);
    for (const f of found.slice(0, 3)) console.log(`BALD ${t.toFixed(2)} s: ${(1e4 * f.area).toFixed(1)} cm2 bare, ${(1e4 * f.was).toFixed(1)} at rest (drawn out ${(f.area / f.was).toFixed(1)} times), at rest at ${f.c.map((v) => v.toFixed(3))} facing ${f.n.map((v) => v.toFixed(1))}, ${Math.round(100 * f.g)}% of it asked to grow some`);
}
console.log(`BALD ${name}: ${worst < LEAST ? 'no bare skin' : `FAIL: ${(1e4 * worst).toFixed(1)} cm2 bare at the worst`}`);
