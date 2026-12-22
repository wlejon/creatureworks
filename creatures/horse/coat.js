import { mottle as noise } from "../../bodies/noise.js";
import { HORSE_NOSTRIL, HORSE_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The horse: a bay. Red brown, darker along its back, golden at its flanks and inside its legs; black from its knees and hocks down, round its muzzle and at its ears' rims; a star on its brow, and one white sock.
export const coat = {
        hair: { length: 0.009, shells: 16, density: 1300, maxDist: 25 }, rough: 0.5, parts: true, sunk: 0.15,
        at([x, y, z], [nx, ny, nz], on) {
            const BAY = [0.05, 0.0215, 0.0117], DEEP = [0.021, 0.0096, 0.0062], GOLD = [0.09, 0.0455, 0.024], BLACK = [0.011, 0.0088, 0.008], GREY = [0.024, 0.0195, 0.0185], WHITE = [0.68, 0.63, 0.56], n1 = noise(3.5 * x, 3.5 * y, 3.5 * z), n2 = noise(16 * x, 16 * y, 16 * z), n3 = noise(60 * x, 60 * y, 60 * z);
            const head = on(/^(head|jaw)$/), limb = on(/^leg\d\.[123]$/), hind = on(/^leg[02]/), tail = on(/^tail\d?$/);
            let c = over(BAY, DEEP, 0.75 * smooth(0.25, 0.95, ny + 0.25 * n1)); c = over(c, GOLD, 0.6 * smooth(0.1, -0.75, ny + 0.25 * n1) * (1 - limb)); c = over(c, GOLD, 0.35 * smooth(0.2, 0.8, -nx * Math.sign(x)) * on(/^leg/) * smooth(0.6, 0.8, y));
            // (Dapples, hardly to be seen, over its haunches and its barrel.)
            c = over(c, GOLD, 0.16 * smooth(0.15, 0.5, noise(19 * x, 19 * y, 19 * z)) * (1 - head) * (1 - limb) * smooth(0.95, 1.05, y));
            const knee = hind > 0.5 ? 0.64 : 0.6, points = smooth(knee + 0.16, knee - 0.06, y + 0.05 * n1 + 0.03 * n2) * on(/^leg/); c = over(c, BLACK, 0.96 * points);
            c = over(c, BLACK, 0.85 * tail); c = over(c, BLACK, 0.5 * smooth(0.035, 0.012, Math.abs(x) + 0.01 * n2) * smooth(0.6, 0.95, ny) * (1 - head));   // a dark line down its back
            const sock = on(/^leg0/) * smooth(0.25, 0.2, y + 0.025 * n2 + 0.02 * n1); c = over(c, WHITE, sock);
            if (head > 0.3) {
                // (Places on its head, in metres from the tip of its nose, up along its face.)
                const dy = y - 1.65, dz = z - 1.49, up = 0.77 * dy - 0.64 * dz, e = Math.hypot((Math.abs(x) - 0.1) * 0.7, y - 1.896, z - 1.22);
                const muzzle = smooth(0.2, 0.06, up + 0.02 * n1 + 0.015 * n2); c = over(c, GREY, 0.9 * muzzle * head); c = over(c, BLACK, 0.7 * smooth(0.06, 0.03, e)); c = over(c, GOLD, 0.35 * smooth(0.1, 0.06, e) * smooth(0.04, 0.06, e) * (1 - muzzle));
                // (A star that runs out downward in a narrow snip, its edge ragged.)
                const star = Math.min(Math.abs(x - 0.004) / Math.max(0.004, 0.026 * smooth(0.2, 0.4, up) * smooth(0.455, 0.405, up)), 9) + 0.5 * n2 + 0.3 * n3; c = over(c, WHITE, smooth(1.1, 0.8, star) * smooth(0.22, 0.26, up) * smooth(0.46, 0.44, up) * smooth(0.1, 0.4, nz));
                // (Its nostril: dark, and darker in it.)
                const [A, B] = HORSE_NOSTRIL, ab = B.map((v, i) => v - A[i]), p = [0.4 * (Math.abs(x) - A[0] + 0.015), y - A[1] - 0.008, z - A[2] + 0.012], k = Math.max(0, Math.min(1, (p[0] * ab[0] + p[1] * ab[1] + p[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2))), hole = Math.hypot(...p.map((v, i) => v - k * ab[i])); c = over(c, [0.006, 0.004, 0.004], 0.95 * smooth(0.022, 0.012, hole));
                // (What faces out is its lips, not its mouth.)
                const wet = HORSE_MOUTH.inside([x, y, z], ny) * head * smooth(0.55, 0.2, nx * Math.sign(x)) * smooth(0.6, 0.25, nz); c = over(c, [0.09, 0.03, 0.028], wet);
                return [...c, Math.max(0, (1 - wet) * mix(0.75, 0.15, muzzle) * (1 - 0.8 * smooth(0.045, 0.025, e)) * smooth(0.02, 0.035, hole))];
            }
            return [...c.map((v) => v * (1 + 0.12 * n2)), mix(1, 0.75, limb)];
        },
    };
