// What the chameleon is covered in, and its colours: every scale a piece of its own, of one colour all over, as its cells are.
// Each scale has two colours, one for when it is at rest and one for when it shows itself, and its own moment to go from one to the other.
import { ONE, V, about, clamp, mul, random, smooth, turn } from '../../bodies/vec.js';
import { covered, grid, normalsOf } from '../../bodies/hide.js';
import { AT, BOUGH, EYE, NAMES, TAIL_LONG, UP, lipAt, many, toeAt } from './body.js';

const hash = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (p, k, s = 0) => { const q = p.map((v) => v * k + 100 + s), i = q.map(Math.floor), f = q.map((v, e) => { const u = v - i[e]; return u * u * (3 - 2 * u); }); let sum = 0; for (let c = 0; c < 8; c++) { const o = [c & 1, (c >> 1) & 1, c >> 2]; sum += hash(i[0] + o[0], i[1] + o[1], i[2] + o[2]) * o.reduce((w, b, e) => w * (b ? f[e] : 1 - f[e]), 1); } return sum; };
const eyeOf = (p) => { const s = p[0] >= 0 ? 1 : -1, d = V.sub([p[0] * s, p[1], p[2]], EYE.root), h = V.dot(d, EYE.way), off = V.sub(d, V.mul(EYE.way, h)); return { s, h, r: V.len(off), off: V.unit([off[0] * s, off[1], off[2]]) }; };
export const onTurret = (p) => { if (p[2] < 0.2 || p[1] < lipAt(p[2]) + 0.005) return 0; const { h, r } = eyeOf(p); return h > 0.004 ? smooth(0.004, 0.014, h) * smooth(0.058, 0.046, r) : 0; };
/** Which lip's side of its mouth a place is on: 1 below, 0 above or no lip at all. */
export const below = (p) => (p[2] > 0.236 && p[1] < lipAt(p[2]) && p[1] > 0.28 ? 1 : 0);
/** Whether it is at the line itself, where the two lips part. */
export const atLip = (p) => p[2] > 0.236 && Math.abs(p[1] - lipAt(p[2])) < 0.013;

