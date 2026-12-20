import { mottle as noise } from "../../bodies/noise.js";
import { SCOLD_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// One of its heads: bare skin, dusky rose going to slate behind, wrinkled; a cream muzzle; red hair standing on its crown, down its nape, in a beard under its jaw and on its brows.
export const coat = {
        hair: { length: 0.13, shells: 48, density: 420, maxDist: 20, clump: 0.018 }, rough: 0.6, sunk: 0.1, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const ROSE = [0.29, 0.135, 0.115], SLATE = [0.11, 0.085, 0.09], CREAM = [0.56, 0.4, 0.27], RUST = [0.42, 0.115, 0.022], PINK = [0.42, 0.18, 0.16], n1 = noise(7 * x, 7 * y, 7 * z), n2 = noise(26 * x, 26 * y, 26 * z), head = on(/^head|^jaw|^brow/), neck = on(/^neck|^pelvis/), a = Math.abs(x);
            let c = over(ROSE, SLATE, smooth(-0.35, 0.55, n1 * 0.8 - nz * 0.6)); c = over(c, CREAM, head * smooth(0.1, 0.24, z + 0.04 * n1 + 0.25 * (0.93 - y))); c = over(c, PINK, 0.6 * smooth(0.3, 0.37, z)); c = over(c, [0.2, 0.09, 0.09], 0.6 * smooth(0.055, 0.04, Math.abs(Math.hypot(a - 0.065, y - 0.973, z - 0.09) - 0.02)));
            const mouth = (head ? 1 : 0) * smooth(0.5, 0.9, Math.abs(ny)) * SCOLD_MOUTH.inside([x, y, z], ny); c = over(c, [0.26, 0.035, 0.035], mouth);
            // (Hair: its crown, its nape all the way down, its beard, its brows.)
            const crown = head * smooth(1.015, 1.045, y + 0.1 * n2) * smooth(0.055, 0.03, a) * smooth(0.06, 0.02, z), nape = smooth(0.045, 0.02, a) * smooth(-0.35, -0.75, nz) * smooth(0.0, -0.03, z) * smooth(1.04, 0.98, y), beard = smooth(0.86, 0.83, y) * smooth(0.7, 0.78, y) * smooth(0.0, 0.5, nz) * smooth(0.055, 0.025, a) * smooth(0.16, 0.1, z), brow = on(/^brow/) * smooth(0.45, 0.8, on(/^brow/)) * smooth(0.0, 0.5, ny), long = Math.max(crown, 0.5 * nape, 0.75 * beard * (1 - mouth), 0.17 * brow);
            c = over(c, over(RUST, [0.2, 0.04, 0.012], smooth(0, 0.5, n2)), smooth(0.04, 0.12, long)); return [...c, Math.max(0, Math.min(1, Math.max(0.028 * (1 - mouth), long * (0.85 + 0.3 * n2))))];
        },
    };
