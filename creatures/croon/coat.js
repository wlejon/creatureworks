import { mottle as noise } from "../../bodies/noise.js";
import { CROON_MOUTH, KNOBS } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const WET = [0.26, 0.028, 0.03];
// The croon: wet moss green and bronze on its back, with moss that has taken root between its knobs; its flanks and belly old cream, marbled; its legs barred; the bag under its chin the orange of a lamp.
export const coat = {
        hair: { length: 0.075, shells: 40, density: 420, maxDist: 30, clump: 0.03 }, hangs: 0.35, rough: 0.4, sunk: 0.25, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const K = 0.0023, X = 700 - z / K, Y = 856 - y / K, O = Math.abs(x) / K, n1 = noise(2.6 * x, 2.6 * y, 2.6 * z), n2 = noise(9 * x, 9 * y, 9 * z), n3 = noise(26 * x, 26 * y, 26 * z);
            const GREEN = [0.052, 0.082, 0.018], BRONZE = [0.095, 0.062, 0.02], DEEP = [0.012, 0.018, 0.008], CREAM = [0.5, 0.36, 0.14], PALE = [0.62, 0.5, 0.27], AMBER = [0.72, 0.24, 0.03], BAR = [0.014, 0.014, 0.009];
            const head = on(/^head|^jaw|^sac/), jaw = on(/^jaw/), sac = on(/^sac/), foot = on(/^leg\d\.3$/), hind = on(/^leg[02]/) > 0.2, limb = Math.max(on(/^leg\d\.[123]$/), on(/^leg\d\.0$/) * smooth(120, 185, O));
            // (How far it is turned to its back: its trunk lies aslant, its head level.)
            const up = head ? 0.75 * ny + 0.004 * (330 - Y) : 0.8 * ny - 0.6 * nz, back = smooth(-0.3, 0.2, up + 0.28 * n1 + 0.14 * n2);
            let top = over(GREEN, BRONZE, smooth(-0.15, 0.5, n1 + 0.4 * n2)); top = over(top, DEEP, 0.8 * smooth(0.2, 0.5, n2 + 0.5 * n3 + 0.2 * up));
            let under = over(CREAM, PALE, smooth(0.1, -0.7, up)); under = over(under, BRONZE, 0.62 * smooth(0.02, 0.11, Math.abs(n2 + 0.4 * n3)) * smooth(-0.9, -0.1, up) * smooth(0.12, 0.3, n1 + 0.45));
            let c = over(under, top, back);
            // (A dark line from its nostril through its eye and back over its drum; its lips pale, barred; a pale line along its brow's outside.)
            const lip = CROON_MOUTH.lip(z), d = y - lip; if (head) {
                c = over(c, CREAM, 0.75 * smooth(0.055, 0.03, Math.abs(d)) * smooth(0.6, 1.0, Math.hypot(nx, nz)) * (1 - sac)); c = over(c, BAR, 0.8 * smooth(0.35, 0.6, Math.sin(X * 0.118 + 2.4 * n1)) * smooth(0.085, 0.04, Math.abs(d + 0.01)) * smooth(60, 90, O) * (1 - sac));
                c = over(c, BAR, 0.75 * smooth(20, 10, Math.abs(Y - 290 - 0.22 * (X - 330) + 7 * n2)) * smooth(360, 400, X) * smooth(70, 100, O)); c = over(c, BAR, 0.7 * smooth(13, 5, Math.abs(Y - 262 - 5 * n2)) * smooth(222, 240, X) * smooth(320, 300, X));
            }
            // (Its legs, over their outsides, barred.)
            const along = hind ? Math.hypot(X - 900, Y - 680) : Y; if (limb > 0) { const u = smooth(-0.35, 0.15, ny + 0.5 * Math.sign(x) * nx + 0.25 * n2); let l = over(over(CREAM, BRONZE, 0.35), over(GREEN, BRONZE, 0.55 + 0.45 * n1), u); l = over(l, BAR, 0.85 * u * smooth(0.25, 0.62, Math.sin(along * (hind ? 0.135 : 0.1) + 1.8 * n1 + 0.5 * n2))); l = over(l, CREAM, 0.6 * foot * smooth(0.3, -0.5, ny)); c = over(c, l, smooth(0.08, 0.7, limb)); }
            // (Its knobs: bronze, pale at their crowns.)
            let knob = 0; if (limb < 0.3 && !head) for (const [a, b, o, r] of KNOBS) knob = Math.max(knob, smooth(1.35 * r, 0.8 * r, Math.hypot(X - a, Y - b, O - o))); c = over(c, over(BRONZE, CREAM, 0.45 * smooth(0.4, 1, up)), 0.9 * knob);
            c = over(c, over(AMBER, [0.85, 0.42, 0.08], smooth(-0.3, 0.5, n2)), sac); c = over(c, AMBER, 0.5 * jaw * smooth(-0.2, -0.8, ny) * smooth(-0.03, -0.06, d));
            const inside = (head ? 1 : 0) * CROON_MOUTH.inside([x, y, z], ny); c = over(c, WET, inside);
            // (Moss: in patches down the middle of its back and over its shoulders; none on its knobs, none where it bends.)
            const bed = smooth(0.35, 0.7, up) * (1 - head) * (1 - limb) * (1 - knob) * smooth(0.02, 0.22, n1 + 0.35 * n2 + 0.28) * smooth(470, 520, X) * smooth(1010, 960, X); c = over(c, over([0.05, 0.1, 0.012], [0.13, 0.17, 0.025], smooth(-0.3, 0.5, n3)), bed);
            return [...c, bed * (0.55 + 0.45 * smooth(-0.4, 0.4, n2))];
        },
    };
