// A European badger, some twenty kilos before the winter: a low wedge, narrow at the nose and broadest over its haunches, on short legs that are
// all muscle, its fore feet spades. Its bones, its flesh, and the skin over them. +Z its way, +X its left, +Y up, metres,
// its feet on y = 0. It is made with its mouth a hand's turn open (OPEN), so that its lips are two; shut, its jaw is
// turned back by that (motion.js, and stand() in look.js).
import { V, clamp, smooth, rx, turn } from '../../bodies/vec.js';
import { making } from '../../bodies/plain.js';
import { kept } from '../../bodies/kept.js';

// ── Bones ────────────────────────────────────────────────────────────────────
export const OPEN = 0.30, HINGE = [0, 0.187, 0.296];
/** A place on its shut jaw, where it is as made. */
export const agape = (p) => V.add(HINGE, turn(rx(OPEN), V.sub(p, HINGE)));
export const EYE = { at: [0.0308, 0.2160, 0.3535], r: 0.0068, way: V.unit([0.70, 0.20, 0.685]) };
export const TAIL_END = [0, 0.150, -0.372];
const BONES = [
    ['mid', [0, 0.190, -0.030], null], ['loin', [0, 0.196, -0.105], 'mid'], ['pelvis', [0, 0.200, -0.165], 'loin'], ['chest', [0, 0.190, 0.045], 'mid'],
    ['neck0', [0, 0.196, 0.150], 'chest'], ['neck1', [0, 0.200, 0.205], 'neck0'], ['head', [0, 0.203, 0.262], 'neck1'], ['jaw', HINGE, 'head'], ['tongue', agape([0, 0.1765, 0.330]), 'jaw'],
    ['earL', [0.0415, 0.2300, 0.2820], 'head'], ['earR', [-0.0415, 0.2300, 0.2820], 'head'],
    ['tail0', [0, 0.215, -0.245], 'pelvis'], ['tail1', [0, 0.200, -0.290], 'tail0'], ['tail2', [0, 0.177, -0.333], 'tail1'],
];
for (const s of [1, -1]) BONES.push([s > 0 ? 'eyeL' : 'eyeR', [EYE.at[0] * s, EYE.at[1], EYE.at[2]], 'head']);
for (const s of [1, -1]) for (const l of ['U', 'D']) BONES.push([`lid${s > 0 ? 'L' : 'R'}${l}`, [EYE.at[0] * s, EYE.at[1], EYE.at[2]], 'head']);
// Its legs: 0 left hind, 1 left fore, 2 right hind, 3 right fore. A fore leg hangs from its blade, which slides on its ribs.
for (const [n, s] of [[1, 1], [3, -1]]) BONES.push([`leg${n}.0`, [0.034 * s, 0.256, 0.082], 'chest'], [`leg${n}.1`, [0.058 * s, 0.182, 0.138], `leg${n}.0`], [`leg${n}.2`, [0.073 * s, 0.112, 0.080], `leg${n}.1`], [`leg${n}.3`, [0.065 * s, 0.036, 0.100], `leg${n}.2`], [`leg${n}.4`, [0.066 * s, 0.015, 0.124], `leg${n}.3`]);
for (const [n, s] of [[0, 1], [2, -1]]) BONES.push([`leg${n}.0`, [0.050 * s, 0.200, -0.190], 'pelvis'], [`leg${n}.1`, [0.080 * s, 0.122, -0.138], `leg${n}.0`], [`leg${n}.2`, [0.070 * s, 0.052, -0.210], `leg${n}.1`], [`leg${n}.3`, [0.070 * s, 0.015, -0.168], `leg${n}.2`]);
// What is loose on it, fat and slack skin, and the muscles that swell: [bone, what carries it, where, how far about it the skin follows (m), how much, how it swings (Hz)]. motion.js moves them.
export const LOOSE = [['belly', 'mid', [0, 0.100, -0.050], 0.075, 0.85, 3.4], ['scruff', 'neck0', [0, 0.258, 0.130], 0.060, 0.75, 4.2], ['dewlap', 'neck0', [0, 0.130, 0.185], 0.050, 0.7, 4.0]];
for (const [k, s, f, h] of [['L', 1, 1, 0], ['R', -1, 3, 2]]) LOOSE.push([`flank${k}`, 'loin', [0.100 * s, 0.165, -0.075], 0.072, 0.85, 3.6], [`rump${k}`, 'pelvis', [0.075 * s, 0.215, -0.195], 0.060, 0.75, 3.9], [`rib${k}`, 'chest', [0.090 * s, 0.180, 0.020], 0.062, 0.7, 4.6],
    [`blade${k}`, 'chest', [0.045 * s, 0.248, 0.088], 0.045, 0.85, 7], [`arm${k}`, `leg${f}.1`, [0.082 * s, 0.150, 0.095], 0.038, 0.75, 7], [`ham${k}`, `leg${h}.0`, [0.092 * s, 0.150, -0.185], 0.050, 0.75, 6]);
