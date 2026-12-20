import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The twain: umber hair to its shins, ochre where the sun has it, black and matted at its hem; a ruff about its shoulders, longest of all, that its necks stand up out of. Its feet bare horn.
export const coat = {
        hair: { length: 0.3, shells: 63, density: 260, maxDist: 40, clump: 0.06 }, hangs: 1, rough: 0.85, sunk: 0.1, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const UMBER = [0.085, 0.045, 0.02], DEEP = [0.026, 0.014, 0.008], OCHRE = [0.26, 0.135, 0.04], HORN = [0.13, 0.1, 0.085], n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), foot = on(/^leg\d\.3$/), shin = on(/^leg\d\.2$/), limb = on(/^leg/);
            let c = over(UMBER, DEEP, smooth(-0.05, 0.55, n1 + 0.4 * n2)); c = over(c, OCHRE, 0.8 * smooth(0.1, 0.75, ny + 0.5 * n1) * smooth(0.5, 0.75, y)); c = over(c, OCHRE, 0.35 * smooth(0.2, 0.5, n2)); c = over(c, DEEP, 0.7 * smooth(0.45, 0.25, y));
            const bare = Math.max(foot, 0.9 * shin * smooth(0.22, 0.12, y)); c = over(c, HORN, bare); const ruff = smooth(0.12, 0.3, z) * smooth(0.55, 0.75, y) * (1 - Math.min(1, limb));
            return [...c, Math.max(0, Math.min(1, (1 - bare) * (0.62 + 0.38 * ruff + 0.12 * n1) * (1 - 0.35 * Math.min(1, limb))))];
        },
    };
