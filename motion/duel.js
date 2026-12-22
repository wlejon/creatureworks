// Two stags: they come up to each other and stand, each as tall as he is; down go their heads, and they are in each other. They heave, strain, hang on each other and get their breath, go round; let go, and look at each other, steaming; and again. Then one has had enough.
// One thing is planned, where their antlers meet and the line between them; each goes where that puts him, and each is pushed back by just what he pushes with. What their faces, ears and breath do is a score (act.js's), laid over it.
import { keyed, stepping } from "./course.js";
import { act } from "./act.js";
import { barks, roars, together } from "../acts/rut.js";
/** How two stags' antlers sit in each other (lock.js found it): how far apart their heads' joints are, how far each is to its side of the line between, and how each is held. */
export const LOCK = { gap: 0.415, side: 0.03, nose: 0.9, roll: -0.1 };
const ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t, wave = (t, f, p) => Math.sin(2 * Math.PI * f * t + p);
const END = 38, FROM = -1.5;
/** When they are in each other: [from, until]. */
export const LOCKS = [[7.5, 19.6], [23.7, 30.2]];
const [[MEET, APART], [AGAIN, PART]] = LOCKS, any = (f) => (t) => Math.max(...LOCKS.map(([a, b]) => f(t, a, b)));
// Where they meet along the line (the winner pushes it on), which way the line lies, how high their heads are, and how their necks are wrung.
const along = keyed([[7.4, 0], [7.8, 0.12], [9.2, 0.9], [10.3, 1.0], [11.6, 0.86], [13.4, -0.3], [14.5, -0.42], [16.4, -0.25], [18.6, -0.1], [23.6, -0.1], [24.0, -0.22], [25.4, -0.5], [26.4, -0.4], [28.2, 0.9], [PART, 2.6], [31.6, 2.9]]);
const line = keyed([[8, 0], [9.8, 0.12], [11.4, -0.1], [14.2, 0.1], [16.2, 0.65], [18.2, 1.3], [APART, 1.45], [23.6, 1.5], [26, 1.36], [PART, 1.55]]);
const high = (t) => 0.8 + 0.035 * wave(t, 0.43, 0.4) + 0.02 * wave(t, 0.97, 2), wring = (t) => any((s, a, b) => ease(a + 0.2, a + 0.9, s) * (1 - ease(b - 0.5, b, s)))(t) * (0.17 * wave(t, 0.31, 0) + 0.07 * wave(t, 0.83, 1.3));
// (Each leans on the other with this much, m/s2: they strike, strain, rest, strain.)
const press = keyed([[MEET - 0.05, 0], [MEET + 0.06, 5.5], [MEET + 0.3, 2.6], [8.8, 3.6], [10.2, 2.0], [11.6, 1.1], [12.4, 3.8], [14.2, 2.4], [15.2, 0.9], [16.4, 2.2], [18.4, 2.0], [19.2, 0.8], [APART, 0], [AGAIN - 0.05, 0], [AGAIN + 0.06, 6], [AGAIN + 0.35, 3], [25.2, 3.8], [26.2, 2.4], [27.2, 4.2], [29.4, 3.6], [PART, 0]]);
const N = 4000, dt = (END + 3) / N, X = [[0, 0]]; for (let i = 1; i < N; i++) { const t = FROM + i * dt, a = line(t), d = along(t) - along(t - dt); X.push([X[i - 1][0] + d * Math.sin(a), X[i - 1][1] + d * Math.cos(a)]); }
const between = (L, t) => { const f = Math.max(0, Math.min(N - 1.001, (t - FROM) / dt)), i = Math.floor(f), u = f - i; return [0, 1].map((k) => mix(L[i][k], L[i + 1][k], u)); }, mid = (t) => between(X, t);
/** Breathing hard from `a` to `b`, `each` s a breath. */
const pants = (a, b, each, deep = 1) => { const out = []; for (let t = a; t < b; t += each) out.push([t, 1.1 * deep, 0.42 * each], [t + 0.5 * each, -0.6 * deep, 0.42 * each]); return out; };
const PARTS = [
    // The one who wins: he is in no hurry.
    together({
        bow: [[-0.8, -0.12, 0.3], [2.4, -0.28, 0.8], [5.6, -0.05, 0.8], [7, 0, 0.5], [20.3, -0.05, 0.6], [23, 0, 0.4], [31, -0.1, 0.6]], nod: [[-0.8, 0.05, 0.3], [2.6, 0.22, 0.7], [6, 0.1, 0.6], [7.2, 0, 0.3], [20.4, 0.1, 0.5], [23.2, 0, 0.3]],
        look: [[2.8, 0.28, 0, 0.6], [4.6, 0.1, -0.06, 0.5], [6.4, 0, 0, 0.3], [20.8, 0.12, 0, 0.4], [22.8, 0, 0, 0.3], [37, 0.25, 0, 0.5]], tilt: [[2.9, 0.1, 0.6], [5, 0, 0.6], [21, -0.08, 0.4], [22.8, 0, 0.3]],
        ears: [[-0.8, -0.4, 0.2], [4.8, 0.6, 0.4], [7, 1, 0.2], [20, 0.4, 0.4], [22.8, 1, 0.3], [30.8, -0.6, 0.3]], lid: [[-0.8, 0.1, 0.2], [2.6, 0.35, 0.5], [7.35, 1, 0.1], [7.9, 0.45, 0.3], [9, 0.7, 0.3], [11.5, 0.3, 0.4], [12.5, 0.75, 0.3], [19.6, 0.1, 0.3], [23.6, 1, 0.1], [24.1, 0.6, 0.3], [PART, 0.1, 0.4]],
        jaw: [[12.6, 0.08, 0.3], [14.4, 0, 0.4], [20.2, 0.1, 0.4], [22.6, 0, 0.4], [27.4, 0.1, 0.3], [30.4, 0, 0.4]], holds: [[2.4, 1, 0.5], [37, 0, 1]], breath: [...pants(2.6, 7, 2.2, 0.8), ...pants(8.2, 19.4, 1.15), ...pants(19.8, 23.4, 0.95, 1.2), ...pants(24.2, 30.4, 1.0, 1.1)], tremble: [[8.6, 0.5, 0.4], [10.4, 0.1, 0.5], [12.2, 0.6, 0.4], [14.6, 0, 0.5], [26.8, 0.6, 0.4], [PART, 0, 0.4]],
        lift: [[-0.8, 0.2, 0.2], [MEET, 0.6, 0.3], [20, 0.1, 0.5], [AGAIN, 0.6, 0.3], [31, 0.4, 0.6]], lash: [[3, 0.4, 0.4], [7, 0, 0.3], [20.4, 0.5, 0.3], [23, 0, 0.3], [32, 0.4, 0.5]],
    }, roars(33, 2.8, 0.95), barks(36.4, 37.1)),
    // The other: he is sure of it till he is not.
    together({
        bow: [[-0.8, -0.2, 0.3], [2.0, -0.34, 0.6], [5.9, -0.05, 0.6], [7, 0, 0.5], [20.2, -0.16, 0.5], [23, 0, 0.4], [30.9, 0.1, 0.5], [32.6, 0.32, 0.8]], nod: [[-0.8, 0, 0.3], [2.2, 0.25, 0.6], [6, 0.1, 0.6], [7.2, 0, 0.3], [20.6, 0.2, 0.4], [23.2, 0, 0.3]],
        look: [[2.6, 0.32, 0, 0.6], [5.4, 0, 0, 0.5], [20.6, -0.25, 0, 0.3], [21.6, 0.1, 0.05, 0.4], [22.8, 0, 0, 0.3], [33.4, -0.75, 0, 0.5], [35.2, 0, 0.1, 0.6]], tilt: [[2.7, -0.1, 0.6], [5.4, 0, 0.6]],        ears: [[-0.8, -0.6, 0.2], [5.2, 0.7, 0.4], [7, 1, 0.2], [19.9, -0.2, 0.3], [21.2, 0.5, 0.3], [23, 1, 0.3], [30.6, 0.9, 0.2], [33.2, -0.2, 0.4], [33.6, 1, 0.3]], lid: [[-0.8, 0.05, 0.2], [7.35, 1, 0.1], [7.9, 0.5, 0.3], [9.4, 0.75, 0.3], [11.6, 0.35, 0.4], [12.8, 0.7, 0.3], [19.6, 0, 0.3], [23.6, 1, 0.1], [24.1, 0.5, 0.3], [28, 0.8, 0.3], [PART, 0, 0.15], [34, 0.3, 0.6]],
        jaw: [[8.8, 0.1, 0.3], [10.6, 0.02, 0.4], [20, 0.16, 0.4], [22.8, 0.04, 0.4], [27.2, 0.16, 0.4], [31, 0.1, 0.5]], holds: [[2.2, 1, 0.5], [37, 0, 1]], breath: [...pants(2.4, 7, 2.0, 0.8), ...pants(8, 19.4, 1.02), ...pants(19.7, 23.4, 0.85, 1.3), ...pants(24.1, 30.4, 0.85, 1.2), ...pants(30.6, 37, 1.0, 1.3)], tremble: [[8.6, 0.6, 0.4], [10.4, 0.1, 0.5], [12.2, 0.6, 0.4], [14.6, 0, 0.5], [26.8, 0.8, 0.4], [PART, 0.1, 0.5], [35, 0, 1]],
        lift: [[-0.8, 0.4, 0.2], [MEET, 0.7, 0.3], [20, 0.2, 0.5], [AGAIN, 0.7, 0.3], [30.6, -0.3, 0.4]], lash: [[2, 0.5, 0.4], [7, 0, 0.3], [20.2, 0.7, 0.3], [23, 0, 0.3], [32, 0.2, 0.5]],
    }),
];
export const DUELLED = Object.fromEntries(['stag_a', 'stag_b'].map((n, i) => [n, { creature: 'stag', time: END, marks: {}, parts: PARTS[i], place: [[-0.8, 0, 0, 0]] }]));
/** `who`: 1 (who wins) or -1. */
export function fight(body, who) {
    const facing = (t) => line(t) + (who > 0 ? 0 : Math.PI), grips = any((t, a, b) => ease(a + 0.2, a + 1, t) * (1 - ease(b - 0.9, b, t))), askew = (t) => who * 0.09 * wave(t, 0.29, who) * grips(t), strain = (t) => 0.02 * wave(t, 0.51, who) * grips(t);
    // How far his middle is behind where they meet: coming to it, at it (nearer as he strains), and after.
    const away = keyed(who > 0 ? [[-1.5, 4.0], [0, 3.1], [2.6, 1.35], [4.5, 1.3], [6.3, 1.22], [6.95, 0.66], [MEET, 0], [APART, 0], [20.5, 0.62], [22.7, 0.68], [23.25, 0.4], [AGAIN, 0], [PART, 0], [30.9, 0.14], [32.4, 0.1]]
        : [[-1.5, 3.8], [0, 2.9], [2.2, 1.3], [5.2, 1.22], [6.3, 1.18], [6.95, 0.6], [MEET, 0], [APART, 0], [20.3, 0.72], [22.6, 0.78], [23.25, 0.45], [AGAIN, 0], [PART, 0], [30.45, 0.33], [30.75, 0.9]]);
    const turn = who > 0 ? keyed([[30.8, 0], [32.4, -0.2]]) : keyed([[PART + 0.45, 0], [31.6, 0.95], [32.6, 1.85], [33.8, 2.4], [35.4, 2.3], [38, 2.4]]), heads = (t) => facing(t) + askew(t) + turn(t), REACH = 0.935;   // (so far back that his neck is nearly straight: nearer, what it has over arches up behind his head)
    const base = (t) => { const a = facing(t), h = a + askew(t), m = mid(t), d = away(t) + LOCK.gap / 2, side = LOCK.side; return [m[0] - d * Math.sin(a) + side * Math.cos(a) - (REACH + strain(t)) * Math.sin(h), m[1] - d * Math.cos(a) - side * Math.sin(a) - (REACH + strain(t)) * Math.cos(h)]; };
    // (The loser, loose, goes off the way he has turned; he slows, looks back, and goes on.)
    const gone = [[0, 0]], off = keyed([[30.8, 0], [31.5, 0.8], [32.6, 1.5], [33.8, 0.85], [35.2, 0.8], [38, 1.0]]); for (let i = 1; i < N; i++) { const t = FROM + i * dt, v = who > 0 ? 0 : off(t), a = heads(t); gone.push([gone[i - 1][0] + v * Math.sin(a) * dt, gone[i - 1][1] + v * Math.cos(a) * dt]); }
    const path = (t) => { const b = base(t), g = between(gone, t); return [b[0] + g[0], b[1] + g[1]]; };
    const locked = any((t, a, b) => ease(a - 0.75, a - 0.1, t) * (1 - ease(b + 0.22, b + 0.72, t))), low = (t) => Math.max(ease(6.2, 7.3, t) * (1 - ease(APART + 0.35, APART + 1.2, t)), 0.35 * ease(20.4, 21.4, t) * (1 - ease(22.6, 23.4, t)), ease(22.7, 23.5, t) * (1 - ease(PART + 0.35, PART + 1.2, t)));
    const place = (t) => [...path(t), heads(t)], braced = any((t, a, b) => ease(a, a + 0.4, t) * (1 - ease(b - 0.2, b + 0.2, t)));
    const face = act(body, DUELLED[who > 0 ? 'stag_a' : 'stag_b']);
    return {
        time: END, to: END + 0.7, prepare: bend, yaw: heads, path, marks: { locks: LOCKS, steam: who > 0 ? [{ t: 33, over: 2.8, hard: 0.95 }, { t: 36.4, over: 0.22, hard: 0.6 }, { t: 37.1, over: 0.22, hard: 0.6 }] : [] },
        stances: stepping(body, place, { from: -0.7, to: END + 0.7, limit: (t) => (braced(t) > 0.5 ? [0.17, 0.17] : [0.2, 0.2]), swing: 0.28, lift: 0.09, ahead: (t) => [-0.1 - 0.1 * braced(t), -0.04 * braced(t)], aside: (t) => { const round = who < 0 ? ease(PART, 30.5, t) * (1 - ease(33, 34, t)) : 0; return [0.03 + 0.05 * braced(t) + 0.04 * round, 0.01 + 0.04 * braced(t) + 0.09 * round]; }, restless: (t) => (braced(t) > 0.5 ? 1.6 : 4) }).map((f) => (body.legs[f.leg].fore && f.after ? { ...f, after: { ...f.after, lift: 0.7 * f.after.lift } } : f)) /* (short quick steps, his weight on them: his fore feet only just clear the ground) */,
        push(t) { const a = facing(t), p = press(t); return [-p * Math.sin(a), 0, -p * Math.cos(a)]; },
        headTo(t) { const a = facing(t), m = mid(t), d = LOCK.gap / 2 + away(t), w = who * wring(t), s = LOCK.side * Math.cos(w); return { share: locked(t), at: [m[0] - d * Math.sin(a) + s * Math.cos(a), high(t) + LOCK.side * Math.sin(w), m[1] - d * Math.cos(a) - s * Math.sin(a)], yaw: a, nose: LOCK.nose, roll: LOCK.roll, wring: w }; },
        pitch: (t) => 0.05 * braced(t), high: (t) => -0.05 * braced(t) - 0.02 * braced(t) * Math.min(1, press(t) / 4), every: 6, rounds: 4, crouch: 0.045, gyration: 0.42, give: 0.009, grip: 1.2, lag: 0.05, ahead: 0.02, look: 0.08,
        legs: [0, 1, 2, 3].map((i) => (i % 2 ? { slide: 0.07, folds: 0.5, peak: 0.4, follow: 0.2, early: 0.2 } : { peak: 0.45, follow: 0.2, early: 0.2 })),
        back: { pelvis: [0, -0.15], loin: [0.02, 0.12], chest: [0.02, 0.1], neck0: [0.1, 0], neck1: [0.02, 0], neck2: [0, 0], head: [-0.1, 0] }, neck: ['neck0', 'neck1', 'neck2'], level: 0.5, hold: [0.4, 0.15], stiff: 0.03,
        also(t, state) {
            const l = low(t), b = braced(t), o = { ...face.also(t, state) }, put = (n, v) => { o[n] = (o[n] ?? [0, 0, 0]).map((w, e) => w + v[e]); };
            put('tail', [0.15 * b * wave(t, 0.7, who), 0, 0]); put('neck0', [0.15 * l, 0, 0]); put('neck1', [0.5 * l, 0, 0]); put('neck2', [0.55 * l, 0, 0]); put('loin', [0.06 * b, 0, 0]); return o;
        },
        life: face.life,
    };
}
// (Their elbows bend as much for how far the leg is folded in the air as on the ground, or nearly: where they bend less, the whole upper arm is thrown forward and back in every short step.)
function bend(body) { for (const l of body.legs) { l.bend ??= l.fore ? [-1.1, 1] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.25] : [1, -0.9]; } }
/** What is heard of it besides their steps and their breath: bone on bone as they strike, and as they strain, dry, never twice the same; their weight thrown onto the ground they are on. `clack(hard, many)`: matter.js's, `pan`. */
export function clashes({ tread, ground }) {
    const out = [], put = (at, hard, many, gain, i) => out.push({ at, graph: { matter: 'clack', hard, many }, gain, seed: 3 + i, pan: 0.15 * Math.sin(2.3 * i), echo: 0.25 });
    for (const [k, [a, b]] of LOCKS.entries()) {
        put(a - 0.02, 1, 7, 0.62, 20 * k); out.push({ at: a, graph: tread(0.5, ground, { hard: 1 }), gain: 0.4, seed: 9 + k }); put(a + 0.16, 0.6, 4, 0.3, 20 * k + 1);
        // (As they push and twist, the limbs slip on each other and catch.)
        let n = 2; for (let t = a + 0.7; t < b - 0.2; t += 0.35 + 0.75 * ((0.37 + 0.618 * n) % 1)) { const p = press(t); if (p > 1.4) put(t, 0.35 + 0.1 * Math.min(4, p), 1 + (n * 7) % 3, 0.045 * p, 20 * k + n); n++; }
        put(b + 0.04, 0.5, 5, 0.26, 20 * k + 19);
    }
    return out;
}