/** The scales of its skin. */
export function scales(skin, { close = 1, round = 10, rings } = {}) {
    const { P, N, W, B } = skin, n = P.length / 3, boneAt = (v) => NAMES[B[4 * v]];
    const outer = (y, z, s, near = 0.007) => { let best = -1, x = -1; for (let v = 0; v < n; v++) if (Math.abs(P[3 * v + 1] - y) < near && Math.abs(P[3 * v + 2] - z) < near && P[3 * v] * s > x) { x = P[3 * v] * s; best = v; } return best < 0 ? null : { p: [P[3 * best], y, z], n: [N[3 * best], N[3 * best + 1], N[3 * best + 2]] }; };
    const over = (z, up) => { let best = -1, y = -1e9; for (let v = 0; v < n; v++) if (Math.abs(P[3 * v]) < 0.010 && Math.abs(P[3 * v + 2] - z) < 0.006 && P[3 * v + 1] * up > y && !/^(eye|[FH][LR])/.test(boneAt(v))) { y = P[3 * v + 1] * up; best = v; } return best < 0 ? null : { p: [0, P[3 * best + 1], z], n: V.unit([0, N[3 * best + 1], N[3 * best + 2]]) }; };
    const seeds = [];
    // Its lips: a row of larger scales along each, edge to edge.
    for (const s of [1, -1]) for (const [up, step, r] of [[1, 0.0076, 0.0036], [-1, 0.0076, 0.0036]]) for (let z = 0.240 + (up > 0 ? 0 : 0.0038); z < 0.486; z += step) { const q = outer(lipAt(z) + up * 0.0036, z, s, 0.0042); if (q && Math.abs(q.p[0]) > 0.004) seeds.push({ ...q, r, high: 0.36, flat: 0.45, way: [0, 0, -1], long: 1.1, group: up > 0 ? 0 : 1, kind: 'lip' }); }
    // The crest down its back, tallest over its shoulders, and on along its tail; the pale one under its throat.
    for (let z = 0.105, k = 0; z > -0.95; k++) { const u = smooth(-0.95, -0.35, z) * smooth(0.13, 0.03, z), r = 0.0036 + 0.0040 * u, q = over(z, 1); if (q) seeds.push({ ...q, r, high: 0.9 + 1.7 * u + 0.3 * hash(k, 3, 1), point: 1, lean: 0.55, way: [0, 0, -1], kind: 'crest' }); z -= r * 1.75; }
    for (let z = 0.400, k = 0; z > 0.075; k++) { const u = Math.sin(Math.PI * clamp((0.41 - z) / 0.34)), r = 0.0036 + 0.0030 * u, q = over(z, -1); if (q) seeds.push({ ...q, r, high: 1.0 + 1.3 * u + 0.3 * hash(k, 5, 1), point: 1, lean: 0.5, way: [0, 0, -1], group: below(q.p), kind: 'beard' }); z -= r * 1.8; }
    // The ridges from its brows to its nose, and up round its helmet: knobbed.
    const row = (a, b, many, r0, r1, more) => { for (const s of [1, -1]) for (let k = 0; k <= many; k++) { const u = k / many, c = V.mix(a, b, u); let best = -1, h = -1e9; for (let v = 0; v < n; v++) { const d = V.sub([P[3 * v] * s, P[3 * v + 1], P[3 * v + 2]], c); if (Math.abs(d[2]) > 0.006 || V.len(d) > 0.024) continue; const q = 0.75 * d[0] + 0.66 * d[1]; if (q > h) { h = q; best = v; } } if (best >= 0) seeds.push({ p: [P[3 * best], P[3 * best + 1], P[3 * best + 2]], n: [N[3 * best], N[3 * best + 1], N[3 * best + 2]], r: r0 + (r1 - r0) * u, high: 0.75, flat: 0.1, way: [0, 0, -1], ...more }); } };
    row([0.041, 0.449, 0.292], [0.0175, 0.4130, 0.466], 19, 0.0050, 0.0052, { kind: 'ridge' }); row([0.036, 0.455, 0.280], [0.020, 0.508, 0.148], 16, 0.0050, 0.0050, { kind: 'ridge' });
    // Its nostrils.
    for (const s of [1, -1]) { const q = outer(0.3985, 0.464, s); if (q) seeds.push({ ...q, r: 0.0034, high: 0.10, flat: 0.8, long: 1.3, way: [0, -0.5, -1], kind: 'nostril' }); }
    // Round the opening of each eye, rings of small ones: its lid.
    for (const s of [1, -1]) { const way = [EYE.way[0] * s, EYE.way[1], EYE.way[2]], side = V.unit(V.cross([0, 1, 0], way)), up = V.cross(way, side), root = [EYE.root[0] * s, EYE.root[1], EYE.root[2]];
        for (const [rho, many, r, high] of [[0.0108, 20, 0.0017, 0.95], [0.0141, 24, 0.0019, 0.55], [0.0178, 28, 0.0021, 0.45]]) for (let k = 0; k < many; k++) { const a = (k + 0.5 * (many % 8 ? 1 : 0)) / many * 2 * Math.PI, d = V.add(V.mul(side, Math.cos(a)), V.mul(up, Math.sin(a))), h = 0.0465 + Math.sqrt(0.0235 ** 2 - rho * rho); seeds.push({ p: V.add(root, V.add(V.mul(way, h), V.mul(d, rho))), n: V.unit(V.add(V.mul(way, h - 0.0465), V.mul(d, rho))), r, high, way: d, kind: 'lid' }); } }
    // Its claws.
    for (const e of ['F', 'H']) for (const s of [1, -1]) for (const side of ['out', 'in']) { const w = side === 'out' ? 1 : -1; for (let k = 0; k < many(e, side); k++) { const a = 2.36, p = toeAt(e, side, k, a, BOUGH + 0.0150); seeds.push({ p: [s * p[0], p[1], p[2]], n: V.unit([s * w * Math.cos(a - 0.35), -Math.sin(a - 0.35), 0]), r: 0.0052, high: 3.2, point: 1, lean: 0.9, way: [-s * w, 0.2, 0], kind: 'claw' }); } }

    const say = (p, m, v) => {
        const k = boneAt(v), z = p[2], y = p[1], x = Math.abs(p[0]), big = noise(p, 60), g = { way: [0, -0.25, -1], kind: 'body', group: below(p), high: 0.42, flat: 0.15 };
        const eye = onTurret(p); if (eye > 0) { const { h, r, off } = eyeOf(p); if (r < 0.0195 && h > 0.05) return null; return { r: 0.0024 + 0.0013 * smooth(0.020, 0.050, r), way: off, high: 0.36, kind: 'eye', group: 0 }; }
        if (/(out|in)t?$/.test(k)) return { ...g, r: 0.0034, high: 0.32, flat: 0.3, kind: 'foot' };
        if (/^[FH][LR]/.test(k)) return { ...g, r: 0.0034 + 0.0016 * smooth(0.45, 0.75, big), way: [0, -1, 0], kind: 'leg' };
        if (k.startsWith('tail')) { const u = clamp((-0.455 - z) / TAIL_LONG); return { ...g, r: 0.0037 - 0.0019 * u, long: 0.9, flat: 0.35, kind: 'tail' }; }
        if (z > 0.155) { const top = smooth(0.42, 0.45, y); if (y < 0.352 || z < 0.19 && y < 0.42) return { ...g, r: 0.0031, kind: 'throat' }; return { ...g, r: 0.0036 + 0.0022 * top * smooth(0.3, 0.7, big) + 0.0012 * smooth(0.40, 0.47, z), flat: 0.35, high: 0.34, kind: 'head' }; }
        // (On its sides larger ones scattered among the small.)
        return { ...g, r: 0.0030 + 0.0019 * smooth(0.50, 0.72, big) + 0.0006 * smooth(0.2, 0.35, y), high: 0.46 };
    };
    const own = (p, m, v) => { const g = say(p, m, v); if (g && g.kind !== 'eye') g.r *= 0.82; return g; }, apart = (g, h) => (g.group ?? 0) !== (h.group ?? 0) && atLip(g.p) && atLip(h.p);
    const ways = [{}, ...DRAWN].map((pose) => posed(skin, pose));
    return ways.slice(1).reduce((hide, way) => between(skin, hide, way, ways, { say: own, close, round, rings, apart }), covered(skin, { say: own, seeds, close, round, rings, apart }));
}

