// What the pangolin does, worked out whole at 120 a second: bake() -> its bones' matrices, and what goes with them.
// It comes along on its hind feet alone, its hands held together before it, its tail out behind for a balance, its nose going from side to side over the
// ground. It finds ants: it digs, one hand and then the other, props itself on its tail, puts its nose in, and its tongue goes down after them. A fruit
// falls out of the tree beside it. It is a ball before the thing has stopped rolling. Nothing comes. Its tail lets go a little, and a nose looks out, and
// finds what it was that frightened it. It gets up, shakes every plate it has, and goes, as if it had been going anyway.
import { V, clamp, euler, facing, keys, mul, rx, ry, smooth, turn } from '../../bodies/vec.js';
import { limb } from '../../motion/grip.js';
import { AT, LEG, NAMES, OF, TAILS, UP, lineAt } from './body.js';
/** What its act is worked out from: when one of them changes it is worked out again. */
export const FROM = ['creatures/pangolin/motion.js', 'creatures/pangolin/body.js', 'motion/grip.js', 'bodies/vec.js'];
export const LONG = 32, RATE = 120;
export const TIMES = { DIG: [[7.70, 8], [10.30, 6]], EAT: [11.95, 15.45], HIT: 15.60, BALL: 16.55, OUT: 21.2, UP: 23.7, SHAKE: 25.55, GO: 26.9 };
/** While it is a ball, and nothing soft of it is to be seen (tools/platesmove.sh). */
export const SHUT = [[TIMES.BALL + 0.05, TIMES.OUT]];
const TAU = 2 * Math.PI, bump = (t, at, wide) => Math.exp(-(((t - at) / wide) ** 2)), span = (a, b, c, d, t) => smooth(a, b, t) * (1 - smooth(c, d, t));

// ── Its way: how fast it goes, which way it faces, and its steps ─────────────
const pace = keys([0, 0.31], [2.2, 0.31], [2.9, 0.23], [3.5, 0.32], [5.2, 0.29], [6.5, 0], [26.7, 0], [27.6, 0.20], [28.6, 0.32], [LONG, 0.33]), faces = keys([0, 0.10], [2.4, -0.05], [4.2, 0.07], [6.2, 0], [26.6, 0], [28.6, -1.05], [30, -1.25], [LONG, -1.20]);
const STRIDE = 0.235, DUTY = 0.64, STEP = 1 / 240, N = Math.ceil((LONG + 3) / STEP), X = new Float64Array(N + 1), Z = new Float64Array(N + 1), PHI = new Float64Array(N + 1);
{ let x = 0, z = 0, p = 0.12; for (let i = 0; i <= N; i++) { X[i] = x; Z[i] = z; PHI[i] = p; const t = i * STEP, v = pace(Math.min(t, LONG)), h = faces(Math.min(t, LONG)); x += v * Math.sin(h) * STEP; z += v * Math.cos(h) * STEP; const turning = Math.abs(faces(t + 0.05) - faces(t - 0.05)) / 0.1; p += (v / STRIDE * (1 + 0.35 * smooth(0.25, 0.05, v)) + 0.55 * turning * smooth(0.2, 0.05, v)) * STEP; } }
const read = (A, t) => { const f = clamp(t / STEP, 0, N - 0.001), i = Math.floor(f); return A[i] + (A[i + 1] - A[i]) * (f - i); }, whenPhase = (p) => { let a = 0, b = N; if (p <= PHI[0]) return (p - PHI[0]) * 0.7; if (p >= PHI[N]) return N * STEP; while (b - a > 1) { const m = (a + b) >> 1; if (PHI[m] <= p) a = m; else b = m; } return (a + (p - PHI[a]) / (PHI[b] - PHI[a] || 1)) * STEP; };
/** Where its hips are over the ground at t, and which way it faces. */
export const way = (t) => { const s = t < 0 ? t * pace(0) : 0; return { x: read(X, t) + s * Math.sin(faces(0)), z: read(Z, t) + s * Math.cos(faces(0)), yaw: faces(clamp(t, 0, LONG)) }; };
const FOOT = [LEG.hind[3][0], -LEG.hind[3][2] - 0.110 + 0.000];
/** Where a foot is set down for its k-th step: under where its hips will be when it bears them. */
const planted = (side, k) => { const t = whenPhase(k + (side > 0 ? 0 : 0.5) + DUTY / 2), { x, z, yaw } = way(t), a = 0.056 * side, b = -0.014; return { x: x + a * Math.cos(yaw) + b * Math.sin(yaw), z: z - a * Math.sin(yaw) + b * Math.cos(yaw), yaw: yaw + 0.16 * side }; };
/** A hind foot at t: { x, y, z (the ball of it), yaw, heel (how far that is up, rad), down }. */
function foot(side, t) {
    const p = read(PHI, t) - (side > 0 ? 0 : 0.5), k = Math.floor(p), f = p - k, a = planted(side, k); if (f < DUTY) return { ...a, y: 0, heel: 0.62 * smooth(0.70, 1, f / DUTY) ** 1.5 * clamp(pace(clamp(t, 0, LONG)) / 0.3), down: true };
    const b = planted(side, k + 1), u = (f - DUTY) / (1 - DUTY), e = smooth(0.02, 0.98, u), still = clamp(Math.hypot(b.x - a.x, b.z - a.z) / 0.05); return { x: a.x + (b.x - a.x) * e, z: a.z + (b.z - a.z) * e, y: 0.034 * Math.sin(Math.PI * u ** 0.85) * still, yaw: a.yaw + (b.yaw - a.yaw) * e, heel: 0.62 * (1 - smooth(0, 0.45, u)) * clamp(pace(clamp(t, 0, LONG)) / 0.3) - 0.22 * Math.sin(Math.PI * clamp((u - 0.35) / 0.65)), down: false };
}
/** Its footfalls: [{ t, side, x, z, yaw, hard }...]. */
export const FALLS = []; for (const side of [1, -1]) for (let k = 0; k < 60; k++) { const t = whenPhase(k + (side > 0 ? 0 : 0.5)); if (t > 0.05 && t < LONG && !(t > TIMES.HIT && t < TIMES.UP)) { const q = planted(side, k), was = planted(side, k - 1); if (Math.hypot(q.x - was.x, q.z - was.z) > 0.01) FALLS.push({ t, side, x: q.x, z: q.z, yaw: q.yaw, hard: 0.5 + 0.5 * clamp(pace(t) / 0.3) }); } } FALLS.sort((a, b) => a.t - b.t);

