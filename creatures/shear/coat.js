// The shear's coat: wind-tight alpine fleece — deep storm-slate / basalt-indigo along its back, shoulders and upper flanks with frosted
// silver guard streaks, transitioning unevenly through weathered smoke-taupe into lush warm frost-ivory wool covering its deep breast keel,
// front of neck, and belly; stark glacier-ivory cranial wind-crest and tail rudder vane; dark anti-glare eye mask with subtle silver cheek
// contour; crisp tucked pleated saffron-vermilion throat signal pouch; bare weathered dark granite shins and 3-toed crampon paws.
import { mottle as noise } from "../../bodies/noise.js";
import { SHEAR_MOUTH } from "./body.js";

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.max(0, Math.min(1, t));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

const SLATE = [0.026, 0.034, 0.050];
const BASALT = [0.010, 0.013, 0.021];
const FROST = [0.105, 0.115, 0.130];
const TAUPE = [0.10, 0.092, 0.082];
const IVORY = [0.49, 0.46, 0.405];
const CREAM = [0.35, 0.315, 0.265];
const SAFFRON = [0.56, 0.16, 0.022];
const VERMILION = [0.40, 0.055, 0.014];
const MASK = [0.010, 0.013, 0.020];
const SHIN = [0.030, 0.032, 0.036];
const SOLE = [0.020, 0.020, 0.022];
const WET = [0.12, 0.022, 0.024];

