// Its coat, by where it grows: how long each hair is, which way it is combed, and what colour it is along its length.
// Over its back and flanks every guard hair is pale at its root, black below its end and white at its end: together they
// are grey, and where the coat parts its pale depth is seen. Its legs, throat and belly are black; its face is white, with
// a black stripe from beside its nose over each eye and ear.
import { V, clamp, smooth } from '../../bodies/vec.js';
import { mottle } from '../../bodies/noise.js';
import { EYE, HINGE, inward } from './body.js';
export const WHITE = [0.70, 0.665, 0.585], CREAM = [0.56, 0.485, 0.370], BLACK = [0.017, 0.0135, 0.0115], BROWN = [0.050, 0.034, 0.024], GREY = [0.30, 0.275, 0.240];
const along = (L, z) => { if (z >= L[0][0]) return L[0][1]; for (let i = 0; i + 1 < L.length; i++) if (z >= L[i + 1][0]) { const t = smooth(L[i + 1][0], L[i][0], z); return L[i + 1][1] + (L[i][1] - L[i + 1][1]) * t; } return L.at(-1)[1]; };
/** The middle of its stripe round its head (rad from its crown), its half width (m), and the axis its head's sections are taken round, all by z. */
const STRIPE = [[0.398, 1.22], [0.380, 1.02], [0.362, 0.86], [0.344, 0.82], [0.300, 0.80], [0.250, 0.86], [0.180, 0.95]], HALF = [[0.398, 0.0030], [0.380, 0.0056], [0.362, 0.0082], [0.344, 0.0112], [0.300, 0.0150], [0.250, 0.0200], [0.180, 0.0260]], AXIS = [[0.400, 0.1885], [0.350, 0.1900], [0.290, 0.1930], [0.180, 0.1900]];
/** 1 in its mouth, where nothing grows. */
export const inMouth = (as, n, name) => { const p = inward(as), X = Math.abs(p[0]); if (p[2] < HINGE[2] + 0.010) return 0; if (name === 'jaw') return smooth(0.05, 0.45, n[1]) * smooth(0.0145, 0.0115, X - 0.12 * Math.max(0, 0.36 - p[2])); return smooth(-0.35, -0.75, n[1]) * smooth(0.1810, 0.1790, p[1]) * smooth(0.0110, 0.0080, X - 0.10 * Math.max(0, 0.39 - p[2])) * smooth(0.4035, 0.4000, p[2]); };

