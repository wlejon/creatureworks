// The tor: from words alone (wonders.js: TOR), a shy heavy beast of the moors that can be taken for a boulder, and would like to be.
// Places are pixels of its side picture (draw/tor_11.png). Its dome is one hood of stone on one bone (`loin`), laid over it as a surface of its own, with its seams pressed into it; its body is slighter than it looks and hangs inside, so that the dome comes down to the ground all round when it lies down, with its legs and its head drawn in (act.js: `draw`).
import { mouth } from "../../bodies/jaw.js";
import { lids } from "../../bodies/lids.js";
import { drawn, horn, measured, table } from "../../bodies/measured.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
const HINGE = [250, 660], SIDES = [1, -1], mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TRUNK = drawn([[318, 596, 108], [360, 586, 118], [420, 572, 126], [500, 562, 130], [640, 558, 130], [800, 558, 130], [900, 564, 122], [960, 576, 102], [1006, 600, 66], [1034, 626, 34], [1052, 644, 16], [1062, 656, 7]], 26);
const m = measured({
    K: 0.00235, x0: 690, ground: 826, melts: 0.05, trunk: TRUNK, wide: [[318, 118], [360, 128], [420, 152], [500, 188], [640, 214], [800, 216], [900, 196], [960, 160], [1006, 108], [1034, 46], [1052, 18], [1062, 7]],
    spine: { pelvis: [960, 560], loin: [740, 550], chest: [560, 556], neck0: [450, 572], neck1: [378, 584], head: [318, 588], tail: [1022, 614], tail1: [1046, 638] },
    legs: {
        fore: { joints: [[484, 570], [530, 668], [476, 762], [462, 794], [402, 820]], out: [122, 158, 194, 198, 198], flat: [0.95, 1, 1, 1.1], rows: drawn([[484, 572, 66], [508, 630, 66], [510, 686, 68], [484, 740, 62], [468, 772, 54], [460, 796, 30]], 14) },
        hind: { joints: [[970, 576], [916, 668], [976, 762], [964, 794], [904, 820]], out: [112, 150, 194, 198, 198], flat: [0.95, 1, 1, 1.1], rows: drawn([[970, 578, 70], [944, 636, 68], [946, 690, 66], [966, 742, 59], [968, 772, 53], [962, 796, 30]], 14) },
    },
    more: [['ear+', [262, 540], 94, 'head'], ['ear-', [262, 540], -94, 'head'], ['jaw', HINGE, 0, 'head']],
});
const { at, piece, pair, K } = m;
export const TOR = m.frame;
export const TOR_EYE = { at: at([196, 602], 89), r: 26 * K };
const M = mouth({ at, K, line: [[96, 688], [110, 693], [128, 695], [146, 694], [162, 690], [178, 683]], hinge: HINGE, wide: 70, gap: 2.4, meets: true, groove: 5 });
export const TOR_MOUTH = M;
// Its dome along its length (pixels x): how high its rim is, its top over that, and half its width there.
const RIM = [[238, 482], [300, 516], [380, 574], [470, 630], [560, 664], [680, 688], [800, 694], [900, 688], [980, 680], [1050, 668], [1100, 652], [1126, 634]];
const TOP = drawn([[238, 452], [262, 412], [300, 376], [345, 334], [400, 292], [470, 250], [560, 214], [680, 192], [800, 204], [900, 240], [980, 290], [1040, 352], [1085, 428], [1112, 500], [1126, 548]], 60), WIDE = drawn([[238, 74], [262, 128], [300, 174], [345, 210], [400, 242], [470, 272], [560, 297], [680, 312], [800, 312], [900, 300], [980, 272], [1040, 232], [1085, 176], [1112, 112], [1126, 50]], 60);
const rim = (x) => table(RIM, x), top = (x) => table(TOP, x), wide = (x) => table(WIDE, x), ROUND = 0.86;
/** A place on the dome: how far along it (pixel x), and how far round from its top (0) to its rim (1; -1 on its right); `up` (pixels) off it. */
const dome = (x, u, up = 0) => { const a = u * Math.PI / 2, h = rim(x) - top(x), w = wide(x), sw = Math.sign(a) * Math.abs(Math.sin(a)) ** ROUND, c = Math.max(0, Math.cos(a)) ** ROUND; return at([x, rim(x) - (h + up) * c], (w + up) * sw); };
// Its slabs, in rows round it from its top down: where each row ends (u), and where it is cut across (x), no cut over another.
const ROWS = [{ u: 0.3, cuts: [330, 445, 590, 740, 880, 1000] }, { u: 0.71, cuts: [300, 385, 510, 665, 822, 960, 1060] }, { u: 9, cuts: [280, 345, 420, 500, 590, 680, 770, 862, 952, 1030, 1092] }];
/** Which slab a place on the dome is on, and how far it is from the nearest seam (pixels). */
function slab(x, u) {
    const v = Math.abs(u), round = 1.35 * (wide(x) + rim(x) - top(x)) / 1.7, waves = 0.022 * Math.sin(0.021 * x) + 0.012 * Math.sin(0.05 * x + 1), row = v < ROWS[0].u + waves ? 0 : v < ROWS[1].u + waves ? 1 : 2, bent = x + 14 * Math.sin(5 * v + 0.011 * x) + 5 * Math.sin(17 * u + 0.03 * x);
    let seam = Math.min(...[ROWS[0].u, ROWS[1].u].map((q) => round * Math.abs(v - q - waves))), i = 0; for (const [k, q] of ROWS[row].cuts.entries()) { seam = Math.min(seam, Math.abs(bent - q)); if (bent > q) i = k + 1; }
    return { seam, which: 20 * row + i + (u < 0 && row ? 100 : 0) };
}
/** The same, of a place (m) on it: and `u`, how far round it is. Null where there is no dome. */
export function slabs([x, y, z]) {
    const X = 690 - z / K, Y = 826 - y / K, O = x / K; if (X < 226 || X > 1136) return null;
    const c = Math.max(0, (rim(X) - Y) / (rim(X) - top(X))), s = Math.abs(O) / wide(X), u = Math.sign(O || 1) * Math.atan2(s ** (1 / ROUND), c ** (1 / ROUND)) / (Math.PI / 2);
    return { ...slab(X, u), u };
}
const hash = (n) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
/** How far the stone stands out there (pixels): down into its seams, each slab a little swollen, none quite as high as the next, and worn. */
const stands = (x, u) => { const { seam, which } = slab(x, u), h = hash(which); return -17 + 17 * smooth(1, 13, seam) + (5 + 5 * h) * smooth(6, 70, seam) + 7 * (hash(which + 7) - 0.5) * smooth(4, 16, seam) + 2.2 * Math.sin(0.06 * x + 9 * u + 6 * h) * Math.sin(13 * u - 0.03 * x); };
/** It, as one sheet: from under its rim on one side, over, and in under the other. */
function hood({ vertex, sheet }, bone) {
    const N = 250, U = 190, IN = 5, rows = [];
    for (let j = 0; j <= N; j++) {
        const f = j / N, x = mix(238, 1126, f + 0.06 * Math.sin(2 * Math.PI * f) * -1), lip = smooth(0, 0.02, f) * smooth(1, 0.975, f), row = [];
        // (Its hips and its shoulders are set well in under it: folded, its legs would else come out through the stone.)
        // (Its rim: rolled, 22 thick, and in under by as much as is ever seen. At its two ends it is closed.)
        for (let i = -IN; i <= U + IN; i++) {
            const out = i < 0 ? -i : i > U ? i - U : 0, side = i < U / 2 ? 1 : -1, u = out ? side : 1 - 2 * i / U, near = 1 - smooth(0.86, 1, Math.abs(u));
            if (!out) { row.push(dome(x, u, lip * (stands(x, u) + 6 * (1 - near)) - 12 * (1 - lip))); continue; }
            const a = out / IN, P = dome(x, side * (a < 0.6 ? 1 : 1 - 0.35 * (a - 0.6) / 0.4), lip * (6 - 34 * smooth(0, 0.6, a)) - 12 * (1 - lip)); P[1] -= lip * 13 * Math.sin(Math.PI * Math.min(1, a / 0.6)) * K; row.push(P);
        }
        rows.push(row);
    }
    const sub = (a, b) => a.map((v, i) => v - b[i]);
    sheet(rows.map((row, j) => row.map((p, i) => {
        const a = sub(row[Math.min(row.length - 1, i + 1)], row[Math.max(0, i - 1)]), b = sub(rows[Math.min(N, j + 1)][i], rows[Math.max(0, j - 1)][i]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1;
        return vertex(p, n.map((v) => -v / l), [0.3, 0.3, 0.28], 0, bone);
    })), true);
}
const FLESH = (() => {
    const run = (bone, rows, n, also) => { const L = drawn(rows, n); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; piece(bone, a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], ...also }); } };
    // Its head: round as a loaf, its brow running down into a broad soft nose; its cheeks full.
    run('head', [[322, 590, 104, 112], [280, 592, 108, 122], [240, 598, 96, 118], [200, 608, 78, 100], [164, 624, 60, 80], [134, 638, 47, 62], [112, 646, 38, 50], [100, 650, 30, 42]], 12, { melt: 0.03, run: 10 });
    pair('head', [250, 650], [196, 660], 42, 28, [74, 56], { melt: 0.04 }); pair('head', [216, 572], [184, 584], 11, 9, [84, 80], { melt: 0.02 });   // its cheeks; its brows
    piece('head', [114, 630], [100, 646], 28, 28, undefined, { flat: 1.5, melt: 0.02 });
    for (const s of SIDES) { m.add('head', at([72, 648], 22 * s), at([102, 652], 17 * s), 10, 7, { cut: true, melt: 0.006 }); piece('head', [100, 634], [88, 652], 12, 11, [26 * s, 27 * s], { melt: 0.012 }); }
    // Its lips, full, the upper over the lower; its jaw; its chin.
    run('head', [[214, 662, 20, 88], [180, 671, 17, 72], [150, 679, 14, 56], [124, 680, 12, 43], [104, 676, 11, 32]], 8, { melt: 0.016, run: 12 });
    run('jaw', [[276, 672, 44, 100], [240, 686, 36, 92], [200, 700, 24, 74], [164, 709, 17, 55], [134, 710, 14, 41], [114, 706, 11, 29]], 12, { melt: 0.02, run: 14 });
    pair('head', [272, 560], [262, 540], 26, 12, [84, 92], { melt: 0.03 });                                                                                            // what its ears stand on
    // The folds of its neck and its throat: skin for more neck than it shows.
    for (const [x, y, r, w, b] of [[352, 590, 120, 132, 'neck1'], [384, 588, 124, 142, 'neck1'], [418, 584, 128, 152, 'neck0'], [452, 580, 132, 162, 'neck0']]) piece(b, [x, y], [x + 9, y], r, r, undefined, { flat: w / r, melt: 0.012 });
    // Its toes: four and blunt, each a stone of a nail before a fold of skin.
    for (const [n, leg] of TOR.legs.entries()) { const [x, o] = leg.fore ? [452, 198] : [954, 198], place = (d, u, h) => { const a = 0.4 * d; return at([x - u * Math.cos(a), h], leg.side * (o + 6 * d + u * Math.sin(a))); }; for (const [i, d] of [-1.5, -0.5, 0.5, 1.5].entries()) m.add(`leg${n}.3`, place(d, 16, 798), place(d, 50 - 3 * Math.abs(d), 806), 23, 20, { melt: 0.008, run: 50 + 4 * n + i }); piece(`leg${n}.3`, [x + 8, 800], [x - 16, 802], 25, 25, [o * leg.side, o * leg.side], { flat: 2.1, melt: 0.014 }); }
    return m.parts;
})();
export const torParts = () => [...FLESH, ...M.cuts];
export const torOpts = {
    melt: 0.016, share: 0.07,
    more: (t) => {
        const { of } = TOR, E = TOR_EYE;
        for (const s of SIDES) t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]);
        for (const s of SIDES) lids(t, s, { at: E.at, r: E.r, way: [0.84, 0.04, 0.54], bone: of.head, rim: [0.02, 0.013, 0.01], skin: [0.17, 0.11, 0.075], tilt: 0.16, open: [0.62, 0.72], long: 1.2, reach: 1.5, thick: 0.07 });
        const ear = pinna(t, TOR); for (const side of SIDES) ear({ side, way: [side * 0.88, 0.46, -0.1], wide: [side * -0.2, 0.5, 0.8], long: 66 * K, half: 34 * K, cup: 0.04, point: 0, inner: (u) => [0.2, 0.1, 0.075].map((v) => v * (0.5 + 0.6 * Math.abs(u))), outer: [0.17, 0.112, 0.07] });
        hood(t, of.loin);
        M.tongue(t, horn, { of, from: 236, to: 112, r: 14, color: () => [0.42, 0.14, 0.13] });
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...TOR_MOUTH.hang({ frame: TOR, ...skinned(TOR, torParts(), { ...torOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: TOR_MOUTH, stiff: 'loin', mid: 0, tips: {}, look: [1.0, 0.5] });
