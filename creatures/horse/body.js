// A horse, life size: 1.6 m at its withers. From words alone (horses.js), and built to what its pictures measure (draw/horse_side_3.png, _front_3, _rear_3).
// Places are pixels of its side picture, its left 270 cut off. It is built clipped: its mane and the hair of its tail are put on it as it goes (viewer/mane.js).
import { drawn, horn, measured } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { lids } from "../../bodies/lids.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
import { freed } from "../../bodies/parted.js";
// Its neck, trunk and dock: [x, y, half as thick]. (Its picture's back is hollower than a fit horse's: it is a little straighter here.)
const TRUNK = drawn([[206, 124, 50], [238, 146, 60], [283, 177, 69], [335, 246, 90], [385, 313, 113], [432, 388, 130], [480, 390, 141], [540, 399, 129], [600, 403, 121], [660, 400, 118], [720, 386, 113], [780, 372, 106], [825, 363, 94], [862, 356, 76], [886, 342, 52], [908, 326, 27], [930, 336, 17], [948, 362, 13], [957, 396, 10], [960, 428, 6]], 120);
const WIDE = [[206, 40], [240, 42], [285, 46], [335, 54], [385, 72], [432, 92], [480, 106], [540, 118], [600, 123], [660, 123], [720, 117], [780, 108], [825, 98], [862, 80], [886, 52], [908, 25], [930, 16], [948, 12.5], [960, 8]];
const HINGE = [182, 150];
const m = measured({
    K: 0.00258, x0: 620, ground: 868, trunk: TRUNK, wide: WIDE,
    spine: { pelvis: [775, 322], loin: [690, 330], chest: [560, 340], neck0: [412, 335], neck1: [338, 248], neck2: [276, 172], head: [212, 116], tail: [900, 322], tail1: [930, 336], tail2: [949, 366], tail3: [957, 398] },
    legs: {
        fore: { joints: [[345, 428], [432, 480], [414, 665], [416, 788], [372, 862]], out: [60, 64, 53, 54, 56], flat: [0.8, 0.86, 0.95, 1.05], rows: drawn([[345, 428, 32], [388, 456, 46], [422, 492, 45], [418, 530, 37], [413, 585, 28.5], [411, 632, 24.5], [414, 665, 23], [415, 692, 16.5], [415, 742, 14.5], [416, 788, 17.5], [407, 818, 13.5], [403, 834, 12.5]], 22) },
        hind: { joints: [[824, 372], [800, 486], [920, 636], [922, 794], [884, 862]], out: [54, 78, 57, 58, 60], flat: [0.66, 0.72, 0.82, 1.05], rows: drawn([[824, 372, 78], [834, 432, 74], [847, 484, 57], [862, 528, 42], [886, 568, 32], [905, 602, 27], [917, 640, 25], [920, 690, 17], [921, 742, 14.5], [922, 794, 17.5], [911, 822, 13.5], [914, 834, 12.5]], 24) },
    },
    more: [['ear+', [186, 90], 21, 'head'], ['ear-', [186, 90], -21, 'head'], ['jaw', HINGE, 0, 'head']],
});
const { at, piece, pair, K } = m;
export const HORSE = m.frame;
export const HORSE_MOUTH = mouth({ at, K, line: [[66, 262.5], [75, 257], [84, 248], [93, 239], [101, 233]], hinge: HINGE, wide: 46, gap: 2.2, shut: 1.7 });
const FLESH = (() => {
    const H = { melt: 0.03, run: 12 }, head = (a, b, ra, rb, flat, flatb = flat, also) => piece('head', a, b, ra, rb, undefined, { flat, flatb, ...H, ...also });
    // Its skull, its brow to its nose, its muzzle; its cheeks, two plates; the bar of its jaw, and its chin.
    const along = (rows, N, run) => { const L = drawn(rows, N); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; head(a, b, a[2], b[2], a[3], b[3], { run }); } };
    along([[206, 124, 44, 0.9], [178, 120, 41, 0.98], [143, 151, 36, 1.12], [114, 180, 29.5, 1.08], [89, 204, 24.5, 1.1], [69, 224, 21.5, 1.2], [63, 241, 16, 1.3]], 14, 12);
    along([[185, 168, 34, 1.16], [174, 184, 38, 1.04], [150, 201, 31, 0.96], [122, 221, 19, 1]], 7, 13);
    piece('jaw', [124, 222], [106, 240], 16, 11, undefined, { flat: 1.3, melt: 0.016, run: 14 }); piece('jaw', [105, 242], [89, 254], 13, 13, undefined, { flat: 1.7, melt: 0.012, run: 14 });
    pair('head', [164, 115], [143, 119], 10, 8.5, [36, 36], { melt: 0.018 });                // over its eyes
    pair('head', [152, 148], [114, 186], 7, 5, [37, 27], { melt: 0.014 });                  // the ridge of its cheek
    pair('head', [186, 98], [184, 90], 15, 12, [22, 22], { melt: 0.016 });                  // what its ears stand on
    pair('head', [70, 219], [60, 232], 10, 8, [20, 20], { melt: 0.012 });                   // its nostrils, and the holes of them
    for (const s of [1, -1]) { m.add('head', at([67, 221], 32 * s), at([62, 231], 29 * s), 7, 6, { cut: true, melt: 0.004 }); m.add('head', at([64, 226], 30 * s), at([80, 220], 13 * s), 7, 5, { cut: true, melt: 0.004 }); }
    // What moves it: its shoulder blades, its breast, what is behind its upper arms; its haunches.
    pair('chest', [456, 300], [376, 416], 44, 40, [52, 60], { flat: 0.8, melt: 0.05 }); pair('chest', [338, 430], [358, 484], 34, 27, [27, 32], { melt: 0.035 }); pair('chest', [462, 400], [440, 468], 50, 42, [66, 64], { flat: 0.7, melt: 0.04 });
    pair('pelvis', [790, 330], [848, 372], 60, 62, [50, 54], { flat: 0.85, melt: 0.05 }); pair('pelvis', [868, 372], [872, 446], 56, 46, [46, 52], { flat: 0.82, melt: 0.04 }); pair('loin', [752, 420], [790, 462], 40, 34, [62, 66], { flat: 0.6, melt: 0.05 });
    return m.parts;
})();
export const horseParts = () => [...FLESH, ...HORSE_MOUTH.cuts];
export const HORSE_EYE = { at: at([147, 133], 29.6), r: 0.0255 };
/** Its left nostril's hole: from its top to its foot. */
export const HORSE_NOSTRIL = [at([67, 221], 32), at([62, 231], 29)];
/**
 * What its fitted skin wanted yet, over it (viewer/wear.js): a place [x, y, z] of it, moved.
 * Its withers stand up, narrow, between a hollow before them and its back, that sags less; its croup lies lower. Its nostrils are drawn out, their holes deep.
 */
