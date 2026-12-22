// Scoria's morning, worked out whole: bake() -> her bones, 60 a second. She sleeps under the night's ash on a ledge inside a crater's rim, her head and her tail drawn in to her left; wakes; gets up, her breast
// first; stretches, and yawns; shakes the ash off; walks to the edge; opens her wings to the sun, and calls; and goes off it.
// Said here: when and where each foot comes down, how high she carries herself, where her head is to be. How her weight goes over her feet comes from the footfalls (motion/weight.js), her legs from where they
// stand (motion/legs.js), her neck from where her head is (motion/neck.js); her tail goes after her hips. The edge is ahead of where she ends: at (0, 0), her face to +z.
import { ONE, V, clamp, euler, keys, mul, rx, ry, rz, smooth, swing, turn } from '../../bodies/vec.js';
import { between } from '../../motion/blend.js';
import { limb } from '../../motion/grip.js';
import { folding, footing } from '../../motion/legs.js';
import { necked } from '../../motion/neck.js';
import { balanced, follow, footfalls, heft, weigh } from '../../motion/weight.js';
import { AT, FINGERS, FORE, HIND, NAMES, NECK, OF, TAIL, TAIL_LONG, TOES, WING, parts, tailAt } from './body.js';
export const LONG = 44, RATE = 60, LEAP = 35.70, MID = [0, 1.350, -0.100] /* (the middle of her trunk as she is made) */;
export const FROM = ['creatures/scoria/motion.js', 'creatures/scoria/body.js', 'motion/weight.js', 'motion/blend.js', 'motion/legs.js', 'motion/neck.js', 'motion/grip.js', 'bodies/vec.js'];
const D = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, bell = (a, b, t, e = 0.35) => smooth(a, a + e * (b - a), t) * smooth(b, b - e * (b - a), t);

// ── Where her feet go ────────────────────────────────────────────────────────
/** The way from where she slept to the edge, s metres from it: a bend to her right. */
const FAR = -4.7, yawAt = (s) => 46 * D * smooth(-0.9, FAR, s), way = (s) => { let x = 0, z = 0; const n = 48, d = -s / n; for (let i = 0; i < n; i++) { const a = yawAt(s * (i + 0.5) / n); x -= Math.sin(a) * d; z -= Math.cos(a) * d; } return [x, z, yawAt(s)]; };
const put = ([x, z, yaw], [a, b, c = 0]) => [x + a * Math.cos(yaw) + b * Math.sin(yaw), z - a * Math.sin(yaw) + b * Math.cos(yaw), yaw + c * D];
export const HERE = way(FAR); const KEYS4 = ['FL', 'FR', 'HL', 'HR'], sideOf = (k) => (k[1] === 'L' ? 1 : -1), rest = (k) => [sideOf(k) * (k[0] === 'F' ? 0.250 : 0.360), k[0] === 'F' ? FORE[3][2] : HIND[3][2] - 0.04, 4 * sideOf(k)], M = [];
const go = (foot, lift, long, to, high = 0.16) => M.push({ foot, lift, land: lift + long, to, high });
const LYING = { FL: put(HERE, [0.54, 1.06, 14]), FR: put(HERE, [-0.36, 0.98, -6]), HL: put(HERE, [0.86, -0.50, 40]), HR: put(HERE, [-0.78, -0.72, -30]) };
// Up: a forefoot drawn in, and the other; then her hind feet under her. The stretch: both forefeet far ahead, and back.
go('FL', 13.70, 0.60, put(HERE, [0.33, 0.66, 6]), 0.13); go('FR', 14.55, 0.60, put(HERE, [-0.33, 0.62, -6]), 0.13); go('HL', 16.05, 0.55, put(HERE, [0.31, -0.86, 8]), 0.12); go('HR', 16.85, 0.55, put(HERE, [-0.31, -0.90, -8]), 0.12);
go('FL', 17.45, 0.72, put(HERE, [0.33, 1.12, 4]), 0.15); go('FR', 18.18, 0.70, put(HERE, [-0.33, 1.18, -4]), 0.15); go('FL', 20.35, 0.55, put(HERE, [0.32, 0.60, 4]), 0.15); go('FR', 20.95, 0.55, put(HERE, [-0.32, 0.56, -4]), 0.15);
// The walk: hind, fore of one side, hind, fore of the other, a quarter of a stride between.
const GO = 23.3, prog = keys([GO, 0], [GO + 1.1, 0.46], [GO + 2.2, 1.42], [GO + 3.3, 2.38], [GO + 4.4, 3.34], [GO + 5.5, 4.26], [GO + 6.7, -FAR]), PERIOD = 1.76, SWING = 0.66;
['HL', 'FL', 'HR', 'FR'].forEach((k, i) => { for (let n = 0, s = FAR; s < -0.001 && n < 9; n++) { const lift = GO + 0.10 + PERIOD * (n + [0, 0.20, 0.50, 0.70][i]) /* (a forefoot is gone from where the hind one behind it is about to come down) */, next = FAR + prog(lift + SWING + 0.5 * (PERIOD - SWING)) - (k === 'HR' && !n ? 0.12 : 0), to = next > -0.20 ? 0 : next; go(k, lift, SWING, put(way(to), rest(k)), k[0] === 'F' ? 0.19 : 0.15); s = to; } });
export const WALKED = Math.max(...M.map((m) => m.land));
/** (She glides then: the air bears her. For judge/borne.js.) */
export const UNBORNE = [[LEAP, LONG]];
export const FEET = footfalls(LYING, M, LONG), OFF = { FL: LEAP - 0.30, FR: LEAP - 0.27, HL: LEAP, HR: LEAP + 0.02 };
/** Where a foot comes down: [x, z, when, how hard]. */
export const FALLS = Object.entries(FEET).flatMap(([k, l]) => l.filter((s) => s.from > 0).map((s) => [s.at[0], s.at[1], s.from, k[0] === 'F' ? 1 : 0.8])).sort((a, b) => a[2] - b[2]);
/** How far each leg reaches, straight (a hind one's thigh and shank go as one: motion/legs.js). */
const REACH = { F: V.len(V.sub(FORE[1], FORE[0])) + V.len(V.sub(FORE[2], FORE[1])) + V.len(V.sub(FORE[3], FORE[2])), H: V.len(V.add(V.sub(HIND[1], HIND[0]), V.sub(HIND[3], HIND[2]))) + V.len(V.sub(HIND[2], HIND[1])) };
const FOOT = Object.fromEntries(KEYS4.map((k) => [k, footing(FEET[k], { high: (k[0] === 'F' ? FORE : HIND)[3][1], rolls: 0.13, back: 0.10, toe: 0.05, roll: 0.26, carried: true })]));

