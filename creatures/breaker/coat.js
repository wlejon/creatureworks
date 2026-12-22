import { mottle as noise } from "../../bodies/noise.js";
import { BREAKER_MOUTH, RIM } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The breaker: hide like wet slate, folded, dusted with the ground it goes over; its shield old bone, stained in its seams, chipped pale.
export const coat = {
        rough: 0.82, parts: true, sunk: 0.45,
        at([x, y, z], [nx, ny, nz], on) {
            const SLATE = [0.05, 0.046, 0.045], DARK = [0.02, 0.018, 0.018], DUST = [0.19, 0.14, 0.09], CLAY = [0.11, 0.07, 0.048], BONE = [0.43, 0.34, 0.22], STAIN = [0.14, 0.085, 0.045], CHALK = [0.62, 0.54, 0.4];
            const n1 = noise(4 * x, 4 * y, 4 * z), n2 = noise(13 * x, 13 * y, 13 * z), n3 = noise(45 * x, 45 * y, 45 * z), head = on(/^head|^neck|^jaw/), limb = on(/^leg/), foot = on(/^leg\d\.3$/), tail = on(/^tail/);
            let c = over(SLATE, DARK, smooth(-0.1, 0.6, n1 + 0.4 * n2)); c = over(c, DUST, 0.55 * smooth(0.1, 0.9, ny + 0.35 * n2)); c = over(c, CLAY, 0.6 * smooth(0.1, -0.7, ny + 0.2 * n1) * (1 - limb)); c = over(c, DUST, 0.7 * smooth(0.5, 0.05, y + 0.12 * n2) * limb); c = over(c, over(DARK, DUST, 0.5), 0.5 * foot);
            // (Its shield: its crown, its forehead, its brow, and the lumps of bone under its eyes, as its face's picture has it, px of it here. Its muzzle, and what its eyes lie in, are bare and dark.)
            const [py, half] = [800 - y / 0.0029, Math.abs(x) / 0.0029], px = 400 - z / 0.0029, [off, r, rx, out] = RIM.reduce((s, q) => { const d = Math.hypot(px - q[0], py - q[1], half - q[3]); return d < s[0] ? [d, q[2], q[0], q[3]] : s; }, [1e9, 1, 0, 0]),   /* (its rim: how far off the nearest of it is) */ under = smooth(-3, 3, py - 336 - 0.85 * (62 - half)), lump = smooth(19, 5, Math.hypot(half - 54 + 0.3 * (py - 374), 0.7 * (py - 374)) + 8 * n2 + 3 * n3) * smooth(0.45, 0.52, z);
            const rim = smooth(1.22, 1.08, off / r + 0.12 * n2), way = 0.5 * ny + 0.87 * nz, shield = head * Math.max(rim * smooth(328, 318, py), smooth(3, -5, px - rx + 0.3 * (half - out)) * smooth(4, -4, half - out - 4) * smooth(367, 355, py + 5 * n2) * (1 - under) * smooth(0.05, 0.25, way), 0.75 * lump), edge = shield * (1 - rim) * smooth(2.1, 1.2, off / r);
            let b = over(BONE, STAIN, 0.35 + 0.5 * n1); b = over(b, CHALK, 0.75 * smooth(0.15, 0.6, n2 + 0.35 * smooth(0.05, 0.0, Math.abs(x)))); b = over(b, STAIN, 0.7 * edge);
            c = over(c, over(DARK, CLAY, 0.4), 0.6 * head * (1 - shield)); c = over(c, b, shield);
            const d = y - BREAKER_MOUTH.lip(z); c = over(c, [0.03, 0.018, 0.016], 0.8 * head * smooth(0.02, 0.006, Math.abs(d)) * smooth(0.82, 0.86, z)); c = over(c, over([0.035, 0.01, 0.01], [0.11, 0.028, 0.026], smooth(0.68, 0.88, z)), head * smooth(45, 39, half) * smooth(0.955, 0.93, z) * smooth(0.64, 0.68, z) * smooth(0.055, 0.04, Math.abs(d)));
            return [...c, 0];
        },
    };
