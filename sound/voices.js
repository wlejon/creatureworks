// voices.js — who else is about in a place, each voice made sample by sample: birds, owls, crickets.
// (Its wind, water, trees and fire are lib/sound/goes.js's, found from recordings.) A cricket's loop is written round its own end, so it has no seam.
import { random } from "../lib/sound/noise.js";

const TAU = 2 * Math.PI;

/** A two-pole filter run twice round the loop, the first time to settle it. */
function filtered(x, sr, kind, hz, q = 0.707) {
    const w = TAU * hz / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
    const b = kind === 'low' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : kind === 'high' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [al, 0, -al];
    const [b0, b1, b2] = b.map((v) => v / a0), a1 = -2 * c / a0, a2 = (1 - al) / a0, out = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < x.length; i++) {
            const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
            x2 = x1; x1 = x[i]; y2 = y1; y1 = y;
            out[i] = y;
        }
    }
    return out;
}

/** Scale to a peak, so what is all sharp edges keeps them. */
function peaked(out, to) {
    let peak = 0;
    for (const v of out) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i < out.length; i++) out[i] *= to / peak;
    return out;
}

/**
 * Whistled notes: { t, d, f: [Hz, ...] (even steps of its glide), a, buzz
 * (its trill, Hz), warble ([Hz, its share of the pitch]: how fast and far
 * the pitch shakes), rich (its harmonics), breath (the air in it, and how
 * unsteadily it is blown), soft (how long it takes to speak, s) }, t and d
 * in seconds.
 */
function whistle(sr, notes, rnd, tail = 0.05) {
    const end = Math.max(...notes.map((o) => o.t + o.d)) + tail, out = new Float32Array(Math.ceil(end * sr));
    for (const { t, d, f, a = 1, buzz = 0, warble: [shake, depth] = [0, 0], rich = 0.06, breath = 0, soft = 0.008 } of notes) {
        const from = Math.floor(t * sr), n = Math.floor(d * sr), edge = Math.min(0.35, soft / d);
        let phase = 0, waver = 0, loud = 0, air1 = 0, air2 = 0;
        const slow = 1 - Math.exp(-TAU * 22 / sr), pull = 2 * Math.sin(Math.PI * f[0] / sr);
        for (let i = 0; i < n; i++) {
            const u = i / n, s = u * (f.length - 1), k = Math.min(f.length - 2, Math.floor(s)), v = s - k;
            waver += slow * ((rnd() * 2 - 1) - waver);
            loud += slow * ((rnd() * 2 - 1) - loud);
            phase += TAU * (f.length > 1 ? f[k] + (f[k + 1] - f[k]) * v * v * (3 - 2 * v) : f[0]) * (1 + breath * waver + depth * Math.sin(TAU * shake * i / sr)) / sr;
            // Its breath, noise about the note's own pitch.
            air1 += pull * ((rnd() * 2 - 1) - air1 * 0.35 - air2);
            air2 += pull * air1;
            const env = Math.min(1, u / edge, (1 - u) / (edge * 2)) * (0.65 + 0.35 * Math.sin(Math.PI * u)) * (1 + 25 * breath * loud);
            const beat = buzz ? 0.5 + 0.5 * Math.sin(TAU * buzz * i / sr) : 1;
            out[from + i] += a * env * beat * (Math.sin(phase) + rich * Math.sin(2 * phase) + rich * 0.4 * Math.sin(3 * phase) + breath * air1);
        }
    }
    let peak = 0;
    for (const v of out) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i < out.length; i++) out[i] *= 0.5 / peak;
    return out;
}

