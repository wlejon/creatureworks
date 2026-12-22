// The chameleon hunts, and is pleased, and is seen to be. One act, worked out whole at 120 a second: bake() -> its bones' matrices and what goes with them.
// It rocks along a bough as a leaf does in the wind, each eye busy by itself. A fly comes down ahead: one eye stays on it, it stops with a hand still
// in the air, the other eye comes round. It leans, opens, and has it. It chews; it is so pleased that its colours come up, nose to tail. Then one
// eye finds us; then the other. The colours go out of it, and it lets itself round behind the bough, one eye still over the top.
import { V, about, clamp, euler, facing, keys, mul, rx, ry, rz, smooth, swing, turn } from '../../bodies/vec.js';
import { fingers, gripper, limb } from '../../motion/grip.js';
import { AT, EYE, LEG, OF, TAIL, UP } from './body.js';
/** What its act is worked out from: when one of them changes it is worked out again. */
export const FROM = ['creatures/chameleon/motion.js', 'creatures/chameleon/body.js', 'motion/grip.js', 'bodies/vec.js'];
export const LONG = 19, RATE = 120;

// ── The bough ────────────────────────────────────────────────────────────────
/** The middle of the bough at z, and how thick it is there. */
export const bough = (z) => [0.055 * Math.sin(0.9 * z + 0.6) - 0.031, 0.075 * Math.sin(0.75 * z - 0.2) + 0.022 * Math.sin(2.3 * z + 1), z], thick = (z) => 0.0400 + 0.0016 * Math.sin(5.1 * z) + 0.0010 * Math.sin(11.7 * z + 2);
const along = (z) => V.unit(V.sub(bough(z + 0.01), bough(z - 0.01))), lies = (z) => facing(along(z));

