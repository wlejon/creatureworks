// A panther chameleon, five times as large as life (a metre from its nose to its hips), as it would stand on a bough that runs along z at y = 0.
// Tall and thin through, its back a keel; a helmet behind its head, a ridge from each brow to its nose; eyes in turrets of skin; feet that
// are two bundles of toes, one to each side of the bough. Its tail lies straight back here, and is coiled by its bones.
import { V, about, clamp, drawn, smooth } from '../../bodies/vec.js';
import { evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';
import { heldBy, making } from '../../bodies/plain.js';

export const TAIL = 40, TAIL_LONG = 1.30;
/** How far along its tail its i-th joint is (0 .. 1): nearer together toward its end, which is coiled the tightest. */
export const tailJoint = (i) => 1 - Math.pow(1 - i / TAIL, 1.55);
const tailAt = (u) => [0, 0.300 - 0.012 * u, -0.455 - TAIL_LONG * u], BONES = [
    ['mid', [0, 0.300, -0.130], null], ['pelvis', [0, 0.290, -0.300], 'mid'], ['chest', [0, 0.310, 0.030], 'mid'], ['neck', [0, 0.350, 0.130], 'chest'], ['head', [0, 0.385, 0.190], 'neck'],
    ['jaw', [0, 0.380, 0.222], 'head'], ['throat', [0, 0.322, 0.235], 'jaw'], ['belly', [0, 0.190, -0.110], 'mid'],
];
export const EYE = { root: [0.045, 0.4245, 0.300], way: V.unit([0.93, 0.03, 0.36]), long: 0.066, r: 0.0165 };
/** How thick its tail is at u of its length (half across). */
export const tailWide = (u) => 0.0040 + 0.0290 * Math.pow(1 - u, 1.15);
/** The middle of the round end of a turret, which its two lids turn about: how far out along EYE.way; and the angle that shuts them. */
export const LID_AT = 0.0465, LID_SHUT = 0.50;
// (An eye is its turret, and on that the ball, which is drawn in, and the upper and the lower lid.)
for (const [k, s] of [['L', 1], ['R', -1]]) { const root = [EYE.root[0] * s, EYE.root[1], EYE.root[2]], end = V.add(root, V.mul([EYE.way[0] * s, EYE.way[1], EYE.way[2]], LID_AT)); BONES.push([`eye${k}`, root, 'head'], [`ball${k}`, end, `eye${k}`], [`lidup${k}`, end, `eye${k}`], [`lidlow${k}`, end, `eye${k}`]); }
// (Its flanks, which go out and in as it breathes.)
for (const [k, s] of [['L', 1], ['R', -1]]) BONES.push([`side${k}`, [0.055 * s, 0.330, -0.110], 'mid']);
for (let i = 0; i < TAIL; i++) BONES.push([`tail${i}`, tailAt(tailJoint(i)), i ? `tail${i - 1}` : 'pelvis']);
/** A leg on its left: where it hangs, its elbow or knee, its wrist or ankle, and the middle of the bough its foot is closed round. */
export const LEG = { F: [[0.060, 0.275, 0.100], [0.150, 0.212, 0.020], [0.136, 0.096, 0.092], [0.130, 0, 0.098]], H: [[0.044, 0.268, -0.385], [0.150, 0.220, -0.302], [0.136, 0.096, -0.392], [0.130, 0, -0.392]] };
for (const [e, up] of [['F', 'chest'], ['H', 'pelvis']]) for (const [k, s] of [['L', 1], ['R', -1]]) { const [a, b, c, f] = LEG[e].map(([x, y, z]) => [x * s, y, z]), n = e + k; BONES.push([`${n}0`, a, up], [`${n}1`, b, `${n}0`], [`${n}2`, c, `${n}1`], [`${n}out`, [f[0] + 0.020 * s, 0.062, f[2]], `${n}2`], [`${n}in`, [f[0] - 0.020 * s, 0.062, f[2]], `${n}2`]); for (const [side, w] of [['out', s], ['in', -s]]) BONES.push([`${n}${side}t`, [f[0] + w * 0.0525 * Math.sin(1.20), 0.0525 * Math.cos(1.20), f[2]], `${n}${side}`]); }
/** Its foot is a pair of tongs: two bundles of toes grown together nearly to their ends, two against three (the two outside before, inside behind). */
export const many = (e, side) => ((e === 'F') === (side === 'out') ? 2 : 3);
/** A toe of a bundle on its left, at angle a round the bough from its top: a place `R` from the bough's middle. They part only at their ends. */
export const toeAt = (e, side, k, a, R) => { const f = LEG[e][3], n = many(e, side), off = (k - (n - 1) / 2) * (n === 2 ? 0.0165 : 0.0140); return [f[0] + (side === 'out' ? 1 : -1) * R * Math.sin(a), R * Math.cos(a), f[2] + off * (0.80 + 0.20 * smooth(0.2, 0.9, a) + 0.50 * smooth(1.55, 2.40, a))]; };
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, a]) => a), UP = BONES.map(([, , p]) => (p === null ? -1 : OF[p])), TAIL_END = tailAt(1);
/** An eye of its shut so far (0 .. 1), against its turret: how its upper and its lower lid are turned, and how far its ball is drawn in under them. */
export function shutting(side, much) { const way = [EYE.way[0] * side, EYE.way[1], EYE.way[2]], hinge = V.unit(V.cross([0, 1, 0], way)); return { up: about(hinge, LID_SHUT * much), low: about(hinge, -LID_SHUT * much), ball: V.mul(way, -0.0045 * smooth(0, 0.6, much)) }; }
/** What is no fault: its skin is parted along its lips, and those edges are open; the granules in the crease round a turret are under it until it turns. */
export const MEANT = { open: /^(head|jaw)$/, seen: /^eye[LR]$/ };
/** How thick the bough is that its feet are shaped for. */
export const BOUGH = 0.040;