/** p: where (as made), n: how its skin faces, name: its bone -> { long, way, lift, root, tip, band: how plainly it is banded, wide, draw: how much its locks draw together, mess, under: the share of soft short hairs } */
export function groom(as, n, name) {
    const p = inward(as), [x, y, z] = p, X = Math.abs(x), S = Math.sign(x) || 1, W = mottle(17 * x + 3, 17 * y, 17 * z), w = mottle(61 * x + 9, 61 * y, 61 * z), leg = name.startsWith('leg') || /^(arm|ham)/.test(name), tail = name.startsWith('tail');
    if (tail && z < -0.262) { const t = clamp((-0.255 - z) / 0.12); return { long: (0.050 + 0.018 * t) * (1 + 0.2 * w), way: [0.25 * x / 0.02, -0.55, -1], lift: 0.42, root: CREAM, tip: V.mix(WHITE, CREAM, 0.35), band: 0.25 * (1 - t), wide: 1.1, draw: 0.7, mess: 1, under: 0.15 }; }
    // Trunk: laid back from its neck over its rump, hanging down its flanks, longest there and over its haunches.
    const neck = smooth(0.06, 0.20, z), low = smooth(0.150, 0.105, y) * (1 - 0.6 * neck), rump = smooth(-0.06, -0.20, z), side = clamp(X / 0.09);
    let long = 0.050 + 0.014 * rump + 0.012 * smooth(0.20, 0.14, y) - 0.016 * neck - 0.012 * low, way = V.unit([0.22 * S * side, -0.38 * side - 0.55 * smooth(0.20, 0.13, y), -1]), lift = 0.30 + 0.06 * rump, root = CREAM, tip = WHITE, band = 1, wide = 1, draw = 0.72, mess = 1, under = 0.30;
    // Black under it: from its throat over its breast to its belly, and down its legs, ragged where the grey hangs over it.
    const line = 0.138 + 0.012 * W + 0.006 * w + 0.040 * smooth(0.10, 0.20, z) * smooth(0.075, 0.02, X), dark = Math.max(smooth(line + 0.012, line - 0.012, y), 0); let black = dark; tip = V.mix(tip, GREY, 0.16 + 0.12 * W);
    if (name.startsWith('leg')) {
        const fore = z > -0.03, top = fore ? 0.170 : 0.150, down = smooth(top, top - 0.055, y); black = Math.max(black, smooth(line + 0.016, line - 0.012, y)); long += (0.0125 - long) * smooth(top, 0.070, y); if (y < 0.034) long = 0.0078; lift += (0.24 - lift) * down; way = V.mix(way, [0.10 * S, -1, -0.30], down); if (y < 0.026) way = V.mix([0, -0.35, 1], way, smooth(0.018, 0.026, y)); wide -= 0.35 * down; draw -= 0.35 * down; mess -= 0.4 * down; under = 0.2;
    }
    band *= 1 - black; tip = V.mix(tip, V.mix(BLACK, BROWN, 0.35 + 0.5 * W), black); root = V.mix(root, V.mix(BROWN, BLACK, 0.4), black);
    // Its head and the front of its neck.
    const head = smooth(0.205, 0.275, z) * (leg ? 0 : 1); if (head > 0) {
        const f = face(p, n, name, w, W); const m = (a, b) => a + (b - a) * head; return { long: m(long, f.long), way: V.mix(way, V.unit(f.way), head), lift: m(lift, f.lift), root: V.mix(root, f.root, head), tip: V.mix(tip, f.tip, head), band: band * (1 - smooth(0.0, 0.75, head)), wide: m(wide, f.wide), draw: m(draw, f.draw), mess: m(mess, f.mess), under: m(under, 0.12), stripe: f.stripe };
    }
    return { long: long * (1 + 0.22 * w), way, lift, root, tip, band, wide, draw, mess, under };
}
function face(p, n, name, w, W) {
    const [x, y, z] = p, X = Math.abs(x), S = Math.sign(x) || 1, yc = along(AXIS, z), R = Math.hypot(X, y - yc), round = Math.atan2(X, y - yc), jaw = name === 'jaw', fine = mottle(330 * x + 5, 200 * y, 75 * z);
    const off = Math.abs(round - along(STRIPE, z)) * R - along(HALF, z) + 0.0022 * w + 0.0011 * fine, stripe = jaw ? 0 : smooth(0.0013, -0.0013, off) * smooth(0.4030, 0.3950, z), chin = Math.max(jaw ? smooth(0.03, 0.010, V.len(V.sub(p, HINGE)) - 0.030) * 0 + 1 : 0, smooth(0.172, 0.160, y + 0.004 * w) * smooth(0.330, 0.300, z), smooth(2.25, 2.6, round + 0.2 * W) * smooth(0.335, 0.30, z));
    const back = smooth(0.375, 0.290, z), cheek = smooth(0.330, 0.285, z) * smooth(0.90, 1.35, round) * (1 - 0.4 * chin);
    let tip = V.mix(WHITE, CREAM, 0.10 + 0.16 * W + 0.20 * smooth(0.375, 0.40, z)), root = V.mix(CREAM, WHITE, 0.5); const lay = Math.max(stripe, 0.96 * chin); tip = V.mix(tip, V.mix(BLACK, BROWN, 0.12), lay); root = V.mix(root, BLACK, lay);
    if (jaw) { const fore = smooth(0.030, 0.085, z - HINGE[2]); tip = V.mix(tip, CREAM, 0.35 * fore * smooth(-0.2, 0.3, n[1])); }
    const long = 0.0042 + 0.0060 * back + 0.0150 * cheek + 0.0080 * smooth(0.31, 0.26, z) + 0.0040 * (jaw ? smooth(0.37, 0.32, z) : 0);
    // Combed back from its nose, round its eyes, out and down over its cheeks.
    let way = V.unit([x * 1.1, (y - 0.192) * 0.9, z - 0.440]); way = V.add(way, [0.55 * S * cheek, -0.60 * cheek, 0]); if (jaw || chin > 0.5) way = V.add(way, [0, -0.25, -0.5]);
    const e = Math.hypot(X - EYE.at[0], y - EYE.at[1], z - EYE.at[2]), near = smooth(0.022, 0.010, e); way = V.add(way, V.mul(V.unit([S * (X - EYE.at[0]), y - EYE.at[1], (z - EYE.at[2]) * 0.5]), 0.55 * near));
    return { long: long * (1 - 0.50 * near) * (1 + 0.22 * w), way, lift: 0.13 + 0.10 * back + 0.10 * cheek, tip, root, wide: 0.30 + 0.24 * back + 0.20 * cheek, draw: 0.20 + 0.40 * cheek, mess: 0.24 + 0.22 * back + 0.35 * cheek, stripe: lay };
}
