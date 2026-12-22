// The keen's body: an ice-goer as heavy as a big dog that is driven by the wind. A spindle of a trunk slung low between two arched fore limbs, each on one long
// blade of horn; a tail that ends in a third, which steers; a fan of thirteen spars on its back with a web between them; a planing lip; slitted shades of horn over its eyes.
// +Z its way, +X its left, +Y up, metres; as it is here it stands at its running height, its blades on y = 0. Its sail is not here but in the act (motion.js) and look.js.
import { V, clamp, drawn, random, smooth } from '../../bodies/vec.js';
import { eyeballs } from '../../bodies/eyes.js';
import { evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';
import { heldBy, making } from '../../bodies/plain.js';
import { ANKLE, RUDDER, SHOULDER, ELBOW } from './sizes.js';
export { ANKLE, RUDDER, SHOULDER, ELBOW } from './sizes.js';

export const EYE = { at: [0.0410, 0.5010, 0.5950], r: 0.0225, way: V.unit([0.70, 0.09, 0.71]) };
const side = (s, [x, y, z]) => [s * x, y, z];
// ── Bones: [name, where it turns, what carries it] ───────────────────────────
const BONES = [
    ['chest', [0, 0.360, 0.05], null], ['loin', [0, 0.352, -0.14], 'chest'], ['pelvis', [0, 0.344, -0.33], 'loin'],
    ['tail0', [0, 0.332, -0.46], 'pelvis'], ['tail1', [0, 0.292, -0.61], 'tail0'], ['tail2', [0, 0.236, -0.755], 'tail1'], ['tail3', [0, 0.166, -0.885], 'tail2'], ['rudder', RUDDER, 'tail3'],
    ['neck0', [0, 0.392, 0.17], 'chest'], ['neck1', [0, 0.427, 0.27], 'neck0'], ['neck2', [0, 0.453, 0.37], 'neck1'], ['head', [0, 0.474, 0.47], 'neck2'], ['jaw', [0, 0.458, 0.520], 'head'],
];
for (const [n, s] of [['L', 1], ['R', -1]]) BONES.push([`arm${n}0`, side(s, SHOULDER), 'chest'], [`arm${n}1`, side(s, ELBOW), `arm${n}0`], [`blade${n}`, side(s, ANKLE), `arm${n}1`], [`shade${n}0`, side(s, EYE.at), 'head'], [`shade${n}1`, side(s, EYE.at), 'head'], [`eye${n}`, side(s, EYE.at), 'head']);
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, p]) => p), UP = BONES.map(([, , u]) => (u ? OF[u] : -1));
export const held = heldBy(AT.length);

