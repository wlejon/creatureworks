// The hunter: an invented pack beast of cold dark fens, as heavy as a man, built to its pictures (draw/hunter_side, _face). Life size.
// It finds its prey by ear and runs it down: a long deep head, keeled along its nose, on a long level neck; blades of ears swept back
// along it; a deep narrow chest and a drawn-up waist under an arched loin; long legs on three blunt toes, a hooked thumb inside each
// fore wrist to hang on by; and a heavy tail longer than its trunk, held out level, which it throws to turn.
import { frameOf } from "/lib/nature/beast.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
const tail = [[0, 0.705, -0.36], [0, 0.67, -0.53], [0, 0.645, -0.7], [0, 0.631, -0.87], [0, 0.627, -1.04], [0, 0.632, -1.21]], END = [0, 0.646, -1.39];
/** Its head is laid out from its joint, and this much larger than its numbers. */
const HEAD = [0, 0.81, 0.81], K = 1.2, hd = (x, y, z) => [K * x, HEAD[1] + K * y, HEAD[2] + K * z];
export const HUNTER = frameOf({
    spine: [
        ['pelvis', [0, 0.71, -0.25], -1], ['loin', [0, 0.775, -0.06], 0], ['chest', [0, 0.74, 0.14], 1],
        ['neck0', [0, 0.725, 0.44], 2], ['neck1', [0, 0.742, 0.57], 3], ['neck2', [0, 0.768, 0.695], 4], ['head', HEAD, 5],
        ['ear+', hd(0.036, 0.038, 0.03), 6], ['ear-', hd(-0.036, 0.038, 0.03), 6],
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 8 + i : 0]),
    ],
    fore: [[0.092, 0.64, 0.37], [0.102, 0.465, 0.27], [0.095, 0.172, 0.33], [0.095, 0.042, 0.34], [0.095, 0, 0.44]],
    hind: [[0.08, 0.645, -0.25], [0.115, 0.425, -0.12], [0.095, 0.25, -0.39], [0.095, 0.042, -0.335], [0.095, 0, -0.235]],
    neck: {},
});
/** Rows of numbers drawn out into many through a smooth curve: few and straight, each join is a ring round it. */
function drawn(rows, N) {
    return Array.from({ length: N + 1 }, (_, k) => {
        const f = k / N * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [-1, 0, 1, 2].map((e) => rows[Math.max(0, Math.min(rows.length - 1, i + e))]);
        return b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j]))));
    });
}
/** Its three toes: how far out each is turned, and where each is. */
const TOES = [-1, 0, 1], toe = (leg, d) => { const A = leg.at, s = leg.side, a = 0.28 * d + 0.05 * s, long = (leg.fore ? 1.12 : 1.1) * (1 - 0.14 * Math.abs(d)); return { way: [Math.sin(a), 0, Math.cos(a)], long, at: (u, y) => [A[3][0] + 0.014 * d + u * long * Math.sin(a), y, A[3][2] + u * long * Math.cos(a)] }; };
export function hunterParts() {
    const p = [], of = HUNTER.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra, rb, melt: 0.024, ...more });
    const head = (a, b, ra, rb, more) => add('head', hd(...a), hd(...b), K * ra, K * rb, more);
    // Its trunk and neck: [z, top, bottom, half width].
    const S = drawn([[-0.37, 0.755, 0.645, 0.045], [-0.29, 0.807, 0.58, 0.09], [-0.18, 0.855, 0.59, 0.104], [-0.05, 0.891, 0.633, 0.098], [0.08, 0.891, 0.595, 0.106], [0.2, 0.875, 0.525, 0.12], [0.32, 0.868, 0.497, 0.12], [0.42, 0.843, 0.535, 0.102], [0.51, 0.82, 0.617, 0.081], [0.61, 0.814, 0.672, 0.067], [0.72, 0.831, 0.7, 0.061], [0.82, 0.863, 0.73, 0.06]], 36);
    for (let i = 0; i + 1 < S.length; i++) {
        const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2;
        add(z < -0.15 ? 'pelvis' : z < 0.05 ? 'loin' : z < 0.42 ? 'chest' : z < 0.56 ? 'neck0' : z < 0.68 ? 'neck1' : 'neck2', at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: (S[i][3] / r(S[i]) + S[i + 1][3] / r(S[i + 1])) / 2, melt: 0.01 });
    }
    add('chest', [0, 0.56, 0.43], [0, 0.53, 0.2], 0.045, 0.035, { flat: 0.7 });                         // its breastbone, a keel
    // Its tail: [z, y, half as high, half as wide].
    const T = drawn([[-0.28, 0.717, 0.088, 0.072], ...tail.map(([, y, z], i) => [z, y, [0.079, 0.065, 0.053, 0.042, 0.031, 0.021][i], [0.063, 0.051, 0.04, 0.03, 0.022, 0.015][i]]), [END[2], END[1], 0.008, 0.007]], 28);
    for (let i = 0; i + 1 < T.length; i++) { const [a, b] = [T[i], T[i + 1]], z = (a[0] + b[0]) / 2, k = Math.max(0, tail.findLastIndex((v) => v[2] >= z)); add(`tail${k || ''}`, [0, a[1], a[0]], [0, b[1], b[0]], a[2], b[2], { flat: (a[3] / a[2] + b[3] / b[2]) / 2, melt: i < 3 ? 0.026 : 0.005 }); }
    // Its head: narrow and deep, a keel of bone arched from its brow to its nose; its jaws long, the lower slighter.
    head([0, 0.01, 0.01], [0, 0.005, 0.105], 0.06, 0.061, { flat: 0.84, melt: 0.018 });
    head([0, 0.002, 0.105], [0, -0.04, 0.24], 0.057, 0.039, { flat: 0.66, melt: 0.014 });
    head([0, -0.04, 0.24], [0, -0.07, 0.322], 0.039, 0.03, { flat: 0.8, melt: 0.01 });
    head([0, 0.05, 0.1], [0, 0.034, 0.19], 0.021, 0.02, { flat: 0.6, melt: 0.016 });
    head([0, 0.034, 0.19], [0, -0.032, 0.308], 0.02, 0.014, { flat: 0.66, melt: 0.016 });
    head([0, -0.04, 0.055], [0, -0.082, 0.17], 0.038, 0.027, { flat: 0.95, melt: 0.014 });
    head([0, -0.082, 0.17], [0, -0.106, 0.302], 0.026, 0.016, { flat: 1.1, melt: 0.007 });
    for (const [s, l] of [[1, 0], [-1, 2]]) {
        const m = (x, y, z) => [s * x, y, z], F = HUNTER.legs[l + 1].at, H = HUNTER.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        head(m(0.036, -0.005, 0.04), m(0.038, -0.04, 0.095), 0.033, 0.026, { flat: 0.8, melt: 0.016 });          // what shuts its jaw
        head(m(0.036, 0.043, 0.1), m(0.034, 0.034, 0.155), 0.016, 0.01, { melt: 0.014 });                        // its brow
        head(m(0.044, 0, 0.065), m(0.036, -0.02, 0.18), 0.012, 0.009, { melt: 0.014 });                          // its cheekbone
        head(m(0.03, 0.03, 0.05), m(0.045, 0.047, 0.01), 0.022, 0.018, { melt: 0.016 });                         // what its ear stands on
        add('chest', m(0.045, 0.81, 0.24), F[0], 0.072, 0.072, { flat: 0.6 });                                 // shoulder blade
        add(f(0), F[0], F[1], 0.072, 0.049, { flat: 0.74 });
        add(f(0), m(0.085, 0.645, 0.262), m(0.102, 0.5, 0.242), 0.06, 0.036, { flat: 0.68 });                    // behind its upper arm
        add(f(1), F[1], F[2], 0.047, 0.0225, { mid: 0.039, melt: 0.016 }); add(f(2), F[2], F[3], 0.0235, 0.0185, { melt: 0.01 });
        add(f(2), m(0.084, 0.168, 0.336), m(0.062, 0.137, 0.36), 0.0165, 0.013, { melt: 0.009 });             // its thumb
        add('pelvis', m(0.045, 0.745, -0.23), H[0], 0.084, 0.098, { flat: 0.68 });                             // haunch
        add(h(0), H[0], H[1], 0.104, 0.058, { flat: 0.62 });
        add(h(0), m(0.078, 0.63, -0.315), m(0.105, 0.42, -0.215), 0.072, 0.043, { flat: 0.62 });                 // the back of its thigh
        add(h(1), H[1], H[2], 0.057, 0.0215, { mid: 0.043, flat: 0.8, melt: 0.016 }); add(h(1), m(0.103, 0.36, -0.275), m(0.095, 0.264, -0.401), 0.016, 0.0125, { melt: 0.012 });
        add(h(2), H[2], H[3], 0.023, 0.018, { melt: 0.01 });
        for (const leg of [HUNTER.legs[l + 1], HUNTER.legs[l]]) for (const d of TOES) { const { at } = toe(leg, d), n = leg.fore ? f(3) : h(3); add(n, at(0.004, 0.027), at(0.046, 0.034), 0.0175, 0.0165, { melt: 0.009 }); add(n, at(0.046, 0.034), at(0.084, 0.0165), 0.0165, 0.0145, { melt: 0.004 }); }
    }
    return p;
}
/** Where its eyes are. */
export const EYE = { at: hd(0.046, 0.018, 0.135), r: 0.0195 };
/** Its teeth that show, lips shut: [where its root is (out, up, along, of its head), how long, pointing up (1) or down]. */
const TEETH = [[0.0225, -0.09, 0.292, 0.032, -1], [0.0265, -0.088, 0.262, 0.027, 1], [0.0255, -0.09, 0.274, 0.016, -1], [0.0285, -0.088, 0.238, 0.017, -1], [0.029, -0.086, 0.222, 0.013, 1]];
/** Horn, at its root and its tip: browner than any of its skin, which is how creatures/hunter/skin.bk knows it. */
const HORN = [0.03, 0.022, 0.014], WORN = [0.17, 0.125, 0.08];
export const hunterOpts = {
    melt: 0.011, share: 0.04,
    more: (tools) => {
        const { ball, sheet, vertex } = tools, ear = pinna(tools, HUNTER), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        /** A horn from `root` along `way`, `bend` (rad) toward `to` by its tip: `r` wide at its root, `deep` times that the way it bends. */
        const horn = (root, way, to, long, bend, r, deep, color, tip, bone, U = 12, V = 12) => {
            const w = unit(way), b = unit(to.map((v, k) => v - w[k] * (to[0] * w[0] + to[1] * w[1] + to[2] * w[2]))), c = cross(w, b);
            sheet(Array.from({ length: U + 1 }, (_, j) => Array.from({ length: V + 1 }, (_, i) => {
                const u = j / U, a = bend * u, v = i / V * 2 * Math.PI, out = Math.sin(a) / bend, down = (1 - Math.cos(a)) / bend, q = r * (1 - u) ** 0.65 + 0.0003, side = b.map((e, k) => e * Math.cos(a) - w[k] * Math.sin(a)), n = side.map((e, k) => e * Math.cos(v) + c[k] * Math.sin(v));
                return vertex(root.map((e, k) => e + long * (w[k] * out + b[k] * down) + q * (side[k] * Math.cos(v) * deep + c[k] * Math.sin(v))), n, color.map((e, k) => e + (tip[k] - e) * u * u), 0, bone);
            })));
        };
        /** Its lids: a shell over its eye, open in an almond between them, its front corner the lower, the upper lid the heavier; run out flat into its face. */
        const lids = (s) => {
            const L = unit([s, 0.08, 0.42]), tilt = 0.26, f = unit(cross([0, 1, 0], L)).map((v) => v * s), u = unit(cross(L, f)).map((v) => v * s), R = f.map((v, k) => v * Math.cos(tilt) - u[k] * Math.sin(tilt)), U = u.map((v, k) => v * Math.cos(tilt) + f[k] * Math.sin(tilt)), N = 32, V = 10, C = [EYE.at[0] * s, EYE.at[1], EYE.at[2]];
            for (const up of [1, -1]) sheet(Array.from({ length: V + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => {
                const a = (2 * i / N - 1) * 1.9, edge = (up > 0 ? 0.36 : 0.46) * (Math.abs(a) < 1.2 ? Math.cos(a / 1.2 * Math.PI / 2) : 0), t = Math.max(0, j - 1) / (V - 1), e = up * (edge + (1.5 - edge) * t), r = EYE.r * (j === 0 ? 0.985 : 1.07 + 0.07 * Math.sin(Math.PI * Math.min(1, 2 * t)));
                const n = L.map((v, k) => v * Math.cos(a) * Math.cos(e) + R[k] * Math.sin(a) * Math.cos(e) + U[k] * Math.sin(e));
                return vertex(n.map((v, k) => C[k] + v * r), j ? n : n.map((v, k) => v * 0.4 - up * U[k] * 0.9), j < 2 ? [0.012, 0.01, 0.011] : [0.03, 0.028, 0.03], 0, HUNTER.of.head);
            })), (s > 0) !== (up > 0));
        };
        for (const s of [-1, 1]) {
            ball([EYE.at[0] * s, EYE.at[1], EYE.at[2]], [EYE.r, EYE.r, EYE.r], [0, 0, 0]);
            lids(s);
            // (Open outward and a little up, its back to its neck.)
            ear({ side: s, way: [0.3 * s, 0.4, -0.87], wide: [-0.5 * s, -0.78, -0.3], long: 0.22, half: 0.03, cup: 0.024, point: 0.9, inner: (u) => [0.075 - 0.04 * u * u, 0.05 - 0.026 * u * u, 0.046 - 0.024 * u * u], outer: (t) => [0.022 + 0.012 * t, 0.02 + 0.01 * t, 0.021 + 0.01 * t] });
            for (const [x, y, z, long, up] of TEETH) horn(hd(x * s, y - 0.006 * up, z), [0.22 * s, up, 0.12], [-s, 0, -0.4], long, 0.45, 0.0043, 1.15, [0.5, 0.42, 0.3], [0.62, 0.55, 0.42], HUNTER.of.head, 8, 8);
        }
        for (const leg of HUNTER.legs) {
            for (const d of TOES) { const { way, at } = toe(leg, d); horn(at(0.086, 0.0185), [way[0], 0.12, way[2]], [0, -1, 0], 0.044, 0.95, 0.0102, 1.2, HORN, WORN, leg.bone + 3); }
            // (Its thumb's hook: longer, thinner, kept off the ground and sharp.)
            if (leg.fore) horn([0.063 * leg.side, 0.138, 0.359], [-0.35 * leg.side, -0.62, 0.7], [0, -0.6, -1], 0.076, 1.6, 0.0098, 1.35, HORN, WORN, leg.bone + 2);
        }
    },
};
export const make = (cell = 0.0075, real = false) => ({ frame: HUNTER, ...skinned(HUNTER, hunterParts(), { ...hunterOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: -0.02, tips: {}, look: [0.55, -0.02] });
