// A ground pangolin (Temminck's), life size: just under a metre from its nose to the end of its tail, ten kilos. It stands on y = 0 on its hind feet
// alone, going +z, its back in one arch from its small low head to a tail nearly as wide as itself, its fore feet let down before it.
// This is its plain skin and its bones; what covers it is hide.js.
import { V, clamp, drawn, smooth } from '../../bodies/vec.js';
import { evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';
import { heldBy, making } from '../../bodies/plain.js';

/** Its middle line, from its nose to the end of its tail: [z, y, half its height, half its width]. */
export const LINE = [
    [0.398, 0.0935, 0.0075, 0.0085], [0.382, 0.0985, 0.0118, 0.0125], [0.358, 0.1085, 0.0170, 0.0165], [0.330, 0.1195, 0.0238, 0.0225], [0.300, 0.1310, 0.0300, 0.0290], [0.268, 0.1410, 0.0365, 0.0365], [0.230, 0.1520, 0.0490, 0.0500],
    [0.180, 0.1650, 0.0665, 0.0690], [0.110, 0.1790, 0.0830, 0.0880], [0.030, 0.1860, 0.0925, 0.1000], [-0.050, 0.1860, 0.0965, 0.1050], [-0.120, 0.1790, 0.0920, 0.1015], [-0.180, 0.1680, 0.0760, 0.0930], [-0.240, 0.1560, 0.0580, 0.0830],
    [-0.320, 0.1420, 0.0440, 0.0745], [-0.400, 0.1300, 0.0360, 0.0680], [-0.480, 0.1200, 0.0290, 0.0600], [-0.550, 0.1130, 0.0235, 0.0500], [-0.600, 0.1090, 0.0190, 0.0390], [-0.630, 0.1070, 0.0140, 0.0260],
];
const FINE = drawn(LINE, 380);
/** The middle line at z: { c: its place, h, w: half its height and width there, t: which way it goes (toward its tail), up }. */
export function lineAt(z) {
    let a = 0, b = FINE.length - 1; z = clamp(z, FINE[b][0], FINE[0][0]); while (b - a > 1) { const m = (a + b) >> 1; if (FINE[m][0] >= z) a = m; else b = m; }
    const u = (z - FINE[a][0]) / (FINE[b][0] - FINE[a][0] || 1), [, y, h, w] = FINE[a].map((v, i) => v + (FINE[b][i] - v) * u), p = FINE[Math.max(0, a - 4)], q = FINE[Math.min(FINE.length - 1, b + 4)], t = V.unit([0, q[1] - p[1], q[0] - p[0]]);
    return { c: [0, y, z], h, w, t, up: [0, -t[2], t[1]] };
}
export const EYE = { at: [0.0206, 0.1265, 0.3300], way: V.unit([0.90, 0.20, 0.38]), r: 0.0050 };
/** Its legs on its left: hip, knee, ankle, the ball of its foot; shoulder, elbow, wrist, the roots of its claws. */
export const LEG = { hind: [[0.060, 0.158, -0.090], [0.081, 0.098, -0.022], [0.074, 0.036, -0.074], [0.076, 0.014, -0.022]], fore: [[0.052, 0.150, 0.168], [0.071, 0.098, 0.140], [0.062, 0.050, 0.178], [0.060, 0.026, 0.196]] };
/** Its trunk's joints and its tail's, by where they are along its middle line. */
export const TAILS = 11, tailZ = (i) => -0.205 - 0.395 * i / TAILS;
const SPINE = [['pelvis', -0.110], ['loin', -0.045], ['loin1', 0.010], ['back', 0.062], ['back1', 0.112], ['chest', 0.158], ['neck0', 0.208], ['neck1', 0.250], ['head', 0.290]];
export const BONES = SPINE.map(([n, z], i) => [n, lineAt(z).c, i ? SPINE[i - 1][0] : null]);
for (const [k, s] of [['+', 1], ['-', -1]]) BONES.push([`lid${k}`, [EYE.at[0] * s, EYE.at[1], EYE.at[2]], 'head']);
BONES.push(['rump', lineAt(-0.158).c, 'pelvis']); for (let i = 0; i < TAILS; i++) BONES.push([i ? `tail${i}` : 'tail', lineAt(tailZ(i)).c, i ? (i > 1 ? `tail${i - 1}` : 'tail') : 'rump']);
for (const [l, [end, s]] of [['hind', 1], ['fore', 1], ['hind', -1], ['fore', -1]].entries()) LEG[end].forEach(([x, y, z], k) => BONES.push([`leg${l}.${k}`, [x * s, y, z], k ? `leg${l}.${k - 1}` : end === 'hind' ? 'pelvis' : 'chest']));
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, a]) => a), UP = BONES.map(([, , p]) => (p === null ? -1 : OF[p]));
const TRUNK = SPINE.map(([n, z]) => [n, z]), holder = (z) => { if (z < tailZ(0)) { const i = clamp(Math.floor((tailZ(0) - z) / 0.395 * TAILS), 0, TAILS - 1); return i ? `tail${i}` : 'tail'; } if (z < -0.158) return 'rump'; let k = 'pelvis'; for (const [n, q] of TRUNK) if (z > q) k = n; return k; };