const SONGS = {
    // A silvery run down the scale, swelling and dying away.
    willowWarbler(rnd) {
        const notes = [], count = 13 + Math.floor(rnd() * 5);
        let t = 0;
        for (let i = 0; i < count; i++) {
            const u = i / (count - 1), f = 5400 - 2700 * u ** 0.8 + 260 * (rnd() - 0.5), d = 0.075 + 0.07 * u;
            notes.push({ t, d, f: i % 2 ? [f * 1.1, f * 0.86] : [f * 0.95, f * 1.08, f * 0.8], a: 0.3 + 0.7 * Math.sin(Math.PI * (0.12 + 0.78 * u)) });
            t += d + 0.055 + 0.035 * u;
        }
        return notes;
    },
    // Chips hurrying down to a flourish.
    chaffinch(rnd) {
        const notes = [];
        let t = 0, gap = 0.2;
        for (let i = 0; i < 11; i++) {
            const f = [4900, 4100, 3300][Math.floor(i / 4)] * (1 + 0.03 * (rnd() - 0.5));
            notes.push({ t, d: 0.06, f: [f * 1.25, f * 0.72], a: 0.45 + 0.05 * i });
            t += gap;
            gap = Math.max(0.085, gap * 0.9);
        }
        notes.push({ t: t + 0.02, d: 0.09, f: [2400, 3900], a: 1 }, { t: t + 0.12, d: 0.17, f: [5200, 3000, 2200], a: 1 }, { t: t + 0.3, d: 0.07, f: [2500, 3300], a: 0.7 });
        return notes;
    },
    // Loud for its size: rattles and trills run together.
    wren(rnd) {
        const notes = [];
        let t = 0;
        for (let part = 0; part < 7; part++) {
            const f = 4000 + 2600 * rnd(), trill = part === 3 || part === 6, count = trill ? 15 : 3 + Math.floor(rnd() * 3), step = trill ? 0.036 : 0.085;
            for (let i = 0; i < count; i++) {
                notes.push({ t, d: step * 0.72, f: part % 2 ? [f * 1.16, f * 0.86] : [f * 0.9, f * 1.14, f * 0.95], a: trill ? 0.85 : 0.65 + 0.3 * rnd() });
                t += step;
            }
            t += 0.03;
        }
        return notes;
    },
    // Slow and fluted, low, with a thin scribble at the end of a phrase.
    blackbird(rnd) {
        const notes = [], count = 4 + Math.floor(rnd() * 3), scale = [1650, 1850, 2080, 2200, 2470, 2770];
        let t = 0;
        for (let i = 0; i < count; i++) {
            const pick = () => scale[Math.floor(rnd() * scale.length)], d = 0.14 + 0.2 * rnd(), a = pick(), b = pick();
            notes.push({ t, d, f: rnd() < 0.5 ? [a * 0.82, a * 1.04, b] : [a * 1.12, a * 0.95, a, b * 0.85], a: 0.8 + 0.2 * rnd(), rich: 0.05, warble: rnd() < 0.45 ? [24 + 22 * rnd(), 0.05 + 0.06 * rnd()] : [0, 0] });
            t += d + 0.01 + 0.06 * rnd();
        }
        for (let i = 0; i < 7; i++) {
            const f = 4000 + 3200 * rnd();
            notes.push({ t, d: 0.035 + 0.045 * rnd(), f: [f, f * (0.6 + 0.8 * rnd()), f * (0.8 + 0.3 * rnd())], a: 0.3 + 0.2 * rnd(), warble: [90, 0.06] });
            t += 0.07;
        }
        return notes;
    },
    // Thin, glassy, wistful: long slides, then a quick fall.
    robin(rnd) {
        const notes = [];
        let t = 0;
        for (let i = 0; i < 3; i++) {
            const f = 3800 + 3000 * rnd(), d = 0.16 + 0.16 * rnd();
            notes.push({ t, d, f: [f, f * (0.9 + 0.15 * rnd()), f * (0.66 + 0.6 * rnd())], a: 0.5 + 0.3 * rnd(), buzz: rnd() < 0.3 ? 28 : 0, warble: rnd() < 0.5 ? [38 + 20 * rnd(), 0.07] : [0, 0] });
            t += d + 0.04;
            const g = 2600 + 2600 * rnd(), runs = 3 + Math.floor(rnd() * 5);
            for (let k = 0; k < runs; k++) {
                notes.push({ t, d: 0.055, f: [g * (1.3 - 0.07 * k), g * (1.05 - 0.07 * k)], a: 0.65 });
                t += 0.072;
            }
            t += 0.05;
        }
        return notes;
    },
    // On the wing: a sharp double call, or a little hurried chatter of them.
    swallow(rnd) {
        const notes = [], calls = rnd() < 0.5 ? 2 : 5 + Math.floor(rnd() * 5);
        let t = 0;
        for (let i = 0; i < calls; i++) {
            const f = 3900 + 1500 * rnd(), d = 0.035 + 0.04 * rnd();
            notes.push({ t, d, f: [f * 0.85, f * 1.2, f * 0.9], a: 0.5 + 0.4 * rnd(), warble: rnd() < 0.3 ? [110, 0.05] : [0, 0] });
            t += d + 0.05 + 0.07 * rnd();
        }
        return notes;
    },
    // Goldfinches: light liquid notes in threes, "tickelitt", several at once.
    goldfinch(rnd) {
        const notes = [], birds = 2 + Math.floor(rnd() * 3);
        for (let b = 0; b < birds; b++) {
            const own = 0.92 + 0.16 * rnd(), a = 0.5 + 0.5 * rnd();
            let t = 0.9 * rnd();
            for (let k = 0; k < 2 + Math.floor(rnd() * 3); k++) {
                for (const [f, d] of [[3500, 0.045], [4500, 0.04], [5300, 0.06]]) {
                    const g = f * own * (1 + 0.06 * (rnd() - 0.5));
                    notes.push({ t, d, f: [g * 0.8, g * 1.12, g * 0.9], a: a * (0.7 + 0.3 * rnd()), soft: 0.008 });
                    t += d + 0.025 + 0.02 * rnd();
                }
                t += 0.12 + 0.3 * rnd();
            }
        }
        return notes;
    },
    // A dipper going: a few hard, short notes, "zit zit zit".
    dipper(rnd) {
        const notes = [], calls = 2 + Math.floor(rnd() * 3), f = 4600 + 500 * rnd();
        let t = 0;
        for (let i = 0; i < calls; i++) {
            notes.push({ t, d: 0.038, f: [f * 1.12, f, f * 0.86], a: 0.7 + 0.3 * rnd(), rich: 0.12, breath: 0.05, buzz: 210 });
            t += 0.13 + 0.09 * rnd();
        }
        return notes;
    },
    // A buzzard's mew: up quickly, and long down.
    buzzard(rnd) {
        const f = 2150 * (0.94 + 0.12 * rnd()), d = 0.75 + 0.35 * rnd(), one = (t, a) => ({ t, d, f: [f * 0.86, f * 1.12, f * 1.02, f * 0.9, f * 0.76, f * 0.66], a, rich: 0.16, breath: 0.03, soft: 0.04 });
        return rnd() < 0.4 ? [one(0, 1), one(d + 0.7 + rnd(), 0.8)] : [one(0, 1)];
    },
    // A tawny owl: a long hoot, a wait, a short one, and the wavering last,
    // each spoken at once. (Slow to speak and held longer, they were heard as wind.)
    owl(rnd) {
        const f = 790 * (0.95 + 0.1 * rnd()), wait = 1.7 + 1.2 * rnd(), hoot = { rich: 0.08, breath: 0.04, soft: 0.008 }, notes = [{ t: 0, d: 0.6, f: [f * 0.86, f * 1.04, f, f * 0.86], a: 0.85, ...hoot }, { t: 0.6 + wait, d: 0.14, f: [f * 0.88, f * 0.93], a: 0.4, ...hoot }];
        let t = 0.6 + wait + 0.36;
        for (let i = 0; i < 6; i++) {
            notes.push({ t, d: 0.095, f: [f * 0.95, f * 1.0], a: 0.45 + 0.07 * i, ...hoot });
            t += 0.088;
        }
        notes.push({ t, d: 0.8, f: [f * 0.96, f * 1.05, f * 1.02, f * 0.96, f * 0.82], a: 1, ...hoot });
        return notes;
    },
    // Sanderlings going up: thin liquid twitters, several of them at once.
    sanderling(rnd) {
        const notes = [];
        for (let bird = 0; bird < 6; bird++) {
            const f = 3300 * (0.9 + 0.25 * rnd()), a = 0.35 + 0.65 * rnd();
            let t = 0.7 * rnd();
            for (let k = 0; k < 3 + Math.floor(rnd() * 5); k++) {
                notes.push({ t, d: 0.05, f: [f * 1.05, f * 1.18, f * 0.95], a: a * (0.7 + 0.3 * rnd()), rich: 0.1, soft: 0.01 });
                t += 0.085 + 0.12 * rnd() ** 2;
            }
        }
        return notes;
    },
    // An oystercatcher: loud piping, "kleep", now and then run together.
    oystercatcher(rnd) {
        const f = 2750 * (0.95 + 0.1 * rnd()), notes = [], count = rnd() < 0.35 ? 9 + Math.floor(rnd() * 6) : 2 + Math.floor(rnd() * 4);
        let t = 0, gap = count > 6 ? 0.21 : 0.3 + 0.1 * rnd();
        for (let i = 0; i < count; i++) {
            notes.push({ t, d: 0.11, f: [f * 0.78, f * 1.05, f, f * 0.88], a: 0.75 + 0.25 * rnd(), rich: 0.2, breath: 0.01, soft: 0.012 });
            t += gap;
            if (count > 6) gap = Math.max(0.13, gap * 0.95);
        }
        return notes;
    },
    // A curlew over the land behind: "cour-lee", and at times the long bubbling that quickens and sinks.
    curlew(rnd) {
        const f = 1150 * (0.94 + 0.12 * rnd()), pipe = { rich: 0.09, breath: 0.02, soft: 0.05 }, notes = [];
        let t = 0;
        for (let i = 0; i < 2 + Math.floor(rnd() * 2); i++) {
            notes.push({ t, d: 0.3, f: [f * 0.9, f, f * 1.02], a: 0.6, ...pipe }, { t: t + 0.31, d: 0.36, f: [f * 1.1, f * 1.5, f * 1.95, f * 1.8], a: 1, ...pipe });
            t += 0.95 + 0.4 * rnd();
        }
        if (rnd() < 0.55) {
            for (let i = 0; i < 19; i++) {
                const u = i / 18, g = f * (1.25 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.9 * u)));
                notes.push({ t, d: 0.11 - 0.02 * u, f: [g * 0.9, g * 1.14, g * 0.95], a: 0.9 * Math.sin(Math.PI * (0.12 + 0.85 * u)) ** 0.7, ...pipe, soft: 0.02 });
                t += 0.155 - 0.04 * Math.sin(Math.PI * u);
            }
        }
        return notes;
    },
};

