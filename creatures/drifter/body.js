// The drifter: from words alone (wonders.js: sky_a), an enormous gentle thing with no legs that swims in the air. Its pictures from the side and above are this body.
// Its two pairs of fins are its frame's legs, held out to its sides (its fores the long ones): what carries, shades and shows a leg does so for them.
// Places are pixels of its side picture (draw/sky_grey_side.png). Built a thirtieth of its size.
import { drawn, horn, measured } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { skinned, GREY } from "../../bodies/body.js";
const TRUNK = drawn([[94, 374, 17], [110, 372, 33], [134, 370, 43], [200, 366, 54], [280, 365, 61], [360, 367, 71], [450, 371, 76], [560, 375, 75], [680, 378, 66], [800, 382, 55], [900, 386, 45], [1000, 392, 34], [1080, 398, 24], [1130, 403, 18], [1180, 405, 11]], 56);
const m = measured({
    K: 0.0026, x0: 560, ground: 720, trunk: TRUNK, wide: [[94, 22], [110, 40], [134, 55], [187, 76], [279, 94], [370, 106], [462, 112], [645, 106], [828, 84], [1011, 56], [1084, 46], [1130, 40], [1180, 22]],
    spine: { pelvis: [640, 377], loin: [540, 374], chest: [440, 370], neck0: [345, 367], neck1: [285, 365], neck2: [232, 366], head: [190, 367], tail: [735, 380], tail1: [825, 383], tail2: [905, 386], tail3: [985, 391], tail4: [1055, 396], tail5: [1120, 402] },
    legs: {
        fore: { joints: [[392, 388], [404, 392], [428, 398], [474, 404], [548, 412]], out: [84, 205, 340, 470, 600], rows: [] },
        hind: { joints: [[858, 396], [872, 399], [896, 402], [928, 405], [968, 409]], out: [62, 112, 166, 218, 268], rows: [] },
    },
    more: [['jaw', [232, 392], 0, 'head'], ...[['ear', [138, 407], 30], ['barb', [161, 406], 43], ['wisp', [120, 406], 17]].flatMap(([n, p, out]) => [[`${n}+`, p, out, 'jaw'], [`${n}-`, p, -out, 'jaw']]), ['gum', [150, 380], 0, 'head'], ['fluke+', [1150, 404], 34, 'tail5'], ['fluke-', [1150, 404], -34, 'tail5']],
});
export const DRIFTER_MOUTH = mouth({ at: m.at, K: m.K, line: [[78, 387], [100, 388.5], [130, 390], [165, 391.5], [196, 389], [214, 383]], hinge: [232, 390], wide: 92, gap: 2.6, meets: true, deep: [222, 44], lips: [[85, 5], [98, 16], [112, 28], [126, 42], [140, 52], [166, 65], [194, 72]] });
/** How far out what hangs in its mouth may be. */
const LIPS =[[78, 4], [94, 21], [110, 38], [134, 51], [187, 66], [214, 69]],lips = (x) => { let i = 0; while (i + 2 < LIPS.length && LIPS[i + 1][0] < x) i++; const [a, b] = [LIPS[i], LIPS[i + 1]], u = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u; };
const { at, pair, K } = m;
export const DRIFTER = m.frame;
/** A fin: down its middle, [x, y, out, half its breadth, half its thickness]. */
const FORE = drawn([[400, 386, 66, 52, 22], [404, 390, 130, 54, 19], [412, 393, 205, 52, 15.5], [428, 398, 300, 46, 12.5], [452, 402, 395, 38, 10], [484, 406, 485, 28, 8], [522, 410, 560, 17, 6], [556, 413, 606, 7, 3.6]], 22);
const HIND = drawn([[862, 394, 48, 30, 13], [872, 398, 100, 32, 10.5], [890, 401, 155, 27, 8.5], [916, 404, 205, 19, 6.5], [946, 407, 245, 11, 4.8], [972, 409, 270, 5, 3]], 12);
const FLUKE = drawn([[1122, 403, 12, 26, 15], [1146, 404, 48, 40, 11.5], [1178, 405, 100, 42, 9], [1216, 405, 156, 34, 7], [1254, 404, 206, 22, 5.2], [1290, 402, 246, 9, 3.2]], 12);
/** Its small eyes: [where, how far out, how big]. */
const BEADS = [[[124, 364], 60, 6], [[200, 356], 88, 6.5]];
const FLESH = (() => {
    const fin = (row, bone, run, melt) => { for (let i = 0; i + 1 < row.length; i++) { const [a, b] = [row[i], row[i + 1]]; for (const s of [1, -1]) { m.add(bone((a[2] + b[2]) / 2, s), at(a, a[2] * s), at(b, b[2] * s), a[4], b[4], { flat: a[3] / a[4], flatb: b[3] / b[4], melt: i < 3 ? melt : 0.008, run: run + (s > 0 ? 0 : 1) }); } } };
    const along = (out) => (o, s) => { const n = DRIFTER.legs.findIndex((l) => l.side === s && l.fore === out.fore); let k = 0; while (k < 3 && o > out.at[k + 1]) k++; return `leg${n}.${k}`; };
    fin(FORE, along({ fore: true, at: [84, 205, 340, 470] }), 20, 0.05); fin(HIND, along({ fore: false, at: [62, 112, 166, 218] }), 22, 0.03); fin(FLUKE, (o, s) => (o < 40 ? 'tail5' : s > 0 ? 'fluke+' : 'fluke-'), 24, 0.03);
    // The muscle that works each great fin, and its brow.
    pair('chest', [380, 372], [450, 378], 42, 34, [64, 66], { melt: 0.06 }); pair('head', [150, 352], [196, 350], 15, 17, [48, 60], { melt: 0.035 });
    // Its feelers grow each out of a bulb that hides where it turns.
    for (const [p, out, r] of [[[138, 405], 30, 8], [[161, 404], 43, 7], [[120, 404], 17, 6.2]]) pair('jaw', p, [p[0] + 1.5, p[1] + 5], r, 0.72 * r, [out, out + 1], { melt: 0.016 });
    // (Each small eye looks out of a swelling of its own.)
    for (const [[x, y], out, r] of BEADS) pair('head', [x + 0.4 * r, y - 0.35 * r], [x - 0.5 * r, y - 0.2 * r], 1.55 * r, 1.45 * r, [out - 1.2 * r, out - 1.2 * r], { melt: 0.02 });
    m.parts.push(...DRIFTER_MOUTH.cuts);
    return m.parts;
})();
export const drifterParts = () => FLESH;
/** Its eyes, three to a side: the middle one, that sees and shows what it feels, and a small one before and behind it. */
export const DRIFTER_EYE = { at: at([160, 366], 62), r: 12.5 * K };
/** The feelers of its chin: [its root .. its tip] (x, y, how far out), and how thick. */
const FEELERS = [[[[136, 402, 28], [138, 410, 31], [146, 446, 42], [176, 486, 52], [232, 516, 58], [300, 530, 58]], 4.4], [[[159, 402, 41], [161, 410, 45], [172, 440, 58], [204, 466, 70], [250, 482, 78]], 3.6], [[[119, 401, 16], [120, 409, 18], [122, 434, 24], [140, 462, 30], [176, 486, 32]], 3.2]];
/** A small eye. (Not quite black: what is black is the eye that blinks.) */
const bead = ({ sheet, vertex }, [x, y, z], r, bone) => sheet(Array.from({ length: 15 }, (_, j) => Array.from({ length: 25 }, (_, i) => { const a = j / 14 * Math.PI, b = i / 12 * Math.PI, n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; return vertex([x + 0.8 * r * n[0], y + r * n[1], z + r * n[2]], n, [0.006, 0.01, 0.016], 0, bone); })));
export const drifterOpts = {
    melt: 0.014, share: 0.07,
    more: (t) => {
        const { of } = DRIFTER, E = DRIFTER_EYE;
        for (const s of [-1, 1]) { t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r * 0.85, E.r, E.r], [0, 0, 0]); for (const [p, out, r] of BEADS) bead(t, at(p, (out + 0.45 * r) * s), r * K, of.head); }
        DRIFTER_MOUTH.tongue(t, horn, { of, from: 206, to: 112, r: 9, color: () => [0.36, 0.1, 0.12] });
        // What it sieves the clouds with: a fringe behind its upper lips, drawn up into its gum as its mouth shuts (`gum`, swim.js).
        // (Thin plates, broad across its mouth and close behind one another, frayed at their ends: a curtain.)
        for (let i = 0; i < 300; i++) { const r1 = Math.sin(i * 12.9) * 43758.5, own = r1 - Math.floor(r1), x = 88 + 116 * (i / 299), out = lips(x) - 7.5 - 1.5 * own, long = 30 * Math.min(1, (216 - x) / 70) ** 0.8 * Math.min(1, 0.6 + (x - 86) / 50) * (0.9 + 0.02 * Math.sin(i * 0.21) + 0.08 * own), lean = 3 + 1.5 * own; for (const s of [1, -1]) horn(t, [[0, -8], [0.2 * lean, 0.4 * long], [lean, long]].map(([back, down]) => { const p = at([x + back, 0], s * (out - 0.12 * Math.max(0, down) + (own - 0.5) * 0.08 * Math.max(0, down))); p[1] = DRIFTER_MOUTH.lip(p[2]) - down * K; return p; }), 0.34 * K, { bone: of.gum, flat: 9, color: (u) => [0.014 + 0.05 * u * u + 0.02 * own, 0.018 + 0.045 * u * u + 0.02 * own, 0.028 + 0.035 * u * u + 0.02 * own], sharp: 0.3, U: 6, V: 6 }); }
        for (const s of [1, -1]) for (const [k, [line, r]] of FEELERS.entries()) horn(t, line.map(([x, y, out]) => at([x, y], out * s)), r * K, { bone: of[['ear', 'barb', 'wisp'][k] + (s > 0 ? '+' : '-')], color: (u) => [0.35 * (1 - u) ** 6 + 0.014 + 0.3 * u ** 3, 0.38 * (1 - u) ** 6 + 0.034 + 0.36 * u ** 3, 0.4 * (1 - u) ** 6 + 0.075 + 0.4 * u ** 3], sharp: 0.9, U: 40, V: 14 });
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...DRIFTER_MOUTH.hang({ frame: DRIFTER, ...skinned(DRIFTER, drifterParts(), { ...drifterOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: DRIFTER_MOUTH, mid: -0.37, tips: {}, look: [0.9, -0.37] });
