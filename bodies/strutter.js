// A spider that hops and dances, about 1 m long as it is made (it is 5 mm): a blunt face that is nearly all eyes, short stout legs, its third pair long and dressed up,
// and on its back a fan that is folded round its sides till it is wanted. And her: a size bigger, the colour of dead leaves, no fan.
//   STRUTTER.strutter() / .chooser() -> as bugs.js's. Its fan is made open; flap+0..2 and flap-0..2 fold it.
import { maker, mix, smooth, over, gauss } from "./bugs.js";
import { noise } from "./noise.js";
const INK = [0.008, 0.007, 0.009], BROWN = [0.07, 0.036, 0.016], TAN = [0.3, 0.185, 0.085], CREAM = [0.78, 0.7, 0.55], SNOW = [0.9, 0.88, 0.82], RUST = [0.55, 0.075, 0.008], TEAL = [0.0, 0.2, 0.27], BLUE = [0.006, 0.05, 0.42], GOLD = [0.85, 0.42, 0.03];
/** Where each flap bends, out from the middle of its back (m); how long the fan is down its back, how far out it goes. */
export const FOLDS = [0.12, 0.235, 0.35], OUT = 0.5, BACK = [0.02, 0.66];
const ABD = { y: 0.33, z: 0.03, top: 0.482 };
/** What is painted on it, x out from its middle (0..1), v down it (0..1). */
function painted(x, v, at) {
    const e = Math.hypot(x, (v - 0.5) * 2), m = noise(40 * at[0], 40 * at[2], 3), w = 0.012 * m; let c = over(BLUE, TEAL, smooth(0.25, 0.75, v + 0.15 * m));
    // Down its middle a red band with gold edges; out from it two bars; near its rim on each side a spot like an eye; its rim red, then white.
    const bar = (d, r) => { c = over(c, GOLD, smooth(r + 0.028, r + 0.016, d + w)); c = over(c, RUST, smooth(r, r - 0.012, d + w)); };
    bar(Math.abs(x), 0.085); bar(Math.abs(v - 0.17 - 0.2 * x * x) * 1.6, 0.055 * smooth(0.0, 0.3, x)); bar(Math.abs(v - 0.8 + 0.12 * x * x) * 1.6, 0.05 * smooth(0.0, 0.3, x));
    const s = Math.hypot((x - 0.55) * 0.95, (v - 0.48) * 1.3); c = over(c, GOLD, smooth(0.27, 0.255, s + w)); c = over(c, INK, smooth(0.225, 0.21, s + w)); c = over(c, [0.0, 0.42, 0.5], smooth(0.15, 0.135, s + w)); c = over(c, INK, smooth(0.075, 0.06, s)); c = over(c, SNOW, smooth(0.022, 0.014, Math.hypot(x - 0.52, (v - 0.45) * 1.3)));
    c = over(c, RUST, smooth(0.86, 0.885, e + w)); return over(c, SNOW, smooth(0.95, 0.97, e + 1.5 * w));
}
function made(her) {
    const m = maker(), { hang, turned, ball, bristles, leg, rod, face, sheet, of, done } = m, both = (f) => { for (const [k, s] of [['+', 1], ['-', -1]]) f(k, s); }, dark = her ? BROWN : INK, hue = her ? TAN : [0.11, 0.06, 0.03], speck = (p, k = 30) => 0.5 + 0.5 * noise(k * p[0], k * p[1], k * p[2]);
    hang('chest', [0, 0.3, 0.2]); hang('abdomen', [0, ABD.y, ABD.z], 'chest'); both((k, s) => { hang(`jaw${k}`, [0.05 * s, 0.25, 0.47], 'chest'); hang(`palp${k}0`, [0.1 * s, 0.235, 0.46], 'chest'); hang(`palp${k}1`, [0.125 * s, 0.215, 0.58], `palp${k}0`); });
    // Its head and chest in one: a box with its corners gone, as high in front as behind.
    const body = turned('chest', [[0, 0.29, 0.0, 0.05, 0.05, 0.05], [0, 0.295, 0.03, 0.125, 0.08, 0.07], [0, 0.305, 0.12, 0.175, 0.125, 0.1], [0, 0.315, 0.24, 0.188, 0.15, 0.115], [0, 0.32, 0.36, 0.188, 0.155, 0.115], [0, 0.318, 0.44, 0.178, 0.14, 0.105], [0, 0.315, 0.485, 0.155, 0.115, 0.085], [0, 0.31, 0.505, 0.1, 0.07, 0.05], [0, 0.31, 0.51, 0.03, 0.02, 0.02]],
        (t, a, p) => {
            const up = Math.sin(a), x = Math.abs(p[0]), front = smooth(0.4, 0.47, p[2]), y = p[1]; let c = over(dark, hue, 0.15 + 0.5 * speck(p));
            if (up > 0) { c = over(c, her ? CREAM : RUST, (her ? 0.5 : 0.9) * smooth(0.032, 0.02, Math.abs(x - 0.075 - 0.05 * (0.3 - p[2]))) * smooth(0.06, 0.12, p[2])); c = over(c, CREAM, 0.8 * smooth(0.016, 0.008, x) * smooth(0.3, 0.2, p[2])); }
            c = over(c, SNOW, (her ? 0.45 : 0.85) * smooth(0.02, -0.15, up) * smooth(-0.75, -0.5, up));                                                 // (a pale hem)
            c = over(c, her ? over(TAN, RUST, 0.3) : RUST, front * smooth(0.36, 0.4, y)); c = over(c, her ? CREAM : SNOW, front * smooth(0.285, 0.262, y)); return { c, h: front * smooth(0.3, 0.4, y) > 0.5 ? 0.6 : 0.9 };
        }, { n: 120, m: 120 });
    // Eyes: two great ones that look ahead, one less on each side, two small behind on top; each in a dark rim.
    both((k, s) => { for (const [x, y, z, r, way] of [[0.077, 0.336, 0.415, 0.079, [0.1, 0.05, 1]], [0.163, 0.36, 0.4, 0.046, [0.5, 0.12, 1]], [0.14, 0.4, 0.23, 0.032, [0.8, 0.6, 0.1]]]) { const l = Math.hypot(...way), w = [way[0] * s / l, way[1] / l, way[2] / l], o = [x * s + 0.0 * w[0], y, z]; const at = z > 0.4 ? [o[0] + w[0] * 0.035, o[1] + w[1] * 0.035, o[2] + w[2] * 0.045] : o; ball('chest', at.map((v, e) => v - w[e] * 0.35 * r), [1.16 * r, 1.16 * r, 1.0 * r], her ? [0.05, 0.025, 0.012] : INK, 0); ball('chest', at, [r, r, 0.98 * r], (p) => { const d = Math.hypot(p[0] - at[0], p[1] - at[1]) / r; return over([0.003, 0.003, 0.004], her ? [0.05, 0.028, 0.006] : [0.004, 0.03, 0.045], 0.9 * gauss(d - 0.7, 0.1)); }); } });
    // Lashes along the top of its face.
    bristles(body, 900, 0.05, 0.0011, her ? [0.5, 0.36, 0.2] : [0.5, 0.16, 0.06], { lean: -1.4, where: (t, a) => smooth(0.74, 0.8, t) * smooth(0.5, 0.8, Math.sin(a)) }); bristles(body, 260, 0.06, 0.001, dark, { lean: 0.5, where: (t, a) => (Math.sin(a) > 0.2 ? 0.6 : 0.1) });
    turned('abdomen', [[0, 0.31, 0.05, 0.03, 0.03], [0, 0.315, 0.02, 0.045, 0.045], [0, 0.32, -0.03, 0.06, 0.06]], () => ({ c: dark, h: 0.2 }), { n: 12, m: 20 });
    const fat = her ? 1.22 : 1, rows = [[0, 0.32, 0.0, 0.03, 0.03, 0.03], [0, 0.325, -0.03, 0.1, 0.075, 0.075], [0, 0.33, -0.1, 0.155, 0.115, 0.12], [0, 0.33, -0.22, 0.178, 0.125, 0.14], [0, 0.325, -0.34, 0.165, 0.115, 0.13], [0, 0.315, -0.45, 0.115, 0.085, 0.095], [0, 0.305, -0.52, 0.05, 0.04, 0.045], [0, 0.3, -0.54, 0.01, 0.01, 0.01]].map(([x, y, z, w, u, d]) => [x, y, z, w * fat, u * fat, d * fat]);
    turned('abdomen', rows, (t, a, p) => { const up = Math.sin(a), x = Math.abs(p[0]), z = -p[2]; let c = over(dark, hue, 0.2 + 0.6 * speck(p, 26)); if (her && up > 0) { const V = ((z + 0.5 * x) * 9) % 1; c = over(c, CREAM, 0.7 * smooth(0.13, 0.09, x) * smooth(0.34, 0.22, Math.abs(V - 0.5)) * smooth(0.02, 0.1, z)); c = over(c, BROWN, 0.7 * smooth(0.03, 0.045, Math.abs(x - 0.15)) ? 0 : 0.5); } return { c: over(c, her ? CREAM : SNOW, (her ? 0.5 : 0.7) * smooth(-0.2, -0.6, up)), h: her ? 1 : 0.5 + 0.5 * smooth(0.2, -0.2, up) }; }, { n: 100, m: 100 });
    for (const s of [1, -1]) turned('abdomen', rod([0.018 * s, 0.295, -0.52], [0.026 * s, 0.29, -0.575], [[0, 0.016], [0.7, 0.012], [1, 0.003]]), () => ({ c: dark, h: 0.1 }), { n: 10, m: 10 });
    both((k, s) => {
        turned(`jaw${k}`, [[0.05 * s, 0.265, 0.465, 0.035, 0.03], [0.05 * s, 0.22, 0.49, 0.042, 0.034], [0.048 * s, 0.16, 0.485, 0.032, 0.027], [0.042 * s, 0.13, 0.475, 0.008, 0.008]], (t) => ({ c: her ? over(BROWN, TAN, 0.5) : over([0.0, 0.05, 0.05], TEAL, 0.5), h: 0.25 * smooth(0.6, 0.2, t) }), { n: 30, m: 26, up: [0, 0, 1] });
        const P = [[0.1, 0.235, 0.46], [0.125, 0.215, 0.58], [0.1, 0.12, 0.635]].map(([x, y, z]) => [x * s, y, z]);
        for (let i = 0; i < 2; i++) bristles(turned(`palp${k}${i}`, rod(P[i], P[i + 1], i ? [[0, 0.024], [0.4, 0.038], [0.8, 0.036], [1, 0.012]] : [[0, 0.018], [0.5, 0.026], [1, 0.024]]), () => ({ c: her ? CREAM : SNOW, h: 1 }), { n: 26, m: 22 }), 90, 0.045, 0.001, her ? TAN : SNOW);
    });
    // Its legs. (Their plan: where each hangs, where it stands, how long its parts are.)
    const LEGS = [['4', 0.1, [0.07, 0.25, 0.22, 0.21], [0.44, -0.4], -0.8], ['3', 0.2, her ? [0.07, 0.21, 0.19, 0.18] : [0.07, 0.29, 0.25, 0.25], [0.54, 0.0], -0.85], ['2', 0.31, [0.07, 0.2, 0.18, 0.17], [0.47, 0.42], -0.9], ['1', 0.41, [0.08, 0.23, 0.21, 0.19], [0.31, 0.78], -0.8]];
    both((k, s) => {
        for (const [name, z, long, foot, tarsus] of LEGS) {
            const N = `leg${name}${k}`, J = leg(N, s, { base: [(name === '1' ? 0.1 : 0.125) * s, 0.235, z], foot: [foot[0] * s, foot[1]], long, coxa: 0.15, tarsus }, 'chest'), gay = !her && name === '3', stout = name === '1' ? 1.22 : name === '3' && !her ? 0.95 : 1;
            const colour = (i, t, p) => { let c = over(dark, hue, 0.25 + 0.5 * speck(p, 36)); const band = Math.max(gauss(t - 0.06, 0.07), gauss(t - 0.95, 0.06)); if (gay) { if (i === 1) c = over(c, RUST, 0.75 * smooth(0.35, 0.5, t)); if (i === 2) c = over(INK, BLUE, 0.3 + 0.3 * speck(p)); if (i === 3) c = t < 0.5 ? INK : SNOW; } else c = over(c, her ? CREAM : SNOW, (her ? 0.6 : 0.8) * band * (i ? 1 : 0)); return c; };
            const limb = (i, r, n, long) => bristles(turned(`${N}.${i}`, rod(J[i], J[i + 1], r.map(([t, w]) => [t, w * stout])), (t, a, p) => ({ c: colour(i, t, p), h: gay && i > 1 ? 0.9 : [0.4, 0.75, 0.75, 0.5][i] }), { n: 40, m: 24 }), n, long, 0.001, gay && i > 1 ? (i === 3 ? SNOW : INK) : dark, { lean: 0.7 });
            limb(0, [[0, 0.036], [0.5, 0.044], [1, 0.034]], 10, 0.04); limb(1, [[0, 0.03], [0.2, 0.046], [0.55, 0.046], [1, 0.028]], 60, 0.045); limb(2, [[0, 0.027], [0.12, 0.034], [0.4, 0.03], [0.48, 0.034], [0.8, 0.028], [1, 0.02]], gay ? 160 : 80, gay ? 0.07 : 0.045); limb(3, [[0, 0.02], [0.4, 0.019], [0.8, 0.016], [0.94, 0.017], [1, 0.008]], gay ? 160 : 60, gay ? 0.06 : 0.035);
        }
        if (her) return;
        // Its fan, one side: bones where it folds, two faces, the under one plain.
        const y = ABD.top; FOLDS.forEach((x, i) => hang(`flap${k}${i}`, [x * s, y, -0.25], i ? `flap${k}${i - 1}` : 'abdomen'));
        for (const under of [0, 1]) sheet(under ? 60 : 190, under ? 48 : 150, (i, j) => {
            const v = i / (under ? 60 : 190), u = j / (under ? 48 : 150), mid = 2 * v - 1, w = OUT * Math.sqrt(Math.max(0, 1 - Math.abs(mid) ** 2.3)), x = u * w, z = -mix(BACK[0], BACK[1], v), rise = 0.012 * Math.sin(Math.PI * u) - 0.035 * smooth(0.1, 0, u) * 0 - 0.02 * smooth(0.0, 0.25, 0.25 - x) + 0.006 * Math.cos(14 * Math.PI * v) * u, at = [x * s, y + rise - 0.005 * under * Math.min(1, 6 * (1 - u)), z];
            // (Which fold it is past, softly.)
            let b = of('abdomen'), b2 = b, share = 0; FOLDS.forEach((f, q) => { const g = smooth(f - 0.045, f + 0.045, x); if (g > 0) { b = q ? of(`flap${k}${q - 1}`) : of('abdomen'); b2 = of(`flap${k}${q}`); share = g; } });
            return { p: at, c: [...(under ? over([0.2, 0.16, 0.1], SNOW, smooth(0.9, 1, u)) : painted(x / OUT, v, at)), 1], b, b2, w: share, uv: [u, v] };
        }, (s > 0) === !!under, 2);
        // (Hairs out from its rim.)
        for (let i = 0; i < 260; i++) {
            const v = 0.03 + 0.94 * m.rnd(), mid = 2 * v - 1, w = OUT * Math.sqrt(Math.max(0, 1 - Math.abs(mid) ** 2.3)), x = w * 0.985, z = -mix(BACK[0], BACK[1], v), a = Math.atan2(-mid * 1.2, w / OUT + 0.15) + 0.3 * (m.rnd() - 0.5), l = 0.05 * (0.6 + 0.7 * m.rnd()), q = FOLDS.findLastIndex((f) => x > f), on = q < 0 ? 'abdomen' : `flap${k}${q}`;
            turned(on, rod([x * s, y, z], [(x + l * Math.cos(a)) * s, y + 0.02 * (m.rnd() - 0.3), z + l * Math.sin(a)], [[0, 0.0016], [1, 0.0004]]), () => ({ c: SNOW }), { n: 2, m: 3, as: 2 });
        }
    });
    return done({ y: 0.3, z: 0.1, fov: 12.5, rough: 0.6, face: 0.35, coat: { length: 0.034, shells: 24, density: 820, maxDist: 60 } });
}
/** The same, K times as big. */
function grown(b, K) {
    for (let i = 0; i < b.positions.length; i++) b.positions[i] *= K; for (const q of b.bones) q.at = q.at.map((v) => v * K);
    for (const l of b.legs) { const p = l.plan; l.plan = { ...p, base: p.base.map((v) => v * K), foot: p.foot.map((v) => v * K), long: p.long.map((v) => v * K) }; if (l.tip) l.tip = l.tip.map((v) => v * K); } return b;
}
export const STRUTTER = { strutter: () => made(false), chooser: () => grown(made(true), 1.15) };