/**
 * Calls from a throat: { t, d, f: [Hz, ...] (the pitch its cords beat at),
 * mouth: [[Hz, Hz, width], ...] (what it resounds at, from its first to its
 * last, and how broadly), rough (how unevenly the cords beat), breath, a }.
 */
function throat(sr, notes, rnd) {
    const end = Math.max(...notes.map((o) => o.t + o.d)) + 0.15, out = new Float32Array(Math.ceil(end * sr));
    for (const { t, d, f, mouth, rough = 0.1, breath = 0.1, a = 1, rise = 0.12 } of notes) {
        const from = Math.floor(t * sr), n = Math.floor(d * sr), ring = mouth.map(() => [0, 0]);
        let phase = 0, long = 1, hard = 1, slow = 0, low = 0;
        for (let i = 0; i < n + 0.1 * sr && from + i < out.length; i++) {
            const u = Math.min(1, i / n), s = u * (f.length - 1), k = Math.min(f.length - 2, Math.floor(s)), hz = f[k] + (f[k + 1] - f[k]) * (s - k);
            slow += 0.0015 * ((rnd() * 2 - 1) - slow);
            phase += hz * long * (1 + 8 * rough * slow) / sr;
            if (phase >= 1) { phase -= 1; long = 1 + rough * (rnd() - 0.5); hard = 1 - 1.6 * rough * rnd(); }
            // Each beat: the cords open slowly and snap shut, air rushing between them while they are open.
            const open = phase < 0.6 ? Math.sin(Math.PI * phase / 0.6) ** 2 * (phase < 0.42 ? 1 : 1.35) : 0, env = i < n ? Math.min(1, u / rise) * Math.min(1, (1 - u) / 0.3) ** 0.8 : 0;
            const air = (open * hard + breath * (0.3 + open) * (rnd() * 2 - 1)) * env, x = air - low;
            low = air;
            let y = 0;
            for (const [j, [f0, f1, wide]] of mouth.entries()) {
                const q = ring[j], r = Math.exp(-Math.PI * wide / sr), c = 2 * r * Math.cos(TAU * (f0 + (f1 - f0) * u) / sr), v = x * (1 - r) + c * q[0] - r * r * q[1];
                q[1] = q[0]; q[0] = v;
                y += v * 0.75 ** j * (j % 2 ? -1 : 1);
            }
            out[from + i] += a * y;
        }
    }
    let peak = 0;
    for (const v of out) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i < out.length; i++) out[i] *= 0.5 / peak;
    return out;
}

