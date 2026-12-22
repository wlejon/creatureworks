import { mottle as noise } from "../../bodies/noise.js";
import { GIANT_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
/** A place of its side picture's, as body.js has them: [back, down], and how far out. */
const px = (x, y, o) => [0.00235 * o, 0.00235 * (1046 - y), 0.00235 * (525 - x)];
const LICHEN = [0.17, 0.168, 0.105], GREYED = [0.27, 0.26, 0.19];
/** One of its eyebrows' five clumps: up and out over its eye, each hair bent down at its end. */
const brow = (x, y, o, way, long, many = 230) => ({ at: px(x, y, o), r: 0.009, many, long: 0.72 * long, way, spread: 0.42, wide: 0.0009, bend: 0.5, color: [0.05, 0.046, 0.03], tip: [0.15, 0.142, 0.095] });
// The giant: hung all over with long hair the brown of the earth under it, gone grey down its breast; what is turned to the sky is moss, short and close and green, as on a stone; its hair and its beard are pale as the lichen that hangs from old trees.
// Its face, its ears, its hands and its feet are bare.
export const coat = {
        hair: {
            length: 0.2, longer: 1.6, shells: 40, density: 300, maxDist: 60, strands: 560000, falls: 0.92, lift: 0.3, tick: 0.1, mess: 1, locks: 0.8,
            // (Its hair parts along its crown and goes down before and behind its ears; its beard goes down and a little out, all the way round its jaw.)
            combs: [
                { at: px(452, 120, 70), r: 0.17, way: [0.75, -0.8, -0.35], much: 0.95 }, { at: px(470, 176, 78), r: 0.17, way: [0.35, -1, -0.3], much: 0.95 }, { at: px(500, 120, 20), r: 0.16, way: [0.35, -0.8, -0.7], much: 0.9 },
                { at: px(408, 222, 62), r: 0.11, way: [0.12, -1, -0.3], much: 1 }, { at: px(366, 262, 14), r: 0.2, way: [0.05, -1, -0.42], much: 1 }, /* (what grows under its chin goes back to its throat: combed down there, it would stand out all round like a star) */
            ],
            tufts: [
                ...Array.from({ length: 10 }, (_, i) => { const u = i / 9, o = mix(18, 57, u); return brow(349 + 25 * u ** 2.2, 143 - 7 * Math.sin(Math.PI * Math.min(1, 1.1 * u)) + 3 * u ** 3, o, [mix(0.3, 1, u), mix(0.55, 0.15, u), mix(0.8, 0.3, u)], mix(0.05, 0.085, u), 105); }),
                // (Out of its ears, as an old man's.)
                { at: px(430, 156, 73), r: 0.01, many: 60, long: 0.045, way: [0.7, -0.1, 0.7], spread: 0.6, wide: 0.0006, bend: 0.5, color: [0.08, 0.075, 0.05], tip: LICHEN },
            ],
        }, rough: 0.85, sunk: 0.12, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const MOSS = [0.03, 0.046, 0.013], BRIGHT = [0.062, 0.082, 0.021], DEEP = [0.018, 0.0145, 0.01], EARTH = [0.044, 0.033, 0.022], STRAW = [0.1, 0.083, 0.058], BARK = [0.15, 0.118, 0.096], WARM = [0.2, 0.135, 0.108], DARK = [0.075, 0.058, 0.048];
            const n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), n3 = noise(26 * x, 8 * y, 26 * z), head = on(/^head|^jaw|^nose|^brow|^smile/), nose = on(/^nose/), ear = on(/^ear/), hand = on(/^hand/), finger = on(/^[abc]1?[+-]|^thumb/), toe = on(/^leg\d\.3$/), foot = on(/^leg\d\.2$/), fore = on(/^fore/), shin = on(/^leg\d\.1$/), a = Math.abs(x);
            const sky = smooth(0.2, 0.75, ny + 0.35 * n1 + 0.2 * n2 - 0.15 * nz) * smooth(1.35, 1.8, y + 0.15 * n1) * (1 - fore);
            let c = over(EARTH, DEEP, smooth(-0.1, 0.5, 0.35 * n1 + 0.8 * n3) * 0.75); c = over(c, STRAW, 0.6 * smooth(-0.05, -0.45, n3)); c = over(c, STRAW, 0.4 * smooth(0.1, 0.4, z) * smooth(1.85, 1.3, y) * smooth(0.35, 0.95, nz + 0.3 * n2) * (1 - head)); c = over(c, LICHEN, 0.25 * smooth(0.25, 0.4, z) * smooth(1.35, 1.6, y) * smooth(0.2, 0.6, n3 + 0.3) * (1 - head)); c = over(c, STRAW, 0.3 * fore);
            // (Green down from its shoulders in streaks, where the rain runs.)
            c = over(c, MOSS, 0.6 * smooth(0.1, 0.5, n3 + 0.4 * n1) * smooth(1.2, 1.9, y)); c = over(c, over(MOSS, BRIGHT, smooth(-0.1, 0.5, n2)), 0.95 * sky);
            // Its hair and its beard; its crown is moss.
            c = over(c, over(LICHEN, GREYED, smooth(-0.3, 0.4, n3)), 0.9 * head); c = over(c, over(MOSS, BRIGHT, smooth(-0.1, 0.5, n2)), 0.9 * head * smooth(2.2, 2.26, y + 0.03 * n2));
            // Bare: its face inside a ring of hair, its ears, the palms and fingers, the toes and the front of its feet.
            // (Its face by its picture's pixels: X back, Y down, O out. Its hair comes down to its temples and before its ears; its beard from there round under its lip.)
            const X = 525 - z / 0.00235, Y = 1046 - y / 0.00235, O = a / 0.00235, face = head * smooth(412, 400, X + 6 * n2) * smooth(90, 101, Y - 0.011 * O * O + 5 * n2) * smooth(264, 254, Y + 1.7 * Math.max(0, O - 37) + 5 * n2), palm = hand * smooth(0.765, 0.7, y + 0.05 * n2), sole = foot * Math.max(smooth(0.13, 0.22, z) * smooth(0.16, 0.12, y), smooth(0.05, 0.03, y));
            const bare = Math.max(face, nose, smooth(0.3, 0.7, ear) * smooth(71, 78, O + 4 * n2), smooth(0.2, 0.6, finger), palm, smooth(0.15, 0.5, toe), sole); let b = over(BARK, WARM, 0.55 * Math.max(nose, finger) + 0.3 * smooth(-0.2, 0.5, n1)); b = over(b, DARK, 0.4 * smooth(0.1, 0.6, n2) * (1 - 0.7 * face));
            // (Blood near the skin: the end of its nose, its cheeks, the rims of its ears, its lips. Grey about its eyes.)
            b = over(b, [0.26, 0.125, 0.095], face * (0.5 * smooth(52, 40, Math.hypot(X - 372, Y - 196, O - 48) * 2.2) + 0.55 * nose * smooth(188, 204, Y))); b = over(b, [0.17, 0.086, 0.074], 0.7 * face * smooth(8, 4, Math.abs(Y - 249)) * smooth(38, 33, O) * smooth(372, 362, X)); b = over(b, [0.085, 0.06, 0.052], 0.6 * face * smooth(26, 15, Math.hypot(Y - 167, O - 32))); c = over(c, b, smooth(0.42, 0.6, bare));
            c = over(c, [0.26, 0.05, 0.045], smooth(0.5, 0.95, Math.abs(ny)) * (head ? 1 : 0) * GIANT_MOUTH.inside([x, y, z], ny) * smooth(2, 7, X - 338 - 22 * (O / 35) ** 2));
            // How long: its beard longest, under its chin; its hair at its sides; its forearms and its shins; its moss close.
            const chin = smooth(1.95, 1.86, y) * smooth(0.2, 0.3, z); let l = 0.46 + 0.08 * n1 - 0.3 * n3; l = mix(l, mix(0.2, 0.6, smooth(0.93, 1.2, y)), fore); l = mix(l, mix(0.16, 0.46 - 0.2 * n3, smooth(0.2, 0.5, y)), shin); l = mix(l, 0.13 + 0.07 * n2, 0.95 * sky); l = mix(l, mix(mix(0.62, 0.16, smooth(2.17, 2.25, y)), 0.72 + 0.28 * smooth(0.15, 0.05, a), chin), head); l = mix(l, 0.15, foot); l = mix(l, 0.14, hand);
            // (Where its hair ends it ends: thinned out to nothing it was stubble. What comes near the ground is worn short.)
            return [...c, Math.max(0, Math.min(1, smooth(0.55, 0.3, bare) * l * smooth(0.015, 0.14, y)))];
        },
    };
