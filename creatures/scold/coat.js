import { mottle as noise } from "../../bodies/noise.js";
import { SCOLD_MOUTH, THROAT, lipsOut } from "./body.js";
import { CHESTNUT, UMBER, DEEP, STRAW, BUFF } from "../twain/coat.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
/** How far in the back of its mouth a place is, behind its lips' corner, whichever way that faces (body.js's THROAT). */
const throat = (a, y, z) => smooth(THROAT.half, 0.85 * THROAT.half, a) * smooth(THROAT.back - 0.012, THROAT.back - 0.006, z) * smooth(THROAT.front + 0.006, THROAT.front - 0.002, z) * smooth(0.016, 0.012, Math.abs(y - SCOLD_MOUTH.lip(z)));
// One of its heads, in the coat of the body it is on: short and close over its face, darker down its nose, straw about its eyes and on its cheeks, its muzzle all but bare; longer down its neck, till at its root it is as its shoulders are; a dark mane from its forelock down its nape; a beard down the loose of its throat.
export const coat = {
    hair: { length: 0.12, shells: 40, density: 420, maxDist: 60, strands: 330000, falls: 0.75, lift: 0.22, tick: 0.12, mess: 0.6, locks: 0.7,
        // Its forelock, fallen forward and to either side; what stands out of its ears; the bristles of its lip and its chin.
        combs: [{ at: [0, 1.03, 0.035], r: 0.075, way: [0.14, -0.42, 1] }],
        tufts: [{ at: [0.012, 1.024, 0.084], r: 0.022, many: 420, long: 0.11, way: [0.2, 0.0, 1], spread: 0.12, bend: 0.62, wide: 0.0007, color: [0.012, 0.008, 0.006], tip: [0.07, 0.034, 0.016] },
            { at: [0.105, 1.0, 0.0], r: 0.02, many: 130, long: 0.035, way: [0.9, 0.1, 0.4], spread: 0.25, wide: 0.0005, color: [0.3, 0.2, 0.11] }],
        whiskers: { at: [0.045, 0.862, 0.335], wide: [0.03, 0.05], many: 12, long: 0.045, way: [0.8, -0.4, 0.6], thick: 0.0011, color: [0.05, 0.035, 0.025] } }, rough: 0.62, sunk: 0.1, parts: true,
    at([x, y, z], [nx, ny, nz], on) {
        const n1 = noise(6 * x, 6 * y, 6 * z), n2 = noise(24 * x, 24 * y, 24 * z), head = Math.min(1, on(/^head|^jaw|^brow|^ear/)), ear = on(/^ear/), a = Math.abs(x), e = Math.hypot(a - 0.0504, y - 0.971, z - 0.093);
        const LIP = [0.12, 0.085, 0.07], down = smooth(0.8, 0.1, y);
        let c = over(CHESTNUT, UMBER, 0.45 * smooth(0.0, 0.5, n1) + 0.25 * down); c = over(c, STRAW, 0.45 * (1 - head) * smooth(0.1, 0.8, nz) * smooth(0.55, 0.8, y + 0.05 * n1));
        { const streak = noise(24 * x, 9 * y, 24 * z), root = smooth(0.62, 0.2, y); c = over(c, [0.15, 0.085, 0.04], 0.5 * root * smooth(0.05, 0.5, streak)); c = over(c, DEEP, 0.4 * root * smooth(-0.05, -0.5, streak)); }   // (as its shoulders are, toward them)
        // (Its face.)
        const nose = head * smooth(0.034, 0.014, a + 0.006 * n2) * smooth(0.1, 0.6, ny) * smooth(0.05, 0.12, z), cheek = head * smooth(0.95, 0.89, y + 0.02 * n1) * smooth(0.0, 0.06, z), muzzle = head * smooth(0.225, 0.29, z + 0.02 * n1 + 0.3 * (0.9 - y));
        c = over(c, UMBER, 0.85 * nose); c = over(c, STRAW, 0.6 * cheek); c = over(c, BUFF, 0.7 * head * smooth(0.068, 0.052, e + 0.008 * n2)); c = over(c, DEEP, 0.75 * smooth(0.044, 0.035, e + 0.004 * n2)); c = over(c, over(BUFF, [0.24, 0.16, 0.11], 0.5 + 0.5 * n2), 0.9 * muzzle);
        // (The bare damp skin of its nose: about its nostrils, and down between them to its lip.)
        const nostril = smooth(0.042, 0.028, Math.hypot(a - 0.044, 1.1 * (y - 0.908), 0.8 * (z - 0.308)) + 0.003 * n2), pad = head * Math.max(nostril, smooth(0.318, 0.336, z + 0.004 * n2) * smooth(0.95, 0.925, y)); c = over(c, [0.055, 0.04, 0.036], 0.92 * pad);
        const lips = head * smooth(0.02, 0.006, Math.abs(y - SCOLD_MOUTH.lip(z))) * smooth(0.13, 0.17, z), mouth = (head ? 1 : 0) * smooth(0.25, 0.7, Math.max(SCOLD_MOUTH.inside([x, y, z], ny) * smooth(0.84, 0.7, a / lipsOut(z)) * smooth(0.326, 0.316, z), throat(a, y, z)));   // (its lips' own rounds, and what hangs before its teeth, are not in it)
 c = over(c, LIP, 0.85 * lips * (1 - mouth)); c = over(c, over([0.42, 0.045, 0.045], [0.12, 0.01, 0.012], smooth(0.1, 0.06, z)), mouth);
        // How long it is; its forelock and its mane, its beard.
        const crown = head * (1 - ear) * smooth(0.042, 0.022, a) * smooth(0.985, 1.005, y) * smooth(0.085, 0.05, z), nape = (1 - ear) * smooth(0.05, 0.022, a) * smooth(-0.3, -0.75, nz) * smooth(0.02, -0.02, z) * smooth(0.1, 0.3, y), mane = Math.max(crown, 0.85 * nape);
        const beard = smooth(0.03, 0.012, a) * smooth(0.1, 0.6, nz) * smooth(0.87, 0.82, y) * smooth(0.42, 0.66, y) * smooth(0.2, 0.14, z);
        let l = mix(0.34 + 0.3 * smooth(0.55, 0.15, y) + 0.05 * n1, 0.075, head * smooth(-0.04, 0.05, z)); l = mix(l, 0.028, Math.max(muzzle * 0.9, smooth(0.045, 0.034, e))); l = mix(l, 0.008, Math.max(lips, pad)); l = mix(l, 0.16, ear);
        c = over(c, over(DEEP, CHESTNUT, 0.25 + 0.4 * n2), smooth(0.1, 0.5, mane)); c = over(c, UMBER, 0.6 * beard); l = Math.max(l, mane * (0.85 + 0.2 * n2) * (1 - 0.72 * crown), 0.62 * beard * (0.9 + 0.3 * n2));
        return [...c, Math.max(0, Math.min(1, l * (1 - mouth)))];
    },
};
