import { mottle as noise } from "../../bodies/noise.js";
import { COIL_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The coil: its scales' colours are its skin module's (each scale one colour); here only how dark it is above and how pale beneath, and its mouth.
export const coat = {
        rough: 0.34, parts: true, sunk: 0.25,
        at([x, y, z], [nx, ny, nz], on) {
            const BACK = [0.012, 0.03, 0.03], SIDE = [0.02, 0.062, 0.055], BELLY = [0.42, 0.4, 0.26], n1 = noise(3 * x, 3 * y, 3 * z), head = on(/^head|^jaw/);
            let c = over(BACK, SIDE, smooth(0.8, -0.1, ny + 0.2 * n1)); c = over(c, BELLY, smooth(-0.5, -0.72, ny));
            c = over(c, [0.36, 0.09, 0.1], (head ? 1 : 0) * smooth(0.6, 0.9, Math.abs(ny)) * COIL_MOUTH.inside([x, y, z], ny));
            return [...c, 0];
        },
    };
