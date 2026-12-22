// The stilt: from words alone (wonders.js: STILT), a gentle giant as tall as a house and nearly all of it legs, its neck hung forward, a long drooping face, ears that hang.
// Places are pixels of its side picture (draw/stilt_7.png). Its head hangs almost straight down there; it is built held further out (`hd`), so that its mouth runs along it, and is let hang as it moves.
// Its neck is longer than in that picture, a pipe that sinks from its withers and lifts again to its head (`NEAR`: how far its head is moved on by that).
// And its young one (`calf`), from the same numbers: its head larger for it and its face shorter, its eyes larger, its body slighter, its knees the knobblier. It is built as large as the other, and set down smaller (viewer/main.js: `stands`).
import { mouth } from "./jaw.js";
import { lids } from "./lids.js";
import { drawn, horn, measured } from "./measured.js";
import { pinna } from "./pinna.js";
const POLL = [262, 262], TURN = 0.62, SIDES = [1, -1], smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function made(calf) {
    const S = calf ? 1.2 : 1, SHORT = calf ? 0.72 : 1, c = Math.cos(TURN), s = Math.sin(TURN), NEAR = calf ? [-14, 2] : [-52, 10], HEAD = POLL.map((v, i) => v + NEAR[i]);
    const hd = ([x, y, ...r]) => { const [a, b] = [S * (x - POLL[0] + (calf ? -0.26 * Math.max(0, y - 340) * 0.3 : 0)), S * ((y > 340 ? 340 + SHORT * (y - 340) : y) - POLL[1])]; return [HEAD[0] + a * c - b * s, HEAD[1] + a * s + b * c, ...r.map((v) => S * v)]; };
    /** From where it is built back to its picture: what its coat is painted by. */
    const back = (X, Y) => { const a = (X - HEAD[0]) / S, b = (Y - HEAD[1]) / S, y = POLL[1] - a * s + b * c; return [POLL[0] + a * c + b * s, y > 340 ? 340 + (y - 340) / SHORT : y]; };
    const slim = (rows) => (calf ? rows.map(([x, y, r]) => [x, y, r * (x > 380 && x < 770 ? 0.84 : x < 380 ? 0.96 : 1.1)]) : rows), knobs = (rows) => (calf ? rows.map(([x, y, r]) => [x, y, y > 400 ? 1.2 * r : 0.9 * r]) : rows);
    const HINGE = hd([244, 366]), [hx, hy] = HEAD, far = (u) => hx + (405 - hx) * u;   // (so far along its neck, from its head to its withers)
    const TRUNK = drawn(slim([[hx - 6, hy, 43], [far(0.24), hy - 32, 46], [far(0.5), hy - 56, 53], [far(0.78), hy - 72, 71], [412, 200, 98], [470, 212, 119], [540, 219, 130], [600, 223, 123], [655, 219, 104], [710, 222, 89], [752, 232, 66], [782, 236, 36], [800, 240, 14], [815, 290, 8.5], [818, 360, 6.5], [814, 440, 5.5], [820, 520, 5]]), 170);
    const m = measured({
        K: 0.0055, x0: 590, ground: 1132, trunk: TRUNK, melts: 0.08, wide: slim([[hx - 6, 0, 35], [far(0.24), 0, 34], [far(0.5), 0, 38], [far(0.78), 0, 49], [412, 0, 74], [470, 0, 93], [540, 0, 104], [600, 0, 103], [655, 0, 90], [710, 0, 82], [752, 0, 62], [782, 0, 34], [800, 0, 14], [813, 0, 8.5], [815, 0, 6.5], [820, 0, 5]]).map(([x, , r]) => [x, r]),
        spine: { pelvis: [715, 205], loin: [620, 190], chest: [490, 195], neck0: [405, 190], neck1: [far(0.55), hy - 58], neck2: [far(0.24), hy - 33], head: HEAD, tail: [796, 232], tail1: [816, 310], tail2: [817, 385], tail3: [815, 460] },
        legs: {
            fore: { joints: [[436, 225], [470, 468], [458, 648], [432, 1088], [350, 1126]], out: [58, 66, 62, 60, 60], flat: [0.8, 0.9, 0.86, 1.05], rows: drawn(knobs([[436, 225, 50], [448, 300, 47], [461, 365, 33], [468, 415, 24], [471, 452, 24], [473, 474, 23.5], [473, 500, 18], [468, 540, 16], [462, 590, 14.5], [459, 626, 17.5], [457, 650, 20.5], [456, 676, 16.5], [452, 712, 11.5], [445, 850, 9.5], [438, 980, 9.5], [433, 1050, 12], [430, 1084, 15.5], [425, 1106, 15]]), 36) },
            hind: { joints: [[735, 240], [781, 480], [787, 678], [797, 1090], [718, 1126]], out: [56, 66, 62, 60, 60], flat: [0.76, 0.9, 0.86, 1.05], rows: drawn(knobs([[735, 240, 78], [742, 310, 64], [757, 380, 43], [773, 435, 27], [781, 462, 23.5], [785, 486, 23], [784, 512, 18], [783, 560, 14.5], [784, 620, 14.5], [786, 655, 19], [787, 680, 21.5], [787, 706, 16], [787, 744, 11], [790, 880, 9.5], [793, 1000, 9.5], [796, 1055, 12], [797, 1088, 15.5], [793, 1108, 15]]), 36) },
        },
        more: [['ear+', hd([228, 238]), 33 * S, 'head'], ['ear-', hd([228, 238]), -33 * S, 'head'], ['jaw', HINGE, 0, 'head']],
    });
    const { at, piece, pair, K } = m, frame = m.frame;
    const EYE = { at: at(hd([204, 324]), 29 * S), r: 13.5 * K * (calf ? 1.42 : 1) };
    const LINE = [[150, 527], [163, 511], [174, 494], [183, 476], [192, 456], [203, 434]].map(hd), run0 = LINE[5][0] - LINE[0][0];
    const M = mouth({ at, K, line: LINE, lips: [28, 31.5, 32.5, 32.5, 32, 31, 29.5, 27, 25.5, 25, 23.5, 23].map((o, j) => [LINE[0][0] + run0 * (j + 0.5) / 10, o * S]), hinge: HINGE, wide: 40 * S, gap: 4.4, meets: true, groove: 4 });   // (its cut three cells thick: thinner, and it comes out as a row of holes)
    const EAR = { foot: at(hd([228, 238]), 33 * S), way: [0.572, -0.818, -0.051], long: 172 * K * (calf ? 1.05 : 1), half: 29 * K * S };
    /** How far a place on its head is in under the hollow of its ear (0..1), and how far in its nostril: both dark. */
    const hollow = ([x, y, z]) => { const d = [Math.abs(x) - EAR.foot[0], y - EAR.foot[1], z - EAR.foot[2]], l = d[0] * EAR.way[0] + d[1] * EAR.way[1] + d[2] * EAR.way[2]; return smooth(-0.02, 0.05, l) * smooth(0.36 * EAR.long, 0.24 * EAR.long, l) * smooth(0.95 * EAR.half, 0.6 * EAR.half, Math.abs(d[2] - l * EAR.way[2])); };
    const NOSTRIL = [[151, 470, 26], [148, 481, 24.5], [154, 488, 28]].map(([x, y, o]) => at(hd([x, y]), o * S)), nostril = ([x, y, z]) => { let near = 9; for (let i = 0; i < 2; i++) { const [a, b] = [NOSTRIL[i], NOSTRIL[i + 1]], u = b.map((v, k) => v - a[k]), d = [Math.abs(x) - a[0], y - a[1], z - a[2]], t = Math.max(0, Math.min(1, (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2))); near = Math.min(near, Math.hypot(...d.map((v, k) => v - t * u[k]))); } return smooth(10.5 * K * S, 6.8 * K * S, near); };
    /** Its toes: three, long and thin for soft ground, spread, the middle one the longest, skin between them at their roots; and a stump behind. All of it stands on the ground: its soles are at 1131. */
    const FEET = [{ at: [792, 1112] }, { at: [424, 1110] }], toe = (leg, d, u, y) => { const f = FEET[leg.fore ? 1 : 0].at, a = 0.62 * d, l = u * (1 - 0.14 * Math.abs(d)); return at([f[0] - l * Math.cos(a), y], leg.side * 60 + l * Math.sin(a)); };
    const run = (bone, rows, n, also) => { const L = drawn(rows.map(hd), n); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; piece(bone, a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], ...also }); } };
    const both = (a, b, ra, rb, out, also) => pair('head', hd(a), hd(b), ra * S, rb * S, out.map((v) => v * S), also);
    // Its skull and long nose, arched a little; drawn in before its eyes; its muzzle deep, soft and round, no wider than its brow. Its cheek.
    run('head', [[250, 254, 42, 37], [226, 292, 41, 39], [207, 336, 35, 33], [190, 384, 30, 28], [175, 430, 28, 25], [162, 464, 27, 25.5], [153, 488, 23, 25], [148, 503, 15, 20]], 16, { melt: 0.05, run: 10 });
    run('head', [[256, 300, 34, 32], [246, 340, 31, 31], [226, 378, 23, 24], [207, 414, 16, 20]], 7, { melt: 0.05, run: 11 });
    // Its upper lip hangs over the lower, full and parted in its middle; its jaw, slim, and its chin.
    run('head', [[187, 434, 11, 21], [176, 462, 12, 24], [166, 484, 13, 25.5], [156, 502, 12, 24], [149, 513, 9, 17]], 8, { melt: 0.03, run: 12 });
    run('jaw', [[250, 366, 15, 24], [234, 400, 14, 21], [220, 426, 13, 19], [208, 450, 13, 21], [197, 474, 13, 23], [186, 495, 13, 22], [176, 510, 10, 17], [170, 517, 7, 12]], 12, { melt: 0.03, run: 14 });
    both([212, 296], [190, 312], 9, 8, [30, 28], { melt: 0.05 }); both([238, 256], [229, 240], 13, 9, [27, 31], { melt: 0.06 });   // the ledge over its eyes; what its ears hang from
    both([216, 352], [240, 372], 12, 13, [23, 24], { melt: 0.05 });   // the round of its cheek
    both([158, 462], [147, 490], 9, 9, [19, 19], { melt: 0.03 }); for (const q of SIDES) { m.add('head', at(hd([151, 470]), 26 * S * q), at(hd([148, 481]), 24.5 * S * q), 2.6, 4.4, { cut: true, melt: 0.012 }); m.add('head', at(hd([148, 481]), 24.5 * S * q), at(hd([154, 488]), 28 * S * q), 4.4, 2.6, { cut: true, melt: 0.012 }); }   // its nostrils: a comma each, open to its sides
    // Its throat, slack; its breast, its shoulder blades high by its neck, the muscle of its upper arm; its haunches, the points of its hips and its seat.
    const B = calf ? 0.82 : 1; piece('neck2', [far(0.2), hy + 14], [far(0.5), hy - 18], 24 * B, 27 * B, undefined, { flat: 0.8, melt: 0.07 }); piece('neck0', [far(0.62), hy - 22], [390, 256], 28 * B, 42 * B, undefined, { flat: 0.8, melt: 0.08 }); piece('chest', [380, 258], [424, calf ? 280 : 296], 42 * B, 46 * B, undefined, { flat: 1.15, melt: 0.08 });
    pair('chest', calf ? [448, 132] : [448, 114], [432, 240], 27 * B, 42 * B, [30, 60], { flat: 0.55, melt: 0.07 }); pair('chest', [486, 230], [468, 316], 54 * B, 38 * B, [64, 62], { flat: 0.6, melt: 0.09 });
    pair('pelvis', [690, calf ? 188 : 176], [728, 250], 50 * B, 60 * B, [40, 56], { flat: 0.7, melt: 0.15 }); pair('loin', [656, 270], [704, 322], 42 * B, 36 * B, [58, 60], { flat: 0.6, melt: 0.16 });
    pair('pelvis', [664, calf ? 150 : 140], [684, calf ? 168 : 158], 17, 20, [52 * B, 60 * B], { melt: 0.09 }); pair('pelvis', [764, 196], [779, 214], 17, 12, [30, 26], { melt: 0.07 });
    // (The row of its spine: it is not a fat animal. Its ribs are too low for its cells: skin.bk has them.)
    for (let i = 0; i < 11; i++) { const x = 470 + 25 * i, r = TRUNK.reduce((b, q) => (Math.abs(q[0] - x) < Math.abs(b[0] - x) && q[1] < 260 ? q : b)); piece(i < 3 ? 'chest' : i < 8 ? 'loin' : 'pelvis', [x - 5, r[1] - r[2] + 4], [x + 5, r[1] - r[2] + 4], 9, 9, undefined, { melt: 0.045 }); }
    piece('tail3', [819, 506], [824, 540], 6, 9, undefined, { melt: 0.02 }); piece('tail3', [824, 540], [828, 572], 9, 3, undefined, { melt: 0.01 });   // its tail's tuft
    const G = calf ? 1.15 : 1; for (const [n, leg] of frame.legs.entries()) {
        const f = FEET[leg.fore ? 1 : 0].at, side = (v) => [v * leg.side, v * leg.side], X = leg.fore ? (y) => 457 - 25 * (y - 650) / 436 : (y) => 787 + 10 * (y - 680) / 408, y0 = leg.fore ? 664 : 694;
        // (Down behind each shank the cord that lifts its foot, a groove between the two; over each knob the cap of its knee before, the point of its joint behind.)
        const cord = drawn([[X(y0) + 15, y0, 9], [X(y0 + 60) + 15.5, y0 + 60, 6], [X(y0 + 220) + 14.5, y0 + 220, 5.2], [X(1010) + 14, 1010, 5.4], [X(1076) + 13, 1076, 8]], 10); for (let i = 0; i + 1 < cord.length; i++) piece(`leg${n}.2`, cord[i], cord[i + 1], cord[i][2] * G, cord[i + 1][2] * G, side(61), { melt: 0.008, run: 80 + n });
        const T = leg.fore ? [[470, 464], [457, 650]] : [[783, 478], [787, 678]]; for (const [k, [x, y]] of T.entries()) { piece(`leg${n}.${k}`, [x - 9 * G, y - 9], [x - 8 * G, y + 8], 14 * G, 13 * G, side(64), { flat: 0.9, melt: 0.025 }); piece(`leg${n}.${k}`, [x + 12 * G, y - 14], [x + 12 * G, y + 2], 8 * G, 11 * G, side(63), { melt: 0.025 }); }
        for (const [i, d] of [0, 1, -1].entries()) { const also = { melt: 0.016, run: 50 + 4 * n + i }; for (const [u, v, y, w, a, b] of [[-10, 26, 1117.5, 1121, 13.5, 10.5], [26, 50, 1121, 1122, 10.5, 9.4], [50, 70, 1122, 1123.8, 9.4, 7.4], [70, 92, 1123.8, 1125.4, 7.4, 5.8]]) m.add(`leg${n}.3`, toe(leg, d, u, y), toe(leg, d, v, w), a * G, b * G, also); }
        for (const d of [-0.62, -0.34, 0.34, 0.62]) m.add(`leg${n}.3`, toe(leg, d, 4, 1115), toe(leg, d, 38, 1124), 8, 4, { melt: 0.02 });
        // (Its heel: a pad under its shank, flat to the ground, and the stump behind.)
        piece(`leg${n}.3`, [f[0] + 2, 1106], [f[0] + 3, 1117], 15, 14, side(60), { flat: 1.15, melt: 0.02 }); piece(`leg${n}.3`, [f[0] + 4, 1108], [f[0] + 25, 1123.5], 12, 7.5, side(60), { melt: 0.02 });
    }
    // (How wide its ear's roll is, so far along it (0..1, of its length), as pinna.js has it: that much of its head is cut away there, or it would stand up in the hollow of the ear.)
    const rolled = (t) => EAR.half * Math.sin(Math.PI * (0.07 + 0.93 * t) ** 0.865) ** 0.775;
    for (const q of SIDES) for (const [a, b] of [[0, 0.1], [0.1, 0.22], [0.22, 0.4]]) { const on = (t) => EAR.foot.map((v, k) => (k ? 1 : q) * (v + EAR.way[k] * EAR.long * t)); m.add('head', on(a), on(b), (rolled(a) + 0.006) / K, (rolled(b) + 0.006) / K, { cut: true, melt: 0.014 }); }
    /** Its neck and back bend all along, not at a line across them: which of their bones each place goes with, shared over nearly half of each bone's length to either side of a joint. */
    // (But about the roots of its ears its nape goes with its head, as they do: or it folds up into their hollows whenever its head turns.)
    const HELD = [EAR.foot, EAR.foot.map((v, k) => v + 0.3 * EAR.long * EAR.way[k])], byEar = (x, y, z) => { const p = [Math.abs(x), y, z], u = HELD[1].map((v, k) => v - HELD[0][k]), d = p.map((v, k) => v - HELD[0][k]), t = Math.max(0, Math.min(1, (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2))); return smooth(7 * EAR.half, 0.9 * EAR.half,Math.hypot(...d.map((v, k) => v - t * u[k]))); };
    const ALONG = ['pelvis', 'loin', 'chest', 'neck0', 'neck1', 'neck2'], bends = (body) => {
        const { skin, mesh } = body, Q = mesh.positions, W = Float32Array.from(skin.boneWeights), B = Uint32Array.from(skin.boneIndices), own = ALONG.map((b) => frame.of[b]), J = own.map((b) => frame.at[b][2]);
        const half = J.map((z, i) => (i ? 0.44 * Math.min(z - J[i - 1], (J[i + 1] ?? frame.at[frame.of.head][2]) - z) : 0));
        for (let i = 0; i < Q.length / 3; i++) {
            const z = Q[3 * i + 2], rest = []; let mine = 0; for (let k = 0; k < 4; k++) if (W[4 * i + k]) { if (own.includes(B[4 * i + k])) mine += W[4 * i + k]; else rest.push([B[4 * i + k], W[4 * i + k]]); } if (mine < 0.02) continue;
            const near = mine * byEar(Q[3 * i], Q[3 * i + 1], z); if (near > 0) { mine -= near; const h = rest.find(([b]) => b === frame.of.head); if (h) h[1] += near; else rest.push([frame.of.head, near]); }
            const past = J.map((z0, j) => (j ? smooth(z0 - half[j], z0 + half[j], z) : 1)), all = [...rest, ...own.map((b, j) => [b, mine * (past[j] - (past[j + 1] ?? 0))])].filter(([, w]) => w > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = all.reduce((s, [, w]) => s + w, 0);
            for (let k = 0; k < 4; k++) { W[4 * i + k] = (all[k]?.[1] ?? 0) / sum; B[4 * i + k] = all[k]?.[0] ?? 0; }
        }
        const inverse = new Float32Array(16 * frame.at.length); for (const [i, p] of frame.at.entries()) { for (const d of [0, 5, 10, 15]) inverse[16 * i + d] = 1; for (const j of [0, 1, 2]) inverse[16 * i + 12 + j] = -p[j]; }
        return { ...body, skin: new bro.rigging.SkinData({ boneWeights: W, boneIndices: B, inverseBindMatrices: inverse, boneCount: frame.at.length }) };
    };
    const parts = m.parts, opts = {
        melt: 0.035, share: 0.12,
        more: (t) => {
            const { of } = frame, E = EYE, way = [0.93, 0.02, 0.36], HIDE = calf ? [0.07, 0.075, 0.1] : [0.032, 0.036, 0.054];
            for (const q of SIDES) t.ball([E.at[0] * q, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]);
            // (Heavy lids, the upper half way down over it.)
            const open = calf ? [0.5, 0.6] : [0.36, 0.52];
            for (const q of SIDES) lids(t, q, { at: E.at, r: E.r, way, bone: of.head, rim: [0.007, 0.006, 0.007], skin: HIDE, tilt: 0.42, open, long: 1.28, reach: 1.45, thick: 0.08 });
            const ear = pinna(t, frame); for (const side of SIDES) ear({ side, way: [side * EAR.way[0], EAR.way[1], EAR.way[2]], wide: [side * 0.12, 0.1, 0.95], long: EAR.long, half: EAR.half, cup: 0.11, point: 0.45, root: 0.04, stem: 0.07, curl: -0.14, ridge: 0.07, hairy: 0.9, inner: (u, v) => [0.075, 0.055, 0.07].map((w) => w * (0.4 + 0.6 * Math.abs(u)) * (1 - 0.45 * smooth(0.5, 1, v))), outer: 'coat' });
            M.tongue(t, horn, { of, from: hd([195, 458])[0], to: hd([176, 503])[0], r: 7.5, sinks: 1.3, color: () => [0.2, 0.085, 0.1] });
            // Its nails: narrow, dark, worn.
            for (const [n, leg] of frame.legs.entries()) for (const d of [0, 1, -1]) horn(t, [toe(leg, d, 78, 1123), toe(leg, d, 91, 1122.5), toe(leg, d, 101, 1124.5), toe(leg, d, 108, 1128.5)], 4.9 * K * G, { bone: of[`leg${n}.3`], color: (u) => [0.05, 0.045, 0.045].map((v) => v * (1 + 1.2 * u)), sharp: 0.55, flat: 1.15, across: [Math.cos(0.62 * d), 0, Math.sin(0.62 * d) * leg.side], U: 10, V: 12 });
        },
    };
    /** Where its lips' edges and its nostrils are: evened as it is worn (viewer/wear.js), for they step with the cells they were cut from. */
    const nose = [at(hd([148, 480]), 25 * S), 20 * K * S], evens = ([x, y, z], on) => (on(/^(head|jaw)$/) < 0.5 ? 0 : Math.max(smooth(0.06, 0.03, Math.abs(y - M.lip(z))) * smooth(at(hd([210, 420]))[2], at(hd([200, 440]))[2], z), 0.8 * smooth(1.2 * nose[1], 0.8 * nose[1], Math.hypot(Math.abs(x) - nose[0][0], y - nose[0][1], z - nose[0][2]))));
    return { frame, eye: EYE, mouth: M, back, hd, calf, evens, bends, hollow, nostril, head: HEAD, parts: () => [...parts, ...M.cuts], opts };
}
export const STILT = made(false), STILTLING = made(true);
