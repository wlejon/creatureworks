// One of the twain's two heads, and the neck it is on: from words alone (wonders.js: twin_head). It is a creature of its own, worn twice, its neck's root inside the twain's shoulders (yoke.js).
// Places are pixels of its side picture (draw/twin_head_7.png, cut at 100, 40); its neck stands straight up as it is made. Half again as big as life.
import { mouth } from "../../bodies/jaw.js";
import { drawn, horn, measured } from "../../bodies/measured.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
export const NECKS = 9, ROOT = 1450, TOP = 400;
const K = 0.0008, up = (k) => ROOT + (TOP - ROOT) * k / NECKS;
const m = measured({
    K, x0: 515, ground: ROOT, trunk: [], wide: [], legs: {},
    spine: { pelvis: [515, ROOT + 5], ...Object.fromEntries(Array.from({ length: NECKS }, (_, k) => [`neck${k}`, [515, up(k)]])), head: [522, 345] },
    more: [['jaw', [470, 300], 0, 'head'], ['ear+', [556, 222], 84, 'head'], ['ear-', [556, 222], -84, 'head'], ['brow+', [405, 190], 70, 'head'], ['brow-', [405, 190], -70, 'head']],
});
export const SCOLD = m.frame;
const { piece, pair } = m;
export const SCOLD_MOUTH = mouth({ at: m.at, K, line: [[42, 384], [70, 385], [100, 381], [150, 358], [200, 331], [240, 312], [300, 301], [345, 304]], hinge: [470, 300], wide: 108, gap: 6.5 });
// Its head from its lip's end back: [x, y, half its height, half its width].
const HEAD = drawn([[70, 364, 24, 44], [96, 352, 50, 64], [148, 334, 88, 76], [200, 303, 94, 72], [268, 278, 95, 66], [335, 272, 106, 78], [400, 272, 128, 96], [460, 268, 142, 106], [520, 264, 138, 98], [565, 272, 108, 78]], 30);
for (let i = 0; i + 1 < HEAD.length; i++) { const [a, b] = [HEAD[i], HEAD[i + 1]]; piece('head', a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], melt: 0.014, run: 1 }); }
// Its cheeks; its chin, slack; the corners of its great loose lips; the mounds about its eyes, the bags beneath them.
pair('head', [500, 338], [470, 330], 70, 62, [46, 50], { melt: 0.022 }); piece('head', [112, 400], [172, 396], 24, 26, undefined, { flat: 2.4, flatb: 2.2, melt: 0.014 }); pair('head', [120, 330], [170, 322], 34, 30, [38, 44], { melt: 0.016 });
pair('head', [372, 238], [434, 236], 52, 52, [52, 54], { melt: 0.014 }); pair('head', [366, 288], [440, 290], 13, 14, [96, 100], { melt: 0.012 });
// Its brows: each a ridge of its own that can be drawn down or up.
pair('brow±', [350, 192], [404, 170], 17, 21, [84, 96], { melt: 0.014 }); pair('brow±', [404, 170], [458, 186], 21, 15, [96, 100], { melt: 0.014 });
for (const s of [1, -1]) m.parts.push({ cut: true, bone: 0, a: m.at([128, 262], 34 * s), b: m.at([164, 250], 40 * s), ra: 11 * K, rb: 8 * K, flat: 1, melt: 0.006 });
// Its neck, from under its cheeks down, wider at its root.
const NECK = drawn([[530, 320, 92, 84], [528, 410, 88, 72], [524, 480, 80, 62], [518, 600, 73, 60], [515, 800, 74, 62], [515, 1000, 82, 70], [515, 1200, 100, 88], [515, 1330, 124, 112], [515, 1450, 150, 138]], 44);
for (let i = 0; i + 1 < NECK.length; i++) { const [a, b] = [NECK[i], NECK[i + 1]], y = (a[1] + b[1]) / 2, k = Math.floor((ROOT - y) / (ROOT - TOP) * NECKS); piece(k >= NECKS ? 'head' : `neck${Math.max(0, k)}`, a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], melt: 0.02, run: 2 }); }
const PARTS = [...m.parts, ...SCOLD_MOUTH.cuts];
export const scoldParts = () => PARTS;
export const SCOLD_EYE = { at: m.at([398, 234], 74), r: 43 * K };
export const scoldOpts = {
    melt: 0.014, share: 0.045,
    more: (t) => {
        const of = SCOLD.of, ear = pinna(t, SCOLD), E = SCOLD_EYE; for (const s of [-1, 1]) { t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r * 0.92, E.r, E.r], [0, 0, 0]); ear({ side: s, way: [0.82 * s, 0.42, -0.42], wide: [0.1 * s, -0.75, -0.6], long: 0.135, half: 0.044, cup: 0.03, point: 0.7, inner: (u) => [0.36 - 0.1 * u * u, 0.2 - 0.08 * u * u, 0.17 - 0.07 * u * u], outer: [0.2, 0.12, 0.1] }); }
        // Its teeth: great flat yellow pegs, those below longest, as one that chews all day; its tongue.
        const TOOTH = (u) => [0.62 - 0.22 * (1 - u), 0.5 - 0.22 * (1 - u), 0.27 - 0.14 * (1 - u)], lip = SCOLD_MOUTH.lip, px = (z) => 515 - z / K;
        for (const [bone, sign, long, row] of [['jaw', 1, 24, [[84, 7], [86, 22], [94, 37]]], ['head', -1, 16, [[78, 7], [80, 22], [88, 37]]]]) for (const [x, out] of row) for (const s of [1, -1]) { const z = m.at([x, 0])[2], y = lip(z) - sign * 5 * K; horn(t, [[s * out * K, y - sign * 9 * K, z], [s * out * K, y + sign * 0.5 * long * K, z + 2 * K], [s * out * K, y + sign * long * 0.92 * K, z + 2 * K]], 8.2 * K, { bone: of[bone], color: TOOTH, sharp: 0.22, U: 8, V: 10 }); }
        SCOLD_MOUTH.tongue(t, horn, { from: 320, to: 112, r: 20, of });
    },
};
export const make = (cell = 0.006, real = false) => ({ ...SCOLD_MOUTH.hang({ frame: SCOLD, ...skinned(SCOLD, scoldParts(), { ...scoldOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SCOLD_MOUTH, mid: 0, tips: {}, look: [0.6, 0] });
