// The glider at its cliff, in three stretches, each a course (course.js): to the edge and off it; out of the air onto the face, up it and over its edge; round to
// where it began. The flight between the first two is found once (glide.js) and is in both. Each ends as the next begins, so they go on for ever (join.js).
import { keyed, stepping } from "../motion/course.js";
import { glide } from "../motion/glide.js";
import { on, facing, lies, clear, BEND, R } from "../bodies/cliff.js";
const ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI;
const BENDS = (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.85, 1.1] : [1, -1]; l.hold ??= l.fore ? [-1, 0.55] : [1, -0.8]; });
/** From one place and pace to another over `T`: its place at t. */
const over = (p0, v0, p1, v1, T, t) => { const u = Math.max(0, Math.min(1, t / T)), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * T * v0 + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * T * v1; };
/** Where it leaves from and how fast; where on the face it comes down, how far out, how fast; how far its middle is from the face as it climbs, and over the top as it stands. */
const OFF = { at: [0, 0.99, -0.94], go: [0, 3.3, 3.9] }, DOWN = 7.2, NEAR = 0.7, TALL = 0.88, ONTO = { at: [0, -DOWN, NEAR + 0.13], go: [0, 0.9, -1.5] };
let found = null;
export const FLIGHT = () => found ??= glide({ from: OFF, to: ONTO, time: 14, K: 0.045, sea: -36, /* (its first two strokes throw it: along and up) */ thrust: (t) => 13 * (1 - ease(0.16, 0.32, t)) + 17 * ease(0.58, 0.7, t) * (1 - ease(0.92, 1.06, t)), by: [[0, 2.6, 2.5], [0, 2.2, 8], [-1, -8, 16], [-9, -19, 26], [-16, -20, 44], [-10, -18, 60], [6, -17, 64], [16, -18, 52], [13, -19, 36], [5, -19, 20], [1, -15, 8], [0, -10, 3]], wall: (t, T) => Math.min(3.5 * t - 0.85, 0.9 + 2.5 * (T - t)) });
/** All along the flight: how it heads (never jumping), how its nose is (up: less than 0), what its wings do. */
/** How far it lies along its fall, its wings drawn in, as it goes down from the top of its leap. */
const dives = (t) => ease(0.7, 1.05, t) * (1 - ease(1.5, 1.95, t));
/** Its wings from the spring till it has the air: thrown up as it gathers, struck down as it goes, one great beat over the top, drawn in to fall, flung open. Each: fold, height, reach, twist, how full. */
const LEAPT = ((P) => [0, 1, 2, 3, 4].map((e) => keyed(P.map((p) => [p[0], p[1][e]]))))([
    [-1.35, [1, 0, 0, 0, 0]], [-0.85, [0.6, 0.45, 0.05, 0, 0]], [-0.42, [0, 1.2, -0.15, 0, 0.1]], [-0.2, [0, 1.28, -0.1, 0.05, 0.3]], [0.12, [0, -0.5, 0.3, -0.12, 1.5]], [0.2, [0.06, -0.55, 0.3, -0.05, 0.9]],
    [0.46, [0.3, 0.75, -0.05, 0.12, -0.3]], [0.6, [0.02, 1.1, -0.1, 0.05, 0.2]], [0.86, [0, -0.55, 0.28, -0.12, 1.45]], [1.08, [0.45, -0.1, -0.1, 0, 0.5]], [1.25, [0.66, 0.2, -0.25, 0, 0.2]], [1.48, [0.64, 0.3, -0.25, 0, 0.2]],
    [1.72, [0, 0.95, 0.05, 0.05, 1.6]], [1.95, [0, 0.7, 0.05, 0, 1.4]], [2.3, [0, 0.4, 0, 0, 1.3]],
]);
let sky = null;
export function flown() {
    if (sky) return sky; const F = FLIGHT(), T = F.time, N = 800, dt = T / N, yaw = [], nose = []; let last = 0;
    for (let i = 0; i <= N; i++) { const t = i * dt, v = F.go(t), q = F.set(t); let a = Math.atan2(v[0], v[2]); while (a < last - Math.PI) a += TAU; while (a > last + Math.PI) a -= TAU; yaw.push(last = a); nose.push(-(Math.asin(v[1] / Math.hypot(...v)) + 0.03 + 0.16 * Math.min(1.8, q.cl) * (1 - dives(t)))); }
    const soft = (a, w) => { const r = Math.ceil(3 * w / dt); return a.map((_, i) => { let s = 0, m = 0; for (let k = -r; k <= r; k++) { const g = Math.exp(-((k * dt / w) ** 2) / 2); s += g * a[Math.max(0, Math.min(N, i + k))]; m += g; } return s / m; }); };
    const Y = soft(yaw, 0.15), P = soft(nose, 0.28), at = (a, t) => { const f = Math.max(0, Math.min(N - 1e-6, t / dt)), i = Math.floor(f); return mix(a[i], a[i + 1], f - i); };
    // (It swings up to the face over the last second, belly to it.)
    const heads = (t) => mix(at(Y, t) * ease(0, 1, t), Math.PI, ease(T - 1.3, T - 0.1, t)), tips = (t) => mix(at(P, t), -1.5, ease(T - 1.35, T - 0.08, t));
    // (When it beats its wings, and how fast: as it leaves, as it is slowest, as it comes to the face; beats run together, so each is the sum of what went before.)
    const strong = (t) => Math.max(1.5 * ease(1.9, 2.4, t) * (1 - ease(3.6, 4.6, t)), 0.62 * ease(6.3, 6.9, t) * (1 - ease(9, 9.8, t)), 1.15 * ease(T - 2.1, T - 1.5, t) * (1 - ease(T - 0.25, T + 0.05, t))), pace = (t) => 1.05 + 0.5 * ease(T - 2.2, T - 1.2, t);
    const turns = [0]; for (let i = 1; i <= N + 100; i++) turns.push(turns[i - 1] + pace(i * dt) * dt);
    const wings = (t) => { if (t < 2.3) { const w = LEAPT.map((f) => f(t)); if (t < 1.8) return w; const b = beaten(t), k = ease(1.8, 2.3, t); return w.map((v, e) => mix(v, b[e], k)); } return beaten(t); };
    const beaten = (t) => { const i = Math.max(0, Math.min(N + 98.9, t / dt)), k = Math.floor(i), a = TAU * mix(turns[k], turns[k + 1], i - k), s = strong(t), g = Math.hypot(...F.feels(Math.max(0, Math.min(T, t)))) / 9.81, q = F.set(Math.max(0, Math.min(T, t))), slow = ease(0.9, 1.7, q.cl), fast = ease(13, 19, q.V); return [0.14 * fast * (1 - slow) + 0.16 * s * Math.max(0, Math.sin(a - 0.4)), 0.1 + 0.06 * g + 0.52 * s * Math.sin(a), 0.16 * slow - 0.2 * fast + 0.12 * s * Math.cos(a), -0.1 * s * Math.cos(a), Math.max(0.15, Math.min(1.35, g * (1 - 0.55 * s * Math.cos(a))))]; };
    return sky = { F, T, yaw: heads, nose: tips, wings };
}
/** What carries it, from its flight: how hard and how it is turned, fading where its feet are down. `at`: when it leaves (of the stretch's own time). */
const carriedBy = (at, share) => { const { F, T, nose } = flown(); return { push: (t) => { const k = share(t), f = F.feels(Math.max(0, Math.min(T, t - at))); return f.map((v) => v * k); }, tipping: (t) => { const e = 0.02, u = t - at; return share(t) * (nose(u + e) - 2 * nose(u) + nose(u - e)) / (e * e); } }; };
/** Its legs in the air: its hinds trailed, sole up, its fores folded up before its breast, wrists bent; `reach`: put out before it. (Folded back instead, its upper arms go into its ribs: judgeskin.js's `ways`.) */
const aloft = (share, reach) => ({ share, feet: [[mix(0.13, 0.08, reach), mix(-0.28, -0.66, reach), mix(-0.64, 0.1, reach)], [mix(0.05, 0.1, reach), mix(-0.55, -0.66, reach), 0.42]], toe: [mix(1.35, -0.1, reach), mix(-0.4, -0.2, reach)] });
/** How it carries itself as it goes, read from pictures of it doing that (leaps.js): it gathers, drives itself off, reaches out over the drop, hangs from its first stroke, draws itself up, and lies long in the air.
 * Each: [s from when it leaves, its hinds [out, up, ahead] from its hip, their toes, its fores and theirs, its back (1: rounded like a bow; less than 0: hollow), its neck (down: more than 0)]. */
