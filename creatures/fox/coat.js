// A red fox in winter (colours linear, read off draw/fox_p_coat.png and scaled to albedo by its grey ground): rust over its sides and
// shoulders, grizzled paler along its back; white from its lips down its throat and chest, cream under its belly; black stockings from
// mid-forearm and hock down; its brush rust, darker along its top, ending in white; its nose black.
import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t)))), smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const RUST = [0.2, 0.065, 0.018], GOLD = [0.27, 0.12, 0.045], GRIZZLE = [0.24, 0.13, 0.075], WHITE = [0.32, 0.3, 0.265], CREAM = [0.27, 0.22, 0.17], BLACK = [0.009, 0.008, 0.007], DUSK = [0.1, 0.045, 0.022], TIP = [0.45, 0.43, 0.37];
// (Where things are, m: its nose is at z 0.47, its eyes at about z 0.38, y 0.457; its brush ends at z -0.52.)
export const coat = {
    hair: { length: 0.06, shells: 40, density: 700, maxDist: 60, clump: 0.02 }, rough: 0.7, parts: true, sunk: 0.35,
    at([x, y, z], [nx, ny, nz], on) {
        const fleck = 0.5 + 0.5 * noise(70 * x, 70 * y, 70 * z), ragged = 0.03 * noise(18 * x, 18 * y, 18 * z), head = on(/^head$/), neck = on(/^neck/), tail = on(/^tail/);
        const fore = on(/^leg[13]\./), hind = on(/^leg[02]\./), legs = fore + hind;
        // Rust, more golden on its face and flanks' tops; grizzled pale along its back, the guard hairs' tips.
        let c = over(RUST, GOLD, 0.5 * head);
        c = over(c, GRIZZLE, (1 - head) * (1 - legs) * (1 - tail) * smooth(0.45, 0.85, ny) * (0.5 + 0.5 * fleck));
        // White: its lips, its chin, its throat and chest, falling down between its fore legs; cream under its belly and inside its thighs.
        const muzzle = head * smooth(0.445, 0.43, y + ragged) * smooth(0.3, 0.36, z), throat = (neck + on(/^chest$/)) * smooth(-0.1, -0.6, ny + 2 * ragged) * smooth(0.05, 0.2, z);
        const cheek = head * smooth(0.0, -0.5, ny + ragged) * smooth(0.25, 0.33, z);
        c = over(c, WHITE, Math.min(1, muzzle + throat + cheek));
        c = over(c, CREAM, (1 - head) * (1 - neck) * (1 - legs) * (1 - tail) * smooth(-0.55, -0.85, ny + ragged) * smooth(0.15, -0.05, z));
        // Black stockings: the fore legs from half down the forearm, the hind from the hock, ragged at their tops; the backs of the thighs rust.
        // (Each leg's bones: .0 its upper arm or thigh, .1 its forearm or shank, .2 its cannon, .3 its paw.)
        const stocking = on(/^leg[13]\.[23]$/) + on(/^leg[13]\.1$/) * smooth(0.17, 0.13, y + ragged) + on(/^leg[02]\.3$/) + on(/^leg[02]\.2$/) * smooth(0.13, 0.1, y + ragged);
        c = over(c, BLACK, Math.min(1, stocking));
        // Its brush: darker along its top and at the root's band, white at its tip.
        c = over(c, DUSK, tail * 0.7 * smooth(0.3, 0.9, ny) * (0.6 + 0.4 * fleck));
        c = over(c, TIP, tail * smooth(-0.42, -0.47, z + ragged));
        // Its nose bare and black; dark round its eyes' front corners, down to its lips (its tear lines).
        const nose = head * smooth(0.463, 0.468, z) * smooth(0.413, 0.417, y), tear = head * smooth(0.012, 0.004, Math.abs(Math.abs(x) - 0.017)) * smooth(0.36, 0.42, z) * smooth(0.46, 0.44, y) * smooth(0.42, 0.435, y);
        c = over(c, [0.012, 0.01, 0.009], Math.min(1, nose + 0.7 * tear));
        c = c.map((v) => v * (0.88 + 0.24 * fleck));
        // Its hair: long on its body and longest on its brush and ruff, short on its face, its legs and its feet; none on its nose.
        const long = 0.5 * (1 - head - legs - tail) + tail + 0.15 * neck + 0.17 * head + 0.2 * legs;
        return [...c, Math.max(0, Math.min(1, long)) * (1 - nose)];
    },
};