/** Its trunk, from its hips to its neck: [z, its back, its belly, half its width]. */
const TRUNK = drawn([[-0.520, 0.330, 0.266, 0.027], [-0.440, 0.374, 0.236, 0.039], [-0.340, 0.430, 0.192, 0.054], [-0.220, 0.474, 0.150, 0.067], [-0.080, 0.496, 0.132, 0.073], [0.040, 0.488, 0.150, 0.070], [0.130, 0.466, 0.200, 0.060], [0.200, 0.452, 0.256, 0.052]], 40);
/** The line of its lips on its left, from the corner back under its eye to the middle of its nose: [z, y]. */
export const LIPS = [[0.232, 0.3760], [0.262, 0.3715], [0.300, 0.3705], [0.345, 0.3725], [0.395, 0.3745], [0.440, 0.3745], [0.490, 0.3735]];
export const lipAt = (z) => { let i = 0; while (i < LIPS.length - 2 && z > LIPS[i + 1][0]) i++; return LIPS[i][1] + (LIPS[i + 1][1] - LIPS[i][1]) * smooth(LIPS[i][0], LIPS[i + 1][0], z); };

function parts() {
    const L = [], put = (bone, a, b, ra, rb, more = {}) => L.push({ a, b, ra, rb, bone: OF[bone], ...more }), both = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone.replace('*', s > 0 ? 'L' : 'R'), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    const mid = ([z, t, b]) => [0, 0.5 * (t + b), z], r = ([, t, b]) => (t - b) / 2;
    for (let i = 0; i + 1 < TRUNK.length; i++) { const a = TRUNK[i], b = TRUNK[i + 1], z = (a[0] + b[0]) / 2; put(z < -0.23 ? 'pelvis' : z < -0.04 ? 'mid' : z < 0.12 ? 'chest' : 'neck', mid(a), mid(b), r(a), r(b), { flat: a[3] / r(a), flatb: b[3] / r(b), melt: 0.02, run: 1 }); }
    // The keel of its back, and the long muscle each side under it.
    for (let i = 3; i + 1 < TRUNK.length - 2; i++) { const a = TRUNK[i], b = TRUNK[i + 1], z = (a[0] + b[0]) / 2; put(z < -0.23 ? 'pelvis' : z < -0.04 ? 'mid' : 'chest', [0, a[1] - 0.004, a[0]], [0, b[1] - 0.004, b[0]], 0.0095, 0.0095, { melt: 0.020, run: 2 }); }
    // Its ribs, faint, slanting back and down.
    for (let k = 0; k < 9; k++) { const z = 0.045 - 0.040 * k, y = 0.395, d = 1 - Math.abs(k - 4) / 9; both(z < -0.23 ? 'pelvis' : z < -0.04 ? 'mid' : 'chest', [0.040 * d + 0.012, y + 0.02, z + 0.01], [0.0575 * d + 0.012, 0.330, z - 0.018], 0.0040, 0.0085, { melt: 0.024, run: 20 + k }); both(z < -0.23 ? 'pelvis' : z < -0.04 ? 'mid' : 'chest', [0.0575 * d + 0.012, 0.330, z - 0.018], [0.0520 * d + 0.010, 0.230, z - 0.056], 0.0085, 0.0040, { melt: 0.024, run: 20 + k }); }
    // Its head: the skull, the helmet running up behind it to a blade, the ridges from its brows to its nose, its lips, its jaw.
    const H = { melt: 0.012 };
    put('head', [0, 0.408, 0.195], [0, 0.412, 0.325], 0.052, 0.040, { flat: 0.98, flatb: 1.02, melt: 0.018 });
    put('head', [0, 0.440, 0.250], [0, 0.512, 0.140], 0.044, 0.026, { flat: 0.80, flatb: 0.44, melt: 0.022 });
    put('head', [0, 0.462, 0.290], [0, 0.534, 0.138], 0.0085, 0.0095, { melt: 0.012 });
    both('head', [0.037, 0.452, 0.285], [0.020, 0.508, 0.148], 0.0105, 0.0080, { melt: 0.010 });
    put('head', [0, 0.402, 0.310], [0, 0.389, 0.452], 0.041, 0.0215, { flat: 0.98, flatb: 1.05, square: 0.35, melt: 0.012 });
    both('head', [0.041, 0.449, 0.292], [0.0175, 0.4130, 0.462], 0.0120, 0.0095, { melt: 0.007 });
    both('head', [0.0175, 0.4130, 0.462], [0.0080, 0.4080, 0.484], 0.0095, 0.0085, { melt: 0.008 });
    both('head', [0.046, 0.3830, 0.215], [0.0400, 0.3795, 0.330], 0.0150, 0.0110, H); both('head', [0.0400, 0.3795, 0.330], [0.0125, 0.3800, 0.462], 0.0110, 0.0095, H);
    both('head', [0.036, 0.420, 0.180], [0.044, 0.400, 0.235], 0.034, 0.026, { melt: 0.018 });
    both('jaw', [0.041, 0.3640, 0.215], [0.0360, 0.3625, 0.330], 0.0150, 0.0105, H); both('jaw', [0.0360, 0.3625, 0.330], [0.0110, 0.3665, 0.452], 0.0105, 0.0085, H);
    put('jaw', [0, 0.348, 0.200], [0, 0.362, 0.440], 0.034, 0.0135, { flat: 1.10, flatb: 1.15, melt: 0.016 });
    put('throat', [0, 0.300, 0.160], [0, 0.332, 0.350], 0.044, 0.0130, { flat: 0.62, flatb: 0.7, melt: 0.022 });
    // The turrets of its eyes, and the hollow each stands in.
    const E = EYE, out = (s, d) => V.add([E.root[0] * s, E.root[1], E.root[2]], V.mul([E.way[0] * s, E.way[1], E.way[2]], d));
    for (const [k, s] of [['L', 1], ['R', -1]]) { put(`eye${k}`, out(s, -0.006), out(s, 0.030), 0.0440, 0.0365, { melt: 0.008, run: 40 + s }); put(`eye${k}`, out(s, 0.030), out(s, 0.0465), 0.0365, 0.0235, { melt: 0.010, run: 40 + s }); }
    // Its legs: thin, muscled above; its elbows and knees out to its sides.
    for (const e of ['F', 'H']) { const [a, b, c, f] = LEG[e], n = (k) => `${e}*${k}`, m = (p, q, u, off = [0, 0, 0]) => V.add(V.mix(p, q, u), off);
        both(n(0), V.add(a, [-0.012, 0.004, 0]), b, 0.036, 0.0205, { flat: 0.8, melt: 0.020 }); both(n(0), m(a, b, 0.15, [0.004, 0.012, 0]), m(a, b, 0.85, [0, 0.008, 0]), 0.018, 0.013, { mid: 0.024, melt: 0.012 });
        both(n(1), b, c, 0.0205, 0.0165, { mid: 0.0225, melt: 0.010 }); both(n(1), m(b, c, 0.05, [0.006, 0.004, e === 'F' ? -0.004 : 0.004]), m(b, c, 0.62, [0.004, 0, 0]), 0.013, 0.009, { mid: 0.017, melt: 0.010 });
        both(n(2), c, [f[0], 0.066, f[2]], 0.0175, 0.0205, { flat: 1.05, melt: 0.010 });
        // (Its toes, two and three, grown together nearly to their ends, closed round the bough.)
        for (const side of ['out', 'in']) for (let k = 0; k < many(e, side); k++) { const R = BOUGH + 0.0125, g = (a) => toeAt(e, side, k, a, R), A = [0.15, 0.55, 0.95, 1.30, 1.65, 2.00, 2.30], r = [0.0155, 0.0155, 0.0150, 0.0142, 0.0130, 0.0116, 0.0088]; for (let i = 0; i + 1 < A.length; i++) both(`${e}*${side}${i < 3 ? '' : 't'}`, g(A[i]), g(A[i + 1]), r[i], r[i + 1], { melt: i < 4 ? 0.012 : i < 5 ? 0.006 : 0.0020, run: 50 + k + (side === 'out' ? 0 : 5) + (e === 'F' ? 0 : 10) }); } }
    // Its tail, thick at its root and drawn out to nothing, a little higher than it is wide.
    for (let i = 0; i < TAIL; i++) { const w = tailWide, a = tailJoint(i), b = tailJoint(i + 1); put(`tail${i}`, tailAt(a), tailAt(b), w(a), w(b), { flat: 0.80, melt: 0.016, run: 3 }); }
    put('pelvis', [0, 0.306, -0.440], [0, 0.300, -0.520], 0.042, 0.032, { flat: 0.75, melt: 0.02 });
    return L;
}