const GOES = ((P) => { const of = (pick) => keyed(P.map((p) => [p[0], pick(p)])), three = (k) => [0, 1, 2].map((e) => of((p) => p[k][e])), [hind, ht, fore, ft, back, neck] = [three(1), of((p) => p[2]), three(3), of((p) => p[4]), of((p) => p[5]), of((p) => p[6])]; /* (`p`: how far it is pitched beyond what course.js turns its feet by; `hips`: [up, ahead] of its middle. They go round with it.) */ return { back, neck, air(u, p, hips) { const c = Math.cos(p), s = Math.sin(p), turned = (f, [y, z]) => { const [x, b, a] = f.map((g) => g(u)); return [x, c * (y + b) - s * (z + a) - y, s * (y + b) + c * (z + a) - z]; }; return { share: 1, feet: [turned(hind, hips[0]), turned(fore, hips[1])], toe: [ht(u) + p, ft(u) + p] }; } }; })([
    [-2.1, [0.12, -0.6, -0.2], 1.3, [0.06, -0.5, 0.4], 0.7, 0, 0],
    [-0.95, [0.12, -0.6, -0.2], 1.3, [0.06, -0.5, 0.4], 0.7, 0.45, 0.1],
    [-0.45, [0.12, -0.6, -0.2], 1.3, [0.06, -0.5, 0.4], 0.7, 0.6, -0.04],
    [-0.02, [0.12, -0.6, -0.3], 1.35, [0.06, -0.4, 0.5], 0.2, -0.6, -0.1],
    [0.24, [0.12, -0.3, -0.7], 1.4, [0.05, -0.48, 0.72], -0.45, -1.2, -0.2],
    [0.4, [0.12, -0.24, -0.74], 1.4, [0.05, -0.44, 0.76], -0.6, -1.0, -0.16],
    [0.8, [0.13, -0.6, -0.1], 0.8, [0.05, -0.6, 0.36], 0.1, 1.1, 0.04],
    [1.3, [0.13, -0.26, -0.68], 1.4, [0.05, -0.52, 0.4], -0.2, 0, 0],
    [1.75, [0.14, -0.62, 0], 0.4, [0.06, -0.58, 0.46], -0.3, -0.9, -0.16],
    [2.25, [0.13, -0.5, -0.4], 1.2, [0.05, -0.56, 0.42], -0.35, 0.45, 0.06],
    [3.2, [0.13, -0.28, -0.64], 1.35, [0.05, -0.55, 0.42], -0.4, -0.12, -0.1],
]);
/** What trails by its own weight while nothing holds it (dangle.js): its tail, and its legs, less. */
const LOOSE = (loose) => [{ bones: ['tail', 'tail1', 'tail2', 'tail3'], hz: 1.1, damp: 0.3, most: 0.3, heavy: 1, loose }, ...[0, 1, 2, 3].map((l) => ({ bones: [0, 1, 2, 3].map((b) => `leg${l}.${b}`), hz: 2, damp: 0.45, most: 0.28, in: 0.05, heavy: 0.8, gives: [1, 0.2, 0.1, 0], loose }))];
const LEGS = [0, 1, 2, 3].map((i) => (i % 2 ? { lift: 0.12, out: -0.05, slide: 0.06, peak: 0.4, follow: 0.6, early: 0.6 } : { lift: 0.09, out: -0.04, peak: 0.43, follow: 0.6, early: 0.6 }));
const BODY = { prepare: BENDS, clear, line: Array.from({ length: 160 }, (_, i) => on(0, -5 + 0.1 * i)), every: 4, seldom: 12, rounds: 6, crouch: 0, gyration: 0.45, give: 0.01, grip: 1.15, lag: 0.1, ahead: 0.05, look: 0.12, lean: 0.9, steady: 0.1, legs: LEGS, back: { pelvis: [0, -0.12], loin: [0.01, 0.1], chest: [0.01, 0.08], neck0: [0.08, 0], neck1: [0.05, 0], head: [-0.05, 0] }, neck: ['neck0', 'neck1'], level: 0.55, hold: [0.15, 0], stiff: 0.08 };
const tailed = (o, t, { hang = 0.05, sway = 0.09, pace = 0.8, stream = 0 }) => { for (let k = 0; k < 4; k++) o[`tail${k || ''}`] = [mix(hang, -0.05, stream) + 0.02 * Math.sin(TAU * pace * 2 * t - 0.5 * k), sway * (1 + 0.2 * k) * Math.sin(TAU * pace * t - 0.45 * k), 0];
    /* Its ears: blown back in the air, and trembling there; on the ground pricked and turned about, each by itself, and flicked. */
    for (const s of [1, -1]) { const flick = Math.max(0, Math.sin(1.9 * t + 1.3 * s) * Math.sin(0.67 * t + s)) ** 14, e = 0.9 * stream - 0.25 * (1 - stream) * (0.5 + 0.5 * Math.sin(0.9 * t + 2.2 * s)); o[s > 0 ? 'ear+' : 'ear-'] = [-0.7 * e + 0.05 * stream * Math.sin(TAU * 7 * t + s), s * (-0.25 * e - 0.3 * flick * (1 - stream) + 0.12 * (1 - stream) * Math.sin(0.8 * t + 1.7 * s)), 0]; } return o; };
