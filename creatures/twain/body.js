// The twain: a stout old beast of the marshes with two heads that do not agree. This is all of it but those: they are creatures/scold, worn twice (motion/yoke.js).
// A deep-chested thing, high at its shoulders, where two necks have to be carried, and falling away to its hips; knees and hocks of its own; blunt hooves that part as they are set down, as a marsh deer's do; a tail with a tassel.
// Places are pixels, K metres each: x back from before its breast, y down to the ground. About as big as a small ox, its heads as high as a man's.
import { drawn, horn, measured } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
import { freed } from "../../bodies/parted.js";
import { SEATS } from "./seats.js";
const TRUNK = drawn([[306, 610, 50], [322, 614, 92], [350, 618, 128], [388, 622, 152], [436, 624, 160], [510, 628, 150], [590, 626, 142], [660, 616, 136], [715, 610, 122], [756, 602, 94], [784, 594, 50]], 44);
const m = measured({
    K: 0.00185, x0: 520, ground: 1030, trunk: TRUNK, wide: [[306, 56], [322, 96], [350, 126], [388, 142], [436, 152], [510, 166], [590, 172], [660, 154], [715, 134], [756, 94], [784, 46]], melts: 0.04,
    spine: { pelvis: [690, 610], loin: [560, 600], chest: [420, 600], neck0: [340, 560], head: [300, 540], tail: [772, 556], tail1: [808, 604], tail2: [820, 672], tail3: [820, 742] },
    legs: {
        fore: { joints: [[392, 690], [442, 778], [418, 902], [416, 982], [362, 1030]], out: [104, 116, 110, 110, 112], flat: [0.85, 0.95, 1, 1.1], rows: drawn([[392, 690, 78], [424, 744, 76], [441, 786, 60], [432, 832, 45], [420, 878, 36], [417, 902, 38], [417, 930, 29], [416, 958, 25], [416, 980, 31], [404, 1000, 27]], 24) },
        hind: { joints: [[668, 690], [626, 794], [700, 908], [692, 984], [640, 1030]], out: [96, 116, 106, 106, 108], flat: [0.8, 0.85, 0.9, 1.1], rows: drawn([[668, 690, 102], [644, 752, 92], [636, 802, 70], [662, 852, 47], [690, 890, 35], [700, 912, 35], [696, 940, 27], [693, 964, 25], [692, 984, 30], [680, 1002, 26]], 24) },
    },
});
const { at, piece, pair, K } = m;
export const TWAIN = m.frame;
/** The ground under each foot: how far back its pastern comes down (pixels), and how far out. */
const foot = (leg) => (leg.fore ? [400, 111] : [676, 107]);
/** A place on one of a foot's two claws, c (-1, 1): u ahead of its pastern, h the pixel's height, o out to the claw's own side. They part, more toward their ends. */
const SPLAY = 0.15;
const claw = (leg, c, u, h, o = 0) => { const [x, out] = foot(leg), a = c * SPLAY, ahead = u * Math.cos(a) - o * Math.sin(a), side = c * 17 + u * Math.sin(a) + o * Math.cos(a); return at([x - ahead, h], leg.side * out + side); };
const FLESH = (() => {
    // Its withers; the two great roots its necks stand up out of, each in its own sleeve of muscle; the dip between them.
    pair('chest', [470, 512], [400, 500], 34, 40, [30, 40], { melt: 0.04 }); pair('chest', [420, 590], [356, 520], 84, 62, [78, 95], { melt: 0.04 }); // (Wider than its neck below and narrower above, so that they run into each other with no edge.)
    pair('chest', [366, 552], [348, 508], 84, 71, [84, 98], { melt: 0.045 }); pair('chest', [348, 508], [324, 470], 71, 50, [98, 114], { melt: 0.03 });
    // Its breast, two rounds with a furrow between them; its shoulder blades; what is behind its upper arms; its ribs; the hollow before its haunches.
    pair('chest', [346, 640], [366, 712], 56, 50, [50, 66], { melt: 0.03, mid: 0.112 }); pair('chest', [440, 520], [394, 664], 40, 50, [104, 122], { flat: 0.6, melt: 0.03, mid: 0.11 }); pair('chest', [472, 640], [446, 740], 52, 44, [112, 114], { flat: 0.7, melt: 0.03 });
    pair('pelvis', [662, 520], [716, 536], 24, 24, [84, 70], { melt: 0.035 }); pair('pelvis', [712, 580], [668, 706], 70, 66, [74, 98], { flat: 0.85, melt: 0.035, mid: 0.14 }); pair('pelvis', [752, 596], [712, 740], 48, 46, [58, 80], { flat: 0.85, melt: 0.035 });
    const T = drawn([[752, 536, 32], [790, 552, 25], [816, 596, 18], [828, 664, 13], [830, 742, 10], [828, 800, 7]], 15); for (let i = 0; i < 15; i++) piece(i < 5 ? 'tail' : i < 8 ? 'tail1' : i < 11 ? 'tail2' : 'tail3', T[i], T[i + 1], T[i][2], T[i + 1][2], undefined, { melt: 0.016, run: 21 });
    // Each foot: the bone at its elbow or its hock's point, its pastern parting to its two claws.
    for (const [n, leg] of TWAIN.legs.entries()) {
        const x = leg.fore ? 0 : 1, s = leg.side; piece(`leg${n}.${x ? 1 : 0}`, x ? [712, 886] : [470, 768], x ? [718, 896] : [476, 758], x ? 21 : 34, x ? 18 : 24, [s * (x ? 106 : 114), s * (x ? 106 : 114)], { melt: 0.02 });
        for (const c of [-1, 1]) { m.add(`leg${n}.3`, claw(leg, c, -6, 992), claw(leg, c, 10, 1006), 21, 16, { melt: 0.009 }); m.add(`leg${n}.3`, claw(leg, c, -16, 1004), claw(leg, c, -26, 1012), 18, 14, { melt: 0.009 }); }
    }
    return m.parts;
})();
export const twainParts = () => FLESH;
/** One claw's hoof: a blunt block of horn, its front steep, flat under. [height, its toe, its heel (ahead of its pastern), half as wide]. */
const HOOF = [[982, 31, -28, 18], [987, 36, -32, 23], [998, 42, -35, 27], [1010, 48, -37, 29], [1022, 54, -38, 30], [1028, 56, -37, 29], [1030, 53, -35, 27], [1029, 32, -12, 10]];
function hoof({ vertex, sheet }, leg, n, c) {
    const U = 30, bone = TWAIN.of[`leg${n}.3`], sub = (a, b) => a.map((v, k) => v - b[k]), mine = claw(leg, c, 20, 1014);
    const P = HOOF.map(([h, toe, heel, wide]) => Array.from({ length: U + 1 }, (_, i) => { const a = i / U * 2 * Math.PI, x = Math.cos(a), mid = (toe + heel) / 2, half = (toe - heel) / 2; return claw(leg, c, mid + half * Math.sign(x) * Math.abs(x) ** (x > 0 ? 0.8 : 0.75), h, wide * Math.sin(a) * (1 - 0.2 * Math.max(0, x) ** 2)); }));
    sheet(P.map((row, j) => row.map((p, i) => {
        const r = sub(row[i === U ? 1 : i + 1], row[i === 0 ? U - 1 : i - 1]), d = sub(P[Math.min(P.length - 1, j + 1)][i], P[Math.max(0, j - 1)][i]); let v = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]]; const l = Math.hypot(...v) || 1, f = sub(p, mine), way = Math.sign(v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) || 1;
        const t = Math.max(0, (HOOF[j][0] - 982) / 48), k = 0.6 + 0.9 * t; return vertex(p, v.map((e) => way * e / l), [0.055 * k, 0.043 * k, 0.033 * k], 0, bone);
    })), leg.side > 0 ? true : true);
}
export const twainOpts = {
    melt: 0.02, share: 0.08,
    more: (t) => { for (const [n, leg] of TWAIN.legs.entries()) for (const c of [-1, 1]) {
        hoof(t, leg, n, c);
        // (The small one high behind each, that comes down only in mud.)
        const q = (u, h, o) => claw(leg, c, u, h, o); horn(t, [q(-34, 962, 6), q(-46, 972, 9), q(-52, 988, 11)], 10 * K, { bone: TWAIN.of[`leg${n}.3`], color: (u) => [0.05, 0.04, 0.03].map((v) => v * (0.7 + 0.5 * u)), sharp: 0.45, U: 9, V: 12 });
    } },
};
export { SEATS };
// (freed: its tail lies against its rump, and would draw the skin there with it.)
export const make = (cell = 0.0125, real = false) => ({ ...freed({ frame: TWAIN, ...skinned(TWAIN, twainParts(), { ...twainOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mid: 0, tips: {}, look: [0.6, 0] });
