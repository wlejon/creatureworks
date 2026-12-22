import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// A wood mouse: warm brown over, sandier down its sides, white beneath; ears, feet, nose and tail bare and pink.
export const coat = {
        hair: { length: 0.05, shells: 40, density: 420, maxDist: 60, whiskers: { at: [0.045, 0.447, 0.735], wide: [0.035, 0.06], many: 16, long: 0.34, way: [1, 0.12, 0.25] } }, rough: 0.7, parts: true,
        at([x, y, z], [nx, ny], on) {
            const BROWN = [0.07, 0.04, 0.021], SAND = [0.15, 0.085, 0.042], WHITE = [0.42, 0.38, 0.33], PINK = [0.3, 0.16, 0.135], DARK = [0.03, 0.02, 0.013];
            const fleck = 0.5 + 0.5 * noise(90 * x, 90 * y, 40 * z), foot = smooth(0.25, 0.6, on(/^leg\d\.[23]$/)), tail = on(/^tail/);
            const limb = on(/^leg/), top = mix(ny, -0.1, Math.min(1, 1.5 * limb));
            let c = over(BROWN, SAND, smooth(0.35, -0.35, top) * 0.85);
            c = over(c, DARK, 0.45 * fleck * smooth(0, 0.6, top));
            // (White along its belly and throat, and down the insides of its legs: not up the backs of its thighs.)
            const leg = on(/^leg/), ragged = 0.1 * noise(14 * x, 14 * y, 14 * z);
            c = over(c, WHITE, (1 - leg) * smooth(-0.45, -0.8, ny + ragged) * smooth(-0.42, -0.25, z) + leg * smooth(-0.3, -0.8, nx * Math.sign(x) + ragged));
            const nose = smooth(0.770, 0.783, z - 0.5 * Math.min(0, y - 0.445)), bare = Math.min(1, foot + smooth(0.3, 0.8, tail) + nose);
            c = over(c, PINK, Math.min(1, foot + nose));
            c = over(c, over([0.24, 0.155, 0.13], [0.1, 0.066, 0.053], smooth(-0.5, 0.7, ny)), smooth(0.3, 0.8, tail));
            // (Short on its face, shorter to its nose and about its eyes, and on its legs.)
            const face = smooth(0.42, 0.7, z), eye = smooth(0.03, 0.075, Math.hypot(Math.abs(x) - 0.094, y - 0.53, z - 0.6)), legs = on(/^leg\d\.[12]$/);
            c = over(c, DARK, 0.75 * (1 - smooth(0.032, 0.060, Math.hypot(Math.abs(x) - 0.094, y - 0.53, z - 0.6))));
            return [...c, (1 - bare) * mix(1, 0.3, face) * (0.12 + 0.88 * eye) * mix(1, 0.35, legs)];
        },
    };
