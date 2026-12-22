// What is heard of Scoria: seven metres of her breathing in her sleep; her plates sliding over each other as she moves; ash; her feet on cinder; the skin of her wings filling; her call, and the fire that comes with it; and
// the air she pushes under her as she goes, less each time, till there is only the wind.
import { BEATS, FALLS, LAST, LEAP, LONG, RAKES, SHAKE, SLOW, UP } from './motion.js';
import { some, tread } from '../../sound/kit.js';

const wakes = (time, { air, struck, throat }) => {
    const out = [], put = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more });
    // The air over the ledge, all through: gusts of it, never still. (Without it whatever else is heard began and ended in dead silence, as if switched.)
    const till = LEAP + 6, gusts = (every) => Array.from({ length: Math.floor((till - 1) / every) }, (_, i) => [every * (i + 1), i]);
    put(0, air({ long: till, f: [[0, 420], ...gusts(2).map(([t, i]) => [t, 420 + 520 * some(i + 1, 0.618)])], a: [[0, 0.6], ...gusts(2).map(([t, i]) => [t, 0.45 + 0.55 * some(i, 0.37)]), [till, 0]], q: 0.35 }), 0.075, 51); put(0, air({ long: till, f: [[0, 2600], ...gusts(3).map(([t, i]) => [t, 2600 + 1500 * some(i + 1, 0.73)])], a: [[0, 0.5], ...gusts(3).map(([t, i]) => [t, 0.35 + 0.65 * some(i, 0.29)]), [till, 0]], q: 0.4 }), 0.018, 52);
    // (What has no name in motion.js goes by how long before her leap it is.)
    const L = (before) => LEAP - before;
    // Asleep: in, and out, longer, with a little of her throat in it. Then the snort she wakes herself with.
    const breath = (t, inn, ex, loud, purr = 1) => { put(t, air({ long: inn, f: [[0, 210], [0.6 * inn, 420], [inn, 380]], a: [[0, 0], [0.55 * inn, 0.7], [inn, 0]], q: 0.7 }), 0.10 * loud, 3); put(t + inn + 0.12, air({ long: ex, f: [[0, 430], [0.25 * ex, 340], [ex, 160]], a: [[0, 0], [0.16 * ex, 1], [0.5 * ex, 0.5], [ex, 0]], q: 0.6 }), 0.16 * loud, 5);
        if (purr) put(t + inn + 0.15, throat({ long: ex, f: [[0, 44], [0.3 * ex, 49], [ex, 38]], a: [[0, 0], [0.2 * ex, 1], [0.6 * ex, 0.4], [ex, 0]], f1: [[0, 260]], f2: [[0, 620]], vowel: 'o', tract: 0.40, breath: 0.8, open: 0.4, jitter: 0.06, sub: 0.3 }), 0.13 * loud * purr, 7); };
    breath(0.15, 2.1, 3.1, 0.9); breath(5.7, 1.2, 1.2, 0.6, 0.6);
    put(8.40, air({ long: 0.95, f: [[0, 900], [0.10, 620], [0.95, 260]], a: [[0, 0], [0.03, 1], [0.35, 0.45], [0.95, 0]], q: 0.6 }), 0.42, 9);
    // (Her plates: dry, many, small, and the horn on her belly slower under them.)
    const plates = (at, long, loud, often = 5, hz = 2300) => { put(at, { matter: 'ruffle', long, often, hz }, 0.6 * loud, 2 + Math.round(9 * at) % 19); for (let i = 0; i < 16 * long; i++) put(at + long * some(i, 0.618), struck({ freq: 900 + 1500 * some(i, 0.37), hard: 0.0016, modes: [[1, 0.018, 1], [2.31, 0.010, 0.6], [4.1, 0.006, 0.3]] }), 0.05 * loud * (0.2 + 0.8 * some(i, 0.73) ** 2), 1 + i % 23, { pan: 0.6 * (some(i, 0.29) - 0.5) }); };
    for (const [at, long, loud] of [[9.9, 2.2, 0.16], [UP.rocks, 1.5, 0.12], [UP.heaves, 1.9, 0.17], [UP.haunches - 0.1, 1.3, 0.15], [L(17.6), 1.9, 0.13], [L(15.3), 1.1, 0.14], [L(5.6), 1.0, 0.08], [L(1.4), 1.0, 0.18]]) plates(at, long, loud);
    // Up: she rocks, falls back on her breast, heaves again, and says something of it. The yawn: her breath drawn in, and let go on a falling note; her claws drawn over the cinder under it.
    put(UP.falls - 0.02, tread(0.75, 'earth', { hard: 0.6, long: 0.9 }), 0.42, 14);
    for (const [k, [a, b]] of RAKES.entries()) { const long = b - a + 0.1; put(a, air({ long, f: [[0, 700], [0.5 * long, 1150], [long, 800]], a: [[0, 0], [0.15 * long, 1], [0.7 * long, 0.7], [long, 0]], q: 0.7 }), 0.10, 53 + k, { pan: k ? 0.2 : -0.2 }); for (let i = 0; i < 34; i++) put(a + long * some(i, 0.618), struck({ freq: 600 + 1500 * some(i, 0.37), hard: 0.002, modes: [[1, 0.010, 1], [2.6, 0.006, 0.5]] }), 0.10 * some(i, 0.73) ** 2, 2 + i % 27, { pan: (k ? 0.2 : -0.2) + 0.3 * (some(i, 0.41) - 0.5) }); }
    put(UP.heaves + 0.05, throat({ long: 1.5, f: [[0, 58], [0.5, 66], [1.5, 46]], a: [[0, 0], [0.3, 1], [0.9, 0.5], [1.5, 0]], f1: [[0, 300], [1.5, 240]], f2: [[0, 700]], vowel: 'o', tract: 0.42, breath: 0.6, open: 0.4, jitter: 0.05, sub: 0.35 }), 0.26, 11);
    put(UP.breathes, air({ long: 0.85, f: [[0, 520], [0.2, 380], [0.85, 180]], a: [[0, 0], [0.08, 1], [0.35, 0.5], [0.85, 0]], q: 0.6 }), 0.20, 12);   // (up: her breath let go)
    put(L(17.45), air({ long: 1.2, f: [[0, 300], [1.2, 900]], a: [[0, 0], [0.9, 1], [1.2, 0]], q: 0.8 }), 0.14, 13); put(L(16.3), throat({ long: 1.15, f: [[0, 96], [0.25, 112], [1.15, 54]], a: [[0, 0], [0.12, 1], [0.6, 0.6], [1.15, 0]], f1: [[0, 620], [1.15, 300]], f2: [[0, 1250], [1.15, 760]], vowel: 'a', tract: 0.45, breath: 1.1, open: 0.55, jitter: 0.03, sub: 0.2 }), 0.30, 15);
    // She shakes: plates, the skin of her wings slapping, and what comes off her coming down.
    plates(SHAKE + 0.05, 1.45, 0.85, 8.6, 1700); for (let i = 0; i < 12; i++) put(SHAKE + 0.2 + i * 0.116, air({ long: 0.09, f: [[0, 950], [0.09, 330]], a: [[0, 0], [0.006, 1], [0.09, 0]], q: 0.7 }), 0.17 * Math.sin(Math.PI * (i + 1) / 12.5), 4 + i, { pan: i % 2 ? 0.4 : -0.4 }); put(SHAKE + 0.55, air({ long: 2.3, f: [[0, 2600], [2.3, 1500]], a: [[0, 0], [0.4, 1], [2.3, 0]], q: 0.5 }), 0.055, 17);
    for (const [i, [, , t, hard]] of FALLS.entries()) { if (t < 9) continue; put(t - 0.015, tread(0.62, 'earth', { hard: 0.75 + 0.3 * hard, long: 0.7 }), 0.36 * hard, 3 + i % 11, { pan: i % 2 ? 0.15 : -0.15 }); }
    // Her wings open: skin drawn tight, one and then the other.
    for (const [t, g, pan] of [[L(5.7), 0.9, -0.35], [L(5.36), 0.75, 0.35]]) { put(t, air({ long: 1.2, f: [[0, 240], [0.55, 620], [1.2, 300]], a: [[0, 0], [0.45, 1], [1.2, 0]], q: 0.6 }), 0.17 * g, 21, { pan }); put(t + 0.72, air({ long: 0.13, f: [[0, 700], [0.13, 210]], a: [[0, 0], [0.004, 1], [0.13, 0]], q: 0.8 }), 0.26 * g, 22, { pan }); }
    // Her breath drawn; her call; the fire that rides on it.
    put(L(4.95), air({ long: 1.1, f: [[0, 260], [1.1, 760]], a: [[0, 0], [0.85, 1], [1.1, 0]], q: 0.8 }), 0.16, 23);
    for (const [k, gain, f1, f2, seed, pan] of [[1, 0.50, 520, 1050, 25, 0], [1.012, 0.34, 430, 1500, 26, -0.3], [1.498, 0.20, 640, 1320, 27, 0.3]]) put(L(3.82), throat({ long: 2.3, f: [[0, 62 * k], [0.28, 104 * k], [0.9, 112 * k], [1.6, 92 * k], [2.3, 48 * k]], a: [[0, 0], [0.13, 1], [1.3, 0.9], [1.8, 0.5], [2.3, 0]], f1: [[0, 0.6 * f1], [0.3, f1], [1.7, 0.9 * f1], [2.3, 0.5 * f1]], f2: [[0, 0.8 * f2], [0.3, f2], [2.3, 0.7 * f2]], vowel: 'a', tract: 0.42, breath: 0.7, open: 0.5, jitter: 0.045, shimmer: 0.12, sub: 0.45 }), gain, seed, { pan, echo: 0.35 });
    put(L(3.7), air({ long: 2.4, f: [[0, 300], [0.3, 720], [1.5, 560], [2.4, 170]], a: [[0, 0], [0.12, 1], [1.5, 0.85], [2.4, 0]], q: 0.45, color: 'brown' }), 0.85, 29, { echo: 0.2 }); put(L(3.65), air({ long: 1.9, f: [[0, 2600], [1.9, 1300]], a: [[0, 0], [0.15, 1], [1.4, 0.7], [1.9, 0]], q: 0.5 }), 0.12, 30);
    for (let i = 0; i < 46; i++) put(L(3.6) + 2.3 * some(i, 0.618), struck({ freq: 1500 + 3200 * some(i, 0.37), hard: 0.0008, modes: [[1, 0.006, 1], [1.9, 0.004, 0.6]] }), 0.07 * some(i, 0.73) ** 2, 1 + i % 29, { pan: some(i, 0.41) - 0.5 });
    // Down; and off. Each beat of her wings a wall of air; the first of them blows the ledge clean.
    put(LEAP - 0.10, tread(0.80, 'earth', { hard: 1.4, long: 0.3 }), 0.60, 33); BEATS.forEach(([a, b], i) => { const long = b - a + 0.25, g = [1, 0.72, 0.62, 0.5][i], far = Math.min(0.5, 0.12 * i); put(a, air({ long, f: [[0, 95], [0.55 * (b - a), 250], [long, 120]], a: [[0, 0], [0.55 * (b - a), 1], [long, 0]], q: 0.5, color: 'brown' }), 1.05 * g, 34 + i, { far }); put(b - 0.16, air({ long: 0.30, f: [[0, 800], [0.30, 240]], a: [[0, 0], [0.05, 1], [0.30, 0]], q: 0.6 }), 0.20 * g, 40 + i, { far }); });
    put(LEAP + 0.15, air({ long: 1.8, f: [[0, 3000], [1.8, 1300]], a: [[0, 0], [0.12, 1], [1.8, 0]], q: 0.4 }), 0.10, 45); for (let i = 0; i < 40; i++) put(LEAP + 0.2 + 1.6 * some(i, 0.618) ** 1.5, struck({ freq: 700 + 1900 * some(i, 0.37), hard: 0.002, modes: [[1, 0.014, 1], [2.7, 0.008, 0.5]] }), 0.09 * some(i, 0.73) ** 2, 2 + i % 31, { pan: 1.2 * (some(i, 0.41) - 0.5) });
    // Three more, unhurried and far off; then the wind over what she lies on, and it goes with her.
    [...SLOW, LAST].forEach(([a, b], i) => put(a, air({ long: b - a + 0.45, f: [[0, 80], [0.6 * (b - a), 190], [b - a + 0.45, 90]], a: [[0, 0], [0.6 * (b - a), 1], [b - a + 0.45, 0]], q: 0.5, color: 'brown' }), [0.42, 0.26, 0.24][i], 50 + i, { far: Math.min(0.75, 0.5 + 0.2 * i) }));
    const off = LEAP + 4.2, rest = LONG - off; put(off, air({ long: rest, f: [[0, 260], [1.6, 540], [4.6, 400], [rest, 300]], a: [[0, 0], [1.2, 1], [3.4, 0.7], [rest, 0]], q: 0.5 }), 0.22, 47);
    return out.filter((e) => e.at >= 0 && e.at < time);
};
export const SOUNDS = { scoria: wakes };
