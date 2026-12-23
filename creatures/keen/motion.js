// What the keen does, worked out whole: bake(act) -> its bones, its sail and its streamers, 60 a second.
//   keen_sails   it lies on the ice till the wind comes, skates off, opens its sail and is driven; it lifts a runner, goes about, turns into the wind and stops
//   keen_rings   it cuts a ring in the ice about its own chin, stands in the middle of it, opens its sail against the sun and sings, and the lake answers
// It is not told how fast it goes when it sails, nor how far it heels: only which way it heads, how far its sail is open, and how far over it would like to be. The wind on that sail,
// its weight on its runners and what drags do the rest (driven()). A runner goes only the way it points: each is turned to the way its foot goes over the ice.
import { V, about, back as inFrame, clamp, facing, keys, mul, rx, ry, rz, smooth, swing, turn } from '../../bodies/vec.js';
import { chains } from '../../motion/chains.js';
import { AT, NAMES, OF, shadeAxis } from './body.js';
import { ANKLE, ELBOW, HALF, HEAVY, JOINTS, RUDDER, SAIL, SHOULDER, STREAMERS, TALL, spars } from './sizes.js';
export const RATE = 60, FROM = ['creatures/keen/motion.js', 'creatures/keen/body.js', 'creatures/keen/sizes.js', 'motion/chains.js', 'bodies/vec.js'];
const TAU = 2 * Math.PI, G = 9.81, len = (a, b) => V.len(V.sub(a, b));
/** One push after another: [when, which side (1 its left)] -> how far on each foot is in its own: reaching ahead, pushing, coming back. */
const REACH = 0.24, PUSH = 0.62, HOME = 0.34;
const bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)) ** 2);

// ── The wind and what it does ────────────────────────────────────────────────
/** act: { head (which way, rad), wind (m/s, towards -x), open, over (how far it would heel, rad), strokes, brake } -> at(t): { x, z, yaw, v, turn, roll, lee, load, near (how near the wind it is, rad), air: [x, z] past it in its own frame, drive } */
function driven(act) {
    const HZ = 240, n = Math.ceil(act.time * HZ) + 2, F = 12, D = new Float64Array(F * n), I = HEAVY * 0.42 ** 2 + HEAVY * HALF ** 2; let [x, z] = act.from ?? [0, 0], v = act.fast ?? 0, roll = 0, rolls = 0, lee = -1, held = 0, load = 0;
    for (let i = 0; i < n; i++) {
        const t = i / HZ, dt = 1 / HZ, yaw = act.head(t), w = (act.head(t + 0.01) - act.head(t - 0.01)) / 0.02, s = Math.sin(yaw), c = Math.cos(yaw), W = act.wind(t), wx = -W * c, wz = -W * s;   // (the wind in its own frame: to its left, ahead)
        const ax = wx, az = wz - v, fast = Math.hypot(ax, az), near = Math.atan2(Math.abs(ax), -az), q = 0.5 * 1.30 * SAIL * act.open(t) * fast * fast, CL = 1.25 * smooth(0.10, 0.34, near) * (1 - 0.35 * smooth(1.2, 2.2, near)), CD = 0.10 + 0.30 * smooth(0.6, 1.6, near), side = q * (CL * Math.cos(near) + CD * Math.sin(near)), ahead = q * (CL * Math.sin(near) - CD * Math.cos(near));
        const to = Math.sign(ax) || 1; if (roll < 0.004 && to !== lee) { lee = to; held = 0; }
        // It lets out as much sail as it must to be no further over than it would like: `held` is how much of it draws.
        const down = HEAVY * G * HALF * Math.cos(roll), swept = -HEAVY * v * w * 0.38 * lee,want = down - swept + I * (26 * (act.over(t) - roll) - 9 * rolls), most = side * TALL * (to === lee ? 1 : -1), need = act.over(t) > 0.01 || roll > 0.004 ? want : 0.80 * down - swept, ask = Math.abs(most) > 1 ? clamp(need / most) : 0; held += (ask - held) * Math.min(1, dt * 30);
        const tip = held * most + swept - down; rolls += tip / I * dt; roll += rolls * dt; if (roll < 0) { roll = 0; rolls = Math.max(0, rolls) * 0.2; }
        let push = 0; for (const [a] of act.strokes ?? []) push += 62 * bump(t, a, a + PUSH);
        // (It lets go of the ice as it comes to a stand, or all of it would stop at once.)
        const drag = HEAVY * G * (0.018 + act.brake(t) * (0.12 + 0.88 * smooth(0, 1.1, v))) + 0.5 * 1.3 * 0.16 * fast * Math.max(0, -az) + 0.05 * HEAVY * Math.abs(v * w); let f = held * ahead + push; v += (f - (v > 0.02 ? drag : Math.min(drag, f))) / HEAVY * dt; if (v < 0) v = 0; x += v * s * dt; z += v * c * dt;
        load += (held * side * lee / (HEAVY * G) - load) * Math.min(1, dt * 30);
        D.set([x, z, yaw, v, w, roll, lee, load, near, ax, az, held * ahead], F * i);
    }
    return (t) => { const f = clamp(t * HZ, 0, n - 1.001), k = Math.floor(f), u = f - k, g = (e) => D[F * k + e] * (1 - u) + D[F * (k + 1) + e] * u; return { x: g(0), z: g(1), yaw: g(2), v: g(3), turn: g(4), roll: g(5), lee: D[F * k + 6], load: g(7), near: g(8), air: [g(9), g(10)], drive: g(11) }; };
}

