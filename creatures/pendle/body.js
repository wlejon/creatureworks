// The pendle: from words alone (hangers.js: pendle_two_3, pendle_swing_3): a ball of fur that is all face, hung from the tops of trees by two arms nearly three times as long as it is tall.
// Made as it hangs, its arms straight up, its tail straight down. Lengths here are its own, in metres; it is built SCALE times its size, as the shag is.
import { drawn, horn, measured } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { pinna } from "../../bodies/pinna.js";
import { nose } from "../../bodies/nose.js";
import { lids } from "../../bodies/lids.js";
import { skinned, GREY } from "../../bodies/body.js";
export const SCALE = 4, TAIL = 10;
const K = 0.001 * SCALE, UP = 0.56 /* (its tail's end just off the ground) */, S = (y, z) => [-z * 1000, -(y + UP) * 1000], SIDES = [1, -1], FINGERS = [['a', -0.011], ['b', 0.001], ['c', 0.013]], TOES = [['a', -0.011], ['b', 0.001], ['c', 0.012]];
// (Its arm's joints, out to its side: at its shoulder, its elbow, its wrist.)
const ARM = { out: [0.058, 0.074, 0.08], y: [0.35, 0.72, 1.08], z: [-0.02, -0.032, -0.016] }, PALM = 0.052, LEG = { out: [0.052, 0.07, 0.066], y: [0.12, 0.092, 0.048], z: [0.0, 0.03, 0.022] };
const more = [['jaw', S(0.226, 0.035), 0, 'head']];
for (const s of SIDES) {
    const g = s > 0 ? '+' : '-', joint = (n, L, i, from) => more.push([`${n}${g}`, S(L.y[i], L.z[i]), L.out[i] * 1000 * s, from]);
    more.push([`ear${g}`, S(0.322, 0.004), 92 * s, 'head']); joint('arm', ARM, 0, 'chest'); joint('fore', ARM, 1, `arm${g}`); joint('hand', ARM, 2, `fore${g}`); joint('thigh', LEG, 0, 'pelvis'); joint('shin', LEG, 1, `thigh${g}`); joint('foot', LEG, 2, `shin${g}`);
    for (const [f, o] of FINGERS) { more.push([`${f}${g}`, S(ARM.y[2] + PALM, -0.012), (ARM.out[2] - o) * 1000 * s, `hand${g}`]); more.push([`${f}1${g}`, S(ARM.y[2] + PALM + 0.036, -0.005), (ARM.out[2] - 1.15 * o) * 1000 * s, `${f}${g}`]); }
}
const tailAt = (u) => [0.105 - 0.62 * u, -0.07 - 0.03 * Math.sin(Math.PI * Math.min(1, 2 * u))];
for (let i = 0; i < TAIL; i++) more.push([`tail${i}`, S(...tailAt(i / TAIL)), 0, i ? `tail${i - 1}` : 'pelvis']);
const m = measured({ K, x0: 0, ground: 0, trunk: [], wide: [], spine: { pelvis: S(0.15, -0.01), loin: S(0.2, -0.015), chest: S(0.265, -0.015), head: S(0.25, 0.0) }, legs: {}, more });
export const PENDLE = m.frame;
export const PENDLE_EYE = { at: m.at(S(0.264, 0.121), 47), r: 28 * K };
export const PENDLE_MOUTH = mouth({ at: m.at, K, line: [S(0.203, 0.19), S(0.2025, 0.155), S(0.204, 0.134), S(0.208, 0.118), S(0.214, 0.106)], hinge: S(0.226, 0.03), wide: 31, gap: 2.4, shut: 2.5 });
/** Its nose: small, damp, its two nostrils turned out. */
export const PENDLE_NOSE = nose({ from: m.at(S(0.235, 0.1)), bone: m.frame.of.head, lip: PENDLE_MOUTH.lip, onLip: false, edge: [[-17, 4], [-12, 12], [-4, 22], [4, 25], [11, 20], [16, 11], [19, 3]], holes: [[8.5, -3.5, 3.6], [13.5, -1, 3], [18.5, 3, 1.5]], deep: 0.02, rim: 0.006, proud: 0.005, groove: 0.004, color: [0.026, 0.014, 0.018] });
const put = (bone, a, b, ra, rb, out, also) => m.piece(bone, S(...a), S(...b), ra, rb, out, also), two = (bone, a, b, ra, rb, out, also) => m.pair(bone, S(...a), S(...b), ra, rb, out, also);
const MUZZLE = [], FLESH = (() => {
    // Itself: an egg, a little wider below; its crown, its back, its seat. The front of it is its head's, so that its face can turn in it.
    const EGG = drawn([[0.09, 0.0, 50], [0.125, 0.0, 92], [0.17, -0.003, 112], [0.22, -0.004, 119], [0.27, -0.005, 115], [0.315, -0.008, 97], [0.35, -0.011, 66]], 12);
    for (let i = 0; i + 1 < EGG.length; i++) { const [a, b] = [EGG[i], EGG[i + 1]], y = (a[0] + b[0]) / 2; put(y < 0.165 ? 'pelvis' : y < 0.225 ? 'loin' : 'chest', a.slice(0, 2), b.slice(0, 2), a[2], b[2], undefined, { flat: 1.12, flatb: 1.12, melt: 0.03 * SCALE / 4, run: 1 }); }
    put('head', [0.28, 0.03], [0.232, 0.036], 88, 84, undefined, { flat: 1.16, flatb: 1.16, melt: 0.08, run: 2 });
    // Its brow, over each eye and between; its cheeks; its eyes' sockets stand forward a little as a tube does.
    two('head', [0.265, 0.07], [0.265, 0.098], 39, 36, [46, 48], { melt: 0.035 }); two('head', [0.301, 0.104], [0.294, 0.092], 9, 8, [26, 74], { melt: 0.06 }); two('head', [0.216, 0.078], [0.205, 0.06], 30, 32, [46, 64], { melt: 0.07 });
    // Its muzzle: short, soft, broad at its lips; its nose; its chin, on its jaw.
    put('head', [0.23, 0.08], [0.224, 0.114], 32, 25, undefined, { flat: 1.3, flatb: 1.25, melt: 0.05, run: 3 }); two('head', [0.217, 0.108], [0.216, 0.127], 17, 13.5, [14, 9], { melt: 0.025 }); put('head', [0.2375, 0.128], [0.235, 0.138], 9.5, 8, undefined, { flat: 1.3, flatb: 1.35, melt: 0.014, run: 4 });
    // (Deep enough under its lip that the hollow of its mouth leaves flesh there: thinner, the lip was torn and a hole went through at its corner.)
    put('jaw', [0.190, 0.066], [0.1865, 0.1115], 27, 20.5, undefined, { flat: 1.55, flatb: 1.75, melt: 0.04, run: 5 });
    MUZZLE.push(...m.parts.filter((p) => p.bone === m.frame.of.head && Math.max(p.a[2], p.b[2]) > 0.1 * SCALE));
    for (const s of SIDES) for (const [a, b, r] of PENDLE_NOSE.cuts([0.12, 0.2])) m.add('head', [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r / K, r / K, { cut: true, melt: 0.006 });
    m.parts.push(...PENDLE_MOUTH.cuts);
    for (const s of SIDES) {
        const g = s > 0 ? '+' : '-', P = (n, a, b, ra, rb, o, u, also) => put(`${n}${g}`, a, b, ra, rb, [o * s, u * s], also), run = s > 0 ? 7 : 8, A = ARM, L = LEG;
        const rows = drawn([[0.318, 46, -0.016, 34], [0.352, 58, -0.02, 27], [0.4, 62, -0.024, 20.5], [0.47, 66, -0.03, 18.5], [0.56, 70, -0.033, 16.5], [0.66, 73, -0.033, 12.5], [0.72, 74, -0.032, 13.5], [0.775, 75, -0.029, 15.5], [0.86, 77, -0.024, 13.5], [0.96, 79, -0.019, 10], [1.05, 80, -0.016, 8.6], [1.085, 80, -0.016, 9.4]], 34);
        for (let i = 0; i + 1 < rows.length; i++) { const [a, b] = [rows[i], rows[i + 1]], y = (a[0] + b[0]) / 2; P(y < A.y[1] ? 'arm' : 'fore', [a[0], a[2]], [b[0], b[2]], a[3], b[3], a[1], b[1], { flat: 0.92, flatb: 0.92, melt: i < 5 ? 0.05 : 0.02, run }); }
        // Its hand: a long narrow palm, three long hooked fingers, their knuckles.
        P('hand', [A.y[2], -0.016], [A.y[2] + PALM, -0.012], 9.5, 10.5, 80, 80, { flat: 1.15, flatb: 1.6, melt: 0.02, run }); P('hand', [A.y[2] + 0.012, -0.006], [A.y[2] + 0.04, -0.003], 6.5, 6.5, 80, 80, { flat: 1.5, flatb: 1.6, melt: 0.02, run });
        for (const [i, [f, o]] of FINGERS.entries()) {
            const y = A.y[2] + PALM, x = (A.out[2] - o) * 1000, e = (A.out[2] - 1.15 * o) * 1000, r = i === 1 ? 6.6 : 6.1;
            P(f, [y, -0.012], [y + 0.036, -0.005], r * 1.08, r, x, e, { melt: 0.008, run: run + 10 * (i + 1) }); P(`${f}1`, [y + 0.036, -0.005], [y + 0.06, 0.006], r * 1.04, r * 0.82, e, e, { melt: 0.006, run: run + 10 * (i + 1) }); P(`${f}1`, [y + 0.06, 0.006], [y + 0.07, 0.016], r * 0.82, r * 0.62, e, e, { melt: 0.006, run: run + 10 * (i + 1) });
        }
        // Its legs, mostly inside its fur, and its feet, hanging, three toes to each and one behind.
        P('thigh', [L.y[0], 0.0], [L.y[1], 0.03], 30, 19, 52, 70, { melt: 0.05, run: run + 50 }); P('shin', [L.y[1], 0.03], [L.y[2], 0.022], 17, 10.5, 70, 66, { melt: 0.03, run: run + 50 }); P('foot', [L.y[2], 0.022], [L.y[2] - 0.026, 0.034], 10.5, 10, 66, 66, { flat: 1.1, flatb: 1.5, melt: 0.02, run: run + 50 });
        for (const [i, [, o]] of TOES.entries()) { const x = 66 - o * 1000, y = L.y[2] - 0.026; P('foot', [y, 0.036], [y - 0.022, 0.05], 6.4, 5.6, x, x - 0.3 * o * 1000, { melt: 0.008, run: run + 60 + i }); P('foot', [y - 0.022, 0.05], [y - 0.038, 0.05], 5.4, 4.2, x - 0.3 * o * 1000, x - 0.4 * o * 1000, { melt: 0.006, run: run + 60 + i }); }
    }
    for (let i = 0; i < 2 * TAIL; i++) { const u = i / (2 * TAIL), v = (i + 1) / (2 * TAIL), r = (t) => 13 * (1 - t) ** 2.2 + 5.2 - 1.4 * t; put(`tail${Math.floor(i / 2)}`, tailAt(u), tailAt(v), r(u), r(v), undefined, { melt: i ? 0.014 : 0.05, run: 70 }); }
    return m.parts;
})();
export const pendleParts = () => FLESH;
const HORN = () => [0.05, 0.035, 0.04];
export const pendleOpts = {
    melt: 0.02, share: 0.1,
    more: (t) => {
        const { of, at: AT } = PENDLE, E = PENDLE_EYE, ear = pinna(t, PENDLE), p = (y, z, out) => m.at(S(y, z), out);
        for (const s of SIDES) t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]);
        for (const s of SIDES) lids(t, s, { at: E.at, r: E.r, way: [0.3, 0, 1], bone: of.head, rim: [0.03, 0.02, 0.02], skin: [0.06, 0.045, 0.045], tilt: 0.12, open: [0.82, 0.78], long: 1.25, reach: 1.45, thick: 0.05 });
        PENDLE_NOSE.lay(t, MUZZLE, { melt: 0.02, share: 0.1 });
        // Its ears: long soft leaves that stand out and droop, furred as its head is.
        for (const s of SIDES) ear({ side: s, way: [0.86 * s, 0.42, -0.3], wide: [0.36 * s, -0.8, 0.45], long: 0.098 * SCALE, half: 0.031 * SCALE, cup: 0.024 * SCALE, point: 0.5, curl: 0.1, inner: (u) => [0.3, 0.15, 0.15].map((v) => v * (0.6 + 0.5 * u * u)), outer: 'coat' });
        // The plume at its tail's end: fine long hairs all round it, longest past their middle.
        const last = of[`tail${TAIL - 1}`], before = of[`tail${TAIL - 2}`];
        t.locks({ count: 420, seed: 5, root: (u, q) => { const v = 0.84 + 0.16 * u, [y, z] = tailAt(v), a = 2 * Math.PI * q; return p(y, z + 0.004 * Math.cos(a), 4 * Math.sin(a)); }, across: (u, q) => [Math.cos(2 * Math.PI * q), 0, -Math.sin(2 * Math.PI * q)], way: (u, r, q) => { const a = 2 * Math.PI * q, w = 0.16 + 0.34 * r * (1 - 0.5 * u); return [w * Math.sin(a), -1, w * Math.cos(a)]; }, long: (u, r) => (0.055 + 0.075 * r) * (1 - 0.15 * u) * SCALE, half: 0.0021 * SCALE, color: (u, v) => [0.52 + 0.2 * v, 0.4 + 0.2 * v, 0.24 + 0.2 * v], bone: (u) => (0.84 + 0.16 * u < 0.9 ? before : last) });
        // The claws of its fingers and its toes.
        for (const s of SIDES) {
            const g = s > 0 ? '+' : '-', y = ARM.y[2] + PALM, f = LEG.y[2] - 0.064;
            for (const [n, o] of FINGERS) { const e = (ARM.out[2] - 1.15 * o) * 1000 * s; horn(t, [p(y + 0.068, 0.013, e), p(y + 0.073, 0.023, e), p(y + 0.067, 0.033, e)], 4 * K, { bone: of[`${n}1${g}`], color: HORN, U: 8, V: 8 }); }
            for (const [, o] of TOES) { const e = (66 - 1.4 * o * 1000) * s; horn(t, [p(f + 0.002, 0.05, e), p(f - 0.01, 0.049, e), p(f - 0.018, 0.04, e)], 3.1 * K, { bone: of[`foot${g}`], color: HORN, U: 8, V: 8 }); }
        }
        PENDLE_MOUTH.tongue(t, horn, { of, from: 90 * -1, to: -140, r: 10, color: () => [0.4, 0.12, 0.14] });
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...PENDLE_MOUTH.hang({ frame: PENDLE, ...skinned(PENDLE, pendleParts(), { ...pendleOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: PENDLE_MOUTH, mid: 0, tips: {}, look: [0.9, 0] });