/** Its plain skin: { P, N, I, W, B, near }. */
export function skinOf(cell = 0.0050) {
    const made = bro.creature.flesh(parts(), { cell, melt: 0.010, share: 0.030, parents: UP }), P = Float32Array.from(made.positions), I = Uint32Array.from(made.indices), n = P.length / 3, near = neighbours(I, n), w = made.weights, b = made.bones, name = (v) => NAMES[b[4 * v]], fine = (0.005 / cell) ** 2;
    const N = normalsOf(P, I); taubin(P, near, (v) => (/(out|in)t?$/.test(name(v)) ? 0.5 : 1), Math.round(10 * fine)); normalsOf(P, I, N);
    const { W, B } = evened(w, b, NAMES.length, near, (v) => { const k = name(v), z = P[3 * v + 2]; return Math.round(fine * (/^(head|jaw|throat|eye)/.test(k) ? 4 + 60 * smooth(0.235, 0.180, z) : /(out|in)t?$/.test(k) ? 7 : /^[FH][LR]/.test(k) ? 14 + 12 * smooth(0.150, 0.110, P[3 * v + 1]) : k.startsWith('tail') ? 26 : 44)); });
    // Whose the skin about its mouth and its eyes is, by place: below the line of its lips its jaw's; a turret's from its foot out.
    for (let v = 0; v < n; v++) { const x = P[3 * v], y = P[3 * v + 1], z = P[3 * v + 2], s = x >= 0 ? 1 : -1, give = (bone, share) => { const had = [0, 1, 2, 3].map((k) => [B[4 * v + k], W[4 * v + k] * (1 - share)]).filter(([q]) => q !== bone).sort((p, q) => q[1] - p[1]).slice(0, 3), all = had.reduce((t, h) => t + h[1], 0) || 1; [[bone, share], ...had.map(([q, g]) => [q, g / all * (1 - share)])].forEach(([q, g], k) => { B[4 * v + k] = q; W[4 * v + k] = g; }); for (let k = had.length + 1; k < 4; k++) W[4 * v + k] = 0; };
        // (Its tail hangs from its hips by its first joint, and goes with them no further.)
        if (z < -0.52) { const own = smooth(-0.52, -0.57, z); let left = 0; for (let k = 0; k < 4; k++) { if (B[4 * v + k] === OF.pelvis) W[4 * v + k] *= 1 - own; left += W[4 * v + k]; } if (left > 0.01) for (let k = 0; k < 4; k++) W[4 * v + k] /= left; }
        if (z > 0.17 && y < 0.40) { const under = y < lipAt(z), open = smooth(0.195, 0.235, z); for (let k = 0; k < 4; k++) if (B[4 * v + k] === OF[under ? 'head' : 'jaw'] && open > 0.99) B[4 * v + k] = OF[under ? 'jaw' : 'head']; if (under && y > 0.30) give(OF.jaw, clamp(open * smooth(0.300, 0.345, y) + 0.0)); else if (!under) give(OF.head, Math.max(open, smooth(0.170, 0.225, z) * smooth(0.40, 0.385, y))); }
        const d = V.sub([x * s, y, z], EYE.root), h = V.dot(d, EYE.way), r = V.len(V.sub(d, V.mul(EYE.way, h))); if (h > -0.012 && r < 0.068 && z > 0.2) give(OF[s > 0 ? 'eyeL' : 'eyeR'], smooth(0.002, 0.022, h) * smooth(0.060, 0.043, r) * smooth(0.001, 0.009, y - lipAt(z)));
        // (Its lids: the round end of the turret about the hole, its upper half and its lower, neither at the two corners. They give out a little way from it.)
        if (h > 0.05 && r < 0.0232 && z > 0.2) { const up = V.dot(d, V.cross(EYE.way, V.unit(V.cross([0, 1, 0], EYE.way)))) / Math.max(1e-6, r), hold = smooth(0.0232, 0.0150, r) * smooth(0.05, 0.40, Math.abs(up)); if (hold > 0.01) give(OF[`${up > 0 ? 'lidup' : 'lidlow'}${s > 0 ? 'L' : 'R'}`], hold); }
        // (Its flanks and its belly.)
        if (/^(mid|chest|pelvis)$/.test(name(v))) { const by = Math.exp(-(((z + 0.11) / 0.16) ** 2)), flank = 0.8 * by * Math.exp(-(((y - 0.31) / 0.085) ** 2)) * smooth(0.018, 0.045, x * s), low = 0.8 * by * smooth(0.235, 0.165, y); if (flank > 0.02) give(OF[s > 0 ? 'sideL' : 'sideR'], flank); if (low > 0.02) give(OF.belly, low); } }
    return { P, N, I, W, B, near };
}
export const held = heldBy(AT.length), make = making({ names: NAMES, at: AT, up: UP, skinOf, parts });
