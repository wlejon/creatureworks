import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The old one of the reef: wine red; all the rest is its skin module's, for it changes as it feels.
export const coat = {
        rough: 0.4, parts: true, sunk: -0.1,
        at([x, y, z], [nx, ny, nz], on) {
            const WINE = [0.2, 0.018, 0.026], CORAL = [0.46, 0.055, 0.028], n1 = noise(4 * x, 4 * y, 4 * z), muzzle = smooth(0.1, 0.24, z) * smooth(0.74, 0.62, y) * smooth(0.2, 0.08, Math.abs(x)) * smooth(0.42, 0.5, y);
            let c = over(WINE, CORAL, 0.35 + 0.45 * n1 + 0.5 * muzzle); c = over(c, [0.5, 0.11, 0.08], 0.5 * on(/^ear/)); return [...c, 0];
        },
    };