for (const [n, up, at] of LOOSE) BONES.push([n, at, up]);
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, a]) => a), UP = BONES.map(([, , p]) => (p === null ? -1 : OF[p]));
/** Its muzzle is longer than it is written down here: what lies ahead of its eyes is drawn out by a sixth. inward: back to as it is written. */
const FROM_Z = 0.352, OUT = 1.16; export const drawnOut = ([x, y, z]) => [x, y, z > FROM_Z ? FROM_Z + (z - FROM_Z) * OUT : z], inward = ([x, y, z]) => [x, y, z > FROM_Z ? FROM_Z + (z - FROM_Z) / OUT : z];
/** What of it opens or lies apart by design: its lips. */
export const MEANT = { open: /^(jaw|head)/ };
/** Its toes, across and ahead of its paw's middle: fore, hind. The claws go on from their ends. */
export const TOES = { fore: [[-0.0235, 0.012], [-0.0122, 0.022], [0, 0.0255], [0.0122, 0.022], [0.0235, 0.012]], hind: [[-0.0200, 0.012], [-0.0102, 0.021], [0, 0.0240], [0.0102, 0.021], [0.0200, 0.012]] };

// ── Flesh ────────────────────────────────────────────────────────────────────
export function flesh() {
    const parts = [], put = (bone, a, b, ra, rb, more = {}) => parts.push({ a: drawnOut(a), b: drawnOut(b), ra, rb, bone: OF[bone], ...more });
    const both = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone.replace('*', s > 0 ? '1' : '3').replace('^', s > 0 ? '0' : '2'), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    // Its trunk: a keg that widens to its haunches, its belly low and broad.
    const T = { melt: 0.034, run: 1 };
    put('chest', [0, 0.182, 0.140], [0, 0.182, 0.050], 0.066, 0.078, { flat: 0.98, flatb: 1.10, down: 1.06, ...T });
    put('mid', [0, 0.182, 0.050], [0, 0.183, -0.050], 0.078, 0.086, { flat: 1.10, flatb: 1.20, down: 1.04, ...T });
    put('loin', [0, 0.183, -0.050], [0, 0.187, -0.130], 0.086, 0.086, { flat: 1.20, flatb: 1.20, down: 1.02, ...T });
    put('pelvis', [0, 0.187, -0.130], [0, 0.194, -0.205], 0.086, 0.070, { flat: 1.20, flatb: 1.16, ...T });
    put('pelvis', [0, 0.194, -0.205], [0, 0.204, -0.250], 0.070, 0.036, { flat: 1.16, flatb: 1.05, ...T });
    // The long muscles either side of its spine.
    both('chest', [0.020, 0.234, 0.080], [0.024, 0.240, 0.000], 0.028, 0.030, { melt: 0.034, run: 4 }); both('loin', [0.024, 0.240, 0.000], [0.028, 0.252, -0.105], 0.030, 0.034, { melt: 0.034, run: 4 }); both('pelvis', [0.028, 0.252, -0.105], [0.022, 0.246, -0.195], 0.034, 0.030, { melt: 0.034, run: 4 });
    // Its neck, as thick as its head is broad, set low.
    const N = { melt: 0.030, run: 2 };
    put('neck0', [0, 0.188, 0.125], [0, 0.196, 0.190], 0.066, 0.056, { flat: 1.0, flatb: 1.02, ...N }); put('neck1', [0, 0.196, 0.190], [0, 0.203, 0.262], 0.056, 0.042, { flat: 1.02, flatb: 1.06, ...N });
    put('neck0', [0, 0.222, 0.090], [0, 0.232, 0.190], 0.034, 0.024, { melt: 0.03 }); both('neck0', [0.030, 0.150, 0.150], [0.018, 0.166, 0.240], 0.030, 0.020, { melt: 0.026 });
    // Its head: a long low wedge; the great muscles that shut its jaw, over its temples and down its cheeks, a crest between them; its muzzle long, a little dished, broad at the nose.
    put('head', [0, 0.2060, 0.268], [0, 0.2055, 0.322], 0.0345, 0.0285, { flat: 1.14, flatb: 1.06, melt: 0.013 });
    put('head', [0, 0.2330, 0.268], [0, 0.2265, 0.322], 0.0090, 0.0070, { melt: 0.013 });
    both('head', [0.0225, 0.2170, 0.278], [0.0185, 0.2150, 0.3200], 0.0185, 0.0135, { melt: 0.011 });
    both('head', [0.0330, 0.1960, 0.282], [0.0290, 0.1930, 0.3210], 0.0205, 0.0135, { flat: 0.85, melt: 0.012 });
    both('head', [0.0345, 0.2070, 0.306], [0.0245, 0.2010, 0.3520], 0.0100, 0.0070, { melt: 0.009 });                                  // the cheek's bone
    put('head', [0, 0.2070, 0.318], [0, 0.1960, 0.3700], 0.0228, 0.0162, { flat: 0.95, flatb: 0.98, square: 0.25, melt: 0.010 });
    put('head', [0, 0.1960, 0.3680], [0, 0.1915, 0.4060], 0.0162, 0.0128, { flat: 0.98, flatb: 1.12, square: 0.25, melt: 0.007 });
    both('head', [0.0112, 0.1860, 0.3560], [0.0080, 0.1850, 0.3980], 0.0086, 0.0076, { melt: 0.007 });                                 // its lips' pads
    both('head', [0.0165, 0.2255, 0.3260], [0.0230, 0.2222, 0.3480], 0.0078, 0.0058, { melt: 0.006 });                                 // its brows
    both('head', V.add(EYE.at, V.mul(EYE.way, 0.001)), V.add(EYE.at, V.mul(EYE.way, 0.010)), 0.0066, 0.0076, { cut: true, melt: 0.002 });                  // no wider than the ball that fills it
    // Its lower jaw, hung open.
    const J = (a, b, ra, rb, more) => { put('jaw', agape(a), agape(b), ra, rb, more); };
    J([0, 0.1700, 0.308], [0, 0.1690, 0.3860], 0.0135, 0.0070, { flat: 1.55, flatb: 1.45, melt: 0.006 }); for (const s of [1, -1]) J([0.0230 * s, 0.1750, 0.300], [0.0100 * s, 0.1700, 0.3780], 0.0100, 0.0062, { melt: 0.005 });
    // Its fore legs: the blade's muscle, a short upper arm, a forearm as thick as a wrist of ours, turned a little in; a broad flat paw.
    both('leg*.0', [0.038, 0.226, 0.075], [0.055, 0.184, 0.130], 0.028, 0.034, { flat: 0.68, melt: 0.024 });
    both('leg*.1', [0.055, 0.180, 0.130], [0.070, 0.120, 0.086], 0.034, 0.027, { flat: 0.80, melt: 0.020 });
    both('leg*.1', [0.056, 0.186, 0.082], [0.073, 0.124, 0.066], 0.032, 0.019, { flat: 0.72, melt: 0.020 });                            // behind its arm
    both('leg*.2', [0.072, 0.114, 0.082], [0.0655, 0.044, 0.098], 0.0245, 0.0165, { mid: 0.0235, melt: 0.012 });
    both('leg*.3', [0.0655, 0.040, 0.099], [0.066, 0.020, 0.118], 0.0170, 0.0150, { flat: 1.25, melt: 0.008 });
    // Its hind legs: thighs broad as hams, short shins, the heel near the ground.
    both('leg^.0', [0.050, 0.200, -0.180], [0.080, 0.132, -0.142], 0.050, 0.033, { flat: 0.74, melt: 0.024 }); both('leg^.0', [0.054, 0.190, -0.212], [0.080, 0.128, -0.176], 0.040, 0.025, { flat: 0.72, melt: 0.024 });
    both('leg^.1', [0.080, 0.122, -0.142], [0.0710, 0.058, -0.204], 0.0265, 0.0150, { mid: 0.0225, flat: 0.9, melt: 0.013 }); both('leg^.1', [0.079, 0.116, -0.168], [0.071, 0.066, -0.208], 0.0200, 0.0110, { melt: 0.012 });
    both('leg^.2', [0.070, 0.050, -0.206], [0.070, 0.019, -0.172], 0.0155, 0.0145, { flat: 1.10, melt: 0.008 });
    for (const [leg, x0, z0, L] of [['leg*.4', 0.066, 0.124, TOES.fore], ['leg^.3', 0.070, -0.168, TOES.hind]]) {
        both(leg, [x0, 0.0155, z0 - 0.007], [x0, 0.0140, z0 + 0.007], 0.0150, 0.0138, { flat: 1.42, melt: 0.006 });
        for (const [dx, dz] of L) both(leg, [x0 + 0.72 * dx, 0.0135, z0 + 0.3 * dz], [x0 + dx, 0.0092, z0 + dz], 0.0076, 0.0066, { melt: 0.0016 });
    }
    // Its tail: a hand long, all brush.
    const Q = [AT[OF.tail0], AT[OF.tail1], AT[OF.tail2], TAIL_END], R = [0.022, 0.015, 0.012, 0.006]; for (let i = 0; i < 3; i++) put(`tail${i}`, Q[i], Q[i + 1], R[i], R[i + 1], { melt: 0.014, run: 3 });
    return parts;
}

