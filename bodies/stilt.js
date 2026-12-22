// The stilt: from words alone (wonders.js: STILT), a gentle giant as tall as a house and nearly all of it legs, its neck hung forward, a long drooping face, ears that hang.
// Places are pixels of its side picture (draw/stilt_7.png). Its head hangs almost straight down there; it is built held further out (`hd`), so that its mouth runs along it, and is let hang as it moves.
// And its young one (`calf`), from the same numbers: its head larger for it and its face shorter, its eyes larger, its body slighter, its knees the knobblier. It is built as large as the other, and set down smaller (viewer/main.js: `stands`).
import { mouth } from "./jaw.js";
import { lids } from "./lids.js";
import { drawn, horn, measured } from "./measured.js";
import { pinna } from "./pinna.js";
const POLL = [262, 262], TURN = 0.62, SIDES = [1, -1];
function made(calf) {
    const S = calf ? 1.26 : 1, SHORT = calf ? 0.7 : 1, c = Math.cos(TURN), s = Math.sin(TURN);
    const hd = ([x, y, ...r]) => { const [a, b] = [S * (x - POLL[0] + (calf ? -0.26 * Math.max(0, y - 340) * 0.3 : 0)), S * ((y > 340 ? 340 + SHORT * (y - 340) : y) - POLL[1])]; return [POLL[0] + a * c - b * s, POLL[1] + a * s + b * c, ...r.map((v) => S * v)]; };
    /** From where it is built back to its picture: what its coat is painted by. */
    const back = (X, Y) => { const a = (X - POLL[0]) / S, b = (Y - POLL[1]) / S, y = POLL[1] - a * s + b * c; return [POLL[0] + a * c + b * s, y > 340 ? 340 + (y - 340) / SHORT : y]; };
    const slim = (rows) => (calf ? rows.map(([x, y, r]) => [x, y, r * (x > 380 && x < 770 ? 0.84 : x < 380 ? 0.88 : 1.1)]) : rows), knobs = (rows) => (calf ? rows.map(([x, y, r]) => [x, y, y > 400 ? 1.2 * r : 0.9 * r]) : rows);
    const HINGE = hd([244, 366]);
    const TRUNK = drawn(slim([[256, 262, 50], [300, 222, 62], [350, 198, 80], [410, 198, 104], [470, 214, 121], [540, 221, 133], [600, 225, 127], [660, 220, 108], [710, 224, 90], [752, 234, 64], [782, 236, 34], [800, 240, 14], [815, 290, 8.5], [818, 360, 6.5], [814, 440, 5.5], [820, 520, 5]]), 170);
    const m = measured({
        K: 0.0055, x0: 590, ground: 1132, trunk: TRUNK, melts: 0.08, wide: slim([[256, 0, 42], [300, 0, 46], [350, 0, 58], [410, 0, 82], [470, 0, 98], [540, 0, 108], [600, 0, 108], [660, 0, 98], [710, 0, 86], [752, 0, 62], [782, 0, 34], [800, 0, 14], [813, 0, 8.5], [815, 0, 6.5], [820, 0, 5]]).map(([x, , r]) => [x, r]),
        spine: { pelvis: [715, 205], loin: [620, 190], chest: [490, 195], neck0: [405, 190], neck1: [340, 195], neck2: [296, 222], head: POLL, tail: [796, 232], tail1: [816, 310], tail2: [817, 385], tail3: [815, 460] },
        legs: {
            fore: { joints: [[436, 225], [470, 468], [458, 648], [432, 1088], [350, 1126]], out: [58, 66, 62, 60, 60], flat: [0.85, 0.95, 1, 1.1], rows: drawn(knobs([[436, 225, 50], [448, 300, 48], [462, 370, 32], [471, 425, 21], [472, 452, 22], [474, 472, 23], [473, 495, 18], [468, 540, 15], [462, 590, 14.5], [459, 626, 18], [458, 650, 21], [456, 670, 17], [453, 700, 13], [445, 850, 11.5], [438, 980, 11], [433, 1060, 12.5], [430, 1090, 15], [424, 1108, 16]]), 36) },
            hind: { joints: [[735, 240], [781, 480], [787, 678], [797, 1090], [718, 1126]], out: [56, 66, 62, 60, 60], flat: [0.8, 0.95, 1, 1.1], rows: drawn(knobs([[735, 240, 78], [742, 310, 64], [757, 380, 42], [774, 440, 25], [782, 465, 22], [785, 484, 23], [784, 510, 18], [783, 560, 14.5], [784, 620, 15], [786, 655, 19], [787, 680, 22], [787, 702, 17], [787, 740, 12.5], [790, 880, 11], [793, 1000, 10.5], [796, 1065, 12.5], [797, 1092, 15], [792, 1110, 16]]), 36) },
        },
        more: [['ear+', hd([222, 238]), 36 * S, 'head'], ['ear-', hd([222, 238]), -36 * S, 'head'], ['jaw', HINGE, 0, 'head']],
    });
    const { at, piece, pair, K } = m, frame = m.frame;
    const EYE = { at: at(hd([201, 326]), 30.5 * S), r: 16 * K * (calf ? 1.5 : 1) };
    const M = mouth({ at, K, line: [[152, 522], [164, 508], [174, 492], [183, 474], [192, 454], [202, 436]].map(hd), hinge: HINGE, wide: 60 * S, gap: 4, meets: true, groove: 4 });   // (its cut three cells thick: thinner, and it comes out as a row of holes)
    /** Its toes: three, long and flat, the middle one the longest, and a stump behind. */
    const FEET = [{ at: [792, 1112] }, { at: [424, 1110] }], toe = (leg, d, u, y) => { const f = FEET[leg.fore ? 1 : 0].at, a = 0.42 * d, l = u * (1 - 0.12 * Math.abs(d)); return at([f[0] - l * Math.cos(a), y], leg.side * 60 + l * Math.sin(a)); };
    const run = (bone, rows, n, also) => { const L = drawn(rows.map(hd), n); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; piece(bone, a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], ...also }); } };
    const both = (a, b, ra, rb, out, also) => pair('head', hd(a), hd(b), ra * S, rb * S, out.map((v) => v * S), also);
    // Its skull and long nose; its muzzle, wide and soft at its end; its cheek.
    run('head', [[250, 252, 44, 40], [226, 292, 42, 43], [206, 336, 36, 38], [192, 384, 29, 31], [176, 430, 24, 33], [160, 464, 20, 40], [154, 486, 16, 38]], 14, { melt: 0.05, run: 10 });
    run('head', [[256, 300, 34, 34], [246, 340, 30, 33], [226, 378, 22, 28], [206, 412, 16, 24]], 7, { melt: 0.05, run: 11 });
    // Its upper lip hangs over the lower a little; its jaw, slim, and its chin.
    run('head', [[186, 436, 12, 34], [174, 462, 11, 41], [163, 482, 11, 43], [154, 496, 10, 38], [147, 503, 8, 28]], 8, { melt: 0.03, run: 12 });
    run('jaw', [[250, 366, 15, 26], [234, 400, 14, 25], [220, 426, 14, 28], [208, 450, 15, 34], [198, 474, 15, 38], [187, 494, 14, 38], [176, 508, 11, 30], [169, 515, 8, 22]], 12, { melt: 0.03, run: 14 });
    both([210, 300], [188, 316], 9, 8, [32, 31], { melt: 0.05 }); both([232, 256], [221, calf ? 232 : 222], calf ? 14 : 19, calf ? 9 : 15, [28, calf ? 34 : 36], { melt: 0.09 });   // over its eyes; what its ears hang from
    both([150, 478], [146, 494], 10, 9, [24, 24], { melt: 0.03 }); for (const q of SIDES) m.add('head', at(hd([143, 480]), 27 * S * q), at(hd([140, 494]), 22 * S * q), 7, 5, { cut: true, melt: 0.01 });   // its nostrils
    // Its throat, slack; its breast, its shoulder blades high by its neck, the muscle of its upper arm; its haunches.
    const B = calf ? 0.82 : 1; piece('neck2', [290, 270], [330, 262], 30 * B, 36 * B, undefined, { flat: 0.9, melt: 0.07 }); piece('chest', [372, 262], [420, calf ? 280 : 300], 42 * B, 50 * B, undefined, { flat: 1.2, melt: 0.08 });
    pair('chest', calf ? [452, 136] : [452, 120], [430, 240], 36 * B, 46 * B, [32, 62], { flat: 0.6, melt: 0.1 }); pair('chest', [486, 230], [470, 310], 56 * B, 40 * B, [66, 62], { flat: 0.6, melt: 0.09 });
    pair('pelvis', [690, calf ? 188 : 176], [728, 250], 50 * B, 60 * B, [40, 56], { flat: 0.7, melt: 0.2 }); pair('loin', [650, 270], [702, 320], 46 * B, 36 * B, [60, 60], { flat: 0.6, melt: 0.2 });
    piece('tail3', [819, 506], [824, 540], 6, 9, undefined, { melt: 0.02 }); piece('tail3', [824, 540], [828, 572], 9, 3, undefined, { melt: 0.01 });   // its tail's tuft
    for (const [n, leg] of frame.legs.entries()) for (const [i, d] of [0, 1, -1].entries()) { const also = { melt: 0.02, run: 50 + 4 * n + i }; m.add(`leg${n}.3`, toe(leg, d, -10, 1108), toe(leg, d, 40, 1119), 14, 11.5, also); m.add(`leg${n}.3`, toe(leg, d, 40, 1119), toe(leg, d, 84, 1122), 11.5, 9, also); }
    for (const [n, leg] of frame.legs.entries()) { const f = FEET[leg.fore ? 1 : 0].at; piece(`leg${n}.3`, [f[0] + 4, 1104], [f[0] + 18, 1119], 13, 12, [60 * leg.side, 60 * leg.side], { melt: 0.02 }); }
    const parts = m.parts, opts = {
        melt: 0.035, share: 0.12,
        more: (t) => {
            const { of } = frame, NAVY = calf ? [0.06, 0.085, 0.16] : [0.03, 0.045, 0.1];
            for (const q of SIDES) t.ball([EYE.at[0] * q, EYE.at[1], EYE.at[2]], [EYE.r, EYE.r, EYE.r], [0, 0, 0]);
            for (const q of SIDES) lids(t, q, { at: EYE.at, r: EYE.r, way: [0.93, 0.02, 0.36], bone: of.head, rim: [0.02, 0.012, 0.014], skin: [0.16, 0.12, 0.17], tilt: 0.5, open: [0.5, 0.62], long: 1.3, reach: 1.5, thick: 0.06 });
            const ear = pinna(t, frame); for (const side of SIDES) ear({ side, way: [side * 0.62, -0.74, 0], wide: [side * 0.1, 0.1, 0.95], long: 165 * K * (calf ? 1.15 : 1), half: 31 * K * S, cup: 0.1, point: 0.3, root: 0.05, stem: 0.06, curl: -0.08, hairy: 0.4, inner: (u) => [0.46, 0.2, 0.19].map((v) => v * (0.55 + 0.5 * Math.abs(u))), outer: 'coat' });
            M.tongue(t, horn, { of, from: hd([206, 440])[0], to: hd([188, 494])[0], r: 13, color: () => [0.36, 0.13, 0.14] });
        },
    };
    return { frame, eye: EYE, mouth: M, back, calf, parts: () => [...parts, ...M.cuts], opts };
}
export const STILT = made(false), STILTLING = made(true);