// ── Its way ──────────────────────────────────────────────────────────────────
const S = 0.27, DUTY = 0.70, STOP = 4.45, GO = 0.2195, SLOW = 1.1;                    // its stride, the share of it a foot holds on, when it stands, how fast it goes
const way = (t) => (t < STOP - SLOW ? GO * t : t < STOP ? GO * (STOP - SLOW) + GO * ((t - STOP + SLOW) - (t - STOP + SLOW) ** 2 / (2 * SLOW)) : GO * (STOP - SLOW / 2));
const PHI0 = 0.50, phase = (t) => PHI0 + way(t) / S;
/** How much it rocks, and the rocking: back and forth as it goes, a leaf in the wind; it dies out as it takes aim. */
const rocks = keys([0, 1], [3.9, 1], [4.5, 0.5], [6.4, 0.55], [7.4, 0], [16.2, 0], [17.0, 0.35], [LONG, 0.25]), rock = (t) => rocks(t) * (Math.sin(2 * Math.PI * 1.45 * t) + 0.25 * Math.sin(2 * Math.PI * 2.9 * t + 1));
const FIRE = 8.46, REACH = 0.075, HOLD = 0.018, BACK = 0.30, IN = FIRE + REACH + HOLD + BACK;
export const TIMES = { FIRE, IN, FLY: 3.15 };
const lean = keys([0, 0], [5.7, 0], [7.9, 0.075], [FIRE, 0.082], [FIRE + 0.07, 0.060], [IN, 0.088], [IN + 0.35, 0.070], [10.2, 0.02], [11.5, 0], [LONG, 0]), tall = keys([0, 0], [5.5, 0], [7.6, -0.016], [9.4, -0.010], [11.8, 0.030], [14.3, 0.032], [15.4, 0.018], [17.1, -0.046], [LONG, -0.050]);
/** Round the bough, away from us. */
const hides = keys([0, 0], [15.2, 0], [15.55, 0.05], [16.1, 0.03], [17.6, 0.62], [LONG, 0.66]);
const nod = keys([0, 0.04], [2.0, -0.05], [3.6, 0.06], [4.6, 0.0], [5.6, -0.02], [7.8, 0.02], [FIRE, 0.02], [FIRE + 0.06, -0.05], [IN + 0.05, 0.05], [9.4, 0.02], [11.6, -0.20], [14.2, -0.22], [15.4, -0.05], [LONG, -0.02]);
const look = keys([0, 0.03], [1.4, 0.16], [2.6, -0.12], [3.6, 0.0], [4.6, 0.02], [5.8, 0], [10.0, 0], [11.0, 0.05], [13.8, 0.05], [14.7, 0.16], [15.4, 0.14], [LONG, 0.30]), cock = keys([0, 0], [12, 0], [14.3, 0.0], [14.75, 0.10], [LONG, 0.06]);
const jaw = (t) => { let a = 0.13 * smooth(7.55, 8.05, t) + 0.20 * smooth(8.20, 8.42, t); a *= 1 - smooth(IN - 0.06, IN + 0.12, t); for (const [b, h, w] of [[9.38, 0.26, 0.15], [9.76, 0.22, 0.15], [10.12, 0.18, 0.15], [10.42, 0.11, 0.17], [12.05, 0.045, 0.3]]) a += h * Math.exp(-(((t - b) / w) ** 2)) * smooth(IN, IN + 0.12, t); return a; };
const swallow = (t) => 0.5 * smooth(8.1, 8.4, t) * (1 - smooth(FIRE, FIRE + 0.05, t)) + 0.8 * Math.exp(-(((t - 10.85) / 0.22) ** 2));
/** How far its colours have come up: from its nose (0) to past its tail (1.2). */
export const shown = keys([0, -0.1], [10.7, -0.1], [11.2, 0.08], [13.3, 1.20], [15.05, 1.20], [15.35, 1.0], [16.7, -0.1], [LONG, -0.1]);
// Its eyes, each by itself: [t, how far ahead it is turned (rad, + forward), how far up]. They jump, and rest between.
const GAZE = { L: [[0, 0.10, 0.05], [0.55, -0.35, 0.22], [1.15, 0.30, -0.25], [1.75, 0.12, 0.34], [2.3, -0.42, 0.0], [2.95, 0.25, 0.12], [3.32, 0.95, 0.14], [3.9, 0.98, 0.10], [5.0, 1.00, 0.08], [9.0, 0.4, 0.1], [10.1, 0.1, -0.1], [11.4, 0.35, 0.3], [12.3, -0.3, 0.15], [13.55, 0.06, 0.02], [15.8, 0.02, 0.06], [17.3, -0.05, 0.10]], R: [[0, -0.2, 0.1], [0.8, 0.35, 0.3], [1.45, -0.1, -0.3], [2.05, 0.5, 0.1], [2.7, 0.1, 0.35], [3.5, -0.3, 0.0], [4.15, 0.2, -0.2], [4.72, 0.97, 0.12], [5.4, 1.00, 0.08], [9.1, 0.2, -0.2], [10.4, 0.5, 0.2], [11.9, 0.0, 0.3], [12.9, 0.3, 0.0], [14.35, 0.88, 0.27], [16.2, 0.7, 0.28], [17.7, 0.3, 0.2], [18.2, 0.7, 0.27]] }; // (Turned far ahead, an eye looks up a little: level, the rim of its lid would go down behind its lip.)
const gaze = (K, t, k) => { let i = 0; while (i + 1 < K.length && K[i + 1][0] <= t) i++; const u = smooth(0, 0.11, t - K[i][0]), a = K[Math.max(0, i - 1)][k], small = k === 1 ? 0.02 * Math.sin(3.1 * t + K.length) : 0.015 * Math.sin(2.3 * t); return a + (K[i][k] - a) * u + small; };
/** Its eyes drawn in: as it bites, as it swallows, and to blink. */
const shut = (t) => { let s = 0; for (const [b, h, w] of [[FIRE + 0.10, 0.8, 0.10], [9.00, 0.8, 0.16], [9.38, 0.6, 0.15], [9.76, 0.6, 0.15], [10.12, 0.5, 0.15], [10.85, 1.0, 0.20], [2.55, 1, 0.09], [12.7, 1, 0.09], [15.15, 1, 0.08]]) s = Math.max(s, h * Math.exp(-(((t - b) / w) ** 4))); return s; };

// ── Its feet ─────────────────────────────────────────────────────────────────
const LEGS = [['HL', 0], ['FL', 0.36], ['HR', 0.5], ['FR', 0.86]].map(([name, at]) => ({ name, at, side: name[1] === 'L' ? 1 : -1, fore: name[0] === 'F', z: name[0] === 'F' ? 0.098 : -0.392 })), base = (t) => way(t);
/** Where along the bough a foot has hold, how far off it is, how far open: { z, up, open, down }. A step goes on by its own time once it has stopped, so that a hand is left in the air. */
const LATE = { FR: keys([0, 0], [4.62, 0], [5.55, 0], [6.15, 1]) };
function hand(leg, t) {
    const place = (k) => S * (k + leg.at - PHI0 + DUTY / 2) + leg.z, phi = phase(t) - leg.at, k = Math.floor(phi), f = phi - k; if (f < DUTY) return { z: place(k), up: 0, open: 0, down: true };
    let u = (f - DUTY) / (1 - DUTY); const end = (phase(LONG) - leg.at) - k; if (t > STOP - SLOW && end < 1) { const w = LATE[leg.name] ? LATE[leg.name](t) : smooth(STOP - 0.2, STOP + 0.55, t); u = u + (1 - u) * w; }
    // (Its hand goes on, is held back, goes on: it feels for the bough.)
    // (And it goes by on its own side, clear of the foot that stands there.)
    const e = clamp(u * u * (3 - 2 * u) + 0.045 * Math.sin(2 * Math.PI * 1.45 * t + 0.7) * Math.sin(Math.PI * u)); return { z: place(k) + S * e, up: 0.074 * Math.sin(Math.PI * Math.pow(u, 0.85)) ** 1.35, open: smooth(0, 0.30, u) * smooth(1, 0.58, u), wide: 0.078 * smooth(0, 0.46, u) * smooth(1, 0.62, u), down: u >= 1 };
}
/** As it goes round behind the bough each foot lets go for a moment and takes hold again further round: when, and how far it is [round, let go]. */
const ROUND = { HR: 16.20, FR: 16.48, HL: 16.80, FL: 17.10 }, regrip = (name, t) => { const u = clamp((t - ROUND[name]) / 0.42); return [0.60 * smooth(0, 1, u), Math.sin(Math.PI * u) ** 1.5]; };