/** Its claws: whose, where each is rooted, which way it goes, how long, how thick at its root, how far it curves (rad), which way it curves to. Its fore feet's middle three are its spades. */
export const CLAWS = [];
for (const s of [1, -1]) {
    const [l0, l1] = s > 0 ? [0, 1] : [2, 3], f = LEG.fore[3], h = LEG.hind[3];
    for (const [x, back, long, r] of [[-0.0185, 0.004, 0.025, 0.0044], [-0.0095, -0.004, 0.038, 0.0060], [0.0005, -0.008, 0.050, 0.0074], [0.0110, -0.004, 0.040, 0.0062], [0.0195, 0.004, 0.024, 0.0044]]) CLAWS.push({ bone: `leg${l1}.3`, at: [s * (f[0] + x), f[1] - 0.004, f[2] + 0.006 - back], way: V.unit([s * x * 5, -0.45, 1]), to: [0, -1, -0.25], long, r, bend: 1.0, fore: true });
    for (const [x, back, long, r] of [[-0.0200, 0.0110, 0.0170, 0.0042], [-0.0105, 0.0020, 0.0200, 0.0050], [0.0005, 0, 0.0210, 0.0053], [0.0115, 0.0035, 0.0195, 0.0049], [0.0205, 0.0125, 0.0160, 0.0041]]) CLAWS.push({ bone: `leg${l0}.3`, at: [s * (h[0] + x), 0.0125, h[2] + 0.0215 - back], way: V.unit([s * x * 9, -0.30, 1]), to: [0, -1, 0], long, r, bend: 0.5, fore: false });
}