// ── Its flesh ────────────────────────────────────────────────────────────────
/** Along its trunk and tail: [z, how high its middle is, half its height, how wide for that]. */
const TRUNK = [[0.225, 0.398, 0.056, 0.86], [0.14, 0.374, 0.092, 0.84], [0.04, 0.358, 0.107, 0.80], [-0.08, 0.353, 0.097, 0.78], [-0.20, 0.351, 0.077, 0.80], [-0.33, 0.344, 0.074, 0.86], [-0.45, 0.334, 0.052, 0.92], [-0.60, 0.295, 0.036, 1], [-0.75, 0.238, 0.028, 0.95], [-0.88, 0.169, 0.022, 0.85], [-0.985, 0.110, 0.017, 0.7]];
const NECK = [[0.14, 0.384, 0.074, 0.84], [0.20, 0.405, 0.062, 0.88], [0.28, 0.430, 0.051, 0.92], [0.37, 0.453, 0.045, 0.98], [0.455, 0.474, 0.046, 1.02]];
const boneAt = (z) => (z > -0.045 ? 'chest' : z > -0.235 ? 'loin' : z > -0.395 ? 'pelvis' : z > -0.535 ? 'tail0' : z > -0.68 ? 'tail1' : z > -0.82 ? 'tail2' : 'tail3'), neckAt = (z) => (z < 0.22 ? 'neck0' : z < 0.32 ? 'neck1' : z < 0.42 ? 'neck2' : 'head');
function parts() {
    const L = [], put = (bone, a, b, ra, rb, more) => L.push({ a, b, ra, rb, ...(bone ? { bone: OF[bone] } : { cut: true, bone: 0 }), ...more }), both = (bone, a, b, ra, rb, more) => { for (const [n, s] of [['L', 1], ['R', -1]]) put(bone && bone.replace('*', n), side(s, a), side(s, b), ra, rb, more); };
    const tube = (rows, n, of, run, melt) => { const R = drawn(rows, n); for (let i = 0; i + 1 < R.length; i++) { const [a, b] = [R[i], R[i + 1]]; put(of((a[0] + b[0]) / 2), [0, a[1], a[0]], [0, b[1], b[0]], a[2], b[2], { flat: a[3], flatb: b[3], run, melt }); } };
    tube(TRUNK, 44, boneAt, 1, 0.022); tube(NECK, 16, neckAt, 2, 0.026);
    // The ridge its spars stand in, and the muscle down either side of it that swings them.
    put('chest', [0, 0.446, 0.125], [0, 0.446, -0.03], 0.018, 0.024, { flat: 0.62, melt: 0.030 }); put('loin', [0, 0.446, -0.03], [0, 0.418, -0.24], 0.024, 0.014, { flat: 0.62, melt: 0.030 });
    both('chest', [0.030, 0.428, 0.10], [0.032, 0.418, -0.16], 0.022, 0.018, { mid: 0.034, melt: 0.020 });
    // Breast: deep and keeled, for what draws its limbs in.
    put('chest', [0, 0.318, 0.16], [0, 0.285, 0.00], 0.042, 0.040, { flat: 0.75, melt: 0.035 });
    // Its limbs: a great shoulder, a lean upper arm that rises to the elbow, a long shin all tendon, a knob where the blade is set.
    both('chest', [0.052, 0.392, 0.085], [0.092, 0.412, 0.080], 0.052, 0.046, { melt: 0.035 }); both('chest', [0.060, 0.350, 0.10], [0.105, 0.405, 0.08], 0.036, 0.034, { melt: 0.030 });
    // (over, under: how far along a bone, and how far off it, across it and ahead.)
    const up = (t, by, ahead) => V.add(V.mix(SHOULDER, ELBOW, t), [-0.64 * by, 0.76 * by, ahead]), low = (t, by, ahead) => V.add(V.mix(ELBOW, ANKLE, t), [0.84 * by, 0.55 * by, ahead]);
    // Its upper arm: the bone; a cap of muscle over the shoulder that ends in a point on it; what bends the elbow before it, what straightens it behind, each a belly that runs out into a cord, a cleft between.
    both('arm*0', up(0, 0, 0), up(0.98, 0, 0), 0.030, 0.0150, { mid: 0.0185, melt: 0.012 }); both('arm*0', up(-0.04, 0.012, 0.002), up(0.44, 0.012, 0.004), 0.040, 0.0100, { mid: 0.036, melt: 0.010 });
    both('arm*0', up(0.06, -0.004, 0.024), up(0.88, -0.006, 0.010), 0.024, 0.0060, { mid: 0.0235, melt: 0.007 }); both('arm*0', up(0.02, -0.004, -0.026), up(0.62, 0.000, -0.022), 0.030, 0.0130, { mid: 0.0290, melt: 0.007 }); both('arm*0', up(0.55, 0.000, -0.022), up(1.0, 0.010, -0.016), 0.0140, 0.0068, { melt: 0.007 });
    // Its elbow: a point that stands up behind the joint, a knuckle to either side of it, a hollow before the point.
    both('arm*1', V.add(ELBOW, [-0.004, 0.020, -0.017]), V.add(ELBOW, [0.030, -0.030, -0.013]), 0.0098, 0.0120, { melt: 0.007 }); both('arm*1', V.add(ELBOW, [0.002, -0.004, 0.017]), V.add(ELBOW, [0.014, -0.022, 0.014]), 0.0140, 0.0110, { melt: 0.007 }); both(null, V.add(ELBOW, [-0.020, 0.016, 0.004]), V.add(ELBOW, [0.012, 0.018, 0.004]), 0.0060, 0.0050, { melt: 0.006 });
    // Its forearm: two long bellies high on it, and below the half of it nothing but bone, with the cord that holds the runner standing out behind it.
    both('arm*1', low(0, 0, 0), low(0.98, 0, 0), 0.0150, 0.0100, { mid: 0.0096, melt: 0.008 }); both('arm*1', low(0.03, 0.011, 0.012), low(0.46, 0.003, 0.005), 0.0140, 0.0045, { mid: 0.0225, melt: 0.005 }); both('arm*1', low(0.06, -0.007, -0.017), low(0.44, -0.002, -0.020), 0.0135, 0.0055, { mid: 0.0205, melt: 0.005 });
    both('arm*1', low(0.40, 0, -0.0165), low(0.94, 0, -0.0160), 0.0060, 0.0062, { melt: 0.002 }); both('arm*1', low(0.90, 0, 0.004), low(0.985, 0, -0.004), 0.0135, 0.0155, { melt: 0.008 });
    both('blade*', V.add(ANKLE, [0, 0.004, 0.022]), V.add(ANKLE, [0, -0.012, -0.030]), 0.0165, 0.0140, { melt: 0.012, flat: 0.86 });
    // Its head: a low skull, a long face that flattens to a spade; bones over and under its eyes to carry the shades.
    put('head', [0, 0.480, 0.475], [0, 0.487, 0.560], 0.050, 0.0485, { melt: 0.020, flat: 1.0 }); put('head', [0, 0.484, 0.555], [0, 0.476, 0.635], 0.044, 0.0300, { melt: 0.016, flat: 0.98, flatb: 1.15 });
    put('head', [0, 0.474, 0.625], [0, 0.4605, 0.728], 0.0290, 0.0135, { melt: 0.012, flat: 1.15, flatb: 2.35 });
    both('head', [0.026, 0.519, 0.545], [0.041, 0.5270, 0.590], 0.0135, 0.0085, { melt: 0.014 }); both('head', [0.041, 0.5270, 0.590], [0.024, 0.512, 0.634], 0.0085, 0.0065, { melt: 0.010 });
    both('head', [0.043, 0.476, 0.548], [0.040, 0.4735, 0.610], 0.0140, 0.0095, { melt: 0.012 }); both('head', [0.040, 0.4735, 0.610], [0.022, 0.468, 0.680], 0.0095, 0.0060, { melt: 0.010 });
    both('head', [0.032, 0.464, 0.488], [0.030, 0.455, 0.545], 0.026, 0.0170, { melt: 0.016 });
    // Its nostrils, two hooded slits half way up its face, out of the snow.
    both('head', [0.0100, 0.4965, 0.642], [0.0125, 0.4870, 0.684], 0.0085, 0.0045, { melt: 0.007 }); both(null, [0.0125, 0.4960, 0.669], [0.0140, 0.4895, 0.683], 0.0040, 0.0034, { melt: 0.003 });
    // The roof of its mouth, hollowed out of it between its cheeks. (What streams from behind its eyes grows out of a knob.)
    put(null, [0, 0.4455, 0.598], [0, 0.4445, 0.712], 0.0155, 0.0062, { flat: 1.65, flatb: 3.3, melt: 0.003 }); both('head', [0.040, 0.494, 0.560], [0.0505, 0.4945, 0.541], 0.0085, 0.0042, { melt: 0.006 });
    both(null, V.add(EYE.at, V.mul(EYE.way, 0.010)), V.add(EYE.at, V.mul(EYE.way, 0.020)), 0.020, 0.024, { melt: 0.004 });
    return L;
}
function jawParts() { const L = [], put = (a, b, ra, rb, more) => L.push({ a, b, ra, rb, bone: 0, ...more }); put([0, 0.4500, 0.500], [0, 0.4440, 0.600], 0.0185, 0.0120, { flat: 1.75, flatb: 1.9, melt: 0.010 }); put([0, 0.4440, 0.600], [0, 0.4440, 0.722], 0.0120, 0.0070, { flat: 1.9, flatb: 4.0, melt: 0.010 }); put([0, 0.4620, 0.535], [0, 0.4530, 0.712], 0.0100, 0.0050, { cut: true, flat: 1.6, flatb: 3.5, melt: 0.003 }); return L; }
/** Is a place on its skin in its mouth: 0..1. (Bare and wet there.) */
export function within([x, y, z], n, bone) {
    const X = Math.abs(x), long = smooth(0.520, 0.538, z) * smooth(0.722, 0.712, z), half = 0.0250 - 0.0045 * smooth(0.54, 0.71, z); if (long <= 0) return 0;
    if (bone === OF.jaw) return long * smooth(0.05, 0.40, n[1]) * smooth(half * 1.02, half * 0.86, X);
    return bone === OF.head && y < 0.4615 && (y > 0.4475 || z > 0.583) ? long * smooth(half * 1.10, half * 0.98, X) * Math.max(smooth(0.0, -0.4, n[1]), smooth(-0.15, -0.5, n[0] * Math.sign(x))) : 0;
}