// ── How she carries herself ──────────────────────────────────────────────────
const S = (of, quick, loose = 0.8) => follow(of, { time: LONG, hz: 120, quick, loose }), breathes = (t) => { const f = t < 7.4 ? 0.17 * t : 0.17 * 7.4 + 0.26 * (t - 7.4); return Math.sin(2 * Math.PI * f); };
export const breath = breathes;
/** How high her middle is, under where it is as she stands. */
const DOWN = -0.830, rise = keys([0, DOWN], [13.3, DOWN], [14.3, -0.72], [15.5, -0.47], [16.3, -0.33], [17.3, -0.10], [17.8, -0.12], [18.9, -0.33], [19.9, -0.33], [20.9, -0.10], [21.5, -0.09], [22.2, -0.13], [23.2, -0.10], [25, -0.09], [WALKED, -0.09], [WALKED + 1.5, 0.0], [33.4, 0.0], [34.3, -0.22], [35.15, -0.52], [LEAP - 0.22, -0.40], [LEAP, 0.10], [LONG, 0.10]);
/** Her breast up (degrees); her back bent up between; bent to her left. */
const pitch = S(keys([0, 1], [13.3, 1], [14.6, 11], [15.6, 19], [16.4, 13], [17.4, 1], [18.0, -2], [18.9, -15], [19.9, -14], [20.9, 0], [22, 2], [30, 2], [31.2, 7], [33.2, 9], [34.3, -4], [35.2, -9], [35.55, 26], [36.2, 12], [36.9, -16], [37.8, -2], [38.4, 8], [40, 3], [LONG, 4]), 1.7), arch = S(keys([0, 6], [13.3, 6], [15.2, -2], [16.6, 8], [17.5, 2], [18.9, -13], [19.8, -12], [21, 4], [23, 2], [30, 2], [31.2, -6], [33.2, -7], [35.2, 14], [35.7, -10], [36.4, -4], [37.3, 5], [38, -2], [LONG, 0]), 1.6), side = S(keys([0, 32], [9.4, 32], [12, 20], [14.4, 8], [17, 0], [LONG, 0]), 1.0);
const heading = S((t) => { const f = ['F', 'H'].map((e) => ['L', 'R'].map((k) => FOOT[e + k](t).p).reduce((a, p) => V.add(a, V.mul(p, 0.5)), [0, 0, 0])); return Math.atan2(f[0][0] - f[1][0], f[0][2] - f[1][2]); }, 1.8, 0.9);
/** The shake: from her head back, dying at her tail's end. at: how far back (0 her head .. 1 her tail's end). */
const SHAKE = 21.75, shakes = (t, at) => { const u = t - SHAKE - 0.30 * at; return u < 0 || u > 1.35 ? 0 : smooth(0, 0.18, u) * smooth(1.35, 0.55, u) * Math.sin(2 * Math.PI * 4.3 * u); };
/** Her head from the root of her neck, in the way she faces: to her left, up, ahead (m); nod (down +), turn (left +), tilt; her jaw. */
const aside = keys([0, 1.06], [9.3, 1.06], [10.3, 0.86], [11.4, 0.34], [12.6, -0.05], [14.2, 0.06], [16, 0], [22.6, 0], [25, 0.05], [28, -0.03], [30.4, 0], [LONG, 0]);
const above = keys([0, -0.400], [9.2, -0.400], [10.2, -0.16], [11.6, 0.62], [12.8, 0.86], [14.6, 0.80], [15.6, 0.90], [17.3, 0.84], [18.9, 0.98], [19.7, 1.02], [20.6, 0.90], [21.6, 0.70], [23.0, 0.80], [24.2, 0.62], [28.6, 0.66], [30.4, 1.00], [31.7, 1.14], [32.3, 0.98], [33.5, 0.96], [34.4, 0.50], [35.2, 0.26], [35.7, 0.56], [36.6, 0.10], [38, 0.20], [LONG, 0.17]);
const ahead = keys([0, 0.40], [9.2, 0.40], [10.3, 0.66], [11.6, 0.90], [12.8, 0.74], [14.6, 0.86], [15.6, 0.62], [17.3, 0.74], [18.9, 0.66], [19.7, 0.58], [20.6, 0.72], [21.6, 0.96], [23.0, 0.80], [24.2, 1.04], [28.6, 1.00], [30.4, 0.70], [31.7, 0.34], [32.3, 0.78], [33.5, 0.82], [34.4, 1.16], [35.2, 1.26], [35.7, 1.14], [36.6, 1.30], [LONG, 1.30]);
const reach = S((t) => [aside(t), above(t), ahead(t)], 1.35, 0.85), nod = S(keys([0, 2], [9.0, 2], [9.8, 8], [11.4, -4], [12.8, 2], [14.4, 14], [15.6, 4], [17.4, 6], [18.7, -24], [19.7, -30], [20.6, 4], [21.6, 12], [23, 6], [24.4, 10], [28.4, 14], [29.2, 26], [30.0, 8], [31.6, 16], [32.2, -20], [33.3, -17], [34.3, 10], [35.2, 14], [35.8, -10], [36.8, 16], [37.8, 4], [LONG, 2]), 1.7), look = S(keys([0, 96], [9.3, 96], [10.4, 70], [11.5, 24], [12.3, -26], [13.3, -24], [14.2, 12], [15.6, 6], [16.2, 26], [17.0, 22], [17.7, 0], [22.8, 0], [23.4, -14], [25.2, -10], [27.2, 12], [28.6, 6], [29.1, -14], [29.9, -12], [30.5, 0], [LONG, 0]), 1.5), tilt = S(keys([0, 5], [9.2, 5], [10.4, -7], [12, 0], [12.6, 6], [13.6, 0], [16.5, -6], [17.4, 0], [29.2, 0], [29.5, 7], [30.2, 0], [LONG, 0]), 1.5);
export const jaw = S(keys([0, 0.5], [8.25, 0.5], [8.4, 3], [8.75, 0.5], [18.0, 0.5], [18.7, 22], [19.6, 31], [20.0, 29], [20.35, 1], [31.6, 1], [32.05, 30], [33.0, 33], [33.7, 26], [34.1, 3], [36.5, 3], [LONG, 4]), 3.2, 0.7);
/** Her lids (1 shut); her heat, how far up it has come; the ash on her. */
const BLINKS = [10.9, 13.2, 14.5, 17.1, 23.0, 25.9, 28.7, 30.3, 34.0, 38.3, 41.5];
export const blink = (t) => { let b = 1 - smooth(7.35, 7.95, t) + 0.55 * bell(7.9, 9.4, t, 0.3); for (const a of BLINKS) b = Math.max(b, bell(a, a + 0.26, t, 0.4)); return clamp(Math.max(b, 0.95 * bell(18.7, 20.3, t, 0.25), Math.abs(shakes(t, 0)) > 0 ? 1 : 0, 0.55 * bell(31.9, 34.0, t, 0.2))); };
export const glow = keys([0, 0.10], [8.2, 0.10], [8.5, 0.32], [9.4, 0.08], [18.5, 0.06], [19.6, 0.34], [20.4, 0.05], [30.0, 0.05], [31.4, 0.55], [32.1, 1.0], [33.4, 1.0], [34.6, 0.34], [36.5, 0.40], [38, 0.22], [LONG, 0.18]), wave = keys([0, 0.30], [8.0, 0.35], [8.5, 1.05], [9.4, 0.4], [18.5, 0.3], [19.6, 0.95], [20.4, 0.4], [29.9, 0.10], [32.0, 1.12], [33.6, 1.12], [35, 0.5], [LONG, 0.4]);
export const ash = keys([0, 1], [9.6, 1], [12, 0.93], [15, 0.84], [17.5, 0.76], [20.8, 0.70], [21.8, 0.66], [22.3, 0.34], [23.1, 0.16], [30, 0.13], [31.5, 0.07], [36, 0.04], [LONG, 0.02]);

