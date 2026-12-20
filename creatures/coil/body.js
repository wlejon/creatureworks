// The coil: from words alone (wonders.js: coil_a), a serpent as long as a street, with no limbs at all, and a frill of skin on long spines that it opens when it means it.
// It is built lying straight along the ground (slither.js lays it along its way); places are pixels of a side view of it like that. Built a quarter of its size.
import { drawn, horn, measured } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { skinned, GREY } from "../../bodies/body.js";
/** How thick it is, from behind its head to its tail's tip: a neck, a long even body, a third of it tail. */
const THICK = [[160, 15], [185, 14.5], [230, 16], [320, 20], [450, 26], [620, 31], [820, 33], [1020, 31], [1220, 26.5], [1420, 20], [1600, 13.5], [1740, 8.5], [1850, 4.5], [1910, 2]];
const GROUND = 300, LINE = 270, STEP = 46, NECKS = 12, TAILS = 21, at0 = 160 + STEP * (NECKS + 1);
const TRUNK = drawn(THICK.map(([x, r]) => [x, LINE, r]), 66);
const spine = { pelvis: [at0 + 2 * STEP, LINE], loin: [at0 + STEP, LINE], chest: [at0, LINE] };
for (let i = 0; i < NECKS; i++) spine[`neck${i}`] = [at0 - STEP * (i + 1), LINE]; spine.head = [160, LINE]; for (let i = 0; i < TAILS; i++) spine[i ? `tail${i}` : 'tail'] = [at0 + STEP * (3 + i), LINE];
const m = measured({ K: 0.005, x0: at0 + STEP, ground: GROUND, trunk: TRUNK, wide: THICK.map(([x, r]) => [x, r * 1.16]), spine, legs: {}, more: [['ear+', [166, 266], 13, 'head'], ['ear-', [166, 266], -13, 'head'], ['jaw', [158, 279], 0, 'head'], ['fang', [64, 274.5], 0, 'head']] });
export const COIL_MOUTH = mouth({ at: m.at, K: m.K, line: [[44, 280.5], [56, 279.5], [76, 278], [98, 277.5], [118, 279], [134, 281.5]], hinge: [154, 279], wide: 60, gap: 1.5, meets: true, lips: [[48, 9.3], [58, 11.8], [75, 15.5], [93, 18.7], [102, 20.7], [112, 24.9], [121, 29.3], [139, 31.5]] });
const { at, piece, pair, K } = m;
export const COIL = m.frame;
const FLESH = (() => {
    // Its head: a spade, broadest behind its eyes where its jaw's muscles are, flat on top, its brows standing over its eyes, its nose blunt.
    for (const [a, b, r, q, f, g] of [[[170, 269], [146, 266], 14.5, 17.5, 1.2, 1.7], [[146, 266], [120, 265], 17.5, 16, 1.7, 1.62], [[120, 265], [92, 268], 16, 12, 1.62, 1.5], [[92, 268], [66, 271], 12, 9, 1.5, 1.42], [[66, 271], [53, 273], 9, 6.6, 1.42, 1.4]]) piece('head', a, b, r, q, undefined, { flat: f, flatb: g, melt: 0.02, run: 10 });
    for (const [a, b, r, q, f, g] of [[[160, 281], [128, 284], 9.5, 8.5, 2.2, 2.5], [[128, 284], [92, 284], 8.5, 6.6, 2.5, 2.2], [[92, 284], [56, 284.5], 6.6, 4.6, 2.2, 2.0]]) piece('head', a, b, r, q, undefined, { flat: f, flatb: g, melt: 0.014, run: 11 });
    pair('head', [150, 274], [128, 275], 10, 8.5, [20, 19], { melt: 0.02 }); pair('head', [128, 254], [100, 257.5], 4.6, 4, [15, 13.5], { melt: 0.009 }); pair('head', [100, 257.5], [66, 265], 4, 2.6, [13.5, 7], { melt: 0.01 }); pair('head', [62, 267], [56, 270], 3, 2.6, [5.5, 5], { melt: 0.006 });   // cheeks, brows, the ridges down its nose, its nostrils
    m.parts.push(...COIL_MOUTH.cuts);
    return m.parts;
})();
export const coilParts = () => FLESH;
export const COIL_EYE = { at: at([108, 264.5], 17.6), r: 5.4 * K };
/** Its frill: seven spines a side, out of behind its jaw, laid back along its neck; skin between them. Each goes whole with that side's `ear`, whose turn opens it. */
const SPINES = [-52, -34, -15, 4, 23, 42, 60].map((d, i) => ({ a: d * Math.PI / 180, long: [118, 152, 180, 192, 180, 152, 116][i] }));
const ROOT = [168, 266], OUT = 16;
/** A place on it: `r` pixels from its root, the way `a`; it is a little hollow, as a hand is. */
const onFrill = (a, r, s, lift = 0) => { const back = r * Math.cos(a); return at([ROOT[0] + 7 * 0 + back, ROOT[1] - r * Math.sin(a) - 4 * Math.sin(a)], s * (OUT + 0.00019 * r * r + 0.05 * r + lift)); };
export const coilOpts = {
    melt: 0.012, share: 0.09,
    more: (t) => {
        const { of } = COIL, E = COIL_EYE;
        for (const s of [-1, 1]) t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r * 0.8, E.r, E.r * 1.1], [0, 0, 0]);
        COIL_MOUTH.tongue(t, horn, { of, from: 128, to: 64, r: 2.6, color: () => [0.2, 0.03, 0.04] });
        // (Two great fangs, hollow and curved back, and small teeth behind them; below, a row like thorns.)
        // (The two fangs lie folded back along the roof of its mouth while it is shut, and swing down as it opens: `fang`, slither.js.)
        COIL_MOUTH.teeth(t, horn, { of, r: 1.15, gums: [of.fang, of.jaw], root: 4, color: () => [0.72, 0.66, 0.5], row: [[64, 8.5, 20]], below: [] });
        COIL_MOUTH.teeth(t, horn, { of, r: 1.0, color: () => [0.72, 0.66, 0.5], row: [[78, 13, 5], [86, 14.5, 5.5], [95, 16, 5], [104, 17.5, 4.5], [113, 19, 4]], below: [[60, 7, 7], [70, 10, 4.5], [80, 13, 5], [91, 15, 4.5], [102, 17, 4]] });
        for (const s of [1, -1]) {
            const bone = of[s > 0 ? 'ear+' : 'ear-'];
            for (const { a, long } of SPINES) horn(t, [-4, long * 0.3, long * 0.68, long * 1.06].map((r) => onFrill(a, r, s)), 1.9 * K, { bone, color: (u) => [0.16 + 0.3 * u, 0.09 + 0.2 * u, 0.04 + 0.08 * u], sharp: 0.5, U: 16, V: 8 });
            // The skin of it, its edge drawn in between spine and spine. (Two sheets, back to back.)
            const A = 48, R = 18, a0 = SPINES[0].a, a1 = SPINES.at(-1).a;
            for (const face of [1, -1]) t.sheet(Array.from({ length: R + 1 }, (_, j) => Array.from({ length: A + 1 }, (_, i) => {
                const f = i / A * (SPINES.length - 1), k = Math.min(SPINES.length - 2, Math.floor(f)), u = f - k, p = SPINES[k], q = SPINES[k + 1], a = p.a + (q.a - p.a) * u, edge = (p.long + (q.long - p.long) * u) * (1 - 0.2 * Math.sin(Math.PI * u)), r = 2 + (edge - 2) * (j / R) ** 0.85, dip = -2.2 * Math.sin(Math.PI * u) * (j / R);
                const P = onFrill(a, r, s, dip), e = 0.02, pa = onFrill(a + e, r, s, dip), pr = onFrill(a, r + 1, s, dip), x = [0, 1, 2].map((c) => pa[c] - P[c]), y = [0, 1, 2].map((c) => pr[c] - P[c]), n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) * (n[0] * s * face < 0 ? -1 : 1) || 1;
                return t.vertex([P[0] + face * s * 0.0012, P[1], P[2]], n.map((v) => v / l), [0.3, 0.06, 0.3], 0, bone);   // (a colour nothing else of it has: by it its skin module knows its frill)
            })), (s > 0) === (face > 0));
        }
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...COIL_MOUTH.hang({ frame: COIL, ...skinned(COIL, coilParts(), { ...coilOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: COIL_MOUTH, mid: 0, tips: {}, look: [0.3, 2.5] });
