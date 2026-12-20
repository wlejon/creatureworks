// The hunter's own course (course.js): low and slow with its ears forward, still, down on its haunches, and then all at once: a rush, a leap
// over a fallen trunk, and, what it ran at having turned, a skid round on its hinds, its tail thrown against the turn, and away after it.
import { keyed, stepping } from "../motion/course.js";
const ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI;
/** `count` strides of a gallop from `t`: its hinds, then its fores. */
function strides(stances, t, count, { time, on, duty, each }) { for (let k = 0; k < count; k++, t += time) on.forEach((u, leg) => stances.push({ leg, on: t + u * time, off: t + (u + duty[leg]) * time, ...(each?.(leg, k) ?? {}) })); return t; }
const RUN = { time: 0.38, on: [0.1, 0.57, 0, 0.46], duty: [0.215, 0.2, 0.215, 0.2] };
export const HUNT = {
    hunter_hunt(body0) {
        const st = [], T = RUN.time, bolt = 4.0;
        // The stalk: two creeps, still between them, a foot at a time.
        const along = keyed([[-1, -0.45], [0, 0], [1.45, 0.72], [1.8, 0.78], [2.25, 0.79], [3.2, 1.16], [3.5, 1.19]]);
        for (const f of stepping(body0, (t) => [0, along(t), 0], { from: -1, to: bolt - 0.5, limit: [0.19, 0.19], swing: 0.36, lift: 0.1, ahead: [0.02, 0.02], aside: [0.02, -0.015], restless: 20 })) st.push(f.off > bolt - 0.6 ? { ...f, off: f.leg % 2 ? bolt + 0.02 + 0.03 * (f.leg === 1) : bolt + 0.185 + 0.02 * (f.leg === 0), after: f.leg % 2 ? { lift: 0.24, follow: 0.5 } : { lift: 0.28, follow: 0.6 } } : f);
        // The rush: off both its hinds, down on its fores, each stride longer.
        st.push({ leg: 3, on: bolt + 0.3, off: bolt + 0.42, ahead: -0.04 }, { leg: 1, on: bolt + 0.35, off: bolt + 0.47, ahead: -0.04 });
        let t = strides(st, bolt + 0.43, 4, { ...RUN, time: 0.36, duty: [0.235, 0.2, 0.235, 0.2], each: (leg, k) => ({ ahead: (leg % 2 ? -0.03 : -0.12) - 0.05 * Math.max(0, 2 - k), ...(leg % 2 && k === 3 ? { aside: -0.04 } : {}) }) });
        // The leap: both its hinds drive, its fores reach.
        const up = t + 0.15, down = up + 0.5, tuck = { lift: 0.3, peak: 0.42, follow: 0.35 };
        st.push({ leg: 2, on: t, off: up - 0.015, ahead: -0.09, aside: 0.14, after: { lift: 0.34, follow: 0.5, peak: 0.45, swing: 0.08 } }, { leg: 0, on: t + 0.02, off: up, ahead: -0.06, aside: 0.14, after: { lift: 0.34, follow: 0.5, peak: 0.45, swing: 0.08 } });
        for (const f of st) if (f.leg % 2 && f.off > t - 0.36 && f.off <= t + 0.05) f.after = tuck;
        st.push({ leg: 3, on: down, off: down + 0.115, ahead: 0.07, aside: -0.04, after: { swing: -0.03 } }, { leg: 1, on: down + 0.05, off: down + 0.165, ahead: 0.06, aside: -0.035, after: { swing: -0.03 } });
        t = strides(st, down + 0.23, 2, { ...RUN, each: (leg, k) => (leg % 2 || k ? {} : { aside: 0.19, ahead: -0.26 }) });
        // The skid: its haunches down, its hinds sliding under it, its fores braced and stamping round to where it will go.
        const s0 = t, s = (a) => s0 + a;
        st.push({ leg: 2, on: s(0), off: s(0.6), slides: [0.36, 0.1], aside: 0.07 }, { leg: 0, on: s(0.05), off: s(0.74), slides: [0.34, 0.05], aside: 0.07 });
        st.push({ leg: 3, on: s(0.16), off: s(0.35), ahead: 0.17, aside: 0.05, after: { lift: 0.16 } }, { leg: 1, on: s(0.23), off: s(0.48), ahead: 0.19, aside: 0.05, after: { lift: 0.18 } });
        st.push({ leg: 3, on: s(0.5), off: s(0.71), ahead: 0.05, aside: 0.08, after: { lift: 0.18 } }, { leg: 1, on: s(0.65), off: s(0.86), ahead: 0.05, aside: 0.06, after: { lift: 0.22 } });
        st.push({ leg: 2, on: s(0.75), off: s(1.0), ahead: 0.02 }, { leg: 0, on: s(0.89), off: s(1.07), ahead: 0 }, { leg: 3, on: s(0.94), off: s(1.09), ahead: 0.07 }, { leg: 1, on: s(1.05), off: s(1.18), ahead: 0.07 });
        t = strides(st, s(1.18), 1, { ...RUN, time: 0.37, duty: [0.3, 0.27, 0.3, 0.28] }); const end = strides(st, t, 6, RUN);
        const creep = (u) => (along(u + 0.01) - along(u - 0.01)) / 0.02, fast = keyed([[bolt - 0.02, 0], [bolt + 0.22, 2.5], [bolt + 0.6, 4.7], [bolt + 1.1, 7.4], [up - 0.25, 8.8], [down, 8.5], [down + 0.5, 8], [s(0), 6.8], [s(0.3), 3.2], [s(0.55), 1], [s(0.75), 0.8], [s(1.1), 3.2], [s(1.6), 6.4], [s(2.6), 9]]);
        const yaw = keyed([[s(0.26), 0], [s(0.6), -0.8], [s(0.93), -1.8], [s(1.33), -2.3], [s(1.8), -2.4]]), course = keyed([[s(0.43), 0], [s(0.68), -0.95], [s(1), -1.95], [s(1.33), -2.3], [s(1.8), -2.4]]);
        /** How much it stalks; how far down it has gathered; how much it runs; how far into its turn it is. */
        const stalk = (u) => 1 - ease(bolt - 0.02, bolt + 0.3, u), gather = (u) => ease(bolt - 0.65, bolt - 0.15, u) * (1 - ease(bolt, bolt + 0.2, u)), run = (u) => ease(bolt, bolt + 0.35, u) * (1 - 0.85 * Math.max(0, 1 - Math.abs(u - s(0.5)) / 0.5)), spin = (u) => (yaw(u + 0.02) - yaw(u - 0.02)) / 0.04;
        /** How far its haunches are down in the skid: its tail held up off the ground by as much. */
        const sits = (u) => ease(s(0.05), s(0.4), u) * (1 - ease(s(0.85), s(1.4), u));
        return {
            stances: st, time: end - 3 * T, to: end - 0.5, yaw, course, speed: (u) => (u < bolt - 0.25 ? creep(u) : fast(u)), marks: { bolt, up, down, skid: s0 },
            prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.8, 1.15] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.35] : [1, -0.9]; }),
            pitch: keyed([[0, 0.02], [bolt - 0.65, 0.03], [bolt - 0.15, -0.03], [bolt + 0.15, -0.16], [bolt + 0.4, 0.06], [bolt + 0.7, 0], [up - 0.3, 0.02], [up, -0.22], [up + 0.25, 0.02], [down, 0.26], [down + 0.3, 0], [s(-0.05), 0], [s(0.25), -0.15], [s(0.6), -0.25], [s(1), -0.14], [s(1.33), 0]]),
            high: keyed([[0, -0.1], [1.45, -0.1], [1.9, -0.115], [bolt - 0.65, -0.115], [bolt - 0.15, -0.16], [bolt + 0.2, -0.02], [bolt + 0.5, -0.01], [up - 0.4, 0], [up - 0.1, 0.05], [up + 0.1, 0.08], [down, 0], [down + 0.3, -0.02], [s(-0.1), 0], [s(0.3), -0.1], [s(0.75), -0.11], [s(1.2), 0]]),
            crouch: 0.04, gyration: 0.42, give: 0.0075, grip: 1.2,
            legs: [0, 1, 2, 3].map((i) => (i % 2 ? { ahead: -0.02, lift: 0.28, aside: -0.02, out: -0.03, slide: 0.07, peak: 0.38 } : { ahead: -0.1, lift: 0.24, out: 0.07, peak: 0.42 })),
            back: { pelvis: [0, -0.2], loin: [0.02, 0.18], chest: [0.02, 0.15], neck0: [0.13, -0.03], neck1: [-0.02, 0], neck2: [-0.04, 0], head: [-0.06, 0] }, neck: ['neck0', 'neck1', 'neck2'], level: 0.62, hold: [0.45, 0.15], stiff: 0.03,
            also(u) {
                const low = stalk(u), g = gather(u), r = run(u), w = Math.max(-5, Math.min(5, spin(u + 0.05)));
                // (Stalking, its shoulders stand up from its neck, its head lower than they are; it looks about a little, and then at one thing.)
                const seek = 0.12 * Math.sin(1.9 * u) * (1 - ease(1.5, 1.8, u)), o = {
                    neck0: [0.12 * low, 0.5 * seek + 0.03 * w, 0], neck1: [0.02 * low, 0.4 * seek + 0.03 * w, 0], neck2: [-0.06 * low, 0.04 * w, 0], head: [-0.05 * low, 0.4 * seek + 0.04 * w, 0],
                    loin: [0.07 * g, 0.02 * w, 0], pelvis: [-0.04 * g, 0.018 * Math.sin(40 * u) * g, 0],
                };
                // (Its ears: turned forward and out as it stalks, one then the other searching; laid back along its neck as it runs.)
                const turn = 0.7 * low + 0.3 * (1 - r) * (1 - low);
                o['ear+'] = [-0.35 * turn, 0.55 * turn + 0.1 * low * Math.sin(2.7 * u) - 0.06 * r, 0]; o['ear-'] = [-0.35 * turn, -0.55 * turn + 0.1 * low * Math.sin(3.4 * u + 1) + 0.06 * r, 0];
                // (Its tail follows its hips, each bone later than the one before; its end twitches as it waits; thrown against its turn.)
                for (let k = 0; k < 6; k++) { const v = u - 0.035 * k; o[`tail${k || ''}`] = [[0.05, 0.01, 0, -0.01, -0.01, -0.01][k] + 0.035 * run(v) * Math.sin(TAU * (v - bolt) / T) + 0.02 * low + [0.3, 0.1, 0.05, 0.03, 0.02, 0][k] * sits(v), 0.035 * Math.sin(2.2 * v - 0.3 * k) * (1 + k / 5) - 0.055 * Math.max(-5, Math.min(5, spin(v + 0.1))) + 0.02 * k * gather(u) * Math.sin(9 * v), 0]; }
                return o;
            },
            log: { t: (up + down) / 2, r: 0.26 },
        };
    },
};
