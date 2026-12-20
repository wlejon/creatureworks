import { mottle as noise } from "../../bodies/noise.js";
import { slabs, TOR_EYE, TOR_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const WET = [0.26, 0.028, 0.03];
// The tor: granite, each slab its own grey, ringed with lichen, sage and white and orange; moss (its only long hair) deep in the seams and over the top of it, where rain lies; under it an old soft hide, brown as peat, with down on its cheeks.
export const coat = {
        hair: { length: 0.075, shells: 40, density: 520, maxDist: 34, clump: 0.05 }, hangs: 0.2, rough: 0.8, sunk: 0.2, parts: true, laid: /^loin$/,
        at([x, y, z], [nx, ny, nz], on, deep, laid) {
            const n1 = noise(2.2 * x, 2.2 * y, 2.2 * z), n2 = noise(8 * x, 8 * y, 8 * z), n3 = noise(30 * x, 30 * y, 30 * z), n4 = noise(74 * x, 74 * y, 74 * z), HIDE = [0.17, 0.112, 0.07], DARK = [0.06, 0.04, 0.03], PALE = [0.33, 0.24, 0.165];
            const S = laid && slabs([x, y, z]); if (S) {
                const h = (k) => { const s = Math.sin(S.which * 12.9 + k * 78.2) * 43758.5; return s - Math.floor(s); }, g = 0.1 + 0.075 * h(1), warm = 0.03 * (h(2) - 0.5); let c = [g + warm, g, g - 0.6 * warm - 0.012].map((v) => v * (0.86 + 0.5 * n3 * n2 + 0.16 * n4));
                if (nx * x + ny * 0.4 + nz * z < -0.05 && ny < 0.2) return [...[0.05, 0.045, 0.035], 0];   // (under its rim)
                // (Lichen: rounds of it, paler or darker at their edge, where two sizes of noise rise together; each kind has its own places.)
                const spot = (f, o, at) => smooth(at, at + 0.07, noise(f * x + o, f * y - o, f * z + 2 * o) * 0.72 + 0.28 * n3), sage = spot(6.5, 3.1, 0.1), white = spot(11, 7.7, 0.32), rust = spot(5.2, 12.4, 0.26) * smooth(0.3, 0.9, h(3) + 0.3 * n1);
                c = over(c, [0.175, 0.195, 0.13], 0.7 * sage); c = over(c, [0.33, 0.33, 0.275], 0.6 * white); c = over(c, over([0.3, 0.125, 0.022], [0.4, 0.2, 0.04], smooth(-0.2, 0.4, n3)), 0.6 * rust);
                // (Moss: a cushion down each seam, broad on top and thin at its sides; over whole slabs along its back.)
                const wet = smooth(0.35, 0.95, ny), moss = Math.max(smooth(8 + 26 * wet + 12 * n2, 3 + 8 * wet, S.seam) * smooth(-0.15, 0.35, ny + 0.4 * n1), smooth(0.2, 0.42, n1 * 0.8 + 0.35 * n2 + 0.34 * wet - 0.2));
                c = over(c, over([0.03, 0.05, 0.01], [0.085, 0.105, 0.02], smooth(-0.3, 0.5, n2 + n3)), smooth(0.2, 0.6, moss));
                c = c.map((v) => v * (1 - 0.6 * smooth(9, 1, S.seam)));
                return [...c, Math.max(0, Math.min(1, moss * (0.62 + 0.3 * n2 + 0.25 * n3)))];
            }
            const head = on(/^head|^jaw|^ear/), leg = on(/^leg/), foot = on(/^leg\d\.3$/), K = 0.00235, px = 690 - z / K, py = 826 - y / K; let c = over(over(HIDE, DARK, smooth(0.0, 0.5, n2 + 0.4 * n1)), PALE, 0.5 * smooth(0.1, 0.6, n1 - 0.5 * ny)), long = 0.05, bare = 0;
            if (head > 0.02) {
                // (Its nose dark and wet; a pale ring round its eye and a dark one within; its muzzle and its chin pale.)
                const nose = smooth(126, 104, px + 0.25 * (py - 640)) * smooth(676, 664, py), E = TOR_EYE.at, e = Math.hypot(Math.abs(x) - E[0], y - E[1], z - E[2]) / TOR_EYE.r; c = over(c, PALE, 0.75 * smooth(0, 40, py - 640 + 14 * n2)); c = over(c, [0.4, 0.3, 0.21], 0.55 * smooth(0.6, 0.2, Math.abs(e - 2.1 - 0.25 * n2)));
                c = over(c, [0.035, 0.024, 0.02], 0.85 * smooth(1.7, 1.25, e)); c = over(c, [0.022, 0.018, 0.017], nose); bare = Math.max(nose, smooth(1.8, 1.3, e)); const inside = TOR_MOUTH.inside([x, y, z], ny); c = over(c, WET, inside); bare = Math.max(bare, inside); long = 0.2;
            }
            // (Its feet and its knees dusted with what it walks in; its nails horn.)
            c = over(c, [0.1, 0.074, 0.052], 0.5 * leg * smooth(740, 800, py)); c = over(c, [0.26, 0.22, 0.17], 0.8 * foot * smooth(0.45, 0.8, nz) * smooth(780, 796, py));
            return [...c, Math.max(0, long * (1 - bare) * (1 - foot) * (0.8 + 0.3 * n3))];
        },
    };
