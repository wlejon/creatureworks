// The glider's coat: sleek oily blue-black fur so short that its muscles show through it; a deep ruff of cream, dark at its roots and tawny where it thins, which comes
// forward over its cheeks; a furred face, dark over its crown and in a stripe through its eye, silver along its muzzle. Furred to its toes: what is bare is its nose, its lips, its soles.
import { GLIDER_MOUTH } from "./body.js";
import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const NAVY = [0.0045, 0.0095, 0.017], INK = [0.002, 0.0027, 0.0042], STEEL = [0.009, 0.0165, 0.026], UMBER = [0.017, 0.0105, 0.0065], CREAM = [0.46, 0.355, 0.215], STRAW = [0.235, 0.152, 0.074], TAWNY = [0.062, 0.036, 0.017];
const SLATE = [0.016, 0.026, 0.038], SILVER = [0.085, 0.083, 0.082], NOSE = [0.0045, 0.004, 0.0045], SOLE = [0.03, 0.025, 0.025];
export const GLIDER_COAT = {
    hair: { length: 0.1, shells: 60, density: 700, maxDist: 60, clump: 0.02 }, rough: 0.5, sunk: 0.35, parts: true,
    at([x, y, z], [nx, ny], on) {
        const X = Math.abs(x), n1 = noise(7 * x, 7 * y, 7 * z), n2 = noise(23 * x, 23 * y, 23 * z), n3 = noise(60 * x, 60 * y, 22 * z), foot = on(/^leg\d\.3$/), shin = on(/^leg\d\.[12]$/), limb = Math.min(1, on(/^leg/)), tail = on(/^tail/);
        // Its body: deepest along its back and where a limb turns under, bluer over its sides, warmer below; its legs go to black.
        let c = over(NAVY, STEEL, clamp(0.35 + 0.4 * n1 + 0.2 * n3) * smooth(-0.5, 0.3, ny)); c = over(c, INK, clamp(0.75 * smooth(0.45, 0.95, ny) + 0.35 * smooth(0.1, 0.7, n2) + 0.5 * tail * smooth(-0.9, -1.5, z)));
        c = over(c, UMBER, (1 - limb) * 0.6 * smooth(-0.15, -0.8, ny + 0.15 * n1)); c = over(c, INK, 0.8 * limb * smooth(0.5, 0.15, y + 0.06 * n2));
        // Its ruff: from its cheeks to its shoulders, longest and furthest back along its nape and down its breast, its edge in locks, not a line.
        const round = Math.atan2(X, y - 0.95), lock = 0.055 * n2 + 0.05 * n1 + 0.03 * n3, nape = smooth(0.9, 0.1, round), breast = smooth(1.9, 2.9, round), back = 0.5 - 0.24 * nape - 0.04 * breast + lock;
        // (Its hair is long before it is pale: dark locks first, then tawny, then cream.)
        const off = 1 - Math.min(1, 1.6 * limb), ruff = smooth(back - 0.02, back + 0.13, z) * off, deep = smooth(back - 0.2, back + 0.1, z) * off, edge = smooth(back + 0.3, back + 0.04, z);
        c = over(c, over(over(CREAM, STRAW, clamp(0.3 + 0.55 * n3 + 0.35 * n2)), TAWNY, clamp(0.75 * edge + 0.25 * n2 + 0.3 * smooth(-0.1, -0.8, ny))), ruff);
        // What is left of it runs on along its spine: long, dark, tipped with tawny.
        const ridge = smooth(0.075 + 0.02 * n2, 0.015, X) * smooth(0.1, 0.6, ny) * (1 - 0.35 * tail) * smooth(-1.5, -1.2, z) * smooth(0.9, 0.7, z); c = over(c, over(INK, TAWNY, clamp(0.45 + 0.6 * n3 + 0.9 * smooth(-0.2, 0.25, z))), 0.8 * ridge * (1 - ruff));
        // Its face: its crown dark, in a peak down its nape; a black stripe from its nose's corner through its eye to its ear; its cheeks the ruff's; its muzzle silver, grizzled; pale under its chin.
        const face = smooth(0.8, 0.9, z + 0.03 * n2), ez = z - 1.108, crown = face * smooth(1.2, 1.26, y + 0.02 * n2 - 0.1 * smooth(1.0, 0.86, z)), muzzle = smooth(1.11, 1.17, z + 0.012 * n3);
        const stripe = face * Math.exp(-(((y - 1.197 + (ez > 0 ? 0.25 * ez : 0.5 * ez)) / (0.06 - 0.2 * Math.max(0, ez) + 0.012 * n3)) ** 4)) * smooth(0.93, 1.0, z) * smooth(1.28, 1.2, z) * smooth(0.02, 0.04, X);
        c = over(c, over(TAWNY, STRAW, clamp(0.35 + 0.5 * n3)), 0.65 * face * smooth(1.02, 1.1, z) * (1 - muzzle)); c = over(c, over(SILVER, CREAM, 0.35 * smooth(0.0, -0.7, ny)), muzzle);
        c = over(c, over(SLATE, INK, clamp(0.45 + 0.4 * n3)), clamp(Math.max(crown, face * smooth(0.034, 0.016, X - 0.02 * n3) * smooth(1.15, 1.17, y)))); c = over(c, INK, stripe); // (All of it: what is left of a pale colour, however little, shows in a black one.)
        const tip = Math.hypot(0.8 * X, y - 1.16, z - 1.315), nose = smooth(0.043, 0.036, tip), gape = Math.abs(y - GLIDER_MOUTH.lip(z)) , lip = smooth(0.0085, 0.0045, gape) * smooth(1.1, 1.12, z);
        // (In its mouth, well back from its lips' edge, flesh.)
        const wet = smooth(0.004, 0.001, gape) * smooth(0.046, 0.032, X) * smooth(1.1, 1.12, z) * smooth(0.4, 0.8, Math.abs(ny)) * smooth(1.3, 1.28, z);
        c = over(over(c, NOSE, Math.max(nose, 0.95 * lip)), [0.13, 0.032, 0.032], wet);
        // Its feet: furred over, in an uneven edge between its knuckles; under them, bare.
        const under = foot * smooth(-0.35, -0.7, ny), toes = foot * smooth(0.034, 0.02, y + 0.012 * n3 + 0.008 * n2), bare = Math.max(under, toes); c = over(c, SOLE, bare);
        // (Short on its legs and shortest on its feet; on its face a nap, lengthening over its cheeks into its ruff. Long and dark about the roots of its arms, so that they come out from under it.)
        const arm = smooth(0.24, 0.1, Math.hypot(0.6 * (X - 0.2), y - 1.15, 0.75 * (z - 0.1))) * (1 - limb), eye = Math.hypot(X - 0.083, y - 1.197, ez);
        const body = Math.max(0.72 * arm, mix(0.26, 0.14, limb * (0.6 + 0.4 * shin)) * (1 - 0.45 * foot), 0.95 * deep * mix(0.8, 1, Math.max(nape, breast)), 0.42 * ridge);
        const nap = mix(mix(0.45, 0.16, smooth(0.98, 1.08, z)), 0.07, Math.max(muzzle, smooth(0.07, 0.035, eye))) * mix(1, 0.55, crown), length = mix(body, nap, smooth(0.84, 1.0, z) * smooth(0.9, 1.0, y));
        return [...c, (1 - Math.max(bare, nose, lip)) * length];
    },
};
export const coat = GLIDER_COAT;
