// The warden: from words alone (blades.js), a thing of armour and blades. Its pictures from the side (warden_side_7, its plates from warden_side_3) and of its head are this body.
// Under it all a lean dark body of sinew; over that, plates, each on a bone of its own so that it can lift; four legs like stilts that end in points; two arms that are scythes; a helm with no face but a band of glass.
// Places are pixels of its side picture (draw/warden_side_7.png).
import { drawn, horn, measured, table } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
const K = 0.0026, mix = (a, b, t) => a + (b - a) * t, ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, TAU = 2 * Math.PI;
const TRUNK = [...drawn([[352, 238, 13], [372, 256, 13], [396, 276, 15], [422, 296, 22], [452, 318, 36], [490, 338, 45], [530, 350, 44], [580, 360, 36], [640, 366, 29], [700, 365, 27], [750, 357, 29], [790, 350, 30], [820, 347, 22]], 30), ...drawn([[836, 346, 13], [880, 350, 9.5], [930, 372, 8], [975, 410, 7], [1010, 460, 6], [1035, 520, 5]], 14)];
const WIDE = [[352, 13], [396, 15], [422, 22], [452, 34], [490, 42], [530, 40], [580, 31], [640, 24], [700, 23], [750, 29], [790, 32], [820, 22], [836, 13], [880, 9], [1035, 4.5]];
export const PLATES = 11, FLANKS = 4;
/** Its plates down its back: [x of its hinge, how long, how far up it stands at rest, how far round]. */
const BACK = [[424, 62, 1.0, 1.15], [456, 80, 1.15, 1.3], [496, 84, 1.1, 1.42], [538, 80, 1.0, 1.42], [578, 74, 0.95, 1.36], [616, 70, 0.9, 1.3], [653, 68, 0.9, 1.28], [690, 68, 0.95, 1.3], [727, 70, 1, 1.34], [764, 72, 1.1, 1.38], [800, 78, 1.15, 1.3]];
/** Its flanks' pairs: [x, y of its hinge, how long down and back, wide]. */
const SIDE = [[470, 330, 88, 62], [520, 350, 74, 50], [570, 362, 58, 44], [776, 352, 92, 62]];
const top = (x) => { let i = 0; while (i < TRUNK.length - 2 && TRUNK[i + 1][0] < x) i++; const [a, b] = [TRUNK[i], TRUNK[i + 1]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { y: mix(a[1], b[1], t), r: mix(a[2], b[2], t), w: table(WIDE, x), up: [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], way: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; };
const holder = (x) => (x < 440 ? 'neck0' : x < 625 ? 'chest' : x < 735 ? 'loin' : 'pelvis');
const ARM = [[448, 336, 40], [476, 474, 54], [352, 338, 50], [300, 258, 47]];
const m = measured({
    K, x0: 660, ground: 938, trunk: TRUNK, wide: WIDE,
    spine: { pelvis: [790, 350], loin: [690, 365], chest: [560, 356], neck0: [440, 310], neck1: [412, 288], neck2: [382, 264], head: [352, 236], tail: [836, 346], tail1: [884, 352], tail2: [932, 373], tail3: [975, 410], tail4: [1010, 460] },
    legs: {
        fore: { joints: [[520, 372], [548, 490], [500, 668], [479, 852], [456, 936]], out: [36, 50, 52, 52, 52], flat: [0.75, 0.85, 0.9, 1], rows: drawn([[520, 372, 30], [532, 420, 27], [544, 468, 17], [549, 492, 14], [540, 530, 17], [522, 590, 13], [505, 645, 9], [499, 668, 12], [496, 692, 9.5], [488, 760, 7.5], [482, 820, 6.5], [479, 850, 9], [474, 880, 7.5], [466, 912, 4.5], [456, 936, 1.6]], 30) },
        hind: { joints: [[796, 366], [770, 496], [884, 664], [870, 852], [848, 936]], out: [32, 48, 50, 50, 50], flat: [0.75, 0.85, 0.9, 1], rows: drawn([[796, 366, 36], [786, 420, 32], [773, 476, 19], [772, 498, 15], [796, 534, 18], [838, 598, 14], [874, 648, 9.5], [885, 666, 12.5], [883, 694, 9.5], [878, 760, 7.5], [872, 820, 6.5], [870, 850, 9], [865, 880, 7.5], [858, 912, 4.5], [848, 936, 1.6]], 30) },
    },
    more: [['ear+', [372, 206], 30, 'head'], ['ear-', [372, 206], -30, 'head'],
        ...[1, -1].flatMap((s) => [0, 1, 2].map((k) => [`arm${s > 0 ? '+' : '-'}${k}`, ARM[k], ARM[k][2] * s, k ? `arm${s > 0 ? '+' : '-'}${k - 1}` : 'chest'])),
        ...BACK.map(([x], k) => { const o = top(x); return [`plate${k}`, [x + o.up[0] * o.r, o.y + o.up[1] * o.r], 0, holder(x)]; }),
        ...[1, -1].flatMap((s) => SIDE.map(([x, y], k) => [`flank${s > 0 ? '+' : '-'}${k}`, [x, y - 22], (table(WIDE, x) + 8) * s, holder(x)]))],
});
const { at, piece, pair } = m;
export const WARDEN = m.frame;
const FLESH = (() => {
    // Its arms, under their shell; the cords at its neck; what stands behind its helm.
    for (const s of [1, -1]) { const n = (k) => `arm${s > 0 ? '+' : '-'}${k}`, L = drawn([[448, 336, 25, 40], [462, 400, 20, 46], [474, 456, 12, 53], [477, 476, 13, 54]], 8), F = drawn([[476, 474, 13, 54], [462, 452, 16, 54], [420, 405, 12.5, 53], [372, 358, 8.5, 51], [352, 338, 11, 50]], 10); for (const [R, k] of [[L, 0], [F, 1]]) for (let i = 0; i + 1 < R.length; i++) piece(n(k), R[i], R[i + 1], R[i][2], R[i + 1][2], [R[i][3] * s, R[i + 1][3] * s], { melt: 0.006, run: 20 + 2 * k + (s > 0 ? 1 : 0) }); }
    piece('head', [352, 236], [346, 226], 20, 24, undefined, { melt: 0.01 }); pair('neck1', [372, 262], [430, 320], 5, 7, [11, 20], { melt: 0.006 });
    pair('pelvis', [776, 345], [800, 372], 26, 28, [20, 28], { melt: 0.03 }); pair('chest', [500, 344], [524, 372], 24, 26, [26, 32], { melt: 0.03 });
    return m.parts;
})();
export const wardenParts = () => FLESH;

const sub = (a, b) => a.map((v, i) => v - b[i]), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The materials of it, as its skin knows them by their colour: shell, blade, sinew. */
export const SHELL = [0.4, 0.36, 0.3], BLADE = [0.012, 0.013, 0.02], SINEW = [0.03, 0.017, 0.014];
/** A plate: at(s, u) its outer face (s from its hinge 0 to its edge 1, u -1..1 across), `thick` in its middle and sharp all round its edge; `out`: a place it is seen from outside of. */
function plate({ vertex, sheet }, { at: f, bone, thick = 0.007, rows = 12, cols = 14, color = SHELL, inner = SINEW, from }) {
    const e = 0.01, way = (s, u) => { const n = unit(cross(sub(f(s, Math.min(1, u + e)), f(s, Math.max(-1, u - e))), sub(f(Math.min(1, s + e), u), f(Math.max(0, s - e), u)))), p = f(s, u); return (p[0] - from[0]) * n[0] + (p[1] - from[1]) * n[1] + (p[2] - from[2]) * n[2] < 0 ? n.map((v) => -v) : n; };
    // (Which way round its triangles go: by its middle.)
    const a = f(0.5, 0), b = f(0.5, 0.1), c = f(0.6, 0), right = (() => { const n = cross(sub(b, a), sub(c, a)), w = way(0.5, 0); return n[0] * w[0] + n[1] * w[1] + n[2] * w[2] > 0; })();
    // (Its places stand closest toward its edges: an outline of few straight bits is what is seen first of a plate.)
    const R = 2 * rows, C = 2 * cols;
    for (const face of [1, -1]) sheet(Array.from({ length: R + 1 }, (_, j) => Array.from({ length: C + 1 }, (_, i) => {
        const s = 1 - (1 - j / R) ** 1.5, u = Math.sin((i / C - 0.5) * Math.PI), q = f(s, u), n = way(s, u), edge = Math.max(Math.abs(u) ** 6, s ** 8), t = thick * (1 - edge);
        // (It has grown out line by line, as horn does, and a low bead runs along inside its edge.)
        const bead = ease(0.12, 0.35, edge) * ease(0.75, 0.45, edge), line = Math.sin(34 * s + 5 * u * u) * ease(0.1, 0.3, s) * (1 - ease(0.1, 0.3, edge)), p = face > 0 ? q.map((v, k) => v + n[k] * 0.3 * thick * bead) : q, along = sub(f(Math.min(1, s + e), u), f(Math.max(0, s - e), u)), long = Math.hypot(...along) || 1;
        // (It turns over at its edge: that is what catches the light.)
        const lip = unit(n.map((v, k) => v * face + (face > 0 ? 0.11 * line * along[k] / long : 0) + 0.9 * ease(0.55, 1, edge) * (along[k] / 0.02 * (s ** 8 > Math.abs(u) ** 6 ? 0.1 : 0))));
        // (Dim where it goes in under the one before it, pale at its worn edge.)
        const worn = mix(mix(0.42, 1, ease(0.05, 0.5, s)), 1.3, ease(0.75, 1, edge)) * (1 + 0.07 * line);
        return vertex(face > 0 ? p : p.map((v, k) => v - n[k] * t), lip, face > 0 ? color.map((v) => v * worn) : inner, 0, bone);
    })), face > 0 ? !right : right);
}
// Its helm, in its own measure (m from its middle, up and ahead): [up, half as wide, how far ahead, how far behind].
const HELM = drawn([[0.1285, 0, 0, 0], [0.12, 0.04, 0.04, 0.066], [0.095, 0.07, 0.076, 0.09], [0.06, 0.088, 0.1, 0.097], [0.02, 0.092, 0.114, 0.088], [-0.02, 0.086, 0.112, 0.07], [-0.06, 0.07, 0.104, 0.05], [-0.1, 0.05, 0.094, 0.026], [-0.14, 0.028, 0.083, -0.012], [-0.172, 0, 0.06, -0.06]], 60);
export const HEAD = at([340, 226]);
/** A place on its helm: `u` round it from straight ahead (0) to its left (+), row j. Its glass lies back in it. */
const helm = (j, u, deep = 0) => {
    const i = Math.max(0, Math.min(60, j)), k = Math.floor(Math.min(59, i)), [y, w, f, b] = HELM[k].map((v, e) => mix(v, HELM[k + 1][e], i - k)), c = Math.cos(u), s = Math.sin(u), keel = 0.06 * Math.max(0, c) ** 12, q = visor(y, u) * 0.012 + deep;
    return [(w - q) * Math.sign(s) * Math.abs(s) ** 0.9, HEAD[1] + y, HEAD[2] + (c > 0 ? (f - q) * (c ** 0.85 + keel) : (b - q) * c)];
};
/** How far into its band of glass a place on its helm is: low in front, rising round its sides. */
function visor(y, u) { const a = Math.abs(u), mid = 0.012 + 0.024 * Math.min(1.3, a) ** 1.4, half = 0.031 * (1 - ease(0.95, 1.42, a) * 0.85); return ease(half + 0.003, half - 0.011, Math.abs(y - mid)) * ease(1.5, 1.3, a); }
export const wardenOpts = {
    melt: 0.008, share: 0.05,
    more: (t) => {
        const { of, legs } = WARDEN;
        // Its back.
        for (const [k, [x, long, high, round]] of BACK.entries()) {
            plate(t, {
                bone: of[`plate${k}`], from: at([x + 30, top(x + 30).y + 60]), rows: 14, cols: 18, at: (s, u) => {
                    // (Longest in its middle, where it runs out to a point; its sides swept back.)
                    const a = u * round, run = long * (s * (1 - 0.42 * Math.abs(u) ** 1.3) + 0.34 * Math.abs(u) ** 1.5) + 16 * s ** 3 * Math.max(0, 1 - 5 * u * u), X = x + run - 6, o = top(X), off = 4 + 5 * high + high * (13 * s * s + 4 * s) * (1 - 0.5 * Math.abs(u)) - 5 * (1 - s) ** 3 + 2.4 * Math.max(0, 1 - 30 * u * u);
                    return at([X + o.up[0] * Math.cos(a) * (o.r + off), o.y + o.up[1] * Math.cos(a) * (o.r + off)], Math.sin(a) * (o.w + off + 2));
                },
            });
        }
        // Its flanks and the great plates at its shoulders and hips.
        for (const s of [1, -1]) for (const [k, [x, y, long, wide]] of SIDE.entries()) plate(t, {
            bone: of[`flank${s > 0 ? '+' : '-'}${k}`], from: at([x + 20, y + 20], 0), rows: 14, cols: 12, at: (v, u) => {
                const w = wide * 0.5 * (1 - 0.15 * v - 0.75 * v ** 3), X = x + 10 + w * u + long * 0.42 * v + 5, Y = y - 30 + long * v * (1 - 0.1 * u), r = table(WIDE, Math.min(820, X));
                return at([X, Y], s * (r + 14 + (k === 0 || k === 3 ? 18 : 6) * Math.sin(Math.PI * Math.min(1, 0.25 + 0.8 * v)) - 12 * u * u + 8 * v));
            },
        });
        // Rings on its neck, one under the next.
        for (const [n, x, r] of [['neck2', 366, 20], ['neck2', 383, 21.5], ['neck1', 399, 23], ['neck1', 415, 26]]) plate(t, { bone: of[n], from: at([x + 8, top(x + 8).y]), rows: 6, cols: 24, thick: 0.004, at: (s, u) => { const a = 2.75 * u, X = x + 20 * s + 5 * s * Math.cos(a), o = top(X), q = r - 3 + 7 * s; return at([X + o.up[0] * Math.cos(a) * q, o.y + o.up[1] * Math.cos(a) * q], Math.sin(a) * q); } });
        // Its tail's, and the blade at its end.
        for (const [n, i] of [['tail', 0], ['tail', 1], ['tail1', 2], ['tail1', 3], ['tail2', 4], ['tail2', 5], ['tail3', 6], ['tail3', 7], ['tail4', 8], ['tail4', 9]]) { const x = 832 + 19.5 * i; plate(t, { bone: of[n], from: at([x + 8, top(x + 8).y]), rows: 6, cols: 18, thick: 0.004, at: (s, u) => { const a = 2.6 * u, X = x + 27 * s * (1 + 0.3 * Math.cos(a)), o = top(X), q = o.r + 2 + 5 * s; return at([X + o.up[0] * Math.cos(a) * q, o.y + o.up[1] * Math.cos(a) * q], Math.sin(a) * q); } }); }
        horn(t, [at([1026, 500]), at([1046, 560]), at([1052, 630]), at([1030, 706])], 9 * K, { bone: of.tail4, color: () => BLADE, flat: 0.34, sharp: 0.7, U: 18, V: 12 });
        // Its helm, its horns, the fins at its cheeks.
        const R = 60, V = 48; t.sheet(Array.from({ length: R + 1 }, (_, j) => Array.from({ length: V + 1 }, (_, i) => {
            const u = (i / V * 2 - 1) * Math.PI, p = helm(j, u), q = unit(cross(sub(helm(j, u + 0.02), helm(j, u - 0.02)), sub(helm(j + 0.5, u), helm(j - 0.5, u)))), o = sub(p, HEAD), n = q[0] * o[0] + q[1] * o[1] + q[2] * o[2] < 0 ? q.map((v) => -v) : q, y = p[1] - HEAD[1]; return t.vertex(p, n, SHELL, 0, of.head);   // (Where it is glass, its skin says: finer than it is built.)
        })), true);
        for (const s of [1, -1]) {
            const L = (P) => P.map(([x, y, o]) => at([x, y], o * s)), ivory = (u) => (u > 0.72 ? BLADE : SHELL);
            horn(t, L([[338, 196, 20], [338, 160, 34], [362, 120, 46], [412, 92, 50], [470, 92, 42]]), 10.5 * K, { bone: of.head, color: ivory, flat: 0.75, sharp: 0.62, U: 24, V: 12 });
            horn(t, L([[350, 214, 22], [374, 203, 31], [400, 196, 42], [436, 196, 54], [482, 214, 62]]), 9.5 * K, { bone: of[s > 0 ? 'ear+' : 'ear-'], color: () => SHELL, flat: 0.3, across: [1, 0, 0], sharp: 0.6, U: 18, V: 12 });
            horn(t, L([[352, 250, 24], [370, 262, 33], [394, 270, 37]]), 6.5 * K, { bone: of.head, color: () => SHELL, flat: 0.4, sharp: 0.7, U: 10, V: 10 });
            // Its scythes: long, curved, flat as a leaf, their edge turned down and back; their root in a socket of shell.
            const n = (k) => of[`arm${s > 0 ? '+' : '-'}${k}`], B = drawn([[358, 346, 50, 10], [330, 306, 49, 15], [290, 240, 47, 17], [258, 170, 44, 14], [250, 96, 40, 8], [266, 34, 36, 0.5]], 40), M = 40;
            for (const face of [1, -1]) t.sheet(Array.from({ length: M + 1 }, (_, j) => Array.from({ length: 9 }, (_, i) => {
                const v = i / 4 - 1, [x, y, o, w] = B[j], a = B[Math.max(0, j - 1)], b = B[Math.min(M, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), across = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], k = 3.4 * (1 - Math.abs(v) ** 1.6) * Math.min(1, w / 8), p = at([x + across[0] * w * v, y + across[1] * w * v], s * (o + face * k));
                return t.vertex(p, unit([s * face, -across[1] * v * 0.75, -across[0] * v * 0.75]), BLADE, 0, n(2));
            })), s * face < 0);
            // (The shell over its upper arm and its forearm, and the spur at its elbow.)
            plate(t, { bone: n(0), from: at([462, 400], 46 * s), rows: 10, cols: 10, at: (v, u) => at([444 + 30 * v + (24 - 8 * v) * (1 - 0.9 * v ** 4) * u, 322 + 128 * v], s * (46 + 6 * v + 24 * Math.sqrt(Math.max(0, 1 - 0.8 * u * u)) * (1 - 0.35 * v))) });
            plate(t, { bone: n(1), from: at([420, 405], 53 * s), rows: 10, cols: 8, at: (v, u) => at([470 - 118 * v + (13 - 4 * v) * (1 - 0.9 * v ** 4) * u * 0.75, 462 - 118 * v - (13 - 4 * v) * (1 - 0.9 * v ** 4) * u * 0.75], s * (54 - 3 * v + 17 * Math.sqrt(Math.max(0, 1 - 0.8 * u * u)) * (1 - 0.4 * v))) });
            horn(t, L([[474, 470, 54], [496, 500, 56], [528, 516, 56]]), 8 * K, { bone: n(1), color: () => SHELL, flat: 0.6, U: 10, V: 10 });
        }
        // Spurs at its knees and its hocks; a guard down the front of each shin.
        for (const [n, leg] of legs.entries()) {
            const s = leg.side, g = (P, r, k, flat = 0.6) => horn(t, P.map(([x, y, o]) => at([x, y], o * s)), r * K, { bone: of[`leg${n}.${k}`], color: () => SHELL, flat, U: 12, V: 10 });
            if (leg.fore) { g([[500, 660, 52], [482, 640, 52], [474, 606, 52]], 8, 2); g([[548, 488, 50], [572, 500, 52], [604, 496, 53]], 9, 1); g([[480, 850, 52], [496, 836, 52], [504, 806, 52]], 5.5, 3); }
            else { g([[884, 662, 50], [908, 650, 50], [934, 612, 50]], 9, 2); g([[770, 492, 48], [748, 484, 50], [734, 456, 51]], 10, 1); g([[870, 850, 50], [886, 836, 50], [894, 806, 50]], 5.5, 3); }
            const [a, b] = leg.fore ? [[546, 500], [508, 640]] : [[778, 506], [868, 640]], O = leg.fore ? 51 : 49, l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
            plate(t, { bone: of[`leg${n}.1`], from: at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], O * s), rows: 10, cols: 10, thick: 0.005, at: (v, u) => { const r = 22 - 11 * v, q = 1.5 * u; return at([mix(a[0], b[0], v) - w[0] * r * Math.cos(q), mix(a[1], b[1], v) - w[1] * r * Math.cos(q)], s * O + r * Math.sin(q)); } });
        }
    },
};
export const make = (cell = 0.0125, real = false) => ({ frame: WARDEN, ...skinned(WARDEN, wardenParts(), { ...wardenOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [1.1, 0] });
