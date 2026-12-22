// What a lynx does: its scores for act.js (how it carries itself in them is its creature.jsonc's `how`), and its gaits for gait.js.
import { four, tail } from "../../acts/specs.js";
const bend = (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.8, 1.15] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.35] : [1, -0.9]; });
/** Several scores' parts as one, each part's keys in order of time. */
const all = (...P) => { const out = {}; for (const p of P) for (const [k, keys] of Object.entries(p)) out[k] = [...(out[k] ?? []), ...keys]; for (const k of Object.values(out)) k.sort((a, b) => a[0] - b[0]); return out; };
/** One ear alone, to something behind it, and back. */
const hears = (t, by = 0.8, long = 0.7) => ({ ears2: [[t, by, 0.13], [t + long, 0, 0.25]] });
/** A cat's slow blink: down over half a second, shut, and up slower. */
const blinks = (t, to = 0.12) => ({ lid: [[t, 0.95, 0.5], [t + 0.85, to, 0.8]] });
/** Its coat shaken out from its head back. */
const shakes = (t) => ({
    wring: [0.42, -0.45, 0.45, -0.4, 0.3, 0].map((v, i) => [t + 0.17 * i, v, 0.17]), shake: [[t, 0.85, 0.12], [t + 1.05, 0, 0.3]], lid: [[t - 0.05, 0.95, 0.1], [t + 1.1, 0.15, 0.3]], ears: [[t, 0.5, 0.1], [t + 1.1, -0.3, 0.3]],
});
const WALKS = { beat: 0.98, on: [0, 0.23, 0.5, 0.73], down: [0.64, 0.62], lift: 0.085, ahead: [-0.03, 0.03], follow: 0.6 };
/** How far it has got up from sitting. */
const rises = (t) => { const u = Math.max(0, Math.min(1, (t - 22.4) / 1.5)); return u * u * (3 - 2 * u); };
const SNOW =[[0.86, 0.9, 0.98], 12];

