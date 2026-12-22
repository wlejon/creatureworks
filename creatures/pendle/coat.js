import { mottle as noise } from "../../bodies/noise.js";
import { PENDLE_MOUTH, PENDLE_NOSE } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const WET = [0.26, 0.028, 0.03];
// The pendle: fur the blue green of the lichen it hangs among, darker to its back, straw at its throat; a pale heart of a face with a plum-dark mask; its long arms plum, ringed pale as a birch is.
export const coat = {
        hair: { length: 0.2, shells: 63, density: 330, maxDist: 60, clump: 0.035 }, hangs: 1, rough: 0.85, sunk: 0.35, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const TEAL = [0.035, 0.095, 0.085], DEEP = [0.012, 0.03, 0.034], STRAW = [0.36, 0.29, 0.15], PALE = [0.6, 0.5, 0.34], PLUM = [0.055, 0.02, 0.04], DARK = [0.02, 0.011, 0.016], n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), h = y / 4 - 0.56, f = z / 4, a = Math.abs(x) / 4;
            const arm = on(/^(arm|fore)/), hand = on(/^(hand|[abc]1?)[+-]$/), limb = on(/^(shin|foot)/), foot = on(/^foot/), tail = on(/^tail/), far = smooth(0.4, 0.46, h), head = on(/^(head|jaw)/);
            let c = over(TEAL, DEEP, 0.85 * smooth(0.05, -0.1, f + 0.03 * n1) + 0.3 * smooth(0.1, 0.5, n2)); c = over(c, STRAW, 0.75 * smooth(0.19, 0.13, h + 0.02 * n1) * smooth(0.0, 0.07, f)); c = over(c, [0.07, 0.16, 0.11], 0.5 * smooth(0.28, 0.36, h + 0.02 * n2) * smooth(-0.08, 0.02, f));
            // (Its face: two lobes over its eyes that come together under its mouth.)
            const face = smooth(0.0, 0.035, f) * Math.max(smooth(0.066, 0.05, Math.hypot(a - 0.044, (h - 0.265) * 0.95) + 0.005 * n2), smooth(0.056, 0.042, Math.hypot(a, (h - 0.215) * 0.95) + 0.004 * n2)), e = Math.hypot(a - 0.047, h - 0.264), mask = face * Math.max(smooth(0.043, 0.032, e), smooth(0.02, 0.012, Math.abs(a - 0.03 + 0.55 * (h - 0.245))) * smooth(0.222, 0.232, h) * smooth(0.262, 0.25, h));
            c = over(c, PALE, face); c = over(c, PLUM, 0.92 * mask); const nose = PENDLE_NOSE.on([x, y, z]), off = Math.abs(h - 0.2035 - 0.6 * a * a / 0.04), about = smooth(0.05, 0.04, a) * smooth(0.085, 0.1, f), lips = smooth(0.0105, 0.0055, off) * about, close = smooth(0.030, 0.010, off) * about; /* (close: the hair about its lips is short, or it hangs over them into its mouth) */ c = over(c, DARK, Math.max(nose, 0.8 * lips));
            // (Its arms: rings where they are longest, its hands bare and dark.)
            const ring = smooth(0.35, 0.75, Math.sin(h * 62 + 0.5 * n2)) * smooth(0.47, 0.56, h) * smooth(1.06, 1.0, h); c = over(c, over(PLUM, STRAW, 0.7 * ring), Math.max(arm * far, limb)); c = over(c, DARK, Math.max(smooth(0.2, 0.7, hand), smooth(0.4, 0.9, foot)));
            c = over(c, over(PLUM, STRAW, smooth(-0.12, -0.42, h)), tail); /* (dark at its lips, red further in) */ c = over(c, over(DARK, WET, smooth(0.147, 0.12, f)), (head ? 1 : 0) * PENDLE_MOUTH.inside([x, y, z], ny));
            // (Toward its wrists its fur darkens and grows short, in an uneven edge, till it is skin.)
            const wrist = Math.max(arm, hand) * smooth(0.93, 1.07, h + 0.03 * n2 + 0.012 * noise(40 * x, 14 * y, 40 * z)); c = over(c, DARK, wrist);
            const bare = Math.max(nose, lips, wrist, smooth(0.3, 0.8, hand), smooth(0.5, 0.9, foot)), long = mix(1, 0.2, Math.max(arm * far, limb, tail)) * mix(1, 0.3, face) * mix(1, 0.3, close) *mix(1, 0.35, smooth(0.04, 0.032, e) * (head ? 1 : 0)) * mix(1, 0.45, smooth(0.17, 0.4, h - 0.2) * arm); return [...c, Math.max(0, Math.min(1, (1 - bare) * long * (0.86 + 0.14 * n1)))];
        },
    };