// ── What it does ─────────────────────────────────────────────────────────────
const ZERO = () => 0;
/** Each: time, and by the time: high (its breast over the ice), nose (its breast tipped, + down), look [aside, down, tilted], reach [aside, up, ahead] (its head from under its breast's middle), jaw, shade [left, right] (0 a slit, 1 open), open, feet, and what drives it. */
export const ACTS = {
    keen_sails: (() => {
        const strokes = [[6.35, 1, 'from standing'], [7.22, -1], [8.05, 1], [8.86, -1]], S = { time: 33, strokes, from: [0, 0] };
        S.wind = keys([0, 0.5], [2.0, 0.7], [3.2, 5.0], [4.2, 3.4], [6.5, 6.0], [10, 7.0], [13, 8.6], [18, 7.8], [22, 8.4], [27, 6.5], [30, 4.0], [33, 2.8]);
        S.head = keys([0, 0.32], [5.2, 0.32], [7.0, 0.20], [9.5, 0.02], [12, 0.10], [14.5, -0.10], [17.4, 0.02], [18.4, 0.25], [20.2, 1.52], [22.0, 2.72], [23.0, 2.92], [25.4, 2.80], [27.2, 2.05], [28.7, 1.66], [33, 1.62]);
        S.open = keys([0, 0], [9.55, 0], [10.25, 0.42], [10.95, 1], [27.9, 1], [28.5, 0.75], [29.9, 0], [33, 0]);
        S.over = keys([0, 0], [12.0, 0], [13.2, 0.21], [14.6, 0.27], [16.6, 0.20], [17.7, 0], [22.6, 0], [23.6, 0.24], [25.0, 0.20], [25.9, 0], [33, 0]);
        S.brake = keys([0, 0.02], [5.5, 0.02], [6.0, 0], [28.2, 0], [28.9, 0.12], [30.2, 0.30], [33, 0.35]);
        S.high = keys([0, 0.132], [4.0, 0.134], [4.5, 0.118], [5.5, 0.372], [6.2, 0.345], [9.4, 0.340], [10.6, 0.300], [12, 0.282], [17.5, 0.285], [19.5, 0.262], [22, 0.290], [27.5, 0.300], [30.0, 0.350], [31.2, 0.372], [33, 0.365]);
        S.nose = keys([0, 0.02], [4.4, 0.05], [5.1, -0.16], [5.9, 0], [6.3, 0.05], [10.6, 0.02], [11.4, -0.06], [17, 0.02], [28.6, 0], [29.4, 0.10], [30.6, -0.05], [33, -0.02]);
        const aside = keys([0, 0.30], [2.5, 0.30], [3.05, 0.62], [4.1, 0.70], [5.3, 0.25], [6.4, 0.05], [9.3, 0], [9.9, 0.35], [10.8, 0.15], [12.5, 0.05], [17.0, 0.05], [17.8, 0.55], [20.5, 0.40], [22.5, 0], [26.3, -0.45], [28.4, -0.10], [30.2, 0], [30.75, 0.78], [32.4, 0.80], [33, 0.76]), nod = keys([0, 0.10], [2.4, 0.10], [3.0, 0.02], [4.4, -0.16], [5.6, -0.10], [6.3, 0.10], [9.4, 0.08], [10.2, -0.10], [11.4, 0.05], [28, 0.02], [29.3, 0.14], [30.4, -0.08], [33, -0.04]), tilt = keys([0, 0.05], [3, 0.05], [3.6, -0.12], [5, 0], [30.9, 0], [31.6, 0.16], [33, 0.14]);
        S.look = (t) => [aside(t) + 0.02 * Math.sin(1.7 * t), nod(t) + 0.015 * Math.sin(2.3 * t + 1), tilt(t)];
        const up = keys([0, 0.050], [2.5, 0.050], [3.4, 0.20], [4.2, 0.30], [5.3, 0.62], [6.2, 0.535], [9.4, 0.500], [10.3, 0.60], [11.5, 0.415], [12.6, 0.375], [17, 0.375], [18.0, 0.42], [22, 0.375], [27.0, 0.40], [28.8, 0.44], [30.2, 0.63], [33, 0.645]), ahead = keys([0, 0.455], [2.5, 0.455], [3.4, 0.43], [4.2, 0.40], [5.3, 0.36], [6.2, 0.43], [9.4, 0.44], [10.3, 0.38], [11.5, 0.46], [28.8, 0.455], [30.2, 0.36], [33, 0.35]);
        S.reach = (t) => [0, up(t), ahead(t)]; S.jaw = keys([0, 0], [28.55, 0], [28.80, 0.16], [29.3, 0.04], [30.6, 0.015], [33, 0]);
        const L = keys([0, 0], [2.62, 0], [2.95, 0.55], [3.6, 0.90], [5.2, 0.80], [6.5, 0.55], [9.7, 0.70], [10.8, 0.36], [17.5, 0.60], [19.5, 0.36], [23, 0.36], [29.6, 0.55], [30.6, 0.95], [31.9, 0.95], [32.3, 0.05], [33, 0]); S.shade = (t) => [L(t), L(t - 0.09)];
        S.wide = keys([0, 0.80], [4.6, 0.82], [5.6, 0.96], [9.5, 0.97], [11.5, 1.05], [28, 1.04], [30.5, 0.97], [33, 0.96]); S.ahead = keys([0, -0.10], [4.4, -0.10], [5.6, 0], [10.5, 0], [12, 0.05], [28.5, 0.05], [29.5, 0.12], [31, 0], [33, 0]);
        S.breaths = [1.2, 5.6, 7.5, 9.2, 28.8];   // (none while its face is looked at from near, at the end)
        const at = driven(S); S.at = at; return S;
    })(),
    keen_rings: (() => {
        const S = { time: 30, notes: [[18.6, 2.3], [21.5, 3.6]] };
        S.wind = keys([0, 1.2], [15, 1.0], [18, 2.2], [24, 1.4], [30, 1.6]); S.open = keys([0, 0], [8.2, 0], [10.6, 0.30], [12.6, 0.24], [14.2, 0.05], [15.9, 0.05], [16.5, 0.16], [18.0, 1], [26.8, 1], [28.2, 0.55], [30, 0.50]);
        const BEGIN = 0.35, spun = keys([0, 0], [6.1, 0], [7.0, 0.42], [7.5, 0.62], [8.5, 1.75], [9.6, 3.95], [10.8, 6.75], [12.0, 9.5], [13.1, 11.45], [14.2, 12.36], [30, 12.36]); S.head = (t) => { let s = 0; for (let k = -3; k <= 3; k++) s += (4 - Math.abs(k)) / 16 * spun(t + 0.07 * k); return BEGIN + s; };   // (no jerk in its turning where one key meets the next)
        // (Its breast is this far behind the ring's middle: it glides up, sets its chin there, goes round about it, then goes forward till it stands on it.)
        const behind = keys([-3, 11.4], [0, 6.6], [1.0, 5.0], [2.2, 3.15], [3.4, 1.62], [4.6, 0.745], [5.2, 0.700], [14.3, 0.700], [15.0, 0.56], [16.3, 0.02], [30, 0]); S.behind = behind;
        S.at = (t) => { const yaw = S.head(t), d = behind(t), e = 0.01, v = -(behind(t + e) - behind(t - e)) / (2 * e), w = (S.head(t + e) - S.head(t - e)) / (2 * e), W = S.wind(t); return { x: -d * Math.sin(yaw), z: -d * Math.cos(yaw), yaw, v, turn: w, roll: 0, drift: -w * d, lee: -1, load: -0.035 * W * S.open(t), near: 1, air: [-W * Math.cos(yaw) + w * d, -W * Math.sin(yaw) - v], drive: 0 }; };
        S.strokes = [[14.45, 1], [15.10, -1]]; S.short = 0.55;
        S.high = keys([0, 0.345], [3.0, 0.350], [4.4, 0.330], [5.4, 0.225], [6.4, 0.222], [13.6, 0.228], [14.6, 0.330], [16.0, 0.350], [17.6, 0.415], [25.5, 0.405], [27.5, 0.360], [30, 0.350]); S.nose = keys([0, 0], [3.6, 0], [5.3, 0.20], [13.7, 0.20], [14.7, 0.0], [16.4, 0], [17.8, -0.20], [25.8, -0.18], [27.6, -0.02], [30, 0]);
        const aside = keys([0, 0.25], [1.3, -0.35], [2.6, 0.10], [3.6, 0], [15.0, 0], [16.1, -0.30], [17.3, 0], [20.8, 0], [21.2, 0.10], [25.3, 0.05], [25.9, -0.55], [27.2, -0.50], [27.9, -0.90], [30, -0.85]), nod = keys([0, 0.05], [2.8, 0.30], [4.0, 0.42], [5.3, 0.30], [5.7, 0.34], [13.9, 0.33], [14.7, 0.10], [16.2, -0.05], [18.2, -0.48], [20.9, -0.34], [21.6, -0.60], [25.2, -0.50], [26.2, 0.05], [30, 0.0]), tilt = keys([0, 0], [5.0, 0], [25.6, 0], [26.3, 0.34], [27.6, 0.30], [28.3, 0], [30, 0.05]);
        S.look = (t) => [aside(t) - 0.10 * smooth(6, 8, t) * smooth(14, 12.5, t), nod(t) + 0.012 * Math.sin(2.1 * t), tilt(t)];
        const up = keys([0, 0.52], [2.4, 0.50], [3.6, 0.32], [4.5, 0.185], [5.3, 0.130], [13.9, 0.130], [14.8, 0.46], [16.2, 0.57], [18.2, 0.715], [20.9, 0.695], [21.7, 0.735], [25.2, 0.715], [26.3, 0.60], [30, 0.60]), ahead = keys([0, 0.43], [2.6, 0.45], [4.4, 0.43], [5.3, 0.415], [13.9, 0.415], [14.9, 0.42], [16.2, 0.40], [18.2, 0.285], [25.2, 0.285], [26.4, 0.38], [30, 0.38]);
        S.reach = (t) => [0, up(t), ahead(t)];
        S.jaw = (t) => { let o = 0.05 * bump(t, 5.8, 6.1) + 0.05 * bump(t, 13.4, 13.9); for (const [a, l] of S.notes) o = Math.max(o, 0.34 * smooth(a - 0.12, a + 0.25, t) * smooth(a + l + 0.10, a + l - 0.7, t) * (0.86 + 0.14 * Math.sin(5.5 * TAU * (t - a) / 3))); return o; };
        const L = keys([0, 0.55], [2.8, 0.55], [3.9, 0.90], [5.4, 0.75], [6.0, 0.22], [13.6, 0.22], [14.6, 0.80], [16.4, 0.60], [18.0, 0.22], [18.5, 0.10], [21.0, 0.40], [21.6, 0.10], [25.4, 0.16], [25.9, 0.95], [27.6, 0.95], [28.4, 0.90], [29.3, 0.90], [29.6, 0.05], [30, 0.05]); S.shade = (t) => [L(t), L(t - 0.07)];
        S.wide = keys([0, 0.97], [4.4, 0.97], [5.6, 1.0], [14, 1.0], [17.8, 1.04], [30, 1.02]); S.ahead = keys([0, 0], [4.8, 0], [5.8, 0.04], [13.8, 0.04], [15, 0], [30, 0]);
        S.shuffles = [6.15, 13.6]; S.tail = keys([0, 0], [5.4, 0], [6.3, 0.13], [13.4, 0.13], [14.6, 0], [30, 0]); S.breaths = [2.2, 4.9, 14.6, 25.6, 27.4];
        // (Going round, its runners are set along the ring beforehand, and stay so.)
        const along = keys([0, 0], [5.35, 0], [6.05, 1], [13.9, 1], [14.6, 0], [30, 0]); S.set = (t, s) => { const x = HALF * S.wide(t), z = ANKLE[2] + S.ahead(t) - behind(t); return [Math.atan2(-z * s, x), along(t)]; }; return S;
    })(),
};
// What its scene is of, for what is heard of it (sound/touched.js, sound/scape.js): a lake frozen a foot thick, with bare hills some 470 m off all round, so that what is sung comes back after 2.7 s.
export { HEAVY }; export const MADE = () => 'ice', WIND = Object.fromEntries(Object.entries(ACTS).map(([name, S]) => [name, S.wind]));
export const PLACE = { around: [['wind', 38, -0.3]], cracks: { apart: 6, thick: 0.3, dB: 50 }, space: { gone: 0.2, about: 0.02, far: [[2.7, 0.05], [3.3, 0.03], [4.1, 0.015]] } };
export const LONG = ACTS.keen_sails.time, BLOWN = true;    // (BLOWN: it leans on the wind, judge/borne.js)

