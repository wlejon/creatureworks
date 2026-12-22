// What the octopus does, worked out whole: bake() -> its bones, 60 a second.
//   A stone among stones breathes, and opens an eye. The stone goes out of its skin; it rises, walks over the sand on its arms, and feels into a hole. A shadow goes over: it blanches, and is gone behind its ink,
//   back to where it was; it draws in its arms, and there is a stone there.
// Only its trunk is said, by keys (where it is, how high, how it leans) and where the arm goes that feels; the other arms walk by motion/arms.js, and all eight are matter (motion/boneless.js).
import { ONE, V, about, clamp, euler, facing, keys, mul, rx, ry, smooth, turn } from '../../bodies/vec.js';
import { arms, reaching } from '../../motion/arms.js';
import { faced, limbs } from '../../motion/boneless.js';
import { ALONG, ARMS, AT, EYE, LINK, LINKS, LONG as ARM, ROOT, TRUNK, UP, aside, carried, link, outward, sucker, thick, upTrunk, way } from './body.js';
import { GROUND, HOLE, HOME, STAND, WAY } from './ground.js';
export { GROUND };
export const LONG = 33.5, RATE = 60, FROM = ['creatures/octopus/motion.js', 'creatures/octopus/body.js', 'creatures/octopus/ground.js', 'motion/arms.js', 'motion/boneless.js', 'bodies/vec.js'];

