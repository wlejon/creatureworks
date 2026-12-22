// An African elephant at 1.3 m to its shoulder: a pillar under each corner, its wrists and knees low, its trunk a chain of seven bones, its tail of three, each ear of three
// (its root, its blade behind, the lobe that hangs), so that an ear goes after itself as cloth does.
import { frameOf } from "/lib/nature/beast.js";
import { mouth } from "../../bodies/jaw.js";
import { lids } from "../../bodies/lids.js";
import { drawn, horn } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
import { freed } from "../../bodies/parted.js";
const trunk = [[0, 0.99, 1.0], [0, 0.82, 1.05], [0, 0.66, 1.07], [0, 0.51, 1.07], [0, 0.37, 1.06], [0, 0.24, 1.05], [0, 0.13, 1.06]], END = [0, 0.05, 1.1];
const tail = [[0, 0.98, -0.72], [0, 0.8, -0.79], [0, 0.6, -0.8]];
export const ELEPHANT = frameOf({
    spine: [
        ['pelvis', [0, 0.93, -0.42], -1], ['loin', [0, 1.0, -0.1], 0], ['chest', [0, 1.0, 0.22], 1],
        ['neck0', [0, 1.0, 0.55], 2], ['head', [0, 1.03, 0.72], 3],
        ['ear+', [0.17, 1.08, 0.68], 4], ['ear-', [-0.17, 1.08, 0.68], 4],
        ...trunk.map((at, i) => [`trunk${i}`, at, i ? 6 + i : 4]),
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 13 + i : 0]),
        ['flap+', [0.28, 1.06, 0.53], 5], ['flap-', [-0.28, 1.06, 0.53], 6], ['lobe+', [0.25, 0.9, 0.6], 5], ['lobe-', [-0.25, 0.9, 0.6], 6], ['jaw', [0, 0.95, 0.75], 4],
    ],
    fore: [[0.17, 0.84, 0.42], [0.185, 0.58, 0.31], [0.18, 0.24, 0.345], [0.18, 0.07, 0.34], [0.18, 0, 0.42]],
    hind: [[0.16, 0.86, -0.44], [0.175, 0.5, -0.385], [0.17, 0.19, -0.47], [0.17, 0.07, -0.46], [0.17, 0, -0.38]],
    neck: {},
});
/** (Its lips: the lower one short, pointed, behind the root of its trunk.) Places here are [how far ahead, how high], in metres. */
export const ELEPHANT_MOUTH = mouth({ at: ([z, y], out = 0) => [out, y, z], K: 1, line: [[0.957, 0.814], [0.935, 0.818], [0.9, 0.83], [0.865, 0.85]], hinge: [0.75, 0.95], wide: 0.07, gap: 0.011, shut: 1.2, trunk: true });
export const ELEPHANT_EYE = { at: [0.139, 1.035, 0.93], r: 0.0185 };
const SIDES = [1, -1], clamp = (v) => Math.max(0, Math.min(1, v)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** An ear, from its top down: [y, where it leaves its head (z), where it ends (z), how far out its edge is]. */
const EAR = drawn([[1.305, 0.6, 0.48, 0.262], [1.285, 0.675, 0.395, 0.288], [1.245, 0.715, 0.322, 0.312], [1.18, 0.735, 0.268, 0.332], [1.1, 0.742, 0.24, 0.344], [1.02, 0.745, 0.238, 0.347], [0.94, 0.745, 0.258, 0.36], [0.865, 0.74, 0.3, 0.356], [0.795, 0.73, 0.36, 0.358], [0.73, 0.712, 0.43, 0.342], [0.67, 0.69, 0.505, 0.292], [0.62, 0.663, 0.575, 0.262]], 46);
function ear(add, s) {
    const g = s > 0 ? '+' : '-', N = 7;
    for (const [k, [y, z0, z1, out]] of EAR.entries()) {
        const root = 0.135 + 0.03 * smooth(0.95, 1.1, y) - 0.02 * smooth(1.16, 1.25, y) + 0.06 * smooth(0.9, 0.72, y), at = (u) => {
            // (Out from its head at once, then back along its neck; its edge goes in and out, as a leaf's does; its top is turned over, inward.)
            const wave = 0.013 * smooth(0.45, 1, u) * (Math.sin(17 * y + 0.8) + 0.6 * Math.sin(31 * y)), over = -0.035 * smooth(1.2, 1.265, y) * smooth(0.1, 0.6, u);
            return [s * (root + (out - root) * Math.sin(u * Math.PI / 2) ** 0.45 + wave + over), y + 0.012 * Math.sin(Math.PI * u), z0 + (z1 - z0) * u];
        };
        for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N, m = (u + v) / 2, thick = (t) => 0.017 - 0.006 * smooth(0, 0.7, t) + 0.002 * smooth(0.85, 1, t); add(`${y < 0.885 && m > 0.12 ? 'lobe' : m > 0.42 ? 'flap' : 'ear'}${g}`, at(u), at(v), 0.034, 0.034, { flat: thick(u) / 0.034, flatb: thick(v) / 0.034, melt: 0.012, run: 100 + 2 * k + (s > 0 ? 0 : 1) /* (a row is one; the rows run into each other) */ }); }
    }
}
/** Where round each foot its nails are (rad from straight ahead): three behind, four before. */
const NAILS = [[-0.68, 0, 0.68], [-0.96, -0.32, 0.32, 0.96]];
export function elephantParts() {
    const p = [], of = ELEPHANT.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra, rb, melt: 0.032, ...more }), two = (bone, a, b, ra, rb, more) => { for (const s of SIDES) add(bone, [s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], ra, rb, more); };
    // Its barrel: [z, top, bottom, half width]: high at its shoulders and its hips, hollow between, its belly deepest behind; daylight under it to well over its wrists.
    const S = drawn([[-0.64, 1.05, 0.78, 0.12], [-0.52, 1.17, 0.65, 0.205], [-0.34, 1.238, 0.555, 0.258], [-0.1, 1.196, 0.53, 0.288], [0.15, 1.208, 0.566, 0.282], [0.36, 1.282, 0.635, 0.236], [0.54, 1.25, 0.74, 0.175]], 16);
    for (let i = 0; i + 1 < S.length; i++) { const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2; add(z < -0.25 ? 'pelvis' : z < 0.06 ? 'loin' : 'chest', at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: S[i][3] / r(S[i]), flatb: S[i + 1][3] / r(S[i + 1]), melt: 0.02, run: 1 }); }
    // (The row of its back, to be seen; its hip's bones.)
    add('loin', [0, 1.203, -0.36], [0, 1.17, -0.12], 0.034, 0.032, { melt: 0.045 }); add('loin', [0, 1.17, -0.12], [0, 1.178, 0.12], 0.032, 0.034, { melt: 0.045 }); two('pelvis', [0.1, 1.17, -0.36], [0.16, 1.09, -0.4], 0.05, 0.05, { melt: 0.05 });
    // (Between its last rib and its thigh it falls in.)
    for (const s of SIDES) p.push({ cut: true, bone: of.loin, a: [s * 0.345, 1.02, -0.2], b: [s * 0.35, 0.86, -0.235], ra: 0.07, rb: 0.07, melt: 0.07 });
    add('neck0', [0, 1.0, 0.5], [0, 1.01, 0.72], 0.24, 0.195, { flat: 0.78, flatb: 0.82, melt: 0.05 });
    // Its head: a domed skull, two swellings to its crown, its brow's ledge, its cheekbones, its face falling steeply into the trunk.
    add('head', [0, 1.112, 0.72], [0, 1.125, 0.82], 0.158, 0.134, { flat: 0.88, flatb: 0.94 }); two('head', [0.055, 1.226, 0.735], [0.052, 1.212, 0.85], 0.062, 0.056, { melt: 0.045 });
    add('head', [0, 1.115, 0.85], [0, 0.965, 0.985], 0.124, 0.102, { flat: 1.02, flatb: 1.14 });
    two('head', [0.092, 1.1, 0.92], [0.137, 1.076, 0.866], 0.034, 0.03, { melt: 0.024 }); two('head', [0.112, 0.98, 0.92], [0.146, 0.982, 0.77], 0.044, 0.05, { melt: 0.034 });
    // (Hollow at its temples, over and behind its eyes; and between its cheek's bone and its trunk's root.)
    for (const s of SIDES) { p.push({ cut: true, bone: of.head, a: [s * 0.186, 1.15, 0.85], b: [s * 0.19, 1.1, 0.785], ra: 0.036, rb: 0.036, melt: 0.05 }); p.push({ cut: true, bone: of.head, a: [s * 0.17, 0.975, 1.0], b: [s * 0.165, 0.91, 0.965], ra: 0.03, rb: 0.026, melt: 0.04 }); }
    // (The flesh its eye lies in, and the fold under it.)
    two('head', [0.133, 1.05, 0.918], [0.131, 1.044, 0.945], 0.024, 0.019, { melt: 0.03 }); two('head', [0.134, 1.014, 0.92], [0.129, 1.018, 0.942], 0.019, 0.016, { melt: 0.028 });
    two('head', [0.1, 0.94, 0.84], [0.085, 0.91, 0.76], 0.066, 0.07, { melt: 0.04 }); two('head', [0.088, 0.9, 0.925], [0.104, 0.804, 1.002], 0.05, 0.039, { melt: 0.026 });   // its cheek, and where its tusk comes out
    // (Out of a sleeve of lip, that stands off its face and ends in a thick rolled edge.)
    two('head', [0.102, 0.84, 0.965], [0.1165, 0.7835, 1.042], 0.045, 0.0335, { melt: 0.018 }); two('head', [0.1155, 0.7865, 1.036], [0.1175, 0.7805, 1.047], 0.0365, 0.0355, { melt: 0.006 });
    add('jaw', [0, 0.895, 0.74], [0, 0.845, 0.85], 0.085, 0.056, { flat: 1.05, melt: 0.035 }); add('jaw', [0, 0.812, 0.835], [0, 0.74, 0.882], 0.052, 0.029, { flat: 1.12, flatb: 0.98, melt: 0.02 }); add('jaw', [0, 0.74, 0.882], [0, 0.695, 0.892], 0.029, 0.014, { flat: 1.05, melt: 0.01 }) /* (its lower lip: a pointed spout that hangs clear behind its trunk) */;
    // (And its mouth goes on down between that and its trunk: or the two are one, and it is shut in.)
    p.push(...ELEPHANT_MOUTH.cuts, { cut: true, bone: of.head, a: [0, 0.818, 0.93], b: [0, 0.68, 0.93], ra: 0.012, rb: 0.014, flat: 5.5, flatb: 5, melt: 0.004 });
    // Its trunk: broad at its root, flat behind, drawn in to its tip, that has a finger before and one behind.
    const R = [0.114, 0.095, 0.079, 0.066, 0.055, 0.046, 0.039, 0.032]; [...trunk, END].slice(0, -1).forEach((a, i) => add(`trunk${i}`, a, trunk[i + 1] ?? END, R[i], R[i + 1], { flat: 1.16 - 0.015 * i, flatb: 1.145 - 0.015 * i, melt: [0.04, 0.035, 0.015][i] ?? 0.004, run: 3 }));
    add('trunk6', [0, 0.052, 1.118], [0, 0.026, 1.14], 0.017, 0.0105, { flat: 1.1, melt: 0.012 }); add('trunk6', [0, 0.05, 1.085], [0, 0.026, 1.076], 0.015, 0.01, { flat: 1.3, melt: 0.012 });
    add('tail', [0, 1.04, -0.68], tail[1], 0.045, 0.026); add('tail1', tail[1], tail[2], 0.024, 0.015, { melt: 0.006 }); add('tail2', tail[2], [0, 0.47, -0.8], 0.015, 0.0085, { melt: 0.003 });
    for (const [k, s, l] of [['+', 1, 0], ['-', -1, 2]]) {
        const m = (x, y, z) => [s * x, y, z], F = ELEPHANT.legs[l + 1].at, H = ELEPHANT.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        add('chest', m(0.15, 1.09, 0.33), F[0], 0.12, 0.14, { flat: 0.72, mid: 0.15 });                                       // shoulder blade
        add(f(0), F[0], F[1], 0.14, 0.105, { flat: 0.8, mid: 0.13 }); add(f(0), m(0.185, 0.82, 0.31), m(0.188, 0.62, 0.265), 0.075, 0.05, { mid: 0.074, melt: 0.04 });   // upper arm; the muscle down to its elbow
        add(f(1), F[1], F[2], 0.098, 0.073, { mid: 0.09 }); add(f(2), F[2], F[3], 0.072, 0.076); add(f(2), m(0.18, 0.25, 0.36), m(0.18, 0.21, 0.385), 0.052, 0.045, { flat: 1.15, melt: 0.03 });
        add('pelvis', m(0.14, 0.98, -0.45), H[0], 0.15, 0.185, { flat: 0.75, mid: 0.18 });                                    // haunch
        add(h(0), H[0], H[1], 0.175, 0.106, { flat: 0.78, mid: 0.15 }); add(h(0), m(0.17, 0.56, -0.345), m(0.172, 0.48, -0.335), 0.055, 0.05, { melt: 0.04 });   // thigh, and its knee
        add(h(1), H[1], H[2], 0.098, 0.07, { mid: 0.088 }); add(h(2), H[2], H[3], 0.07, 0.074); add(h(1), m(0.17, 0.25, -0.52), m(0.17, 0.2, -0.53), 0.026, 0.028, { melt: 0.04 });
        for (const [n, A] of [[f(3), F], [h(3), H]]) {
            const [x, , z] = A[3];
            // (Its foot: a round pad right under its leg, a little wider than it, its toes only told by their nails.)
            add(n, [x, 0.08, z + 0.004], [x, 0.045, z + 0.013], 0.08, 0.088, { up: 0.7, down: 0.85, melt: 0.03 });
            for (const a of NAILS[A === F ? 1 : 0]) add(n, [x + 0.077 * Math.sin(a), 0.044, z + 0.013 + 0.077 * Math.cos(a)], [x + 0.086 * Math.sin(a), 0.024, z + 0.013 + 0.084 * Math.cos(a)], 0.024, 0.022, { melt: 0.02 });
        }
        // (Under it, flat: it stands on all of its sole.)
        for (const A of [F, H]) p.push({ cut: true, bone: 0, a: [A[3][0], -0.6, A[3][2] - 0.1], b: [A[3][0], -0.6, A[3][2] + 0.1], ra: 0.606, rb: 0.606, melt: 0.012 });
        ear(add, s);
    }
    return p;
}
/** (Paler and less yellow than any of its hide: skin.bk knows its nails by it.) */
const NAIL = [0.18, 0.157, 0.133];
/** Ivory: yellow, stained brown where it comes out of its lip, worn pale at its point. */
// (Stained brown where it comes out of its lip, and pale from there on.)
const ivory = (u) => { const old = 1 - smooth(0.2, 0.44, u); return [0.5 - 0.26 * old, 0.42 - 0.25 * old, 0.3 - 0.2 * old]; };
export const elephantOpts = { melt: 0.016, share: 0.07, more: (t) => {
    const { of } = ELEPHANT, E = ELEPHANT_EYE;
    for (const s of SIDES) {
        t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]);
        // (Heavy lids, hardly more than a slit between them; long lashes, down over it.)
        lids(t, s, { ...E, way: [0.94, 0, 0.34], bone: of.head, rim: [0.016, 0.012, 0.011], skin: [0.062, 0.054, 0.049], tilt: 0.2, open: [0.3, 0.42], long: 1.2, thick: 0.08 });
        for (let i = 0; i < 13; i++) { const u = i / 12 - 0.5, side = [0.34 * s, 0, -0.94], way = [0.94 * s, 0, 0.34], at = (far, up) => [0, 1, 2].map((k) => E.at[k] * (k ? 1 : s) - side[k] * E.r * 1.3 * u * (1 + 0.25 * (far - 1)) + way[k] * E.r * far * Math.sqrt(1 - 1.9 * u * u) + (k === 1 ? E.r * up : 0)); horn(t, [at(1.08, 0.5 - 1.1 * u * u), at(1.5, 0.45 - 1.1 * u * u), at(1.95 + 0.2 * (i % 3), 0.12 - u * u)], 0.0007, { bone: of.head, color: () => [0.02, 0.016, 0.014], sharp: 0.6, U: 5, V: 4 }); }
        // Its tusk: out of its lip, down, forward and up a little.
        horn(t, [0, 0.25, 0.5, 0.75, 1].map((u) => [s * (0.1 + 0.055 * u), 0.845 - 0.25 * u + 0.15 * u * u, 0.955 + 0.29 * u]), 0.0245, { bone: of.head, color: ivory, sharp: 0.36, blunt: true, U: 26, V: 22 });
        // (The hairs at the end of its tail, coarse as wire: a row of them before and one behind.)
        for (let i = 0; i < 66; i++) { const h = (k) => ((i * k) % 67) / 67, row = i % 2 ? 1 : -1, y = 0.6 - 0.135 * h(7) ** 0.7, l = 0.08 + 0.08 * h(11), out = 0.006 + 0.024 * h(17), side = 0.007 * (h(5) - 0.5) * 2, at = (u) => [s * 0.002 + side * (1 + 1.6 * u), y - l * u, -0.8 + row * (0.011 + out * u * (1 - 0.45 * u) + 0.004 * Math.sin(5 * u + 6 * h(3)))]; horn(t, [at(0), at(0.33), at(0.67), at(1)], 0.0011, { bone: of.tail2, color: () => [0.012, 0.01, 0.009], sharp: 0.4, U: 8, V: 4 }); }
    }
    for (const [n, leg] of ELEPHANT.legs.entries()) { const [x, , z] = leg.at[3]; for (const a of NAILS[leg.fore ? 1 : 0]) { const q = (r, y) => [x + r * Math.sin(a), y, z + 0.013 + r * Math.cos(a)]; /* (Broad and low, most of it in the foot.) */ horn(t, [q(0.095, 0.058), q(0.104, 0.045), q(0.1085, 0.03), q(0.1085, 0.015)], 0.0105, { bone: of[`leg${n}.3`], color: (u) => NAIL.map((v) => v * (0.72 + 0.4 * smooth(0, 0.7, u))), flat: 2.2, across: [Math.cos(a), 0, -Math.sin(a)], sharp: 0.1, U: 12, V: 20 }); } }
} };
// (freed: its ears lie over its shoulders, and would take the skin there with them as they spread.)
export const make = (cell = 0.0125, real = false) => ({ ...freed(ELEPHANT_MOUTH.hang({ frame: ELEPHANT, ...skinned(ELEPHANT, elephantParts(), { ...elephantOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) })), mouth: ELEPHANT_MOUTH, mid: 0.12, tips: {}, look: [0.68, 0.12] });
