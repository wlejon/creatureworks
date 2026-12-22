// Where a feathered creature shows its bare skin as it moves: skin with no feather over it, though feathers grow (or should) about there.
//   tools/bald.sh <creature> [from s] [to s] [every s]
// For each moment, each part of its skin (creatures/<name>/look.js's plain skin, carried as its act carries it) is looked at from straight outside, a little way off: is there any part
// of a feather between? What is bare is gathered into patches, each told by how large it is, where on it that is at rest, and by how much its skin there is drawn out.
//   its body.js: skinOf(), armsOf(), plumage(skin, arms) -> { small, big: [...] }, NAMES, coat;   its motion.js: bake() -> { all, count, bones }, RATE
import { V } from '../bodies/vec.js';
import { kept } from '../bodies/kept.js';
const [name, from = '0', to = '1e9', every = '0.5'] = scriptArgs.filter((a) => !a.endsWith('.js')), SIZE = 0.012, LEAST = 4e-4;
const body = await import(`../creatures/${name}/${'body'}.js`), motion = await import(`../creatures/${name}/${'motion'}.js`);
const skin = body.skinOf(), act = kept(`${name}_act`, motion.FROM, motion.bake), { small } = body.plumage(skin, body.armsOf());
const posed = (P, W, B, M) => { const n = P.length / 3, Q = new Float32Array(3 * n); for (let v = 0; v < n; v++) for (let k = 0; k < 4; k++) { const w = W[4 * v + k]; if (!w) continue; const o = 16 * B[4 * v + k]; for (let r = 0; r < 3; r++) Q[3 * v + r] += w * (M[o + r] * P[3 * v] + M[o + 4 + r] * P[3 * v + 1] + M[o + 8 + r] * P[3 * v + 2] + M[o + 12 + r]); } return Q; };
const key = (x, y, z) => (Math.floor(x / SIZE) + 2048) * 16777216 + (Math.floor(y / SIZE) + 2048) * 4096 + Math.floor(z / SIZE) + 2048, T = skin.I.length / 3, at = (P, i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
const tri = (P, t) => { const [a, b, c] = [0, 1, 2].map((k) => at(P, skin.I[3 * t + k])), n = V.cross(V.sub(b, a), V.sub(c, a)), l = V.len(n); return { c: V.mul(V.add(V.add(a, b), c), 1 / 3), n: V.mul(n, 1 / (l || 1)), area: l / 2 }; };
const rest = Array.from({ length: T }, (_, t) => tri(skin.P, t)), out = rest.reduce((s, r, t) => s + V.dot(r.n, at(skin.N, skin.I[3 * t])), 0) > 0 ? 1 : -1;
let worst = 0;
for (let t = +from; t <= Math.min(+to, (act.count - 1) / motion.RATE); t += +every) {
    const M = act.all.subarray(16 * act.bones * Math.round(t * motion.RATE), 16 * act.bones * (Math.round(t * motion.RATE) + 1)), S = posed(skin.P, skin.W, skin.B, M), F = posed(small.P, small.W, small.B, M), cells = new Map();
    for (let i = 0; i < small.I.length; i += 15) { /* (one in five of a feather's pieces: they are millimetres across) */ const [a, b, c] = [0, 1, 2].map((k) => at(F, small.I[i + k])), m = V.mul(V.add(V.add(a, b), c), 1 / 3), k = key(...m); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(m); }
    const bare = new Set(), now = []; for (let q = 0; q < T; q++) { const s = now[q] = tri(S, q); let has = false; for (let a = -1; !has && a <= 1; a++) for (let b = -1; !has && b <= 1; b++) for (let c = -1; !has && c <= 1; c++) for (const m of cells.get(key(s.c[0] + a * SIZE, s.c[1] + b * SIZE, s.c[2] + c * SIZE)) ?? []) { const d = V.sub(m, s.c), h = V.dot(d, s.n) * out; if (h > -0.0005 && V.len(V.sub(d, V.mul(s.n, h * out))) < 0.007) { has = true; break; } } if (!has) bare.add(q); }
    // (Patches: bare ones that share a corner.)
    const by = new Map(); for (const q of bare) for (let k = 0; k < 3; k++) { const v = skin.I[3 * q + k]; if (!by.has(v)) by.set(v, []); by.get(v).push(q); }
    const seen = new Set(), found = []; for (const q of bare) { if (seen.has(q)) continue; seen.add(q); const heap = [q]; for (let i = 0; i < heap.length; i++) for (let k = 0; k < 3; k++) for (const o of by.get(skin.I[3 * heap[i] + k])) if (!seen.has(o)) { seen.add(o); heap.push(o); } const area = heap.reduce((s, i) => s + now[i].area, 0), was = heap.reduce((s, i) => s + rest[i].area, 0); if (area < LEAST) continue; const mid = (L, e) => heap.reduce((s, i) => V.add(s, V.mul(L[i][e], L[i].area / (L === now ? area : was))), [0, 0, 0]), c = mid(rest, 'c'), g = heap.reduce((s, i) => { const d = body.coat(rest[i].c, V.mul(rest[i].n, out)); return s + (d ? rest[i].area : 0); }, 0) / was; found.push({ area, was, c, g, n: V.mul(mid(rest, 'n'), out) }); }
    found.sort((a, b) => b.area - a.area); if (found[0]) worst = Math.max(worst, found[0].area);
    for (const f of found.slice(0, 3)) console.log(`BALD ${t.toFixed(2)} s: ${(1e4 * f.area).toFixed(1)} cm2 bare, ${(1e4 * f.was).toFixed(1)} at rest (drawn out ${(f.area / f.was).toFixed(1)} times), at rest at ${f.c.map((v) => v.toFixed(3))} facing ${f.n.map((v) => v.toFixed(1))}, ${Math.round(100 * f.g)}% of it asked to grow some`);
}
console.log(`BALD ${name}: ${worst < LEAST ? 'no bare skin' : `FAIL: ${(1e4 * worst).toFixed(1)} cm2 bare at the worst`}`);
