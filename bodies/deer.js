// Red deer, life size, 1.1 m at their withers: a hind, a stag in his rut, whose neck is as deep as his chest, and a fawn two weeks old. From words alone (deers.js), and built to what the pictures measure
// (draw/hind_side_3.png, _front_3, _face). Places are pixels of her side picture, cut to 920 x 860 from its (320, 40). The fawn is hers with its parts at a fawn's sizes (young.js).
import { drawn, horn, measured } from "./measured.js";
import { mouth } from "./jaw.js";
import { lids } from "./lids.js";
import { nose } from "./nose.js";
import { pinna } from "./pinna.js";
import { young } from "./young.js";
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, mix = (a, b, t) => a + (b - a) * t;
const GROWN = 0.0019, HINGE = [172, 134];
// 62 cm at its withers: its head half as big again for it as hers, most of that its skull, and its muzzle short; its trunk short and slight; its shanks long, its knees and its fetlocks as thick as they will be.
const SMALL = young({
    K: [GROWN, 0.001], x0: 549, ground: 820, trunk: { long: 0.8, high: 0.76, thick: 0.7, wide: 0.68, neck: 1, back: 292, tall: 1.12 },
    legs: { from: 470, high: 1.24, fore: [322, 412], hind: [790, 312], ahead: 0.95, wide: [0.78, 0.92], thick: (y) => mix(0.9, 1.15, Math.exp(-(((y - 612) / 34) ** 2)) + Math.exp(-(((y - 572) / 26) ** 2)) * 0.6 + Math.exp(-(((y - 766) / 22) ** 2))) },
    head: { at: [177.2, 82.3], skull: 1.3, muzzle: 1, wide: [1.32, 1.1], from: 132, over: 55 },
});
// Neck and trunk: [x, y, half as thick].
const HERS = [[203, 112, 35], [210, 152, 42], [217, 192, 46], [231, 234, 52], [256, 272, 61], [293, 306, 78], [338, 331, 99], [385, 360, 117], [430, 366, 123], [500, 369, 117], [560, 367, 111], [620, 362, 109], [680, 351, 105], [730, 342, 95], [780, 334, 80], [820, 334, 59], [850, 336, 36], [866, 334, 18]];
const HIS = [[203, 112, 37], [212, 154, 50], [222, 196, 62], [238, 238, 74], [262, 276, 86], [296, 310, 98], [338, 335, 112], [385, 360, 124], [430, 367, 129], [500, 368, 119], [560, 363, 109], [620, 357, 104], [680, 348, 101], [730, 341, 94], [780, 334, 80], [820, 334, 59], [850, 336, 36], [866, 334, 18]];
function deer(kind) {
    const his = kind === 'stag', G = kind === 'fawn' ? SMALL : null, K = G?.K ?? GROWN, size = K / GROWN, EYE_R = G ? 0.0165 : 0.0182;
    const n = his ? 1.28 : 1, b = his ? 1.04 : 1, WIDE = [[203, 33], [212, 35 * n], [222, 37 * n], [256, 42 * n], [293, 52 * n], [338, 68 * (1 + 0.6 * (n - 1))], [385, 83 * b], [430, 92 * b], [500, 102], [560, 106], [620, 105], [680, 99], [730, 90], [780, 76], [820, 55], [850, 32], [866, 16]];
    const about = {
        K, x0: 549, ground: 820, trunk: drawn(his ? HIS : HERS, 110), wide: WIDE,
        // (The joint its head turns on, where his antlers and the stars of him are set from: 1.4017 m up, 0.7064 before its middle.)
        spine: { pelvis: [773, 294], loin: [593, 294], chest: [402, 320], neck0: [333, 300], neck1: [262, 262], neck2: [220, 186], head: [177.2, 82.3], tail: [852, 302] },
        legs: {
            fore: { joints: [[322, 412], [410, 470], [374, 608], [358, 766], [326, 814]], out: [58, 62, 50, 48, 48], flat: [0.7, 0.82, 0.96, 1.05], rows: drawn([[326, 416, 27], [372, 445, 38], [398, 475, 37], [387, 510, 28.5], [382, 550, 21.5], [376, 590, 17], [374, 610, 16.5], [372, 635, 11.5], [369, 690, 8.4], [364, 740, 8.8], [358, 766, 11.4], [348, 786, 8.8], [341, 801, 9]], 30) },
            hind: { joints: [[790, 312], [716, 440], [868, 572], [873, 768], [841, 814]], out: [50, 66, 54, 51, 52], flat: [0.6, 0.78, 0.84, 1.05], rows: drawn([[790, 312, 66], [772, 360, 68], [750, 405, 60], [742, 440, 50], [764, 475, 41], [797, 508, 31], [832, 540, 22], [858, 562, 17.5], [869, 585, 16], [872, 618, 12], [873, 690, 9.2], [873, 742, 9.8], [873, 767, 12], [864, 786, 9], [856, 801, 9]], 34) },
        },
        more: [...[1, -1].map((s) => [s > 0 ? 'ear+' : 'ear-', G ? [187, 69] : [190, 62], (G ? 23 : 25) * s, 'head']), ['jaw', HINGE, 0, 'head']],
    };
    const M0 = measured(G ? G.measures(about) : about), m = G ? G.hands(M0) : { ...M0, part: (bone, a, b, ra, rb, oa, ob, also) => M0.add(bone, M0.at(a, oa), M0.at(b, ob), ra, rb, also) };
    const { at, part, piece, pair } = m, frame = m.frame, H = { melt: 0.016 }, wide = (r, p) => (G ? G.thick(r, p, 'head') : r);
    const along = (rows, N, run) => { const L = drawn(rows, N); for (let i = 0; i + 1 < L.length; i++) { const [a, c] = [L[i], L[i + 1]]; piece('head', a, c, a[2], c[2], undefined, { flat: a[3], flatb: c[3], ...H, run }); } };
    // Its skull, its brow to its nose: a long wedge; under it its cheeks, and the bar of its jaw.
    along([[198, 92, 34, 0.98], [178, 85, 36.5, 1.02], [152, 92, 34, 1.08], [126, 108, 28.5, 1], [102, 121, 25, 0.9], [78, 134, 22, 0.88], [56, 145, 19, 0.98], [41, 151, 15, 1.12]], 18, 12);
    along([[181, 127, 35, 0.94], [160, 138, 31, 0.9], [135, 146, 25, 0.84], [106, 151, 17, 0.95]], 9, 13);
    piece('jaw', [104, 160], [76, 168], 13, 9.5, undefined, { flat: 1.15, melt: 0.012, run: 14 }); piece('jaw', [76, 168], [50, 169], 9.5, 8.5, undefined, { flat: 1.55, melt: 0.01, run: 14 });
    pair('head', [160, 70], [140, 78], 8, 7, [31, 30], { melt: 0.014 });                     // over its eyes
    pair('head', [150, 108], [112, 128], 6, 4, [34, 22], { melt: 0.014 });                   // the ridge of its cheek
    pair('head', [190, 70], [192, 60], 13, 10.5, [20, 23], { melt: 0.014 });                 // what its ears stand on
    pair('head', [42, 143], [36, 152], 7.5, 7, [10.5, 10.5], { melt: 0.008 });               // its nostrils' wings, and the holes of them
    const M = mouth({ at: (p, o) => at(p, o, 'head'), K, line: [[33, 162], [46, 163.5], [62, 163], [80, 159.5]], hinge: HINGE, wide: G ? 39 : 34, gap: 2.6, meets: true });
    const NOSE = nose({ from: at([54, 150], 0, 'head'), bone: frame.of.head, lip: M.lip, close: M.drawn, edge: [[-28, 19], [-14, 26], [-6, 50], [2, 73], [9, 79], [18, 74], [28, 60], [38, 40], [46, 6]], holes: [[29, 5, 6.5], [41, 11, 6], [53, 10, 4], [62, 3, 1.8]], deep: 0.013 * size ** 0.5 });
    const muzzle = m.parts.filter((p) => p.bone === frame.of.head && Math.max(p.a[2], p.b[2]) > at([84, 0], 0, 'head')[2]); for (const s of [1, -1]) for (const [a, b, r] of NOSE.cuts([11 * K, 29 * K])) m.add('head', [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r / K, r / K, { cut: true, melt: 0.003 });
    if (his) pair('head', [172, 60], [174, 48], 12, 10, [17, 18], { melt: 0.012 });          // what his antlers stand on
    if (G) piece('head', [184, 76], [160, 78], 33, 30, undefined, { flat: 1.02, melt: 0.03 });   // a fawn's round brow
    // What moves it: its shoulder blades, its breast, what is behind its upper arms; its haunches, the bones of its hips; the fold of its flank.
    pair('chest', [430, 288], [342, 404], 22, 30, [46, 52], { flat: 0.75, melt: 0.04, mid: 33 * K }); pair('chest', [312, 408], [345, 468], 24, 22, [20, 30], { melt: 0.035 }); pair('chest', [446, 392], [412, 462], 36, 31, [58, 59], { flat: 0.66, melt: 0.035, mid: 40 * K });
    pair('pelvis', [760, 306], [820, 338], 36, 40, [42, 42], { flat: 0.85, melt: 0.035, mid: 43 * K }); pair('pelvis', [826, 336], [824, 412], 38, 28, [34, 42], { flat: 0.85, melt: 0.035, mid: 38 * K }); pair('pelvis', [716, 276], [728, 288], 9, 10, [46, 52], { melt: 0.03 });
    pair('loin', [690, 398], [728, 430], 26, 24, [58, 62], { flat: 0.5, melt: 0.045 });
    for (const [l, leg] of frame.legs.entries()) {
        const s = leg.side, add = (k, p, q, ra, rb, o, also) => part(`leg${l}.${k}`, p, q, ra, rb, o[0] * s, o[1] * s, also);
        if (leg.fore) { add(1, [396, 486], [384, 560], 22, 12, [64, 55], { flat: 0.8, melt: 0.02, mid: 23 * K }); add(1, [406, 478], [413, 464], 13, 11, [60, 60], { melt: 0.02 }); add(2, [383, 606], [379, 628], 8, 6, [50, 50], { melt: 0.014 }); continue; }
        // (Its thigh's two great muscles; the cord to its heel, and the heel.)
        add(0, [766, 336], [734, 428], 38, 20, [56, 66], { flat: 0.6, melt: 0.04, mid: 40 * K }); add(0, [806, 356], [786, 462], 32, 16, [54, 60], { flat: 0.55, melt: 0.04, mid: 36 * K }); add(1, [758, 452], [834, 528], 24, 11, [64, 55], { flat: 0.75, melt: 0.035, mid: 26 * K });
        add(1, [822, 490], [880, 550], 9, 6.5, [55, 52], { melt: 0.016 }); add(2, [884, 551], [872, 582], 9, 10, [52, 52], { melt: 0.014 });
    }
    // Its tail: short, flat, hung from its rump.
    const T = drawn([[846, 296, 13], [861, 306, 12], [873, 330, 11], [878, 356, 8.5], [879, 374, 5]], 8); for (let i = 0; i < 8; i++) piece('tail', T[i], T[i + 1], T[i][2], T[i + 1][2], undefined, { flat: 1.5, melt: 0.012, run: 15 });
    const eye = { at: at([150.5, 90.5], G ? 36.8 : 36.6), r: EYE_R }, of = frame.of;
    const opts = {
        melt: 0.012 * size, share: 0.06 * size,
        more(t) {
            NOSE.lay(t, G ? G.parts(muzzle) : muzzle, { melt: 0.012 * size, share: 0.06 * size });
            for (const s of [-1, 1]) {
                t.ball([eye.at[0] * s, eye.at[1], eye.at[2]], [eye.r, eye.r, eye.r], [0, 0, 0]);
                lids(t, s, { ...eye, way: [0.88, 0.02, 0.47], bone: of.head, rim: [0.007, 0.005, 0.0045], skin: [0.11, 0.07, 0.042], tilt: 0.3, open: G ? [0.6, 0.6] : [0.48, 0.5], long: 1.35, thick: 0.07 });
                // (Long lashes, from under its upper lid.)
                const f = [-0.47 * s, 0, 0.88], o = [0.88 * s, 0, 0.47], lid = G ? 0.12 : 0;
                for (let i = 0; i < 15; i++) { const u = i / 14 - 0.45, p = (far, up) => [0, 1, 2].map((k) => eye.at[k] * (k ? 1 : s) - f[k] * eye.r * 1.5 * u * (1 + 0.3 * (far - 1)) + o[k] * eye.r * far * Math.sqrt(1 - 1.7 * u * u) + (k === 1 ? eye.r * (up + lid) : 0)); horn(t, [p(1.04, 0.5 - 0.9 * u * u + 0.25 * u), p(1.35, 0.52 - 0.9 * u * u + 0.25 * u), p(1.62, 0.42 - 0.8 * u * u + 0.25 * u)], 0.00055, { bone: of.head, color: () => [0.008, 0.006, 0.005], sharp: 0.6, U: 5, V: 4 }); }
            }
            const e = G ? 0.79 : 1, ear = pinna(t, frame); for (const side of [-1, 1]) ear({ side, way: [side * 0.6, 0.74, -0.2], wide: [side * 0.5, -0.3, -0.62], long: 0.19 * e, half: 0.046 * e, cup: 0.036 * e, point: 0.72, stem: 0.08, root: 0.18, curl: 0.05, inner: (u) => [0.3, 0.215, 0.15].map((v) => v * (0.5 + 0.7 * Math.abs(u))), outer: 'coat' });
            for (const [l, leg] of frame.legs.entries()) for (const c of [-1, 1]) claw(t, leg, l, c);
            M.tongue(t, horn, { of, from: 90, to: 50, r: 4.2, color: () => [0.2, 0.06, 0.055] });
            // (It has none above, before: a hard pad they bite on.)
            M.teeth(t, horn, { of, r: 1.9, root: 2.4, sharp: 0.35, color: () => [0.36, 0.32, 0.23], row: [], below: [[41, 1.7, 3.4], [42, 5, 3.4], [44, 8, 3], [47, 10.5, 2.6]] });
        },
    };
    /** One of a hoof's two: a slanted cup of horn, round before and open behind; and the small one high behind it, that comes to the ground only in mud. */
    function claw({ vertex, sheet }, leg, l, c) {
        const dx = leg.fore ? 0 : 515, mid = (leg.fore ? 48 : 52) * leg.side, bone = of[`leg${l}.3`], U = 22, put = (p, o) => at(p, o, 'leg');
        const rows = [[798, 333, 350, 3.5], [800, 329.5, 353, 6.4], [805, 325.5, 355.5, 8], [812, 321, 357.5, 8.8], [818.5, 317, 358.5, 9], [819.8, 319, 357.5, 8.2], [819.4, 331, 348, 3]];
        const P = rows.map(([y, toe, heel, wide]) => Array.from({ length: U + 1 }, (_, i) => { const a = i / U * 2 * Math.PI, x = Math.cos(a), half = (heel - toe) / 2, p = (toe + heel) / 2 - half * Math.sign(x) * Math.abs(x) ** (x > 0 ? 1.15 : 0.8), ahead = (350 - p) / 33; return put([p + dx, y], mid + c * (7.6 + 2.2 * Math.max(0, ahead)) + wide * Math.sin(a) * (1 - 0.35 * Math.max(0, ahead) ** 2)); }));
        const sub = (a, d) => a.map((v, k) => v - d[k]), mine = put([340 + dx, 811], mid + c * 8);
        sheet(P.map((row, j) => row.map((p, i) => {
            const r = sub(row[i === U ? 1 : i + 1], row[i === 0 ? U - 1 : i - 1]), d = sub(P[Math.min(P.length - 1, j + 1)][i], P[Math.max(0, j - 1)][i]); let v = unit([r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]]); if (v[0] * (p[0] - mine[0]) + v[1] * (p[1] - mine[1]) + v[2] * (p[2] - mine[2]) < 0) v = v.map((x) => -x);
            const u = Math.max(0, (rows[j][0] - 798) / 22); return vertex(p, v, [0.016 + 0.02 * u, 0.013 + 0.015 * u, 0.011 + 0.011 * u], 0, bone);
        })), true);
        const heel = leg.fore ? [364, 779] : [880, 780]; horn({ vertex, sheet }, [put(heel, mid + c * 6), put([heel[0] + 5, heel[1] + 4], mid + c * 8), put([heel[0] + 7, heel[1] + 12], mid + c * 8.5)], 5 * K, { bone, color: () => [0.018, 0.014, 0.012], sharp: 0.5, U: 8, V: 10 });
    }
    return { frame, parts: () => (G ? G.parts([...m.parts, ...M.cuts]) : [...m.parts, ...M.cuts]), opts, mouth: M, nose: NOSE, eye, grown: G?.grown };
}
export const HIND = deer('hind'), STAG = deer('stag'), FAWN = deer('fawn');