// ── Her wings ────────────────────────────────────────────────────────────────
/** How far open (0..1), and how far up (degrees), left and right; how far forward. Beats: up slowly half shut, down hard and wide. */
export const BEATS = [[35.32, 35.98], [36.62, 37.22], [37.92, 38.54], [39.28, 39.92]] /* (from its top to its bottom) */, stroke = (() => { const K = [[0, 0], [29.5, 0], [30.7, 30], [31.6, 22], [33.6, 20], [34.6, 6], [35.0, 46]]; BEATS.forEach(([a, b], i) => { K.push([a, 66 - 6 * i], [b, -34 + 5 * i]); }); K.push([40.7, 14], [41.6, 7], [LONG, 9]); return keys(...K); })();
const opens = [0, 1].map((i) => S(keys([0, 0], [17.6, 0], [18.7, 0.13], [19.8, 0.15], [20.7, 0.03], [21.6, 0.05], [21.95, 0.24], [22.7, 0.16], [23.5, 0], [29.45 + 0.12 * i, 0], [30.3 + 0.10 * i, 0.55], [31.05 + 0.06 * i, 1], [34.3, 1], [34.8, 0.80], [35.3, 1], [35.98, 1], [36.3, 0.72], [36.62, 1], [37.22, 1], [37.56, 0.72], [37.92, 1], [38.54, 1], [38.92, 0.76], [39.28, 1], [LONG, 1]), 1.5 + 0.8 * 0, 0.78)), up = S(stroke, 3.4, 0.75), sweeps = S(keys([0, 0], [30, 0], [31.2, 8], [34, 4], [35.3, -12], [35.98, 16], [36.6, -10], [37.22, 14], [37.9, -8], [38.5, 11], [39.3, -6], [39.9, 8], [41, -3], [LONG, -5]), 2.4);
/** How far she turns them up on edge, their skin hanging to the ground, her back to whoever looks: to have the sun on all of them (degrees). In the air, how each beat twists them. */
const upright = S(keys([0, 0], [29.7, 0], [31.1, 60], [33.7, 57], [34.7, 0], [LONG, 0]), 1.5, 0.85), twists = (t) => clamp(-0.05 * (up(t + 0.03) - up(t - 0.03)) / 0.06, -9, 14) * smooth(35.0, 35.4, t);
/** How full of air they are (1: as full as they will go). */
export const load = (t, i) => { const v = (up(t + 0.03) - up(t - 0.03)) / 0.06, o = opens[i](t); return clamp(-0.0030 * v + 0.45 * smooth(LEAP + 0.3, LEAP + 1.4, t) + 0.16 * smooth(30.6, 31.4, t) * (1 + 0.5 * Math.sin(2.3 * t + i) * Math.sin(3.7 * t)), -0.55, 1.15) * smooth(0.15, 0.9, o) - 0.10 * (1 - o); };
const off = (a, b) => V.sub(b, a), frame = (d, n) => { const x = V.unit(d), z = V.unit(V.cross(x, n)), y = V.cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }, flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]], laid = (d, n, d0) => mul(frame(d, n), flip(frame(d0, [0, 1, 0])));
// (Shut: her upper arm back along her side, her forearm forward again over it, her fingers back past her hips one over the other, their skin between them; the upper side of all of it turned out. Half: how it goes from the one to the other, the arm leading.)
const N0 = [0.94, 0.33, 0.05], fold = (d, d0) => between([ONE, laid(V.unit(d), N0, d0)], 0), HELD = { upper: fold([0.30, 0.06, -0.95], off(WING.shoulder, WING.elbow)), arm: fold([0.10, -0.03, 0.99], off(WING.elbow, WING.wrist)), hand: fold([0.22, -0.30, -0.93], [0.1, 0, 1]) };
FINGERS.forEach((f, i) => { for (let j = 0; j < 3; j++) HELD[`f${i}${j}`] = fold([0.115 - 0.035 * i, -0.030 - 0.060 * i - 0.020 * j, -1], off(f[j], f[j + 1])); });
// Put away (all the while she is on the ground), they are not held out from her breast but laid on her: said as places on her as she stands, and carried by whichever part of her trunk is under them. Her elbow up beside her spine, her wrist at her shoulder, her fingers
// close under one another along her ribs, over her haunch and on beside the root of her tail. (HELD is how they come half shut between two beats.)
const REST = { upper: off(WING.shoulder, WING.elbow), arm: off(WING.elbow, WING.wrist), hand: [0.1, 0, 1] }; FINGERS.forEach((f, i) => { for (let j = 0; j < 3; j++) REST[`f${i}${j}`] = off(f[j], f[j + 1]); });
const ELBOW = [0.315, 1.680, -0.38], WRIST = [0.365, 1.610, 0.70], along = keys([-1.90, 0], [-1.30, 1], [-0.90, 2], [-0.60, 3], [-0.20, 4], [0.30, 5], [0.70, 6]), rows = (K) => keys(...K.map((v, i) => [i, v])), LAIN = [0, 1, 2, 3].map((i) => ({ x: rows([0.09 + 0.02 * i, 0.20 + 0.035 * i, 0.275 + 0.042 * i, 0.335 + 0.026 * i, 0.375 + 0.008 * i, 0.395, 0.365]), y: rows([1.46 - 0.035 * i, 1.55 - 0.050 * i, 1.61 - 0.066 * i, 1.58 - 0.062 * i, 1.54 - 0.055 * i, 1.54 - 0.042 * i, 1.61]) }));
/** Which way each piece of a wing that is put away points. (Its fingers shiver a little as she goes, their ends latest.) */
const shutWing = (t, s, on) => { const lies = smooth(17.4, 15.6, t), at = ([x, y, z]) => on([x + 0.040 * lies, y + 0.095 * lies * smooth(0.6, -0.2, z), z]) /* (over her knees and her elbows, that stand up beside her as she lies) */, out = {}, from = on(WING.shoulder), el = at(ELBOW), wr = at(WRIST), go = walks(t); out.upper = V.unit(V.sub(el, from)); out.arm = V.unit(V.sub(wr, el)); out.hand = V.unit(V.sub(at([0.41, 1.44, 0.55]), wr)); FINGERS.forEach((f, i) => { let z = WRIST[2], p = wr; for (let j = 0; j < 3; j++) { z -= V.len(REST[`f${i}${j}`]); const k = along(z), late = t - 0.10 * j - 0.03 * i, q = at([LAIN[i].x(k) + 0.004 * go * j * Math.sin(4 * Math.PI * late / PERIOD + s), LAIN[i].y(k) + 0.007 * go * (j + 1) * Math.sin(4 * Math.PI * late / PERIOD), z]); out[`f${i}${j}`] = V.unit(V.sub(q, p)); p = q; } }); return out; };