// ── When what happens ────────────────────────────────────────────────────────
/** Its eye opens; its colour comes; it rises; it goes; it is there; the shadow; it is white; it is gone; it touches down; it is a stone again. */
export const WHEN = { eye: 3.3, colour: 4.9, rise: 6.3, goes: 8.0, there: 15.6, shadow: 22.45, white: 22.80, gone: 23.30, down: 25.55, stone: 27.6 };
/** When it swims: nothing bears it then but the water. */
export const UNBORNE =[[WHEN.gone, WHEN.down]];
/** What of the act its film leaves out, picture and sound: the walk is long, and its arm is not yet in the picture of the hole. It ends a breath after its eye is shut. */
export const CUTS = [[10.2, 11.35], [16.3, 16.75], [33.2, 99]];
const G = WHEN.gone;
/** Each push of its mantle as it flees: when, how hard. */
export const PUSHES = [[G, 1], [G + 0.72, 0.72], [G + 1.38, 0.42]];
// ── Its trunk ────────────────────────────────────────────────────────────────
/** Its walk goes by pushes, no two alike: when each begins, how much it gives. Between them it all but stands, while arms are laid out ahead. */
const SURGES = [[8.05, 0.10], [9.25, 0.17], [10.55, 0.19], [11.70, 0.17], [12.95, 0.21], [14.15, 0.17], [15.10, 0.09]], surge = (t) => { let v = 0; for (const [at, much] of SURGES) { const u = t - at; if (u > 0 && u < 1.15) v += much * smooth(0, 0.40, u) * (1 - smooth(0.42, 1.15, u)); } return v; };
/** Which arms go now: those ahead as it is pushed on (1), those behind when that is done (-1). */
const favour = (t) => { let f = 0; for (const [at] of SURGES) { const u = t - at; f += smooth(-0.45, 0, u) * (1 - smooth(0.3, 0.5, u)) - smooth(0.3, 0.5, u) * (1 - smooth(0.75, 1.0, u)); } return clamp(f, -1, 1); };
const along = (() => { const s = [0], n = Math.round((WHEN.there + 1 - 7.6) * 120); for (let i = 1; i <= n; i++) { const t = 7.6 + i / 120; s.push(s[i - 1] + surge(t) + 0.012 * smooth(7.8, 8.6, t) * (1 - smooth(15.2, WHEN.there + 0.4, t))); } return (t) => { const u = clamp((t - 7.6) * 120, 0, n - 0.001), i = Math.floor(u); return (s[i] + (s[i + 1] - s[i]) * (u - i)) / s[n]; }; })(), walks = (t) => smooth(8.0, 9.0, t) * (1 - smooth(WHEN.there - 0.2, WHEN.there + 0.8, t));
const fled = keys([G, 0], [G + 0.18, 0.10], [G + 0.45, 0.33], [G + 0.72, 0.47], [G + 1.0, 0.66], [G + 1.38, 0.80], [G + 1.8, 0.93], [G + 2.6, 1]);
const aim = keys([-9, 1.30], [6.3, 1.30], [8.2, 1.42], [11.5, 1.62], [15, 1.50], [19, 1.62], [G, 1.60], [G + 1.0, 1.45], [G + 2.6, 1.20], [LONG, 1.12]);
const lean = keys([-9, 0], [WHEN.there, 0], [18.0, 0.10], [19.6, 0.55], [21.6, 1], [22.6, 1], [22.95, 0.55], [G, 0]);
/** How high its crown is over the ground under it. */
const high = keys([-9, 0.020], [3, 0.020], [WHEN.rise, 0.021], [7.5, 0.056], [8.6, 0.058], [10, 0.055], [14.8, 0.055], [16.0, 0.061], [18, 0.066], [20.5, 0.082], [22.6, 0.080], [22.95, 0.050], [G - 0.05, 0.042], [G + 0.3, 0.12], [G + 0.9, 0.30], [G + 1.4, 0.285], [G + 2.0, 0.13], [G + 2.6, 0.058], [27.0, 0.038], [29.0, 0.020], [LONG, 0.020]);
/** How far it lies back into its flight: its arms trail then where it stood on them. */
const flat = keys([G - 0.12, 0], [G + 0.22, 1], [G + 1.35, 0.95], [G + 1.95, 0.30], [G + 2.5, 0]);
/** How far its mantle hangs back from its head: over a right angle as it goes, lower as it sits. */
const hang = keys([-9, 2.42], [WHEN.rise, 2.42], [7.4, 1.55], [8.8, 2.02], [15, 2.12], [18, 1.85], [22.4, 1.92], [22.9, 1.35], [G, 1.35], [G + 2.2, 1.6], [27.5, 2.1], [29.2, 2.42]), bow = keys([-9, 0], [5.4, 0], [6.6, -0.10], [7.6, 0.10], [9, 0.02], [WHEN.there, 0.04], [18, 0.16], [21.5, 0.26], [22.5, 0.24], [22.8, -0.12], [G, 0.0]), roll = keys([-9, 0.05], [WHEN.rise, 0.05], [7.4, -0.05], [10, 0.05], [12, -0.04], [14, 0.05], [17, -0.06], [21, 0.08], [G, 0], [26, 0.04], [29, 0.06]);
/** Its breath: drawn in 1 .. let go 0. Slow as a stone, quicker as it goes; held at the shadow, and blown out in its flight. */
const pace = [[-9, 0.27], [WHEN.eye, 0.27], [7, 0.42], [15, 0.48], [22.4, 0.40], [25.9, 0.85], [28, 0.62], [LONG, 0.36]], phase = (() => { const f = keys(...pace), s = [0]; for (let i = 1; i <= (LONG + 9) * 20 + 20; i++) s.push(s[i - 1] + f(-9 + i / 20) / 20); return (t) => { const u = clamp((t + 9) * 20, 0, s.length - 1.001), i = Math.floor(u); return s[i] + (s[i + 1] - s[i]) * (u - i); }; })();
export function breath(t) { const u = phase(t) % 1, calm = u < 0.42 ? smooth(0, 0.42, u) : 1 - smooth(0.42, 0.92, u); if (t < WHEN.shadow || t > G + 2.4) return calm; const held = smooth(WHEN.shadow, WHEN.shadow + 0.3, t); let v = calm + (1.5 - calm) * held; for (const [at, hard] of PUSHES) v = t < at ? v : v - (v + 0.9 * hard) * smooth(at, at + 0.13, t) + (0.75 + 0.9 * hard) * smooth(at + 0.28, at + 0.62, t) * (at + 0.7 > t || at === PUSHES.at(-1)[0] ? 1 : 1); return v + (calm - v) * smooth(G + 1.9, G + 2.4, t); }
/** Pumped out of its siphon: how hard. */
export const blows = (t) => clamp(-(breath(t + 0.02) - breath(t - 0.02)) / 0.04 / 2.4);

