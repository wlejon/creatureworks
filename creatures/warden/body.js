// The warden: a thing of armour and blades that was set to stand guard, and nobody has told it to stop.
// Under it all a lean dark body of sinew, deep in the chest and narrow in the loin; over that, plates of glazed shell lined with gilt (armour.js), those of its back and its flanks each on a bone of its own so that they lift;
// four long legs in greaves, that stand on points of black glass; two arms that are sickles; a tail with a glaive at its end; a helm with no face but a band of glass (skin.bk).
// Places are pixels of a drawing from its left side, 2.6 mm each: x back from its nose, y down.
import { drawn, horn, measured, table } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
import { slab, blade, ground, lay, rooted, collar, sub, ease, SHELL, SMOKE, BLADE, GILT } from "./armour.js";
const K = 0.0026, mix = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI, { sin, cos, max, min, abs, PI } = Math;
const TRUNK = [...drawn([[356, 240, 15], [374, 256, 16], [398, 275, 18], [424, 293, 25], [450, 314, 39], [486, 339, 54], [527, 354, 57], [577, 362, 46], [632, 366, 32], [692, 364, 27], [747, 356, 31], [790, 350, 35], [820, 347, 25]], 32), ...drawn([[836, 346, 14], [880, 350, 10.5], [930, 372, 8.5], [975, 410, 7.5], [1010, 460, 6.5], [1035, 520, 5]], 14)];
const WIDE = [[356, 14], [398, 16], [424, 23], [450, 36], [486, 46], [527, 46], [577, 36], [632, 25], [692, 22], [747, 29], [790, 33], [820, 23], [836, 14], [880, 10], [1035, 5]];
/** How its trunk lies at x: its middle, half its height and its breadth there, and the way up from it. (That turns evenly from place to place: where it jumped, a plate laid by it had a step in it.) */
const UP = TRUNK.map((_, i) => { const a = TRUNK[max(0, i - 1)], b = TRUNK[min(TRUNK.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
const top = (x) => { let i = 0; while (i < TRUNK.length - 2 && TRUNK[i + 1][0] < x) i++; const [a, b] = [TRUNK[i], TRUNK[i + 1]], t = max(0, min(1, (x - a[0]) / (b[0] - a[0]))); return { y: mix(a[1], b[1], t), r: mix(a[2], b[2], t), w: table(WIDE, x), up: UP[i].map((v, k) => mix(v, UP[i + 1][k], t)) }; };

export const PLATES = 11, FLANKS = 4;
/** Its plates down its back: [x of its hinge, how long, how far round it goes (rad), how high its blade stands]. */
const BACK = [[430, 74, 1.12, 26], [464, 88, 1.2, 46], [506, 88, 1.2, 62], [549, 80, 1.22, 58], [588, 72, 1.25, 46], [624, 68, 1.28, 35], [659, 66, 1.3, 28], [693, 66, 1.3, 25], [727, 68, 1.3, 25], [761, 70, 1.28, 24], [796, 66, 1.2, 19]];
/** Its flanks' bones, where each hinges: its pauldron, two of its ribs, the guard of its hip. */
const SIDE = [[492, 330], [552, 336], [592, 340], [782, 338]];
const holder = (x) => (x < 440 ? 'neck0' : x < 625 ? 'chest' : x < 735 ? 'loin' : 'pelvis');
const ARM = [[448, 340, 44], [474, 470, 62], [350, 392, 60]];
const FORE = { joints: [[520, 372], [548, 490], [500, 668], [479, 852], [456, 936]], out: [37, 53, 59, 53, 58] }, HIND = { joints: [[796, 366], [770, 496], [884, 664], [870, 852], [848, 936]], out: [34, 50, 58, 52, 57] };   // (bowed out at the knee, and in again over its foot: straight, it stood as on stilts)
const m = measured({
    K, x0: 660, ground: 938, trunk: TRUNK, wide: WIDE, melts: 0.03,
    spine: { pelvis: [790, 350], loin: [690, 365], chest: [560, 356], neck0: [440, 310], neck1: [412, 288], neck2: [382, 264], head: [352, 236], tail: [836, 346], tail1: [884, 352], tail2: [932, 373], tail3: [975, 410], tail4: [1010, 460] },
    // (What of its legs is seen between its armour: cords, and a knuckle at each joint. Its shins and feet are the armour's.)
    legs: {
        fore: { ...FORE, flat: [0.75, 0.9, 0.95, 1], rows: drawn([[520, 372, 32], [533, 420, 27], [545, 466, 16], [549, 492, 15], [540, 530, 13], [522, 590, 10], [506, 645, 9], [499, 668, 11.5], [496, 692, 8], [488, 760, 6], [482, 820, 5.5], [479, 850, 8], [475, 870, 6], [472, 885, 8.5], [469, 900, 5]], 28) },
        hind: { ...HIND, flat: [0.75, 0.9, 0.95, 1], rows: drawn([[796, 366, 36], [786, 420, 31], [774, 474, 18], [772, 498, 16], [796, 534, 15], [838, 598, 11], [874, 648, 9], [885, 666, 12], [883, 694, 8], [878, 760, 6], [872, 820, 5.5], [870, 850, 8], [866, 870, 6], [863, 885, 8.5], [859, 900, 5]], 28) },
    },
    more: [['ear+', [378, 216], 30, 'head'], ['ear-', [378, 216], -30, 'head'],
        ...[1, -1].flatMap((s) => [0, 1, 2].map((k) => [`arm${s > 0 ? '+' : '-'}${k}`, ARM[k], ARM[k][2] * s, k ? `arm${s > 0 ? '+' : '-'}${k - 1}` : 'chest'])),
        ...BACK.map(([x], k) => { const o = top(x); return [`plate${k}`, [x + o.up[0] * o.r, o.y + o.up[1] * o.r], 0, holder(x)]; }),
        ...[1, -1].flatMap((s) => SIDE.map(([x, y], k) => [`flank${s > 0 ? '+' : '-'}${k}`, [x, y - 16], (table(WIDE, x) + 6) * s, holder(x)]))],
});
const { at, piece, pair } = m;
export const WARDEN = m.frame;
const FLESH = (() => {
    // Its arms under their shell; the cords at its neck; its haunches, and the muscles its arms and its fore legs hang from.
    for (const s of [1, -1]) {
        const n = (k) => `arm${s > 0 ? '+' : '-'}${k}`, L = drawn([[448, 340, 27, 42], [460, 400, 19, 52], [471, 452, 12, 60], [474, 472, 14, 62]], 8), F = drawn([[474, 470, 14, 62], [452, 446, 15, 62], [410, 422, 11, 61], [368, 402, 8.5, 60], [350, 392, 12, 60]], 10);
        for (const [R, k] of [[L, 0], [F, 1]]) for (let i = 0; i + 1 < R.length; i++) piece(n(k), R[i], R[i + 1], R[i][2], R[i + 1][2], [R[i][3] * s, R[i + 1][3] * s], { melt: 0.006, run: 20 + 2 * k + (s > 0 ? 1 : 0) });
    }
    piece('head', [352, 236], [346, 226], 20, 24, undefined, { melt: 0.01 });
    pair('neck1', [366, 262], [432, 328], 5, 8, [10, 24], { melt: 0.006 }); pair('neck1', [366, 240], [440, 292], 4, 6, [12, 20], { melt: 0.006 });
    pair('pelvis', [770, 345], [802, 376], 27, 29, [18, 28], { melt: 0.03 }); pair('chest', [498, 344], [524, 376], 28, 28, [26, 32], { melt: 0.03 });
    return m.parts;
})();
export const wardenParts = () => FLESH;

// Its helm, in its own measure (m from its middle, up and ahead): [up, half as wide, how far ahead, how far behind]. Long, its brow over its glass, drawn down to a prow.
const HELM = drawn([[0.132, 0, 0, 0.02], [0.122, 0.036, 0.034, 0.084], [0.098, 0.062, 0.078, 0.112], [0.062, 0.081, 0.108, 0.12], [0.02, 0.087, 0.121, 0.108], [-0.022, 0.084, 0.126, 0.086], [-0.066, 0.07, 0.129, 0.054], [-0.112, 0.052, 0.128, 0.012], [-0.158, 0.034, 0.12, -0.036], [-0.2, 0.017, 0.106, -0.072], [-0.232, 0.004, 0.088, -0.082], [-0.24, 0, 0.082, -0.081]], 84), ROWS = 84;
export const HEAD = at([340, 226]);
/** How far into its band of glass a place on its helm is: low in front, rising round its sides. */
const visor = (y, u) => { const a = abs(u), mid = 0.012 + 0.024 * min(1.3, a) ** 1.4, half = 0.031 * (1 - ease(0.95, 1.42, a) * 0.85); return ease(half + 0.003, half - 0.011, abs(y - mid)) * ease(1.5, 1.3, a); };
/** A place on its helm: `u` round it from straight ahead (0) to its left (+), row j. Its glass lies back in it, and a keel runs down before it. */
const helm = (j, u, out = 0) => {
    const i = max(0, min(ROWS, j)), k = Math.floor(min(ROWS - 1, i)), [y, w, f, b] = HELM[k].map((v, e) => mix(v, HELM[k + 1][e], i - k)), c = cos(u), s = sin(u), low = ease(0, -0.09, y), keel = (0.07 + 0.16 * low) * max(0, c) ** (12 - 5 * low), q = visor(y, u) * 0.013 - out;
    // (Hollow at its cheeks, under its glass.)
    const hollow = 0.014 * low * ease(-0.21, -0.12, y) * max(0, sin(2 * min(PI / 2, abs(u)))) ** 2;
    // (Down its chin its back lies forward of its middle: what it goes round goes forward with it.)
    const z = max(0, min((f - b) / 2, 0.05 - b));
    return [(w - q - hollow) * Math.sign(s) * abs(s) ** 0.9, HEAD[1] + y, HEAD[2] + z + (c > 0 ? (f - z - q) * (c ** 0.85 * (1 - 0.06 * low) + keel) - hollow : (b + z - q) * c)];
};
const rowAt = (y) => { let j = 0; while (j < ROWS && HELM[j][0] > y) j++; return j - 1 + (HELM[max(0, j - 1)][0] - y) / max(1e-6, HELM[max(0, j - 1)][0] - HELM[j][0]); };

/** A plate that lies round its trunk: `where(s, u)` -> [x, how far round from its back (rad), how far off its flesh (px)]. */
const wrapped = (where) => (s, u) => { const [x, a, off] = where(s, u), o = top(x); return at([x + o.up[0] * cos(a) * (o.r + off), o.y + o.up[1] * cos(a) * (o.r + off)], sin(a) * (o.w + off)); };
/** A shell round a stretch of limb from a to b ([x, y, out]), r(v) thick, `round` (rad) to each side of its front; a ridge down its front. `lip`: how much further along it its ends run there; `taper`: how much less far round it goes at its end. */
function shell(t, { a, b, r, bone, s, round = 2.7, ridge = 0.3, deep = 1.15, lip = 0, front = 1, turn = 0, taper = 0, ...rest }) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = [-(b[1] - a[1]) / l * front, (b[0] - a[0]) / l * front], d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    slab(t, {
        bone, from: at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], (a[2] + b[2]) / 2 * s), rows: 14, cols: 20, ...rest,
        at: (v, u) => {
            const q = round * u * (1 - taper * v * v) + turn, c = cos(q), g = v * l + lip * (max(0, c) ** 3) * (v * 2 - 1), k = r(v), f = k * deep * (c + ridge * max(0, c) ** 9), o = mix(a[2], b[2], v) + k * sin(q);
            return at([a[0] + d[0] * g + w[0] * f, a[1] + d[1] * g + w[1] * f], o * s);
        },
    });
}
/** A blade in the plane of its side: rows of [x, y, out, half its breadth], px. Its edge is to the left of the way it goes, or to its right (`turned`). */
function sickle(t, rows, { s = 1, turned = false, M = 44, thick = 3.2, ...rest }) {
    const B = drawn(rows, M), way = (j) => { const a = B[max(0, j - 1)], b = B[min(M, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = turned ? -1 : 1; return [0, (b[0] - a[0]) / l * k, (a[1] - b[1]) / l * k]; };
    (rest.bevel ? ground : blade)(t, { line: B.map(([x, y, o, w]) => [at([x, y], o * s), max(0.3, w) * K]), across: (j) => way(min(M, j)), flat: [1, 0, 0], thick: thick * K, ...rest });
}

export const wardenOpts = {
    melt: 0.008, share: 0.05,
    more: (t) => {
        const { of, legs } = WARDEN, black = () => BLADE, smoked = { color: SMOKE, dim: 0.75, worn: 1.7 };
        // Down its back, each over the next: longest in its middle, its hinge deep under the one before; a blade out of the ridge of each.
        for (const [k, [x, long, round, high]] of BACK.entries()) {
            const lies = (s, u) => [x + long * (s * (1 - 0.3 * abs(u) ** 1.6) + 0.22 * abs(u) ** 1.6) + 5 * s ** 4 * max(0, 1 - 3 * abs(u)), u * round, 3 + 16 * s + 3 * max(0, 1 - 7 * abs(u)) + 3 * abs(u) ** 3];
            slab(t, { bone: of[`plate${k}`], from: at([x + 30, top(x + 30).y + 60]), rows: 14, cols: 22, thick: 0.009, edge: 0.004, at: wrapped(lies) });
            const [b0, b1] = [x + long * 0.57, x + long * 0.9] /* (behind the end of the plate before it) */, foot = (x, off) => { const o = top(x); return [x + o.up[0] * (o.r + off), o.y + o.up[1] * (o.r + off)]; }, round8 = k === 8 ? 2.6 : 0 /* (over the turn of its rump the ridge stands higher than a straight root) */, [p, q] = [foot(b0, 14.5 + round8), foot(b1, 20 + round8)], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], base = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2;
            // (It leaves its plate square to that: leaning from its very root, its hinder corner came out under the plate.)
            sickle(t, [[...mid, 0, base], [mid[0] + 2 * (q[1] - p[1]) / base, mid[1] - 2 * (q[0] - p[0]) / base, 0, base * 0.98], [mid[0] + 0.12 * high, mid[1] - 0.36 * high, 0, base * 0.78], [mid[0] + 0.42 * high, mid[1] - 0.72 * high, 0, base * 0.46], [mid[0] + 0.95 * high, mid[1] - high, 0, 0.4]], { bone: of[`plate${k}`], M: 18, thick: 4, ridge: 0.1, both: true });
        }
        // Its breast: three plates one over the next, keeled as a ship is, from the root of its neck in under it.
        const keel = drawn([[428, 338], [441, 366], [463, 393], [497, 409], [540, 411], [590, 399]], 40), along = (v) => { const f = max(0, min(39.999, v * 40)), i = Math.floor(f); return keel[i].map((x, c) => mix(x, keel[i + 1][c], f - i)); };
        for (const [v0, v1, w0, w1] of [[0.52, 1, 25, 13], [0.26, 0.64, 34, 27], [0, 0.38, 29, 36]]) slab(t, {
            bone: of.chest, from: at([510, 350]), rows: 12, cols: 18, thick: 0.009, edge: 0.004, ...(v0 ? smoked : {}),
            at: (s, u) => { const v = v0 + (v1 - v0) * (s * (1 - 0.32 * abs(u) ** 1.5)), [x, y] = along(v), a = along(v - 0.02), b = along(v + 0.02), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], w = mix(w0, w1, s), off = 4 + 6 * s - 0.62 * w * abs(u) ** 1.7 + 5 * max(0, 1 - 5 * abs(u)); return at([x + n[0] * off, y + n[1] * off], w * sin(1.25 * u)); },
        });
        for (const s of [1, -1]) {
            const S = s > 0 ? '+' : '-', L = (P) => P.map(([x, y, o]) => at([x, y], o * s));
            // Its ribs: long narrow plates that hang round it from under its back's, swept back, each over the next.
            for (const [bone, x, from, to, wide] of [['loin', 648, 1.0, 1.9, 24], ['chest', 622, 0.98, 2.1, 26], [`flank${S}2`, 592, 0.96, 2.25, 28], [`flank${S}1`, 558, 0.95, 2.35, 30]]) slab(t, {
                bone: of[bone], from: at([x, top(x).y]), rows: 16, cols: 8, thick: 0.007, ...smoked,
                at: wrapped((v, u) => [x + 20 * v + wide * 0.62 * u * (1 - 0.86 * v ** 3), s * mix(from, to, v), 1 + 7 * ease(0.1, 0.45, v) - 2 * u * u + 3.5 * (0.5 - u * 0.5) * ease(0.1, 0.45, v)]),
            });
            // Its pauldron, and the guard of its hip: lames, the upper over the lower, the last run out to a point.
            for (const [bone, X, Y, W, O, n] of [[`flank${S}0`, 505, 322, 46, 57, 3], [`flank${S}3`, 792, 324, 43, 55, 3]]) for (let k = n - 1; k >= 0; k--) slab(t, {
                bone: of[bone], from: at([X, Y + 60], 0), rows: 12, cols: 18, thick: 0.009, edge: 0.004, under: k ? 0.6 : 0.1, dim: k ? 0.3 : 0.7, ...(k === 1 ? smoked : {}),
                at: (v, u) => {
                    const last = k === n - 1, w = (W - 4 * k) * (last ? 1 - 0.55 * v ** 2.4 : 1 - 0.1 * v * v), y = Y + 25 * k + (last ? 52 : 40) * v - (13 - 5 * v) * u * u + (last ? 14 : 9) * v ** 3 * max(0, 1 - 2.2 * abs(u)), bulge = sin(PI * min(1, 0.12 + 0.36 * (v * 0.8 + k * 0.62)));
                    // (The pauldron ends before, over the cap of its arm, and stands off that; what is uppermost goes in under its back's plates.)
                    const before = n && X < 600 && u < 0 ? 1 : 0;
                    return at([X + 5 * k + w * u * (before ? 0.62 : 1) + 6 * v, y], s * (O + 19 * bulge - 5 * k + 4 * v - (before ? 7 : 20) * abs(u) ** 2.4 - (k ? 0 : 12 * (1 - v) ** 4) + 4 * max(0, 1 - 6 * abs(u))));
                },
            });
            // Its horns: ringed, laid back in one long curve. Its ears are two pairs of vanes.
            const horned = (u) => (u > 0.8 ? BLADE : SHELL.map((v, e) => mix(SMOKE[e], v, ease(0.12, 0.5, u))));
            horn(t, L([[350, 196, 21], [348, 160, 33], [368, 122, 47], [412, 94, 58], [466, 88, 63], [518, 106, 60], [556, 138, 52]]), 12.5 * K, { bone: of.head, color: horned, flat: 0.72, sharp: 0.6, rings: 0.08, U: 96, V: 18 });
            // (What comes out of its helm comes out of a collar.)
            const ringed = (p, a, b, up, size) => collar(t, { at: at(p, p[2] * s), way: sub(at(b, b[2] * s), at(a, a[2] * s)), up, bone: of.head, color: (j) => (j === 7 || j === 8 ? GILT : j > 2 && j < 7 ? SMOKE.map((v) => 1.7 * v) : SMOKE), ...Object.fromEntries(Object.entries(size).map(([k, v]) => [k, v * K])) });
            ringed([349.8, 193, 22.5], [350, 196, 21], [348, 160, 33], [0, 0, 1], { tall: 13, wide: 10, thick: 2.2, long: 5 });
            ringed([368, 220.5, 25], [354, 226, 18], [386, 213, 33], [0, 1, 0], { tall: 14, wide: 4.5, thick: 2.2, long: 5 });
            const ear = of[`ear${S}`];
            sickle(t, [[352, 223, 18, 5], [372, 214, 27, 7], [402, 202, 40, 11], [440, 200, 54, 9], [492, 214, 68, 0.4]], { s, bone: ear, color: (v) => (v > 0.75 ? BLADE : SHELL), M: 22, thick: 2.2, both: true, ridge: 0 });
            sickle(t, [[352, 230, 18, 4], [372, 226, 27, 5], [396, 224, 38, 8], [426, 230, 48, 6.5], [462, 246, 57, 0.4]], { s, bone: ear, color: (v) => (v > 0.75 ? BLADE : SHELL), M: 18, thick: 2, both: true, ridge: 0 });
            // Its helm's cheeks: a plate each side, from under its glass, swept back past its jaw.
            slab(t, {
                bone: of.head, from: HEAD, rows: 14, cols: 12, thick: 0.006, dim: 0.75,
                // (A leaf: round before, broadest a third of the way back, then drawn out down and back to a point.)
                at: (v, u) => { const a = 0.52 + 1.25 * v, half = 0.056 * (0.34 + 0.66 * sin(PI * min(0.5, 1.5 * v + 0.02))) * (1 - v ** 2.2) + 0.002, y = -0.082 + 0.05 * v - 0.075 * v ** 3 - half * u, p = helm(rowAt(-0.07 + 0.045 * v - half * u), s * a, 0.0035 + 0.0135 * v); return [p[0] + s * 0.01 * v * v, HEAD[1] + y, p[2] - 0.05 * v ** 3]; },
            });
            // Its arms: a shell on each half, a boss at the elbow and at the wrist, a spur behind the elbow; and its sickles.
            const n = (k) => of[`arm${S}${k}`];
            shell(t, { a: [450, 352, 45], b: [472, 452, 61], r: (v) => 25 - 8 * v + 5 * v ** 4, bone: n(0), s, round: 2.1, turn: -0.35, lip: 9, ...smoked });
            // (A cap on its shoulder, drawn out to a point over that.)
            slab(t, { bone: n(0), from: at([448, 344], 36 * s), rows: 12, cols: 14, thick: 0.008, dim: 0.9, at: (v, u) => { const a = 1.35 * u * (1 - 0.55 * v ** 3), b = -1.15 + 1.75 * v, R = 32 + 2 * v; return at([448 + R * sin(a) * cos(b), 341 + R * sin(b) + 26 * v ** 4 * max(0, 1 - abs(u))], s * (42 + R * cos(a) * cos(b) + 9 * v ** 2 + 3 * max(0, 1 - 6 * abs(u)))); } });
            shell(t, { a: [462, 462, 62], b: [362, 398, 60], r: (v) => 16 + 7 * sin(PI * min(1, v * 1.7)) ** 2 * (v < 0.59 ? 1 : 0) - 5 * v + 6 * v ** 5, bone: n(1), s, round: 2.4, lip: 9, front: -1, dim: 0.6 });
            // (Short, and turned out: with its arms folded, its foreleg is behind them.)
            sickle(t, [[466, 474, 62, 9], [488, 486, 69, 8.5], [510, 488, 80, 6], [534, 478, 93, 0.4]], { s, bone: n(1), M: 18, thick: 4.5, both: true, ridge: 0 });
            shell(t, { a: [362, 404, 60], b: [338, 376, 60], r: (v) => 17 - 4 * v, bone: n(2), s, round: 2.9, ridge: 0.1, lip: 0, rows: 6, dim: 0.8 });
            // (They go out low before it, clear of its chin.)
            sickle(t, [[352, 396, 60, 8], [312, 376, 64, 16], [256, 342, 70, 21], [194, 304, 74, 20], [126, 274, 74, 14], [54, 268, 70, 0.4]], { s, bone: n(2), M: 56, thick: 4.4, ridge: 0.5, turned: true, bevel: 0.0085, chips: s > 0 ? [[0.31, 0.016, 0.0085], [0.47, 0.008, 0.0042], [0.493, 0.005, 0.0026], [0.71, 0.02, 0.0095]] : [[0.24, 0.007, 0.004], [0.55, 0.021, 0.0105], [0.64, 0.006, 0.003], [0.82, 0.01, 0.005]] });
        }
        // Rings on its neck, open at its throat, each under the next toward its head.
        for (const [k, [n, x, long]] of [['neck0', 426, 32], ['neck1', 409, 30], ['neck1', 393, 28], ['neck2', 378, 27], ['neck2', 363, 26]].entries()) slab(t, { bone: of[n], from: at([x + 10, top(x + 10).y]), rows: 7, cols: 26, thick: 0.006, ...(k % 2 ? smoked : {}), at: wrapped((v, u) => [x + long * v * (1 - 0.3 * abs(u)) + 4 * v * max(0, 1 - 5 * abs(u)), 2.35 * u, 6 + 7 * v + 2.5 * max(0, 1 - 6 * abs(u))]) });
        // Its tail's rings, each into the next; and the glaive at its end.
        const T = 11; for (let i = 0; i < T; i++) { const x = 830 + 18.6 * i, n = x < 876 ? 'tail' : x < 926 ? 'tail1' : x < 968 ? 'tail2' : x < 1003 ? 'tail3' : 'tail4'; slab(t, { bone: of[n], from: at([x + 8, top(x + 8).y]), rows: 6, cols: 18, thick: 0.004, edge: 0.0025, ...(i % 2 ? smoked : {}), at: wrapped((v, u) => [x + 25 * v * (1 - 0.25 * abs(u)) + 7 * v ** 3 * max(0, 1 - 3 * abs(u)), 2.75 * u, 10 * v - 1.5 + 3 * max(0, 1 - 4 * abs(u)) * v]) }); }
        sickle(t, [[1026, 500, 0, 7], [1042, 544, 0, 15], [1054, 596, 0, 17], [1052, 656, 0, 13], [1026, 730, 0, 0.4]], { bone: of.tail4, M: 36, thick: 4, ridge: 0.3, turned: true, bevel: 0.007, chips: [[0.4, 0.013, 0.0065], [0.66, 0.007, 0.0035]] });

        // Its helm, its brow, and the crest down the middle of it.
        const V = 108; lay(t, Array.from({ length: ROWS + 1 }, (_, j) => Array.from({ length: V + 1 }, (_, i) => helm(j, (i / V * 2 - 1) * PI))), { bone: of.head, round: true, /* (pale is only the mask of it: its skull behind is smoked) */ color: (j, i) => { const k = ease(1.42, 1.56, abs(i / V * 2 - 1) * PI + 0.5 * ease(0.05, 0.1, HELM[j][0])); return SHELL.map((v, e) => mix(v, SMOKE[e], k)); }, out: (j, i) => { const p = helm(j, (i / V * 2 - 1) * PI); return [p[0], j < 3 ? 0.1 : j > ROWS - 3 ? -0.1 : 0, p[2] - HEAD[2]]; } });
        slab(t, { bone: of.head, from: HEAD, rows: 8, cols: 36, thick: 0.007, edge: 0.003, dim: 1, at: (v, u) => { const a = 1.62 * u, low = 0.041 + 0.024 * min(1.3, abs(a)) ** 1.4 - 0.007 * max(0, 1 - 3 * abs(u)), y = mix(0.094 + 0.012 * u * u, low, v), p = helm(rowAt(y), a, 0.004 + 0.015 * v ** 2.2 * (1 - 0.6 * u ** 4)); return p; } });
        sickle(t, [[318, 188, 0, 5], [340, 174, 0, 11], [368, 170, 0, 13], [394, 180, 0, 9], [416, 196, 0, 0.4]], { bone: of.head, M: 18, thick: 4, both: true, ridge: 0 });

        // Its legs. Each half has a shell that closes round it; a cap on each knee; a blade behind each hock and elbow; and it stands on glass.
        for (const [n, leg] of legs.entries()) {
            const s = leg.side, J = leg.fore ? FORE : HIND, O = J.out, on = (k) => of[`leg${n}.${k}`], P = J.joints, lerp = (k, v) => [mix(P[k][0], P[k + 1][0], v), mix(P[k][1], P[k + 1][1], v), mix(O[k], O[k + 1], v)];
            const held = (k, make) => { const [x, y, o] = lerp(k, k === 3 ? 0.35 : 0.5); rooted(t, at([x, y], o * s), on(k), make); };
            held(0, (t) => shell(t, { a: lerp(0, 0.3), b: lerp(0, leg.fore ? 0.93 : 0.84), r: (v) => (leg.fore ? 31 : 34) - 14 * v + 4 * v ** 6, bone: on(0), s, round: 2.2, ridge: 0.16, deep: 1.05, lip: 9, turn: leg.fore ? -0.2 : 0.2, thick: 0.009, ...smoked }));
            const shin = leg.fore ? 24 : 26;
            // (Full below its knee, as a calf is, then fine, and flared where it sits over the next.)
            held(1, (t) => shell(t, { a: lerp(1, 0.09), b: lerp(1, leg.fore ? 0.85 : 0.9), r: (v) => shin * (0.86 + 0.3 * sin(PI * min(1, v / 0.62)) ** 1.5 * (v < 0.62 ? 1 : 0) - 0.42 * ease(0.2, 0.85, v)) + 5 * v ** 7, bone: on(1), s, round: 2.6, ridge: 0.45, lip: 15, rows: 20, cols: 28, dim: 0.6, under: 0.3 }));
            held(2, (t) => shell(t, { a: lerp(2, leg.fore ? 0.135 : 0.1), b: lerp(2, 0.92), r: (v) => 10.5 + 6 * (1 - v) ** 3 + 5 * v ** 6, bone: on(2), s, round: 2.7, ridge: 0.4, lip: 14, rows: 18, cols: 20, thick: 0.005, ...smoked }));
            // (Over that a keeled guard, from under its knee two thirds down, run out to a point.)
            held(2, (t) => shell(t, { a: lerp(2, 0.1), b: lerp(2, 0.62), r: (v) => 14.5 + 5 * (1 - v) ** 3 - 1.5 * v, bone: on(2), s, round: 1.55, taper: 0.62, ridge: 0.6, deep: 1.25, lip: 20, rows: 14, cols: 14, thick: 0.006, dim: 0.5, under: 0.2 }));
            held(3, (t) => shell(t, { a: lerp(3, 0.06), b: lerp(3, 0.44), r: (v) => 11.5 + 5 * v, bone: on(3), s, round: 2.6, ridge: 0.3, lip: 7, rows: 8, thick: 0.004, edge: 0.0025 }));
            const foot = (v, d) => { const [x, y, o] = lerp(3, v); return at([x + d, y], o * s); }; held(3, (t) => horn(t, [foot(0.2, 0), foot(0.5, -2), foot(0.8, -2), at([P[4][0], P[4][1] + 1], O[4] * s)], 12 * K, { bone: on(3), color: black, flat: 0.72, sharp: 0.55, U: 26, V: 12 }));
            const fin = (rows, k) => held(k, (t) => sickle(t, rows.map(([x, y, w]) => [x, y, O[2], w]), { s, bone: on(k), M: 18, thick: 4, both: true, ridge: 0 }));
            if (leg.fore) { fin([[552, 512, 13], [576, 502, 12], [604, 482, 8], [634, 446, 0.4]], 1); fin([[494, 700, 9], [512, 690, 9], [528, 668, 6], [538, 632, 0.4]], 2); fin([[482, 866, 5], [496, 858, 5], [508, 842, 3], [514, 818, 0.4]], 3); }
            else { fin([[888, 690, 12], [914, 676, 12], [938, 646, 8], [954, 596, 0.4]], 2); fin([[872, 866, 5], [886, 858, 5], [898, 842, 3], [904, 818, 0.4]], 3); }
            // (The caps of its knees and stifles: a pointed boss, before the joint. It ends where the shells above and below it begin, for they turn on it: [joint, how broad, how far up, how far down].)
            for (const [k, r, up, down] of leg.fore ? [[2, 21, 12, 16]] : [[1, 24, 13, 35], [2, 17, 25, 25]]) { const [cx, cy] = P[k], c = at([cx, cy], O[k] * s), front = (v, u) => { const y = (v * 2 - 1) * (v < 0.5 ? up : down),w = r * max(0.04, 1 - abs(v * 2 - 1) ** 2.6), q = 1.35 * u; return [c[0] + w * sin(q) * K, c[1] - y * K, c[2] + K * (4 + r * 0.95 * cos(q) * (1 - 0.35 * (v * 2 - 1) ** 2) + 3.5 * max(0, 1 - 4 * abs(u)))]; }; held(k, (t) => slab(t, { bone: on(k), from: at([cx + 30, cy], O[k] * s), rows: 12, cols: 14, thick: 0.007, dim: 1, at: front })); }
        }
    },
};
export const make = (cell = 0.0125, real = false) => ({ frame: WARDEN, ...skinned(WARDEN, wardenParts(), { ...wardenOpts, more: (t) => wardenOpts.more({ ...t, coarse: cell >= 0.03 }), cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [1.1, 0] });