/** The fly: where it is, how it lies, whether its wings go. */
export function fly(t, nose) {
    const at = SEAT; if (t < TIMES.FLY) { const s = TIMES.FLY - t, a = 5 * s; return { at: V.add(at, [0.55 * s * Math.sin(a) + 0.25 * s, 0.42 * s + 0.10 * s * Math.sin(3.3 * a), 0.5 * s * Math.cos(1.3 * a) + 0.3 * s]), yaw: a, beats: 1 }; }
    if (t < FIRE + REACH) { let yaw = 0.7, z = 0; for (const [b, y, d] of [[3.9, 0.9, 0.012], [5.2, -0.8, -0.006], [6.3, 0.5, 0.010]]) { const u = smooth(0, 0.14, t - b); yaw += y * u; z += d * u; } return { at: V.add(at, [0, 0, z]), yaw, beats: 0, rubs: t > 6.6 ? 1 : 0 }; }
    return t < IN - 0.02 ? { at: nose, yaw: 0.6, beats: 0.4 * Math.sin(70 * t) ** 2 } : null;
}
export const SEAT = [0.012, 0.485, way(STOP) + 0.49 + 1.28];

export function bake() {
    const N = Math.ceil(LONG * RATE) + 1, B = AT.length, all = new Float32Array(16 * B * N), dt = 1 / RATE, R = new Array(B), P = new Array(B), nose = new Float32Array(3 * N), heart = new Float32Array(3 * N), mouth = new Float32Array(3 * N), judge = { short: 0, when: 0, whose: '' }, load = {};
    const set = (n, r, p) => { const i = OF[n]; R[i] = r; P[i] = p; }, hang = (n, r, off = [0, 0, 0]) => { const i = OF[n], u = UP[i]; R[i] = r; P[i] = V.add(P[u], turn(R[u], V.add(V.sub(AT[i], AT[u]), off))); };
    const tail = Array.from({ length: TAIL }, () => ({ a: 0, v: 0, b: 0, w: 0 })); let first = true;
    for (let f = 0; f < N; f++) {
        const t = f * dt, phi = phase(t), going = clamp((STOP - t) / 0.6), w = 2 * Math.PI * phi, k = rock(t), breath = Math.sin(2 * Math.PI * 0.42 * t) * (t > 9 ? 1 : 0.6);
        // Its trunk is carried over the bough, and leans as the bough does; its weight goes over whichever side stands.
        const z = way(t) + 0.020 * k + lean(t), c = bough(z), under = lies(z - 0.12), hid = hides(t), round = mul(under, rz(hid));
        const root = mul(round, euler(0.022 * k + 0.6 * tall(t), 0.020 * going * Math.sin(w), 0.045 * going * Math.sin(w + 0.9) + 0.030 * k)), high = 0.300 - 0.020 + tall(t) + 0.004 * Math.sin(2 * w) * going;
        set('mid', root, V.add(V.add(c, turn(round, [0.010 * going * Math.sin(w + 0.9), high, 0])), V.mul(along(z), -0.130)));
        hang('pelvis', mul(root, euler(0.05 * lean(t) / 0.08, -0.15 * going * Math.cos(w) - 0.04 * k, 0.05 * going * Math.sin(w + 0.3)))); hang('chest', mul(root, euler(-0.10 * lean(t) / 0.08, 0.12 * going * Math.cos(w - 0.5) + 0.03 * k, -0.03 * going * Math.sin(w))));
        // Its head is held where it was while its shoulders rock under it, and is turned slowly.
        const hold = facing(V.mix(along(z + 0.2), [0, 0, 1], 0.6)), chest = R[OF.chest], face = mul(mul(hold, rz(0.45 * hid)), euler(nod(t) + 0.03 * Math.sin(1.1 * t), look(t) + 0.02 * Math.sin(0.7 * t), cock(t)));
        hang('neck', mul(swing(turn(chest, [0, 0, 1]), V.unit(V.add(turn(chest, [0, 0, 1]), turn(face, [0, 0, 1])))), chest), [0, 0.045 * hid, -0.2 * 0.020 * k]); hang('head', face, [0, 0.03 * hid, -0.7 * 0.020 * k + 0.25 * lean(t)]);
        hang('jaw', mul(face, rx(jaw(t)))); hang('throat', R[OF.jaw], [0, -0.004 - 0.010 * swallow(t) - 0.0022 * breath, 0]); hang('belly', root, [0, 0.002 * breath, 0]);
        const lids = shut(t); for (const [n, s] of [['L', 1], ['R', -1]]) hang(`eye${n}`, mul(face, mul(ry(-s * 0.66 * gaze(GAZE[n], t, 1)), about([0, 0, 1], s * gaze(GAZE[n], t, 2)))), V.mul([EYE.way[0] * s, EYE.way[1], EYE.way[2]], -0.013 * lids));

        for (const leg of LEGS) {
            const L = leg.name, g = hand(leg, t), rest = LEG[L[0]].map(([x, y, q]) => [x * leg.side, y, q]), up = leg.fore ? chest : R[OF.pelvis], uo = OF[leg.fore ? 'chest' : 'pelvis'], hip = V.add(P[uo], turn(up, V.sub(rest[0], AT[uo])));
            // The foot sits on the bough, turned a little toward its own side; off it, it goes out and up.
            const [far, loose] = regrip(L, t); g.open = Math.max(g.open, 0.6 * loose); g.up += 0.026 * loose;
            const on = mul(lies(g.z), rz(far)), foot = gripper(on, leg.side, { spread: g.open }), centre = V.add(bough(g.z), turn(foot, [leg.side * (0.020 * g.open + (g.wide ?? 0)), g.up, 0]));
            const it = limb(rest, { from: hip, to: V.add(centre, turn(foot, V.sub(rest[2], rest[3]))), held: up, pole: turn(up, [leg.side * 1.0, 0.55, leg.fore ? -0.75 : 0.65]) }); if (it.short > judge.short) { judge.short = it.short; judge.when = t; judge.whose = L; }
            set(`${L}0`, it.upper, hip); set(`${L}1`, it.lower, it.knee); set(`${L}2`, foot, it.ankle); const [outer, inner] = fingers(foot, leg.side, g.open); hang(`${L}out`, outer); hang(`${L}in`, inner);
        }

        // Its tail: a coil it carries behind it, wound and let out a little as it goes; each joint follows late.
        const wind = 0.98 + 0.05 * Math.sin(0.9 * t) - 0.10 * smooth(7.2, 8.3, t) * (1 - smooth(9.2, 11.5, t)) + 0.09 * smooth(11.2, 13, t), sway = 0.05 * going * Math.sin(w - 0.6) + 0.05 * k; let r = R[OF.pelvis];
        for (let i = 0; i < TAIL; i++) { const u = i / (TAIL - 1), want = i < 4 ? 0.105 + 0.02 * going * Math.sin(2 * w - 0.5 * i) : -wind * (0.36 * smooth(3, 7, i) + 0.46 * smooth(0.35, 1, u)), side = (i < 7 ? 0.035 : -0.012) + sway * (i < 9 ? 0.5 : -0.2) * Math.cos(0.35 * i), q = tail[i], stiff = 13 - 6 * u, D = 2 * 0.5 * stiff;
            if (first) { q.a = want; q.b = side; } for (let n = 0; n < 2; n++) { const d = dt / 2; q.v += ((want - q.a) * stiff * stiff - D * q.v) * d; q.a += q.v * d; q.w += ((side - q.b) * stiff * stiff - D * q.w) * d; q.b += q.w * d; }
            r = mul(r, euler(q.a, q.b, 0)); hang(`tail${i}`, r); }
        first = false;

        for (let i = 0; i < B; i++) { const m = R[i], d = V.sub(P[i], turn(m, AT[i])), o = 16 * (B * f + i); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; }
        const H = OF.head; nose.set(V.add(P[H], turn(face, V.sub([0, 0.392, 0.488], AT[H]))), 3 * f); mouth.set(V.add(P[H], turn(face, V.sub([0, 0.366, 0.330], AT[H]))), 3 * f); heart.set(P[OF.chest], 3 * f);
    }
    return { count: N, bones: B, all, nose, heart, mouth, judge };
}
/** Its tongue at t: how far out (0 in .. 1 at the fly); nothing while it is in. */
export const out = (t) => (t < 8.16 || t > IN ? null : t < FIRE ? 0.028 * smooth(8.16, 8.42, t) : t < FIRE + REACH ? 0.028 + 0.972 * smooth(-0.35, 1.0, (t - FIRE) / REACH) : t < FIRE + REACH + HOLD ? 1 : 1 - ((t - FIRE - REACH - HOLD) / BACK) ** 1.25);
