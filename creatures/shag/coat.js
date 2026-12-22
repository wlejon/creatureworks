import { mottle as noise } from "../../bodies/noise.js";
import { toward } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The shag: russet locks going cream at its breast, its feet and its ears' tips; its snout and lips bare, the pink of a tongue gone grey.
export const coat = {
        hair: { length: 0.34, shells: 63, density: 240, maxDist: 40, clump: 0.055 }, hangs: 1, rough: 0.8, sunk: 0.1,
        at([x, y, z], [nx, ny, nz], on) {
            const RUST = [0.27, 0.095, 0.026], DEEP = [0.12, 0.038, 0.012], CREAM = [0.62, 0.43, 0.24], PINK = [0.34, 0.2, 0.185], n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), head = on(/^head/), nose = on(/^trunk/) + on(/^jaw/), ear = on(/^ear|^lobe|^flap/), tip = on(/^flap/), limb = on(/^leg\d\.[123]$/), foot = on(/^leg\d\.3$/);
            let c = over(RUST, DEEP, 0.75 * smooth(0.0, 0.6, n1 + 0.4 * n2)); c = over(c, CREAM, smooth(0.2, -0.65, ny + 0.3 * n1) * 0.8); c = over(c, CREAM, 0.85 * limb * smooth(0.5, 0.15, y)); c = over(c, CREAM, 0.75 * tip + 0.2 * ear); c = over(c, CREAM, 0.55 * smooth(0.75, 0.98, z) * head * (1 - nose));
            // (About its eyes and down its snout it is bare.)
            const e = Math.hypot((Math.abs(x) - 0.21) * 0.9, y - 0.68, z - 0.94), bare = Math.max(smooth(0.35, 0.8, nose), smooth(0.125, 0.085, e), smooth(0.93, 1.0, z) * smooth(0.75, 0.66, y) * smooth(0.19, 0.12, Math.abs(x)) * head); c = over(c, PINK, bare); c = over(c, [0.2, 0.11, 0.1], 0.5 * bare * smooth(0, 0.5, n2));
            const long = (1 - bare) * (head ? mix(0.42, 1, smooth(0.95, 0.7, z)) : 1) * (1 - 0.55 * limb) * (1 - 0.6 * foot) * (foot > 0.3 ? mix(0.22, 1, smooth(1.05, 2.1, toward([x, y, z]))) : 1) /* (velvet on its toes) */ * (1 - 0.5 * Math.min(1, ear)); return [...c, Math.max(0, Math.min(1, long * (0.85 + 0.15 * n1)))];   // (its ears are thin: hair as long as its body's would come through them)
        },
    };
