import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// The hunter: bare charcoal hide, near black down its back, paler under, barred over its haunches and ringed down its tail; a long pale crest from its
// nape to its tail, pale plumes behind its thighs and at its tail's end, for those that run behind it in the dark.
// (`parts`: its eyes have lids, its claws go with their toes' skin, all that is put on it is bare; `sunk`: how deep its eyes may lie, of their size.)
export const coat = {
        hair: { length: 0.12, shells: 64, density: 620, maxDist: 60, clump: 0.016 }, rough: 0.55, parts: true, sunk: 0.5,
        at([x, y, z], [nx, ny, nz], on) {
            const BACK = [0.024, 0.021, 0.02], SMOKE = [0.165, 0.118, 0.077], UNDER = [0.25, 0.2, 0.145], EMBER = [0.2, 0.05, 0.017], BAR = [0.006, 0.006, 0.007], PALE = [0.5, 0.44, 0.35], STRAW = [0.25, 0.19, 0.125], FACE = [0.03, 0.029, 0.032], BONE = [0.15, 0.125, 0.1], LIP = [0.12, 0.048, 0.042], SHANK = [0.032, 0.028, 0.027], TOE = [0.07, 0.06, 0.054];
            const n1 = noise(11 * x, 11 * y, 11 * z), n2 = noise(37 * x, 37 * y, 37 * z), limb = on(/^leg/), tail = on(/^tail/), low = on(/^leg\d\.2$/), foot = on(/^leg\d\.3$/), head = on(/^head/), mid = Math.abs(x);
            const turn = mix(ny, 0.1 - 0.5 * Math.max(0, -nx * Math.sign(x)), limb), shade = smooth(0.75, -0.15, turn + 0.12 * n1);
            let c = over(BACK, SMOKE, shade); c = over(c, UNDER, (1 - limb) * (1 - 0.6 * tail) * smooth(-0.35, -0.85, ny + 0.15 * n1) + 0.6 * limb * smooth(-0.35, -0.85, nx * Math.sign(x)));
            // (Its throat and the front of its breast: ember, for those who meet it.)
            c = over(c, EMBER, (1 - limb) * (1 - tail) * smooth(0.12, 0.34, z) * smooth(0.25, -0.35, ny + 0.2 * n1) * (0.85 + 0.15 * n2));
            // (Its bars: slanted over its haunch and its flank, wide above and running out to points below, no two as long; across its thighs and its upper arms; rings on its tail.)
            const s = (z + 0.22 * (y - 0.6) + 0.016 * n1 + 0.005 * n2) / 0.088, nth = Math.floor(s + 0.5), ends = 0.5 + 0.09 * Math.sin(nth * 2.4) + 0.1 * smooth(-0.1, 0.3, z), wide = smooth(ends, ends + 0.2, y), fade = smooth(0.34, 0.14, z) * 0.75 + 0.25 * smooth(0.5, 0.3, z);
            const bar = smooth(-0.1, 0.12, 0.34 * wide - Math.abs(s - nth) + 0.03 * n2) * smooth(0, 0.15, wide) * fade * (1 - tail) * (1 - limb), across = limb * on(/^leg\d\.[01]$/) * smooth(0.0, 0.25, Math.sin(2 * Math.PI * (y + 0.1 * z + 0.012 * n1) / 0.075) - 0.45) * smooth(0.3, 0.4, y) * smooth(0.66, 0.58, y) * smooth(-0.1, 0.4, nx * Math.sign(x));
            const ring = tail * smooth(0.0, 0.3, Math.sin(2 * Math.PI * (z + 0.01 * n1) / 0.13)) * smooth(-0.42, -0.5, z);
            c = over(c, BAR, 0.92 * Math.max(bar, 0.8 * across, 0.9 * ring));
            // (Its crest, highest over its shoulders; thin on its tail.)
            const line = smooth(0.05, 0.012, mid + 0.008 * n2) * smooth(0.15, 0.65, ny), tall = smooth(-0.62, -0.3, z) * smooth(0.87, 0.78, z) * (0.42 + 0.58 * smooth(-0.1, 0.3, z) * smooth(0.82, 0.5, z)), crest = line * tall * (1 - limb);
            const plume = smooth(-0.2, -0.75, nz + 0.1 * n1) * on(/^(leg[02]\.[01]|pelvis)$/) * smooth(0.34, 0.46, y) * smooth(0.71, 0.61, y) * smooth(-0.2, -0.27, z) * (1 - tail), flag = smooth(-1.04, -1.3, z + 0.03 * n2);
            c = over(c, over(STRAW, PALE, Math.max(0, Math.min(1, 0.6 + 0.45 * n2 + 0.3 * n1))), Math.min(1, 1.15 * Math.max(crest, 0.95 * plume, flag)));
            // (Its face from behind its eyes: the keel of its nose worn pale, its lips dark flesh.)
            const v = (z - 0.81) / 1.2, face = head * smooth(0.0, 0.09, v + 0.012 * n1), mouth = 0.697 + 0.177 * (1.182 - z);
            let f = over(FACE, SHANK, 0.5 + 0.5 * n1); f = over(f, BONE, 0.55 * smooth(0.02, 0.006, mid + 0.004 * n2) * smooth(0.1, 0.5, ny) * smooth(0.1, 0.16, v)); f = over(f, LIP, 0.7 * smooth(0.011, 0.003, Math.abs(y - mouth)) * smooth(0.9, 0.96, z));
            c = over(c, f, face);
            const shank = Math.min(1, low + foot + on(/^leg\d\.1$/) * smooth(0.3, 0.2, y)), bare = Math.min(1, face + shank); c = over(c, over(SHANK, TOE, foot * (0.5 + 0.4 * n2)), shank);
            return [...c, (1 - bare) * Math.max(crest * (0.82 + 0.18 * n2), 0.75 * plume, 0.4 * flag * (1 - 0.7 * smooth(-1.31, -1.385, z)))];
        },
    };