/** Under it the ground, evened: it does not ride over every knob. */
const level = (x, z) => { let s = 0, w = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const g = Math.exp(-(i * i + j * j) / 5); s += g * GROUND(x + 0.026 * i, z + 0.026 * j); w += g; } return s / w; };
const spot = (t) => { const s = along(t), f = fled(t), side = 0.075 * Math.sin(Math.PI * s) * (1 - f) - 0.10 * Math.sin(Math.PI * f), u = s * (1 - f); return [HOME[0] + (STAND[0] - HOME[0]) * u + 0.050 * lean(t), HOME[1] + (STAND[1] - HOME[1]) * u + side]; };
const deeper = new Map(), under = (t) => { const k = Math.round(t * 120); if (!deeper.has(k)) { let s = 0, w = 0; for (let e = -4; e <= 4; e++) { const g = Math.exp(-e * e / 7), [x, z] = spot(k / 120 + 0.09 * e); s += g * level(x, z); w += g; } deeper.set(k, s / w); } return deeper.get(k); };
/** Its crown at t: where, and how it is turned. */
function crown(t) {
    // (Carried on arms, it is never carried evenly: it is drawn this way and that, sinks and is lifted, and what it looks at stays where it is a little longer.)
    const [x, z] = spot(t), k = flat(t), w = smooth(WHEN.rise, 8.6, t) * (1 - 0.65 * smooth(15.2, 16.6, t)) * (1 - smooth(G - 0.5, G, t)), a = aim(t), s = (f, p) => Math.sin(2 * Math.PI * f * t + p), side = w * (0.0085 * s(0.61, 0.4) + 0.0045 * s(1.07, 2.1)), on = w * (0.0070 * s(0.83, 1.2) + 0.0035 * s(1.31, 0.2)), push = surge(t - 0.08) / 0.17, up = w * (0.0045 * s(0.83, 2.8) + 0.0040 * s(0.47, 0.9)) + walks(t) * (0.022 * push - 0.010);
    return { P: [x + on * Math.sin(a) + side * Math.cos(a), under(t) + high(t) + up, z + on * Math.cos(a) - side * Math.sin(a)], R: mul(ry(a + w * (0.11 * s(0.37, 0.6) + 0.05 * s(0.71, 1.9))), mul(rx(-1.42 * k + bow(t) * (1 - k) + walks(t) * (0.20 * push - 0.06) + w * (0.07 * s(0.83, 0.3) + 0.03 * s(0.53, 2.2))), about([0, 0, 1], roll(t) + w * 0.07 * s(0.61, 1.3)))) };
}
const SHARE = [0, 0.16, 0.32, 0.27, 0.12, 0.07, 0.04, 0.02];

/** Its trunk at t, its crown there; sway: how far its mantle is behind what carries it (rad: back, aside), and how far it is held up by what it lies on. */
function trunk(t, { P, R }, sway) {
    const out = [{ P, R, s: 1 }], back = -(hang(t) * (1 - 0.86 * flat(t)) - sway[2]), b = breath(t), look = 0.10 * Math.sin(0.7 * t) * smooth(WHEN.rise, 9, t); for (let i = 1; i < TRUNK.length; i++) { const u = out[i - 1], up = TRUNK[i][1] - TRUNK[i - 1][1], w = i > 2 ? 0.30 : i === 2 ? 0.1 : 0, long = i > 2 ? 1 - 0.03 * (b - 0.5) : 1, at = V.add(u.P, turn(u.R, [0, up * long, 0])), r = mul(u.R, mul(rx(back * SHARE[i] + sway[0] * w), mul(about([0, 0, 1], sway[1] * w), i < 3 ? ry(0.5 * look) : ONE))), full = [0, 0, 0.016, 0.065, 0.110, 0.110, 0.080, 0.04][i], sat = 1 - smooth(WHEN.rise - 0.4, 7.4, t) * (1 - smooth(27.2, 29.2, t)); /* (At rest it lies as a bag half full: broader, and not so high.) */ const s = 1 + full * (b - 0.35), lies = sat * [0, 0, 0.3, 0.8, 1, 1, 1, 0.8][i]; out.push({ P: at, R: r, s: s * (1 + 0.10 * lies), z: s * (1 - 0.24 * lies) }); } return out;
}
const matrix = (all, o, { P, R, s = 1, z = s }, at) => { const m = R.map((v, i) => v * [s, 1, z][i % 3]), d = V.sub(P, turn(m, at)); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; };
/** Where a place of its trunk's skin goes, and how it is turned there: as what is about it is carried. */
const goesWith = (T, y, p) => { let q = [0, 0, 0], ahead = [0, 0, 0], up = [0, 0, 0]; for (const [b, w] of carried(0, 0, upTrunk(y))) { const { P, R, s, z = s } = T[b], d = V.sub(p, AT[b]); q = V.add(q, V.mul(V.add(P, turn(R, [d[0] * s, d[1], d[2] * z])), w)); ahead = V.add(ahead, V.mul(turn(R, [0, 0, 1]), w)); up = V.add(up, V.mul(turn(R, [0, 1, 0]), w)); } return { P: q, R: facing(ahead, up) }; };
const across = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];

