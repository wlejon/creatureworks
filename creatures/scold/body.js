// One of the twain's two heads, and the neck it is on. It is a creature of its own, worn twice, its neck's root inside the twain's shoulders (motion/yoke.js).
// A long, grave, heavy-lipped face: a high nose that comes down over its mouth, open comma-shaped nostrils, a split upper lip that hangs over the lower, brows of bone over eyes set out to the sides, a jaw that has chewed all its life; under it a loose throat, down a neck as strong as an ox's leg.
// Places are pixels, K metres each: x back from before its lips, y down; its neck stands straight up as it is made. Half again as big as life.
import { mouth } from "../../bodies/jaw.js";
import { drawn, horn, measured } from "../../bodies/measured.js";
import { nose } from "../../bodies/nose.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
export const NECKS = 9, ROOT = 1450, TOP = 400;
const K = 0.0008, up = (k) => ROOT + (TOP - ROOT) * k / NECKS, HINGE = [462, 318];
const m = measured({
    K, x0: 515, ground: ROOT, trunk: [], wide: [], legs: {},
    spine: { pelvis: [515, ROOT + 5], ...Object.fromEntries(Array.from({ length: NECKS }, (_, k) => [`neck${k}`, [515, up(k)]])), head: [522, 345] },
    more: [['jaw', HINGE, 0, 'head'], ['ear+', [512, 212], 66, 'head'], ['ear-', [512, 212], -66, 'head'], ['brow+', [405, 190], 70, 'head'], ['brow-', [405, 190], -70, 'head']],
});
export const SCOLD = m.frame;
const { piece, pair, at } = m;
export const SCOLD_MOUTH = mouth({ at, K, line: [[44, 402], [72, 400], [104, 394], [150, 383], [200, 371], [250, 360], [296, 354], [326, 354]], hinge: HINGE, wide: 96, gap: 6, meets: true, groove: 5, deep: [392, 46], lips: [[44, 38], [58, 44], [86, 58], [114, 66], [143, 66], [171, 62], [199, 56], [227, 50], [255, 44], [284, 48], [312, 54], [330, 58]] });
const OUT = [[58, 44], [86, 58], [143, 66], [199, 56], [255, 44], [330, 58]].map(([x, o]) => [at([x, 0])[2], o * K]);
/** How far out its lips are, that far along its head (m). */
export const lipsOut = (z) => { let i = 1; while (i + 1 < OUT.length && z < OUT[i][0]) i++; const [a, b] = [OUT[i - 1], OUT[i]], t = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
/** Where its mouth goes on in behind its lips' corner, for its coat: half how wide, and from where to where along its head. */
export const THROAT = { half: 48 * K, front: at([318, 0])[2], back: at([392, 0])[2] };
/** Rows of [x, y, half its height, half its width], drawn out and laid end to end. */
const along = (bone, rows, N, also) => { const L = drawn(rows, N); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; piece(typeof bone === 'string' ? bone : bone(a, b), a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], melt: 0.012, ...also }); } };
// Its skull and its long nose, from its lip's end back; its lower jaw, its chin slack.
along('head', [[92, 346, 40, 44], [116, 330, 58, 56], [164, 310, 69, 56], [220, 288, 72, 50], [290, 268, 78, 54], [355, 254, 88, 68], [420, 250, 94, 82], [480, 258, 94, 82], [528, 278, 78, 68], [556, 300, 58, 52]], 30, { run: 1 });
along('head', [[470, 350, 46, 50], [390, 370, 40, 50], [290, 390, 33, 46], [200, 405, 29, 44], [130, 418, 28, 50], [88, 418, 21, 43]], 16, { run: 3 });
pair('head', [316, 338], [404, 346], 26, 40, [32, 40], { melt: 0.014 });                                                                                 // the slack of its cheeks, over its mouth's corner
// Its upper lip: two loose halves, a split between them, that hang over the lower.
pair('head', [84, 366], [128, 350], 24, 34, [18, 34], { melt: 0.01 }); pair('head', [128, 350], [196, 334], 32, 24, [38, 38], { melt: 0.012 });
// The wings of its nostrils; the hollows over its nose; the bone of its cheeks, down along its face; what shuts its jaw.
pair('head', [96, 312], [138, 284], 13, 15, [32, 42], { melt: 0.008 }); pair('head', [92, 330], [104, 340], 11, 10, [38, 42], { melt: 0.008 });
pair('head', [430, 288], [270, 302], 12, 8, [73, 46], { melt: 0.016 }); pair('head', [492, 316], [430, 366], 56, 38, [38, 42], { flat: 0.8, melt: 0.016 });
// Round its eyes: the bone behind and over them, the bags under them.
pair('head', [444, 214], [462, 252], 18, 20, [68, 74], { melt: 0.01 }); pair('head', [368, 282], [424, 284], 8, 9, [72, 78], { melt: 0.01 });
// Its brows: each a ridge of its own that can be drawn down or up.
pair('brow±', [344, 200], [398, 180], 13, 18, [58, 76], { melt: 0.011 }); pair('brow±', [398, 180], [452, 194], 18, 13, [76, 80], { melt: 0.011 });
// (A crown of bone between its ears, for its forelock to stand on.)
piece('head', [430, 172], [510, 196], 26, 32, undefined, { flat: 1.3, melt: 0.02 });
/** Its nose, bare and damp, down to its lip; its nostrils commas, each a hole and a tail that goes back and up. */
export const SCOLD_NOSE = nose({ from: at([190, 335]), bone: SCOLD.of.head, lip: SCOLD_MOUTH.lip, close: SCOLD_MOUTH.drawn, edge: [[-32, 20], [-18, 26], [-6, 44], [6, 66], [15, 74], [23, 72], [29, 60], [34, 45], [38, 30], [41, 16], [42.5, 3]], holes: [[27, 3, 6.5], [37, 4, 7], [47, 12, 5], [58, 21, 2.2]], deep: 0.017, rim: 0.0032, proud: 0.0022, groove: 0.0035, color: [0.068, 0.041, 0.030], inside: [0.005, 0.0025, 0.0025] });
const MUZZLE = m.parts.filter((p) => p.bone === SCOLD.of.head && Math.max(p.a[2], p.b[2]) > at([250, 0])[2]);
for (const s of [1, -1]) {
    const cut = (a, oa, b, ob, ra, rb, melt = 0.004, flat = 1) => m.parts.push({ cut: true, bone: 0, a: at(a, oa * s), b: at(b, ob * s), ra: ra * K, rb: rb * K, flat, melt });
    for (const [a, b, r] of SCOLD_NOSE.cuts([0.035, 0.09])) m.parts.push({ cut: true, bone: 0, a: [a[0] * s, a[1], a[2]], b: [b[0] * s, b[1], b[2]], ra: r, rb: r, flat: 1, melt: 0.004 });
    cut([318, 236], 74, [240, 252], 62, 20, 12, 0.02);                                                                                             // the hollow before its eye
    cut([398, 236], 96, [400, 236], 84, 32, 30, 0.012);                                                                                            // and the eye's own
}
m.parts.push({ cut: true, bone: 0, a: at([58, 376]), b: at([84, 330]), ra: 5 * K, rb: 2.5 * K, flat: 1, melt: 0.006 });                               // the split
// Its neck, from under its cheeks down, wider at its root; its windpipe down the front of it; the loose skin of its throat.
const neckBone = (a, b) => { const y = (a[1] + b[1]) / 2, k = Math.floor((ROOT - y) / (ROOT - TOP) * NECKS); return k >= NECKS ? 'head' : `neck${Math.max(0, k)}`; };
along(neckBone, [[520, 316, 78, 66], [534, 400, 84, 66], [534, 480, 80, 60], [528, 600, 80, 62], [521, 760, 88, 69], [516, 920, 97, 78], [515, 1080, 108, 90], [515, 1220, 120, 104], [515, 1340, 132, 120], [515, 1450, 138, 128]], 44, { melt: 0.02, run: 2 });
along(neckBone, [[470, 400, 26, 26], [456, 520, 24, 24], [446, 700, 25, 26], [430, 900, 28, 30], [414, 1100, 30, 34]], 20, { melt: 0.02, run: 4 });
along(neckBone, [[436, 416, 34, 13], [422, 490, 38, 12], [418, 580, 36, 12], [424, 700, 32, 12], [430, 860, 26, 12], [430, 1040, 24, 14]], 20, { melt: 0.016, run: 5 });
const PARTS = [...m.parts, ...SCOLD_MOUTH.cuts];
export const scoldParts = () => PARTS;
export const SCOLD_EYE = { at: at([399, 236], 63), r: 34 * K };
export const scoldOpts = {
    melt: 0.012, share: 0.045,
    more: (t) => {
        SCOLD_NOSE.lay(t, MUZZLE, { melt: 0.011, share: 0.05 });
        const of = SCOLD.of, ear = pinna(t, SCOLD), E = SCOLD_EYE; for (const s of [-1, 1]) {
            t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]);
            ear({ side: s, way: [0.9 * s, 0.26, -0.34], wide: [0.2 * s, -0.75, -0.6], long: 0.165, half: 0.04, cup: 0.03, point: 0.55, stem: 0.1, root: 0.16, curl: 0.06, inner: (u) => [0.24 - 0.06 * u * u, 0.15 - 0.05 * u * u, 0.115 - 0.04 * u * u], outer: 'coat' });
        }
        // Its teeth: great flat yellow pegs, those below longest, as one that chews all day; its tongue.
        const TOOTH = (u) => [0.55 - 0.26 * (1 - u), 0.44 - 0.24 * (1 - u), 0.24 - 0.14 * (1 - u)], lip = SCOLD_MOUTH.lip;
        for (const [bone, sign, long, row] of [['jaw', 1, 17, [[96, 6.5], [99, 20], [108, 32]]], ['head', -1, 13, [[102, 7], [105, 21], [114, 33]]]]) for (const [x, out] of row) for (const s of [1, -1]) { const z = at([x, 0])[2], y = lip(z) - sign * 9 * K; horn(t, [[s * out * K, y - sign * 9 * K, z], [s * out * K, y + sign * 0.5 * long * K, z + 2 * K], [s * out * K, y + sign * long * 0.92 * K, z + 2 * K]], 7.4 * K, { bone: of[bone], color: TOOTH, sharp: 0.22, U: 8, V: 10 }); }
        // (What it grinds with, worn low, a row in each cheek above and below.)
        for (let i = 0; i < 6; i++) for (const [bone, sign, out, tall] of [['head', -1, 30, 6], ['jaw', 1, 27, 5]]) for (const s of [1, -1]) { const z = at([222 + 20 * i + (sign > 0 ? 9 : 0), 0])[2], y = lip(z) - sign * 6 * K; horn(t, [[s * out * K, y - sign * 8 * K, z], [s * out * K, y, z], [s * (out - 1) * K, y + sign * tall * K, z]], 10 * K, { bone: of[bone], color: TOOTH, sharp: 0.12, U: 8, V: 7 }); }
        // (Its tongue, thick and round-backed, humped at its root, a furrow down it that is only its colour.)
        const lies = [[372, 0], [300, 9], [220, 8], [150, 6], [112, 2]].map(([x, up]) => { const z = at([x, 0])[2]; return [0, lip(z) - 6 * K + up * K, z]; });
        horn(t, lies, 19 * K, { bone: of.jaw, color: (u) => { const v = 0.75 + 0.35 * u; return [0.3 * v, 0.07 * v, 0.065 * v]; }, flat: 1.75, sharp: 0.78, U: 20, V: 24 });
    },
};
export const make = (cell = 0.006, real = false) => ({ ...SCOLD_MOUTH.hang({ frame: SCOLD, ...skinned(SCOLD, scoldParts(), { ...scoldOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SCOLD_MOUTH, mid: 0, tips: {}, look: [0.6, 0] });