function parts() {
    const L = [], put = (bone, a, b, ra, rb, more = {}) => L.push({ a, b, ra, rb, bone: OF[bone], ...more }), both = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone.replace('*', s > 0 ? '+' : '-').replace(/^leg(\d)/, (_, k) => `leg${s > 0 ? k : +k + 2}`), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    // Its trunk, its neck and its tail: one line drawn out into many. (Its tail is flat beneath.)
    const Z = []; for (let z = 0.300; z > -0.615; z -= z > 0.2 || z < -0.5 ? 0.014 : 0.020) Z.push(z); for (let i = 0; i + 1 < Z.length; i++) { const a = lineAt(Z[i]), b = lineAt(Z[i + 1]), z = (Z[i] + Z[i + 1]) / 2, tail = smooth(-0.17, -0.30, z); put(holder(z), a.c, b.c, a.h, b.h, { flat: a.w / a.h, flatb: b.w / b.h, down: 1 - 0.30 * tail, melt: 0.016, run: 1 }); }
    // Its head: a long cone, a little down-bent; its skull, its cheek, the fold over each eye, the small ridge that is all of its ear.
    const H = [0.300, 0.330, 0.358, 0.382, 0.395].map(lineAt); for (let i = 0; i + 1 < H.length; i++) put('head', H[i].c, H[i + 1].c, H[i].h, H[i + 1].h, { flat: H[i].w / H[i].h, flatb: H[i + 1].w / H[i + 1].h, melt: 0.008, run: 1 });
    put('head', [0, 0.146, 0.286], [0, 0.139, 0.322], 0.0200, 0.0140, { flat: 1.15, melt: 0.012 });
    both('head', [0.0180, 0.1165, 0.298], [0.0130, 0.1085, 0.342], 0.0130, 0.0085, { melt: 0.010 });
    both('head', [0.0188, 0.1330, 0.3225], [0.0172, 0.1302, 0.3410], 0.0052, 0.0040, { melt: 0.005 });
    both('head', [0.0190, 0.1205, 0.3240], [0.0170, 0.1185, 0.3400], 0.0046, 0.0036, { melt: 0.005 });
    both('head', V.add(EYE.at, V.mul(EYE.way, 0.0030)), V.add(EYE.at, V.mul(EYE.way, 0.011)), 0.0042, 0.0046, { cut: true, melt: 0.0016 });
    both('head', [0.0268, 0.1385, 0.2990], [0.0282, 0.1230, 0.2950], 0.0040, 0.0036, { melt: 0.006 }); both('head', [0.0352, 0.1345, 0.3035], [0.0362, 0.1245, 0.3010], 0.0026, 0.0024, { cut: true, melt: 0.0016 });
    // Its muzzle's end: a soft round pad, a nostril each side of it, a small slit of a mouth under it.
    put('head', [0, 0.0955, 0.3920], [0, 0.0925, 0.4010], 0.0082, 0.0070, { flat: 1.22, melt: 0.005 }); both('head', [0.0046, 0.0958, 0.4055], [0.0086, 0.0948, 0.4010], 0.0019, 0.0012, { cut: true, melt: 0.0012 });
    both('head', [0, 0.0862, 0.4020], [0.0072, 0.0868, 0.3900], 0.0013, 0.0010, { cut: true, melt: 0.0014 });
    // Its hind legs: great thighs, short pillars of shanks, round soled feet.
    const h = LEG.hind, f = LEG.fore;
    both('leg0.0', V.add(h[0], [-0.004, 0.006, 0]), h[1], 0.056, 0.036, { flat: 0.80, mid: 0.055, melt: 0.024 }); both('leg0.1', h[1], h[2], 0.0350, 0.0250, { mid: 0.0320, melt: 0.014 }); both('leg0.1', V.add(h[1], [0.002, -0.006, -0.020]), V.add(h[2], [0, 0.020, -0.006]), 0.020, 0.014, { melt: 0.012 });
    both('leg0.2', h[2], [h[3][0], 0.026, h[3][2] - 0.014], 0.0250, 0.0225, { flat: 1.05, melt: 0.012 }); both('leg0.2', [h[2][0], 0.0215, h[2][2] - 0.004], [h[3][0], 0.0170, h[3][2] - 0.012], 0.0210, 0.0170, { flat: 1.15, flatb: 1.45, melt: 0.008 });
    both('leg0.3', [h[3][0], 0.0165, h[3][2] - 0.012], [h[3][0], 0.0140, h[3][2] + 0.004], 0.0170, 0.0130, { flat: 1.45, flatb: 1.70, melt: 0.006 });
    // Its fore legs: short, thick, their feet broad at the claws.
    both('leg1.0', V.add(f[0], [-0.004, 0, 0]), f[1], 0.042, 0.0260, { mid: 0.0390, melt: 0.020 }); both('leg1.1', f[1], f[2], 0.0260, 0.0180, { mid: 0.0240, melt: 0.012 });
    both('leg1.2', f[2], V.add(f[3], [0, 0.002, -0.004]), 0.0185, 0.0150, { flat: 1.10, flatb: 1.35, melt: 0.008 }); both('leg1.3', V.add(f[3], [0, 0.001, -0.004]), V.add(f[3], [0, -0.003, 0.004]), 0.0140, 0.0105, { flat: 1.45, flatb: 1.70, melt: 0.006 });
    for (const c of CLAWS) L.push({ a: V.add(c.at, V.mul(c.way, -0.008)), b: V.add(c.at, V.mul(c.way, -0.0010)), ra: 1.50 * c.r, rb: (c.fore ? 1.18 : 1.05) * c.r, bone: OF[c.bone], melt: 0.0035 });
    return L;
}

/** Its plain skin: { P, N, I, W, B, near }. */
export function skinOf(cell = 0.0034) {
    const made = bro.creature.flesh(parts(), { cell, melt: 0.010, share: 0.030, parents: UP }), P = Float32Array.from(made.positions), I = Uint32Array.from(made.indices), n = P.length / 3, near = neighbours(I, n), w = made.weights, b = made.bones, fine = (0.0034 / cell) ** 2, name = (v) => NAMES[b[4 * v]];
    const N = normalsOf(P, I); taubin(P, near, (v) => (P[3 * v + 2] > 0.31 ? 0.35 : 1), Math.round(10 * fine)); normalsOf(P, I, N);
    // (Its trunk bends as one thing, and its tail: their hold is spread wide. Its feet's is not.)
    const { W, B } = evened(w, b, NAMES.length, near, (v) => { const k = name(v); return Math.round(fine * (/^(head|lid)/.test(k) ? 3 + 60 * smooth(0.315, 0.290, P[3 * v + 2]) : /\.[23]$/.test(k) ? 6 : /\.1$/.test(k) ? 18 : /\.0$/.test(k) ? 60 : /^tail/.test(k) ? 60 : 90)); });
    return { P, N, I, W, B, near };
}
export const held = heldBy(AT.length), make = making({ names: NAMES, at: AT, up: UP, skinOf, parts });