// ── What its arms are told ───────────────────────────────────────────────────
const key = (...K) => keys(...K), SAT = 6.6, GOES = 8.2, reach = key([-9, 0.050], [SAT - 0.4, 0.050], [SAT + 0.4, 0.118], [WHEN.there - 1, 0.122], [WHEN.there + 1, 0.110], [25.9, 0.105], [26.7, 0.052]), coil = key([-9, 13], [SAT - 0.4, 13], [SAT + 0.4, 3.0], [WHEN.there, 3.4], [25.6, 4], [26.7, 13]), ends = key([-9, 2.5], [SAT, 2.5], [GOES, 1.5], [25.8, 1.6], [26.8, 2.8]), arched = key([-9, 0.004], [SAT, 0.004], [GOES, 0.018], [26, 0.018], [27.5, 0.004]);
const how = (t) => { const still = t < SAT || t > 28.8, goes = t > GOES && t < WHEN.there + 0.6; return { reach: reach(t), spread: 1 - 0.24 * smooth(SAT, GOES, t) * (1 - smooth(16, 17, t)), coil: coil(t), tuck: t < SAT - 0.2 || t > 26.2 ? 1.14 : 0, anew: t > 26.2 ? 26.2 : t > SAT ? SAT : undefined, end: ends(t), arch: arched(t), most: goes ? 4 : t > 26 ? 3 : t < GOES ? 4 : 2, step: goes ? 0.050 : 0.046, feel: 1 + 1.2 * walks(t), takes: goes ? 1.25 : t > 25.5 ? 0.85 : 1.25, lift: goes ? 0.034 : t > 26 ? 0.062 : 0.030, tip: t < SAT || t > 26.2 ? 0.16 : 0.30 + 0.12 * walks(t), unroll: goes ? 0.62 : t > 25.7 ? 0.40 : 0, low: 0.9 * walks(t) + 0.7 * smooth(25.6, 26.2, t), creep: goes ? 0.55 : 0, favour: goes ? favour(t) : 0, rest: still ? false : t < WHEN.shadow || t > 26.2 }; };
const H = HOLE.at, shelf = (x, z, up = 0.006) => [x, GROUND(x, z) + up, z], lip = GROUND(H[0] - 1.7 * HOLE.r, H[1]);
/** The arm that feels: over the shelf, round the hole's lip, and down it; once a little way back out, for something moved. */
const deep = key([18.9, 0], [19.7, 0.030], [20.1, 0.022], [20.9, 0.075], [21.25, 0.060], [22.0, 0.105], [22.5, 0.108]), over = key([16.2, 0], [17.7, 1]), ring = key([17.4, 0], [18.9, 1]), about7 = (t) => { const a = -1.9 + 5.2 * ring(t), r = HOLE.r * (1.55 - 0.1 * Math.sin(9 * t)) * (1 - smooth(18.8, 19.5, t)); return [H[0] + r * Math.sin(a), H[1] + r * Math.cos(a)]; };
const feels = reaching({ quick: 0.8, roll: 0.013, rolled: (t) => 0.235 - 0.17 * over(t) - 0.055 * smooth(18.6, 19.6, t), firm: (t, u) => (t < 18 ? 9 : 13) + 5 * u, sway: (t, u) => { const g = smooth(0.7, 1, u) * smooth(17, 18, t) * (1 - 0.6 * smooth(19.3, 20, t)); return [0.006 * g * Math.sin(5.1 * t), 0.008 * g * Math.max(-0.5, Math.sin(6.7 * t)), 0.006 * g * Math.sin(4.3 * t + 1)]; },
    through: (t) => { const o = over(t), [x, z] = about7(t), k = smooth(18.8, 19.5, t), d = deep(t), top = V.mix([H[0] - 0.17, lip + 0.075, H[1] + 0.05], [x, lip + 0.012 + 0.012 * k, z], o); if (d < 0.004) return [top]; const y = lip + 0.012 + 0.012 * k; return [[H[0] - 0.012, y + 0.006, H[1]], [H[0] + 0.004, y - 0.030, H[1]], [H[0] + 0.004 * Math.sin(3 * t), y - 0.030 - d, H[1] + 0.004 * Math.cos(2.3 * t)]]; } });