// ── Where it digs, and what falls ────────────────────────────────────────────
const STAND = way(9); export const HOLE = [STAND.x + 0.004, 0.020, STAND.z + 0.345];
/** Its strokes: [{ t (the hand strikes), side }...], each a quarter of a second. */
export const STROKE = 0.25, STROKES = TIMES.DIG.flatMap(([t, many]) => Array.from({ length: many }, (_, i) => ({ t: t + i * STROKE + 0.012 * Math.sin(5 * i), side: i % 2 ? -1 : 1 })));
const LAND = [STAND.x + 0.235, 0.0165, STAND.z + 0.300], REST = [STAND.x + 0.150, 0.0165, STAND.z + 0.455];
/** The fruit: where it is, and how it has turned. */
export function fruit(t) {
    // (It lets go five metres up, and comes down faster and faster.)
    const g = 9.81, H = TIMES.HIT, r = LAND[1], UP5 = 5; if (t <= H) return { at: [LAND[0], r + UP5 - 0.5 * g * Math.max(0, t - H + Math.sqrt(2 * UP5 / g)) ** 2, LAND[2]], roll: 0 };
    const tau = t - H, hops = [[0, 0.225], [0.225, 0.115], [0.34, 0.055]]; let y = r; for (const [a, d] of hops) if (tau >= a && tau < a + d) y = r + 0.5 * g * (tau - a) * (a + d - tau); const u = 1 - Math.exp(-tau / 0.42) * (1 + 0.10 * Math.sin(7 * tau)), at = V.mix(LAND, REST, u); at[1] = y; return { at, roll: V.len(V.sub(REST, LAND)) * u / r };
}
/** What it is of, for what is heard of it (sound/touched.js): dry earth; plates of horn some 35 mm across; ten kilos; and the fruit, told by six places on it. */
export const MADE = () => 'dirt', WEARS = { of: 'plates', size: 0.035 }, HEAVY = 10, THINGS = [{ made: 'skin', heavy: 0.02, corners: 6, at: (t, i) => { const { at, roll } = fruit(t), r = LAND[1], a = roll + i * Math.PI / 3; return [at[0], at[1] + r * Math.cos(a), at[2] + r * Math.sin(a)]; } }];

