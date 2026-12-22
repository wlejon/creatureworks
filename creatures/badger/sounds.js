// What is heard of the badger: heavy soft feet in dead leaves; its nose; claws in earth, and the earth it throws coming down
// behind; its breath held as it strains and let go after; the stone as it grates, falls back, and at last goes over; a wet
// small meal. Round it an evening wood: hardly any wind, a robin a long way off.
import { FALLS, STROKES, T, THUD } from './act.js';
import { breath, shaking } from './motion.js';

/** How much louder all of it is than it is written below. */
const LOUD = 2.25;
export const SOUNDS = {
    badger(time, kit) {
        const { tread, air, throat, struck, pipe } = kit, out = [], add = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more });
        // Its feet: some five kilos on each, the hind ones softer. In the bed of the stone there are no leaves.
        FALLS.filter((f) => !f.dig).forEach((f, i) => { const bare = f.z > -0.2 && f.t > T.dug; add(f.t - 0.01, tread(f.fore ? 0.15 : 0.13, bare ? 'soil' : 'litter', { hard: 0.55 + 0.15 * (i % 3), long: 0.42, foot: 'pad' }), (f.fore ? 0.16 : 0.12), 3 + i, { pan: f.x > 0 ? 0.06 : -0.06 }); });
        // Its nose: quick short breaths in, one longer out.
        const sniff = (t, many, loud, k) => { for (let i = 0; i < many; i++) add(t + 0.145 * i + 0.015 * Math.sin(5 * i + k), air({ long: 0.105, f: [[0, 1300], [0.008, 2700 + 300 * Math.sin(2 * i + k), 0.06]], a: [[0, 0], [0.008, 1, 0.03], [0.048, 0, 0.05]], q: 0.7, color: 'white' }), loud * (0.65 + 0.35 * Math.sin(3 * i + k) ** 2), 60 + 11 * k + i); add(t + 0.145 * many + 0.09, air({ long: 0.34, f: [[0, 1300], [0.03, 620, 0.28]], a: [[0, 0], [0.02, 0.9, 0.06], [0.09, 0, 0.23]], q: 0.55 }), 0.85 * loud, 61 + 11 * k); };
        [[0.7, 3, 0.018], [2.0, 2, 0.022], [3.3, 3, 0.026], [4.7, 3, 0.03], [5.75, 5, 0.040], [6.85, 4, 0.040], [8.22, 2, 0.022], [12.62, 2, 0.032], [19.35, 3, 0.026], [25.95, 3, 0.036], [26.75, 5, 0.040], [27.6, 1, 0.034], [33.25, 3, 0.020]].forEach(([t, n, g], k) => sniff(t, n, g, k));
        // It digs: the claws strike, tear, and what they tore loose comes down in the leaves behind it.
        STROKES.forEach((s, i) => {
            const pan = 0.07 * s.side; add(s.t - 0.012, tread(0.11, 'soil', { hard: 1.35, foot: 'claw' }), 0.21 + 0.04 * Math.sin(3.1 * i), 200 + i, { pan }); add(s.t + 0.012, { matter: 'rub', weight: 0.22, ground: 'soil', long: 0.15 }, 0.17, 220 + i, { pan });
            add(s.t + 0.10, { matter: 'rub', weight: 0.10, ground: 'litter', long: 0.16 }, 0.060, 240 + i, { pan }); for (let k = 0; k < 5; k++) add(s.t + 0.20 + 0.045 * k + 0.02 * Math.sin(7 * k + i), tread(0.002 + 0.003 * (k % 2), 'litter', { hard: 0.9 }), 0.030, 260 + 5 * i + k, { pan: pan * 2 });
        });
        // It breathes: heard once it has worked; and when it bears up under the stone it holds its breath, with a grunt in it.
        for (let t = 9, was = breath(9), up = false, k = 0; t < 31.5; t += 1 / 60) { const b = breath(t), now = b > was; if (now !== up) { const hard = t > T.slips && t < 19.5 ? 1.25 - 0.30 * (t - T.slips) : t > T.over && t < 28 ? 1.4 - 0.30 * (t - T.over) : t < 12.4 ? 0.45 : 0.25; if (hard > 0.2) add(t, air(now ? { long: 0.42, f: [[0, 700], [0.05, 1450, 0.3]], a: [[0, 0], [0.04, 0.6, 0.14], [0.2, 0, 0.2]], q: 0.6 } : { long: 0.60, f: [[0, 1050], [0.04, 520, 0.45]], a: [[0, 0], [0.03, 1, 0.10], [0.16, 0, 0.42]], q: 0.5 }), 0.034 * hard, 400 + k++); up = now; } was = b; }
        const grunt = (t, long, loud, f, seed) => add(t, throat({ long, f: [[0, 0.86 * f], [0.02, f, 0.35 * long], [0.45 * long, 0.78 * f, 0.5 * long]], a: [[0, 0], [0.02, 1, 0.25 * long], [0.4 * long, 0, 0.55 * long]], vowel: 'u', tract: 0.62, breath: 0.9, open: 0.7, sub: 0.35, jitter: 0.03, shimmer: 0.15 }), loud, seed);
        grunt(14.20, 0.42, 0.036, 92, 501); grunt(15.28, 0.50, 0.046, 98, 502); grunt(21.60, 0.40, 0.040, 90, 503); grunt(22.52, 0.44, 0.050, 97, 504); grunt(23.42, 0.68, 0.066, 106, 505); grunt(T.shakes + 1.05, 0.30, 0.022, 84, 506);
        add(T.slips + 0.10, air({ long: 0.45, f: [[0, 1900], [0.03, 850, 0.3]], a: [[0, 0], [0.012, 1, 0.05], [0.08, 0, 0.32]], q: 0.55, color: 'white' }), 0.075, 510);   // (a snort, as it starts back)
        add(24.55, air({ long: 0.55, f: [[0, 1500], [0.03, 640, 0.4]], a: [[0, 0], [0.015, 1, 0.07], [0.12, 0, 0.38]], q: 0.5, color: 'white' }), 0.055, 511);
        // The stone: earth lets go of it with a suck, it grates about its far edge, and it comes down.
        for (const [t, long, w, g] of [[13.55, 0.45, 0.35, 0.050], [14.22, 0.70, 0.5, 0.070], [15.25, 0.45, 0.5, 0.075], [20.76, 0.36, 0.4, 0.060], [21.14, 0.18, 0.7, 0.070], [21.56, 0.48, 0.6, 0.085], [22.05, 0.20, 0.8, 0.085], [22.50, 0.50, 0.6, 0.090], [23.00, 0.18, 0.8, 0.085], [23.40, 0.72, 0.6, 0.090]]) { add(t, { matter: 'rub', weight: w, ground: 'soil', long }, g, 520 + Math.round(10 * t), { pan: 0.1 }); add(t + 0.05, { matter: 'rub', weight: 0.8 * w, ground: 'stone', long: 0.8 * long }, 0.35 * g, 521 + Math.round(10 * t), { pan: 0.12 }); }
        for (let k = 0; k < 16; k++) add(21.7 + 0.17 * k + 0.05 * Math.sin(9 * k), tread(0.003, 'soil', { hard: 0.8 }), 0.020, 560 + k, { pan: 0.08 });    // (crumbs off its underside)
        const falls = (t, w, g, seed) => { add(t - 0.006, tread(w, 'soil', { hard: 1.3 }), g, seed, { pan: 0.1 }); add(t, tread(0.62 * w, 'litter', { hard: 1.2 }), 0.55 * g, seed + 1, { pan: 0.1 }); add(t - 0.003, struck({ freq: 118, hard: 0.006, color: 'brown', modes: [[1, 0.045, 0.9], [2.3, 0.022, 0.4], [5.1, 0.010, 0.16]] }), 0.40 * g, seed + 2, { pan: 0.1 }); add(t + 0.02, { matter: 'rub', weight: 0.4, ground: 'litter', long: 0.30 }, 0.16 * g, seed + 3, { pan: 0.1 }); };
        { const from = out.length; falls(THUD[0], 0.62, 0.42, 600); falls(THUD[1], 0.85, 0.78, 610); for (const e of out.slice(from)) e.gain /= LOUD; }    // (the loudest there is, twice: as loud as they are here)
 add(THUD[1] + 0.21, tread(0.35, 'litter', { hard: 0.7 }), 0.13, 620, { pan: 0.12 }); for (let k = 0; k < 14; k++) add(THUD[1] + 0.12 + 0.05 * k + 0.02 * Math.sin(5 * k), tread(0.003, 'litter', { hard: 0.8 }), 0.034 * (1 - k / 16), 630 + k, { pan: 0.3 * Math.sin(3 * k) });
        // It shakes itself: loose hide and long hair, eleven times over, and earth flying off into the leaves.
        for (let t = T.shakes + 0.02, k = 0; t < T.shakes + 0.95; t += 1 / 10.8, k++) { const much = shaking(t + 0.03); if (much > 0.04) add(t, air({ long: 0.095, f: [[0, 700], [0.01, 1500 + 200 * (k % 2), 0.03], [0.05, 650, 0.04]], a: [[0, 0], [0.012, 1, 0.022], [0.04, 0, 0.05]], q: 0.45 }), 0.085 * much ** 0.7, 650 + k, { pan: k % 2 ? 0.06 : -0.06 }); }
        for (let k = 0; k < 16; k++) add(T.shakes + 0.25 + 0.055 * k + 0.02 * Math.sin(8 * k), tread(0.002, 'litter', { hard: 0.8 }), 0.024, 670 + k, { pan: 0.4 * Math.sin(2.3 * k) });
        // It eats: soft, wet, close to; then it smacks its lips.
        add(T.takes - 0.16, { matter: 'rub', weight: 0.05, ground: 'soil', long: 0.18 }, 0.060, 698); add(T.takes, tread(0.006, 'mud', { hard: 0.8 }), 0.085, 700); add(28.42, tread(0.003, 'mud', { hard: 0.6 }), 0.040, 699);
        [28.95, 29.30, 29.68, 30.05, 30.46, 30.86, 31.30].forEach((t, i) => { const last = 1 - 0.07 * i; add(t + 0.07, tread(0.010, 'mud', { hard: 0.9 - 0.05 * i }), 0.125 * last, 701 + i); add(t + 0.10, { matter: 'rub', weight: 0.03, ground: 'mud', long: 0.12 }, 0.070 * last, 730 + i); add(t - 0.07, tread(0.005, 'mud', { hard: 0.6 }), 0.062 * last, 710 + i); }); add(T.licks + 0.13, { matter: 'rub', weight: 0.02, ground: 'mud', long: 0.16 }, 0.060, 720); add(T.licks + 0.52, tread(0.004, 'mud', { hard: 0.7 }), 0.070, 721);
        // The wood: a breath of wind high up in what leaves are left; a robin, far off.
        out.push(kit.weather.wind(0, 11, 0.030, 380, 950), kit.weather.wind(9, 12, 0.024, 340, 820), kit.weather.wind(19, 9, 0.028, 380, 900), kit.weather.wind(26, 8, 0.026, 360, 900));
        const robin = (t, notes, k) => { let at = t; notes.forEach(([f, to, long, g], i) => { add(at, pipe({ long: long + 0.02, f: [[0, f], [0.01, to, long]], a: [[0, 0], [0.004, 1, 0.012], [0.55 * long, 0, 0.45 * long]], second: 0.05 }), 0.0085 * g, 740 + 20 * k + i, { pan: -0.45, far: 0.45, echo: 0.55 }); at += long + 0.018 + 0.03 * (i % 3 === 0); }); };
        robin(1.3, [[6100, 5300, 0.09, 0.7], [5200, 5900, 0.07, 0.9], [4300, 3900, 0.13, 1], [6700, 6300, 0.05, 0.6], [6700, 6300, 0.05, 0.6], [3700, 4200, 0.16, 0.9], [5600, 4700, 0.11, 0.5]], 0); robin(18.35, [[5700, 6300, 0.08, 0.7], [4700, 4100, 0.14, 1], [6500, 6900, 0.05, 0.6], [6500, 6900, 0.05, 0.6], [3900, 3500, 0.18, 0.7]], 1); robin(31.75, [[6300, 5600, 0.09, 0.8], [4600, 5000, 0.10, 1], [3900, 3600, 0.16, 0.9], [6900, 6500, 0.05, 0.5], [5400, 4500, 0.14, 0.6]], 2);
        return out.filter((e) => e.at >= 0 && e.at < time).map((e) => ({ ...e, gain: e.gain * LOUD }));
    },
};