/** How it is turned where its skin is drawn out the most, a bone against the one it hangs from (an axis times an angle), its left; its right is the same in a mirror, but for what is named for it.
 *  One with its eyes forward, its hands open and hanging and a hip trailing as it leans; one with its eyes back and its wrists bent the other way. */
const HANDS = Object.fromEntries(['F', 'H'].flatMap((e) => [['out', 1], ['in', -1]].flatMap(([side, w]) => [[`${e}L${side}`, [0, 0, 0.36 * w]], [`${e}L${side}t`, [0, 0, 0.90 * w]]])));
const DRAWN = [{ eyeL: [-0.03, -0.57, 0.11], FL2: [-0.50, 0.28, -0.20], HL2: [-0.28, -0.25, 0.25], HL0: [0.82, 0.94, -0.51], FL0: [0.10, -0.28, 0.35], ...HANDS }, { eyeL: [0, 0.35, 0.36], FL2: [0.10, 0.45, 0.40], HL2: [0.52, 0, -0.17], HL0: [-0.10, 0.22, 0.25], ...HANDS }];

const get = (A, v) => [A[3 * v], A[3 * v + 1], A[3 * v + 2]];
/** Its skin in `pose`: Q, its places; gone(v), how place v has gone there; out(x), how far x is out of it. */
function posed({ P, I, W, B }, pose) {
    const n = P.length / 3, M = [];
    NAMES.forEach((name, i) => { const a = AT[i], up = UP[i] < 0 ? { m: ONE, d: [0, 0, 0] } : M[UP[i]], left = pose[name.replace(/^([FH]|eye)R/, '$1L')], k = left && (/^([FH]|eye)R/.test(name) ? [left[0], -left[1], -left[2]] : left), l = k ? V.len(k) : 0, m = l > 1e-6 ? mul(up.m, about(V.mul(k, 1 / l), l)) : up.m; M.push({ m, d: V.sub(V.add(turn(up.m, a), up.d), turn(m, a)) }); });
    const gone = (v) => { const m = new Array(9).fill(0), d = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = W[4 * v + k]; if (!w) continue; const b = M[B[4 * v + k]]; for (let e = 0; e < 9; e++) m[e] += w * b.m[e]; for (let e = 0; e < 3; e++) d[e] += w * b.d[e]; } return { m, d }; };
    const Q = new Float32Array(3 * n); for (let v = 0; v < n; v++) { const g = gone(v); Q.set(V.add(turn(g.m, get(P, v)), g.d), 3 * v); }
    const N = normalsOf(Q, I), lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < 3 * n; i++) { lo[i % 3] = Math.min(lo[i % 3], Q[i]); hi[i % 3] = Math.max(hi[i % 3], Q[i]); }
    const by = grid(0.012, [lo, hi], n); for (let v = 0; v < n; v++) by.put(v, Q[3 * v], Q[3 * v + 1], Q[3 * v + 2]);
    const out = (x) => { let best = 1e9, u = -1; const many = by.near(x[0], x[1], x[2], 0.012); for (let k = 0; k < many; k++) { const v = by.found[k], l = (Q[3 * v] - x[0]) ** 2 + (Q[3 * v + 1] - x[1]) ** 2 + (Q[3 * v + 2] - x[2]) ** 2; if (l < best) { best = l; u = v; } } return u < 0 ? 1 : V.dot(V.sub(x, get(Q, u)), get(N, u)); };
    return { Q, gone, out };
}