// ── Its body, at a moment ────────────────────────────────────────────────────
/** A chain of links from its root to a place, each as long as it is, begun as it hangs from `base` at rest: the nearest way there from that. */
function reached(root, names, to, base) {
    const n = names.length, P = [root], L = []; for (let i = 1; i < n; i++) { const d = V.sub(AT[OF[names[i]]], AT[OF[names[i - 1]]]); L.push(V.len(d)); P.push(V.add(P[i - 1], turn(base, d))); }
    const all = L.reduce((a, b) => a + b, 0), far = len(to, root); if (far > 0.996 * all) to = V.add(root, V.mul(V.sub(to, root), 0.996 * all / far));
    for (let r = 0; r < 14; r++) { P[n - 1] = to; for (let i = n - 2; i >= 0; i--) P[i] = V.add(P[i + 1], V.mul(V.unit(V.sub(P[i], P[i + 1])), L[i])); P[0] = root; for (let i = 1; i < n; i++) P[i] = V.add(P[i - 1], V.mul(V.unit(V.sub(P[i], P[i - 1])), L[i - 1])); }
    return P;
}
const laidOn = (base, a, b, p, q) => mul(swing(V.unit(turn(base, V.sub(AT[OF[b]], AT[OF[a]]))), V.unit(V.sub(q, p))), base);
/** Where a foot is from where it stands, in its own frame, and how far its runner is from the ice. */
function stepping(S, s, t) {
    let f = [0, 0, 0]; const much = S.short ?? 1; for (const [a, k, from] of S.strokes ?? []) if (k === s) {
        // (From standing it cannot push along: the foot is set turned out, stays where it is in the ice, and it goes away from it.)
        if (from) { if (t <= a - 0.45 || t >= a + PUSH + HOME) continue; const q0 = S.at(a), put = (p) => V.add([q0.x, 0, q0.z], turn(ry(q0.yaw), p)), stand = (at) => [s * HALF * S.wide(at), 0, ANKLE[2] + S.ahead(at)], w = put(V.add(stand(a), [0.02 * s, 0, 0.15])), stays = (at) => { const q = S.at(at), l = inFrame(ry(q.yaw), V.sub(w, [q.x, 0, q.z])), h = stand(at); return [(l[0] - h[0]) * s, 0, l[2] - h[2]]; }, out = 0.62 * s, set = out + q0.yaw;
            if (t <= a) { const u = smooth(a - 0.45, a - 0.02, t), e = stays(a); return [e[0] * u, 0.050 * Math.sin(Math.PI * u), e[2] * u, [out, u]]; }
            if (t <= a + PUSH) { const e = stays(t); return [...e, [set - S.at(t).yaw, 1]]; }
            const u = smooth(a + PUSH, a + PUSH + HOME, t), e = stays(a + PUSH), v = stays(a + PUSH - 0.02), k2 = (t - a - PUSH) * (1 - u); return [0, 1, 2].map((i) => (i === 1 ? 0.060 * Math.sin(Math.PI * u) : e[i] * (1 - u) + (e[i] - v[i]) / 0.02 * k2 * (1 - u))).concat([[set - S.at(t).yaw, 1 - u]]); }
        if (t > a - REACH && t <= a) { const u = smooth(a - REACH, a, t); f = [-0.05 * u, 0.050 * Math.sin(Math.PI * u), 0.17 * u]; } else if (t > a && t <= a + PUSH) { const u = (t - a) / PUSH, e = u * u * (3 - 2 * u); f = [-0.05 + 0.25 * e, 0, 0.17 - 0.44 * e]; } else if (t > a + PUSH && t < a + PUSH + HOME) { const u = smooth(a + PUSH, a + PUSH + HOME, t); f = [0.20 * (1 - u), 0.060 * Math.sin(Math.PI * u), -0.27 * (1 - u)]; } }
    f = [f[0] * much, f[1] * much, f[2] * much];
    // (Going round about its chin: each runner by turns is set ahead and draws back.)
    if (S.shuffles && t > S.shuffles[0] && t < S.shuffles[1]) { const on = smooth(S.shuffles[0], S.shuffles[0] + 0.3, t) * smooth(S.shuffles[1], S.shuffles[1] - 0.5, t), q = ((1.45 * (t - S.shuffles[0]) + (s > 0 ? 0 : 0.5)) % 1 + 1) % 1, drawn = q < 0.68 ? 0.5 - q / 0.68 : -0.5 + smooth(0.68, 1, q); const [way] = S.set(t, s), by = 0.10 * drawn * on * s * smooth(0.1, 1.2, Math.abs(S.at(t).turn)); f[2] += by * Math.cos(way); f[0] += by * Math.sin(way) * s; f[1] += on * (q > 0.68 ? 0.028 * Math.sin(Math.PI * (q - 0.68) / 0.32) : 0) * smooth(9.4, 7.6, t); }
    return f;
}
export function pose(S, t) {
    const n = NAMES.length, P = new Array(n), R = new Array(n), q = S.at(t), yaw = ry(q.yaw), rolled = rz(-q.lee * q.roll), Rb = mul(yaw, rolled), pivot = [q.lee * HALF * S.wide(t), 0, 0], base = [q.x, 0, q.z];
    const over = (p) => V.add(base, turn(yaw, V.add(pivot, turn(rolled, V.sub(p, pivot))))), flat = (p) => V.add(base, turn(yaw, p));
    const breath = Math.sin(TAU * 0.31 * t), strides = [1, -1].map((s) => stepping(S, s, t)), pushed = (strides[0][0] - strides[1][0]), hang = clamp(q.load, -0.8, 0.8), sway = -0.22 * pushed - 0.10 * hang, high = S.high(t) + 0.0035 * breath - 0.05 * Math.abs(pushed), bent = clamp(-0.10 * q.turn, -0.16, 0.16);
    // Its trunk. (It leans out against the sail, and into its turns.)
    const Rc = mul(Rb, mul(ry(0.5 * bent), mul(rx(S.nose(t)), rz(0.30 * sway - 0.05 * q.turn * smooth(0.5, 4, q.v))))); P[OF.chest] = over([sway, high, 0.05 + 0.03 * (strides[0][2] + strides[1][2])]); R[OF.chest] = Rc;
    const hung = (b, by, r) => { P[OF[b]] = V.add(P[OF[by]], turn(R[OF[by]], V.sub(AT[OF[b]], AT[OF[by]]))); R[OF[b]] = r; }; const rump = -0.5 * S.nose(t) + 0.10 * smooth(0.30, 0.13, high); hung('loin', 'chest', mul(Rc, mul(ry(-0.8 * bent), rx(rump)))); hung('pelvis', 'loin', mul(R[OF.loin], mul(ry(-0.8 * bent), rx(0.8 * rump))));
    // Its tail: the rudder is on the ice behind it, wherever its rump goes, swung out as it steers.
    hung('tail0', 'pelvis', R[OF.pelvis]); const lifted = S.tail?.(t) ?? 0; { const T = ['tail0', 'tail1', 'tail2', 'tail3', 'rudder'], from = P[OF.tail0], ice = inFrame(yaw, V.sub(from, base)), drop = ice[1] - RUDDER[1], far = Math.min(0.545, Math.sqrt(Math.max(0.01, 0.574 ** 2 - drop * drop))), steer = 0.30 * Math.tanh(-0.16 / 0.30 * q.turn * smooth(0.2, 2, q.v + Math.abs(q.turn))), to = flat([ice[0] * 0.4 + 0.45 * steer, RUDDER[1] + lifted, ice[2] - far]), C = reached(from, T, to, mul(swing(V.unit(turn(yaw, V.sub(AT[OF.rudder], AT[OF.tail0]))), V.unit(V.sub(to, from))), yaw)), hold = mul(yaw, rz(0.5 * -q.lee * q.roll));
        for (let i = 0; i < 4; i++) { P[OF[T[i]]] = C[i]; R[OF[T[i]]] = laidOn(hold, T[i], T[i + 1], C[i], C[i + 1]); } P[OF.rudder] = C[4]; const w = [ice[0], 0, ice[2] - far], drift = [q.turn * w[2] + (q.drift ?? 0), q.v]; R[OF.rudder] = mul(yaw, mul(ry(Math.atan2(drift[0], Math.max(Math.abs(drift[1]), 0.6)) * (lifted > 0.01 ? 0 : 1)), rz(0.35 * -q.lee * q.roll))); }
    // Its neck and head: the head is kept level, and looks where it looks.
    hung('neck0', 'chest', Rc); const reach = S.reach(t), look = S.look(t), level = rz(-q.lee * q.roll * 0.35), at = over([reach[0] + 0.6 * sway + 0.10 * look[0] * 0.3, reach[1] + 0.004 * breath, reach[2] + 0.05]);
    { const T = ['neck0', 'neck1', 'neck2', 'head'], C = reached(P[OF.neck0], T, at, mul(Rb, rx(-0.9 * smooth(0.40, 0.70, reach[1]) + 0.9 * smooth(0.30, 0.13, reach[1]) * smooth(0.18, 0.30, high)))), hold = mul(Rb, ry(0.35 * look[0])); for (let i = 0; i < 3; i++) { P[OF[T[i]]] = C[i]; R[OF[T[i]]] = laidOn(hold, T[i], T[i + 1], C[i], C[i + 1]); } P[OF.head] = C[3]; }
    const Rh = R[OF.head] = mul(yaw, mul(level, mul(ry(look[0]), mul(rx(look[1]), rz(look[2]))))); hung('jaw', 'head', mul(Rh, rx(S.jaw(t)))); const shade = S.shade(t);
    // Its limbs.
    const feet = []; [['L', 1], ['R', -1]].forEach(([l, s], k) => {
        const f = strides[k], stand = [s * (HALF * S.wide(t) + f[0]), ANKLE[1] + f[1], ANKLE[2] + S.ahead(t) + f[2]], place = over(stand), S0 = V.add(P[OF.chest], turn(Rc, V.sub([s * SHOULDER[0], SHOULDER[1], SHOULDER[2]], AT[OF.chest]))), a = len(SHOULDER, ELBOW), b = len(ELBOW, ANKLE), d = V.sub(place, S0), long = Math.min(V.len(d), 0.997 * (a + b)), way = V.unit(d), x = (a * a - b * b + long * long) / (2 * long), y = Math.sqrt(Math.max(0, a * a - x * x)), pole = turn(Rb, [s * 0.40, 1, -0.10]), up = V.unit(V.sub(pole, V.mul(way, V.dot(pole, way)))), elbow = V.add(S0, V.add(V.mul(way, x), V.mul(up, y)));
        const mirror = (p) => [s * p[0], p[1], p[2]], lay = (p, q, u, v, base) => mul(swing(V.unit(turn(base, V.sub(mirror(q), mirror(p)))), V.unit(V.sub(v, u))), base); P[OF[`arm${l}0`]] = S0; R[OF[`arm${l}0`]] = lay(SHOULDER, ELBOW, S0, elbow, Rc); P[OF[`arm${l}1`]] = elbow; R[OF[`arm${l}1`]] = lay(ELBOW, ANKLE, elbow, place, Rb); P[OF[`blade${l}`]] = place;
        // (Which way its foot goes over the ice, in its own frame: its runner is turned to that.)
        // (A foot that stops and goes the other way does not spin its runner round: the 0.04; and no ankle is quicker than a twentieth of a second or two.)
        const e = 1 / 120, toed = (at) => { const o = S.at(at), was = stepping(S, s, at - e), next = stepping(S, s, at + e), now = stepping(S, s, at), go = [(next[0] - was[0]) * s / (2 * e) + o.turn * (ANKLE[2] + S.ahead(at) + now[2]) + (o.drift ?? 0), o.v + (next[2] - was[2]) / (2 * e) - o.turn * s * (HALF * S.wide(at) + now[0])]; return clamp(Math.atan2(go[0] * go[1], go[1] * go[1] + 0.04), -0.95, 0.95); };
        let toe = 0; const [own, much] = f[3] ?? S.set?.(t, s) ?? [0, 0]; if (much < 1) for (const [d, w] of [[-0.06, 1], [-0.03, 2], [0, 3], [0.03, 2], [0.06, 1]]) toe += toed(t + d) * w / 9; toe += (own - toe) * much;
        feet.push({ s, down: f[1] < 0.004 && !(q.roll > 0.012 && s !== q.lee), toe }); });
    for (const [k, l] of [[0, 'L'], [1, 'R']]) { const f = feet[k], s = f.s, shut = [0, 1].map((e) => about(shadeAxis(s), (e ? 1 : -1) * 0.80 * shade[k])); R[OF[`blade${l}`]] = mul(yaw, mul(ry(f.toe), mul(rolled, rx(f.down ? 0 : -0.10)))); for (const e of [0, 1]) hung(`shade${l}${e}`, 'head', mul(Rh, shut[e])); hung(`eye${l}`, 'head', Rh); }
    return { P, R, q, feet, Rb, yaw, high };
}

