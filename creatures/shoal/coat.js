import { mottle as noise } from "../../bodies/noise.js";
import { SHOAL_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// The shoal: bare tidal-flat hide — weathered blue-slate over its arched shingle-armoured back mottled like rippled wet mud,
// warm oyster-chalk flanks and belly, dark charcoal tidal silt staining its lower wading shins and broad webbed mud-shoes,
// weathered ivory-horn along the crescent skimmer rim, and a muted dusty-rose pleated throat pouch tucked beneath its jaw.
export const coat = {
        rough: 0.68, parts: true, sunk: 0.12,
        at([x, y, z], [nx, ny, nz], on) {
            const SLATE = [0.068, 0.084, 0.098], DEEP = [0.022, 0.029, 0.038], SILVER = [0.18, 0.20, 0.215];
            const SHELL = [0.11, 0.12, 0.125], OYSTER = [0.29, 0.28, 0.25], SILT = [0.018, 0.019, 0.022];
            const RIM = [0.34, 0.315, 0.27], CORAL = [0.24, 0.092, 0.078], BLUSH = [0.12, 0.068, 0.066], WET = [0.26, 0.028, 0.03];
            const n1 = noise(4.5 * x, 4.5 * y, 4.5 * z), n2 = noise(17 * x, 17 * y, 17 * z), n3 = noise(48 * x, 48 * y, 48 * z);
            const limb = on(/^leg/), low = on(/^leg\d\.[23]$/), foot = on(/^leg\d\.3$/), head = on(/^head|^jaw/), tail = on(/^tail/), neck = on(/^neck/);
            const mid = Math.abs(x);
            // Richer countershaded tidal camouflage: dark weathered blue-slate above, dappled slate-grey mid-flank, warm oyster belly.
            let c = over(SLATE, DEEP, 0.58 * smooth(-0.05, 0.72, ny + 0.22 * n1));
            // Organic tidal-ripple & salt-silt mottling sweeping down the shoulders, back, and upper flanks.
            const upper = (1 - limb) * (1 - head) * smooth(-0.1, 0.55, ny + 0.15 * n1);
            const ripple = smooth(-0.15, 0.85, Math.sin(13 * z + 5.5 * n1 + 2.8 * n2 + 4 * y)) * (0.4 + 0.6 * smooth(-0.2, 0.6, n2));
            c = over(c, SILVER, 0.26 * upper * ripple);
            // Weathered mussel-shell dorsal carapace saddle with subtle darker margin so it integrates smoothly into the shoulders.
            const back = (1 - limb) * (1 - head) * (1 - neck) * smooth(0.22, 0.68, ny) * smooth(-0.68, -0.44, z) * smooth(0.48, 0.26, z);
            const margin = smooth(0.24, 0.17, mid) * smooth(0.11, 0.17, mid) * back;
            c = over(c, over(SHELL, DEEP, 0.45 + 0.35 * n2), 0.75 * back);
            c = over(c, DEEP, 0.55 * margin);
            // Warm oyster-chalk flanks, belly, chest underside, and inner thighs.
            const under = (1 - limb) * (1 - 0.35 * tail) * smooth(-0.14, -0.76, ny + 0.18 * n1) * smooth(1.26, 0.94, z);
            const flank = (1 - limb) * (1 - head) * smooth(0.12, -0.48, ny + 0.16 * n1) * smooth(1.22, 0.90, y);
            c = over(c, OYSTER, Math.min(1, 0.82 * under + 0.36 * flank));
            c = over(c, OYSTER, 0.48 * limb * smooth(-0.1, -0.75, nx * Math.sign(x) + 0.12 * n1) * smooth(0.38, 0.68, y));
            // (It is the colour of what it sieves out of the mud: rose up its neck to its cheeks, flushed along its flanks and its thighs' fronts, deep coral at its knees.)
            const ROSE = [0.36, 0.094, 0.07], DEEPER = [0.22, 0.045, 0.04], blot = smooth(-0.35, 0.5, n1 + 0.45 * n2);
            c = over(c, over(ROSE, DEEPER, 0.3 + 0.5 * n2 + 0.3 * smooth(0, 0.7, ny)), (0.92 * neck + 0.7 * head * smooth(1.42, 1.28, z) * (1 - smooth(1.33, 1.38, y))) * smooth(0.7, 1.06, z + 0.09 * n1 + 0.05 * n2));
            c = over(c, over(ROSE, DEEPER, smooth(0.6, 0.35, y)), limb * smooth(0.8, 0.6, y + 0.06 * n1 + 0.03 * n2) * (0.8 + 0.2 * blot));
            // Mud-stained dark charcoal shins and broad webbed mud-shoes, splashed organically up the wading legs.
            const mud = Math.min(1, foot + low * smooth(0.36, 0.16, y + 0.08 * n1 + 0.04 * n2) + 0.4 * limb * smooth(0.4, 0.20, y + 0.08 * n1 + 0.03 * n2));
            c = over(c, over(SILT, [0.055, 0.054, 0.050], 0.28 + 0.48 * n2 + 0.22 * foot), mud * 0.92);
            // Tail: dark slate dorsal ridge & rudder tip, pale oyster lower edge.
            c = over(c, DEEP, 0.65 * tail * smooth(-0.1, 0.55, ny));
            c = over(c, DEEP, 0.55 * tail * smooth(-1.15, -1.70, z));
            c = over(c, OYSTER, 0.55 * tail * smooth(-0.2, -0.75, ny) * smooth(-1.55, -0.95, z));
            // Head: dark wet slate over the brow & eye-hoods, pale weathered horn along the broad flat crescent skimmer rim.
            const hood = head * smooth(1.35, 1.43, y) * smooth(1.18, 1.28, z) * smooth(1.42, 1.32, z);
            c = over(c, DEEP, 0.62 * hood);
            const rim = head * smooth(1.48, 1.62, z + 0.015 * n2) * smooth(1.29, 1.235, y);
            c = over(c, over(RIM, SILVER, 0.32 + 0.35 * n3), 0.88 * rim); c = over(c, [0.02, 0.019, 0.022], 0.94 * head * smooth(1.6, 1.66, z + 0.012 * n2));   // (its tip black)
            // Pleated dusty-coral throat / gular pouch tucked beneath the rear jaw & throat, blending softly into slate at its edge.
            const pouch = smooth(1.42, 1.32, z) * smooth(1.04, 1.15, z) * smooth(1.225, 1.155, y) * smooth(0.068, 0.022, mid + 0.008 * n2);
            c = over(c, over(BLUSH, CORAL, 0.35 + 0.55 * smooth(1.20, 1.12, y) + 0.18 * n2), 0.86 * pouch);
            // Wet dark-red strictly on the INWARD-facing roof (d > 0, ny < 0) and floor (d < 0, ny > 0) inside the mouth cavity — never on the outer underside of the lower jaw!
            const md = y - SHOAL_MOUTH.lip(z);
            const roof = md > -0.003 && md < 0.024 ? smooth(-0.48, -0.84, ny) : 0;
            const floor = md < 0.003 && md > -0.024 ? smooth(0.48, 0.84, ny) : 0;
            const mouthIn = (head ? 1 : 0) * Math.max(roof, floor) * smooth(0.115, 0.04, mid) * smooth(1.26, 1.38, z) * smooth(1.60, 1.48, z);
            c = over(c, WET, mouthIn);
            return [...c, 0];
        },
    };