/** Another goes over the rock's shoulder and takes hold there; and one lies up its face. */
const holdsOn = (P, at) => { const go = key([at, 0], [at + 1.5, 1]); return reaching({ quick: 0.7, roll: 0.015, rolled: (t) => 0.27 - 0.24 * go(t), firm: (t, u) => 9 + 4 * u, grip: (t, u) => (t > at + 1.35 && u > 0.55 && u < 0.93 ? 1 : 0), sway: (t, u) => { const g = smooth(0.88, 1, u); return [0.008 * g * Math.sin(1.3 * t), 0.006 * g * Math.sin(0.9 * t), 0.010 * g * Math.sin(1.1 * t + 2)]; }, through: (t) => { const l = P.map(([x, z], i) => shelf(x, z, 0.0055 - 0.0008 * i)); const o = go(t), first = V.mix(V.add(l[0], [-0.05, 0.05, 0]), l[0], smooth(0, 0.7, o)); return [first, ...l.slice(1).map((p, i) => V.mix(V.add(p, [0, 0.05 * (i + 1), 0]), p, smooth(0.3, 1, o)))]; } }); };
/** All of them as it flees: drawn together behind it, each a little otherwise; opened as it comes down. */
const trails = (i) => { const late = 0.03 * ((i * 5) % 8) / 8; return (t, { body, since, along, n, line, firm, grip, from, set, get }) => { const { P, R } = body.crown, d = outward(i), open = smooth(G + 1.45 + late, G + 2.15 + late, t), e = smooth(0, 0.16 + 2 * late, since - late), wave = 0.5 + 0.5 * Math.cos(2 * Math.PI * (t - G) / 0.68); let r = ROOT, y = 0; for (let k = 0; k < n; k++) { const u = along[k] / ARM, l = k ? LINK[k - 1] : 0, a = k < 2 ? 0.35 : (0.10 + 0.22 * wave * (1 - u)) * smooth(0.1, 0.02, u) - 0.16 * smooth(0.05, 0.3, u) * (1 - smooth(0.4, 0.8, u)) + open * (1.28 - 0.75 * u + 0.25 * Math.sin(1.7 * i)) + (0.17 + 0.06 * Math.sin(2.3 * i)) * Math.sin(8.2 * t - 8 * u + 2.4 * i) * u; r = Math.max(2.75 * thick(along[k]) + 0.0012, r + l * Math.sin(a)); y -= l * Math.cos(a); const q = V.add(P, turn(R, [d[0] * r, y, d[2] * r])); set(line, k, k < 2 ? (k ? V.add(body.root(i), V.mul(body.out(i), along[1])) : body.root(i)) : V.mix(get(from, k), q, e)); firm[k] = (13 - 6 * u) * (0.35 + 0.65 * e); grip[k] = 0; } }; };
const TASKS = [{ arm: 7, from: 16.2, until: 22.86, aim: feels }, { arm: 0, from: 17.0, until: 23.0, aim: holdsOn([[0.475, -0.055], [0.530, -0.090], [0.590, -0.115]], 17.0) }, ...Array.from({ length: ARMS }, (_, i) => ({ arm: i, from: i === 7 ? 22.88 : G - 0.10 + 0.012 * ((i * 3) % 8), until: 25.35 + 0.05 * ((i * 5) % 8), aim: trails(i), back: 0.55 }))];
/** What of its trunk its arms keep out of, and what holds its mantle up when it lies on them: which bone, how far round it. */
const BALLS = [[1, 0.0335], [2, 0.0325], [3, 0.0350], [4, 0.0430], [5, 0.0485], [6, 0.0460], [7, 0.0300]];