const CRIES = {
    // A heron put up: one hoarse bark or two, "fraank".
    heron(rnd) {
        const bark = (t, a) => { const k = 0.92 + 0.16 * rnd(); return { t, d: 0.36 + 0.12 * rnd(), f: [250 * k, 300 * k, 285 * k, 215 * k], mouth: [[950 * k, 820 * k, 170], [1650 * k, 1500 * k, 220], [2700 * k, 2500 * k, 350], [3900, 3700, 500]], rough: 0.4, breath: 0.35, a, rise: 0.06 }; };
        return rnd() < 0.5 ? [bark(0, 1)] : [bark(0, 1), bark(0.9 + 0.5 * rnd(), 0.8)];
    },
    // A stag in the rut: a long roar drawn down as his throat lengthens, some grunts after it.
    stag(rnd) {
        const k = 0.94 + 0.12 * rnd(), roar = (t, d, a) => ({ t, d, f: [95 * k, 135 * k, 142 * k, 128 * k, 92 * k], mouth: [[330, 225, 60], [760, 510, 90], [1250, 850, 130], [1750, 1250, 180], [2300, 1800, 260]], rough: 0.22, breath: 0.12, a, rise: 0.15 });
        // (He lifts his head first.)
        const notes = [roar(0.7, 2 + 0.8 * rnd(), 1)];
        let t = notes[0].d + 1.05;
        for (let i = Math.floor(3.5 * rnd()); i > 0; i--) { const d = 0.35 + 0.25 * rnd(); notes.push(roar(t, d, 0.55 + 0.2 * rnd())); t += d + 0.25 + 0.2 * rnd(); }
        return notes;
    },
    // A greylag on the wing: "aahng-ung-ung", the first note broken upward.
    goose(rnd) {
        const k = 0.88 + 0.26 * rnd(), count = 1 + Math.floor(rnd() * 3), notes = [];
        let t = 0;
        for (let i = 0; i < count; i++) {
            const d = (i ? 0.13 : 0.22) + 0.06 * rnd(), f = k * (i ? 0.92 : 1);
            notes.push({ t, d, f: i ? [470 * f, 520 * f, 430 * f] : [390 * f, 620 * f, 600 * f, 500 * f], mouth: [[1050 * k, 1250 * k, 130], [1900 * k, 2050 * k, 190], [3000 * k, 2900 * k, 300]], rough: 0.13, breath: 0.12, a: i ? 0.75 : 1, rise: 0.1 });
            t += d + 0.04 + 0.05 * rnd();
        }
        return notes;
    },
    // A herring gull: a mew or two, or the long call, loud and drawn out first and then hurried.
    gull(rnd) {
        const k = 0.9 + 0.2 * rnd(), cry = (t, d, a, up = 1) => ({ t, d, f: [620 * k * up, 1010 * k * up, 1060 * k * up, 930 * k * up, 720 * k * up], mouth: [[1250 * k, 1700 * k, 190], [2500 * k, 2300 * k, 260], [3600 * k, 3400 * k, 420]], rough: 0.07, breath: 0.07, a, rise: 0.1 });
        if (rnd() < 0.55) { const d = 0.42 + 0.3 * rnd(); return rnd() < 0.5 ? [cry(0, d, 1)] : [cry(0, d, 1), cry(d + 0.25 + 0.3 * rnd(), d * 0.85, 0.8)]; }
        const notes = [cry(0, 0.75, 0.7, 0.8), cry(0.95, 0.6, 1, 1.06)];
        let t = 1.72;
        for (let i = 0; i < 5 + Math.floor(rnd() * 4); i++) { notes.push(cry(t, 0.27, 0.95 - 0.06 * i, 1.02 - 0.02 * i)); t += 0.35; }
        return notes;
    },
    // A cow: a low that swells as her mouth opens on it and sinks away; now and then she says it twice. (Her throat is long: it
    // resounds low, and at odd times that.)
    cow(rnd) {
        const k = 0.93 + 0.14 * rnd(), f = 109 * k, low = (t, a) => ({
            t, d: 1.29 * (0.85 + 0.3 * rnd()), f: [f, 1.1 * f, 1.13 * f, 1.08 * f, 0.72 * f], rough: 0.03, breath: 0.09, a, rise: 0.25,
            mouth: Array.from({ length: 8 }, (_, i) => [197 * k * (i ? 2 * i + 1 : 0.95), 197 * k * [2, 2.7][i] || 197 * k * (2 * i + 1), 95 * (1 + 0.2 * i)]),
        });
        return Object.assign(rnd() < 0.7 ? [low(0, 1)] : [low(0, 1), low(2 + rnd(), 0.8)], { band: ['low', 1850] });
    },
    // A jackdaw: short sharp "tchack"s, some alone and some hurried together.
    jackdaw(rnd) {
        const k = 0.94 + 0.12 * rnd(), count = 1 + Math.floor(rnd() * 4), notes = [];
        let t = 0;
        for (let i = 0; i < count; i++) {
            const d = 0.16 * (0.9 + 0.25 * rnd());
            notes.push({ t, d, f: [1090 * k, 1260 * k, 1620 * k, 950 * k], mouth: [[1040 * k, 1160 * k, 500], [2130 * k, 2030 * k, 650], [3420 * k, 3420 * k, 900]], rough: 0.96, breath: 1, a: 0.75 + 0.25 * rnd(), rise: 0.021 });
            t += d + 0.2 + 0.45 * rnd();
        }
        return Object.assign(notes, { band: ['high', 1460] });
    },
    // A hind that has seen something: a short gruff bark.
    hind(rnd) {
        const k = 0.94 + 0.12 * rnd();
        return [{ t: 0, d: 0.2, f: [330 * k, 460 * k, 380 * k, 230 * k], mouth: [[620, 500, 110], [1350, 1150, 170], [2400, 2200, 260]], rough: 0.3, breath: 0.25, a: 1, rise: 0.05 }];
    },
};

