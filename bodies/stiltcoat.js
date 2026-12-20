// The stilt's coat, and its young one's (creatures/stilt/coat.js, creatures/stiltling/coat.js): from the same numbers, D, of bodies/stilt.js. Colours linear.

import { mottle as noise } from "./noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
/** The inside of a mouth: the skins know it by its red. */
const WET = [0.26, 0.028, 0.03];
export const stiltCoat = (D) => ({
    // The stilt: the blue of slate at dusk, gone to cream beneath, with snow on its haunches; bone white from the knees down, ringed above them; a rose muzzle, a white crest down its neck.
    // (And its young one: paler, in the down it was born in, spotted all over.)
        hair: { length: D.calf ? 0.3 : 0.16, shells: 44, density: D.calf ? 260 : 420, maxDist: 60, clump: D.calf ? 0.09 : 0.04 }, hangs: 0.3, rough: 0.62, sunk: 0.2, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const K = 0.0055, X = 590 - z / K, Y = 1132 - y / K, O = Math.abs(x) / K, n1 = noise(0.9 * x, 0.9 * y, 0.9 * z), n2 = noise(3.4 * x, 3.4 * y, 3.4 * z), n3 = noise(11 * x, 11 * y, 11 * z);
            const SLATE = D.calf ? [0.1, 0.14, 0.235] : [0.026, 0.05, 0.135], NIGHT = D.calf ? [0.045, 0.062, 0.12] : [0.01, 0.016, 0.05], CREAM = [0.62, 0.5, 0.35], BONE = [0.6, 0.53, 0.42], ROSE = [0.42, 0.15, 0.135], DUSK = [0.12, 0.075, 0.12], SNOW = [0.75, 0.76, 0.78];
            const head = on(/^head|^jaw/), leg = on(/^leg/), fore = on(/^leg[13]/) > 0.2, foot = on(/^leg\d\.3$/), tail = on(/^tail/);
            // (How high on it: its blue comes down over its ribs to a ragged edge, lower on its haunches and its shoulder.)
            const edge = 268 + 26 * n1 + 12 * n2 + 34 * smooth(640, 720, X) + 40 * smooth(500, 440, X) * smooth(380, 430, X) - 34 * smooth(400, 330, X), back = smooth(edge + 24, edge - 26, Y + 7 * n3);
            let c = over(CREAM, over(SLATE, NIGHT, smooth(0.1, 0.6, ny * 0.5 + 0.5 * n1 + 0.3 * n2)), back);
            // (Snow: round spots, each in a cell of its own, thick on its haunches and few before its shoulder.)
            const cell = 23, U = (Y - 60) / cell, V = X / cell + 0.5 * (Math.floor(U) % 2), iu = Math.floor(U), iv = Math.floor(V), h = (k) => { const s = Math.sin(iu * 127.1 + iv * 311.7 + k * 74.7 + (x > 0 ? 5 : 0)) * 43758.5453; return s - Math.floor(s); };
            const some = (D.calf ? 0.4 : 0.1) + 0.62 * smooth(560, 690, X) + 0.3 * smooth(480, 420, X) * smooth(380, 420, X), r = 0.13 + 0.14 * h(1), far = Math.hypot(U - iu - 0.5 - 0.4 * (h(2) - 0.5), V - iv - 0.5 - 0.4 * (h(3) - 0.5)); if (h(0) < some && !head) c = over(c, SNOW, 0.92 * back * smooth(r, r * 0.6, far) * (1 - smooth(0.5, 0.9, ny)));
            // (Its legs: blue runs down before and behind to the first knob; two dark rings above the lower one, one above and under it; bone from there down; its toes' ends dark.)
            if (leg > 0.02) {
                const T = fore ? [470, 648] : [482, 678], down = Y + 6 * n2; let l = over(CREAM, BONE, smooth(T[1], T[1] + 60, Y)); l = over(l, SLATE, smooth(T[0] - 60, T[0] - 130, down + 30 * n1));
                for (const [a, b] of [[T[0] + 2, 19], [T[0] + 62, 7], [T[0] + 92, 5], [T[1] + 4, 17]]) l = over(l, NIGHT, 0.9 * smooth(b + 4, b - 4, Math.abs(down - a)));
                l = over(l, DUSK, 0.75 * foot * smooth(1104, 1122, Y)); c = over(c, l, leg * smooth(380, 470, Y));
            }
            // (Its face: blue down to its eyes, over its long nose rose, its cheeks and throat cream; the skin about its eyes bare and dark.)
            let long = D.calf ? 0.6 + 0.3 * n2 : 0.24, bare = 0; if (head > 0.02) {
                const [px, py] = D.back(X, Y), front = px - (250 - 0.36 * (py - 250)), nose = smooth(350, 440, py + 0.5 * front + 10 * n2), under = smooth(6, 26, front + 8 * n2); let f = over(over(SLATE, NIGHT, smooth(-0.2, 0.5, n1 + ny * 0.4)), CREAM, under); f = over(f, over(ROSE, DUSK, 0.35 * smooth(0, 0.5, n2)), nose * (1 - 0.35 * under));
                f = over(f, over(ROSE, [0.6, 0.3, 0.27], 0.5), smooth(470, 500, py)); const E = D.eye.at, e = Math.hypot(Math.abs(x) - E[0], y - E[1], z - E[2]) / D.eye.r; f = over(f, DUSK, 0.85 * smooth(1.9, 1.3, e + 0.2 * n3)); f = over(f, CREAM, 0.7 * smooth(0.5, 0.2, Math.abs(e - 2.15 - 0.2 * n2)) * smooth(0.2, -0.3, ny));
                bare = Math.max(nose, smooth(1.9, 1.4, e)); const inside = D.mouth.inside([x, y, z], ny); f = over(f, WET, inside); bare = Math.max(bare, inside); c = over(c, f, smooth(0.2, 0.75, head)); bare *= smooth(0.2, 0.75, head);
            }
            // (Its crest: from its brow to its withers, along the top.)
            const crest = smooth(8, 3, O + 2 * n3) * smooth(0.45, 0.8, ny * 0.8 + nz * 0.5 + 0.1) * smooth(470, 430, X) * (1 - leg) * smooth(205, 225, X); c = over(c, SNOW, 0.95 * crest);
            c = over(c, over(SLATE, NIGHT, 0.4 + 0.6 * smooth(480, 520, Y)), smooth(0.1, 0.5, tail));
            long = mix(long, 0.07, smooth(440, 520, Y) * leg); long = mix(long, 0.13, smooth(0.2, 0.8, head)); long = mix(long, 0.08 + 0.85 * smooth(490, 530, Y), tail); long = mix(long, 1, crest) * (1 - 0.95 * bare) * (1 - 0.9 * foot * smooth(1100, 1120, Y));
            return [...c, Math.max(0, Math.min(1, long * (0.88 + 0.12 * n2)))];
        },
});