// ── Skin ─────────────────────────────────────────────────────────────────────
/** Each place's neighbours over the skin: those of v are to[start[v]] .. to[start[v + 1] - 1]. */
export function neighbours(I, n) {
    const sets = Array.from({ length: n }, () => new Set()); for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + (k + 1) % 3]; sets[a].add(b); sets[b].add(a); }
    const start = new Int32Array(n + 1), to = new Int32Array(sets.reduce((s, x) => s + x.size, 0)); let o = 0; for (let v = 0; v < n; v++) { start[v] = o; for (const u of sets[v]) to[o++] = u; } start[n] = o; return { start, to };
}
/** Bumps its making leaves eased away, in and out by turns so that it does not shrink. how(v): how much, 0..1. */
function eased(P, start, to, how, rounds) {
    const n = P.length / 3, on = [], D = new Float32Array(3 * n); for (let v = 0; v < n; v++) { const k = start[v + 1] > start[v] ? how(v) : 0; if (k > 0) on.push([v, k]); }
    for (let r = 0; r < rounds; r++) { const by = r % 2 ? -0.53 : 0.50; for (const [v] of on) { let x = 0, y = 0, z = 0; const a = start[v], e = start[v + 1]; for (let q = a; q < e; q++) { const u = 3 * to[q]; x += P[u]; y += P[u + 1]; z += P[u + 2]; } D[3 * v] = x / (e - a) - P[3 * v]; D[3 * v + 1] = y / (e - a) - P[3 * v + 1]; D[3 * v + 2] = z / (e - a) - P[3 * v + 2]; } for (const [v, k] of on) for (let e = 0; e < 3; e++) P[3 * v + e] += by * k * D[3 * v + e]; }
}
/** How far a place of its face belongs to its jaw (0..1): all that lies under a line from its hinge out through its open mouth. */
const onJaw = (as) => { const p = inward(as); return smooth(-0.0015, 0.0015, 0.1765 - 0.16 * (p[2] - HINGE[2]) - p[1]) * smooth(HINGE[2] + 0.002, 0.334, p[2]); };
/** How its bones hold its skin: what the flesh says, evened along the skin, wide over its trunk, narrow in legs and lips; and then what is loose takes its share. */
function held(P, w, b, start, to) {
    // (Only the bones that hold anything are walked: `of` says which each is.)
    const n = P.length / 3, used = [...new Set(b)].sort((x, y) => x - y), K = used.length, of = Object.fromEntries(used.map((x, i) => [x, i])); let A = new Float32Array(n * K), Z = new Float32Array(n * K); const times = new Int32Array(n);
    for (let v = 0; v < n; v++) { for (let k = 0; k < 4; k++) A[v * K + of[b[4 * v + k]]] += w[4 * v + k]; const name = NAMES[b[4 * v]], y = P[3 * v + 1], z = P[3 * v + 2];
        if ((name === 'head' || name === 'jaw') && z > 0.300) { const h = v * K + of[OF.head], j = v * K + of[OF.jaw], all = A[h] + A[j], u = onJaw([P[3 * v], y, z]); A[h] = all * (1 - u); A[j] = all * u; }
        // (A paw holds nothing above its wrist or its hock: that goes with the bone over it.)
        if (y > 0.050) for (const [paw, over] of [['leg1.4', 'leg1.2'], ['leg3.4', 'leg3.2'], ['leg0.3', 'leg0.1'], ['leg2.3', 'leg2.1']]) { const a = v * K + of[OF[paw]]; A[v * K + of[OF[over]]] += A[a]; A[a] = 0; }
        times[v] = name === 'jaw' || (name === 'head' && z > 0.300 && y < 0.196) ? 2 : name === 'head' ? 6 + Math.round(90 * smooth(0.300, 0.262, z)) : name.startsWith('leg') ? 4 + Math.round(70 * smooth(0.085, 0.150, y)) : name.startsWith('tail') ? 20 + Math.round(60 * smooth(-0.31, -0.25, z)) : 96; }
    for (let r = 0; r < 96; r++) { for (let v = 0; v < n; v++) { const a = start[v], e = start[v + 1], s = v * K; if (r >= times[v] || e === a) { for (let k = 0; k < K; k++) Z[s + k] = A[s + k]; continue; } const g = 0.6 / (e - a); for (let k = 0; k < K; k++) Z[s + k] = 0.4 * A[s + k]; for (let j = a; j < e; j++) { const u = to[j] * K; for (let k = 0; k < K; k++) Z[s + k] += g * A[u + k]; } } [A, Z] = [Z, A]; }
    const W = new Float32Array(4 * n), B = new Uint32Array(4 * n);
    for (let v = 0; v < n; v++) {
        const p = [P[3 * v], P[3 * v + 1], P[3 * v + 2]], loose = LOOSE.map(([m, , at, r, most]) => { const d = V.len(V.sub(p, at)) / r; return [OF[m], d < 2 ? most * Math.exp(-1.6 * d * d) * smooth(2, 1.4, d) : 0]; }).filter((m) => m[1] > 0), all = loose.reduce((s, m) => s + m[1], 0), over = Math.max(1, all / 0.80), left = 1 - all / over;
        // (Four at most hold a place. Each gives up as much as the fifth had, so that where one takes over from another there is no step, and the skin does not tear.)
        let sum = 0; for (let k = 0; k < K; k++) sum += A[v * K + k]; const hold = loose.map(([k, x]) => [k, x / over]); for (let k = 0; k < K; k++) if (A[v * K + k] > 1e-5) hold.push([used[k], A[v * K + k] / sum * left]); hold.sort((x, y) => y[1] - x[1]); const fifth = hold[4]?.[1] ?? 0, four = hold.slice(0, 4).map(([k, x]) => [k, x - fifth]), whole = four.reduce((s, m) => s + m[1], 0) || 1;
        four.forEach(([k, x], q) => { B[4 * v + q] = k; W[4 * v + q] = x / whole; });
    }
    return { W, B };
}
/** -> { P, N, I, W, B, start, to }, kept in maps/ until this file changes. */
export const skinOf = (cell = 0.0034) => kept(`badger_skin_${Math.round(cell * 1e5)}`, ['creatures/badger/body.js'], () => { const { start, to, ...s } = grown(cell); return { ...s, start: new Uint32Array(start), to: new Uint32Array(to) }; });
function grown(cell) {
    const made = bro.creature.flesh(flesh(), { cell, melt: 0.010, share: 0.030, parents: UP }), P = made.positions, I = made.indices, n = P.length / 3, { start, to } = neighbours(I, n), at = (v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]];
    const { W, B } = held(P, made.weights, made.bones, start, to), by = (0.0034 / cell) ** 2;
    eased(P, start, to, (v) => { const [, y, z] = at(v); return smooth(0.10, 0.16, y) * smooth(0.27, 0.22, z); }, Math.round(60 * by)); eased(P, start, to, (v) => { const [x, y, z] = at(v), eye = Math.hypot(Math.abs(x) - EYE.at[0], y - EYE.at[1], z - EYE.at[2]); return smooth(0.22, 0.27, z) * smooth(0.008, 0.016, eye); }, Math.round(20 * by)); eased(P, start, to, (v) => (at(v)[1] < 0.12 && at(v)[2] < 0.25 ? 0.8 : 0), Math.round(8 * by));
    const N = new Float32Array(3 * n); for (let t = 0; t < I.length; t += 3) { const a = at(I[t]), m = V.cross(V.sub(at(I[t + 1]), a), V.sub(at(I[t + 2]), a)); for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) N[3 * I[t + k] + e] += m[e]; }
    let out = 0; for (let v = 0; v < n; v += 7) out += N[3 * v] * made.normals[3 * v] + N[3 * v + 1] * made.normals[3 * v + 1] + N[3 * v + 2] * made.normals[3 * v + 2]; const sign = out < 0 ? -1 : 1;
    for (let v = 0; v < n; v++) { const m = V.unit([N[3 * v], N[3 * v + 1], N[3 * v + 2]]); for (let e = 0; e < 3; e++) N[3 * v + e] = sign * m[e]; }
    return { P, N, I, W, B, start, to };
}
export const make = making({ names: NAMES, at: AT, up: UP, parts: flesh, skinOf: (cell) => skinOf(cell) });
export { V, clamp, smooth };
