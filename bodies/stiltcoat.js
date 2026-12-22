// The stilt's coat, and its young one's (creatures/stilt/coat.js, creatures/stiltling/coat.js): from the same numbers, D, of bodies/stilt.js. Colours linear.

import { mottle as noise } from "./noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
/** The inside of a mouth: the skins know it by its red. */
const WET = [0.26, 0.028, 0.03];
export const stiltCoat = (D) => ({
    // The stilt: the blue of slate at dusk, thinning down its flanks to the pale of mist, as a hill does into fog; and on its back, its rump and the top of its neck snow, that has lain down there and does not melt,
    // drifted along its spine, broken to flakes down its sides. Its long nose dark and soft. Its legs dark to the knee and paler all the way down, till at the water they are nearly the water's own colour.
    // (And its young one: paler, in the down it was born in; no snow has settled on it yet but the first few flakes.)
        hair: { length: D.calf ? 0.3 : 0.2, shells: 44, density: D.calf ? 260 : 400, maxDist: 60, clump: D.calf ? 0.09 : 0.06 }, hangs: 0.4, rough: 0.66, sunk: 0.2, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const K = 0.0055, X = 590 - z / K, Y = 1132 - y / K, O = Math.abs(x) / K, n1 = noise(0.9 * x, 0.9 * y, 0.9 * z), n2 = noise(3.4 * x, 3.4 * y, 3.4 * z), n3 = noise(11 * x, 11 * y, 11 * z), n4 = noise(27 * x, 27 * y, 27 * z);
            const SLATE = D.calf ? [0.092, 0.132, 0.212] : [0.02, 0.052, 0.145], NIGHT = D.calf ? [0.042, 0.07, 0.15] : [0.007, 0.018, 0.064], MIST = D.calf ? [0.36, 0.39, 0.43] : [0.25, 0.295, 0.36], PALE = [0.52, 0.485, 0.42], REED = [0.36, 0.345, 0.31], HIDE = D.calf ? [0.085, 0.085, 0.11] : [0.036, 0.038, 0.055], SNOW = [0.78, 0.8, 0.83];
            const head = on(/^head|^jaw/), leg = on(/^leg/), fore = on(/^leg[13]/) > 0.2, foot = on(/^leg\d\.3$/), tail = on(/^tail/);
            // (How low on it, 0 its back to 1 its belly: by its height, and by which way it faces. Streaked down, as rain runs.)
            const streak = noise(6 * x, 1.1 * y, 9 * z), low = smooth(150, 356, Y + 16 * n1 + 13 * streak - 22 * smooth(620, 720, X) + 34 * smooth(420, 300, X)) * 0.72 + 0.28 * smooth(0.2, -0.7, ny);
            let c = over(over(NIGHT, SLATE, smooth(0.0, 0.42, low + 0.12 * n2)), over(MIST, PALE, smooth(0.8, 1, low)), smooth(0.36, 0.9, low + 0.07 * n3));
            // (Snow: whole where it could lie, ragged at its edge, and in flakes of every size below that. Deepest on its rump.)
            const flakes = Math.max(smooth(0.5, 0.58, noise(6 * x + 3, 6 * y, 6 * z) + 0.3 * n3 + 0.22 * n4), smooth(0.5, 0.6, noise(15 * x, 15 * y + 5, 15 * z) + 0.15 * n4), smooth(0.52, 0.62, noise(24 * x + 9, 24 * y, 24 * z)));
            const rump = smooth(560, 730, X), lies = (0.5 * ny + 0.5) + 0.09 * n1 + 0.1 * n2 + 0.07 * n3 + (D.calf ? -0.09 : 0.04 * rump), over1 = smooth(0.86, 0.93, lies + 0.05 * n4), fallen = flakes * smooth(0.44 - 0.12 * rump, 0.9, lies) * smooth(0.95, 0.45, low);
            if (!(leg > 0.6)) c = over(c, SNOW, 0.94 * Math.max(over1, 0.9 * fallen) * (1 - head) * (1 - smooth(0.1, 0.4, tail)));
            // (Its legs: night down to the first knob, each knob dark and worn; then paler and paler.)
            if (leg > 0.02) {
                const T = fore ? [470, 650] : [482, 680], down = Y + 14 * n2 + 5 * n3; let l = over(over(NIGHT, SLATE, 0.5 + 0.4 * n2), MIST, 0.8 * smooth(T[0] - 20, T[1], down)); l = over(l, REED, smooth(T[1] - 10, T[1] + 170, down));
                l = over(l, NIGHT, 0.72 * smooth(30, 6, Math.abs(down - T[0] - 2))); l = over(l, HIDE, 0.7 * smooth(34, 6, Math.abs(down - T[1] - 4)));
                l = over(l, HIDE, 0.7 * smooth(1085, 1124, Y + 4 * n3)); c = over(c, over(c, l, smooth(330, 440, Y + 20 * n1)), leg);
            }
            // (Its face: dark down its nose, paler on its cheeks and under its chin; a line of snow down from its brow, broken off; a pale brow over each eye. Its nose and lips bare.)
            let long = (D.calf ? 0.6 : 0.26) + 0.12 * n2, bare = 0; if (head > 0.02) {
                const [px, py] = D.back(X, Y), front = px - (250 - 0.36 * (py - 250)), nose = smooth(425, 474, py + 8 * n2 - 0.1 * front), under = smooth(-2, 44, front + 8 * n2 + 5 * n3); let f = over(over(NIGHT, SLATE, 0.75 + 0.3 * n2), over(MIST, PALE, 0.35), 0.85 * under);
                f = over(f, HIDE, smooth(340, 440, py + 10 * n2) * (1 - 0.55 * under)); f = over(f, over(HIDE, [0.105, 0.09, 0.108], 0.1 + 0.6 * smooth(488, 516, py + 6 * n3)), nose);
                const E = D.eye.at, e = Math.hypot(Math.abs(x) - E[0], y - E[1], z - E[2]) / D.eye.r; f = over(f, MIST, 0.6 * smooth(0.5, 0.1, Math.abs(e - 2.0 - 0.2 * n3)) * smooth(0.9, 1.5, (y - E[1]) / D.eye.r + 0.3 * n3) * smooth(12, 20, O)); f = over(f, HIDE, 0.8 * smooth(2.5, 1.2, e + 0.25 * n3));   // (its hair shorter and shorter toward its lids, which have none: lib/look/lids.js's go 1.8 of its eye out)
                f = over(f, SNOW, 0.92 * smooth(9, 4, O + 5 * n3 + 9 * smooth(300, 390, py)) * smooth(396, 350, py + 24 * n2) * smooth(4, -8, front));
                f = over(f, [0.004, 0.003, 0.004], D.nostril([x, y, z]));
                bare = Math.max(nose, smooth(3.1, 1.75, e + 0.2 * n3)); const inside = D.mouth.inside([x, y, z], ny); f = over(f, WET, inside); bare = Math.max(bare, inside); c = over(c, f, smooth(0.2, 0.75, head)); bare *= smooth(0.2, 0.75, head);
            }
            // (What is in the hollow of its ear, at its root: as dark as that.)
            const ear = on(/^ear/) > 0 ? 0 : D.hollow([x, y, z]); c = over(c, [0.05, 0.042, 0.055], 0.8 * ear * smooth(0.15, 0.5, head)); bare = Math.max(bare, 0.7 * ear);
            // (Its crest: from its brow to its withers, along the top; and a fringe under its throat and down its breast.)
            const crest = smooth(8, 3, O + 2 * n3) * smooth(0.45, 0.8, ny * 0.8 + nz * 0.5 + 0.1) * smooth(480, 440, X) * (1 - leg) * smooth(D.head[0] - 40, D.head[0] - 14, X); c = over(c, SNOW, 0.95 * crest);
            const fringe = smooth(20, 6, O + 5 * n3) * smooth(-0.1, -0.6, ny) * smooth(D.head[0] - 6, D.head[0] + 30, X) * smooth(500, 440, X) * (1 - head) * (1 - leg); c = over(c, over(SLATE, MIST, 0.4 + 0.5 * n2), 0.7 * fringe);
            c = over(c, over(SLATE, NIGHT, 0.4 + 0.6 * smooth(480, 520, Y)), smooth(0.1, 0.5, tail));
            long = mix(long, 0.42, smooth(0.6, 1, low) * (1 - leg)); long = mix(long, 0.05, smooth(400, 500, Y) * leg); long = mix(long, 0.11, smooth(0.2, 0.8, head)); long = mix(long, 0.08 + 0.85 * smooth(490, 530, Y), tail); long = mix(long, 0.95, fringe); long = mix(long, 1, crest) * (1 - 0.95 * bare) * (1 - 0.9 * foot * smooth(1090, 1112, Y));
            return [...c, Math.max(0, Math.min(1, long * (0.85 + 0.15 * n2)))];
        },
});
