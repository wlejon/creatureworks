import { mottle as noise } from "../../bodies/noise.js";
import { HEAD, EYE, MOUTH, ROOF, TOES } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => { const k = Math.max(0, Math.min(1, t)); return a.map((v, i) => mix(v, b[i], k)); };
const hash = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Spots, no two alike and none in rows: 0..1 at (u, v), one to about a `size` (m), `long` times as long as it is wide. */
function spots(u, v, size, long, k) {
    const U = u / (size * long), V = v / size, i = Math.floor(U), j = Math.floor(V); let most = 0;
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) {
        const du = U - a - 0.5 - 0.62 * (hash(a, b, k) - 0.5) - (b & 1 ? 0.5 : 0), dv = V - b - 0.5 - 0.62 * (hash(a, b, k + 1) - 0.5), r = 0.235 + 0.17 * hash(a, b, k + 2), turn = 0.7 * (hash(a, b, k + 3) - 0.5), x = du * Math.cos(turn) + dv * Math.sin(turn), y = dv * Math.cos(turn) - du * Math.sin(turn);
        most = Math.max(most, (0.6 + 0.4 * hash(a, b, k + 4)) * smooth(r + 0.09, r - 0.05, Math.hypot(x, y)));
    }
    return most;
}
/** How near (m) a place is to the line through some others. */
const off = (p, ...L) => { let most = Infinity; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], d = L[i + 1].map((v, e) => v - a[e]), q = p.map((v, e) => v - a[e]), t = Math.max(0, Math.min(1, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); most = Math.min(most, Math.hypot(...q.map((v, e) => v - t * d[e]))); } return most; };
/** A place on its head, in its head's own measure (body.js's hd). */
const hd = (x, y, z) => [x * 1.06, HEAD[1] + y * 1.06, HEAD[2] + z * 1.06];
const GREYED = [0.2, 0.172, 0.14], CREAM = [0.4, 0.365, 0.315], SOOT = [0.016, 0.013, 0.012];