// ── How she stands and goes ──────────────────────────────────────────────────
/** (Her breast comes down a little on each forefoot as it takes her weight, and is borne up again.) */
const LANDED = ['FL', 'FR'].flatMap((k) => FEET[k].filter((s) => s.from > GO).map((s) => s.from)), gives = (t) => { let y = 0; for (const a of LANDED) y -= 0.016 * smooth(a - 0.06, a + 0.20, t) * smooth(a + 0.62, a + 0.24, t); return y; };
/** (1 while she walks: she is borne along then and hardly leans to go; it is her shoulders and her hips that go up and down.) */
const walks = (t) => smooth(GO - 0.5, GO + 0.3, t) * smooth(WALKED + 0.9, WALKED + 0.1, t);
const STAND = MID[1], PATH = weigh(FEET, { time: LONG, high: (t) => STAND + rise(t) + gives(t), soft: 0.55 });
/** (weigh() has each foot that is down bear as much as any other, and so throws her on and holds her back again with each step. One of four legs has the other of a pair bear for the one that is lifted, and goes evenly: along her way,
 *  as she walks, she is where she is on the average of half a stride about then; from side to side she still goes over the feet she stands on.) */
const steady = (path) => ({ ...path, at: (t) => { const p = path.at(t), w = walks(t); if (!w) return p; const n = 22, mean = [0, 0, 0]; for (let i = 0; i < n; i++) { const q = path.at(clamp(t + ((i + 0.5) / n - 0.5) * PERIOD / 2, 0, LONG)); for (const e of [0, 2]) mean[e] += q[e] / n; } const a = heading(t), d = [Math.sin(a), 0, Math.cos(a)]; return V.add(p, V.mul(d, 0.88 * w * V.dot(V.sub(mean, [p[0], 0, p[2]]), d))); } });
/** Off the edge: how fast she goes, ahead, up, aside; and so where she is. */
const SPEED = { z: keys([LEAP - 0.45, 0], [LEAP, 5.2], [36.6, 7.4], [38, 10], [LONG, 13]), y: keys([LEAP - 0.45, 0], [LEAP, 2.3], [36.0, 0.2], [36.62, -4.6], [37.0, -3.4], [37.4, 0.4], [37.9, -0.6], [38.3, 1.4], [39, 0.8], [39.7, 1.9], [40.6, 0.9], [LONG, 0.2]), x: keys([LEAP, 0], [38.5, 0.1], [40, -1.4], [42, -5.0], [LONG, -7.5]) };
const FLOWN = (() => { const n = Math.ceil((LONG - LEAP + 0.45) * 240) + 2, A = [[0, 0, 0]]; for (let i = 1; i < n; i++) { const t = LEAP - 0.45 + i / 240; A.push(V.add(A[i - 1], V.mul([t < LEAP ? 0 : SPEED.x(t), SPEED.y(t), SPEED.z(t)], 1 / 240))); } return (t) => { const f = clamp((t - LEAP + 0.45) * 240, 0, n - 1.001), i = Math.floor(f); return V.mix(A[i], A[i + 1], f - i); }; })();
const bank = S(keys([0, 0], [38.6, 0], [40.2, -11], [42, -20], [LONG, -17]), 1.2), turned = S(keys([0, 0], [38.8, 0], [41, -10], [LONG, -30]), 1.0);