// ── What its parts do ────────────────────────────────────────────────────────
const { HIT, BALL, OUT, UP: RISE, SHAKE, GO, EAT } = TIMES;
/** How far it is rolled up: its trunk; its neck and head; its tail. */
// (It is on its side before it is round, and out straight before it is up: rolled up on its feet it would stand on its nose.)
const curl = keys([HIT, 0], [HIT + 0.12, 0], [HIT + 0.32, 0.24], [HIT + 0.66, 0.92], [BALL, 1], [OUT + 0.8, 0.985], [OUT + 1.4, 0.95], [RISE - 0.90, 0.91], [RISE - 0.30, 0.68], [RISE + 0.30, 0.48], [RISE + 0.95, 0.28], [RISE + 1.65, 0]);
const tuck = keys([HIT, 0], [HIT + 0.10, 0], [HIT + 0.30, 0.30], [HIT + 0.56, 0.94], [BALL - 0.2, 1], [OUT - 0.1, 1], [OUT + 0.5, 0.62], [OUT + 0.95, 0.42], [OUT + 1.4, 0.36], [RISE - 0.10, 0.36], [RISE + 0.40, 0.30], [RISE + 0.95, 0.14], [RISE + 1.55, 0]);
const wrap = keys([HIT, 0], [HIT + 0.26, 0.03], [HIT + 0.76, 0.97], [BALL, 1], [OUT - 0.9, 1], [OUT - 0.4, 0.98], [OUT + 0.2, 0.95], [OUT + 0.7, 0.70], [RISE - 1.10, 0.56], [RISE - 0.35, 0.34], [RISE + 0.10, 0.06], [RISE + 0.45, 0]);
/** How much of it its feet bear: 1 standing, 0 lying as it rolled. */
const stands = keys([HIT, 1], [HIT + 0.08, 1], [HIT + 0.34, 0], [RISE + 0.15, 0], [RISE + 1.10, 1]);
/** How far its hind feet are where they stand and not folded in: they are down before it rolls up onto them. */
const steps = keys([HIT, 1], [HIT + 0.08, 1], [HIT + 0.34, 0], [RISE - 0.35, 0], [RISE + 0.35, 1]);
/** How far its hands are drawn in under its breast. */
const folded = keys([HIT + 0.08, 0], [HIT + 0.56, 1], [RISE - 0.30, 1], [RISE + 1.05, 0]);
/** How hard its tail bears on the ground: laid out along it as it lies on its side, and pushed down on as it tips over onto its feet. */
const presses = keys([OUT + 1.2, 0], [RISE - 0.30, 0.75], [RISE + 0.35, 1], [RISE + 0.95, 0]);
/** It comes down onto its feet with all its weight, and gives, and is still. */
const settles = (t) => { const s = t - (RISE + 1.05); return s < 0 ? 0 : Math.exp(-s / 0.20) * Math.sin(TAU * 1.6 * s) * smooth(0, 0.08, s); };
/** It gets up hunched over its hind feet, its breast lifted off the ground by its hips, its tail out behind to weigh against that; then it is let out straight. */
const hunch = (t) => span(RISE + 0.10, RISE + 0.85, RISE + 0.95, RISE + 1.70, t);
/** Over onto its side as it lands, and the rocking after; flat on it as it loosens, so that its tail goes out along the ground and not down into it. */
const over = (t) => { const s = t - HIT; if (s < 0) return 0; return (1 - 0.30 * smooth(RISE - 0.35, RISE + 0.15, t) - 0.70 * smooth(RISE + 0.05, RISE + 1.10, t)) * (1.50 * smooth(0.04, 0.40, s) + 0.14 * Math.exp(-(s - 0.45) / 0.5) * Math.sin(7.2 * (s - 0.45)) * smooth(0.40, 0.60, s) + 0.016 * Math.sin(TAU * 0.42 * t) * smooth(1.5, 3, s)) + 0.05 * bump(t, OUT + 0.1, 0.25) - 0.07 * settles(t); };
const digs = (t) => Math.max(...TIMES.DIG.map(([a, n]) => span(a - 0.45, a - 0.08, a + n * STROKE - 0.05, a + n * STROKE + 0.30, t)));
/** How far it is let down before to its work: to smell at it, to dig, to eat. */
const bows = keys([5.6, 0], [6.6, 0.55], [7.4, 0.62], [7.8, 0.85], [9.6, 0.88], [9.9, 0.98], [10.2, 0.90], [11.5, 0.92], [12.1, 1], [EAT[1], 1], [HIT + 0.02, 0.96], [HIT + 0.5, 0.2], [HIT + 0.8, 0]);
const eats = (t) => span(EAT[0] - 0.25, EAT[0] + 0.25, EAT[1] - 0.12, EAT[1], t), sniffing = (t) => Math.max(0.55 * (1 - smooth(5.4, 6, t)), span(6.1, 6.6, 7.3, 7.6, t), span(9.6, 9.75, 10.05, 10.2, t), span(OUT + 0.7, OUT + 1.0, OUT + 2.0, OUT + 2.3, t), 0.5 * smooth(GO + 0.4, GO + 1, t));
/** How high its nose is kept over the ground while it is not rolled up (m): its neck is bent to have it there. */
const noses = keys([0, 0.060], [1.1, 0.075], [2.3, 0.040], [2.95, 0.115], [3.4, 0.105], [4.1, 0.045], [5.4, 0.062], [6.4, 0.026], [7.2, 0.016], [7.7, 0.075], [9.5, 0.080], [9.9, 0.022], [10.25, 0.075], [11.5, 0.060], [12.1, 0.040], [13.2, 0.030], [14.1, 0.036], [14.7, 0.014], [EAT[1], 0.008], [HIT, 0.012], [HIT + 0.07, 0.055], [HIT + 0.4, 0.060], [RISE + 1.0, 0.070], [SHAKE - 0.35, 0.125], [SHAKE + 1, 0.090], [GO + 1, 0.055], [30, 0.075], [LONG, 0.060]);
const look = (t) => 0.24 * Math.sin(2 * Math.PI * 0.36 * t + 0.4) * (1 - smooth(5.6, 6.4, t)) + 0.16 * Math.sin(2 * Math.PI * 0.9 * (t - 6)) * span(6.2, 6.6, 7.2, 7.6, t) + 0.05 * Math.sin(2 * Math.PI * 0.55 * t) * eats(t) + 0.30 * bump(t, HIT + 0.10, 0.09) + (0.30 * smooth(OUT + 0.3, OUT + 0.8, t) + 0.06 * Math.sin(5 * t)) * (1 - smooth(RISE, RISE + 0.8, t)) * smooth(OUT, OUT + 0.4, t) + 0.26 * span(RISE + 1.0, RISE + 1.4, SHAKE - 0.2, SHAKE, t) + 0.22 * Math.sin(2 * Math.PI * 0.36 * (t - GO)) * smooth(GO + 0.8, GO + 1.6, t);
const sniff = (t) => sniffing(t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.7 * t)) * Math.sin(2 * Math.PI * 5.2 * t);
export const shaking = (t) => span(SHAKE, SHAKE + 0.16, SHAKE + 0.62, SHAKE + 1.05, t);
/** How far its plates stand up: a little as it is a ball, all of them as it shakes. */
export const bristle = (t) => 0.10 * smooth(HIT + 0.05, HIT + 0.22, t) * (1 - smooth(HIT + 0.5, HIT + 1.2, t)) + 0.085 * smooth(HIT + 0.4, BALL, t) * (1 - smooth(RISE, RISE + 1, t)) + 0.16 * shaking(t);
export const breath = (t) => { const quick = smooth(HIT + 0.5, BALL + 0.4, t) * (1 - smooth(OUT - 1, OUT + 1, t)); return Math.sin(2 * Math.PI * (0.62 * t)) * (1 - quick) + quick * Math.sin(2 * Math.PI * 0.42 * t) * 1.35; };
/** Its lids: a blink now and then, screwed up as it digs and as it rolls up. */
export const lid = (t) => { let s = 0; for (const b of [1.3, 3.05, 5.7, 9.75, 13.3, OUT + 1.15, OUT + 1.45, 24.9, 28.4]) s = Math.max(s, Math.exp(-(((t - b) / 0.075) ** 4))); return Math.max(s, 0.62 * digs(t), 0.40 * eats(t), smooth(HIT + 0.02, HIT + 0.14, t) * (1 - smooth(OUT + 0.55, OUT + 0.85, t)), 0.8 * shaking(t)); };
/** Its tongue at t: how far out, 0..1 (nothing: it is in). In and out some three times a second, now deep and now deeper. */
export const licks = (t) => { const one = (a, b, rate, much) => { if (t < a || t > b) return null; const p = (t - a) * rate, k = Math.floor(p), f = p - k; return f > 0.86 ? null : Math.sin(Math.PI * f / 0.86) ** 0.8 * (much + 0.25 * Math.sin(3.7 * k)); }; return one(EAT[0] + 0.25, EAT[1] - 0.08, 2.7, 0.75) ?? one(6.75, 7.1, 3.2, 0.3) ?? one(OUT + 1.62, OUT + 2.2, 2.9, 0.45); };