/** Its skin without anything on it: the body, and the lower jaw, which is a piece of its own so that its mouth can open. */
export function skinOf(cell = 0.0046) {
    const one = (list, c, up, ease, times) => { const made = bro.creature.flesh(list, { cell: c, melt: 0.010, share: 0.035, parents: up }), P = Float32Array.from(made.positions), I = Uint32Array.from(made.indices), near = neighbours(I, P.length / 3), N = normalsOf(P, I); taubin(P, near, () => 1, ease); normalsOf(P, I, N); return { P, N, I, near, w: made.weights, b: made.bones, times }; };
    const a = one(parts(), cell, UP, 6), z = (v) => a.P[3 * v + 2], h = evened(a.w, a.b, NAMES.length, a.near, (v) => (z(v) > 0.505 ? 0 : Math.abs(a.P[3 * v]) > 0.16 ? 5 : z(v) > 0.30 ? 34 : 20)), j = one(jawParts(), Math.min(cell, 0.004), [-1], 4), n = a.P.length / 3, m = j.P.length / 3;
    const P = new Float32Array(3 * (n + m)), N = new Float32Array(3 * (n + m)), I = new Uint32Array(a.I.length + j.I.length), W = new Float32Array(4 * (n + m)), B = new Uint32Array(4 * (n + m)); P.set(a.P); P.set(j.P, 3 * n); N.set(a.N); N.set(j.N, 3 * n); I.set(a.I); j.I.forEach((v, i) => { I[a.I.length + i] = v + n; }); W.set(h.W); B.set(h.B); for (let v = 0; v < m; v++) { W[4 * (n + v)] = 1; B[4 * (n + v)] = OF.jaw; } return { P, N, I, W, B };
}
export const make = making({ names: NAMES, at: AT, up: UP, skinOf, parts });