// ── All of it ────────────────────────────────────────────────────────────────
export function bake(name = 'keen_sails') {
    const S = ACTS[name], N = S.time * RATE + 1, B = AT.length, all = new Float32Array(16 * B * N), STEPS = 5, dt = 1 / (RATE * STEPS), nose = new Float32Array(3 * N), chest = new Float32Array(3 * N), feel = new Float32Array(8 * N), tracks = [0, 1, 2].map(() => new Float32Array(6 * N)), judge = { fastest: 0, over: 0, g: 0, slid: 0, stretched: 0, lowest: 1 }; let b, open = 0, air = [0, 0, 0], flog = 0, load = 0, waved = 0;
    const local = (p) => [p[0] - b.q.x, p[1], p[2] - b.q.z], rootOf = (g) => { const k = smooth(-0.01, -0.10, g.root[2]), put = (i) => V.add(b.P[i], turn(b.R[i], V.sub(g.root, AT[i]))); return V.mix(put(OF.chest), put(OF.loin), k); };
    // Its spars: held by the muscles down its back, bent by the wind. They open from the first to the last, as a hand's fingers do.
    const sail = chains([{ name: 'sail', K: JOINTS, rays: spars }], { dt, drag: 60, aim: (veil, i) => { const g = spars[i], o = smooth(0, 1, clamp(1.35 * open - 0.35 * (i / (spars.length - 1)))), shut = 1.545 - 0.012 * i, a = shut + (g.open - shut) * o, bend = 0.05 + (g.bend - 0.05) * o, to = clamp(3.2 * load, -1, 1) * 0.34 * o, aside = (i % 2 ? 1 : -1) * 0.020 * (1 - o); return { root: local(rootOf(g)), turn: mul(b.R[OF[g.root[2] > -0.05 ? 'chest' : 'loin']], ry(-to * Math.min(1, 0.35 + 0.65 * g.u))), out: [Math.sin(aside), Math.cos(aside), 0], back: (y) => a + bend * y * y }; },
        stiff: (veil, y) => 0.30 - 0.17 * y,
        wind: (p, e, y, t) => { const o = open, side = turn(b.yaw, [1, 0, 0]), F = o * (250 * load * (0.35 + 0.65 * y) + flog * 55 * y * Math.sin(31 * t - 5.2 * y - 1.1 * p[e + 2]) + 6 * Math.sin(9 * t + 3 * p[e + 1])); return [side[0] * F, -4, side[2] * F]; } });
    const tells = chains(STREAMERS.map((s, i) => ({ name: s.brow ? `brow ${s.brow > 0 ? 'left' : 'right'}` : `streamer ${s.spar}`, K: 14, ribbon: true, rays: [{ long: s.long }], of: s, i })), { dt, drag: 70, steady: 0.9, quill: 0.3, floor: 0.006, aim: (veil) => { const s = veil.of; if (s.brow) return { root: local(V.add(b.P[OF.head], turn(b.R[OF.head], V.sub([s.brow * 0.0535, 0.4947, 0.538], AT[OF.head])))), turn: b.R[OF.head], out: [s.brow, 0.15, 0], back: () => 1.05 }; const v = sail.veils[0], o = 3 * (s.spar * JOINTS + JOINTS - 1), end = [v.p[o], v.p[o + 1], v.p[o + 2]], d = V.unit(V.sub(end, [v.p[o - 3], v.p[o - 2], v.p[o - 1]])); return { root: end, turn: facing(V.mul(d, -1), [0, 1, 0.01]), out: [0, 1, 0], back: () => Math.PI / 2 }; },
        stiff: (veil, y) => (veil.of.brow ? 0.10 * (1 - y) ** 3 : 0.05 * (1 - y) ** 4) + 0.0004,
        // (It waves as quickly as the wind goes by: slow and little in a breath of it. `waved` is how far on it is.)
        wind: (p, e, y) => { const f = Math.hypot(...air), g = 170 / (6 + f), much = g * f * f / (f + 4), curl = 0.20 * much * Math.sin(waved - 8 * y) * y / (f + 0.1); return [g * air[0] + curl * air[2], -9 + 0.12 * much * Math.sin(0.75 * waved - 6 * y + 1) * y, g * air[2] - curl * air[0]]; } });
    const go = (t, first) => { b = pose(S, t); const q = b.q; open = S.open(t); load = q.load; flog = Math.max(smooth(0.42, 0.20, q.near) * smooth(2, 6, Math.hypot(...q.air)), 0.55 * smooth(0, 0.3, open) * smooth(1, 0.6, open)) * (S.strokes.length > 2 ? 1 : 0.12); air = turn(b.yaw, [q.air[0], 0, q.air[1]]); waved += (2 + 0.7 * Math.hypot(...air)) * dt; sail.step(t, first); tells.step(t, first); };
    const veils = [...sail.veils, ...tells.veils], films = veils.map((v) => new Float32Array(v.p.length * N)); for (let k = 0; k < 1.5 * RATE * STEPS; k++) go(-1.5 + k * dt, k === 0);
    for (let f = 0; f < N; f++) { for (let s = 0; s < STEPS; s++) go((f - 1 + (s + 1) / STEPS) / RATE, false); const t = f / RATE, q = b.q;
        for (let i = 0; i < B; i++) { const m = b.R[i], d = V.sub(b.P[i], turn(m, AT[i])), o = 16 * (B * f + i); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; }
        const at = (bone, p) => V.add(b.P[OF[bone]], turn(b.R[OF[bone]], V.sub(p, AT[OF[bone]]))); nose.set(at('head', [0, 0.446, 0.768]), 3 * f); chest.set(b.P[OF.chest], 3 * f); veils.forEach((v, i) => { const o = v.p.length * f, F = films[i]; for (let e = 0; e < v.p.length; e += 3) { F[o + e] = v.p[e] + q.x; F[o + e + 1] = v.p[e + 1]; F[o + e + 2] = v.p[e + 2] + q.z; } });
        feel.set([load, flog, open, q.v, q.turn, q.roll, q.lee, S.jaw(t)], 8 * f);
        [['bladeL', [ANKLE[0], 0, ANKLE[2]]], ['bladeR', [-ANKLE[0], 0, ANKLE[2]]], ['rudder', [0, 0, RUDDER[2] - 0.02]]].forEach(([n, p], k) => { const c = at(n, p), z = turn(b.R[OF[n]], [0, 0, 1]); tracks[k].set([c[0], c[1], c[2], z[0], z[2], k < 2 ? +b.feet[k].down : +(c[1] < 0.02)], 6 * f); if (f > 1 && tracks[k][6 * f + 5] && tracks[k][6 * f - 1]) { const d = [c[0] - tracks[k][6 * f - 6], c[2] - tracks[k][6 * f - 4]], l = Math.hypot(...d) * RATE; if (l > 0.4) judge.slid = Math.max(judge.slid, Math.abs((d[0] * z[2] - d[1] * z[0]) * RATE)); } judge.lowest = Math.min(judge.lowest, c[1]); });
        judge.fastest = Math.max(judge.fastest, q.v); judge.over = Math.max(judge.over, q.roll); judge.g = Math.max(judge.g, Math.abs(q.v * q.turn) / G); for (const l of ['L', 'R']) judge.stretched = Math.max(judge.stretched, len(b.P[OF[`arm${l}1`]], b.P[OF[`blade${l}`]]) / len(ELBOW, ANKLE) - 1); }
    for (const k of Object.keys(judge)) judge[k] = Number(judge[k].toFixed(3));
    return { name, count: N, bones: B, all, nose, chest, feel, tracks, veils: veils.map(({ name: n, R, K, ribbon, rays }, i) => ({ name: n, R, K, film: films[i], ribbon: !!ribbon, long: rays[0].long })), judge };
}