export const SCORES = {
    // It has come out of the trees and there is nobody. It sits down in the snow, and only its ears go on working, one and then the other. Then it has seen you. It looks for a long time; it shuts its eyes at you, slowly, which is
    // a great deal, from a lynx; and yawns. It has somewhere to be. It gets up, one end at a time, stretches, shakes the snow out of its coat, and goes.
    lynx_sits: {
        // (Its hocks fold the more: it sits on the whole of its hind feet, not on their toes.)
        creature: 'lynx', time: 33, // (Its hind feet are brought up under it as it sits, and its fore feet put out before it as it stretches.)
        // (It gets up by going forward over its hind feet, which stay where they are: `place` goes on by as much as they were ahead of it.)
        steps: { ahead: (t) => [t > 2.9 && t < 28 ? 0.15 - 0.13 * rises(t) : 0.02, t > 23.7 && t < 26.2 ? 0.08 : 0.02], aside: (t) => [t > 2.9 && t < 24 ? 0.06 : -0.015, -0.02], limit: (t) => (t > 2.8 && t < 4.5 || t > 24 && t < 28 ? [0.05, 0.05] : t > 22.4 && t < 24 ? [0.13, 0.1] : [0.13, 0.13]) },
        how: { hold: [[-1, 0.35], [1, -1.3]], sits: [[3.2, 0], [4.3, 0.62], [22.6, 0.62], [23.5, 0]] },
        marks: { dust: SNOW, steam: [{ t: 19.2, over: 0.7, hard: 0.55 }], casts: [{ t: 4.15, over: 0.3, n: 9, bone: 'pelvis', speed: 0.25, size: 0.16, up: 0.08, about: 0.12, above: -0.12 }, ...['chest', 'loin', 'pelvis'].map((bone, k) => ({ t: 27.55 + 0.12 * k, over: 0.8, n: 9, bone, speed: 0.45, size: 0.14, up: 0.18, about: 0.12, above: 0.1 }))] },
        place: [[-0.8, 0, -3.0, 0], [0, 0, -2.2, 0], [2.3, 0, 0, 0], ...[22.4, 22.7, 23, 23.3, 23.6, 23.9].map((t) => [t, 0, 0.14 * rises(t), 0]), [28.8, 0, 0.14, 0], [30.4, 0.12, 0.94, 0.2], [33.8, 1.1, 4.14, 0.3]],
        runs: [{ ...WALKS, from: -0.8, to: 2.1 }, { ...WALKS, from: 29.0, to: 33.8 }],
        parts: all({
            // (Down by its haunches, its fore legs straight; up by its shoulders going forward.)
            tip: [[-0.8, 0, 0.2], [3.1, -0.74, 1.15], [13.8, -0.76, 1.4], [18.9, -0.74, 0.8], [22.35, 0, 1.3], [24.2, 0.2, 0.8], [25.6, -0.13, 0.7], [26.7, 0, 0.6]],
            sink: [[-0.8, 0.01, 0.2], [3.1, 0.14, 1.15], [22.3, 0.02, 0.95], [24.2, 0.08, 0.8], [25.6, 0.0, 0.7], [26.7, 0, 0.6]],
            lean: [[3.1, -0.03, 1], [22.4, 0.02, 0.8], [24.2, -0.1, 0.9], [25.6, 0.07, 0.8], [26.8, 0, 0.6]],
            arch: [[3.1, 0.2, 1.1], [18.0, 0.1, 0.9], [20.2, 0.22, 0.9], [22.5, 0.04, 0.9], [24.2, -0.16, 0.8], [25.7, 0.1, 0.6], [26.8, 0, 0.6]],
            bow: [[-0.8, 0.22, 0.2], [1.7, -0.05, 0.7], [3.2, 0.3, 0.9], [8.8, 0.2, 0.8], [13.9, 0.32, 1.2], [18.1, 0.1, 0.9], [20.1, 0.32, 0.9], [22.5, 0.1, 0.8], [24.2, -0.25, 0.8], [25.7, 0.15, 0.6], [29, 0.2, 0.8]],
            crook: [[3.2, 0.15, 0.9], [22.5, 0, 0.8]],
            look: [[-0.8, 0.1, 0.05, 0.2], [0.9, -0.35, 0, 0.5], [2.6, 0.5, 0, 0.6], [4.9, 0.35, 0.02, 0.8], [6.8, -0.6, -0.03, 0.55], [9.2, -0.45, 0.02, 0.6], [10.9, 0.58, 0.0, 0.28], [18.0, 0.55, -0.1, 0.7], [20.2, 0.52, 0.05, 0.7], [21.7, -0.3, 0.05, 0.6], [24.2, 0, 0, 0.7], [26.7, 0, 0.1, 0.6], [28.9, 0.36, 0, 0.5], [31, 0.1, 0.05, 0.9]],
            tilt: [[12.6, 0.12, 0.8], [15.6, -0.02, 0.9], [18.0, 0.06, 0.6], [20.2, 0, 0.6]],
            nod: [[3.2, 0.42, 1.0], [17.9, 0.02, 0.8], [19.3, 0.12, 0.5], [20.2, 0.42, 0.6], [22.5, 0, 0.9], [24.3, -0.1, 0.7], [25.6, 0, 0.6]],
            // (The yawn: open slowly, held wide, and shut at once.)
            jaw: [[17.8, 0.2, 0.45], [18.35, 0.78, 0.75], [19.75, 0, 0.38]], throat: [[18.3, 0.35, 0.6], [19.7, 0, 0.4]],
            breath: [[17.3, 1.4, 1.3], [19.2, -0.7, 1.1], [22, 0.6, 0.6], [23, -0.2, 0.7], [27.2, 0.8, 0.35], [28.5, -0.4, 0.5]], holds: [[17.2, 1, 0.3], [21, 0, 0.6], [22, 1, 0.2], [29, 0, 0.6]],
            ears: [[-0.8, 0, 0.2], [2.5, -0.5, 0.25], [6.7, -0.2, 0.3], [10.8, -0.85, 0.16], [13.6, -0.35, 0.8], [17.8, 0.55, 0.6], [20.2, -0.15, 0.4], [21.6, -0.6, 0.2], [24.2, 0.3, 0.6], [29, -0.4, 0.4]],
            lid: [[-0.8, 0.12, 0.2], [2.5, 0, 0.2], [5.2, 0.2, 0.6], [10.8, 0, 0.12], [12.2, 0.12, 0.5], [17.9, 0.98, 0.7], [20.0, 0.3, 0.4], [21.6, 0.05, 0.2], [24.3, 0.7, 0.5], [26.4, 0.1, 0.4]],
            pupil: [[0, 1, 0.1], [10.9, 1.45, 0.3], [13.8, 1, 1], [20, 1.15, 0.6]],
            lift: [[-0.8, 0, 0.2], [3.2, 0.75, 1.1], [22.6, 0.2, 0.8], [24.2, 0.6, 0.7], [26.5, 0, 0.6]], swing: [[6.9, 0.35, 0.16], [7.2, -0.3, 0.2], [7.5, 0, 0.3], [16.3, 0.35, 0.16], [16.6, 0, 0.3]],
        }, hears(5.6), hears(8.1, -0.9, 0.9), hears(12.1, 0.6, 0.4), hears(16.0, 0.85, 0.6), hears(21.0, 0.8, 0.5), blinks(14.3), blinks(16.7, 0.2), shakes(27.5)),
    },
    // Something is going along under the snow. It is all eyes and ears; it goes down till its belly is in it, and comes on a foot at a time, and stops, with one foot not put down yet. Its haunches settle, left, right.
    // Up, over, and down on it with both its fore feet, and its face in after them. Has it? It looks under one foot. No. It licks its nose; nobody was meant to see that.
    lynx_pounces: {
        creature: 'lynx', time: 22, how: { steps: { limit: [0.16, 0.16], swing: 0.52, lift: 0.075, ahead: [0.03, 0.03], aside: [-0.015, -0.02] } },
        marks: { dust: SNOW, steam: [], casts: [{ t: 10.0, over: 0.12, n: 12, bone: 'leg0.3', speed: 0.8, size: 0.14, up: 0.4, about: 0.05 }, { t: 10.0, over: 0.12, n: 12, bone: 'leg2.3', speed: 0.8, size: 0.14, up: 0.4, about: 0.05 }, { t: 10.49, over: 0.14, n: 16, bone: 'leg1.3', speed: 1.1, size: 0.2, up: 0.7, about: 0.08 }, { t: 10.49, over: 0.14, n: 16, bone: 'leg3.3', speed: 1.1, size: 0.2, up: 0.7, about: 0.08 }, { t: 18.4, over: 0.7, n: 12, bone: 'head', speed: 0.5, size: 0.1, up: 0.1, about: 0.05 }] },
        leaps: [{ t: 9.96, lands: 10.48, sinks: 0.065, gives: 0.1, gathers: 0.7, apart: [0.5, 0.55], drawn: 1, over: [0.1, 0.15] }],
        place: [[-0.8, 0, -1.55, 0], [2.4, 0, -1.55, 0], [4.6, 0, -0.95, 0], [5.4, 0, -0.95, 0], [7.4, 0, -0.35, 0], [9.75, 0, -0.35, 0], [10.02, 0, -0.18, 0], [10.5, 0, 1.08, 0], [10.85, 0, 1.24, 0], [22.8, 0, 1.24, 0]],
        stamps: [{ leg: 3, t: 13.1, lift: 0.1, takes: 1.1 }],
        parts: all({
            sink: [[-0.8, 0.01, 0.2], [1.1, 0.1, 1.2], [7.6, 0.13, 0.9], [9.35, 0.06, 0.4], [10.1, -0.02, 0.2], [10.4, -0.1, 0.16], [10.7, -0.02, 0.4], [14.6, 0.03, 0.8], [16.6, 0, 0.8]],
            tip: [[1.1, 0.03, 1], [7.6, 0.07, 0.8], [9.62, -0.62, 0.36], [9.88, 0.64, 0.64], [10.46, 0.17, 0.42], [14.6, 0.06, 0.8], [16.6, 0, 0.8]],
            arch: [[1.1, 0.06, 1], [7.6, 0.14, 0.8], [9.5, 0.24, 0.3], [9.8, -0.4, 0.2], [10.06, 0.42, 0.3], [10.5, 0, 0.3], [11.2, 0.12, 0.5], [16.6, 0, 0.8]],
            bow: [[-0.8, 0.15, 0.2], [0.7, -0.15, 0.3], [1.3, 0.42, 1.1], [7.6, 0.5, 0.8], [9.9, 0.05, 0.2], [10.4, 0.0, 0.25], [11.1, 0.72, 0.5], [14.7, 0.35, 0.7], [16.6, 0.0, 0.8]],
            crook: [[1.3, 0.3, 1], [9.9, 0, 0.2], [11.2, 0.3, 0.5], [16.6, 0, 0.8]],
            look: [[-0.8, 0.1, 0.05, 0.2], [0.6, 0, 0.12, 0.16], [2.8, 0.05, 0.16, 0.8], [7.6, 0, 0.26, 0.6], [10.1, 0, 0.35, 0.2], [11.2, 0, 0.5, 0.4], [13.0, -0.18, 0.62, 0.4], [14.7, 0.1, 0.3, 0.5], [16.2, 0.75, 0, 0.4], [18.0, 0.3, 0.05, 0.7], [20, -0.35, 0.02, 0.8]],
            nod: [[0.6, 0.06, 0.2], [2.0, -0.08, 0.8], [10.5, 0.2, 0.2], [11.4, 0.3, 0.16], [11.75, 0.1, 0.18], [12.1, 0.32, 0.18], [12.5, 0.15, 0.3], [14.7, 0, 0.6]],
            tilt: [[2.9, 0.16, 0.35], [4.2, -0.08, 0.4], [5.4, 0, 0.4], [13.1, 0.24, 0.4], [14.6, 0, 0.5]],
            // (Its haunches, before it goes.)
            roll: [...[8.1, 8.42, 8.74, 9.04, 9.3].map((t, i) => [t, i % 2 ? -0.06 : 0.06, 0.2]), [9.55, 0, 0.18]], bend: [...[8.1, 8.42, 8.74, 9.04, 9.3].map((t, i) => [t, i % 2 ? 0.05 : -0.05, 0.2]), [9.55, 0, 0.18]],
            ears: [[-0.8, 0, 0.2], [0.5, -0.95, 0.12], [9.9, 0.4, 0.12], [10.8, -0.9, 0.25], [14.7, -0.1, 0.5], [16.1, -0.6, 0.2], [18.2, 0.1, 0.6]],
            lid: [[-0.8, 0.12, 0.2], [0.5, 0, 0.1], [7.7, 0.16, 0.4], [10.5, 0.7, 0.1], [11.0, 0.1, 0.2], [14.8, 0.25, 0.4], [16.1, 0, 0.15], [18.0, 0.35, 0.4]], pupil: [[0, 1, 0.1], [0.6, 1.5, 0.3], [7.6, 1.9, 0.6], [11.4, 1.3, 0.5], [16.4, 1, 0.8]],
            breath: [[0.6, 0.6, 0.3], [7.6, 0.3, 0.8], [9.4, 1.1, 0.3], [10.6, -0.8, 0.16], [11.4, 0.9, 0.2], [11.9, 0.1, 0.2], [12.2, 1, 0.2], [14.6, -0.7, 0.8]], holds: [[0.5, 0.8, 0.2], [15.6, 0, 0.6]],
            jaw: [[17.7, 0.16, 0.18], [18.0, 0, 0.2], [18.25, 0.14, 0.16], [18.55, 0, 0.2]], lift: [[-0.8, 0, 0.2], [1.1, -0.2, 0.6], [9.8, 0.5, 0.15], [11.2, 0.25, 0.5], [16.6, 0, 0.8]],
            swing: [[3.4, 0.4, 0.16], [3.7, 0, 0.25], [6.1, -0.4, 0.16], [6.4, 0, 0.25], [8.2, 0.5, 0.14], [8.5, -0.5, 0.16], [8.8, 0.5, 0.16], [9.1, 0, 0.2]],
        }, hears(17.0), hears(19.6, -0.8, 0.8)),
    },
};
const legs = (hind, fore, on) => four({ out: -0.02, follow: 0.85, peak: 0.4, ...hind }, { out: -0.025, slide: 0.06, follow: 0.85, peak: 0.36, ...fore }, on);
const pairs = (...lag) => ({ pairs: [{ legs: [0, 2], lag }, { legs: [1, 3], lag }] });
export const SPECS = {
    // Its hind feet into the prints of its fore ones, all of it loose but its head; 3.8 km/h.
    lynx_walk: {
        prepare: bend, time: 0.92, speed: 1.05, weight: 0, vault: 0.01, rock: 0, crouch: 0.03, give: 0.011, gaze: { neck: ['neck0', 'neck1'], level: 0.75, hold: [0.45, 0] },
        legs: legs({ duty: 0.64, ahead: 0.27, lift: 0.085 }, { duty: 0.62, ahead: 0.27, lift: 0.095 }, [0, 0.23, 0.5, 0.73]), plan: pairs(0.45, 0.5),
        turn: {
            pelvis: [[0, [0.014, 0.3, 2]], [0, [0.06, 0]], [0, [0.055, 0.28]]], loin: [[0], [0, [-0.055, 0]], [0, [-0.03, 0.28]]], chest: [[0], [0, [-0.04, 0.22]], [0, [-0.05, 0.54]]],
            neck0: [[0.12, [0.03, 0.08, 2]], [0, [0.03, 0.24]], [0, [0.02, 0.55]]], neck1: [[0.02, [0.015, 0.1, 2]]], head: [[-0.08, [0.02, 0.14, 2]], [0, [0.015, 0.32]]],
            'ear+': [[0], [-0.05, [0.05, 0.2]]], 'ear-': [[0], [0.05, [0.05, 0.55]]], ...tail(3, { hang: [0.05, 0, 0], nod: 0.02, yaw: 0.06, side: 0.1, late: 0.07 }),
        },
    },
    // On something's track: low, its shoulders standing up out of its back one after the other, its head as still as if it hung there.
    lynx_stalk: {
        prepare: bend, time: 1.8, speed: 0.4, weight: 0, vault: 0.006, rock: 0, crouch: 0.22, give: 0.006, gaze: { neck: ['neck0', 'neck1'], level: 0.95, hold: [0.9, 0.2], stiff: 0.02 },
        legs: legs({ duty: 0.75, ahead: 0.23, lift: 0.075, peak: 0.45 }, { duty: 0.73, ahead: 0.24, lift: 0.1, slide: 0.08, peak: 0.42 }, [0, 0.24, 0.5, 0.74]), plan: pairs(0.45, 0.5),
        turn: {
            pelvis: [[0.02, [0.01, 0.3, 2]], [0, [0.05, 0]], [0, [0.05, 0.3]]], loin: [[0], [0, [-0.05, 0]], [0, [-0.02, 0.3]]], chest: [[0], [0, [-0.045, 0.22]], [0, [-0.065, 0.54]]],
            neck0: [[0.4]], neck1: [[-0.1]], head: [[-0.28]], 'ear+': [[-0.25]], 'ear-': [[-0.25]], ...tail(3, { hang: [0.12, 0, 0], yaw: 0.05, side: 0.1, late: 0.08 }),
        },
    },
    // Two beats, over open snow, light and rather high behind; 9 km/h.
    lynx_trot: {
        prepare: bend, time: 0.5, speed: 2.5, gyration: 0.45, rock: 0.4, give: 0.014, crouch: 0.02, gaze: { neck: ['neck0', 'neck1'], level: 0.85, hold: [0.75, 0.1], stiff: 0.03 },
        // (Its legs well open, and yet none at its full length as it leaves.)
        legs: legs({ duty: 0.42, ahead: 0.27, lift: 0.12, follow: 0.8 }, { duty: 0.4, ahead: 0.25, lift: 0.15, follow: 0.8 }, [0, 0.5, 0.5, 0]), plan: pairs(0.45, 0.55),
        turn: {
            pelvis: [[0, [0.025, 0.2, 2]], [0, [0.06, 0]], [0, [0.035, 0.2]]], loin: [[0], [0, [-0.055, 0]], [0, [-0.02, 0.2]]], chest: [[0], [0, [-0.035, 0.5]], [0, [-0.02, 0.7]]],
            neck0: [[0.06, [0.02, 0.1, 2]]], head: [[-0.03, [-0.012, 0.1, 2]]], 'ear+': [[0, [0.04, 0.1, 2]]], 'ear-': [[0, [0.04, 0.15, 2]]], ...tail(3, { hang: [-0.15, 0, 0], nod: 0.06, at: 0.1, yaw: 0.04, side: 0.1, late: 0.08 }),
        },
    },
};
