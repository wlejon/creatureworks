// Its coat, by where it grows: how long the hair is, which way it is combed, and what colour each hair is along its length.
import { V, clamp, smooth } from '../../bodies/vec.js';
export const ORANGE = [0.44, 0.172, 0.048], RUST = [0.27, 0.072, 0.018], OCHRE = [0.55, 0.285, 0.105], TAN = [0.50, 0.290, 0.140], CREAM = [0.74, 0.62, 0.46], WHITE = [0.80, 0.77, 0.71],
    BLACK = [0.013, 0.011, 0.010], GREY = [0.115, 0.095, 0.082], BROWN = [0.10, 0.052, 0.027];
const hash = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z); let s = 0;
    for (let k = 0; k < 8; k++) { const i = k & 1, j = (k >> 1) & 1, l = k >> 2; s += hash(X + i, Y + j, Z + l) * (i ? a : 1 - a) * (j ? b : 1 - b) * (l ? c : 1 - c); } return s; };
/** Its lips' line down each side of its muzzle, [z, y]. */
export const LIPS = [[0.3920, 0.3965], [0.378, 0.3932], [0.362, 0.3930], [0.345, 0.3962], [0.330, 0.4005]];
const toLips = (z, y) => { let d = 9; for (let i = 0; i + 1 < LIPS.length; i++) { const [a, b] = LIPS[i], [c, e] = LIPS[i + 1], u = clamp(((z - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2)); d = Math.min(d, Math.hypot(z - a - (c - a) * u, y - b - (e - b) * u)); } return d; };

/** p: where (at rest), n: how its skin faces, name: its bone -> { long, way, lift, root, tip, tick (share of hairs with a pale band and a dark end), soot (how dark all ends are), wide } */
export function groom(p, n, name, eye) {
    const [x, y, z] = p, X = Math.abs(x), w = noise(x * 60 + 9, y * 60, z * 60) - 0.5, W = noise(x * 17 + 3, y * 17, z * 17) - 0.5;
    let long = 0.030, way = [0, -0.30, -1], lift = 0.40, tip = ORANGE, root = GREY, wide = 1, tick = 0.1, soot = 0;
    const to = (c, k, r = k) => { tip = V.mix(tip, c, clamp(k)); root = V.mix(root, V.mix(c, GREY, 0.35), clamp(r) * 0.6); };
    // Its rump's coat runs into its brush's over a hand's breadth.
    const onTail = /^(tail|pelvis)/.test(name) ? smooth(-0.185, -0.290, z) : 0, brush = () => {
        const t = clamp((-0.215 - z) / 0.39), white = smooth(0.815, 0.87, t + 0.07 * W);
        long = 0.030 + 0.046 * smooth(0, 0.40, t) - 0.012 * smooth(0.8, 1, t); way = [0, 0, -1]; lift = 0.60 - 0.22 * t;
        tip = V.mix(V.mix(ORANGE, OCHRE, 0.45 + 0.5 * W), TAN, 0.30 * smooth(0.1, 0.5, t)); root = V.mix(GREY, OCHRE, 0.25); tick = 0.45;
            tip = V.mix(tip, BROWN, smooth(-0.02, 0.10, t) * clamp(0.26 + 1.1 * W + 0.30 * clamp(Math.abs(n[1]) - 0.4) + 0.6 * Math.exp(-(((t - 0.13) / 0.05) ** 2)) * smooth(0.2, 0.7, n[1])));
        soot = clamp(0.48 + 0.45 * smooth(0.35, 0.8, t) + 0.30 * clamp(Math.abs(n[1]) - 0.3) + 0.8 * W + 0.55 * Math.exp(-(((t - 0.13) / 0.045) ** 2)) * smooth(0.3, 0.8, n[1])) * (1 - white);
        tip = V.mix(tip, WHITE, white); root = V.mix(root, WHITE, 0.8 * white); tick *= 1 - white; wide = 1.15;
        return { long: long * (1 + 0.35 * w), way, lift, tip, root, wide, tick, soot, mess: 1, draw: 0.42 };
    }, between = (own, f, k) => { const m = (a, b) => a + (b - a) * k; return { long: m(own.long, f.long), way: V.mix(V.unit(own.way), V.unit(f.way), k), lift: m(own.lift, f.lift), tip: V.mix(own.tip, f.tip, k), root: V.mix(own.root, f.root, k), wide: m(own.wide, f.wide), tick: m(own.tick, f.tick), soot: m(own.soot, f.soot), mess: m(own.mess, f.mess), draw: m(own.draw, f.draw) }; };
    // So does its trunk's into its legs', down over thigh and shoulder.
    const limb = /^[FH][LR]/.test(name), fore = limb ? name[0] === 'F' : z > 0, side = x > 0 ? 'L' : 'R', onLeg = smooth(0.300, 0.212, y) * (limb ? 1 : smooth(0.014, 0.034, X) * (/^(pelvis|mid)/.test(name) && !fore ? smooth(-0.045, -0.085, z) : name === 'chest' ? smooth(0.030, 0.065, z) * smooth(0.185, 0.155, z) : 0));
    const body = (as) => { if (onLeg >= 1) return trunkOf(p, n, `${fore ? 'F' : 'H'}${side}1`, w, W); const own = trunkOf(p, n, limb ? (fore ? 'chest' : 'pelvis') : as, w, W); return onLeg > 0 ? between(own, trunkOf(p, n, `${fore ? 'F' : 'H'}${side}1`, w, W), onLeg) : own; };
    if (onTail >= 1) return brush(); if (onTail > 0) return between(body('pelvis'), brush(), onTail);
    // Its head's coat runs into its neck's: one passes into the other over a hand's breadth, whichever bone is under it.
    const onHead = /^(head|neck)/.test(name) ? smooth(0.232, 0.292, z + 0.10 * (y - 0.42)) : 0; if (onHead >= 1) return faceOf(p, n, eye, w, W);
    const own = body(name); if (onHead <= 0) return own;
    return between(own, faceOf(p, n, eye, w, W), onHead);
}
const along = (L, z) => { for (let i = 0; i + 1 < L.length; i++) if (z >= L[i + 1][0]) { const t = clamp((z - L[i + 1][0]) / (L[i][0] - L[i + 1][0])); return L[i + 1][1] + (L[i][1] - L[i + 1][1]) * t; } return L[L.length - 1][1]; };
/** Where the white of its lip and cheek ends above, [z, y]. */
const WHITE_TO = [[0.394, 0.4040], [0.375, 0.4055], [0.355, 0.4090], [0.338, 0.4150], [0.320, 0.4180], [0.300, 0.4180], [0.280, 0.4140], [0.255, 0.4080]];
function faceOf(p, n, eye, w, W) {
    const [x, y, z] = p, X = Math.abs(x), S = Math.sign(x) || 1; let tip = ORANGE, root = GREY; const to = (c, k, r = k) => { tip = V.mix(tip, c, clamp(k)); root = V.mix(root, V.mix(c, GREY, 0.15), clamp(r) * 0.8); };
    const back = smooth(0.385, 0.270, z), cheek = smooth(0.322, 0.285, z) * smooth(0.018, 0.034, X) * smooth(0.452, 0.428, y), under = smooth(0.404, 0.392, y) * smooth(0.345, 0.300, z), crown = smooth(0.325, 0.275, z) * smooth(0.440, 0.460, y);
    const byEar = smooth(0.030, 0.014, Math.hypot(X - 0.034, (y - 0.452) * 0.9, z - 0.276));
    const long = 0.0052 + 0.0068 * smooth(0.345, 0.312, z) + 0.0075 * crown + 0.022 * cheek + 0.012 * byEar + 0.015 * under, lift = 0.13 + 0.05 * back + 0.13 * cheek + 0.10 * under + 0.05 * crown + 0.28 * byEar;
    // Streaks lying the way it is combed: pale-tipped and dark hairs in bands a few millimetres across.
    const st = noise(x * 330 + 5, y * 200, z * 75) - 0.5, st2 = noise(x * 620, y * 380 + 8, z * 120) - 0.5;
    // Combed back from its nose, parted round its eyes, out and down over its cheeks.
    let way = V.unit([x * 1.05, (y - 0.4080) * 0.80, z - 0.430]); way = V.add(way, [0, 0.55 * byEar, 0.2 * byEar]); way = V.add(way, [0.70 * S * cheek, -0.75 * cheek - 0.5 * under, 0]);
    const ex = X - eye.at[0], ey = y - eye.at[1], E = Math.hypot(ex, ey, (z - eye.at[2] - 0.004) * 0.8), about = smooth(0.026, 0.010, E); way = V.add(way, [0, 0.55 * about * clamp(ey / 0.008, -1, 1), 0]);
    // Rust and orange, its bridge a little paler, its brow and crown frosted with pale tips.
    tip = V.mix(V.mix(ORANGE, TAN, 0.42 * smooth(0.335, 0.365, z)), OCHRE, clamp(0.02 + 0.5 * W)); to(RUST, 0.30 * smooth(0.36, 0.33, z) * smooth(0.012, 0.022, X) * smooth(0.445, 0.430, y), 0.3); const brow = Math.max(smooth(0.352, 0.312, z) * smooth(0.430, 0.456, y), 0.30 * smooth(0.366, 0.340, z) * smooth(0.418, 0.426, y)), temple = smooth(0.318, 0.296, z) * smooth(0.418, 0.430, y); const one = noise(x * 5100 + 3, y * 4700, z * 4900), s3 = st + 0.7 * st2, at = Math.max(brow, 0.85 * temple); to(TAN, 0.12 * at, 0.1); if (one < 0.34 + 0.65 * s3) to(CREAM, 0.62 * at, 0.10); else if (one > 0.62 + 0.45 * s3) to(BROWN, 0.45 * at, 0.4); to(OCHRE, 0.25 * (one - 0.2) * back, 0.1); if (one > 0.74 && z > 0.33) to(BROWN, 0.40, 0.3); else if (one < 0.24 && z > 0.33) to(CREAM, 0.35, 0.1); to(RUST, 0.45 * smooth(0.05, 0.35, -w) * smooth(0.425, 0.44, y), 0.4); root = V.mix(BROWN, tip, 0.84);
    let tick = 0.06 + 0.36 * smooth(0.355, 0.310, z) * smooth(0.428, 0.460, y) + 0.22 * cheek;
    to(RUST, 0.34 * about, 0.4); to(BROWN, 0.14 * smooth(0.0145, 0.0105, E), 0.6); tick *= 1 - 0.8 * about;
    // From its eye's inner corner a dark line runs down toward its lip.
    const duct = Math.hypot(X - (eye.at[0] - 0.0070) - 0.10 * (z - eye.at[2] - 0.006), (y - (eye.at[1] - 0.0035) + 0.55 * Math.max(0, z - eye.at[2] - 0.008)) * 1.25); to(BLACK, 0.80 * smooth(0.0048, 0.0018, duct) * smooth(0.352, 0.334, z) * smooth(eye.at[2] - 0.004, eye.at[2] + 0.003, z), 0.8);
    const line = along(WHITE_TO, z), side = smooth(0.268, 0.294, z + 0.016 * W + 0.004 * w), white = smooth(line + 0.0042, line - 0.0030, y + 0.006 * w + (0.006 * (st + 0.6 * st2) + 0.011 * (one - 0.4)) * smooth(0.350, 0.318, z)) * Math.max(side, smooth(0.040, 0.026, X) * smooth(0.418, 0.404, y));
    tip = V.mix(tip, WHITE, white); root = V.mix(root, V.mix(WHITE, GREY, 0.22 + 0.45 * under), white); tick *= 1 - white;
    // Its whiskers' pad, freckled where they root; the dusk between its eye and its lip.
    const pad = (0.6 + 1.6 * Math.max(0, st2 + w)) * Math.exp(-(((z - 0.350) / 0.011) ** 2 + ((y - 0.4105) / 0.0050) ** 2)); to(BROWN, 0.60 * pad * smooth(0.008, 0.013, X), 0.5);
    // The groove from its nose to its lip.
    to(BLACK, 0.8 * smooth(0.0016, 0.0005, X) * smooth(0.383, 0.387, z) * smooth(0.394, 0.396, y) * smooth(0.408, 0.405, y), 0.9);
    let L = long, up = lift; const lip = toLips(z, y - 0.24 * Math.max(0, 0.008 - X) * smooth(0.372, 0.384, z)); if (lip < 0.0030 && z > 0.326) { to(V.mix(BLACK, BROWN, 0.35), 0.90 * smooth(0.0019, 0.0004, lip + 0.0003 * w), 1); }
    if (z > 0.326 && y > along(LIPS, z) && y < along(LIPS, z) + 0.006) way = V.add(way, [0, -0.45, 0]); else if (lip < 0.002) L *= 0.6;
    return { long: L * (1 + 0.25 * w), way, lift: up, tip, root, wide: 0.24 + 0.22 * smooth(0.33, 0.28, z) + 0.28 * cheek + 0.2 * under, tick: clamp(tick), soot: 0, draw: 0.12 + 0.50 * smooth(0.335, 0.295, z), mess: 0.24 + 0.18 * smooth(0.34, 0.30, z) + 0.35 * cheek + 0.3 * under };
}
function trunkOf(p, n, name, w, W) {
    const [x, y, z] = p, X = Math.abs(x); let long = 0.030, way = [0, -0.30, -1], lift = 0.40, tip = ORANGE, root = GREY, wide = 1, tick = 0.1, soot = 0;
    const to = (c, k, r = k) => { tip = V.mix(tip, c, clamp(k)); root = V.mix(root, V.mix(c, GREY, 0.35), clamp(r) * 0.6); };
    const leg = /^[FH][LR]/.test(name), fore = name[0] === 'F', low = leg ? smooth(fore ? 0.262 : 0.250, fore ? 0.165 : 0.150, y) : 0;
    const neck = smooth(0.055, 0.185, z), belly = smooth(0.285, 0.245, y) * (leg ? 0 : 1), rump = smooth(0.03, -0.13, z);
    long = 0.026 + 0.017 * neck + 0.010 * belly + 0.006 * smooth(-0.10, -0.20, z);
    way = V.mix([0, -0.34, -1], [0, -1.0, -0.40], smooth(0.12, 0.18, z) * smooth(0.40, 0.31, y)); lift = 0.33 + 0.02 * neck; wide *= 1 - 0.38 * neck; root = V.mix(GREY, ORANGE, 0.45 * neck);
    // Red along its back, brighter at its shoulder, paling down its flank; ticked with cream toward its rump and thighs.
    tip = V.mix(V.mix(ORANGE, OCHRE, clamp(0.04 + 0.8 * W)), OCHRE, 0.28 * smooth(0.325, 0.255, y) * (1 - 0.5 * rump)); to(RUST, (0.62 * smooth(0.345, 0.390, y) + 0.12) * (1 - 0.65 * neck), 0.3);
    to(OCHRE, 0.32 * Math.exp(-(((z - 0.075) / 0.032) ** 2)) * smooth(0.37, 0.33, y), 0.3); to(OCHRE, 0.08 * neck, 0.2);
    tick = 0.08 + 0.30 * rump * smooth(0.235, 0.30, y) + 0.10 * W; soot = 0.10 + 0.25 * smooth(0.35, 0.39, y) * (1 - neck);
    // Hair by hair: some pale-tipped, some dark, gathered in streaks and tufts a finger wide; most over its loins and haunches.
    const one = noise(x * 5100 + 3, y * 4700, z * 4900), tuft = noise(x * 105 + 2, y * 120 + 0.55 * z * 105, z * 48) - 0.5 + 0.6 * (noise(x * 260, y * 270 + 4, z * 110) - 0.5), grizzle = clamp(0.28 + 0.42 * smooth(0.14, -0.16, z) * smooth(0.185, 0.30, y) - 0.10 * neck) * (1 - low);
    to(BROWN, 0.42 * smooth(0.02, 0.30, -tuft), 0.3); if (one < 0.32 + 0.42 * tuft) to(CREAM, 0.72 * grizzle, 0.10); else if (one > 0.64 + 0.5 * tuft) to(BROWN, 0.72 * grizzle, 0.4); else if (one > 0.55) to(RUST, 0.35, 0.1);
    const front = smooth(0.120, 0.165, z), bib = front * smooth(0.040, 0.020, X + 0.010 * w - 0.05 * clamp(y - 0.33)) * smooth(0.430, 0.405, y - 0.4 * (z - 0.20)) * smooth(-0.05, 0.30, n[2] - 0.6 * n[1]);
    const inside = leg ? smooth(0.15, 0.75, -n[0] * Math.sign(x)) : 0, white = clamp(Math.max(bib, leg ? 0 : smooth(-0.45, -0.85, n[1]) * smooth(0.13, 0.05, z), inside * (fore ? 0.45 : 0.8) * smooth(0.085, 0.13, y)));
    tip = V.mix(tip, WHITE, white); root = V.mix(root, V.mix(GREY, WHITE, 0.35), white); tick *= 1 - white; soot *= 1 - white;
    if (leg) {
        long = long * (1 - low) + (0.0098 - 0.0020 * smooth(0.10, 0.04, y)) * low; if (y < 0.026) long = 0.0068; lift = 0.36 - 0.12 * low;
        way = V.mix([0, -0.55, -0.9], [0, -1, -0.22], smooth(0.33, 0.21, y)); if (y < 0.026) way = [0, -0.45, 1];
        const top = fore ? 0.205 : 0.135, ahead = n[2] * 0.8 + 0.25 + 0.5 * w + 0.15 * Math.sign(x) * n[0], dark = smooth(top, top - 0.075, y) * smooth(0.02, 0.45, ahead + smooth(0.09, 0.03, y));
        to(RUST, 0.45 * low * (1 - inside)); tip = V.mix(tip, BLACK, 0.97 * dark); root = V.mix(root, BLACK, 0.97 * dark); tick *= (1 - 0.8 * low) * (1 - dark); if (y < 0.022) to(BROWN, 0.45 + w, 0.2); if (dark > 0.4 && one < 0.22) to(TAN, 0.40, 0.1); wide = 1 - 0.45 * low;
    }
    // (Short and close in the fold of its flank, where thigh and belly rub.)
    { const fold = Math.exp(-(((z + 0.078) / 0.026) ** 2 + ((y - 0.262) / 0.026) ** 2)); long *= 1 - 0.5 * fold; lift *= 1 - 0.45 * fold; }
    return { long: long * (1 + 0.35 * w), way, lift, tip, root, wide, tick: clamp(tick), soot: clamp(soot), mess: 1.0 - 0.4 * low, draw: 0.80 - 0.5 * low };
}
