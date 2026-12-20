import { mottle as noise } from "../../bodies/noise.js";
import { SPRITE_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const WET = [0.26, 0.028, 0.03];
// The small one: a jewel, green as a beetle down its back and blue along its sides, freckled gold, its belly cream, its toes copper.
export const coat = {
        rough: 0.34, parts: true, sunk: 0.1,
        at([x, y, z], [nx, ny, nz], on) {
            const GREEN = [0.012, 0.15, 0.07], TEAL = [0.008, 0.1, 0.13], BLUE = [0.02, 0.04, 0.2], CREAM = [0.6, 0.43, 0.2], COPPER = [0.3, 0.11, 0.035], GOLD = [0.75, 0.48, 0.09];
            const n1 = noise(6 * x, 6 * y, 6 * z), n2 = noise(24 * x, 24 * y, 24 * z), n3 = noise(60 * x, 60 * y, 60 * z), head = on(/^head|^ear|^jaw/), limb = on(/^leg/), low = on(/^leg\d\.[23]$/), tail = on(/^tail/), far = smooth(-0.7, -2.4, z);
            let c = over(GREEN, TEAL, smooth(0.75, 0.15, ny + 0.25 * n1)); c = over(c, BLUE, 0.85 * smooth(0.3, -0.25, ny + 0.2 * n1) * (1 - 0.5 * limb));
            c = over(c, CREAM, (1 - limb) * (1 - 0.8 * far) * smooth(0.35, 0.75, -ny + 0.12 * n2)); c = over(c, CREAM, 0.5 * limb * smooth(0.3, 0.9, -nx * Math.sign(x)));
            // (A line of gold along each side from its eye to its tail, broken into drops; freckles over its back.)
            const line = smooth(0.2, 0.05, Math.abs(ny - 0.22 + 0.1 * n1)) * smooth(0.0, 0.5, Math.sin(2 * Math.PI * (z + 0.02 * n2) / 0.115)) * (1 - limb) * (1 - head); c = over(c, GOLD, 0.9 * line); c = over(c, GOLD, 0.8 * smooth(0.5, 0.62, n2) * smooth(0.1, 0.5, ny) * (1 - tail));
            c = over(c, COPPER, 0.85 * low); c = over(c, over(COPPER, [0.1, 0.03, 0.12], 0.5 + 0.5 * n1), far);
            // (Its face: a dark mask through its eyes, its lips and throat cream.)
            const mask = head * smooth(0.16, 0.09, Math.hypot((y - 0.852) * 1.5, (z - 1.32) * 0.75)) ; c = over(c, [0.012, 0.03, 0.05], 0.75 * mask); c = over(c, CREAM, 0.9 * head * smooth(0.762, 0.742, y + 0.004 * n3)); c = over(c, GOLD, 0.7 * head * smooth(1.46, 1.58, z) * smooth(0.75, 0.78, y)); c = over(c, WET, (head || on(/^jaw/) ? 1 : 0) * SPRITE_MOUTH.inside([x, y, z], ny));
            return [...c, 0];
        },
    };