// A lynx in January: silver over buff, white beneath; dark spots clear on its legs, fading up its sides; white about its eyes and its mouth, a black line back from the corner of each eye into its ruff,
// that hangs in a point from each cheek; its ears black behind with a pale patch, and drawn out in black tufts; its feet furred to their soles; the end of its tail black.
export const coat = {
    hair: {
        length: 0.075, shells: 40, density: 420, maxDist: 60, strands: 600000, lift: 0.5, tick: 0.34, mess: 1, thin: 0.72, locks: 0.2,
        whiskers: { at: hd(0.022, -0.0095, 0.13), wide: [0.014, 0.024], many: 12, long: 0.115, way: [1, 0.08, 0.05], thick: 0.0026, color: [0.66, 0.64, 0.6] },
        // (Its ruff is combed down and out from its cheeks, its breast's hair down.)
        combs: [
            { at: hd(0.05, -0.022, 0.018), r: 0.085, way: [0.42, -0.86, -0.12], much: 0.95 }, { at: hd(0.045, 0.03, 0.0), r: 0.05, way: [0.6, -0.35, -0.7], much: 0.7 }, { at: [0, 0.5, 0.36], r: 0.12, way: [0, -1, 0.05], much: 0.8 },
            // (On its feet it lies forward, along its toes.)
            { at: [0.068, 0.03, 0.325], r: 0.085, way: [0, -0.35, 1], much: 0.95 }, { at: [0.07, 0.03, -0.22], r: 0.085, way: [0, -0.35, 1], much: 0.95 },
        ],
        tufts: [
            // Its ears': the tuft each is drawn out into, and what stands out of the front of each.
            { at: hd(0.0635, 0.138, 0.017), r: 0.006, many: 90, long: 0.06, way: [0.16, 1, -0.2], spread: 0.09, wide: 0.0005, color: SOOT },
            { at: hd(0.036, 0.072, 0.03), r: 0.013, many: 520, long: 0.036, way: [0.35, 0.7, 0.6], spread: 0.6, wide: 0.0003, bend: 0.3, color: GREYED, tip: CREAM },
            { at: hd(0.05, 0.09, 0.024), r: 0.014, many: 800, long: 0.031, way: [0.05, 0.85, 0.5], spread: 0.6, wide: 0.0003, bend: 0.3, color: GREYED, tip: CREAM },
            { at: hd(0.056, 0.11, 0.022), r: 0.011, many: 480, long: 0.022, way: [0.1, 0.9, 0.35], spread: 0.5, wide: 0.0003, bend: 0.2, color: GREYED, tip: CREAM },
            // Its ruff's two points, grey without, streaked black within.
            { at: hd(0.047, -0.02, 0.008), r: 0.042, many: 4200, long: 0.08, way: [0.6, -0.85, -0.35], spread: 0.6, wide: 0.0003, bend: 0.7, color: [0.12, 0.1, 0.08], tip: [0.36, 0.325, 0.275] },
            { at: hd(0.05, -0.014, 0.014), r: 0.03, many: 2300, long: 0.085, way: [0.6, -0.85, -0.4], spread: 0.5, wide: 0.0003, bend: 0.7, color: SOOT, tip: [0.13, 0.105, 0.082] },
        ],
    },
    rough: 0.62, parts: true, sunk: 0.28, blurs: 1,
    at([x, y, z], [nx, ny, nz], on) {
        const SILVER = [0.17, 0.143, 0.115], BUFF = [0.18, 0.11, 0.063], DUSK = [0.075, 0.053, 0.037], WHITE = [0.47, 0.45, 0.415], SPOT = [0.013, 0.008, 0.005], BLACK = [0.012, 0.01, 0.01], LIP = [0.02, 0.013, 0.012];
        const X = Math.abs(x), n1 = noise(9 * x, 9 * y, 9 * z), n2 = noise(31 * x, 31 * y, 31 * z), n3 = noise(110 * x, 110 * y, 110 * z);
        const head = on(/^(head|jaw|ear.)$/), limb = on(/^leg/), hind = on(/^leg[02]/), foot = on(/^leg\d\.3$/), tail = on(/^tail/), low = on(/^leg\d\.[23]$/), shank = on(/^leg\d\.[1]$/);
        const inward = limb * smooth(-0.25, 0.95,-nx * Math.sign(x) - 0.25 * Math.max(0, ny));
        // --- its trunk, its neck and its legs ---
        let c = over(SILVER, BUFF, 0.3 + 0.55 * n1 - 0.25 * smooth(0.2, 0.36, z)); c = over(c, DUSK, (0.55 + 0.5 * n2) * smooth(0.45, 0.98, ny + 0.2 * n1) * (1 - limb) * 0.85);
        c = over(c, BUFF, 0.35 * limb * (1 - inward) * smooth(0.45, 0.2, y));
        const v = y * 0.9 - 0.75 * X, sp = spots(z + 0.12 * y, v, 0.036, 1.35, x > 0 ? 3 : 19), fine = spots(z + 0.02 * n2, y, 0.027, 1.05, x > 0 ? 41 : 57), up = smooth(-0.35, 0.05, ny);
        const flank = (1 - limb) * up * mix(0.8, 1, smooth(-0.12, -0.32, z) + smooth(0.1, 0.24, z) * smooth(0.34, 0.28, z)) * smooth(0.36, 0.27, z);
        c = over(c, SPOT, Math.max(sp * flank * (1 - tail), sp * limb * (1 - low) * (1 - shank) * 0.95, fine * (low + shank) * (1 - foot) * (1 - inward) + 0.6 * fine * foot));
        c = over(c, WHITE, Math.max((1 - limb) * smooth(-0.38, -0.8, ny + 0.16 * n1) * (1 - 0.4 * tail) * (1 - 0.75 * smooth(-0.24, -0.34, z)), 0.12 * foot)); c = over(c, CREAM, 0.42 * inward);
        // (The clefts between its toes, dark.)
        const [cx, cz] = z > 0 ? [0.068, 0.285] : [0.07, -0.26], toe = Math.abs(X - cx) / (TOES * 1.1), cleft = foot * smooth(0.34, 0.1, Math.abs(toe - Math.round(toe))) * (toe < 1.5 ? 1 : 0) * smooth(cz + 0.028, cz + 0.05, z); c = over(c, SPOT, 0.9 * cleft);
        // (Bars inside the tops of its fore legs show as it steps.)
        c = over(c, SPOT, 0.6 * inward * (1 - hind) * smooth(0.55, 0.85, Math.sin((y + 0.012 * n2) * 105)) * smooth(0.2, 0.26, y));
        c = over(c, BLACK, tail * smooth(-0.505, -0.525, z + 0.006 * n2));
        c = over(c, WHITE, (1 - head) * smooth(0.27, 0.34, z) * smooth(0.1, -0.35, ny - 0.35 * nz + 0.2 * n1) * 0.8);
        let hair = mix(0.42, 0.34, smooth(0.6, 1, ny)); hair = mix(hair, 0.62, smooth(-0.3, -0.8, ny)); hair = mix(hair, 0.55, smooth(0.24, 0.36, z)); hair = mix(hair, 0.3, tail); hair = mix(hair, 0.29, smooth(-0.14, -0.24, z) * (1 - tail) * smooth(0.54, 0.38, y));   // (its haunch's hair grows short over a hand's breadth down its thigh)
        hair = mix(hair, 0.29, shank); hair = mix(hair, 0.23, low); hair = mix(hair, mix(0.15, 0.05, smooth(cz + 0.0, cz + 0.045, z)), foot); hair *= 1 - 0.65 * cleft; hair *= 1 - 0.35 * inward * (1 - low); if (y < 0.012 && ny < -0.5) hair *= 0.35;
        if (head < 0.02) return [...c.map((q) => q * (1 + 0.1 * n3)), hair];
        // --- its head, in its own measure ---
        const hx = X / 1.06, hy = (y - HEAD[1]) / 1.06, hz = (z - HEAD[2]) / 1.06, here = [hx, hy, hz], ey = (y - EYE.at[1]) / EYE.r, ex = (X - EYE.at[0]) / EYE.r, e = Math.hypot(ex, ey, (z - EYE.at[2]) * 0.6 / EYE.r);
        if (on(/^ear/) > 0.5) {
            // (Its ears' backs: black at the rim and the end, a pale patch on the middle; at their foot the grey of its head.)
            const t = (hy - 0.065) / 0.08, pale = smooth(0.02, 0.009, Math.hypot(hx - 0.0505, (hy - 0.088) * 0.75)); return [...over(over(SILVER, BLACK, smooth(0.0, 0.22, t)), [0.42, 0.37, 0.31], 0.85 * pale), mix(0.12, 0.08, smooth(0, 0.6, t))];
        }
        let f = over(SILVER, BUFF, 0.4 + 0.4 * n2 - 0.35 * smooth(0.035, 0.055, hx)); f = over(f, DUSK, 0.3 * smooth(0.03, 0.05, hy) * (0.6 + n3)); f = over(f, [0.27, 0.165, 0.1], 0.8 * smooth(0.02, 0.007, hx) * smooth(0.085, 0.115, hz) * smooth(-0.004, 0.006, hy));
        // (Its brow is lined with dark, from over its eyes back to its nape.)
        const line = Math.abs((hx * (1 + 5 * Math.max(0, hz - 0.05)) + 0.0015 * n3) / 0.0125 % 1 - 0.5); f = over(f, SPOT, smooth(0.36, 0.16, line) * smooth(0.038, 0.05, hy) * smooth(0.042, 0.034, hx) * smooth(-0.02, 0.02, hz) * (0.75 + 0.5 * n3));
        // (White: its lips and chin; a patch over each eye's inner half, a broader one under it; its throat.)
        const pad = smooth(0.029, 0.02, Math.hypot(hx - 0.012, 0.9 * (hy + 0.017), 0.75 * (hz - 0.13)) + 0.0015 * n3), chin = smooth(-0.02, -0.027, hy) * smooth(0.03, 0.06, hz) * smooth(0.021, 0.013, hx);
        // (That over its eye ends above its lid, which is of the dark of its eye's line: shut, it is no white ball.)
        const over_ = 0.8 * smooth(1.0, 0.0, Math.hypot((ex + 0.25) / 1.35, (ey - 1.7 - 0.1 * ex) / 0.6) - 0.3 + 0.25 * n3), under = smooth(0.75, 0.15, Math.hypot((ex + 0.05) / 1.5, (ey + 1.3 - 0.2 * ex) / 0.6) - 0.35 + 0.12 * n3);
        f = over(f, DUSK, 0.6 * smooth(1.75, 1.2, Math.hypot(ex * 0.9, ey - 0.35)) * smooth(-0.3, 0.3, ey));
        f = over(f, WHITE, Math.max(0.96 * pad, chin, 0.62 * over_, 0.72 * under, 0.7 * smooth(0.03, 0.046, hx) * smooth(-0.004, -0.024, hy) * smooth(0.1, 0.06, hz)));
        // (The black line from its eye's corner back over its cheek, and a second below it, both into its ruff.)
        // (Drawn as seen from its side, however far out its cheek is.)
        const side = [0, hy, hz], outer = smooth(0.022, 0.03, hx);
        f = over(f, BLACK, 0.95 * outer * smooth(0.0085, 0.0045, off(side, [0, 0.025, 0.084], [0, 0.02, 0.066], [0, 0.002, 0.036], [0, -0.022, 0.012]) + 0.0014 * n3));
        f = over(f, SPOT, 0.85 * outer * smooth(0.005, 0.0026, off(side, [0, 0.0, 0.084], [0, -0.011, 0.06], [0, -0.028, 0.04]) + 0.0012 * n3));
        // (From the inner corner of its eye down beside its nose, where its lids' own dark line (creature.jsonc's `tear`) ends.)
        f = over(f, LIP, 0.85 * smooth(0.0036, 0.0016, off(here, [0.0155, 0.013, 0.118], [0.0135, 0.0045, 0.13])));
        // (Rows of dark specks, what its whiskers grow from.)
        for (const [ry, rz, k] of [[-0.007, 0.137, 3], [-0.0125, 0.139, 4], [-0.018, 0.136, 4]]) for (let i = 0; i < k; i++) f = over(f, SPOT, 0.75 * smooth(0.0031, 0.0015, Math.hypot(hy - ry + 0.0006 * i, hz - rz + 0.0068 * i)) * smooth(0.01, 0.014, hx));
        // (Its nose's leather and its lips are bare: skin.bk paints them. From its nose a groove runs down to its lips.)
        const wide = mix(0.0035, 0.0135, smooth(-0.0105, 0.003, hy)), leather = smooth(0.1365, 0.139, hz - 0.2 * Math.max(0, hy)) * smooth(-0.0115, -0.0095, hy) * smooth(0.0105, 0.0085, hy + 0.12 * hx) * smooth(wide + 0.0012, wide - 0.0008, hx);
        const gap = Math.abs(y - MOUTH.lip(z)), lip = hz > 0.09 ? smooth(0.0024, 0.001, gap) * smooth(0.094, 0.1, hz) : 0; f = over(f, LIP, 0.95 * lip); const split = smooth(1.25, 0.55, hx / mix(0.0045, 0.0075, smooth(-0.011, -0.019, hy))) * smooth(0.126, 0.131, hz) * smooth(-0.007, -0.0095, hy) * smooth(-0.003, 0.001, y - MOUTH.lip(z)); f = over(f, LIP, 0.95 * split);
        // (Its throat goes on in behind their corner. As red as skin.bk knows a mouth's inside by, and all or nothing: half red would be a red rim.)
        const throat = smooth(0.0165, 0.0145, hx) * smooth(0.066, 0.069, hz) * smooth(0.108, 0.102, hz) * smooth(0.0085, 0.0065, gap);
        const wet = Math.max(throat, (ny < 0 ? ROOF.inside([x, y, z], ny) * smooth(0.142, 0.135, hz) : MOUTH.inside([x, y, z], ny) * smooth(0.13, 0.12, hz)) * smooth(0.085, 0.095, hz)); f = over(over(f, LIP, 0.95 * smooth(0.03, 0.3, wet)), [0.42, 0.04, 0.04], smooth(0.7, 0.85, wet));
        const bare = Math.max(leather, smooth(0.02, 0.25, wet), 0.7 * lip);
        // How long: a nap on its muzzle, longer up its brow; its cheeks run out into its ruff.
        let L = mix(0.07, 0.19, smooth(0.13, 0.04, hz)); L = mix(L, 0.3, smooth(0.045, 0.0, hz) * smooth(0.0, 0.05, hy));
        const cheek = smooth(0.074, 0.034, hz) * smooth(0.03, 0.046, hx) * smooth(0.045, 0.01, hy); L = mix(L, 0.66, cheek); L = mix(L, 0.85, cheek * smooth(0.0, -0.022, hy)); L = mix(L, 0.36, smooth(0.028, 0.012, hx) * smooth(-0.03, -0.045, hy) * smooth(0.09, 0.05, hz)); L *= (0.5 + 0.5 * smooth(1.3, 2.6, e)) * (1 - 0.7 * split);
        // (Its head's coat runs into its neck's over a hand's breadth.)
        const own = head * smooth(-0.03, 0.02, hz + 0.25 * Math.max(0, hx - 0.03)); return [...over(c, f, own).map((q) => q * (1 + 0.1 * n3)), mix(hair, L, own) * (1 - bare)];
    },
};