// ── What is hard: its blades, its lips, its shades. Each a sheet of rings; uv.x: how far along it, uv.y: how far from its root to its edge; color.x: which (0 blade, 1 lip, 2 shade; and, soft: 3 the lining of its mouth, 4 its tongue) ──
class Hard {
    constructor() { this.P = []; this.U = []; this.C = []; this.W = []; this.B = []; this.I = []; }
    /** rows x cols places at(u, v) -> [p, uv, how much of it is the other bone's, where there are two]; round: each row closes on itself. */
    sheet(rows, cols, what, bone, at, round = false) { const from = this.P.length / 3, w = cols + 1; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const [p, uv, share = 0] = at(i / rows, round && j === cols ? 0 : j / cols), [a, b = 0] = [bone].flat(); this.P.push(...p); this.U.push(...uv); this.C.push(what, 0, 0, 1); this.W.push(1 - share, share, 0, 0); this.B.push(a, b, 0, 0); if (i < rows && j < cols) { const q = from + i * w + j; this.I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } } }
    done() { const P = new Float32Array(this.P), I = new Uint32Array(this.I); return { P, N: normalsOf(P, I), U: new Float32Array(this.U), C: new Float32Array(this.C), W: new Float32Array(this.W), B: new Uint32Array(this.B), I }; }
}
/** A blade's section, h its depth, th its thickness at its thickest: round it from its edge up one side and down the other, [up, out]. */
const SECTION = [[0, 0], [0.10, 0.16], [0.35, 0.40], [0.70, 0.86], [0.90, 1], [1.0, 0.55], [1.0, -0.55], [0.90, -1], [0.70, -0.86], [0.35, -0.40], [0.10, -0.16], [0, 0]];
/** A curve in the plane of a blade, walked from its heel: [length, turning (rad) over it, by what power]. */
function walked(from, a0, legs, fine = 34) { let [z, y] = from, a = a0; const L = [{ z, y, a }]; for (const [long, by, pow = 1] of legs) { const b = a; for (let k = 1; k <= fine; k++) { a = b + by * (k / fine) ** pow; z += long / fine * Math.cos(a); y += long / fine * Math.sin(a); L.push({ z, y, a }); } } return L; }
export function hard() {
    const E = new Hard(), ring = (L, deep, thick, x, bone, s, lean = 0) => { const n = L.length - 1; E.sheet(n, SECTION.length - 1, 0, bone, (u, v) => { const q = L[Math.round(u * n)], [up, out] = SECTION[Math.round(v * (SECTION.length - 1))], h = deep(u) * up; return [[x + s * lean * h + out * thick(u), q.y + h * Math.cos(q.a), q.z - h * Math.sin(q.a)], [u, 1 - up]]; }); };
    // A runner: a heel that lifts, a long flat that bears it, and a toe that sweeps up and rolls over on itself, as a fern does.
    const L = walked([ANKLE[2] - 0.235, 0.034], -0.42, [[0.075, 0.42], [0.285, 0.0], [0.335, 4.35, 1.55]]), low = Math.min(...L.map((q) => q.y)); for (const q of L) q.y -= low;
    for (const [n, s] of [['L', 1], ['R', -1]]) ring(L, (u) => 0.004 + 0.042 * smooth(0, 0.40, u) * (1 - 0.88 * smooth(0.64, 1.0, u)) + 0.046 * Math.exp(-(((u - 0.565) / 0.075) ** 2)), (u) => 0.0018 + 0.0050 * smooth(0, 0.3, u) * (1 - 0.72 * smooth(0.65, 1, u)) + 0.0045 * Math.exp(-(((u - 0.565) / 0.06) ** 2)), s * ANKLE[0], OF[`blade${n}`], s);
    // Its rudder: a keel, deep and short, raked back.
    const K = walked([RUDDER[2] + 0.060, 0.030], -0.55, [[0.075, 0.62], [0.115, 0.10], [0.085, 1.0]]).map((q) => ({ ...q, z: 2 * (RUDDER[2] + 0.060) - q.z, a: Math.PI - q.a })), kl = Math.min(...K.map((q) => q.y)); for (const q of K) q.y -= kl;
    { const n = K.length - 1; E.sheet(n, SECTION.length - 1, 0, OF.rudder, (u, v) => { const q = K[Math.round(u * n)], [up, out] = SECTION[Math.round(v * (SECTION.length - 1))], h = (0.012 + 0.106 * Math.exp(-(((u - 0.26) / 0.24) ** 2))) * up * (1 - 0.8 * smooth(0.75, 1, u)); return [[out * 0.0065 * (1 - 0.6 * smooth(0.5, 1, u)), q.y + h * Math.abs(Math.cos(q.a)), q.z + 0.35 * h], [u, 1 - up]]; }); }
    // Its lips: the upper a thin crescent round the end of its muzzle, turned up at the corners, the lower a flat plate that meets it.
    const lip = (bone, z0, z1, y0, y1, w0, w1, t0, t1, curl) => E.sheet(14, 28, 1, bone, (u, v) => { const g = 2 * Math.PI * v, c = Math.cos(g), s = Math.sin(g), w = w0 + (w1 - w0) * Math.sin(u * Math.PI / 2), t = (t0 + (t1 - t0) * u ** 0.7) * Math.sqrt(1 - u ** 6), x = w * Math.sign(c) * Math.abs(c) ** 0.7; return [[x, y0 + (y1 - y0) * u ** 1.6 + t * Math.sign(s) * Math.abs(s) ** 0.8 + curl * (x / w1) ** 2 * u, z0 + (z1 - z0) * u * (1 - 0.62 * (x / w1) ** 2)], [u, u]]; }, true);
    lip(OF.head, 0.690, 0.7560, 0.4585, 0.4480, 0.0270, 0.0365, 0.0110, 0.0026, 0.006); lip(OF.jaw, 0.680, 0.7440, 0.4440, 0.4432, 0.0250, 0.0310, 0.0060, 0.0018, 0.006);
    // In its mouth: the skin of its cheeks and throat, from its upper jaw to its lower all round the back of it, which is drawn out as it opens; and a tongue, narrow and hollowed along its middle, rooted far back.
    E.sheet(10, 36, 3, [OF.head, OF.jaw], (u, v) => { const a = 2 * v - 1, s = Math.sin(a * Math.PI / 2), slack = Math.sin(Math.PI * u) * 0.004; return [[(0.0262 - slack) * s, 0.4560 - 0.0125 * u, 0.538 + 0.082 * Math.abs(a) ** 2.6 + slack], [Math.abs(a), u], smooth(0, 1, u)]; });
    E.sheet(22, 18, 4, OF.jaw, (u, v) => { const g = 2 * Math.PI * v, c = Math.cos(g), s = Math.sin(g), w = 0.0135 * Math.sqrt(Math.max(0, 1 - u ** 3.2)), t = 0.0042 * Math.sqrt(Math.max(0, 1 - u ** 3)); return [[w * c, 0.4475 + 0.0035 * Math.sin(Math.PI * u) + t * s * (s > 0 ? 1 - 0.55 * Math.exp(-((c / 0.3) ** 2)) : 1), 0.545 + 0.143 * u], [u, 0.5 + 0.5 * s]]; }, true);
    // Its shades: two shells of horn over each eye, hinged at its corners; shut, a slit is left between them no wider than a straw.
    for (const [n, s] of [['L', 1], ['R', -1]]) { const w = V.unit(side(s, EYE.way)), out = V.unit(V.cross([0, 1, 0], w)), up = V.cross(w, out), at = side(s, EYE.at);
        for (const [k, sign] of [[0, 1], [1, -1]]) E.sheet(18, 26, 2, OF[`shade${n}${k}`], (u, v) => { const b = (v - 0.5) * 2 * 1.42, slit = 0.085 * Math.cos(b * 1.05), rim = u < 0.17, e = rim ? slit : slit + 1.36 * (u - 0.17) / 0.83, roll = rim ? 0.955 + 0.225 * u / 0.17 : 1.18 - 0.085 * smooth(0.17, 0.42, u) + 0.05 * Math.exp(-(((u - 0.62) / 0.10) ** 2)), r = EYE.r * roll, y = sign * Math.sin(e) * Math.cos(b), z = Math.cos(e) * Math.cos(b); return [V.add(at, V.add(V.add(V.mul(w, r * z), V.mul(up, r * y)), V.mul(out, r * Math.sin(b)))), [v, 1 - u]]; }); }
    return E.done();
}
/** The way each eye's shades turn about: upper -, lower + opens (in the head's own frame). */
export const shadeAxis = (s) => V.unit(V.cross([0, 1, 0], V.unit(side(s, EYE.way))));
export const eyes = () => eyeballs([['L', 1], ['R', -1]].map(([n, s]) => ({ at: side(s, EYE.at), way: side(s, EYE.way), r: EYE.r, bone: OF[`eye${n}`] })));