const makeHind = [1, -1].map((s) => folding(HIND.map(([x, y, z]) => [x * s, y, z]))), makeNeck = necked(NECK), LINK = TAIL_LONG / TAIL;
/** All of her at t: each bone's turn from how she was made, and its place. */
export function pose(t, path = PATH) {
    const R = [], P = [], set = (n, r, p) => { R[OF[n]] = r; P[OF[n]] = p; }, air = Math.max(0, t - LEAP + 0.45), g = path.push(clamp(t, 0.15, LEAP - 0.5)), yaw = heading(Math.min(t, LEAP - 0.5)) + turned(t) * D, face = ry(yaw), b = breathes(t);
    let c = path.at(Math.min(t, LEAP - 0.45)); if (air > 0) c = V.add(c, FLOWN(t));
    const leans = mix(0.45, 0.10, walks(t)), lean = V.unit([clamp(leans * g[0], -0.3, 0.3), 1, clamp(leans * g[2], -0.3, 0.3)]), foot = {}; for (const k of KEYS4) { const at = (d) => FOOT[k](clamp(t + d, 0, OFF[k])), a = at(-0.055), b = at(0), c = at(0.055); foot[k] = { ...b }; for (const e of ['heel', 'fold', 'joint', 'reach', 'high']) foot[k][e] = (a[e] + b[e] + c[e]) / 3; } // (its joints begin and end softer than the foot itself)
    const walk = smooth(GO, GO + 1, t) * smooth(WALKED + 0.3, WALKED - 0.6, t), drop = 0.075 * (foot.HR.high - foot.HL.high), dropF = 0.035 * (foot.FR.high - foot.FL.high), sway = 0.07 * walk * Math.sin(2 * Math.PI * (t - GO - 0.1) / PERIOD - 0.3), sh = shakes(t, 0.45);
    const trunk = mul(swing([0, 1, 0], lean), mul(face, euler(-pitch(t) * D, 0, bank(t) * D + 0.12 * sh))), bend = side(t) * D, ar = arch(t) * D, chest = mul(trunk, euler(ar - 0.010 * b, 0.55 * bend + sway, dropF + 0.05 * shakes(t, 0.3))), hips = mul(trunk, euler(-ar, -0.55 * bend - sway, drop - 0.06 * shakes(t, 0.6))), /* (her wings are carried steadier than her shoulders go) */ bearing = mul(trunk, euler(ar - 0.010 * b, 0.55 * bend + 0.4 * sway, 0.2 * dropF + 0.05 * shakes(t, 0.3)));
    const loin = V.add(c, turn(trunk, V.sub(AT[OF.loin], MID))); set('loin', trunk, loin); set('chest', chest, V.add(loin, turn(trunk, V.sub(AT[OF.chest], AT[OF.loin])))); set('pelvis', hips, V.add(loin, turn(hips, V.sub(AT[OF.pelvis], AT[OF.loin]))));
    const on = (n, m, p) => V.add(P[OF[n]], turn(m, V.sub(p, AT[OF[n]]))), flat = { L: smooth(14.45, 13.75, t), R: smooth(15.30, 14.60, t) };
    for (const [e, [k, s]] of [['L', 1], ['R', -1]].entries()) {
        const m = ([x, y, z]) => [x * s, y, z];
        for (const f of ['F', 'H']) {
            const q = foot[f + k], leg = f === 'F' ? FORE : HIND; let root = on(f === 'F' ? 'chest' : 'pelvis', f === 'F' ? chest : hips, m(leg[0]));
            // (Her shoulder blade slides on her ribs: up as its foot bears her, down and on ahead as it is swung, back as she goes on over it.)
            if (f === 'F') { const goes = smooth(GO - 0.6, GO + 0.4, t) * smooth(33.4, 32.4, t), along = clamp(turn(flip(face), V.sub(q.p, root))[2] / 0.5, -1, 1); root = V.add(root, turn(chest, [0, goes * (0.030 - 0.062 * q.high), goes * 0.060 * along])); }
            const gone = f === 'F' ? smooth(OFF[f + k], OFF[f + k] + 0.45, t) : smooth(OFF[f + k] - 0.05, OFF[f + k] + 1.15, t);
            // (Off the ground: forefeet drawn up under her breast; hind ones left behind as she goes, and trailed.)
            // (What it leaves is no further off than the leg is long: or it would be towed after her, and then snap in. It comes to that length by and by.)
            if (t > LEAP - 0.6) { const r = 0.92 * REACH[f], d = V.sub(q.p, root), l = V.len(d); if (l > r) q.p = V.add(root, V.mul(d, (r + 0.08 * REACH[f] * (1 - Math.exp((r - l) / (0.08 * REACH[f])))) / l)); }
            let p = q.p, heel = q.heel, shut = q.fold, joint = q.joint; if (gone) { const tuck = V.add(root, turn(f === 'F' ? chest : hips, f === 'F' ? [0.11 * s, -0.56, 0.02] : [0.02 * s, -0.36, -1.22])); const left = V.sub(V.add(q.p, V.mul([0, 0.5, 1], 0.9 * smooth(0, 0.6, t - OFF[f + k]) * (1 - gone))), root); p = V.mix(V.add(root, left), tuck, gone); heel = mix(heel, 1.0, gone); shut = mix(shut, 0.85, gone); joint = mix(joint, 0.85, gone); }
            const w = q.yaw + (gone ? turned(t) * D : 0), sole = mul(gone ? mul(ry(w), rx(-0.5 * pitch(t) * D * gone)) : ry(w), rx(0.46 * mix(heel, Math.min(1, heel), gone) + mix((f === 'F' ? 0.50 : 0.18) * joint, (f === 'F' ? 1.05 : 0.80) * shut, gone) + (f === 'H' ? 0.75 : 0.5) * gone)); let last;
            if (f === 'F') { const mc = mul(gone > 0 ? mul(ry(w), rx(0)) : ry(w), rx(-1.28 * flat[k] + 0.34 * heel * (1 - flat[k]) + 0.85 * joint)), wrist = V.sub(p, turn(mc, m(V.sub(FORE[3], FORE[2])))), L = limb([m(FORE[0]), m(FORE[1]), m(FORE[2])], { from: root, to: wrist, held: chest, pole: turn(face, [(0.22 + 0.7 * flat[k]) * s, 0.10 + 0.25 * flat[k], -1]), slack: 0.05, soft: 0.93 }); set(`F${k}0`, L.upper, root); set(`F${k}1`, L.lower, L.knee); set(`F${k}2`, mc, L.ankle); last = V.add(L.ankle, turn(mc, m(V.sub(FORE[3], FORE[2])))); }
            else { const low = clamp((0.95 - (root[1] - p[1])) / 0.7), L = makeHind[e]({ from: root, to: p, held: hips, pole: V.mix(...[face, hips].map((m3) => turn(m3, [(0.24 + 0.55 * low) * s, 0.10 + 0.35 * low, 1])), smooth(0, 1, gone)), soft: 0.95 }); set(`H${k}0`, L.thigh, root); set(`H${k}1`, L.shin, L.knee); set(`H${k}2`, L.shank, L.hock); last = L.foot; }
            set(`${f}${k}3`, sole, last); TOES[f].forEach((g2, i) => { const a = g2.turn * D * s, axis = [Math.cos(a), 0, -Math.sin(a)], droop = i === 3 ? 0.45 * joint * (1 - gone) + (0.55 - 0.2 * shut) * gone : 0.42 * shut - 0.30 * clamp(heel) * (1 - shut) - 0.22 * q.reach * Math.min(1, 3 * q.high), cc = Math.cos(droop), ss = Math.sin(droop), [x, , z] = axis; set(`toe${f}${k}${i}`, mul(sole, mul(ry((0.20 * q.reach - 0.35 * shut) * a * (i === 3 ? 0 : 1)), [cc + x * x * (1 - cc), -z * ss, x * z * (1 - cc), z * ss, cc, -x * ss, x * z * (1 - cc), x * ss, cc + z * z * (1 - cc)])), last); });
        }
        // Her wing: each piece a little after the one within it, its end last.
        const put = shutWing(t, s, (p) => { const q = m(p), a = smooth(-0.05, -0.40, p[2]), b = smooth(-0.42, -0.80, p[2]); return V.mix(V.mix(on('chest', bearing, q), on('loin', trunk, q), a), on('pelvis', hips, q), b); }), closed = smooth(31.6, 31.2, t);
        const o = (late) => clamp(opens[e](Math.max(0, t - late)), 0, 1.04), piece = (n, late, give) => { const u = Math.max(0, t - late), w = o(late), a = up(u) * D * give * smooth(0.05, 0.8, w), sw = (sweeps(u) * w + 3 * (1 - w) * (1 - closed)) * D, d = closed ? turn(flip(bearing), put[n]) : null, shut = !closed ? HELD[n] : fold([d[0] * s, d[1], d[2]], REST[n]), r = mul(rz(a), mul(rx(-(upright(u) - twists(u)) * w ** 3 * D), mul(ry(-sw), shut([w, 1 - w])))); return mul(bearing, s > 0 ? r : [r[0], -r[1], -r[2], -r[3], r[4], r[5], -r[6], r[7], r[8]]); };
        const sh2 = on('chest', chest, m(WING.shoulder)), ua = piece('upper', 0, 1), el = V.add(sh2, turn(ua, m(off(WING.shoulder, WING.elbow)))), fa = piece('arm', 0.045, 1.0), wr = V.add(el, turn(fa, m(off(WING.elbow, WING.wrist)))); set(`upper${k}`, ua, sh2); set(`arm${k}`, fa, el); set(`hand${k}`, piece('hand', 0.07, 1), wr);
        FINGERS.forEach((f, i) => { let at = wr; for (let j = 0; j < 3; j++) { const r = piece(`f${i}${j}`, 0.07 + 0.035 * j + 0.012 * i, 1); set(`f${k}${i}${j}`, r, at); at = V.add(at, turn(r, m(off(f[j], f[j + 1])))); } });
    }
    // Her neck and her head.
    const root = on('chest', chest, NECK[0]), [a1, a2, a3] = reach(t), nodsIn = 0.030 * walk * Math.sin(4 * Math.PI * (t - GO) / PERIOD), hs = shakes(t, 0), to = V.add(root, turn(face, [a1 + 0.05 * hs, a2 + 0.008 * b + nodsIn, a3 + 0.5 * nodsIn])), lk = look(t) * D, neck = makeNeck(root, to, face, { look: lk }); neck.turns.forEach((r, i) => set(`neck${i}`, mul(r, rz(0.22 * shakes(t, 0.05 + 0.03 * (7 - i)) * (i / 8))), neck.at[i]));
    const head = mul(ry(yaw + lk), mul(rx(nod(t) * D), rz(tilt(t) * D + 0.42 * hs + 0.5 * bank(t) * D))), top = neck.at.at(-1); set('head', head, top); const onHead = (n) => V.add(top, turn(head, V.sub(AT[OF[n]], AT[OF.head]))); set('jaw', mul(head, rx(jaw(t) * D)), onHead('jaw')); for (const n of ['lidL', 'lidR', 'underL', 'underR']) set(n, head, onHead(n));
    // Her tail: each link goes after the one before it, and lies on the ground where it comes to it.
    { let at = on('pelvis', hips, tailAt(0)); const curl = smooth(16.5, 11.5, t), lies = smooth(16.4, 14.6, t); for (let i = 0; i < TAIL; i++) { const u = i / TAIL, late = Math.max(0, t - 0.075 * i), Y = (late < LEAP - 0.5 ? heading(late) : heading(LEAP - 0.5)) + turned(late) * D - 0.55 * side(late) * D - curl * (0.10 * i + 0.055 * i * i / 6) * 1.12 + u * (0.20 * walk * Math.sin(2 * Math.PI * (late - GO) / PERIOD + 0.6) + 0.10 * Math.sin(0.9 * late - 1.8 * u) * (1 - lies)) + 0.09 * (1 - 0.5 * u) * shakes(t, 0.55 + 0.45 * u);
        // (Its root goes with her hips; toward its end it goes its own way.)
        let p = mix(-(pitch(late) + arch(late)) * D * (1 - u) ** 1.3 * 0.95, -0.70 * (1 - u), lies) - 0.09 + 0.05 * u + 0.16 * smooth(0.3, 1, u) * (1 - lies) * (1 + 0.5 * Math.sin(1.1 * late - 2 * u)); const floor = 0.020 + 0.125 * (1 - (i + 1) / TAIL) ** 1.25; /* (it comes to the ground softly) */ if (t < LEAP + 0.3) { const a = Math.sin(p), b = (floor - at[1]) / LINK, k = 0.22, h = clamp(0.5 + 0.5 * (b - a) / k); p = Math.asin(clamp(mix(a, b, h) + k * h * (1 - h), -0.95, 0.95)); }
        const d = [-Math.sin(Y) * Math.cos(p), Math.sin(p), -Math.cos(Y) * Math.cos(p)], q = ry(Y), d0 = V.unit(V.sub(tailAt((i + 1) / TAIL), tailAt(u))), r = mul(swing(turn(q, d0), d), q); set(`tail${i}`, r, at); at = V.add(at, turn(r, V.sub(tailAt((i + 1) / TAIL), tailAt(u)))); } }
    return { R, P };
}
/** What a pose comes to for the card: each bone by how it has gone from where it was made, sixteen numbers. */
export function gone({ R, P }, all = new Float32Array(16 * NAMES.length), o = 0) { for (let i = 0; i < NAMES.length; i++, o += 16) { const m = R[i], d = V.sub(P[i], turn(m, AT[i])); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; } return all; }