/** Small granules between its scales, where the skin is drawn out in a pose of it: planted on it as it is then, in the room there is, and taken back with it. When it is not drawn out they lie in under the others.
 *  ways: its skin in each pose they are to lie well in, the first as it was made. */
function between(skin, hide, { Q, gone }, ways, { say, close, round, rings, apart }) {
    const { P, I, W, B } = skin, n = P.length / 3;
    // (The fold a turret stands in has no room for a scale as it is made, however little wider it becomes.)
    const foot = (p) => { if (p[2] < 0.318 || p[1] > 0.440 || p[1] < lipAt(p[2]) + 0.006) return false; const { h, r } = eyeOf(p); return h > -0.030 && h < 0.030 && r < 0.072; };
    // (How much wider each place of it has become; and what is near one that has: its scales are what the new ones make room for.)
    const was = new Float32Array(n), is = new Float32Array(n), wide = (A, t) => { const a = get(A, I[t]); return V.len(V.cross(V.sub(get(A, I[t + 1]), a), V.sub(get(A, I[t + 2]), a))); }; for (let t = 0; t < I.length; t += 3) { const a = wide(P, t), b = wide(Q, t); for (let e = 0; e < 3; e++) { was[I[t + e]] += a; is[I[t + e]] += b; } }
    const open = new Uint8Array(n); for (let v = 0; v < n; v++) open[v] = is[v] > 1.18 * was[v] || foot(get(P, v)) ? 1 : 0; let by = open; for (let r = 0; r < 6; r++) { const o = by.slice(); for (let t = 0; t < I.length; t += 3) if (by[I[t]] || by[I[t + 1]] || by[I[t + 2]]) o[I[t]] = o[I[t + 1]] = o[I[t + 2]] = 1; by = o; }
    const seeds = hide.pieces.filter((g) => g.v >= 0 && by[g.v]).map((g) => { const { m, d } = gone(g.v); return { ...g, p: V.add(turn(m, g.p), d), n: V.unit(turn(m, g.n)), way: turn(m, g.t) }; });
    const more = covered({ P: Q, N: normalsOf(Q, I), I, W, B }, { seeds, close, round, rings, apart, seed: 11, say: (p, m, v) => { if (!open[v]) return null; const g = say(get(P, v), get(skin.N, v), v); return g && { ...g, r: Math.min(/^(eye|head)/.test(NAMES[B[4 * v]]) ? 0.0019 : 0.0024, 0.72 * g.r), way: turn(gone(v).m, g.way), high: 0.34, long: 1 }; } });
    // Back to where they are when it stands as it was made: each whole, by the hold it has.
    // (One that would be wholly under the skin then is left out, and one that would stand off it, then or bent any of these ways. Under the others, in a crease, is where they belong.)
    const back = (g) => { const { m, d } = gone(g.v), r = [[m[0], m[1], m[2]], [m[3], m[4], m[5]], [m[6], m[7], m[8]]], c = [V.cross(r[1], r[2]), V.cross(r[2], r[0]), V.cross(r[0], r[1])], det = V.dot(r[0], c[0]); return { d, home: (x) => [0, 1, 2].map((e) => (c[0][e] * x[0] + c[1][e] * x[1] + c[2][e] * x[2]) / det) }; };
    const S = seeds.length, each = more.each, on = []; for (let i = S; i < more.count; i++) { const g = more.pieces[i]; if (g.v < 0) continue; const { d, home } = back(g), at = (k) => home(V.sub(get(more.P, i * each + k), d)), top = at(0); let seen = /^(eye|head)/.test(NAMES[B[4 * g.v]]) /* (behind a turret they are to be under it, until it turns) */; for (let k = 0; k < each && !seen; k++) seen = ways[0].out(at(k)) > 0.0004; if (seen && ways.every((w) => { const q = w.gone(g.v); return w.out(V.add(turn(q.m, top), q.d)) < (foot(get(P, g.v)) ? 0.0080 : 0.0025) /* (in that fold the nearest skin is its other side) */; })) on.push(i); }
    const p = [], q = [], pieces = [], pick = (A, k) => { const o = new A.constructor(on.length * each * k); on.forEach((i, j) => o.set(A.subarray(i * each * k, (i + 1) * each * k), j * each * k)); return o; }, U = pick(more.U, 2), J = more.I.length / more.count, K = new Uint32Array(on.length * J);
    on.forEach((i, j) => { const g = more.pieces[i], { d, home } = back(g);
        for (let k = i * each; k < (i + 1) * each; k++) { p.push(...home(V.sub(get(more.P, k), d))); q.push(...V.unit(home(get(more.N, k)))); } for (let k = 0; k < each; k++) U[2 * (j * each + k)] = hide.count + j; for (let k = 0; k < J; k++) K[j * J + k] = more.I[i * J + k] + (hide.count + j - i) * each;
        pieces.push({ ...g, p: home(V.sub(g.p, d)), n: V.unit(home(g.n)), t: V.unit(home(g.t)), b: V.unit(home(g.b)), way: home(g.t), set: false }); });
    const both = (a, b) => { const o = new a.constructor(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
    return { count: hide.count + on.length, pieces: [...hide.pieces, ...pieces], P: both(hide.P, p), N: both(hide.N, q), U: both(hide.U, U), W: both(hide.W, pick(more.W, 4)), B: both(hide.B, pick(more.B, 4)), I: both(hide.I, K), each };
}

// ── Its colours ──────────────────────────────────────────────────────────────
const LEAF = [0.050, 0.150, 0.038], MOSS = [0.075, 0.120, 0.030], SEA = [0.008, 0.235, 0.175], LIME = [0.290, 0.400, 0.025], RED = [0.480, 0.030, 0.012], RUST = [0.135, 0.040, 0.018], GOLD = [0.720, 0.330, 0.018], SKY = [0.200, 0.560, 0.620], PALE = [0.330, 0.390, 0.270], IVORY = [0.600, 0.570, 0.420], DEEP = [0.010, 0.060, 0.090];
/** What one place of it is, at rest and showing: [colour, colour]. `r`: its own number, 0..1. */
export function tones(p, kind, r) {
    const z = p[2], y = p[1], wob = noise(p, 9) - 0.5, fine = noise(p, 38, 7), tail = z < -0.46; let calm = V.mix(LEAF, MOSS, noise(p, 14, 3)), bold = V.mix(SEA, LIME, clamp(smooth(0.34, 0.47, y + 0.10 * wob) * 0.85 + 0.25 * (fine - 0.5)));
    // Bars down its sides, leaning, broken at their edges scale by scale; bands round its tail and its legs.
    const slant = z + 0.16 * (y - 0.32) + 0.050 * wob, turnOf = (v, step) => Math.abs(((v / step) % 1 + 1) % 1 - 0.5) * 2, edge = 0.34 * (r - 0.5) + 0.30 * (fine - 0.5);
    let bar = tail ? smooth(0.42, 0.62, turnOf(z + 0.012 * wob, 0.098) + 0.5 * edge) : /leg|foot/.test(kind) ? smooth(0.40, 0.66, turnOf(y + 0.15 * z + 0.02 * wob, 0.062) + edge) : smooth(0.40, 0.62, turnOf(slant, 0.122) + edge) * smooth(0.135, 0.20, y);
    // (How much a place is its head, and its throat: by where it is, scale by scale, so that no line shows where one ends.)
    const skin = /body|head|throat|ridge|lip|crest/.test(kind), ragged = 0.030 * wob + 0.022 * (r - 0.5), gorge = skin ? smooth(0.085, 0.165, z + ragged) * smooth(0.440, 0.375, y + ragged) * smooth(0.375, 0.345, lipAt(z) > y ? 0 : y) : 0, face = skin ? smooth(0.115, 0.185, z + ragged) : 0;
    bar *= 1 - Math.max(gorge, face);
    calm = V.mix(calm, RUST, 0.85 * bar); bold = V.mix(bold, V.mix(RED, GOLD, 0.75 * smooth(0.60, 0.42, bar + 0.4 * (r - 0.5)) * bar), bar);
    // The pale line from its jaw along the middle of its side.
    if (!tail && /body|throat/.test(kind)) { const line = smooth(0.019, 0.010, Math.abs(y - (0.345 - 0.10 * smooth(-0.1, -0.42, z) + 0.018 * wob)) + 0.010 * (r - 0.5)) * smooth(0.15, 0.10, z) * smooth(-0.43, -0.36, z); calm = V.mix(calm, PALE, 0.85 * line); bold = V.mix(bold, V.mix(SKY, IVORY, 0.45), line); }
    if (face > 0) { const { r: far, off } = eyeOf(p), rays = smooth(0.35, 0.75, Math.sin(9 * Math.atan2(off[1], off[2]) + 5 * wob)) * smooth(0.13, 0.06, far) * smooth(0.2, 0.26, z); bold = V.mix(bold, V.mix(V.mix(SEA, LIME, smooth(0.42, 0.50, y)), RED, 0.9 * rays * (0.5 + r)), face); calm = V.mix(calm, RUST, 0.6 * rays * face); if (kind === 'ridge') { bold = V.mix(bold, SKY, 0.45 + 0.35 * r); calm = V.mix(calm, PALE, 0.35); } }
    if (gorge > 0) { const s = smooth(0.35, 0.65, fine + 0.3 * (r - 0.5)); bold = V.mix(bold, V.mix(V.mix(LIME, GOLD, 0.45), RED, 0.75 * s * smooth(0.25, 0.32, y)), gorge); calm = V.mix(calm, PALE, 0.35 * gorge); }
    if (kind === 'lip') { bold = V.mix(V.mix(SEA, GOLD, 0.55), LIME, 0.3 * r); calm = V.mix(calm, PALE, 0.30); }
    if (/eye|lid/.test(kind)) { const { r: far, off } = eyeOf(p), spoke = smooth(0.25, 0.7, Math.sin(8 * Math.atan2(off[1], off[2]) + 1.2 * Math.sin(80 * far))); bold = V.mix(V.mix(GOLD, LIME, 0.55), RED, 0.9 * spoke); calm = V.mix(V.mix(LEAF, PALE, 0.4), RUST, 0.8 * spoke); if (kind === 'lid') { bold = V.mix(GOLD, LIME, 0.35); calm = V.mix(MOSS, GOLD, 0.25); } }
    if (kind === 'beard') { bold = IVORY; calm = V.mix(IVORY, PALE, 0.5); } if (kind === 'crest') { bold = V.mix(bold, GOLD, 0.35); calm = V.mix(calm, PALE, 0.3); } if (kind === 'claw') return [[0.10, 0.075, 0.05], [0.10, 0.075, 0.05]];
    if (kind === 'nostril') return [[0.004, 0.004, 0.003], [0.004, 0.004, 0.003]];
    // Its belly paler; and here and there one scale of another colour.
    if (/body/.test(kind)) { const low = smooth(0.21, 0.15, y); calm = V.mix(calm, PALE, 0.5 * low); bold = V.mix(bold, V.mix(LIME, IVORY, 0.4), 0.6 * low); }
    if (/body|leg|tail|head/.test(kind) && r > 0.93) { bold = V.mix(bold, r > 0.965 ? GOLD : SKY, 0.75); calm = V.mix(calm, r > 0.965 ? RUST : DEEP, 0.55); }
    const lit = 0.80 + 0.40 * hash(Math.floor(r * 1e6), 7, 1); return [V.mul(calm, lit), V.mul(bold, lit)];
}
/** For each scale, eight numbers: its colour at rest and its own number; its colour showing, and when it goes over (0 its nose .. 1 its tail's end). */
export function painted(hide) {
    const rnd = random(23), D = new Float32Array(8 * hide.count);
    hide.pieces.forEach((g, i) => { const r = rnd(), [a, b] = tones(g.p, g.kind, r), u = clamp((0.49 - g.p[2]) / 2.0) ** 0.8; D.set([...a, r, ...b, clamp(0.9 * u + 0.16 * (noise(g.p, 11, 5) - 0.5) + 0.10 * rnd())], 8 * i); });
    return D;
}