const bump = (d, w) => Math.exp(-((d / w) ** 2)), step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function eased(p, on = () => 1) {
    const [x, y, z] = p, side = Math.sign(x) || 1;
    if (z > -0.95 && z < 0.8 && y > 1.2) {
        const high = step(1.22, 1.5, y) * step(0.8, 0.62, z), narrow = step(1.44, 1.58, y) * bump(z - 0.25, 0.13);
        p[1] += high * (0.03 * bump(z - 0.24, 0.085) - 0.026 * bump(z - 0.44, 0.065) + 0.014 * bump(z + 0.03, 0.13) - 0.013 * bump(z + 0.46, 0.17)); p[0] *= 1 - 0.2 * narrow;
    }
    // (Its jaw was left a little open: up about its hinge, till its lips meet.)
    const jaw = z > 1.1 && y < 1.75 ? on(/^jaw$/) : 0;
    if (jaw > 0) { const [, hy, hz] = HORSE_MOUTH.hinge, a = 0.026 * jaw; p[1] = y + a * (z - hz); p[2] = z - a * (y - hy); }
    if (z > 1.36 && y < 1.72 && on(/^head$/) > 0.5) {
        const a = Math.abs(x), wing = Math.exp(-(((y - 1.676) / 0.02) ** 2 + ((z - 1.412) / 0.02) ** 2)) * step(0.045, 0.07, a), hole = Math.exp(-(((y - 1.659) / 0.017) ** 2 + ((z - 1.43 + 0.45 * (y - 1.657)) / 0.01) ** 2)) * step(0.04, 0.06, a);
        p[0] += side * (0.008 * wing - 0.014 * hole); p[2] -= 0.007 * hole;
    }
}
/** How much its skin is evened there (viewer/wear.js): its lips' edges, that were cut in steps. */
export const evens = ([, y, z], on) => (z > 1.26 && on(/^(head|jaw)$/) > 0.5 ? step(0.034, 0.018, Math.abs(y - HORSE_MOUTH.lip(z))) * step(1.26, 1.3, z) : 0);
/** A hoof: a slanted cup of horn, round before and open behind, flat under. In pixels down from its crown: [y, its toe, its heel, half as wide]. (Its crown is under the hair of its pastern.) */
function hoof({ vertex, sheet }, leg, n) {
    const fore = leg.fore, dx = fore ? 0 : 511, out = (fore ? 55.5 : 59) * leg.side, w = fore ? 1 : 0.93, bone = HORSE.of[`leg${n}.3`], U = 32;
    const rows = [[827, 394, 415, 10.5], [833, 390.4, 419.6, 13.6], [837, 387.4, 421.6, 15.8], [842, 384, 423, 17.4], [850, 378.8, 424.2, 19.4], [862, 371, 425.6, 21.8], [867, 367.8, 426, 22.6], [868, 369.4, 425, 21.6], [867, 384, 415, 12], [866.5, 398, 402, 2]];
    const ring = ([y, toe, heel, wide]) => Array.from({ length: U + 1 }, (_, i) => { const a = i / U * 2 * Math.PI, c = Math.cos(a), mid = (toe + heel) / 2, half = (heel - toe) / 2; return at([mid + dx - half * Math.sign(c) * Math.abs(c) ** (c < 0 ? 0.8 : 1), y], out + wide * w * Math.sin(a) * (1 - 0.12 * Math.max(0, -c) ** 2)); });
    const P = rows.map(ring), sub = (a, b) => a.map((v, k) => v - b[k]);
    sheet(P.map((row, j) => row.map((p, i) => {
        const r = sub(row[i === U ? 1 : i + 1], row[i === 0 ? U - 1 : i - 1]), d = sub(P[Math.min(P.length - 1, j + 1)][i], P[Math.max(0, j - 1)][i]), v = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]], c = at([398 + dx, 850], out); let l = Math.hypot(...v) || 1; if (v[0] * (p[0] - c[0]) + v[1] * (p[1] - c[1]) + v[2] * (p[2] - c[2]) < 0) l = -l;
        // (Dark horn, a little paler toward the ground; under its white sock, pale. Its rings are skin.bk's.)
        const t = Math.max(0, (rows[j][0] - 836) / 32); return vertex(p, v.map((x) => x / l), n === 0 ? [0.2 - 0.05 * t, 0.155 - 0.04 * t, 0.108 - 0.03 * t] : [0.03 + 0.026 * t, 0.025 + 0.021 * t, 0.021 + 0.016 * t], 0, bone);
    })), true);
}
/** Its long hair (viewer/mane.js): its mane along its crest, fallen to its left; a forelock between its ears; its tail, from all round its dock. */
export const HORSE_HAIR = (() => {
    const CREST = drawn([[196, 78], [215, 79], [240, 85], [270, 97], [300, 112], [340, 136], [370, 157], [400, 183], [430, 209], [452, 229]], 40), of = HORSE.of, chain = ['head', 'neck2', 'neck1', 'neck0', 'chest'].map((n) => of[n]), far = (p) => { const a = HORSE.at[of.neck0], b = HORSE.at[of.head]; return (p[1] - a[1]) * (b[1] - a[1]) + (p[2] - a[2]) * (b[2] - a[2]); };
    // (Each bone's own stretch has its middle half way on to the next joint: between two middles a place goes with both.)
    const J = chain.map((b) => far(HORSE.at[b])), middles = [J[0] + 0.01, (J[0] + J[1]) / 2, (J[1] + J[2]) / 2, (J[2] + J[3]) / 2, -0.1];
    const between = (p) => { const u = far(p); for (let i = 0; i < 4; i++) if (u > middles[i + 1] || i === 3) return [chain[i], chain[i + 1], Math.max(0, Math.min(1, (middles[i] - u) / (middles[i] - middles[i + 1])))]; };
    const back = (a, b) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); return [0, -d[2] / l, d[1] / l].map((v) => v); };
    const neck = CREST.map((p, i) => { const at0 = at(p, 3); eased(at0); const up = back(at(CREST[Math.max(0, i - 1)]), at(CREST[Math.min(40, i + 1)])), u = i / 40, own = 0.97 + 0.04 * Math.sin(0.9 * i + 1) + 0.04 * Math.sin(0.37 * i); /* (no more than that from one to the next: the longer stands higher over its crest, and the crest goes in steps) */ return { bones: between(at0), at: at0, way: [0.8, 0.6 * up[1], 0.6 * up[2]], long: 0.44 * own * (0.62 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.85 * u))) * (1 - 0.72 * Math.max(0, (u - 0.78) / 0.22) ** 1.3) /* (shorter and shorter toward its withers: there is no side to fall down there, and it stood up as a knob when it grazed) */, off: 0.012 + 0.024 * u, out: [0.94, 0.3, 0] }; });
    // (A few long locks down the middle of its brow, the rest shorter: not a fringe.)
    const lock = [-2, -1, 0, 1, 2].map((k) => ({ bones: [of.head, of.head, 0], at: at([184, 64], 4 * k), way: [0.07 * k + 0.05, 0.5, 0.86], long: [0.22, 0.31, 0.36, 0.28, 0.2][k + 2], off: 0.04, out: [0.12 * k, 0.5, 0.85] }));
    const DOCK = drawn([[905, 305], [926, 319], [944, 345], [954, 378], [959, 410], [960, 426]], 12), bones = [['tail', 905], ['tail1', 930], ['tail2', 949], ['tail3', 957]], on = ([x, y]) => (y > 398 ? 'tail3' : y > 352 ? 'tail2' : x > 925 ? 'tail1' : 'tail');
    const tail = Array.from({ length: 25 }, (_, i) => { const s = i / 12 - 1, k = [1, 5, 3, 8, 11, 6, 10][i % 7], p = DOCK[k], r = [20, 17, 15, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4][k], b = of[on(p)], c = Math.cos(s * 1.45), n = Math.sin(s * 1.45); return { bones: [b, b, 0], at: at([p[0] + r * 0.8 * c, p[1]], r * n), way: [0.22 * n, -0.55, -0.6 * c - 0.12] /* (down along its dock, not out from it: or it stands off its rump as a shelf) */, long: (0.98 - (p[1] - 305) * K * 0.8) * (1 - 0.3 * s * s), out: [n, 0.15, -c] }; });
    return {
        // (locks: how many it goes in; spread: how far about its guides they stand, out of it and along it, m.)
        sets: [{ name: 'mane', hairs: 19000, locks: 1500, uneven: 0.4, spread: [0.019, 0.02], heavy: 4, falls: { many: 13, ragged: 0.4, point: 0.25, drawn: 0.04 } /* (drawn further together, or lighter, they stand apart as a comb when it comes down from rearing) */, guides: neck }, { name: 'forelock', heavy: 4, hairs: 1500, locks: 130, uneven: 0.55, spread: [0.022, 0.014], tapers: 0.4, guides: lock }, { name: 'tail', heavy: 5, hairs: 12000, locks: 1100, uneven: 0.68, spread: [0.036, 0.036], tapers: 0.8, falls: { many: 9, ragged: 0.6, point: 0.6, drawn: 0.2 } /* (less of a point, and it ends as if cut when it is swung up) */, guides: tail }],
        meets: { mane: '^(neck\\d|head|chest)$', forelock: '^head$', tail: '^(pelvis|tail\\d?|leg[02]\\.[012])$' }, colour: [0.0075, 0.0058, 0.0052], tip: [0.0145, 0.0088, 0.006], fine: 0.55, dull: 0.55, loose: 0.72,
    };
})();
export const horseOpts = {
    melt: 0.016, share: 0.06,
    more: (t) => {
        for (const s of [-1, 1]) t.ball([HORSE_EYE.at[0] * s, HORSE_EYE.at[1], HORSE_EYE.at[2]], [HORSE_EYE.r, HORSE_EYE.r, HORSE_EYE.r], [0, 0, 0]);
        // (Its lids: dark and bare at their edge, the upper like a hood; between them it is as long as an almond.)
        for (const s of [-1, 1]) lids(t, s, { ...HORSE_EYE, way: [0.9, 0.02, 0.43], bone: HORSE.of.head, rim: [0.009, 0.0055, 0.0045], skin: [0.052, 0.02, 0.0105], tilt: 0.28, open: [0.46, 0.56], long: 1.35, thick: 0.06 });
        const ear = pinna(t, HORSE); for (const side of [-1, 1]) ear({ side, way: [side * 0.2, 0.92, 0.3], wide: [side * 0.75, -0.1, -0.5], long: 0.172, half: 0.04, cup: 0.044, point: 0.75, stem: 0.07, root: 0.2, curl: 0.1, inner: (u) => [0.12, 0.066, 0.042].map((v) => v * (0.5 + 0.7 * Math.abs(u))), outer: 'coat' });
        for (const [n, leg] of HORSE.legs.entries()) hoof(t, leg, n);
        HORSE_MOUTH.tongue(t, horn, { of: HORSE.of, from: 108, to: 76, r: 5, color: () => [0.2, 0.06, 0.055] });
        const row = [[79, 3.2, 3.2], [80.5, 8.8, 3.2], [84, 12.5, 2.9]]; HORSE_MOUTH.teeth(t, horn, { of: HORSE.of, r: 3.2, root: 4, sharp: 0.35, color: () => [0.42, 0.36, 0.25], row, below: row });
    },
};
// (freed: its dock hangs against its rump, and would draw the skin there out with it as it lifts.)
export const make = (cell = 0.0125, real = false) => ({ ...freed(HORSE_MOUTH.hang({ frame: HORSE, ...skinned(HORSE, horseParts(), { ...horseOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) })), mouth: HORSE_MOUTH, eased, evens, mid: 0.1, tips: {}, look: [1.05, 0.2, 3.9] });