/** How far each joint is bent when it is rolled up: from its hips to its head; from its rump to its tail's end. */
export const BALLED = [0.52, 0.52, 0.52, 0.52, 0.54, 0.56, 0.52, 0.30], WRAPPED = [0.46, 0.42, 0.36, 0.33, 0.30, 0.27, 0.25, 0.25, 0.24, 0.23, 0.23, 0.23];

export function bake() {
    const F = Math.ceil(LONG * RATE) + 1, B = AT.length, all = new Float32Array(16 * B * F), dt = 1 / RATE, R = new Array(B), P = new Array(B), nose = new Float32Array(3 * F), heart = new Float32Array(3 * F), mouth = new Float32Array(3 * F), ahead = new Float32Array(3 * F), judge = { short: 0, when: 0, whose: '', under: 0, underAt: 0, noseLow: 9, eatsAt: 0, com: [9, -9] };
    const up = UP, set = (n, r, p) => { const i = OF[n]; R[i] = r; P[i] = p; }, hang = (n, r, off) => { const i = OF[n], u = up[i]; R[i] = r; let p = V.sub(AT[i], AT[u]); if (off) p = V.add(p, off); P[i] = V.add(P[u], turn(R[u], p)); };
    // What touches the ground when it lies: places round each joint of its trunk and its tail, as thick as it is there.
    const touch = []; for (let i = 0; i < B; i++) { const n = NAMES[i]; if (/^leg|^lid/.test(n)) continue; const [, y, z] = AT[i], q = SIZE(z); for (let g = 0; g < 16; g++) { const a = g / 16 * TAU; for (const dz of [-0.018, 0.012]) touch.push([i, [Math.sin(a) * (q.w + 0.004), y + Math.cos(a) * (q.h + 0.004), z + dz]]); } } const BODY = touch.length; for (const [z, y] of [[0.404, 0.085], [0.380, 0.085], [0.350, 0.090]]) touch.push([OF.head, [0, y, z]]); for (const s of [1, -1]) for (const [n, x, y, z] of [['pelvis', 0.124, 0.150, -0.060], ['pelvis', 0.124, 0.125, -0.030], ['loin', 0.120, 0.140, -0.010], ['pelvis', 0.118, 0.140, -0.105], ['chest', 0.092, 0.140, 0.160]]) touch.push([OF[n], [s * x, y, z]]);
    const spine = ['loin', 'loin1', 'back', 'back1', 'chest', 'neck0', 'neck1', 'head'], TAILED = ['rump', ...Array.from({ length: TAILS }, (_, i) => (i ? `tail${i}` : 'tail'))], tail = Array.from({ length: TAILS + 1 }, () => ({ a: 0, v: 0, b: 0, w: 0 }));
    const place = (i, p) => V.add(P[i], turn(R[i], V.sub(p, AT[i])));
    let bent = 0; const NOSE = [0, 0.0930, 0.404];
    for (let f = -120; f < F; f++) {
        const t = f * dt, T = Math.max(t, 0), here = way(t), phi = read(PHI, Math.max(t, 0)) + Math.min(t, 0) * pace(0) / STRIDE, w = TAU * (phi - DUTY / 2), going = clamp(pace(T) / 0.28), c = curl(t), tk = tuck(t), wr = wrap(t), st = stands(t), bow = bows(t), dig = digs(t), shake = shaking(t), breathes = breath(t);
        const jolt = STROKES.reduce((s, q) => s + q.side * bump(t, q.t + 0.10, 0.075), 0), startled = bump(t, HIT + 0.08, 0.05);
        // Its hips: over the foot that bears it, highest as it passes over that; let down and forward to its work.
        const head = ry(here.yaw), sway = 0.020 * going * Math.cos(w), high = 0.181 + going * (0.0045 * Math.cos(2 * w) - 0.003) - 0.016 * bow * (1 - c) + 0.004 * startled - 0.030 * smooth(0, 0.5, c) * st - 0.012 * hunch(t) - 0.012 * settles(t);
        const wag = shake * Math.sin(TAU * 6.4 * t), root = mul(head, euler(0.10 * bow * (1 - c) + 0.012 * Math.sin(2 * w) * going + 0.10 * c - 0.50 * hunch(t), 0.11 * going * Math.sin(w) + 0.03 * jolt, -0.075 * going * Math.cos(w) + 0.10 * wag + over(t)));
        set('pelvis', root, V.add([here.x, high, here.z], turn(head, [sway, 0, -0.110])));
        // Its back, from joint to joint: turned against its hips as it walks; hollowed or rolled up.
        const back = (bend) => { spine.forEach((n, i) => { const u = i / 7, neck = i >= 5, k = neck ? tk : c, late = 0.35 * i, gaze = look(t);
            const pitch = BALLED[i] * k + (1 - k) * ((neck ? 0.04 : 0.020) * bow + (neck ? bend * 0.40 : 0) + 0.010 * Math.sin(2 * w - late) * going + (n === 'head' ? 0.06 * sniff(t) : 0) - (neck ? 0.02 : 0)), yaw = -0.030 * going * Math.sin(w - 0.2 * i) * (neck ? 0.4 : 1) + (neck ? 0.36 * gaze * (1 - 0.75 * k * (1 - smooth(OUT, OUT + 0.5, t))) : 0) + 0.02 * jolt * (neck ? -0.8 : 1), roll = 0.014 * going * Math.cos(w - late) + 0.05 * shake * Math.sin(TAU * 6.4 * t - 0.55 * (i + 1)) * (1 + u);
            hang(n, mul(R[up[OF[n]]], euler(pitch, yaw, roll))); }); return place(OF.head, NOSE)[1]; };
        let goal = 0; if (st > 0.001) { let a = -0.9, b = 0.9; const want = noses(t); for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (back(m) > want) a = m; else b = m; } goal = Math.min(1, 2.5 * st) * (a + b) / 2; } bent = f === -120 ? goal : bent + Math.max(-0.045, Math.min(0.045, goal - bent)); back(bent);
        // Its tail, each joint late after the last: out behind it, down to prop it as it digs, or wrapped about it.
        let r = root; for (let i = 0; i <= TAILS; i++) { const u = i / TAILS, q = tail[i], stiff = 15 - 5 * u + 22 * smooth(HIT, HIT + 0.2, t) * (1 - smooth(BALL, BALL + 1, t)), D = 1.25 * stiff;
            const prop = -0.115 * bow * (1 - c) * (i < 4 ? 1 : -0.35), want = (1 - wr) * ((i === 0 ? 0.10 : 0.012) + (i < 4 ? 0.125 * hunch(t) : 0) + prop - 0.030 * u + 0.020 * Math.sin(2 * w - 1.2 - 0.4 * i) * going * (i < 5 ? 0.6 : 0.3)) - wr * WRAPPED[i], side = (1 - wr) * (-0.034 * going * Math.sin(w - 0.8 - 0.25 * i) + 0.012 * Math.sin(0.9 * t + 0.5 * i) - 0.02 * jolt) - 0.022 * wr + (i < 5 ? 0.050 : -0.012) * presses(t) + 0.075 * shake * Math.sin(TAU * 6.4 * t - 1.2 - 0.6 * i);
            if (f === -120) { q.a = want; q.b = side; } for (let n = 0; n < 2; n++) { const d = dt / 2; q.v += ((want - q.a) * stiff * stiff - D * q.v) * d; q.a += q.v * d; q.w += ((side - q.b) * stiff * stiff - D * q.w) * d; q.b += q.w * d; }
            r = mul(r, euler(q.a, q.b, 0.04 * wag)); hang(TAILED[i], r); }
        if (f < 0) continue;
        // Lying, it lies on what is lowest of it, and rolls on that.
        let low = 9; for (const [i, p] of touch) { const y = place(i, p)[1]; if (y < low) low = y; }
        const sink = (1 - st) * low + st * Math.min(0, low - 0.001), aside = 0.11 * over(t) * (1 - st); for (let i = 0; i < B; i++) if (P[i]) P[i] = [P[i][0] - Math.cos(here.yaw) * aside, P[i][1] - sink, P[i][2]];
        if (st > 0.99 && low < judge.under) { judge.under = low; judge.underAt = t; }

        // Its hind legs: to where its feet are set down; rolled up, folded in against its belly.
        for (const [l, s] of [[0, 1], [2, -1]]) {
            const at = foot(s, t), J = LEG.hind.map(([x, y, z]) => [x * s, y, z]), pel = OF.pelvis, hip = place(pel, J[0]), slip = 0; let ball = V.add([at.x, J[3][1] + at.y, at.z], turn(head, [0, 0, -0.030])), R2 = mul(ry(at.yaw), rx(at.heel)), R3 = ry(at.yaw); if (at.heel < 0) R3 = R2;
            const set_ = steps(t); if (set_ < 1) { const inn = place(pel, [0.046 * s, 0.092, 0.024]), fold = mul(R[pel], rx(-0.35)); ball = V.mix(inn, ball, set_); ball[1] = Math.max(ball[1], 0.017); R2 = blend(fold, R2, set_); R3 = blend(fold, R3, set_); }
            const ankle = V.add(ball, turn(R2, V.sub(J[2], J[3]))), it = limb(J, { from: hip, to: ankle, held: R[pel], pole: turn(R[pel], [0.35 * s, 0, 1]), slack: 0.03 }); if (st > 0.99 && it.short > judge.short) { judge.short = it.short; judge.when = t; judge.whose = `leg${l}`; }
            set(`leg${l}.0`, it.upper, hip); set(`leg${l}.1`, it.lower, it.knee); set(`leg${l}.2`, R2, it.ankle); hang(`leg${l}.3`, R3);
        }
        // Its fore legs: held up together before its breast as it goes; one and then the other at the ants' crust; folded in as it rolls up.
        for (const [l, s] of [[1, 1], [3, -1]]) {
            const J = LEG.fore.map(([x, y, z]) => [x * s, y, z]), ch = OF.chest, sh = place(ch, J[0]), fidget = 0.006 * Math.sin(2 * w + s) * going + 0.004 * Math.sin(1.7 * t + 2 * s);
            let to = place(ch, [0.031 * s, 0.075 + fidget, 0.212]), hand = mul(R[ch], euler(0.95 + 2 * fidget, -0.25 * s, 0.15 * s)), claws = 0.55; const rest = place(ch, [0.082 * s, 0.056, 0.190]), stood = [rest[0], 0.034, rest[2] + 0.012];
            const leans = t > HIT && t < BALL ? 1 - smooth(HIT + 0.58, HIT + 0.80, t) : smooth(0.5, 0.75, bow) * (1 - dig); // (Frightened, its hands go from where they stand straight in under it.)
            if (leans > 0) { to = V.mix(to, stood, leans); hand = blend(hand, mul(head, rx(0.15)), leans); claws *= 1 - leans; }
            if (dig > 0) { let k = 0.72; for (const q of STROKES) if (q.side === s) { const d = (t - q.t) / STROKE; if (d > -1 && d <= 1) k = (d + 1) / 2; } // (0 as it goes forward, a half as it strikes, 1 drawn back under it.)
                // (Each hand goes by outside of its neck, and is turned in to the hole.)
                const [hx, , hz] = HOLE, A = [hx + 0.080 * s, 0.082, hz - 0.112], S = [hx + 0.068 * s, 0.056, hz - 0.082], E = [hx + 0.088 * s, 0.040, hz - 0.175], g = k < 0.5 ? smooth(0.05, 0.5, k) : 0, path = k < 0.32 ? V.mix(E, A, smooth(0, 0.32, k)) : k < 0.5 ? V.mix(A, S, smooth(0.32, 0.5, k)) : V.mix(S, E, smooth(0.5, 1, k)); if (k < 0.32) path[1] += 0.030 * Math.sin(Math.PI * k / 0.32);
                to = V.mix(to, path, dig); hand = blend(hand, mul(mul(head, ry(-0.42 * s)), rx(-0.55 + 1.55 * smooth(0.36, 1, k) * (k > 0.3 ? 1 : 0) + 1.0 * (1 - smooth(0, 0.3, k)))), dig); claws = claws * (1 - dig) + dig * 0.35 * smooth(0.45, 0.8, k); }
            const inward = folded(t); if (inward > 0) { to = V.mix(to, place(ch, [0.034 * s, 0.092, 0.150]), inward); hand = blend(hand, mul(R[ch], rx(1.3)), inward); to[1] = Math.max(to[1], 0.034); }
            const it = limb(J, { from: sh, to, held: R[ch], pole: turn(R[ch], [0.75 * s, 0.15, -1]), slack: 0.03 }); set(`leg${l}.0`, it.upper, sh); set(`leg${l}.1`, it.lower, it.knee); set(`leg${l}.2`, hand, it.ankle); hang(`leg${l}.3`, mul(hand, rx(claws)));
            if (dig > 0.9 && it.short > (judge.dig ?? 0)) judge.dig = it.short;
        }
        for (const n of ['lid+', 'lid-']) hang(n, R[OF.head]);

        for (let i = 0; i < B; i++) { const n = NAMES[i], big = 1 + (/^(loin|back)/.test(n) ? 0.013 : n === 'chest' ? 0.008 : 0) * breathes, m = R[i], d = V.sub(P[i], turn(m, V.mul(AT[i], big))), o = 16 * (B * f + i); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a] * big; all[o + 4 * a + 1] = m[3 + a] * big; all[o + 4 * a + 2] = m[6 + a] * big; all[o + 12 + a] = d[a]; } all[o + 15] = 1; }
        const tip = place(OF.head, [0, 0.0930, 0.404]); nose.set(tip, 3 * f); mouth.set(place(OF.head, [0, 0.0868, 0.4000]), 3 * f); ahead.set(turn(R[OF.head], V.unit([0, -0.42, 1])), 3 * f); heart.set(P[OF.back], 3 * f); if (tip[1] < judge.noseLow) { judge.noseLow = tip[1]; judge.noseAt = t; } if (Math.abs(t - 13) < dt / 2) { judge.eatsAt = V.sub(tip, HOLE).map((v) => +v.toFixed(3)); }
        if (going > 0.9) { let m = 0, z = 0; for (const [i, p] of touch.slice(0, BODY)) { const q = place(i, p), k = SIZE(AT[i][2]).h * SIZE(AT[i][2]).w * (NAMES[i].startsWith('tail') ? 0.036 : 0.055); m += k; z += k * q[2]; } const d = z / m - here.z - 0.0; judge.com[0] = Math.min(judge.com[0], +d.toFixed(3)); judge.com[1] = Math.max(judge.com[1], +d.toFixed(3)); }
    }
    return { count: F, bones: B, all, nose, heart, mouth, ahead, judge };
}

const SIZE = (z) => lineAt(z);
/** From turn a to turn b, k of the way (each of its axes drawn over, and made square again). */
function blend(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; const z = V.unit([a[2] + (b[2] - a[2]) * k, a[5] + (b[5] - a[5]) * k, a[8] + (b[8] - a[8]) * k]), y = [a[1] + (b[1] - a[1]) * k, a[4] + (b[4] - a[4]) * k, a[7] + (b[7] - a[7]) * k]; return facing(z, y); }
