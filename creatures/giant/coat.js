import { mottle as noise } from "../../bodies/noise.js";
import { GIANT_MOUTH } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The giant: hung all over with hair like moss, green as a wet stone on its shoulders, dry as straw on its belly; its face, its ears, its hands and its feet bare, and like bark.
export const coat = {
        hair: { length: 0.17, shells: 63, density: 300, maxDist: 40, clump: 0.04 }, hangs: 1, rough: 0.85, sunk: 0.12, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            // (Its hair is the brown of the earth under it; only what is turned to the sky is green, as on a stone. Its skin is a beast's, grey and brown, a little warmer where the blood is near.)
            const MOSS = [0.036, 0.048, 0.015], DEEP = [0.017, 0.014, 0.009], OLIVE = [0.048, 0.038, 0.024], STRAW = [0.115, 0.093, 0.058], BARK = [0.125, 0.1, 0.08], WARM = [0.185, 0.125, 0.1], DARK = [0.048, 0.038, 0.032];
            const n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), head = on(/^head|^jaw|^nose|^brow|^smile/), nose = on(/^nose/), ear = on(/^ear/), hand = on(/^hand/), finger = on(/^[abc]1?[+-]|^thumb/), toe = on(/^leg\d\.3$/), foot = on(/^leg\d\.2$/), fore = on(/^fore|^leg\d\.1$/), a = Math.abs(x);
            let c = over(OLIVE, DEEP, smooth(-0.1, 0.5, n1 + 0.5 * n2) * 0.75); c = over(c, MOSS, 0.85 * smooth(0.05, 0.75, ny + 0.45 * n1 + 0.25 * n2 - 0.25 * nz) * smooth(0.9, 1.5, y)); c = over(c, STRAW, 0.45 * smooth(0.1, 0.4, z) * smooth(1.75, 1.2, y) * smooth(0.35, 0.95, nz + 0.3 * n2) * (1 - head)); c = over(c, STRAW, 0.35 * fore);
            // Bare: its face inside a ring of hair, its ears, the palms and fingers, the toes and the front of its feet.
            // (Its face by its picture's pixels: X back, Y down, O out. Its hair comes down to its temples and before its ears; its beard from there round under its lip.)
            const X = 525 - z / 0.00235, Y = 1046 - y / 0.00235, O = a / 0.00235, face = head * smooth(412, 400, X + 6 * n2) * smooth(90, 101, Y - 0.011 * O * O + 5 * n2) * smooth(264, 254, Y + 1.7 * Math.max(0, O - 37) + 5 * n2), palm = hand * smooth(0.765, 0.7, y + 0.05 * n2), sole = foot * Math.max(smooth(0.13, 0.22, z) * smooth(0.16, 0.12, y), smooth(0.05, 0.03, y));
            const bare = Math.max(face, nose, smooth(0.3, 0.7, ear), smooth(0.2, 0.6, finger), palm, smooth(0.15, 0.5, toe), sole); let b = over(BARK, WARM, 0.55 * Math.max(nose, finger) + 0.3 * smooth(-0.2, 0.5, n1)); b = over(b, DARK, 0.45 * smooth(0.1, 0.6, n2) * (1 - 0.7 * face));
            // (Blood near the skin: the end of its nose, its cheeks, the rims of its ears, its lips. Grey about its eyes.)
            b = over(b, [0.26, 0.125, 0.095], face * (0.5 * smooth(52, 40, Math.hypot(X - 372, Y - 196, O - 48) * 2.2) + 0.55 * nose * smooth(188, 204, Y))); b = over(b, [0.17, 0.086, 0.074], 0.7 * face * smooth(8, 4, Math.abs(Y - 249)) * smooth(38, 33, O) * smooth(372, 362, X)); b = over(b, [0.085, 0.06, 0.052], 0.6 * face * smooth(26, 15, Math.hypot(Y - 167, O - 32))); c = over(c, b, bare);
            c = over(c, [0.26, 0.05, 0.045], smooth(0.5, 0.95, Math.abs(ny)) * (head ? 1 : 0) * GIANT_MOUTH.inside([x, y, z], ny) * smooth(2, 7, X - 338 - 22 * (O / 35) ** 2));
            // (Longest under its jaw, on its forearms and its shins; short on its crown and its shoulders, as moss is.)
            const beard = 0.5 * head * smooth(1.95, 1.84, y), crown = head * smooth(2.0, 2.12, y); return [...c, Math.max(0, Math.min(1, (1 - bare) * (1 - 0.6 * crown) * (1 - 0.5 * head) * (0.62 + 0.38 * Math.max(beard, fore) + 0.1 * n1) * (1 - 0.45 * foot) * (1 - 0.5 * hand)))];
        },
    };
