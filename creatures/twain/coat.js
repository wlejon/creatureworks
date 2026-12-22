import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
/** What it is coloured of, its heads too (creatures/scold/coat.js). */
export const CHESTNUT = [0.098, 0.05, 0.025], UMBER = [0.05, 0.026, 0.014], DEEP = [0.018, 0.011, 0.008], STRAW = [0.33, 0.215, 0.1], BUFF = [0.36, 0.26, 0.155];
// The twain: chestnut, sun-bleached to straw in a saddle over its back, going down through umber to a skirt nearly black that hangs from its sides, longest there and at its breast; shorter over its shoulders, where its necks have to turn;
// short and buff down its shanks, as if it had stood in milk, a feather behind each fetlock; its tail short to its tassel.
export const coat = {
    hair: { length: 0.17, shells: 40, density: 260, maxDist: 60, strands: 420000, falls: 0.9, lift: 0.24, tick: 0.12, mess: 1, locks: 0.85 }, rough: 0.8, sunk: 0.1, parts: true,
    at([x, y, z], [nx, ny, nz], on) {
        const n1 = noise(2.6 * x, 2.6 * y, 2.6 * z), n2 = noise(9 * x, 9 * y, 9 * z), n3 = noise(24 * x, 9 * y, 24 * z), foot = on(/^leg\d\.3$/), shank = on(/^leg\d\.2$/), fore = on(/^leg\d\.1$/), limb = Math.min(1, foot + shank + fore), tail = on(/^tail/), end = on(/^tail[23]$/);
        const low = y + 0.05 * n1 + 0.03 * n2, ahead = smooth(0.1, 0.34, z);
        let c = over(CHESTNUT, UMBER, smooth(0.88, 0.6, low)); c = over(c, DEEP, 0.9 * smooth(0.66, 0.46, low));
        const saddle = smooth(0.35, 0.85, ny + 0.25 * n1) * smooth(0.18, -0.02, z + 0.06 * n2) * smooth(-0.62, -0.4, z); c = over(c, STRAW, 0.8 * saddle);
        c = over(c, [0.15, 0.085, 0.04], 0.5 * smooth(0.05, 0.5, n3) * smooth(0.5, 0.75, y)); c = over(c, DEEP, 0.4 * smooth(-0.05, -0.5, n3));
        const shin = Math.min(1, foot + shank) * smooth(0.33, 0.24, y + 0.03 * n2); c = over(c, UMBER, 0.8 * fore); c = over(c, BUFF, 0.85 * shin); c = over(c, DEEP, smooth(0.075, 0.045, y));
        c = over(c, DEEP, 0.8 * end);
        // How long: over its back, down its sides, its breast, its belly; its limbs.
        let l = 0.3 + 0.24 * smooth(0.74, 0.54, y) + 0.12 * n1; l = mix(l, 0.4 + 0.22 * smooth(0.75, 0.5, y), ahead); l = mix(l, 0.24, smooth(-0.5, -0.9, ny)); l = mix(l, 0.4, 0.8 * on(/^leg\d\.0$/));
        const behind = smooth(0.1, -0.7, nz), feather = 0.16 * behind * smooth(0.2, 0.12, y) * smooth(0.04, 0.08, y); l = mix(l, mix(0.22, 0.07, smooth(0.4, 0.28, y)) + feather, limb); l = mix(l, 0.32 + 0.68 * end, tail);
        return [...c, Math.max(0, Math.min(1, l * smooth(0.012, 0.05, y)))];
    },
};