const top = (x, z) => on(x, z + R)[1];
/** Footfalls over its top, each on it. */
const onTop = (f) => ({ ...f, at: on(f.at[0], f.at[1] + R), up: facing(f.at[0], f.at[1] + R), lies: lies(f.at[1] + R), cling: 2 });
const WALK = { limit: [0.3, 0.3], swing: 0.4, lift: 0.1, ahead: [0.12, 0.12], aside: [-0.03, -0.04], restless: 9 };
/** Where the first starts, and the last ends. */
const START = [-1.4, -4.3], BACK = -4.1, LEAVES = 9.2;
export const CLIFF = {
    // It comes to the edge, stands and looks out and down, gathers itself and goes.
    glider_off(body, { springs = 0.36, sinks = 0.02, under = -0.06, rocks = 0.14, heel = 0.28, lets = [0.36, 0.36], goes = 0.06, tail = 0.4, strikes = 0.16, loose = 1 } = {}) {
        const T0 = LEAVES, { F, yaw, nose, wings } = flown(), time = T0 + 8, walk = (t) => ease(0.6, 5.2, t), stand = -1.58;
        const X = (t) => START[0] * (1 - walk(t)), Z = (t) => mix(START[1], stand, walk(t)) - rocks * ease(T0 - 1.6, T0 - 0.5, t), /* (it rocks back on its haunches first) */ head = (t) => Math.atan2(-START[0] * 1.2, stand - START[1]) * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.5) / 4.5))) ** 2;
        const last = T0 - springs, path = (t) => (t >= T0 ? [0, 2].map((k) => F.at(t - T0)[k]) : t > last ? [0, over(Z(last), 0, OFF.at[2], OFF.go[2], T0 - last, t - last)] : [X(t), Z(t)]);
        const low = (t) => -sinks * ease(T0 - 1.75, T0 - 0.85, t), y = (t) => (t >= T0 ? F.at(t - T0)[1] : t > last ? over(top(0, Z(last)) + TALL + low(last), 0, OFF.at[1], OFF.go[1], T0 - last, t - last) : top(...path(t)) + TALL + low(t)), mid = (body.bones[0].at[1] + body.bones[2].at[1]) / 2;
        const st = stepping(body, (t) => [X(t), Z(t), head(t)], { ...WALK, from: -0.6, to: T0 - 2.1 }).map((f) => (f.off > T0 - 2 ? { ...f, off: [T0 - 1.75, T0 - lets[0], T0 - 1.45, T0 - lets[1]][f.leg] } : f)).map(onTop);
        // (Its hinds are brought up under it, one and then the other; they throw it.)
        for (const [leg, t] of [[0, T0 - 1.45], [2, T0 - 1.15]]) st.push(onTop({ leg, on: t, off: T0 - (leg ? goes : goes + 0.015), at: [body.legs[leg].side * 0.33, stand + under], toe: [-0.1, 0, heel, 1.3] }));
        const looks = (t) => ease(5, 5.6, t) * (1 - ease(T0 - 1.5, T0 - 0.9, t)), gone = (t) => ease(T0 - strikes, T0 + 0.12 - 0.5 * strikes, t), /* (its first stroke helps its legs) */ up = (t) => ease(T0 + 0.1, T0 + 1, t);
        const pitch = (t) => mix(/* (its chest goes down first, its haunches stay up) */ 0.12 * ease(T0 - 1.75, T0 - 0.9, t) - 0.76 * ease(last - 0.02, T0 + 0.02, t), nose(t - T0), ease(T0 - 0.05, T0 + 0.35, t)), /* (a wriggle of its haunches before it goes) */ wriggle = (t) => ease(T0 - 1.2, T0 - 1, t) * (1 - ease(T0 - 0.6, T0 - 0.45, t)) * Math.sin(TAU * 3 * (t - T0));
        return {
            ...BODY, time, from: -0.5, to: time + 0.5, stances: st, path, yaw: (t) => (t < T0 ? head(t) : yaw(t - T0)), high: (t) => y(t) - mid, pitch, tilt: (t) => pitch(t) * ease(T0 + 0.02, T0 + 0.6, t), ...carriedBy(T0, gone), /* (it keeps to its way as it springs: its feet let go, it is not drawn down to them) */ weigh: { fall: 20, tip: 30, high: 120 }, lower: 0.01,
            air: (t) => GOES.air(t - T0, pitch(t) * (1 - ease(T0 + 0.02, T0 + 0.6, t)), [0, 1].map((i) => { const h = body.bones[body.legs[i].bone].at; return [h[1] - mid, h[2] - (body.bones[0].at[2] + body.bones[2].at[2]) / 2]; })), marks: { leaves: T0 },
            wings: (t) => wings(t - T0), dangles: LOOSE((t) => loose * ease(T0 + 0.1, T0 + 0.45, t)),
            nose: (t) => 0.45 * looks(t) * (0.55 + 0.45 * Math.sin(0.9 * t)) - 0.45 * pitch(t) * up(t) - 0.12 * ease(last, T0, t),
            also(t) { const l = looks(t), g = ease(T0 - 1.3, last, t) * (1 - up(t)), sway = walk(t) > 0 && walk(t) < 1 ? 1 : 0.3; return tailed({ /* (a cry as it goes) */ jaw: [0.5 * ease(T0 - 0.25, T0 + 0.05, t) * (1 - ease(T0 + 0.5, T0 + 1.1, t)), 0, 0], neck0: [0.2 * l + GOES.neck(t - T0), 0.1 * l * Math.sin(1.1 * t), 0], neck1: [0.14 * l + 0.7 * GOES.neck(t - T0), 0.2 * l * Math.sin(1.1 * t - 0.3), 0], gaze: [0, 0.45 * l * Math.sin(1.1 * t - 0.6), 0], pelvis: [-0.26 * GOES.back(t - T0), 0.13 * wriggle(t), 0.1 * wriggle(t - 0.04)], loin: [0.32 * GOES.back(t - T0), -0.09 * wriggle(t), 0], chest: [0.16 * GOES.back(t - T0), -0.04 * wriggle(t),0.03 * sway * Math.sin(TAU * t / 1.3)] }, t, { hang: 0.07 + tail * g /* (up, as its haunches go down to spring) */, sway: mix(0.09, 0.035, up(t)), pace: mix(0.75, 0.4, up(t)), stream: up(t) }); },
        };
    },
    // Out of its turn, down the air to the face; it swoops up to it, takes hold, folds its wings and climbs; it looks over the edge and hauls itself up.
    glider_up(body, { reach = 0, behind = 0.05, short = 0.16, out = 0.12, slow = 0.5, hind = 0.06, drop = 0.15 } = {}) {
        const since = 7, { F, T, yaw, nose, wings } = flown(), L = T - since, /* (what it does at the edge is told from here) */ H = L + 1.6, end = H + 17.2, s0 = DOWN - R + BEND, mid = (body.bones[0].at[1] + body.bones[2].at[1]) / 2;
        // How far along the sheet its middle is: up the face in surges, a while at the edge, over it.
        const way = keyed([[L + 0.9, s0 - 0.34], [L + 1.9, s0 - 0.36], [L + 4.1, 5.75], [L + 6.2, 4.1], [H + 7.2, 1.75], [H + 8, 1.62], [H + 8.8, 1.58], [H + 11.4 + slow, 0.35], [H + 13.6 + slow, -1.3], [H + 16.4, BACK + R], [end + 1, BACK + R]]);
        const S = (t) => (t < L + 0.9 ? over(s0, -ONTO.go[1], s0 - 0.34, 0, 0.9, Math.max(0, t - L)) : way(t)), pull = 0.42;
        const tiltOn = (s) => { const a = on(0, s + pull), b = on(0, s - pull); return -Math.atan2(b[1] - a[1], a[2] - b[2]); };
        const place = (t) => { const s = S(t), a = on(0, s + pull), b = on(0, s - pull), e = tiltOn(s), far = mix(TALL, NEAR, ease(0.1, 1.3, -e)) + 0.04 * ease(-0.7, 0.2, s) * (1 - ease(0.5, 1.5, s)), land = t < L + 0.9 ? over(ONTO.at[2] - (a[2] + b[2]) / 2, ONTO.go[2], NEAR, 0, 0.9, Math.max(0, t - L)) : far; return [0, (a[1] + b[1]) / 2 + land * Math.cos(e), (a[2] + b[2]) / 2 - land * Math.sin(e)]; };
        const at = (t) => (t < L ? F.at(t + since) : place(t)), tilts = (t) => (t < L ? nose(t + since) : mix(nose(T), tiltOn(S(t)), ease(L, L + 0.9, t)));
        const climbs = stepping(body, (t) => [0, -S(t), 0], { limit: (t) => (S(t) > 2.2 || S(t) < -1.4 ? [0.26, 0.3] : [0.17, short]), swing: 0.36, lift: 0.06, /* (over the edge it reaches less far: the rock falls away from it) */ ahead: (t) => { const e = ease(3, 2, S(t)), o = e * (1 - ease(-0.6, -1.6, S(t))); return [mix(mix(hind, 0.1, e), behind, o), mix(mix(0.3, 0.14, e), reach, o)]; }, aside: (t) => { const k = 1 - ease(H + 10, H + 13, t); return [out * k - 0.03, 0.06 * k - 0.04]; }, restless: 9, from: L + 1.1, to: end + 0.6 })
            .map((f) => (f.on < L + 1.05 ? { ...f, on: L + [0.19, 0.1, 0.24, 0.13][f.leg], toe: [-0.1, 0, 0.6, 1.2] } : f)).map((f) => { const s = -f.at[1] + (f.on < L + 1.05 && f.leg % 2 ? drop : 0), x = -f.at[0]; return { ...f, at: on(x, s), up: facing(x, s), lies: lies(s), /* (one fore foot lifted, the other holds its chest to the rock) */ cling: mix(2, 20, ease(-1.1, -0.1, s)) }; });
        // (Over the edge its back bends as the rock does: its haunches still lie to the face while its chest lies to the top.)
        const arch = (t) => (t < L + 5 ? 0 : lies(S(t) - 0.7) - lies(S(t) + 0.7));
        const air = (t) => 1 - ease(L - 0.04, L + 0.35, t), peeks = (t) => ease(H + 7.4, H + 8, t) * (1 - ease(H + 9, H + 9.8, t)), folds = (t) => ease(L + 0.45, L + 1.7, t), on1 = (t) => ease(L - 0.2, L + 0.4, t);
        return {
            ...BODY, time: end, from: -0.5, to: end + 0.5, stances: climbs, path: (t) => { const p = at(t); return [p[0], p[2]]; }, yaw: (t) => (t < L ? yaw(t + since) : Math.PI), high: (t) => at(t)[1] - mid, pitch: tilts, tilt: tilts, ...carriedBy(-since, air), weigh: { fall: 20, path: 20, tip: 20 }, lower: 0.012, bears: 4, legs: LEGS.map((l) => ({ ...l, lift: l.lift + 0.05 })),
            air: (t) => aloft(1, ease(L - 1.15, L - 0.25, t)), dangles: LOOSE((t) => 1 - ease(L - 0.6, L - 0.15, t)), marks: { takes: L, over: H + 10.6 }, show: [H + 7, H + 15],
            wings(t) { const w = wings(t + since), f = folds(t), b = 0.22 * ease(H + 9.4, H + 10, t) * (1 - ease(H + 11.6, H + 12.6, t)); return [mix(w[0], 1 - b, f), mix(w[1] * (1 - on1(t)) + 0.75 * on1(t), 0.5 * b, f), w[2] * (1 - f), w[3] * (1 - f), w[4] * (1 - ease(L - 0.05, L + 0.5, t))]; },
            nose: (t) => (t < L ? -0.45 * tilts(t) * (1 - ease(L - 1, L - 0.2, t)) : 0) - 0.12 * ease(L + 1.5, L + 2.4, t) * (1 - ease(H + 9, H + 12, t)),
            also(t) { const w = on1(t), p = peeks(t), c = w * (1 - ease(H + 11, H + 13, t)), f = 1 - w; return tailed({ /* (it climbs with its mouth open, panting) */ jaw: [(0.2 + 0.07 * Math.sin(TAU * 2.1 * t)) * ease(L + 2, L + 4, t) * (1 - ease(H + 13, H + 15, t)) * (1 - p) + 0.4 * Math.max(0, 1 - Math.abs(t - L) / 0.45), 0, 0], neck0: [-0.12 * f - 0.14 * c - 0.1 * p, 0.12 * p * Math.sin(2.6 * t), 0], neck1: [-0.06 * f - 0.1 * c, 0.2 * p * Math.sin(2.6 * t - 0.4), 0], gaze: [0, 0.4 * p * Math.sin(2.6 * t - 0.7) + 0.16 * c * (1 - p) * Math.sin(1.3 * t), 0], pelvis: [-0.36 * arch(t), 0, 0], loin: [0.36 * arch(t), 0, 0], chest: [0.34 * arch(t), 0.05 * c * Math.sin(TAU * t / 1.4), 0] }, t, { hang: 0.07 - 0.02 * c, sway: mix(0.035, 0.09, w), pace: mix(0.4, 0.7, w), stream: f }); },
        };
    },
    // It shakes itself, and goes round to where it began, its tail to the sea and then its face.
    glider_round(body) {
        const time = 8.6, r = -START[0] / 2, t0 = 2.1, t1 = 7.2, turn = (t) => ease(t0, t1, t), yaw = (t) => Math.PI * (1 + turn(t)), mid = (body.bones[0].at[1] + body.bones[2].at[1]) / 2;
        const path = (t) => { const a = Math.PI * turn(t); return [-r + r * Math.cos(a), mix(BACK, START[1], turn(t)) - r * Math.sin(a)]; }, shake = (t) => ease(0.5, 0.8, t) * (1 - ease(1.5, 1.9, t)), rocks = (t, late) => shake(t - late) * Math.sin(TAU * 3.4 * (t - late));
        return {
            ...BODY, time, from: -0.5, to: time + 0.5, stances: stepping(body, (t) => [...path(t), yaw(t)], { ...WALK, limit: [0.24, 0.24], from: -0.6, to: time + 0.6, ahead: [0.06, 0.08] }).map(onTop), path, yaw, high: (t) => top(...path(t)) + TALL - mid, pitch: () => 0, marks: { turns: t0 },
            wings: (t) => [1 - 0.1 * shake(t - 0.15), 0.05 * rocks(t, 0.15), 0, 0, 0], nose: (t) => 0.12 * Math.sin(0.8 * t) * (1 - shake(t)),
            also: (t) => tailed({ neck0: [0.1 * shake(t), 0, 0.12 * rocks(t, 0.04)], neck1: [0.06 * shake(t), 0, 0.2 * rocks(t, 0.02)], head: [0, 0, 0.34 * rocks(t, 0)], chest: [0, 0, 0.07 * rocks(t, 0.08)], gaze: [0, 0.2 * Math.sin(0.7 * t) * (1 - shake(t)), 0] }, t, { sway: 0.08 + 0.1 * shake(t - 0.2), pace: 0.75 }),
        };
    },
};
