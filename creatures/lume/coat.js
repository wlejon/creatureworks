import { mottle as noise } from "../../bodies/noise.js";
import { LUME_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const WET = [0.26, 0.028, 0.03];
// The lume: black, with the violet a starling has; light in rows from its face to its tail's tip, down its legs, along its crest.
export const coat = {
        rough: 0.4, parts: true, sunk: 0.2,
        at([x, y, z], [nx, ny, nz], on) {
            const BLACK = [0.008, 0.008, 0.014], VIOLET = [0.03, 0.016, 0.06], ASH = [0.05, 0.05, 0.07], n1 = noise(4 * x, 4 * y, 4 * z), n2 = noise(16 * x, 16 * y, 16 * z), head = on(/^head|^jaw|^neck2/), limb = on(/^leg/), low = on(/^leg\d\.[23]$/), tail = on(/^tail/);
            let c = over(BLACK, VIOLET, smooth(0.8, -0.1, ny + 0.3 * n1)); c = over(c, ASH, 0.6 * smooth(-0.1, -0.8, ny + 0.2 * n2) * (1 - limb)); c = over(c, VIOLET, 0.6 * low);
            c = over(c, WET, (head ? 1 : 0) * smooth(0.7, 0.92, Math.abs(ny)) * LUME_MOUTH.inside([x, y, z], ny));
            const line = Math.exp(-(((ny - 0.2) / 0.5) ** 2)) * (1 - limb), leg = limb * smooth(0.1, 0.8, nx * Math.sign(x)) * 0.9, face = on(/^head/) * smooth(-0.3, 0.3, ny);
            return [...c, Math.max(0, Math.min(1, Math.max(line, leg, 0.8 * face, tail)))];
        },
    };
