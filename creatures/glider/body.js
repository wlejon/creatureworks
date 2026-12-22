// The glider: an invented beast of sea cliffs, as heavy as a bear, built to its pictures (draw/glider_e, _front, _above). Life size.
// High at the shoulder, low at the rump; a furred hunter's head, its skull round, its muzzle short, its ears thin and upright; thick
// short legs and clawed feet; a heavy tail, deep and narrow. Its third pair of limbs, its arms, are bones here and no more: they and the skin they
// spread are made apart (wing.js) and come out from under its mane.
import { frameOf } from "/lib/nature/beast.js";
import { mouth } from "../../bodies/jaw.js";
import { nose } from "../../bodies/nose.js";
import { horn } from "../../bodies/measured.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
const tail = [[0, 0.8, -0.74], [0, 0.72, -0.94], [0, 0.63, -1.14], [0, 0.55, -1.34]], END = [0, 0.49, -1.56];
/** Its left arm, spread: shoulder, elbow, wrist, the knuckle of its long finger, and that finger's tip. */
export const ARM = [[0.17, 1.2, 0.2], [0.78, 1.3, 0.02], [1.62, 1.3, 0.36], [2.45, 1.27, 0.1], [3.1, 1.22, -0.3]];
export const GLIDER = frameOf({
    spine: [
        ['pelvis', [0, 0.82, -0.46], -1], ['loin', [0, 0.92, -0.14], 0], ['chest', [0, 1.0, 0.16], 1],
        ['neck0', [0, 1.08, 0.5], 2], ['neck1', [0, 1.13, 0.68], 3], ['head', [0, 1.15, 0.86], 4],
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 5 + i : 0]),
        ...[['+', 1], ['-', -1]].flatMap(([k, s], j) => ['arm', 'elbow', 'wrist', 'finger'].map((n, i) => [`${n}${k}`, [ARM[i][0] * s, ARM[i][1], ARM[i][2]], i ? 9 + 4 * j + i : 2])),
        ['ear+', [0.098, 1.285, 0.975], 5], ['ear-', [-0.098, 1.285, 0.975], 5], ['jaw', [0, 1.115, 1.0], 5],
    ],
    fore: [[0.2, 0.88, 0.42], [0.25, 0.5, 0.3], [0.235, 0.14, 0.37], [0.235, 0.055, 0.42], [0.235, 0, 0.56]],
    hind: [[0.17, 0.74, -0.46], [0.24, 0.43, -0.26], [0.215, 0.14, -0.53], [0.215, 0.055, -0.46], [0.215, 0, -0.32]],
    neck: {},
});
/** Its mouth, in twos of millimetres back from before its nose, and metres up: under its nose, down round what its whiskers stand in, and back level to its corner, before its eye. */
export const GLIDER_MOUTH = mouth({ at: ([x, y]) => [0, y, 1.34 - 0.002 * x], K: 0.002, line: [[-8, 1.107], [8, 1.107], [22, 1.102], [38, 1.093], [56, 1.088], [76, 1.0885], [96, 1.0905], [112, 1.0885]], hinge: [170, 1.115], wide: 95, gap: 4.4, meets: true });
/** Its nose: a hunter's, broad above, drawn in to the groove that runs down to its lip; its nostrils commas, their tails turned out and back. */
export const GLIDER_NOSE = nose({ from: [0, 1.146, 1.272], bone: GLIDER.of.head, lip: GLIDER_MOUTH.lip, close: GLIDER_MOUTH.drawn, edge: [[-42, 5], [-28, 7], [-17, 16], [-7, 35], [4, 48], [15, 50], [26, 41], [35, 22], [40, 5]], holes: [[15, 6, 6.5], [23, 2, 6], [33, 3, 4], [42, 8, 1.8]], deep: 0.013, rim: 0.0028, proud: 0.0025, groove: 0.0022 });
export function gliderParts() {
    const p = [], of = GLIDER.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone] ?? 0, a, b, ra, rb, melt: 0.02, ...more });
    // Its trunk and neck: [z, top, bottom, half width]. Deep and broad at its ribs, drawn up and narrow at its loins, its rump lower than its shoulders.
    const S = [[-0.82, 0.89, 0.72, 0.075], [-0.68, 0.99, 0.67, 0.145], [-0.48, 1.06, 0.68, 0.17], [-0.28, 1.07, 0.71, 0.16], [-0.08, 1.12, 0.66, 0.195], [0.14, 1.26, 0.575, 0.25], [0.36, 1.33, 0.59, 0.245], [0.56, 1.32, 0.76, 0.195], [0.74, 1.31, 0.92, 0.155], [0.92, 1.3, 1.03, 0.13]];
    // (Drawn out into many, through a smooth curve: few and straight, each join is a ring round it.)
    const rows = S.splice(0), N = 90;
    for (let k = 0; k <= N; k++) {
        const f = k / N * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [-1, 0, 1, 2].map((e) => rows[Math.max(0, Math.min(rows.length - 1, i + e))]);
        S.push(b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j])))));
    }
    for (let i = 0; i + 1 < S.length; i++) {
        const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2;
        add(z < -0.3 ? 'pelvis' : z < 0.0 ? 'loin' : z < 0.45 ? 'chest' : z < 0.62 ? 'neck0' : 'neck1', at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: S[i][3] / r(S[i]), flatb: S[i + 1][3] / r(S[i + 1]), square: 0.16, run: 1, melt: 0.03 });
    }
    /** A place on its trunk's own skin: at z, so far round it (rad, 0 its back, its left side at a quarter turn), and so far out of it. */
    const hide = (z, round, out = 0) => { const i = Math.max(0, Math.min(S.length - 2, S.findIndex((s) => s[0] > z) - 1)), t = (z - S[i][0]) / (S[i + 1][0] - S[i][0]), [, a, b, w] = S[i].map((v, j) => v + t * (S[i + 1][j] - v)); return [(w + out) * Math.sin(round), (a + b) / 2 + ((a - b) / 2 + out) * Math.cos(round), z]; };
    // Its head, a furred hunter's: a round broad skull, a stop before its eyes, a muzzle half as long as that and deep, ending in a bare nose; its jaw tucked up under it.
    add('head', [0, 1.195, 0.94], [0, 1.195, 1.03], 0.118, 0.12, { flat: 1.1, melt: 0.04 });                                   // its skull
    add('head', [0, 1.15, 1.08], [0, 1.137, 1.265], 0.078, 0.054, { flat: 1.08, flatb: 1.12, square: 0.2, run: 5, melt: 0.03 });  // its muzzle
    add('head', [0, 1.212, 1.1], [0, 1.172, 1.275], 0.038, 0.025, { flat: 1.25, flatb: 1.3, melt: 0.024 });                    // the bone of its nose
    add('head', [0, 1.163, 1.3], [0, 1.15, 1.314], 0.024, 0.018, { flat: 1.45, flatb: 1.1, melt: 0.006 });                     // its nose
    // (Its lower jaw, narrower than what lies on it, its chin a little back from its nose; filled between, and cut along its lips.)
    add('head', [0, 1.092, 1.02], [0, 1.098, 1.275], 0.034, 0.026, { flat: 2.35, flatb: 2.15, square: 0.3, run: 7, melt: 0.012 });
    add('jaw', [0, 1.08, 0.98], [0, 1.068, 1.12], 0.056, 0.038, { flat: 1.5, flatb: 1.98, square: 0.3, run: 6, melt: 0.012 });
    add('jaw', [0, 1.068, 1.12], [0, 1.08, 1.272], 0.038, 0.03, { flat: 1.98, flatb: 1.75, square: 0.3, run: 6, melt: 0.012 });
    [...tail, END].slice(0, -1).forEach((a, i) => add(`tail${i || ''}`, i ? a : [0, 0.83, -0.6], tail[i + 1] ?? END, [0.135, 0.092, 0.066, 0.045][i], [0.092, 0.066, 0.045, 0.02][i], { flat: [0.85, 0.75, 0.66, 0.58][i], flatb: [0.75, 0.66, 0.58, 0.5][i], run: 2, melt: 0.05 }));
    add('chest', [0, 0.84, 0.58], [0, 0.655, 0.4], 0.05, 0.05, { flat: 0.6, melt: 0.04 });                                       // the keel of its breast
    for (const [s, l] of [[1, 0], [-1, 2]]) {
        const m = (x, y, z) => [s * x, y, z], F = GLIDER.legs[l + 1].at, H = GLIDER.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        // --- its head: the muscle that shuts its jaw; the ridge from over its eye to its nostril; its eye's socket and lids; the groove of its lips; its nostril's rim
        add('head', m(0.082, 1.135, 0.95), m(0.088, 1.108, 1.045), 0.07, 0.05, { melt: 0.02 });                                 // the muscle that shuts its jaw
        add('head', m(0.126, 1.165, 1.02), m(0.07, 1.145, 1.13), 0.03, 0.024, { melt: 0.022 });                                 // its cheek's bone, under its eye
        add('head', m(0.04, 1.262, 1.085), m(0.118, 1.24, 1.055), 0.026, 0.024, { melt: 0.024 });                               // its brow
        add('head', m(0.034, 1.122, 1.215), m(0.032, 1.118, 1.262), 0.036, 0.032, { melt: 0.012 });                             // what its whiskers stand in, its upper lip
        add('head', m(0.085, 1.285, 0.97), m(0.108, 1.305, 0.965), 0.034, 0.028, { melt: 0.022 });                              // what its ear stands on
        // (Where it looks, out and before: the hollow its eye lies in. Its lids are too fine for this: they are laid on, below.)
        const E = (out, along, up) => m(EYE.at[0] + EYE.way[0] * out - EYE.way[2] * along, EYE.at[1] + up, EYE.at[2] + EYE.way[2] * out + EYE.way[0] * along);
        add('head', E(0.036, 0, 0), E(0.046, 0, 0), 0.02, 0.026, { cut: true, melt: 0.016 });
        // --- its neck: the strap from its skull to its shoulder, the one under it, loose skin across its throat
        add('neck1', m(0.09, 1.2, 0.86), m(0.16, 1.2, 0.42), 0.07, 0.085, { melt: 0.025 }); add('neck0', m(0.11, 1.05, 0.88), m(0.16, 0.86, 0.5), 0.055, 0.07, { melt: 0.016 });
        for (const [z, y, w] of [[0.84, 1.0, 0.09], [0.75, 0.945, 0.105], [0.66, 0.88, 0.12]]) add('neck1', [0, y - 0.005, z], m(w, y + 0.09, z - 0.03), 0.026, 0.012, { melt: 0.012 });
        // --- its back and sides: the long muscles either side of its spine, its ribs, the fold from its belly to its knee
        for (const [bone, z0, z1, r0, r1] of [['pelvis', -0.7, -0.5, 0.02, 0.045], ['loin', -0.5, -0.15, 0.045, 0.055], ['chest', -0.15, 0.16, 0.055, 0.03]]) add(bone, m(...hide(z0, 0.42, -0.6 * r0)), m(...hide(z1, 0.42, -0.6 * r1)), r0, r1, { run: s > 0 ? 3 : 4, melt: 0.02 });
        for (let i = 0; i < 7; i++) {
            const A = [0.75, 1.1, 1.45, 1.8, 2.15].map((a, k) => m(...hide(0.06 - 0.062 * i - 0.05 * Math.sin(1.5 * k / 4 * Math.PI / 1.5) + 0.012 * k, a, -0.011)));
            for (let k = 0; k < 4; k++) add(i < 3 ? 'chest' : 'loin', A[k], A[k + 1], [0.008, 0.016, 0.018, 0.014][k], [0.016, 0.018, 0.014, 0.006][k], { melt: 0.026, run: 10 + i + (s > 0 ? 0 : 10) });
        }
        add(h(0), m(0.13, 0.74, -0.2), m(0.215, 0.56, -0.28), 0.05, 0.045, { flat: 0.5, melt: 0.04 });
        // --- its shoulder: the blade and its ridge, the cap over the joint, the great muscle behind its arm to the point of its elbow, the one before it, its breast
        add('chest', m(0.14, 1.2, 0.14), m(0.21, 0.98, 0.36), 0.085, 0.105, { flat: 0.62, melt: 0.026 }); add('chest', m(0.178, 1.215, 0.17), m(0.262, 0.97, 0.4), 0.018, 0.03, { melt: 0.024 });
        add(f(0), m(0.222, 0.95, 0.43), m(0.272, 0.7, 0.36), 0.082, 0.045, { mid: 0.09, melt: 0.016 });
        add(f(0), m(0.205, 0.95, 0.2), m(0.262, 0.565, 0.232), 0.085, 0.045, { mid: 0.112, flat: 0.78, melt: 0.018 }); add(f(0), m(0.262, 0.545, 0.222), m(0.262, 0.5, 0.232), 0.036, 0.036, { melt: 0.014 });
        add(f(0), m(0.225, 0.8, 0.455), m(0.245, 0.53, 0.36), 0.06, 0.04, { mid: 0.064, melt: 0.014 });
        add('chest', m(0.06, 0.78, 0.555), m(0.2, 0.74, 0.42), 0.085, 0.06, { mid: 0.09, melt: 0.018 });
        add(f(0), F[0], F[1], 0.095, 0.066, { melt: 0.03 });
        // --- its fore leg: the bone; the muscles that lift its foot, outside and before; those that press, inside and behind; its wrist, and the pad behind that
        add(f(1), F[1], F[2], 0.056, 0.046, { melt: 0.02 }); add(f(1), m(0.272, 0.535, 0.335), m(0.245, 0.225, 0.392), 0.05, 0.026, { mid: 0.062, melt: 0.013 }); add(f(1), m(0.235, 0.5, 0.262), m(0.228, 0.215, 0.332), 0.052, 0.024, { mid: 0.06, melt: 0.013 });
        add(f(1), m(0.262, 0.16, 0.378), m(0.208, 0.16, 0.378), 0.036, 0.036, { melt: 0.016 }); add(f(2), m(0.235, 0.128, 0.322), m(0.235, 0.1, 0.33), 0.026, 0.028, { melt: 0.012 });
        add(f(2), F[2], F[3], 0.05, 0.056, { flat: 1.35, melt: 0.02 });
        // --- its haunch: the point of its hip, its rump, the great muscle before its thigh, the one behind it down to its shin, its knee's cap
        add('pelvis', m(0.14, 1.03, -0.3), m(0.175, 0.98, -0.36), 0.045, 0.045, { melt: 0.035 }); add('pelvis', m(0.09, 0.99, -0.46), m(0.175, 0.8, -0.56), 0.1, 0.11, { mid: 0.125, melt: 0.02 });
        add(h(0), m(0.18, 0.88, -0.4), m(0.245, 0.5, -0.25), 0.1, 0.055, { mid: 0.122, flat: 0.75, melt: 0.016 }); add(h(0), m(0.165, 0.84, -0.62), m(0.232, 0.46, -0.385), 0.09, 0.042, { mid: 0.1, flat: 0.72, melt: 0.014 });
        add(h(0), H[0], H[1], 0.1, 0.07, { melt: 0.03 }); add(h(0), m(0.246, 0.455, -0.222), m(0.246, 0.42, -0.228), 0.04, 0.036, { melt: 0.014 });
        // --- its shin: the bone before, the calf behind, the cord from that to the point of its hock
        add(h(1), H[1], H[2], 0.055, 0.04, { melt: 0.018 }); add(h(1), m(0.24, 0.445, -0.345), m(0.22, 0.25, -0.495), 0.048, 0.022, { mid: 0.07, melt: 0.013 }); add(h(1), m(0.22, 0.27, -0.49), m(0.215, 0.165, -0.585), 0.02, 0.026, { melt: 0.01 });
        add(h(1), m(0.265, 0.425, -0.28), m(0.238, 0.21, -0.45), 0.034, 0.02, { mid: 0.042, melt: 0.012 });
        add(h(2), H[2], H[3], 0.046, 0.054, { flat: 1.3, melt: 0.02 });
        // (Four toes, spread, knuckled, each with a hooked claw; the pads under them.)
        for (const [n, A, long] of [[f(3), F, 1], [h(3), H, 0.92]]) for (const [i, d] of [-1.5, -0.5, 0.5, 1.5].entries()) {
            const a = 0.24 * d + 0.06 * s, r = (1 - 0.06 * Math.abs(d)) * long, at = (u, y) => [A[3][0] + 0.026 * d + u * r * Math.sin(a), y, A[3][2] + u * r * Math.cos(a)];
            add(n, at(-0.03, 0.07), at(0.07, 0.066), 0.034, 0.027, { melt: 0.01 }); add(n, at(0.07, 0.066), at(0.082, 0.062), 0.0285, 0.0285, { melt: 0.006 }); add(n, at(0.082, 0.06), at(0.14, 0.03), 0.024, 0.0215, { melt: 0.005 });
            add(n, at(0.02, 0.026), at(0.06, 0.022), 0.028, 0.022, { melt: 0.008 });
        }
    }
    for (const s of [1, -1]) for (const [a, b, r] of GLIDER_NOSE.cuts([0.025, 0.07])) add('head', [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r, r, { cut: true, melt: 0.004 });
    p.push(...GLIDER_MOUTH.cuts);
    return p;
}
/** Where its eyes are, its claws' roots and ways: for what is put on it. */
export const EYE = { at: [0.0845, 1.197, 1.1077], r: 0.031, way: [0.6, 0, 0.8] };
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Its lids: a shell over its eye, open in an almond between them, its front corner the lower, the upper lid the heavier; run out under its face's fur. */
function lids({ sheet, vertex }, s) {
    const L = unit([EYE.way[0] * s, 0.06, EYE.way[2]]), tilt = 0.2, f = unit(cross([0, 1, 0], L)).map((v) => v * s), u = unit(cross(L, f)).map((v) => v * s), R = f.map((v, k) => v * Math.cos(tilt) - u[k] * Math.sin(tilt)), U = u.map((v, k) => v * Math.cos(tilt) + f[k] * Math.sin(tilt)), N = 36, V = 12, C = [EYE.at[0] * s, EYE.at[1], EYE.at[2]];
    for (const up of [1, -1]) sheet(Array.from({ length: V + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => {
        const a = (2 * i / N - 1) * 1.9, edge = (up > 0 ? 0.36 : 0.52) * (Math.abs(a) < 1.15 ? Math.cos(a / 1.15 * Math.PI / 2) ** 0.8 : 0), t = Math.max(0, j - 1) / (V - 1), e = up * (edge + (1.5 - edge) * t), r = EYE.r * (j === 0 ? 0.985 : 1.05 + 0.05 * Math.sin(Math.PI * Math.min(1, 2 * t)) - 0.1 * Math.max(0, t - 0.5));
        const n = L.map((v, k) => v * Math.cos(a) * Math.cos(e) + R[k] * Math.sin(a) * Math.cos(e) + U[k] * Math.sin(e));
        return vertex(n.map((v, k) => C[k] + v * r), j ? n : n.map((v, k) => v * 0.4 - up * U[k] * 0.9), j < 2 ? [0.0055, 0.0055, 0.006] : [0.0055, 0.007, 0.0095], 0, GLIDER.of.head);
    })), (s > 0) !== (up > 0));
}
export const gliderOpts = {
    melt: 0.016, share: 0.055,
    more: (tools) => {
        const { ball, sheet, vertex } = tools, ear = pinna(tools, GLIDER);
        GLIDER_NOSE.lay(tools, gliderParts().filter((p) => p.bone === GLIDER.of.head && !p.cut && Math.max(p.a[2], p.b[2]) > 1.14), { melt: 0.012, share: 0.06 });
        for (const s of [-1, 1]) {
            ball([EYE.at[0] * s, EYE.at[1], EYE.at[2]], [EYE.r, EYE.r, EYE.r], [0, 0, 0]); lids(tools, s);
            // Its ears: large, upright, a little out, cupped forward, their ends round.
            ear({ side: s, way: [0.42 * s, 0.9, -0.1], wide: [0.82 * s, -0.3, -0.5], long: 0.15, half: 0.07, cup: 0.045, point: 0, inner: (u) => [0.07 + 0.05 * u * u, 0.042 + 0.035 * u * u, 0.036 + 0.025 * u * u], outer: (t) => [0.006 + 0.004 * t, 0.009 + 0.004 * t, 0.014 + 0.004 * t] });
        }
        // Its teeth, a flesh eater's: small ones before, a long one at each corner, then blades; its tongue, long and flat.
        const IVORY = (u) => [0.5 - 0.2 * (1 - u), 0.43 - 0.2 * (1 - u), 0.3 - 0.17 * (1 - u)], of = GLIDER.of;
        GLIDER_MOUTH.teeth(tools, horn, { of, r: 2.5, root: 3, color: IVORY, row: [[21, 2.5, 4], [22, 7.5, 4.5], [28, 13.5, 13], [42, 16, 5], [52, 17.5, 6], [63, 19, 7], [75, 20.5, 5]], below: [[25, 2.5, 3.5], [25.5, 7, 4], [33, 11.5, 11], [47, 13.5, 4.5], [57, 15, 5.5], [69, 16.5, 6]] });
        GLIDER_MOUTH.tongue(tools, horn, { of, from: 128, to: 36, r: 5, color: () => [0.24, 0.075, 0.075] });
        // Its claws: hooked cones, dark, pale at their tips.
        for (const leg of GLIDER.legs) {
            const A = leg.at, s = leg.side, long = leg.fore ? 1 : 0.92, bone = leg.bone + 3;
            for (const d of [-1.5, -0.5, 0.5, 1.5]) {
                const a = 0.24 * d + 0.06 * s, r = (1 - 0.06 * Math.abs(d)) * long, way = [Math.sin(a), 0, Math.cos(a)], side = [way[2], 0, -way[0]], root = [A[3][0] + 0.022 * d + 0.142 * r * way[0], 0.03, A[3][2] + 0.142 * r * way[2]], U = 10, V = 10;
                sheet(Array.from({ length: U + 1 }, (_, j) => Array.from({ length: V + 1 }, (_, i) => {
                    const u = j / U, v = i / V * 2 * Math.PI, w = 0.0135 * (1 - u) ** 0.7 + 0.0004, out = 0.062 * u, y = 0.006 * Math.sin(Math.PI * u) - 0.026 * u * u, n = [side[0] * Math.cos(v), Math.sin(v), side[2] * Math.cos(v)];
                    return vertex(root.map((x, k) => x + way[k] * out + (k === 1 ? y : 0) + n[k] * w * (k === 1 ? 1.25 : 0.8)), n, [0.02 + 0.2 * u * u, 0.017 + 0.17 * u * u, 0.015 + 0.13 * u * u], 0, bone);
                })));
            }
        }
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...GLIDER_MOUTH.hang({ frame: GLIDER, ...skinned(GLIDER, gliderParts(), { ...gliderOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: GLIDER_MOUTH, mid: 0, tips: {}, look: [0.75, 0] });