/** A song or a call, one of its own: kind one of SONGS or CRIES. */
export function song(sr, kind, seed) {
    if (!CRIES[kind]) return whistle(sr, SONGS[kind](random(seed)), random(seed + 7000));
    const notes = CRIES[kind](random(seed)), out = throat(sr, notes, random(seed + 7000));
    // (Some keep to a band: [filtered()'s kind, Hz].)
    return notes.band ? peaked(filtered(out, sr, ...notes.band), 0.5) : out;
}

/** A field cricket: chirps of four strokes, its tempo its own. */
export function cricket(sr, seed, { hz = 4600, chirps = 2.3 }) {
    const rnd = random(seed), count = 28, seconds = count / chirps, n = Math.round(sr * seconds), out = new Float32Array(n);
    for (let c = 0; c < count; c++) {
        if (rnd() < 0.06) continue;   // now and then it misses one
        const at = (c + 0.05 * rnd()) / count * n, loud = 0.8 + 0.2 * rnd();
        for (let k = 0; k < 4; k++) {
            const from = Math.floor(at + k * 0.031 * sr), len = Math.floor(0.017 * sr), f = hz * (1 + 0.004 * (rnd() - 0.5));
            for (let i = 0; i < len; i++) {
                const u = i / len, env = Math.sin(Math.PI * u ** 0.7) ** 1.5;
                out[(from + i) % n] += loud * (0.6 + 0.13 * k) * env * Math.sin(TAU * f * (1 - 0.03 * u) * i / sr);
            }
        }
    }
    let peak = 0;
    for (const v of out) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i < n; i++) out[i] *= 0.3 / peak;
    return out;
}
