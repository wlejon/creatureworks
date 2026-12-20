// The giant's head: a very old one's. Measured from pictures drawn from words (giants.js: giant_head_front_3, giant_head_clay_7, 0.38 of their pixels to one of its body's; from the side giant_head_side_7).
// Its brows and the corners of its mouth are bones of their own (brow±, smile±): a face that can be glad, sorry, or unsure.
import { drawn, horn } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { lids } from "../../bodies/lids.js";
const SIDES = [1, -1];
/** Its bones beyond a spine's, for measured()'s `more`. */
export const HEAD_BONES = [['jaw', [402, 214], 0, 'head'], ['nose', [356, 170], 0, 'head'], ['nose1', [338, 190], 0, 'nose'], ['ear+', [430, 160], 72, 'head'], ['ear-', [430, 160], -72, 'head'], ['gum', [352, 240], 0, 'head'], ['gumj', [352, 246], 0, 'jaw'],
    ...SIDES.map((s) => [`brow${s > 0 ? '+' : '-'}`, [376, 144], 34 * s, 'head']), ...SIDES.map((s) => [`smile${s > 0 ? '+' : '-'}`, [380, 238], 40 * s, 'head'])];
export function gianthead({ at, K, piece, pair, add }) {
    const M = mouth({ at, K, line: [[316, 247], [333, 247], [346, 245], [358, 239.5]], hinge: [402, 214], wide: 44, gap: 2.2, meets: true, deep: [396, 26] });
    const eye = { at: at([369, 166], 32), r: 12.5 * K };
    const build = () => {
        // Its skull: round and long behind; a broad forehead that slopes; what is under its crown's hair.
        piece('head', [452, 144], [442, 142], 74, 70, undefined, { flat: 1.0, melt: 0.03 }); piece('head', [422, 116], [412, 124], 50, 50, undefined, { flat: 1.24, flatb: 1.22, melt: 0.025 }); piece('head', [432, 186], [420, 212], 54, 46, undefined, { flat: 1.12, melt: 0.02 });
        // Its brow: a heavy ridge over each eye, knit between them; each a thing it can move.
        piece('head', [365, 150], [376, 130], 13, 22, undefined, { flat: 1.1, melt: 0.024 }); pair('brow±', [361, 145], [366, 138], 11, 13, [13, 32], { melt: 0.012, run: 30 }); pair('brow±', [366, 138], [384, 148], 13, 11, [32, 55], { melt: 0.014, run: 30 });
        // What its eyes lie in; the bags under them; its cheekbones, broad; its cheeks, long and a little hollow.
        pair('head', [390, 158], [396, 172], 24, 24, [30, 46], { melt: 0.016 }); pair('head', [366, 181], [374, 181], 6.5, 7, [21, 44], { melt: 0.007 }); pair('head', [372, 190], [380, 190], 9, 10, [24, 44], { melt: 0.012 });
        pair('head', [382, 192], [402, 182], 19, 22, [41, 49], { melt: 0.018 }); pair('head', [392, 212], [402, 238], 28, 27, [34, 34], { melt: 0.022 });
        // (Their hollows.)
        for (const s of SIDES) add('head', at([372, 165.5], 32 * s), at([354, 165], 33 * s), 11.6, 12, { cut: true, flat: 1.08, flatb: 1.3, melt: 0.008 });
        // The folds from its nostrils down round its mouth.
        pair('head', [358, 202], [356, 220], 9, 12, [30, 42], { melt: 0.006, run: 34 }); pair('smile±', [356, 220], [372, 244], 12, 10, [42, 49], { melt: 0.007, run: 34 }); pair('jaw', [378, 254], [382, 268], 9, 11, [44, 36], { melt: 0.012 });
        // Its nose: long, broad at its end, and hanging over its lip; its nostrils' wings; their holes.
        piece('head', [368, 154], [354, 172], 12, 15, undefined, { flat: 1.05, melt: 0.012, run: 32 }); piece('nose', [354, 172], [340, 190], 15, 19, undefined, { flat: 1.05, flatb: 1.1, melt: 0.012, run: 32 }); piece('nose1', [340, 190], [332, 205], 19, 20, undefined, { flat: 1.1, flatb: 1.12, melt: 0.01, run: 32 });
        pair('nose1', [346, 206], [352, 209], 11.5, 10, [17, 21], { melt: 0.007 });
        for (const s of SIDES) add('nose1', at([334, 222], 12 * s), at([345, 210], 14 * s), 6, 5, { cut: true, flat: 1.1, melt: 0.004 });
        // Its upper lip, long; its lips, soft; their corners; its jaw, its chin.
        piece('head', [372, 222], [370, 240], 30, 30, undefined, { flat: 1.2, flatb: 1.3, melt: 0.014 }); pair('head', [345, 242], [357, 238], 6, 5, [4, 30], { melt: 0.008 }); pair('smile±', [361, 236], [367, 239], 6, 6, [32, 38], { melt: 0.008 });
        piece('jaw', [376, 258], [374, 266], 28, 27, undefined, { flat: 1.3, flatb: 1.25, melt: 0.016 }); pair('jaw', [345, 252.5], [358, 250], 6.5, 5.5, [4, 29], { melt: 0.008 }); piece('jaw', [360, 273], [363, 280], 20, 18, undefined, { flat: 1.4, flatb: 1.35, melt: 0.01 });
        pair('jaw', [412, 240], [376, 268], 26, 20, [42, 20], { melt: 0.02 }); piece('head', [420, 240], [400, 262], 44, 26, undefined, { flat: 1.1, melt: 0.03 });   // and what hangs under it
        // Its ears: long, with a thick rim rolled over, a hollow, and a lobe that hangs.
        const RIM = drawn([[426, 154, 7, 74], [425, 138, 6.5, 86], [434, 123, 6.5, 97], [449, 121, 6.5, 104], [460, 135, 6.5, 107], [461, 156, 6, 104], [453, 176, 6.5, 97], [441, 192, 8.5, 88], [433, 200, 8, 80]], 20);
        for (const s of SIDES) {
            const g = s > 0 ? '+' : '-', P = (a, b, r, q, o, p, also) => piece(`ear${g}`, a, b, r, q, [o * s, p * s], { melt: 0.005, ...also });
            for (let i = 0; i + 1 < RIM.length; i++) { const [a, b] = [RIM[i], RIM[i + 1]]; P(a, b, a[2], b[2], a[3], b[3], { run: 40 + s }); }
            P([430, 150], [434, 186], 10, 10, 72, 76); for (const x of [436, 446]) P([x, 138], [x, 178], 9, 9, 84 + (x - 436) * 0.9, 82 + (x - 436) * 0.9, { melt: 0.008, flat: 0.6, flatb: 0.6 });
        }
    };
    /** What stands on it: its eyes and lids, its teeth, its tongue. */
    const stands = (t, of) => {
        for (const s of SIDES) { t.ball([eye.at[0] * s, eye.at[1], eye.at[2]], [eye.r, eye.r, eye.r], [0, 0, 0]); lids(t, s, { ...eye, way: [0.2, 0, 1], bone: of.head, rim: [0.05, 0.024, 0.018], skin: [0.125, 0.092, 0.07], tilt: -0.1, open: [0.4, 0.52], long: 1.2, reach: 1.45, thick: 0.1 }); }
        // Blunt old teeth, far apart, below; two above.
        M.teeth(t, horn, { of, r: 3.6, gums: [of.gum, of.gumj], root: 6, sharp: 0.35, color: () => [0.42, 0.34, 0.2], row: [[348, 7, 8], [352, 19, 7], [359, 28, 6]], below: [[349, 12, 8], [354, 23, 7]] });
        M.tongue(t, horn, { of, from: 388, to: 350, r: 9, color: () => [0.2, 0.045, 0.045] });
    };
    /** Its long hair (viewer/mane.js), of moss and lichen: parted along its crown and fallen to both sides; a beard from ear to ear, in two rows; its eyebrows. */
    const hair = (of) => {
        const unit = (v) => { const l = Math.hypot(...v); return v.map((e) => e / l); }, both = (f) => [f(1), f(-1)];
        const PART = drawn([[392, 85, 14], [404, 79, 11], [424, 73, 8], [446, 70, 8], [472, 73, 8], [496, 88, 10], [512, 112, 14], [520, 138, 16]], 15);
        const fall = (s) => PART.map(([x, y, o], i) => { const u = i / 15, back = Math.max(0, (u - 0.55) / 0.45); return { bones: [of.head, of.neck0, 0.5 * back ** 2], at: at([x, y], o * s), way: unit([s * (0.9 - 0.5 * back), -0.22 * (1 - back) - 0.3 * back, -0.45 * (1 - u) ** 2 - 0.75 * back]) /* (swept back from its brow: it is to be seen past) */, long: 0.36 + 0.2 * Math.min(1, 2.5 * u) ** 2 + 0.05 * Math.sin(5 * i + s), off: 0.02, out: unit([0.8 * s * (1 - 0.6 * back), 0.45, 0.2 * (1 - u) - 0.9 * back]) }; });
        const round = (rows, long, way) => { const half = drawn(rows, 10), all = [...half.map((r) => [...r, 1]), ...half.slice(0, -1).reverse().map((r) => [...r, -1])]; return all.map(([x, y, o, e, s], i) => ({ bones: [e > 0.5 ? of.head : of.jaw, e > 0.5 ? of.jaw : of.head, e > 0.5 ? 1 - e : e], at: at([x, y], o * s), way: unit(way(s * o / 60)), long: long(1 - Math.min(1, o / 60)) + 0.03 * Math.sin(4.1 * i), off: 0.05, out: unit([s * o / 60, -0.1, 1.05 - o / 60]) })); };
        // ([x, y, how far out, how much of it is its head's and not its jaw's].)
        const beard = round([[420, 196, 67, 1], [410, 226, 63, 0.6], [396, 250, 54, 0.1], [378, 268, 39, 0], [360, 281, 22, 0], [352, 284, 0, 0]], (u) => 0.2 + 0.2 * u, (o) => [0.35 * o, -0.75, 0.75 - 0.35 * Math.abs(o)]), chin = round([[404, 232, 60, 0.5], [388, 246, 51, 0], [366, 260, 40, 0], [347, 267, 20, 0], [341, 268, 0, 0]], (u) => 0.14 + 0.17 * u, (o) => [0.3 * o, -0.6, 0.85 - 0.4 * Math.abs(o)]);
        const brows = both((s) => drawn([[351, 150, 11], [349, 143, 21], [351, 138, 34], [361, 138, 47], [374, 145, 58]], 8).map(([x, y, o]) => ({ bones: [of[`brow${s > 0 ? '+' : '-'}`], of.head, 0], at: at([x, y], o * s), way: unit([s * (0.5 + 0.012 * o), 0.55 - 0.012 * o, 0.6]), long: 0.03, off: 0.002, out: [0.2 * s, 0.4, 0.9] })));
        return {
            sets: [...both((s) => ({ name: 'fall', hairs: 7000, locks: 90, spread: [0.03, 0.03], guides: fall(s) })), { name: 'beard', hairs: 8000, locks: 90, spread: [0.03, 0.05], guides: beard }, { name: 'chin', hairs: 5000, locks: 70, spread: [0.025, 0.03], guides: chin }, ...brows.map((guides) => ({ name: 'brow', hairs: 1800, locks: 40, spread: [0.008, 0.02], guides }))],
            meets: { fall: '^(head|neck0|chest|arm[+-]|ear[+-])$', beard: '^(jaw|head|neck0|chest|belly)$', chin: '^(jaw|chest|belly)$', brow: '^$' }, colour: [0.04, 0.043, 0.02], tip: [0.12, 0.108, 0.052],
        };
    };
    return { mouth: M, eye, build, stands, hair };
}