export const SHEAR_COAT = {
    hair: { length: 0.068, shells: 36, density: 760, maxDist: 60, clump: 0.015 },
    rough: 0.58, sunk: 0.32, parts: true,
    at([x, y, z], [nx, ny, nz], on) {
        const X = Math.abs(x);
        const n1 = noise(6 * x, 6 * y, 6 * z), n2 = noise(21 * x, 21 * y, 21 * z), n3 = noise(58 * x, 58 * y, 26 * z);
        const limb = Math.min(1, on(/^leg/)), shin = on(/^leg\d\.[23]$/), foot = on(/^leg\d\.3$/), tail = on(/^tail/), head = on(/^(head|jaw)/);

        // --- Body fleece: dark storm-slate dorsally with frosted silver wind-streaks.
        let c = over(SLATE, BASALT, clamp(0.68 * smooth(0.32, 0.90, ny) + 0.32 * smooth(0.15, 0.75, n2)));
        c = over(c, FROST, 0.24 * (1 - foot) * smooth(-0.2, 0.5, ny + 0.2 * n1) * smooth(0.1, 0.7, n3));

        // Generous lush frost-ivory breast-keel, front-of-neck, and belly wool — transitioning unevenly through warm smoke-taupe!
        const edgeNoise = 0.065 * n1 + 0.035 * n2 + 0.018 * n3;
        const neckFront = on(/^neck/) * smooth(-0.18, 0.42, nz - 0.32 * ny + edgeNoise) * smooth(0.115, 0.045, X + 0.025 * n2);
        const chestWool = (1 - limb) * smooth(-0.22, 0.30, z + edgeNoise) * smooth(1.06, 0.78, y + 0.07 * n2) * smooth(0.30, -0.45, ny - 0.65 * nz);
        const belly = (1 - limb) * (1 - tail) * smooth(-0.22, -0.74, ny + 0.18 * n1) * smooth(-0.48, -0.15, z);
        const paleZone = clamp(Math.max(neckFront, chestWool, 0.88 * belly));
        const taupeBand = clamp(smooth(0.04, 0.38, paleZone) * smooth(0.86, 0.42, paleZone) + 0.28 * smooth(-0.25, 0.2, ny) * smooth(0.1, 0.6, n1) * (1 - limb));
        c = over(c, TAUPE, 0.68 * taupeBand);
        c = over(c, over(CREAM, IVORY, clamp(0.45 + 0.45 * n2 + 0.2 * n3)), smooth(0.24, 0.74, paleZone));

        // --- Legs: dark slate fleece thinning organically above the knees/hocks into weathered dark granite bare shins & crampon paws.
        const bareShin = clamp(foot + 0.88 * shin + limb * smooth(0.42, 0.26, y + 0.045 * n2));
        c = over(c, over(SHIN, BASALT, 0.35 + 0.4 * n2), 0.92 * bareShin);
        const sole = foot * smooth(-0.25, -0.65, ny);
        c = over(c, SOLE, sole);

        // --- Tail: dark basalt-slate shaft ending in a bold glacier-ivory vertical rudder vane.
        const vane = tail * smooth(-1.38, -1.56, z + 0.025 * n2);
        const vaneRim = vane * smooth(0.024, 0.040, Math.abs(y - 0.59) + 0.008 * n2);
        c = over(c, BASALT, 0.58 * tail * (1 - vaneRim));
        c = over(c, IVORY, clamp(0.88 * vaneRim + 0.88 * tail * smooth(-1.66, -1.75, z)));

        // --- Head: deep dark anti-glare face-mask surrounding the eye & snout, subtle silver lower-cheek sweep, stark glacier-ivory cranial crest.
        const eyeDist = Math.hypot(X - 0.0505, y - 1.472, z - 0.822);
        if (head > 0.05) {
            const h = smooth(0.05, 0.45, head);
            const mask = h * smooth(0.75, 0.85, z + 0.015 * n2);
            c = over(c, over(MASK, SLATE, 0.20 + 0.22 * n2), 0.92 * mask);
            // Subtle pale frost-silver lower cheek sweep tucked well BELOW the dark anti-glare eye ring!
            const cheekBar = h * smooth(0.022, 0.006, Math.abs(y - 1.428 + 0.10 * (z - 0.78))) * smooth(0.68, 0.75, z) * smooth(0.84, 0.78, z) * smooth(0.030, 0.050, X) * smooth(0.036, 0.054, eyeDist);
            c = over(c, CREAM, 0.62 * cheekBar);
            // Extra dark anti-glare orbital ring directly around the eye under the brow visor.
            c = over(c, MASK, 0.92 * h * smooth(0.044, 0.026, eyeDist));
            // Swept cranial wind-crest: stark glacier-ivory blade catching hard high-altitude sunlight!
            const crest = h * smooth(1.488, 1.522, y - 0.05 * (z - 0.80) + 0.008 * n2) * smooth(0.91, 0.83, z) * smooth(0.054, 0.022, X);
            c = over(c, over(CREAM, IVORY, clamp(0.55 + 0.45 * smooth(1.50, 1.59, y) + 0.15 * n3)), 0.95 * crest);
            // Bare dark chiselled wind-snout tip.
            const snout = h * smooth(0.895, 0.955, z + 0.012 * n2);
            c = over(c, [0.015, 0.017, 0.021], 0.92 * snout);
        }

        // Crisp tucked pleated saffron-vermilion gular resonance pouch strictly under rear jaw & upper throat (clean cut before frost-ivory neck wool, no downward drip!).
        const pouch = smooth(0.90, 0.84, z) * smooth(0.68, 0.74, z) * smooth(1.392, 1.358, y) * smooth(1.318, 1.348, y + 0.01 * n2) * smooth(0.046, 0.016, X + 0.006 * n2);
        const pleat = 0.5 + 0.5 * Math.sin(195 * x + 5 * n2);
        c = over(c, over(VERMILION, SAFFRON, clamp(0.32 + 0.48 * pleat + 0.20 * smooth(1.38, 1.33, y))), 0.95 * pouch);

        // Wet dark red all over the inside of its mouth, short of its lips' edge (wear.js evens its colours over 16 rounds: nearer, they would be painted).
        const md = y - SHEAR_MOUTH.lip(z);
        const roof = md > -0.002 && md < 0.02 ? smooth(-0.45, -0.75, ny) : 0;
        const floor = md < 0.002 && md > -0.02 ? smooth(0.45, 0.75, ny) : 0;
        const mouthIn = (head > 0.15 ? 1 : 0) * Math.max(roof, floor) * smooth(0.026 - 0.12 * Math.max(0, z - 0.9), 0.014 - 0.08 * Math.max(0, z - 0.9), X) * smooth(0.79, 0.82, z) * smooth(0.99, 0.95, z);
        c = over(c, WET, mouthIn);

        // --- Hairiness (0..1 of 6.8 cm): lush insulating wool on chest keel & wing-root cuffs, smooth nape-to-back fleece (no lumpy nape bump!), fine nap on face; bare on crest blade, snout tip, pouch, shins, soles & tail rudder.
        const wingCuff = smooth(0.20, 0.08, Math.hypot(0.7 * (X - 0.135), y - 1.11, 0.8 * (z - 0.22))) * (1 - limb);
        const chestFluff = 0.85 * chestWool + 0.65 * neckFront;
        const bodyHair = Math.max(0.78 * wingCuff, chestFluff, mix(0.44, 0.24, limb) * (1 - 0.65 * tail));
        const faceNap = mix(0.22, 0.04, smooth(0.76, 0.90, z));
        const eyeClear = smooth(0.027, 0.048, eyeDist);
        const crestBare = head * smooth(1.490, 1.524, y - 0.05 * (z - 0.80));
        const snoutBare = head * smooth(0.90, 0.955, z + 0.012 * n2);
        const bare = clamp(Math.max(bareShin, sole, pouch, crestBare, snoutBare, mouthIn, 0.85 * vane));
        const len = mix(bodyHair, faceNap, smooth(0.66, 0.80, z) * smooth(1.34, 1.44, y)) * (0.14 + 0.86 * eyeClear) * (1 - bare);

        return [...c, clamp(len)];
    },
};
export const coat = SHEAR_COAT;
