// The breaker: from words alone (wonders.js: might_ram), something built to go through walls. Its pictures from the side, the front and above are this body.
// A shield of bone for a face, its tusks under it, its head sunk in shoulders far higher than its hips; arms like pillars it stands on the palms of; knobs of bone down its back; a thin tail with a club.
// Places are pixels of its side picture (draw/might_true_side.png) as drawn 1000 high.
import { drawn, horn, measured } from "./measured.js";
const TRUNK = drawn([[196, 318, 92], [225, 330, 118], [270, 350, 140], [340, 385, 148], [405, 435, 126], [465, 485, 98], [515, 528, 64], [550, 562, 34], [580, 600, 19], [602, 640, 14], [625, 685, 13], [640, 706, 19], [652, 726, 22], [657, 748, 14], [668, 776, 3]], 44);
const m = measured({
    K: 0.0029, x0: 400, ground: 800, trunk: TRUNK, wide: [[75, 40], [130, 70], [196, 92], [270, 104], [340, 102], [410, 94], [470, 82], [520, 60], [552, 33], [580, 20], [602, 14], [625, 13], [640, 19], [652, 24], [657, 15], [668, 3]],
    spine: { pelvis: [472, 490], loin: [410, 438], chest: [335, 382], neck0: [262, 345], neck1: [226, 328], head: [196, 318], tail: [540, 552], tail1: [580, 600], tail2: [604, 644], tail3: [632, 696] },
    legs: {
        fore: { joints: [[292, 335], [318, 455], [264, 690], [260, 765], [216, 800]], out: [104, 126, 130, 130, 132], flat: [0.95, 0.95, 0.95, 1.1], rows: drawn([[292, 335, 60], [308, 395, 66], [310, 450, 62], [288, 505, 49], [262, 560, 55], [262, 600, 55], [272, 645, 47], [268, 685, 40], [266, 720, 41], [262, 765, 36]], 16) },
        hind: { joints: [[474, 470], [474, 618], [570, 668], [560, 768], [505, 800]], out: [58, 92, 96, 98, 100], flat: [0.85, 0.9, 0.95, 1.1], rows: drawn([[474, 470, 66], [480, 540, 66], [476, 605, 57], [525, 640, 51], [564, 668, 41], [566, 710, 35], [562, 745, 33], [552, 772, 27]], 14) },
    },
});
const { at, piece, pair, K } = m;
export const BREAKER = m.frame;
const FEET = { fore: { at: [252, 778], out: 131, toes: [-1.5, -0.5, 0.5, 1.5], fan: 0.34, r: 14, long: 38 }, hind: { at: [540, 780], out: 99, toes: [-1, 0, 1], fan: 0.4, r: 16, long: 44 } };
const toe = (leg, d, u, h) => { const f = FEET[leg.fore ? 'fore' : 'hind'], a = f.fan * d, r = 1 - 0.07 * Math.abs(d); return at([f.at[0] - u * r * Math.cos(a), h], leg.side * (f.out + 13 * d + u * r * Math.sin(a))); };
/** Its shield: down its face from its crown to over its mouth, [x, y, how thick, half as wide]. */
const SHIELD = drawn([[258, 232, 24, 44], [214, 236, 30, 66], [168, 262, 34, 78], [128, 310, 34, 80], [100, 364, 30, 72], [86, 410, 22, 54], [84, 432, 13, 36]], 16);
const FLESH = (() => {
    for (let i = 0; i + 1 < SHIELD.length; i++) { const [a, b] = [SHIELD[i], SHIELD[i + 1]]; piece('head', a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], melt: 0.01, run: 10 }); }
    // (Its rim: a thick uneven lip of bone down both its edges.)
    const RIM = SHIELD.map(([x, y, r, w]) => [x + 0.5 * r, y + 0.2 * r, 8.5 + 2 * Math.sin(x * 0.35), w * 0.95]);
    for (let i = 1; i + 1 < RIM.length; i++) pair('head', RIM[i], RIM[i + 1], RIM[i][2], RIM[i + 1][2], [RIM[i][3], RIM[i + 1][3]], { melt: 0.01, run: 11 });
    piece('head', [200, 330], [140, 400], 72, 40, undefined, { flat: 0.82, melt: 0.02 }); piece('head', [140, 405], [104, 440], 32, 19, undefined, { flat: 1.2, melt: 0.015 }); piece('head', [160, 430], [112, 455], 28, 13, undefined, { flat: 1.4, melt: 0.012 });   // its skull, its muzzle, its jaw
    pair('head', [186, 352], [166, 366], 30, 26, [42, 50], { melt: 0.015 });                                                                              // what its tusks are rooted in
    pair('head', [166, 358], [172, 400], 21, 20, [56, 62], { melt: 0.01 }); pair('head', [172, 400], [150, 446], 20, 18, [62, 72], { melt: 0.006 }); pair('head', [150, 446], [118, 478], 18, 16, [72, 78], { melt: 0.006 });
    pair('chest', [262, 285], [336, 296], 66, 60, [50, 58], { melt: 0.07 }); pair('chest', [262, 310], [296, 372], 62, 62, [84, 106], { flat: 0.9, melt: 0.025 });   // its shoulders, heaped up
    piece('chest', [236, 432], [300, 460], 62, 66, undefined, { flat: 1.25, melt: 0.05 }); piece('loin', [350, 470], [420, 480], 72, 66, undefined, { flat: 1.2, melt: 0.04 });   // its breast and its belly
    pair('pelvis', [440, 440], [474, 500], 66, 70, [44, 62], { flat: 0.85, melt: 0.035 });
    for (const [n, leg] of BREAKER.legs.entries()) { const f = FEET[leg.fore ? 'fore' : 'hind'], y = f.at[1]; for (const d of f.toes) { m.add(`leg${n}.3`, toe(leg, d, -8, y - 4), toe(leg, d, 0.55 * f.long, y + 3), f.r + 2, f.r, { melt: 0.01 }); m.add(`leg${n}.3`, toe(leg, d, 0.55 * f.long, y + 3), toe(leg, d, f.long, 791), f.r, f.r * 0.62, { melt: 0.005 }); } }
    // The folds of hide heaped round the top of each arm, and the muscle of its forearm.
    for (const [n, leg] of BREAKER.legs.entries()) { const s = leg.side; if (leg.fore) { piece(`leg${n}.0`, [276, 396], [336, 392], 24, 24, [142 * s, 142 * s], { melt: 0.02 }); piece(`leg${n}.1`, [236, 575], [250, 620], 27, 22, [132 * s, 134 * s], { melt: 0.012 }); piece(`leg${n}.1`, [296, 605], [300, 650], 21, 19, [126 * s, 128 * s], { melt: 0.012 }); } else piece(`leg${n}.1`, [560, 640], [582, 672], 30, 22, [92 * s, 96 * s], { melt: 0.012 }); }
    return m.parts;
})();
export const breakerParts = () => FLESH;
export const BREAKER_EYE = { at: at([150, 372], 63), r: 6.5 * K };
const BONE = (u) => [0.2 + 0.22 * u, 0.17 + 0.18 * u, 0.12 + 0.12 * u], CLAW = (u) => [0.05 + 0.12 * u * u, 0.043 + 0.1 * u * u, 0.036 + 0.07 * u * u];
/** The knobs down its back: which piece of its trunk each stands on, how far round from its top (radians), and how long. */
const KNOBS = [[5, 0, 44], [9, 0, 46], [12.5, 0, 34], [15.5, 0, 30], [18.5, 0, 27], [21, 0, 24], [23.5, 0, 21], [25.8, 0, 17], [7, 0.62, 36], [10.5, 0.68, 40], [14, 0.66, 33], [17.2, 0.64, 27], [20, 0.66, 22], [22.6, 0.7, 17], [9.2, 1.2, 34], [12.4, 1.22, 32], [15.8, 1.24, 24], [18.8, 1.2, 18]];
export const breakerOpts = {
    melt: 0.014, share: 0.05,
    more: (t) => {
        const { of, legs } = BREAKER;
        for (const s of [-1, 1]) t.ball([BREAKER_EYE.at[0] * s, BREAKER_EYE.at[1], BREAKER_EYE.at[2]], [BREAKER_EYE.r, BREAKER_EYE.r, BREAKER_EYE.r], [0, 0, 0]);
        // Its tusks end in a crescent: a point that goes up before its face, and a hook that turns in under its mouth.
        for (const s of [1, -1]) { const L = (P) => P.map(([x, y, out]) => at([x, y], out * s)); horn(t, L([[122, 474, 77], [88, 480, 90], [58, 452, 103], [46, 408, 106]]), 16.5 * K, { bone: of.head, color: BONE, flat: 0.8, sharp: 0.62 }); horn(t, L([[126, 472, 78], [118, 492, 64], [132, 502, 44], [152, 494, 30]]), 15 * K, { bone: of.head, color: BONE, flat: 0.8, sharp: 0.7 }); }
        for (const [i, round, long] of KNOBS) for (const s of round ? [1, -1] : [1]) {
            const j = Math.floor(i), f = i - j, [a, b] = [TRUNK[j], TRUNK[j + 1]], c = a.map((v, k) => v + (b[k] - v) * f), l = Math.hypot(b[0] - a[0], b[1] - a[1]), back = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], up = [back[1], -back[0]], w = m.px(1), sn = Math.sin(round) * s, cs = Math.cos(round);
            const wide = Math.min(104, 0.75 * c[2] + 12) + (j < 14 ? 12 : 0), go = (u, v) => at([c[0] + up[0] * cs * (c[2] + u) + back[0] * v, c[1] + up[1] * cs * (c[2] + u) + back[1] * v], sn * (wide + u));
            horn(t, [go(-16, -3), go(long * 0.35, 0), go(long, 8)], (12 + 0.3 * long) * K * w / w, { bone: of[m.boneAt(j)], color: BONE, sharp: 0.85, V: 12 });
        }
        horn(t, [at([655, 742]), at([664, 760]), at([674, 784])], 11 * K, { bone: of.tail3, color: BONE });
        for (const leg of legs) { const f = FEET[leg.fore ? 'fore' : 'hind']; for (const d of f.toes) horn(t, [toe(leg, d, f.long - 4, 789), toe(leg, d, f.long + 10, 788), toe(leg, d, f.long + 25, 799)], f.r * 0.66 * K, { bone: leg.bone + 3, color: CLAW, flat: 1.15 }); }
    },
};