export function bake() {
    const N = LONG * RATE + 1, B = AT.length, all = new Float32Array(16 * B * N), head = new Float32Array(3 * N), chest = new Float32Array(3 * N), hips = new Float32Array(3 * N), middle = heft(parts().filter((p) => !/^(f[LR]|hand|arm)/.test(NAMES[p.bone])), AT), path = balanced(PATH, (t, w) => middle(pose(t, w)), { time: LEAP - 0.5, hz: 30 }), held = steady({ ...path, at: (t) => path.at(Math.min(t, LEAP - 0.5)) });
    // (Balanced till she goes; from there where that has brought her.)
    // (Nor as she lies: on her belly there is nothing to balance.)
    const way2 = { ...held, at: (t) => { const p = V.mix(held.at(t), PATH.at(t), smooth(15.4, 13.4, t)); return t > LEAP - 0.5 ? [p[0], PATH.at(t)[1] + (p[1] - PATH.at(LEAP - 0.5)[1]), p[2]] : p; } };
    for (let k = 0; k < N; k++) { const p = pose(k / RATE, way2); gone(p, all, 16 * B * k); head.set(p.P[OF.head], 3 * k); chest.set(p.P[OF.chest], 3 * k); hips.set(p.P[OF.pelvis], 3 * k); }
    return { all, count: N, bones: B, head, chest, hips };
}
