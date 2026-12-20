import { mottle as noise } from "../../bodies/noise.js";
import { DRAGON_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const WET = [0.26, 0.028, 0.03];
// The great dragon: black as iron down its back, the dark red of a banked fire along its flanks; broad plates of old gold down its throat and belly; its face worn, its feet near black.
export const coat = {
        rough: 0.5, parts: true, sunk: 0.35,
        at([x, y, z], [nx, ny, nz], on) {
            const IRON = [0.012, 0.011, 0.013], EMBER = [0.085, 0.016, 0.009], RUST = [0.15, 0.045, 0.016], GOLD = [0.3, 0.185, 0.075], PALE = [0.42, 0.3, 0.15], SHANK = [0.02, 0.015, 0.015];
            const n1 = noise(4 * x, 4 * y, 4 * z), n2 = noise(15 * x, 15 * y, 15 * z), n3 = noise(45 * x, 45 * y, 45 * z), neck = on(/^neck/), head = on(/^head|^ear|^jaw/), limb = on(/^leg/), low = on(/^leg\d\.[23]$/), tail = on(/^tail/);
            const down = mix(-ny, 0.75 * nz - 0.66 * ny, neck), out = nx * Math.sign(x);
            let c = over(IRON, EMBER, smooth(0.75, -0.2, ny + 0.2 * n1) * (0.75 + 0.25 * n2) * (1 - 0.5 * tail)); c = over(c, RUST, 0.5 * smooth(0.25, -0.45, ny + 0.25 * n2) * (1 - limb) * (1 - neck * 0.4));
            c = over(c, RUST, 0.55 * limb * smooth(-0.1, -0.8, out + 0.2 * n1));
            const plates = (1 - limb) * (1 - head) * smooth(0.6, 0.74, down + 0.02 * n2) * smooth(-2.6, -1.4, z); c = over(c, over(GOLD, PALE, 0.5 + 0.5 * n1), plates);
            c = over(c, SHANK, 0.9 * low); c = over(c, IRON, 0.35 * smooth(0.2, 0.75, n2) * (1 - plates));
            // (Its face: scarred and paler along its brow and its nose, its lips dark; its jaw gold beneath.)
            const face = head * smooth(1.36, 1.46, z), lip = smooth(0.028, 0.01, Math.abs(y - (1.806 + 0.02 * smooth(1.7, 1.5, z)))) * smooth(1.49, 1.54, z);
            c = over(c, over(IRON, [0.1, 0.05, 0.03], 0.45 + 0.4 * n3), 0.8 * face); c = over(c, over(GOLD, RUST, 0.5), 0.75 * head * smooth(0.45, 0.8, -ny) * smooth(1.82, 1.78, y)); c = over(c, [0.03, 0.01, 0.008], 0.85 * lip * face);
            c = over(c, WET, (head || on(/^jaw/) ? 1 : 0) * DRAGON_MOUTH.inside([x, y, z], ny));
            return [...c, 0];
        },
    };
