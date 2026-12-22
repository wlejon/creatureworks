// The drifter: from words alone (wonders.js: sky_a), an enormous gentle thing with no legs that swims in the air. Its pictures from the side and above are this body.
// Its two pairs of fins are its frame's legs, held out to its sides (its fores the long ones): what carries, shades and shows a leg does so for them.
// Places are pixels of its side picture (draw/sky_grey_side.png). Built a thirtieth of its size.
import { drawn, horn, measured, table } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { rim } from "./mouth.js";
import { skinned, GREY } from "../../bodies/body.js";
const TRUNK = drawn([[94, 374, 17], [110, 372, 33], [134, 370, 43], [200, 366, 54], [280, 365, 61], [360, 367, 71], [450, 371, 76], [560, 375, 75], [680, 378, 66], [800, 382, 55], [900, 386, 45], [1000, 392, 34], [1080, 398, 24], [1130, 403, 18], [1180, 405, 11]], 56);
const m = measured({
    K: 0.0026, x0: 560, ground: 720, trunk: TRUNK, wide: [[94, 22], [110, 40], [134, 55], [187, 76], [279, 94], [370, 106], [462, 112], [645, 106], [828, 84], [1011, 56], [1084, 46], [1130, 40], [1180, 22]],
    spine: { pelvis: [640, 377], loin: [540, 374], chest: [440, 370], neck0: [345, 367], neck1: [285, 365], neck2: [232, 366], head: [190, 367], tail: [735, 380], tail1: [825, 383], tail2: [905, 386], tail3: [985, 391], tail4: [1055, 396], tail5: [1120, 402] },
    legs: {
        fore: { joints: [[392, 388], [404, 392], [428, 398], [474, 404], [548, 412]], out: [84, 205, 340, 470, 600], rows: [] },
        hind: { joints: [[858, 396], [872, 399], [896, 402], [928, 405], [968, 409]], out: [62, 112, 166, 218, 268], rows: [] },
    },
    more: [['jaw', [232, 392], 0, 'head'], ...[['ear', [138, 425], 30], ['barb', [161, 427], 43], ['wisp', [120, 420], 17]].flatMap(([n, p, out]) => [[`${n}+`, p, out, 'jaw'], [`${n}-`, p, -out, 'jaw']]), ['gumb', [150, 380], 0, 'head'], ['snout', [120, 380], 0, 'head'], ['gumj', [232, 392], 0, 'jaw'],['fluke+', [1150, 404], 34, 'tail5'], ['fluke-', [1150, 404], -34, 'tail5']],
});
// (Its flesh is left as the cut leaves it, not drawn together: its lips are laid over that, mouth.js.)
export const DRIFTER_MOUTH = mouth({ at: m.at, K: m.K, line: [[70, 387], [100, 388.5], [130, 390], [165, 391.5], [196, 389], [214, 383]], hinge: [232, 390], wide: 92, gap: 2.6, shut: 0, deep: [222, 44] });
const { at, pair, K } = m;
/** Its lower jaw, a deep bowl as broad as its face over it: [along, how high its lips are there, half its breadth, how far down its chin is, half the breadth of the bowl in it, how far down that is]; and how far up its mouth's roof is. */
const BOWL = [[98, 388.5, 39, 18, 27, 9], [106, 389, 48, 25, 35, 13], [122, 390, 58, 32, 42, 18], [146, 391, 65, 37, 47, 22], [172, 391.5, 74, 39, 54, 23], [196, 389, 82, 42, 58, 18], [212, 384, 86, 46, 54, 8], [226, 386, 82, 33, 0, 0]], ROOF = 4.5;
/** How far below its lips its mouth's floor is, there (pixels). */
export const mouthFloor = (x) => table(BOWL.map((r) => [r[0], r[5]]), x);
export const DRIFTER = m.frame;
/** A fin: down its middle, [x, y, out, half its breadth, half its thickness]. */
const FORE = drawn([[400, 386, 66, 52, 22], [404, 390, 130, 54, 19], [412, 393, 205, 52, 15.5], [428, 398, 300, 46, 12.5], [452, 402, 395, 38, 10], [484, 406, 485, 28, 8], [522, 410, 560, 17, 6], [556, 413, 606, 7, 3.6]], 22);
const HIND = drawn([[862, 394, 48, 30, 13], [872, 398, 100, 32, 10.5], [890, 401, 155, 27, 8.5], [916, 404, 205, 19, 6.5], [946, 407, 245, 11, 4.8], [972, 409, 270, 5, 3]], 12);
const FLUKE = drawn([[1122, 403, 12, 26, 15], [1146, 404, 48, 40, 11.5], [1178, 405, 100, 42, 9], [1216, 405, 156, 34, 7], [1254, 404, 206, 22, 5.2], [1290, 402, 246, 9, 3.2]], 12);
/** Its small eyes: [where, how far out, how big]. */
const BEADS = [[[124, 364], 60, 6], [[200, 356], 88, 6.5]];
let whole = null;
const FLESH = (() => {
    const fin = (row, bone, run, melt) => { for (let i = 0; i + 1 < row.length; i++) { const [a, b] = [row[i], row[i + 1]]; for (const s of [1, -1]) { m.add(bone((a[2] + b[2]) / 2, s), at(a, a[2] * s), at(b, b[2] * s), a[4], b[4], { flat: a[3] / a[4], flatb: b[3] / b[4], melt: i < 3 ? melt : 0.008, run: run + (s > 0 ? 0 : 1) }); } } };
    const along = (out) => (o, s) => { const n = DRIFTER.legs.findIndex((l) => l.side === s && l.fore === out.fore); let k = 0; while (k < 3 && o > out.at[k + 1]) k++; return `leg${n}.${k}`; };
    fin(FORE, along({ fore: true, at: [84, 205, 340, 470] }), 20, 0.05); fin(HIND, along({ fore: false, at: [62, 112, 166, 218] }), 22, 0.03); fin(FLUKE, (o, s) => (o < 40 ? 'tail5' : s > 0 ? 'fluke+' : 'fluke-'), 24, 0.03);
    // The muscle that works each great fin, and its brow.
    pair('chest', [380, 372], [450, 378], 42, 34, [64, 66], { melt: 0.06 }); pair('head', [150, 352], [196, 350], 15, 17, [48, 60], { melt: 0.035 });
    // Its lower jaw, and the bowl of its mouth in it, that its comb hangs down into.
    for (let i = 0; i + 1 < BOWL.length; i++) { const [a, b] = [BOWL[i], BOWL[i + 1]]; m.piece('head' /* (hang() gives its jaw what is under its lips; what goes on behind that is its neck's) */, [a[0], a[1]], [b[0], b[1]], a[3], b[3], [0, 0], { flat: a[2] / a[3], flatb: b[2] / b[3], up: 0.3, square: 0.35, melt: 0.02, run: 30 }); }
    const hollow = BOWL.filter((r) => r[4]).map(([x, y, , , wide, deep]) => { const r = (deep + ROOF) / 2; return { p: at([x, y + deep - r]), r: r * K, flat: wide / r }; });
    // (As it is now, before it is cut and before anything grows on its chin, its lips are laid on it.)
    whole = m.parts.filter((p) => Math.max(p.a[2], p.b[2]) > 0.6);
    // Its feelers grow each out of a bulb that hides where it turns.
    for (const [p, out, r] of [[[138, 423], 30, 8], [[161, 425], 43, 7], [[120, 418], 17, 6.2]]) pair('jaw', p, [p[0] + 1.5, p[1] + 5], r, 0.72 * r, [out, out + 1], { melt: 0.016 });
    // (Each small eye looks out of a swelling of its own.)
    for (const [[x, y], out, r] of BEADS) pair('head', [x + 0.4 * r, y - 0.35 * r], [x - 0.5 * r, y - 0.2 * r], 1.55 * r, 1.45 * r, [out - 1.2 * r, out - 1.2 * r], { melt: 0.02 });
    m.parts.push(...DRIFTER_MOUTH.cuts); for (let i = 0; i + 1 < hollow.length; i++) { const [a, b] = [hollow[i], hollow[i + 1]]; m.parts.push({ cut: true, bone: 0, a: a.p, b: b.p, ra: a.r, rb: b.r, flat: a.flat, flatb: b.flat, melt: 0.006 }); }
    return m.parts;
})();
/** Its lips and its comb, finer than its flesh (mouth.js). */
export const DRIFTER_RIM = rim({ at, K, lip: DRIFTER_MOUTH.lip, flesh: () => bro.creature.flesh(whole, { cell: 0.005, melt: 0.014, share: 0.07 }), middle: 172, corner: 211, floor: mouthFloor, eye: at([160, 0])[2] });
export const drifterParts = () => FLESH;
/** Its eyes, three to a side: the middle one, that sees and shows what it feels, and a small one before and behind it. */
export const DRIFTER_EYE = { at: at([160, 366], 62), r: 12.5 * K };
/** The feelers of its chin: [its root .. its tip] (x, y, how far out), and how thick. */
const FEELERS = [[[[137, 422, 29], [138, 428, 31], [146, 457, 42], [176, 492, 52], [232, 520, 58], [300, 533, 58]], 4.4], [[[160, 424, 42], [161, 430, 45], [172, 454, 58], [204, 477, 70], [250, 491, 78]], 3.6], [[[119, 417, 16], [120, 423, 18], [122, 442, 24], [140, 468, 30], [176, 491, 32]], 3.2]];
/** A small eye. (Not quite black: what is black is the eye that blinks.) */
const bead = ({ sheet, vertex }, [x, y, z], r, bone) => sheet(Array.from({ length: 15 }, (_, j) => Array.from({ length: 25 }, (_, i) => { const a = j / 14 * Math.PI, b = i / 12 * Math.PI, n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; return vertex([x + 0.8 * r * n[0], y + r * n[1], z + r * n[2]], n, [0.006, 0.01, 0.016], 0, bone); })));
export const drifterOpts = {
    melt: 0.014, share: 0.07,
    more: (t) => {
        const { of } = DRIFTER, E = DRIFTER_EYE;
        for (const s of [-1, 1]) { t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r * 0.85, E.r, E.r], [0, 0, 0]); for (const [p, out, r] of BEADS) bead(t, at(p, (out + 0.45 * r) * s), r * K, of.head); }
        // Its tongue, broad and low on the floor of its mouth.
        horn(t, [[208, 382], [190, 402], [160, 406], [128, 401], [112, 397]].map((p) => at(p)), 9 * K, { bone: of.jaw, color: () => [0.3, 0.05, 0.055], flat: 3, sharp: 0.4, U: 24, V: 20 });
        DRIFTER_RIM.lips(t, { up: of.snout, low: of.gumj });
        // What it sieves the clouds with: thin plates, broad across its mouth and close behind one another, a little frayed at their ends. They hang from its gum down into the bowl of its jaw, so there is room for them with its mouth shut.
        DRIFTER_RIM.comb(t, horn, { bone: of.gumb, color: (u, own) => [0.05 + 0.1 * u * u + 0.02 * own, 0.04 + 0.08 * u * u + 0.016 * own, 0.027 + 0.045 * u * u + 0.01 * own] });
        for (const s of [1, -1]) for (const [k, [line, r]] of FEELERS.entries()) horn(t, line.map(([x, y, out]) => at([x, y], out * s)), r * K, { bone: of[['ear', 'barb', 'wisp'][k] + (s > 0 ? '+' : '-')], color: (u) => [0.35 * (1 - u) ** 6 + 0.014 + 0.3 * u ** 3, 0.38 * (1 - u) ** 6 + 0.034 + 0.36 * u ** 3, 0.4 * (1 - u) ** 6 + 0.075 + 0.4 * u ** 3], sharp: 0.9, U: 40, V: 14 });
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...DRIFTER_RIM.held(DRIFTER_MOUTH.hang({ frame: DRIFTER, ...skinned(DRIFTER, drifterParts(), { ...drifterOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) })), mouth: DRIFTER_MOUTH, rims: /^(snout|gumj)$/, mid: -0.37, tips: {}, look: [0.9, -0.37] });
