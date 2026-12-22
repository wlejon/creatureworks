// The breaker: from words alone (wonders.js: might_ram), something built to go through walls. Its pictures from the side, the front and above are this body.
// A shield of bone for a face, its tusks under it, its head sunk in shoulders far higher than its hips; arms like pillars it stands on the palms of; knobs of bone down its back; a thin tail with a club.
// Places are pixels of its side picture (draw/might_true_side.png) as drawn 1000 high.
// (Its face is its second pictures', breakers.js: draw/might_head_front_3.png, 0.31 of that picture's pixels to one of the body's, its crown at 232.)
import { mouth } from "../../bodies/jaw.js";
import { lids } from "../../bodies/lids.js";
import { drawn, horn, measured } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
const HINGE = [176, 400];
const TRUNK = drawn([[196, 318, 92], [225, 330, 118], [270, 350, 140], [340, 385, 148], [405, 435, 126], [465, 485, 98], [515, 528, 64], [550, 562, 34], [580, 600, 19], [602, 640, 14], [625, 685, 13], [640, 706, 19], [652, 726, 22], [657, 748, 14], [668, 776, 3]], 44);
const m = measured({
    K: 0.0029, x0: 400, ground: 800, trunk: TRUNK, wide: [[75, 40], [130, 70], [196, 92], [270, 104], [340, 102], [410, 94], [470, 82], [520, 60], [552, 33], [580, 20], [602, 14], [625, 13], [640, 19], [652, 24], [657, 15], [668, 3]],
    spine: { pelvis: [472, 490], loin: [410, 438], chest: [335, 382], neck0: [262, 345], neck1: [226, 328], head: [196, 318], tail: [540, 552], tail1: [580, 600], tail2: [604, 644], tail3: [632, 696] },
    legs: {
        fore: { joints: [[292, 335], [318, 455], [264, 690], [260, 765], [216, 800]], out: [104, 126, 130, 130, 132], flat: [0.95, 0.95, 0.95, 1.1], rows: drawn([[292, 335, 60], [308, 395, 66], [310, 450, 62], [288, 505, 49], [262, 560, 55], [262, 600, 55], [272, 645, 47], [268, 685, 40], [266, 720, 41], [262, 765, 36]], 16) },
        hind: { joints: [[474, 470], [474, 618], [570, 668], [560, 768], [505, 800]], out: [58, 92, 96, 98, 100], flat: [0.85, 0.9, 0.95, 1.1], rows: drawn([[474, 470, 66], [480, 540, 66], [476, 605, 57], [525, 640, 51], [564, 668, 41], [566, 710, 35], [562, 745, 33], [552, 772, 27]], 14) },
    },
    more: [['jaw', HINGE, 0, 'head']],
});
const { at, piece, pair, K } = m;
export const BREAKER = m.frame;
const FEET = { fore: { at: [252, 778], out: 131, toes: [-1.5, -0.5, 0.5, 1.5], fan: 0.34, r: 14, long: 38 }, hind: { at: [540, 780], out: 99, toes: [-1, 0, 1], fan: 0.4, r: 16, long: 44 } };
const toe = (leg, d, u, h) => { const f = FEET[leg.fore ? 'fore' : 'hind'], a = f.fan * d, r = 1 - 0.07 * Math.abs(d); return at([f.at[0] - u * r * Math.cos(a), h], leg.side * (f.out + 13 * d + u * r * Math.sin(a))); };
/** Its shield: down its forehead from its crown to between its eyes, [x, y, how thick, half as wide]. */
const SHIELD = drawn([[258, 232, 24, 44], [214, 236, 30, 64], [172, 262, 34, 75], [138, 298, 34, 77], [116, 324, 30, 62], [106, 346, 22, 40], [100, 362, 16, 27]], 16);
/** Its rim, from its crown's middle down over its temple, [x, y, how thick, how far out]. */
export const RIM = drawn([[272, 212, 12, 8], [254, 211, 13, 40], [228, 220, 14, 64], [204, 238, 16, 82], [184, 264, 17, 93], [168, 292, 16, 92], [152, 316, 14, 80]], 22);
const M = mouth({ at, K, line: [[50, 419], [62, 420], [84, 421.5], [110, 426]], hinge: HINGE, wide: 53, gap: 2.8, meets: true, deep: [164, 38] });
export const BREAKER_MOUTH = M, BREAKER_EYE = { at: at([119, 343], 59.5), r: 12 * K };
/** The knobs down its back: which piece of its trunk each stands on, how far round from its top (radians), and how long. (None lower at its sides behind: they would be in its thighs.) */
const KNOBS = [[5, 0, 44], [9, 0, 46], [12.5, 0, 34], [15.5, 0, 30], [18.5, 0, 27], [21, 0, 24], [23.5, 0, 21], [25.8, 0, 17], [7, 0.62, 36], [10.5, 0.68, 40], [14, 0.66, 33], [17.2, 0.64, 27], [20, 0.66, 22], [22.6, 0.7, 17], [9.2, 1.2, 34], [12.4, 1.22, 32]];
/** Each of them: its bone, how thick it is (pixels), how long, and go(out from its hide, back along it) -> a place. */
const knobs = () => KNOBS.flatMap(([i, round, long]) => (round ? [1, -1] : [1]).map((s) => {
    const j = Math.floor(i), f = i - j, [a, b] = [TRUNK[j], TRUNK[j + 1]], c = a.map((v, k) => v + (b[k] - v) * f), l = Math.hypot(b[0] - a[0], b[1] - a[1]), back = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], up = [back[1], -back[0]], sn = Math.sin(round) * s, cs = Math.cos(round), wide = Math.min(104, 0.75 * c[2] + 12) + (j < 14 ? 12 : 0);
    return { bone: m.boneAt(j), r: 12 + 0.3 * long, long, go: (u, v) => at([c[0] + up[0] * cs * (c[2] + u) + back[0] * v, c[1] + up[1] * cs * (c[2] + u) + back[1] * v], sn * (wide + u)) };
}));
const FLESH = (() => {
    const run = (bone, rows, n, also) => { const L = drawn(rows, n); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; piece(bone, a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], ...also }); } };
    for (let i = 0; i + 1 < SHIELD.length; i++) { const [a, b] = [SHIELD[i], SHIELD[i + 1]]; piece('head', a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], melt: 0.01, run: 10 }); }
    // Its shield's rim: thick, standing out from the hide behind it, broken by what it has gone through; and the ridge down its middle.
    { const R = RIM, broken = [1, 1.08, 0.94, 1.1, 0.72, 1.02, 1.1, 1, 0.66, 0.9, 1.12, 1.05, 0.98, 0.7, 1.08, 1.12, 0.92, 1.04, 0.74, 1, 1.06, 1, 0.95];
        for (const s of [1, -1]) for (let i = 0; i + 1 < R.length; i++) { const [a, b] = [R[i], R[i + 1]], j = s > 0 ? i : (i + 9) % 21; piece('head', a, b, a[2] * broken[j], b[2] * broken[j + 1], [a[3] * s, b[3] * s], { melt: 0.006, run: 40 + s }); }
        const D = SHIELD.map(([x, y, r], i) => { const a = SHIELD[Math.max(0, i - 1)], b = SHIELD[Math.min(SHIELD.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - (b[1] - a[1]) / l * (r - 4), y + (b[0] - a[0]) / l * (r - 4), 9 * Math.sin(Math.PI * Math.min(1, (i + 2) / (SHIELD.length + 1))) + 1]; });
        for (let i = 0; i + 1 < D.length; i++) piece('head', D[i], D[i + 1], D[i][2], D[i + 1][2], undefined, { flat: 1.3, melt: 0.014, run: 44 }); }
    // Its brow: thick, down from over its temples to beside the root of its nose; its eyes lie in under it.
    for (const s of [1, -1]) { const B = [[160, 312, 12, 74], [136, 312, 15, 72], [114, 320, 16, 62], [100, 334, 15, 47], [97, 349, 11, 36]]; for (let i = 0; i + 1 < B.length; i++) piece('head', B[i], B[i + 1], B[i][2], B[i + 1][2], [B[i][3] * s, B[i + 1][3] * s], { melt: 0.022, run: 20 + s }); }
    pair('head', [132, 350], [122, 356], 21, 15, [55, 57], { melt: 0.014 }); pair('head', [126, 376], [106, 384], 18, 14, [42, 40], { melt: 0.016 });    // what its eye lies in; between its cheek and its muzzle
    piece('head', [205, 330], [150, 385], 72, 50, undefined, { flat: 0.95, melt: 0.02 });                     // its skull
    run('head', [[116, 350, 26, 31], [96, 366, 25, 34], [83, 384, 26, 42], [83, 400, 22, 52], [90, 408, 16, 54]], 10, { melt: 0.012, run: 12 });   // its muzzle, to its upper lip
    pair('head', [162, 345], [140, 372], 26, 24, [52, 46], { melt: 0.02 }); pair('head', [128, 364], [108, 388], 13, 11, [54, 47], { melt: 0.01 });   // its cheek; the lump of bone under its eye
    pair('head', [160, 396], [124, 408], 24, 17, [40, 42], { melt: 0.016 });                                  // what its tusks are rooted in
    pair('head', [142, 402], [116, 414], 25, 19, [46, 66], { melt: 0.014 }); pair('head', [118, 413], [109, 416], 20.5, 19, [65, 70], { melt: 0.005 });   // the sleeve of hide each comes out of
    for (const [x, y, r] of [[92, 352, 3.2], [85, 361, 3.4], [78, 370, 3]]) pair('head', [x, y], [x + 8, y + 2], r, r, [0, 24], { melt: 0.006 });      // the wrinkles over its nose
    pair('head', [72, 376], [64, 390], 13, 10, [20, 22], { melt: 0.008 });                                    // its nostrils' wings, and the holes of them
    for (const s of [1, -1]) { m.add('head', at([52, 385], 20 * s), at([70, 382], 20 * s), 7.5, 6, { cut: true, flat: 1.15, melt: 0.005 }); m.add('head', at([58, 390], 27 * s), at([66, 388], 24 * s), 4.5, 4, { cut: true, melt: 0.004 }); }
    run('jaw', [[168, 428, 27, 48], [136, 438, 24, 52], [106, 441, 20, 50], [84, 438, 15, 42]], 8, { melt: 0.012, run: 14 }); piece('jaw', [80, 432], [104, 430], 8, 8, undefined, { flat: 5, melt: 0.01 });   // its jaw, and its lower lip
    piece('head', [176, 425], [215, 440], 34, 44, undefined, { flat: 1.3, melt: 0.03 });                       // its throat
    pair('chest', [262, 285], [336, 296], 66, 60, [50, 58], { melt: 0.07 }); pair('chest', [262, 310], [296, 372], 62, 62, [84, 106], { flat: 0.9, melt: 0.025, mid: 66 * K });   // its shoulders, heaped up
    piece('chest', [236, 432], [300, 460], 62, 66, undefined, { flat: 1.25, melt: 0.05 }); piece('loin', [350, 462], [425, 462], 70, 56, undefined, { flat: 1.2, melt: 0.04 });   // its breast and its belly
    pair('pelvis', [440, 440], [474, 500], 66, 70, [44, 62], { flat: 0.85, melt: 0.035, mid: 71 * K });
    for (const [n, leg] of BREAKER.legs.entries()) { const f = FEET[leg.fore ? 'fore' : 'hind'], y = f.at[1]; for (const d of f.toes) { m.add(`leg${n}.3`, toe(leg, d, -8, y - 4), toe(leg, d, 0.55 * f.long, y + 3), f.r + 2, f.r, { melt: 0.01 }); m.add(`leg${n}.3`, toe(leg, d, 0.55 * f.long, y + 3), toe(leg, d, f.long, 791), f.r, f.r * 0.62, { melt: 0.005 }); } }
    // The folds of hide heaped round the top of each arm, and the muscle of its forearm.
    for (const [n, leg] of BREAKER.legs.entries()) { const s = leg.side; if (leg.fore) {
        piece(`leg${n}.0`, [276, 396], [336, 392], 24, 24, [142 * s, 142 * s], { melt: 0.02 }); piece(`leg${n}.0`, [338, 372], [330, 470], 34, 26, [132 * s, 138 * s], { melt: 0.03, mid: 38 * K }); piece(`leg${n}.0`, [276, 400], [278, 476], 30, 24, [128 * s, 136 * s], { melt: 0.03, mid: 33 * K });
        piece(`leg${n}.1`, [236, 560], [252, 636], 27, 19, [132 * s, 134 * s], { melt: 0.014, mid: 30 * K }); piece(`leg${n}.1`, [296, 590], [298, 655], 21, 17, [126 * s, 128 * s], { melt: 0.014, mid: 24 * K });
    } else { piece(`leg${n}.0`, [446, 520], [462, 590], 40, 32, [84 * s, 94 * s], { melt: 0.03, mid: 44 * K }); piece(`leg${n}.1`, [548, 632], [582, 678], 30, 21, [92 * s, 96 * s], { melt: 0.014, mid: 31 * K }); } }
    // (Each knob stands in a swelling of its hide.)
    for (const { bone, r, go } of knobs()) m.add(bone, go(-0.9 * r, -2), go(-0.62 * r, 0), 1.2 * r, 1.05 * r, { melt: 0.012 });
    return m.parts;
})();
export const breakerParts = () => [...FLESH, ...M.cuts];
const BONE = (u) => [0.2 + 0.22 * u, 0.17 + 0.18 * u, 0.12 + 0.12 * u], CLAW = (u) => [0.27 - 0.03 * u, 0.215 - 0.03 * u, 0.15 - 0.025 * u];
export const breakerOpts = {
    melt: 0.014, share: 0.05,
    more: (t) => {
        const { of, legs } = BREAKER;
        for (const s of [-1, 1]) {
            t.ball([BREAKER_EYE.at[0] * s, BREAKER_EYE.at[1], BREAKER_EYE.at[2]], [BREAKER_EYE.r, BREAKER_EYE.r, BREAKER_EYE.r], [0, 0, 0]);
            lids(t, s, { ...BREAKER_EYE, way: [0.55, 0, 0.84], bone: of.head, rim: [0.02, 0.016, 0.014], skin: [0.07, 0.056, 0.045], tilt: 0.1, open: [0.34, 0.5], long: 1.25, thick: 0.1 });
        }
        // A tusk from each cheek: out, forward, and up before its eyes in a crescent.
        for (const s of [1, -1]) horn(t, [[140, 402, 44], [104, 418, 72], [66, 412, 92], [42, 376, 101], [50, 334, 97]].map(([x, y, out]) => at([x, y], out * s)), 15.5 * K, { bone: of.head, color: BONE, flat: 0.86, sharp: 0.6 });
        M.tongue(t, horn, { of, from: 150, to: 76, r: 13, color: () => [0.2, 0.065, 0.065] });
        // (Blunt pegs: it eats bark, and whole bushes.)
        const peg = [[78, 7, 6], [80, 19, 6], [86, 30, 7], [96, 37, 7], [107, 40, 6]]; M.teeth(t, horn, { of, r: 4.4, root: 7, sharp: 0.3, color: (u) => [0.3 + 0.1 * u, 0.25 + 0.08 * u, 0.15 + 0.05 * u], row: peg, below: peg.map(([x, out, long]) => [x + 5, out * 0.9, long]) });
        for (const { bone, r, long, go } of knobs()) horn(t, [go(-16, -3), go(long * 0.4, 0), go(long, 8)], r * K, { bone: of[bone], color: BONE, sharp: 0.7, U: 14, V: 16 });
        horn(t, [at([655, 742]), at([664, 760]), at([674, 784])], 11 * K, { bone: of.tail3, color: BONE });
        for (const leg of legs) { const f = FEET[leg.fore ? 'fore' : 'hind']; for (const d of f.toes) horn(t, [toe(leg, d, f.long - 4, 789), toe(leg, d, f.long + 10, 788), toe(leg, d, f.long + 25, 799)], f.r * 0.66 * K, { bone: leg.bone + 3, color: CLAW, flat: 1.15 }); }
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...BREAKER_MOUTH.hang({ frame: BREAKER, ...skinned(BREAKER, breakerParts(), { ...breakerOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: BREAKER_MOUTH, mid: 0.05, tips: {}, look: [0.9, 0.05] });
