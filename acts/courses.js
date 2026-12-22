// The courses creatures go: what course.js makes their motion from.
import { keyed, stepping } from "../motion/course.js";
import { CLIFF } from "./cliffcourse.js";
import { HUNT } from "./huntcourse.js";
import { ACTED } from "./scores.js";
import { fight } from "../motion/duel.js";
const bend = (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.75, 1.1] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.25] : [1, -0.9]; });
const PAWS = (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.9, 1] : [1, -1.1]; l.hold ??= l.fore ? [-1, 0.8] : [1, -1.1]; });
/** Strides one after another from `t`: each { time, on: [when each leg comes down, of the stride], duty: [...], ...more for every stance }. Says when they end. */
export function strides(stances, t, count, { time, on, duty, each }) { for (let k = 0; k < count; k++, t += time) on.forEach((u, leg) => stances.push({ leg, on: t + u * time, off: t + (u + duty[leg]) * time, ...(each?.(leg, k) ?? {}) })); return t; }

// Legs: 0 left hind, 1 left fore, 2 right hind, 3 right fore.
const GALLOP = { time: 0.42, on: [0, 0.46, 0.11, 0.58], duty: [0.22, 0.21, 0.22, 0.21] };
export const COURSE = {
    // A red deer at a gallop, over a fallen trunk; it sees something, skids, swings round on its haunches and goes.
    hind_flight() {
        const st = [], T = GALLOP.time; let t = strides(st, -3 * T, 6, GALLOP);          // to t = 1.26
        // The leap: its fores strike and leave, both its hinds drive, 0.62 s in the air, down on its fores one after the other.
        const up = t + 0.145, down = up + 0.54, tuck = { lift: 0.34, peak: 0.42, follow: 0.35 };
        st.push({ leg: 0, on: t, off: up - 0.015, ahead: -0.1, aside: 0.13, after: { lift: 0.4, follow: 0.5, peak: 0.45 } }, { leg: 2, on: t + 0.02, off: up, ahead: -0.1, aside: 0.13, after: { lift: 0.4, follow: 0.5, peak: 0.45 } });
        for (const f of st) if (f.leg % 2 && f.off > t - T && f.off <= t + 0.05) f.after = tuck;
        st.push({ leg: 1, on: down, off: down + 0.13, ahead: 0.05 }, { leg: 3, on: down + 0.05, off: down + 0.18, ahead: 0.05 }); t = down + 0.2;
        t = strides(st, t, 2, GALLOP);
        // The skid: its haunches go down and its hinds slide under it, its fores braced and stamping.
        const s0 = t;
        st.push({ leg: 0, on: s0, off: s0 + 0.62, slides: [0.42, 0.12], aside: 0.07, after: { lift: 0.14 } }, { leg: 2, on: s0 + 0.05, off: s0 + 0.78, slides: [0.4, 0.05], aside: 0.07, after: { lift: 0.14 } });   // (low: its haunches are down by its hocks still)
        st.push({ leg: 1, on: s0 + 0.16, off: s0 + 0.36, ahead: 0.2, aside: 0.05, after: { lift: 0.18 } }, { leg: 3, on: s0 + 0.23, off: s0 + 0.5, ahead: 0.22, aside: 0.05, after: { lift: 0.2 } });
        // Round: its fores cross over to where it will go, a hind steps after them.
        st.push({ leg: 1, on: s0 + 0.52, off: s0 + 0.74, ahead: 0.05, aside: 0.08, after: { lift: 0.2 } }, { leg: 3, on: s0 + 0.68, off: s0 + 0.9, ahead: 0.05, aside: 0.06, after: { lift: 0.25 } });
        st.push({ leg: 0, on: s0 + 0.78, off: s0 + 1.06, ahead: 0.02 }, { leg: 2, on: s0 + 0.93, off: s0 + 1.12, ahead: 0 }, { leg: 1, on: s0 + 0.98, off: s0 + 1.14, ahead: 0.08 }, { leg: 3, on: s0 + 1.1, off: s0 + 1.24, ahead: 0.08 });
        t = s0 + 1.24; t = strides(st, t, 1, { ...GALLOP, time: 0.4, duty: [0.3, 0.28, 0.3, 0.27] }); const end = strides(st, t, 6, GALLOP);
        const speed = keyed([[up - 0.2, 9.2], [down, 8.8], [down + 0.6, 8.4], [s0, 7.2], [s0 + 0.3, 3.4], [s0 + 0.55, 1], [s0 + 0.75, 0.8], [s0 + 1.1, 3.2], [s0 + 1.6, 6.6], [s0 + 2.6, 9]]), yaw = keyed([[s0 + 0.28, 0], [s0 + 0.62, 0.75], [s0 + 0.95, 1.75], [s0 + 1.35, 2.2], [s0 + 1.8, 2.3]]);
        return {
            stances: st, time: end - 3 * T, to: end - 0.5, prepare: bend, yaw, speed, course: keyed([[s0 + 0.45, 0], [s0 + 0.7, 0.9], [s0 + 1.0, 1.9], [s0 + 1.35, 2.2], [s0 + 1.8, 2.3]]), marks: { up, down, skid: s0 },
            pitch: keyed([[up - 0.3, 0.02], [up, -0.22], [up + 0.28, 0.02], [down, 0.28], [down + 0.3, 0], [s0 - 0.05, 0], [s0 + 0.25, -0.16], [s0 + 0.6, -0.26], [s0 + 1.0, -0.14], [s0 + 1.35, 0]]),
            high: keyed([[up - 0.4, 0], [up - 0.1, 0.07], [up + 0.1, 0.1], [down, 0], [down + 0.3, -0.02], [s0 - 0.1, 0], [s0 + 0.3, -0.13], [s0 + 0.75, -0.14], [s0 + 1.2, 0]]),
            crouch: 0.042, gyration: 0.42, give: 0.0075, grip: 1.2,
            legs: [0, 1, 2, 3].map((i) => (i % 2 ? { ahead: -0.02, lift: 0.36, aside: -0.035, out: -0.035, slide: 0.07, peak: 0.38 } : { ahead: -0.11, lift: 0.3, out: 0.045, peak: 0.42 })),
            back: { pelvis: [0, -0.2], loin: [0.02, 0.17], chest: [0.02, 0.15], neck0: [0.36, -0.03], neck1: [0.02, 0], neck2: [0, 0], head: [-0.38, 0] }, neck: ['neck0', 'neck1', 'neck2'], level: 0.62, hold: [0.45, 0.15], stiff: 0.03,
            also(at) { const run = 1 - 0.8 * Math.max(0, Math.min(1, 1 - Math.abs(at - s0 - 0.55) / 0.5)); return { tail: [0.42 + 0.1 * Math.sin(15 * at), 0.1 * Math.sin(7 * at), 0], 'ear+': [0, -0.15 - 0.5 * run, 0], 'ear-': [0, 0.15 + 0.5 * run, 0], chest: [0, 0, 0], neck0: [-0.3 * (1 - run), 0, 0], head: [0.1 * (1 - run), 0, 0] }; },
            log: { t: (up + down) / 2, r: 0.3 },
        };
    },
    // A wood mouse (1/16.7 of this size, so 16.7 times the pull, and all of it quicker): it feeds, sits up, freezes, bolts, and as the feet come down throws itself aside.
    mouse_dodge(body0) {
        const K = 1 / 0.06, st = [], T = 0.108, BOUND = { time: T, on: [0, 0.48, 0.03, 0.54], duty: [0.33, 0.15, 0.33, 0.15], each: (leg, k) => ({ ahead: (leg % 2 ? -0.14 : 0.14) * Math.min(1, 0.4 + 0.3 * k) }) }, strike = 5.48, bolt = 4.6, jink = 5.36, quick = 0.26;
        // It feeds, goes on a little, feeds.
        const along = keyed([[1.5, 0], [2.15, 0.9], [4.15, 0.9], [4.4, 0.87]]) /* (it gathers itself back over feet that stay: forward, and its knees are on the ground) */, place = (t) => [0, along(t), 0], first = bolt - 0.02;
        for (const f of stepping(body0, place, { from: -0.6, to: first - 0.5, limit: [0.16, 0.16], swing: 0.07, lift: 0.03 /* (low: its belly is right over them) */, aside: [0.02, 0.02], restless: 20 })) st.push(f.off > first - 0.55 ? { ...f, off: f.leg % 2 ? first - 0.005 : first + 0.09, after: { lift: 0.1, follow: 0.4 } } : f);
        // (Away: its hinds shove it off, it comes down on its fores; then it bounds.)
        for (const [i, leg] of [1, 3].entries()) st.push({ leg, on: first + 0.105 + 0.006 * i, off: first + 0.145 + 0.006 * i, ahead: -0.05 });
        let t = first + 0.152; const runs = Math.round((jink - t) / T); t = strides(st, t, runs, BOUND); const j = t; for (const f of st) if (f.leg % 2 && f.on > j - 0.06 && f.off < j) f.off -= 0.003; /* (off its fores early, to throw itself aside) */
        t = strides(st, t, 1, { ...BOUND, duty: [0.38, 0.3, 0.38, 0.3] }); t = strides(st, t, 8, BOUND); const stop = t;
        st.push({ leg: 1, on: t + 0.02, off: 13 }, { leg: 3, on: t + 0.045, off: 13 }, { leg: 0, on: t - 0.005, off: 13, ahead: -0.02 }, { leg: 2, on: t + 0.005, off: 13, ahead: -0.02 });
        const speed = keyed([[first, 0], [first + 0.09, 8], [first + 0.4, 1.1 * K], [j - 0.06, 1.1 * K], [j + 0.08, 0.7 * K], [j + 0.35, 1.1 * K], [stop - 0.35, 1.1 * K], [stop - 0.1, 8], [stop + 0.04, 0]]), forage = (u) => { const d = (along(u + 0.01) - along(u - 0.01)) / 0.02; return d + (u > first - 0.1 ? speed(u) : 0); };
        const yaw = keyed([[j - 0.04, 0], [j + 0.16, 0.95], [j + 0.32, 1.45], [j + 0.6, 1.3], [stop - 0.25, 1.35], [stop, 1.2]]), ease = (a, b, u) => { const v = Math.max(0, Math.min(1, (u - a) / (b - a))); return v * v * (3 - 2 * v); }, feed = (u) => ease(0, 0.25, u) * (1 - ease(1.3, 1.5, u)) + ease(2.2, 2.4, u) * (1 - ease(3.15, 3.3, u)), up = (u) => ease(3.2, 3.42, u) * (1 - ease(4.1, 4.2, u)) + 0.7 * ease(stop + 0.9, stop + 1.1, u), low = (u) => ease(4.1, 4.2, u) * (1 - ease(first - 0.06, first + 0.03, u)) + ease(stop, stop + 0.1, u) * (1 - ease(stop + 0.85, stop + 1.05, u));
        const munch = (u) => 0.03 * Math.sin(2 * Math.PI * 9 * u), sniff = (u) => 0.025 * Math.sin(2 * Math.PI * 11 * u) * (0.4 + 0.6 * Math.abs(Math.sin(1.7 * u))), run = (u) => ease(first, first + 0.1, u) * (1 - ease(stop - 0.1, stop + 0.05, u));
        return {
            stances: st, time: 12, from: -0.4, to: 12.4, rate: 400, every: 4, seldom: 24, rounds: 8, quick, lower: 0.012, gravity: 9.81 * K, prepare: PAWS, yaw, speed: forage, marks: { bolt: first, jink: j, strike, stop }, scale: 0.06, trails: 0.005, part: { from: 4.1, to: 7.2, time: 6.9, start: [0, 0.9] },
            weigh: { path: 20, tip: 40, push: 0.006, shape: 0.035, aside: 0.02, high: 60, fall: 10, hold: 5e-7 }, sweeps: [100, 200], stiffer: 2.5, firm: (u) => 1 - 0.7 * ease(first - 0.03, first + 0.02, u) * (1 - ease(stop, stop + 0.1, u)), gyration: 0.42, grip: 1.8, bears: 4.6 /* (so small, each leg can: the deer's is 3.6) */, give: 0.004, lean: 0.5, crouch: 0.07, lag: 0.02, ahead: 0.015, look: 0.04, steady: 0.04,
            pitch: (u) => 0.1 * feed(u) - 0.26 * up(u) * (u > stop ? 1 : 1) + 0.05 * low(u) + 0.14 * ease(first - 0.1, first, u) * (1 - ease(first + 0.1, first + 0.2, u)), high: (u) => 0.08 * run(u) /* (room for its knees under it) */ + 0.045 * ease(j, j + 0.06, u) * (1 - ease(j + 0.2, j + 0.35, u)) - 0.03 * feed(u) + 0.02 * up(u) - 0.02 * low(u),
            legs: [0, 1, 2, 3].map((i) => (i % 2 ? { ahead: 0.02, lift: 0.1, out: -0.02, slide: 0.08, peak: 0.4, follow: 0.6, toe: [-0.15, 0, 0.6, 1.1] } : { heel: 0.35, ahead: 0.06, lift: 0.08, out: 0.11, peak: 0.42, follow: 0.8, toe: [-0.05, 0, 0.4, 0.3] /* (low and wide, its long feet nearly flat: so they pass outside its fores and its flanks, not through them) */ })),
            back: { pelvis: [0, -0.15], loin: [0.02, 0.1], chest: [0.02, 0.08], neck0: [0.05, 0], head: [0, 0] }, neck: ['neck0'], level: 0.7, hold: [0.2, 0], stiff: 0.15,
            also(u) {
                const e = run(u), f = feed(u), s = up(u), o = { loin: [0.05 * s, 0, 0], chest: [0.06 * f, 0, 0], neck0: [0.24 * f - 0.1 * s + 0.2 * munch(u) * f, 0, 0], head: [0.04 * f + munch(u) * f + sniff(u) * (1 - f) * (1 - e) * (1 - low(u)), 0.35 * s * Math.sin(2.3 * u) * (1 - e), 0], 'ear+': [0, -0.15 - 0.35 * e - 0.1 * f, 0], 'ear-': [0, 0.15 + 0.35 * e + 0.1 * f, 0] };
                // (Its tail follows what its hips do, each bone later than the one before; thrown across as it turns.)
                for (let k = 0; k < 7; k++) { const v = u - 0.012 * k, turn = (yaw(v) - yaw(v - 0.03)) / 0.03; o[`tail${k || ''}`] = [[0.23, 0.01, -0.02, -0.02, -0.02, 0, 0][k] * (0.4 + 0.6 * e) + [0.42, 0.04, -0.06, 0, 0, 0, 0][k] * s /* (as it sits up it lies on the ground behind it, not in it) */ + [0.14, 0.1, 0.05, 0, 0, 0, 0][k] * ease(j - 0.06, j + 0.05, u) * (1 - ease(j + 0.25, j + 0.45, u)) + 0.05 * e * Math.sin(2 * Math.PI * v / T), 0.04 * Math.sin(1.3 * v + 0.4 * k) - 0.012 * Math.max(-16, Math.min(16, turn)), 0]; }
                return o;
            },
        };
    },
    stag_a: (body) => fight(body, 1),
    stag_b: (body) => fight(body, -1),
    ...CLIFF, ...HUNT, ...ACTED,
};