// ── Its coat: strands on cards, each rooted in the skin, combed, cut and coloured by where it grows ──
const hash = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z); let s = 0; for (let k = 0; k < 8; k++) { const i = k & 1, j = (k >> 1) & 1, l = k >> 2; s += hash(X + i, Y + j, Z + l) * (i ? a : 1 - a) * (j ? b : 1 - b) * (l ? c : 1 - c); } return s; };
const NIGHT = [0.0125, 0.0125, 0.0170], SLATE = [0.040, 0.045, 0.058], FROST = [0.60, 0.63, 0.68], CREAM = [0.66, 0.57, 0.44], EMBER = [0.62, 0.235, 0.050];
/** Along its side from its eye to its loins a line of ember runs, as if the wind had drawn it: how high it is at z, over the ground as it stands. */
const LINE = drawn([[0.60, 0.476], [0.52, 0.478], [0.44, 0.482], [0.34, 0.462], [0.22, 0.425], [0.10, 0.392], [-0.06, 0.374], [-0.22, 0.364], [-0.36, 0.350]], 60), lineAt = (z) => { for (let i = 0; i + 1 < LINE.length; i++) if (z >= LINE[i + 1][0]) { const t = clamp((z - LINE[i + 1][0]) / (LINE[i][0] - LINE[i + 1][0])); return LINE[i + 1][1] + (LINE[i][1] - LINE[i + 1][1]) * t; } return LINE.at(-1)[1]; };
/** p, n: a place on its skin; bone: whose it is -> { long, way, lift, tip, root, wide } or null (bare). */
export function groom(p, n, bone) {
    const [x, y, z] = p, X = Math.abs(x), S = Math.sign(x) || 1, w = noise(x * 70 + 9, y * 70, z * 70) - 0.5, W = noise(x * 16 + 3, y * 16, z * 16) - 0.5, one = noise(x * 3100 + 3, y * 2900, z * 3300);
    if (within(p, n, bone) > 0.35) return null; const name = NAMES[bone], arm = /^arm|^blade/.test(name) || X > 0.17, off = V.len(V.sub([X, y, z], EYE.at)) / EYE.r; if (off < 1.10) return null;
    if (arm) {
        const d = (q) => V.sub(q, side(S, SHOULDER)), low = smooth(0.42, 0.14, y) * (X > 0.30 ? 1 : 0), upper = X < ELBOW[0] && y > 0.3; if (y < ANKLE[1] - 0.004) return null;
        const way = upper && low < 0.05 ? V.unit(d(side(S, ELBOW))) : V.unit(V.sub(side(S, ANKLE), side(S, ELBOW))), back = smooth(0.1, -0.7, n[2]), at = smooth(0.12, 0.34, X);
        // (A fringe down the back of its shin, that breaks the wind behind it; above its blade, a cuff.)
        const cuff = smooth(0.150, 0.110, y); let tip = V.mix(NIGHT, SLATE, clamp(0.5 + 1.2 * W)), fringe = smooth(-0.35, -0.8, n[2]) * upper * smooth(0.10, 0.18, X), long = 0.0115 - 0.0068 * at + 0.015 * fringe + 0.009 * smooth(0.55, 1, back) * low * (1 - cuff) + 0.007 * cuff; if (one < 0.08 + 0.42 * smooth(0.3, 0.95, n[1])) tip = V.mix(tip, FROST, 0.65); tip = V.mix(tip, EMBER, 0.75 * cuff * smooth(0.35, 0.6, one));
        return { long: long * (1 + 0.4 * w), way: V.add(way, [0, 0, -0.75 * back * low - 0.15]), lift: 0.12 + 0.24 * back * low + 0.20 * fringe, tip, root: NIGHT, wide: 0.85 };
    }
    if (z > 0.7185) return null;
    const head = smooth(0.44, 0.50, z), face = smooth(0.58, 0.69, z), tail = smooth(-0.42, -0.62, z), line = lineAt(z), under = smooth(line - 0.022 + 0.018 * head, line - 0.060 + 0.036 * head, y + 0.010 * w) * smooth(0.25, -0.35, n[1]) * (1 - tail), ruff = Math.exp(-(((z - 0.20) / 0.075) ** 2));
    let long = 0.0150 + 0.0050 * under + 0.0120 * ruff * smooth(0.45, 0.36, y) - 0.0072 * head - 0.0030 * face + 0.0100 * tail * smooth(0.1, 0.9, Math.abs(n[1])), lift = 0.26 - 0.10 * head + 0.10 * tail + 0.08 * ruff, way = V.mix([0, -0.20, -1], [x * 6, 0.10, -1], head);
    if (tail > 0) way = V.add(way, [0, -0.5 * tail, 0]);
    // Parted about its shades, and very short there.
    if (off < 2.3) { const e = V.sub([X, y, z], EYE.at), a = smooth(2.3, 1.2, off); way = V.add(V.mul(way, 1 - 0.6 * a), V.mul(V.unit([S * e[0], e[1], e[2]]), 0.9 * a)); long *= 1 - 0.55 * a; }
    // Night over, cream under; silver at the tips along its back; the line down its side.
    let tip = V.mix(NIGHT, SLATE, clamp(0.35 + 1.5 * W + 0.3 * n[1])); const root = V.mix(NIGHT, CREAM, 0.55 * under);
    const silver = smooth(0.25, 0.95, n[1]) * smooth(0.60, 0.40, z) * (0.40 + 0.9 * W) + 0.10; if (one < silver) tip = V.mix(tip, FROST, 0.75);
    tip = V.mix(tip, CREAM, under * clamp(0.92 + 0.4 * w));
    // Its face is paler toward its lip, ash and cream, with a dark stroke before each eye that keeps the glare down.
    const muzzle = smooth(0.625, 0.700, z + 0.02 * w) * smooth(0.40, 0.75, 0.55 + 0.5 * W + 0.4 * (one - 0.5) + 0.35 * smooth(0.012, 0.0, X)), browed = smooth(0.0065, 0.002, Math.abs(y - 0.523 + 0.25 * Math.max(0, z - 0.59))) * smooth(0.012, 0.026, X) * smooth(0.52, 0.55, z) * smooth(0.65, 0.62, z); tip = V.mix(tip, V.mix(FROST, CREAM, 0.6), 0.80 * muzzle + 0.75 * browed);
    const wide = 0.0070 + 0.0055 * smooth(0.45, 0.2, z) - 0.005 * smooth(-0.1, -0.34, z), broken = smooth(0.20, -0.25, z), on = smooth(1.15, 0.25, Math.abs(y - line + 0.012 * w) / wide + 0.35 * (one - 0.5)) * smooth(0.02, 0.03, X) * (1 - smooth(0.585, 0.61, z)) * (1 - broken * smooth(0.40, 0.55, noise(z * 60, y * 40, 3))) * smooth(-0.37, -0.30, z);
    tip = V.mix(tip, V.mix(EMBER, CREAM, 0.30 * smooth(0.6, 0.9, one)), on); return { long: long * (1 + 0.4 * w), way, lift, tip, root: V.mix(root, V.mul(EMBER, 0.4), 0.7 * on), wide: 1 - 0.28 * head - 0.12 * face };
}
/** How many hairs a card is drawn as is look.js's; here: 8 corners to a card. -> { P, N, C (its colour from root to tip; how far along it), T (its way, and its own number), U (half its width, how long it is), W, B, I, count } */
export function coat(skin, many = 150000) {
    const { P, N, I, W, B } = skin, M = I.length / 3, area = new Float32Array(M), rnd = random(31), of = (A, v) => [A[3 * v], A[3 * v + 1], A[3 * v + 2]]; let sum = 0;
    for (let t = 0; t < M; t++) { const [a, b, c] = [0, 1, 2].map((k) => I[3 * t + k]); const g = groom(of(P, a), of(N, a), B[4 * a]); if (!g || B[4 * a] === OF.jaw && P[3 * a + 2] > 0.70) continue; area[t] = V.len(V.cross(V.sub(of(P, b), of(P, a)), V.sub(of(P, c), of(P, a)))) / 2 * (0.0145 / Math.max(0.0028, g.long)) ** 1.05 / g.wide ** 0.8; sum += area[t]; }
    const list = []; for (let t = 0; t < M; t++) { let k = many * area[t] / sum; k = Math.floor(k) + (rnd() < k % 1 ? 1 : 0); for (; k > 0; k--) list.push(t); }
    const n = list.length, out = { P: new Float32Array(24 * n), N: new Float32Array(24 * n), C: new Float32Array(32 * n), T: new Float32Array(32 * n), U: new Float32Array(16 * n), W: new Float32Array(32 * n), B: new Uint32Array(32 * n), I: new Uint32Array(18 * n) }, RUNG = [0, 0.36, 0.72, 1]; let k = 0;
    for (const t of list) { let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const c = 1 - a - b, v = [I[3 * t], I[3 * t + 1], I[3 * t + 2]], blend = (A) => [0, 1, 2].map((e) => c * A[3 * v[0] + e] + a * A[3 * v[1] + e] + b * A[3 * v[2] + e]), p = blend(P), m = V.unit(blend(N)), g = groom(p, m, B[4 * v[0]]); if (!g) continue;
        const flat = V.unit(V.sub(g.way, V.mul(m, V.dot(g.way, m)))), across = V.cross(m, flat), stray = 0.42 * (rnd() - 0.5), way = V.unit(V.add(flat, V.mul(across, stray))), up = g.lift * (0.6 + 0.8 * rnd()) + 0.16, long = g.long * (0.70 + 0.5 * rnd()), from = V.add(p, V.mul(m, -0.0007)), own = rnd();
        for (let r = 0; r < 4; r++) { const u = RUNG[r], at = V.add(from, V.add(V.mul(way, long * u), V.mul(m, long * up * (1.5 * u - 0.75 * u * u)))), d = V.unit(V.add(way, V.mul(m, up * (1.5 - 1.5 * u)))); for (const s of [0, 1]) { const o = 8 * k + 2 * r + s; out.P.set(at, 3 * o); out.N.set(m, 3 * o); out.T.set([...d, own], 4 * o); out.C.set([...V.mix(g.root, g.tip, smooth(0.15, 0.85, u)), u], 4 * o); out.U.set([(s ? 1 : -1) * 0.00135 * g.wide * (1 - 0.35 * u), long], 2 * o); for (let e = 0; e < 4; e++) { out.W[4 * o + e] = W[4 * v[0] + e]; out.B[4 * o + e] = B[4 * v[0] + e]; } } if (r < 3) { const q = 8 * k + 2 * r; out.I.set([q, q + 1, q + 2, q + 1, q + 3, q + 2], 18 * k + 6 * r); } }
        k++; }
    return { P: out.P.slice(0, 24 * k), N: out.N.slice(0, 24 * k), C: out.C.slice(0, 32 * k), T: out.T.slice(0, 32 * k), U: out.U.slice(0, 16 * k), W: out.W.slice(0, 32 * k), B: out.B.slice(0, 32 * k), I: out.I.slice(0, 18 * k), count: k };
}