export function bake() {
    const N = LONG * RATE + 1, B = AT.length, all = new Float32Array(16 * B * N), soles = ALONG.map((s) => 0.74 * thick(s) + 0.62 * sucker(Math.min(s, 0.98 * ARM))), matter = limbs({ limbs: Array.from({ length: ARMS }, () => ({ lengths: LINK, thick: ALONG.map(thick), sole: soles })), ground: { high: GROUND, way: WAY } }), plan = arms({ limbs: matter.list, many: ARMS, way, ground: { high: GROUND, way: WAY }, seed: 12, how, tasks: TASKS, matter });
    const poseAt = (t) => { const c = crown(t); return { crown: c, yaw: aim(t), root: (i) => V.add(c.P, turn(c.R, V.sub(V.mul(outward(i), ROOT), AT[0]))), out: (i) => turn(c.R, V.unit(V.add(outward(i), [0, 0.10 - 0.26 * walks(t), 0]))) }; }, bodyAt = (t) => { const p = poseAt(t), a = spot(t - 0.1), b = spot(t + 0.1); return { ...p, soon: (s) => poseAt(t + s), moving: Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2 }; };
    const twist = Array.from({ length: ARMS }, () => new Float64Array(LINKS)), sway = [0, 0, 0], fast = [0, 0], chest = new Float32Array(3 * N), eyes = new Float32Array(3 * N), blow = new Float32Array(6 * N), judge = { slid: 0 }; let was = null, fell = null;
    const go = (t, f) => {
        const body = bodyAt(t), dt = 1 / RATE;
        // (Its mantle lies on what is under it, its own arms too, and does not sink in: it hangs back as far as there is room.)
        { let lo = 0, hi = 1.6; const room = (u) => { let l = 9; const Q = trunk(t, body.crown, [sway[0], sway[1], u]); for (const [b, r0] of BALLS.slice(3)) { const [x, y, z] = Q[b].P, r = r0 * Q[b].z, fat = r + 0.0015; l = Math.min(l, y - GROUND(x, z) - r - 0.010); for (const X of matter.at) for (let k = 3; k <= LINKS; k++) { const i = 3 * k, a = X[i] - x, c = X[i + 2] - z, w = fat + thick(ALONG[k]), h = w * w - a * a - c * c; if (h > 0 && X[i + 1] < y) l = Math.min(l, y - X[i + 1] - Math.sqrt(h)); } } return l; }; if (room(0) >= 0) hi = 0; else for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (room(m) < 0) lo = m; else hi = m; } sway[2] += (hi - sway[2]) * (hi > sway[2] ? 0.30 : 0.06); }
        const T = trunk(t, body.crown, sway), P = body.crown.P, v = was ? V.mul(V.sub(P, was), RATE) : [0, 0, 0], a = fell ? V.mul(V.sub(v, fell), RATE) : [0, 0, 0]; was = P; fell = v;
        // (Its mantle is a bag of water: it comes after its head, and goes on when that stops.)
        const c = across(ry(aim(t))), g = turn(c, a), W = 6.0; for (const [e, pull] of [[0, -clamp(g[1], -5, 5) * 0.9 - clamp(g[2], -5, 5) * 0.4], [1, clamp(g[0], -5, 5) * 1.0]]) { fast[e] += (pull * 9 - W * W * sway[e] - 2 * 0.34 * W * fast[e]) * dt; sway[e] = clamp(sway[e] + fast[e] * dt, -0.5, 0.5); }
        const balls = BALLS.map(([b, r]) => [...T[b].P, r * (T[b].z ?? 1)]);
        if (f === null && t <= -4 + 1e-6) plan.first(t, body); else plan.next(t, body); matter.step(dt, { limbs: plan.arms, balls, t });
        const F = plan.arms.map((_, i) => faced(matter, i, turn(body.crown.R, [0, 1, 0]), twist[i])); if (f === null) return;
        for (let i = 0; i < TRUNK.length; i++) matrix(all, 16 * (B * f + i), T[i], AT[i]);
        for (const [b, y] of [[8, 0.082], [9, 0.066]]) { const q = goesWith(T, 0.082, AT[8]), bl = blows(t), r = mul(q.R, euler(0.5 + 0.25 * bl, 1.05, 0)); matrix(all, 16 * (B * f + b), { P: b === 8 ? q.P : V.add(q.P, turn(r, V.sub(AT[9], AT[8]))), R: b === 8 ? r : mul(r, rx(-0.35 + 0.3 * bl + 0.1 * Math.sin(1.3 * t))), s: (b === 9 ? 0.86 : 1) + 0.28 * bl }, AT[b]); if (b === 9) { const m = V.unit(turn(r, V.sub(AT[9], AT[8]))); blow.set([...V.add(q.P, V.mul(m, 0.036)), ...m], 6 * f); } }
        [1, -1].forEach((s, e) => { const at = [s * EYE.at[0], EYE.at[1], EYE.at[2]], q = goesWith(T, EYE.at[1], at), w = turn(q.R, [s * EYE.way[0], EYE.way[1], EYE.way[2]]), gaze = turn(ry(0.10 * Math.sin(0.9 * Math.floor(t * 0.7 + 0.4 * e)) * smooth(WHEN.eye, WHEN.eye + 1, t)), [w[0], 0.75 * w[1], w[2]]); matrix(all, 16 * (B * f + 10 + e), { P: q.P, R: mul(facing(gaze), across(facing([s * EYE.way[0], EYE.way[1], EYE.way[2]]))) }, at); if (!e) eyes.set(goesWith(T, EYE.at[1], [0, EYE.at[1], EYE.at[2]]).P, 3 * f); });
        for (let i = 0; i < ARMS; i++) { const X = matter.at[i], o = outward(i), s0 = aside(i); for (let k = 0; k < LINKS; k++) { const { ahead, up, aside: s } = F[i][k], p = [X[3 * k], X[3 * k + 1], X[3 * k + 2]], long = V.len(V.sub([X[3 * k + 3], X[3 * k + 4], X[3 * k + 5]], p)) / LINK[k], w = 1 / Math.sqrt(clamp(long, 0.7, 1.4)), m = new Array(9); for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 3; c2++) m[3 * r + c2] = w * s[r] * s0[c2] + w * up[r] * (c2 === 1 ? 1 : 0) + long * ahead[r] * o[c2]; const b = 16 * (B * f + link(i, k)), d = V.sub(p, turn(m, AT[link(i, k)])); for (let c2 = 0; c2 < 3; c2++) { all[b + 4 * c2] = m[c2]; all[b + 4 * c2 + 1] = m[3 + c2]; all[b + 4 * c2 + 2] = m[6 + c2]; all[b + 12 + c2] = d[c2]; } all[b + 15] = 1; } }
        chest.set(V.mix(P, T[3].P, 0.6), 3 * f);
    };
    for (let k = 0; k < 4 * RATE; k++) go(-4 + k / RATE, null); for (let f = 0; f < N; f++) go(f / RATE, f);
    Object.assign(judge, matter.judge, { steps: plan.steps.length }); return { count: N, bones: B, rate: RATE, all, chest, eyes, blow, steps: plan.steps, judge };
}
