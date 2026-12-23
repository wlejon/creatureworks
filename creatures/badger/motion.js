// How it moves: its whole act worked out at 120 a second, bake() -> its bones' matrices. What it does and when is act.js.
// Its feet are said, and where its nose is; from those come how its trunk sways over them (motion/weight.js), how its neck
// is bent, and, while the stone lies on its nose, where all the rest of it has to be. What is loose on it goes after.
import { ONE, V, clamp, euler, keys, mul, rx, ry, rz, smooth, turn, about, swing } from '../../bodies/vec.js';
import { limb } from '../../motion/grip.js';
import { footing } from '../../motion/legs.js';
import { follow, weigh } from '../../motion/weight.js';
import { AT, EYE, LOOSE, NAMES, OF, OPEN, TAIL_END, UP, drawnOut } from './body.js';
import { FEET, LEGS, LONG, STONE, STROKES, T, THUD, bears, going, gone, lies, paw, phase, tilt } from './act.js';
import { LID, NOSE, eyeOf, lidAxis } from './head.js';
import { write } from './look.js';
export const RATE = 120, FROM = ['motion', 'act', 'body', 'head'].map((f) => `creatures/badger/${f}.js`);
/** The ground as its feet find it (place.js digs it open). */
export const GROUND = (x, z) => (z > 0.01 && z < 0.27 && Math.abs(x) < 0.20 ? -0.015 : 0) - 0.060 * smooth(0.085, 0.045, Math.hypot(x, (z + 0.035) * 0.8));
/** What it is of: earth where the stone lay and where it digs, and under the leaves; leaves everywhere else (sound/touched.js). */
export const MADE = (x, z, deep = 0) => (deep > 0.012 || (z > 0.01 && z < 0.27 && Math.abs(x) < 0.20) || Math.hypot(x, (z + 0.035) * 0.8) < 0.085 ? 'dirt' : 'leaf');
/** The stone, by its eight corners: a slab of 2.6 to the litre, worn round. */
export const THINGS = [{ made: 'rock', heavy: 0.75 * 2600 * STONE.deep * STONE.wide * STONE.thick, corners: 8, at: (t, i) => { const a = tilt(t), [x, y, z] = lies(t), s = (i & 1 ? 0.95 : 0.05) * STONE.deep, h = i & 2 ? STONE.thick : 0; return [x + (i & 4 ? 0.45 : -0.45) * STONE.wide, y + s * Math.sin(a) + h * Math.cos(a), z - s * Math.cos(a) + h * Math.sin(a)]; } }];
const REST = (n) => AT[OF[n]], K = keys;

// ── What each part of it does ────────────────────────────────────────────────
const S = T.slips;
/** How high its middle is; how far its trunk is tipped nose down; how far its back is bent (+ arched); where its middle is along its way when nothing pushes it. */
const high = K([0, 0.190], [4.4, 0.188], [5.6, 0.182], [7.4, 0.182], [8.0, 0.190], [8.7, 0.186], [9.1, 0.160], [12.2, 0.156], [12.9, 0.158], [13.8, 0.156], [15.2, 0.168], [S, 0.174], [S + 0.16, 0.164], [S + 0.42, 0.194], [16.7, 0.190], [18.2, 0.190], [19.6, 0.188], [20.2, 0.172], [20.7, 0.150], [21.12, 0.164], [21.45, 0.147], [22.02, 0.170], [22.40, 0.150], [22.98, 0.182], [23.30, 0.162], [24.1, 0.198], [24.62, 0.180], [24.95, 0.172], [25.5, 0.190], [27.0, 0.186], [27.7, 0.176], [28.4, 0.176], [29.2, 0.191], [LONG, 0.191]);
const pitch = K([0, 0.03], [4.6, 0.05], [5.6, 0.09], [7.3, 0.09], [8.0, 0.00], [8.7, 0.05], [9.2, 0.08], [12.2, 0.10], [12.9, 0.25], [13.8, 0.26], [15.2, 0.14], [S, 0.10], [S + 0.14, 0.22], [S + 0.45, -0.02], [16.8, 0.02], [19.4, 0.05], [20.3, 0.22], [20.8, 0.29], [21.4, 0.24], [22.3, 0.14], [23.2, 0.05], [24.1, -0.03], [24.60, 0.07], [24.9, 0.13], [25.5, 0.04], [27.0, 0.08], [27.8, 0.17], [28.4, 0.17], [29.3, 0.02], [LONG, 0.01]);
const bend = K([0, 0.02], [5.6, 0.05], [8.8, 0.05], [9.2, 0.14], [12.4, 0.16], [13.0, 0.20], [13.8, 0.20], [15.4, 0.02], [S + 0.4, 0.14], [17, 0.06], [20.2, 0.16], [20.7, 0.27], [21.12, 0.13], [21.45, 0.27], [22.02, 0.06], [22.40, 0.22], [22.98, 0.02], [23.30, 0.17], [24.1, 0.00], [24.8, 0.10], [25.6, 0.04], [27.8, 0.12], [29.4, 0.03], [LONG, 0.03]);
const ahead = K([T.stop, -0.475], [7.4, -0.468], [8.0, -0.480], [8.6, -0.470], [9.15, -0.412], [12.3, -0.402], [13.0, -0.385], [S, -0.385], [S + 0.35, -0.500], [16.7, -0.515], [18.2, -0.510], [19.5, -0.470], [20.3, -0.430], [21, -0.40], [22.4, -0.34], [23.5, -0.25], [24.2, -0.185], [24.7, -0.150], [25.3, -0.178], [27.0, -0.180], [28.0, -0.150], [28.5, -0.150], [29.4, -0.185], [LONG, -0.188]);
/** Where its nose is held: how high, and its head's own tip (+ nose down), turn (+ to its left) and cock. */
const noseHigh = K([0, 0.120], [1.0, 0.135], [2.2, 0.098], [3.4, 0.120], [4.6, 0.075], [5.5, 0.044], [6.2, 0.034], [6.8, 0.052], [7.35, 0.030], [T.hears - 0.12, 0.036], [8.10, 0.186], [8.62, 0.182], [9.1, 0.072], [10.6, 0.058], [12.2, 0.052], [12.55, 0.060], [T.under, 0.004], [S + 0.02, 0.055], [S + 0.30, 0.165], [16.7, 0.175], [17.6, 0.172], [18.3, 0.150], [19.3, 0.128], [19.9, 0.075], [20.4, 0.010], [24.15, 0.19], [24.5, 0.18], [24.9, 0.135], [25.6, 0.150], [26.15, 0.142], [26.7, 0.118], [27.5, 0.042], [27.88, 0.020], [28.10, -0.001], [28.24, 0.001], [28.42, 0.022], [28.66, 0.036], [29.35, 0.188], [29.8, 0.200], [30.4, 0.192], [31.6, 0.190], [32.5, 0.202], [LONG, 0.205]);
const tip = K([0, 0.30], [2.2, 0.42], [4.6, 0.55], [5.6, 0.72], [7.4, 0.78], [8.10, -0.02], [8.62, 0.00], [9.1, 0.86], [12.2, 0.94], [T.under, 0.46], [15.2, 0.29], [S, 0.22], [S + 0.22, -0.08], [16.7, 0.10], [18.2, 0.22], [19.3, 0.38], [20.2, 0.58], [21.5, 0.38], [22.2, 0.20], [22.7, 0.00], [23.4, -0.12], [24.15, -0.24], [24.6, 0.22], [25.6, 0.30], [26.5, 0.48], [27.5, 0.66], [28.1, 0.52], [28.3, 0.50], [28.66, 0.40], [29.2, -0.04], [29.5, -0.20], [29.9, -0.15], [30.4, 0.03], [31.5, 0.10], [32.6, 0.04], [LONG, 0.03]);
const look = K([0, 0.12], [0.9, 0.26], [1.8, -0.16], [2.7, 0.14], [3.6, -0.10], [4.6, 0.10], [5.5, 0.18], [6.2, -0.16], [6.9, 0.14], [7.5, 0.0], [8.05, 0.10], [8.7, 0.0], [10.2, -0.07], [11, 0.07], [12.4, 0.0], [S, 0.0], [S + 0.4, 0.16], [T.shakes, 0.10], [17.7, 0.16], [18.25, 0.40], [19.0, 0.42], [19.5, 0.06], [20.2, 0], [24.4, 0], [25.4, 0.12], [26.2, 0.02], [28.4, 0.0], [29.3, 0.46], [31.2, 0.52], [T.sees - 0.15, 0.50], [T.sees + 0.35, 0.74], [LONG, 0.75]);
const cock = K([0, 0], [8.0, 0], [8.3, 0.14], [8.7, 0.04], [12.6, 0.0], [13.4, 0.10], [14.4, -0.06], [S, 0.08], [16.5, 0], [18.3, -0.06], [18.8, 0.16], [19.4, 0.04], [20.4, 0], [21.4, -0.10], [22.6, 0.08], [24.1, 0], [26.2, 0], [26.6, 0.18], [27.4, 0.05], [28.6, 0], [29.8, 0.07], [30.6, -0.05], [32.6, 0.0], [T.sees + 0.75, 0.13], [LONG, 0.13]);
// Its nose at work: small quick lifts, five in two seconds as it reads the ground.
const SNIFFS = [[0.2, 4.9, 0.4], [5.3, 7.6, 1], [8.15, 8.65, 0.45], [12.2, 12.6, 0.8], [25.9, 27.9, 0.9], [33.2, 33.8, 0.3]];
export const sniffing = (t) => SNIFFS.reduce((s, [a, b, k]) => s + k * smooth(a, a + 0.2, t) * smooth(b, b - 0.2, t), 0);
/** All its front as it digs: gathered up before a stroke (-), let down on the claws as they strike and tear (+). About -0.7 .. 1 */
const falls = (t) => STROKES.reduce((s, q) => { const u = t - q.t; return s + Math.exp(-(((u - 0.055) / 0.065) ** 2)) - 0.65 * Math.exp(-(((u + 0.085) / 0.070) ** 2)); }, 0);
// It shakes the earth off: from its head back along it.
const SHAKE = [T.shakes, T.shakes + 0.95], shook = (t) => { const u = clamp((t - SHAKE[0]) / (SHAKE[1] - SHAKE[0])); return Math.pow(Math.sin(Math.PI * u), 0.7) * (1 - 0.35 * u); }, wag = (t, late) => shook(t - 0.022 * late) * Math.sin(2 * Math.PI * 5.4 * (t - SHAKE[0]) - late);
export const shaking = (t) => shook(t) * Math.abs(Math.sin(2 * Math.PI * 5.4 * (t - SHAKE[0]) - 0.5));
/** How hard it strains (0..1): its breath is held then. */
export const strains = (t) => Math.max(smooth(T.under + 0.3, 14.6, t) * smooth(S + 0.02, S - 0.05, t), smooth(T.heaves + 0.1, 21.4, t) * smooth(T.over + 0.1, T.over - 0.1, t));
const breathRate = K([0, 0.7], [5.5, 0.7], [8.0, 0.6], [12.4, 1.2], [13.1, 0.8], [S, 0.5], [S + 0.3, 1.5], [18.2, 1.25], [20.2, 0.8], [T.over, 0.4], [T.over + 0.6, 1.9], [26, 1.6], [28, 1.1], [LONG, 0.75]), breathDeep = K([0, 0.8], [8, 0.7], [12.4, 1.2], [S, 1], [S + 0.4, 2.1], [18.2, 1.7], [20, 1.4], [T.over + 0.5, 2.6], [26, 2.1], [28, 1.4], [LONG, 1.0]);
/** Its breath: 0 out .. 1 in. */
export const breath = (() => { const n = LONG * 120 + 2, L = new Float32Array(n); let p = 0.2, was = 0.5; for (let i = 0; i < n; i++) { const t = i / 120, held = strains(t); p += breathRate(t) / 120 * (1 - held); const free = 0.5 - 0.5 * Math.cos(2 * Math.PI * p), to = held * 0.92 + (1 - held) * free; was += (to - was) * 0.12; L[i] = was; } return (t) => { const f = clamp(t * 120, 0, n - 1.001), i = Math.floor(f); return L[i] + (f - i) * (L[i + 1] - L[i]); }; })();
/** Its eyes, ahead of its head: [when, to its left, up] in its head's own frame (rad). */
const DART = [[0, 0.04, -0.10], [0.6, 0.20, -0.08], [1.4, -0.12, -0.12], [2.4, 0.10, -0.1], [4.2, 0.04, -0.16], [5.6, -0.1, -0.10], [7.55, 0.05, 0.16], [8.0, 0.12, 0.04], [8.32, -0.08, 0.02], [8.55, 0.02, -0.20], [9.4, 0, -0.10], [12.4, 0, -0.14], [S + 0.05, 0.05, 0.10], [16.5, 0.02, -0.14], [17.85, 0.02, -0.12], [18.05, 0.30, 0.04], [18.55, 0.20, 0.06], [19.12, -0.24, -0.14], [19.6, 0, -0.10], [20.6, 0, 0.05], [T.over + 0.15, 0, -0.10], [24.9, 0, -0.22], [25.75, 0.04, -0.26], [T.finds, -0.02, -0.28], [27.0, 0, -0.18], [28.9, 0.18, 0.02], [30.1, 0.05, -0.06], [31.0, 0.12, 0], [T.sees - 0.30, 0.40, 0.03], [T.sees + 0.25, 0.10, 0.03], [33.5, 0.07, 0.02]];
const gaze = (t, k) => { let i = 0; while (i + 1 < DART.length && DART[i + 1][0] <= t) i++; const a = DART[Math.max(0, i - 1)][k]; return a + (DART[i][k] - a) * smooth(0, 0.05, t - DART[i][0]); };
const BLINKS = [1.1, 3.0, 5.2, 7.95, 9.9, 13.15, 17.95, 19.15, 20.55, 25.55, 26.45, 29.25, 32.62, 33.55];
const lids = (t) => { let s = 0.06 + 0.42 * strains(t) + 0.10 * smooth(9, 9.3, t) * smooth(12.4, 12.1, t) + 0.85 * shook(t) ** 0.4 + 0.14 * smooth(29.7, 30.2, t) * smooth(32.3, 31.9, t); for (const b of BLINKS) s = Math.max(s, 1 - Math.abs(clamp((t - b) / 0.085, -1, 1)) ** 1.5); for (const q of STROKES) s = Math.max(s, 0.45 * Math.exp(-(((t - q.t - 0.06) / 0.05) ** 2))); s = Math.max(s, smooth(0.03, 0, Math.abs(t - THUD[0] - 0.05) - 0.10)); return clamp(s); };
/** Its mouth, 0 shut .. 1 as open as it was made. It takes the grub, chews on one side, smacks its lips. */
const CHEWS = [28.95, 29.30, 29.68, 30.05, 30.46, 30.86, 31.30];
export const jaw = (t) => { let j = 0.05 * sniffing(t) * (0.5 + 0.5 * Math.sin(23 * t)) + 0.24 * smooth(S + 0.25, S + 0.4, t) * smooth(18.0, 17.0, t) * (1.1 - breath(t)) + 0.30 * smooth(24.4, 24.7, t) * smooth(26.2, 25.4, t) * (1.1 - breath(t)) + 0.46 * smooth(27.78, 27.96, t) * smooth(T.takes + 0.06, T.takes - 0.08, t) + 0.13 * smooth(T.takes - 0.04, T.takes + 0.04, t) * smooth(29.82, 29.70, t); for (const [i, c] of CHEWS.entries()) j += (0.46 - 0.035 * i) * Math.exp(-(((t - c) / 0.095) ** 2)); return j + 0.42 * smooth(T.licks, T.licks + 0.12, t) * smooth(T.licks + 0.55, T.licks + 0.42, t); };
const lick = (t) => smooth(T.licks + 0.08, T.licks + 0.24, t) * smooth(T.licks + 0.50, T.licks + 0.34, t);
const earTurn = [K([0, 0.1], [1.5, 0.3], [1.65, 0], [7.6, 0.1], [7.8, -0.35], [8.7, -0.3], [9, 0.3], [18.1, 0.2], [18.3, -0.35], [19.2, -0.2], [19.5, 0.3], [30.0, 0.1], [30.1, 0.5], [30.25, 0.1], [T.sees, -0.2], [LONG, -0.25]), K([0, 0.2], [2.9, 0.2], [3.0, 0.5], [3.2, 0.1], [7.7, 0.1], [7.92, -0.3], [8.4, -0.3], [8.5, 0.3], [18.2, 0.3], [18.45, -0.3], [19.5, 0.3], [31.5, 0.1], [31.6, 0.5], [31.8, 0.1], [T.sees + 0.1, -0.2], [LONG, -0.2])];
const earBack = K([0, 0.15], [7.6, 0.1], [7.9, -0.1], [8.8, 0.3], [12.4, 0.5], [13.2, 0.8], [S, 0.8], [S + 0.5, 0.3], [18.2, 0], [20.2, 0.6], [T.over, 0.9], [25, 0.3], [T.sees, 0], [LONG, 0]);
const tailUp = K([0, -0.05], [5, -0.12], [8, -0.25], [9, 0.15], [12, 0.2], [13.4, 0.45], [S, 0.5], [S + 0.4, -0.2], [20.4, 0], [21.5, 0.40], [T.over, 0.62], [24.8, 0.0], [LONG, -0.12]);

// ── All of it together ───────────────────────────────────────────────────────
/** Between its front teeth, a little to the side we see. */
const LIPS = drawnOut([0.0030, 0.1776, 0.4000]);
export function bake() {
    const N = Math.ceil(LONG * RATE) + 1, B = AT.length, all = new Float32Array(16 * B * N), coat = new Float32Array(3 * N), nose = new Float32Array(3 * N), chestAt = new Float32Array(3 * N), mouth = new Float32Array(3 * N), dt = 1 / RATE, R = new Array(B), P = new Array(B), judge = { short: 0, when: 0, whose: '', offStone: 0, slip: 0 }, was = {};
    const set = (n, r, p) => { R[OF[n]] = r; P[OF[n]] = p; }, hang = (n, r) => { const i = OF[n], u = UP[i]; R[i] = r; P[i] = V.add(P[u], turn(R[u], V.sub(AT[i], AT[u]))); };
    const path = weigh(FEET, { time: LONG, high: () => 0.19, soft: 0.14 }), feet = Object.fromEntries(LEGS.map((l) => [l.n, footing(FEET[l.n], { high: 0.015, rolls: 0.010, back: 0.020, toe: 0.010, roll: 0.20, carried: true })])), loose = {}, lean = [];
    const turned = follow((t) => [look(t), tailUp(t)], { time: LONG, quick: 1.6, loose: 0.6 });
    /** Its trunk, neck and head, for its middle at z and its neck bent by b. */
    const stand = (t, z1, b, up = 0) => {
        const drop = falls(t), late = falls(t - 0.05), z = z1 + 0.014 * drop;
        const go = going(t), w = 2 * Math.PI * phase(t), held = strains(t), shiver = held * 0.0024 * Math.sin(53 * t), g = path.at(Math.min(t, LONG)), sway = 0.62 * g[0], yaw = look(t), dig = STROKES.reduce((s, q) => s + q.side * Math.exp(-(((t - q.t - 0.04) / 0.10) ** 2)), 0);
        const M = [sway + 0.018 * wag(t, 1.4), high(t) + up + go * 0.0050 * Math.cos(2 * w + 0.7) + shiver + 0.003 * (breath(t) - 0.5) - 0.008 * drop, z], p = pitch(t) + go * 0.018 * Math.sin(2 * w + 0.3) + 0.060 * drop, x = bend(t) - 0.07 * late;
        set('mid', euler(p, 0.02 * go * Math.sin(w) - 0.09 * dig, 0.10 * wag(t, 1.6) - 0.9 * sway + 0.085 * dig), M); const root = R[OF.mid];
        hang('loin', mul(root, euler(-0.5 * x, -go * 0.045 * Math.cos(w), go * 0.035 * Math.sin(w + 0.4) + 0.05 * wag(t, 2.4)))); hang('pelvis', mul(root, euler(-1.1 * x, -go * 0.10 * Math.cos(w) + 0.07 * dig, go * 0.075 * Math.sin(w + 0.4) + 0.10 * wag(t, 3.0) - 0.12 * dig))); hang('chest', mul(root, euler(x, go * 0.055 * Math.cos(w - 1.2) + 0.10 * yaw - 0.05 * dig, -go * 0.050 * Math.sin(w - 0.9) + 0.09 * wag(t, 0.8) + 0.06 * dig)));
        const chest = R[OF.chest], sn = sniffing(t), quick = Math.sin(2 * Math.PI * 3.4 * t), face = mul(ry(yaw + 0.06 * dig + 0.018 * Math.sin(0.9 * t)), mul(rx(tip(t) + 0.13 * late + 0.030 * sn * quick + 0.02 * go * Math.sin(2 * w + 1.2) + 0.012 * Math.sin(1.3 * t + 1)), rz(cock(t) + 0.50 * wag(t, 0) - 0.05 * dig)));
        hang('neck0', mul(ry(0.22 * yaw), mul(chest, euler(0.62 * b, 0, 0.16 * wag(t, 0.55))))); hang('neck1', mul(ry(0.52 * yaw), mul(chest, euler(b, 0, 0.32 * wag(t, 0.3) + 0.3 * cock(t))))); hang('head', face); return V.add(P[OF.head], turn(face, V.sub(NOSE, REST('head'))));
    };
    for (let f = 0; f < N; f++) {
        const t = f * dt, on = bears(t), z0 = t < T.stop ? gone(t) : ahead(t), wantY = (1 - on.firm) * (noseHigh(t) + 0.008 * (1 - Math.cos(tip(t))) + 0.0055 * Math.sin(tip(t)) + 0.0035 * sniffing(t) * Math.sin(2 * Math.PI * 3.4 * t + 0.8) - 0.014 * falls(t - 0.03)) + on.firm * on.at[1];
        // (How far its neck is bent for its nose to be so high; then where its middle must be for it to be under the stone.)
        let lo = -1.1, hi = 1.5; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (stand(t, z0, m)[1] > wantY) lo = m; else hi = m; } const lifts = smooth(21.8, 22.6, t) * smooth(24.6, 24.2, t), b0 = (lo + hi) / 2, mid = 0.10 - 0.05 * lifts, wide = 0.62 - 0.46 * lifts, b = mid + wide * Math.tanh((b0 - mid) / wide), had = stand(t, z0, b), z = z0 + on.firm * (on.at[2] - had[2]), up = wantY - had[1]; const tipAt = stand(t, z, b, up); if (Math.abs(up) > Math.abs(judge.heaved ?? 0)) { judge.heaved = up; judge.heavedAt = t; } // (A neck gives only so far: what it lacks, all of it goes up or down by. Lifting the stone, its neck is held stiff, and its legs do it.)
        if (on.firm > 0.99) judge.offStone = Math.max(judge.offStone, V.len(V.sub([0, tipAt[1], tipAt[2]], [0, on.at[1], on.at[2]]))); lean.push(b);
        const face = R[OF.head], chest = R[OF.chest];
        for (const [i, s] of [[0, 1], [1, -1]]) hang(i ? 'earR' : 'earL', mul(face, euler(-0.55 * earBack(t), s * 0.6 * earTurn[i](t), 0.8 * wag(t, 1.3 + 0.4 * i))));
        hang('jaw', mul(face, mul(rx(-(OPEN + 0.022) * (1 - jaw(t))), ry(0.05 * CHEWS.reduce((s, c, i) => s + (i % 2 ? 0.6 : 1) * Math.exp(-(((t - c - 0.10) / 0.09) ** 2)), 0))))); hang('tongue', mul(R[OF.jaw], rx(-0.13 * lick(t)))); P[OF.tongue] = V.add(P[OF.tongue], turn(R[OF.tongue], [0, 0.004 * lick(t), 0.012 * lick(t)]));
        const shut = lids(t); for (const s of [1, -1]) { const E = s > 0 ? 'L' : 'R', { side, top, way } = eyeOf(s), sign = Math.sign(V.dot(V.cross(side, top), way)); hang(`eye${E}`, mul(face, mul(ry(gaze(t, 1)), rx(-gaze(t, 2))))); hang(`lid${E}U`, mul(face, about(lidAxis(s), sign * (LID[0] * shut - 0.5 * gaze(t, 2))))); hang(`lid${E}D`, mul(face, about(lidAxis(s), -sign * (LID[1] * shut + 0.3 * gaze(t, 2))))); }

        // Its legs. Each foot has its place; a leg bends to reach it from a blade or a hip that goes with it.
        const load = {};
        for (const l of LEGS) {
            const L = `leg${l.n}`, g = feet[l.n](t), d = paw(l.n, t), own = l.fore ? chest : R[OF.pelvis], up = l.fore ? 'chest' : 'pelvis', yaw = ry(g.yaw), at = d ? V.mix([g.p[0], g.p[1], g.p[2]], d.p, d.firm) : g.p, k = l.side > 0 ? 'L' : 'R', bearing = g.down ? 1 : 0; let top = V.add(P[OF[up]], turn(own, V.sub(REST(`${L}.0`), REST(up))));
            const ns = l.fore ? [1, 2, 3, 4] : [0, 1, 2, 3], [A, J, H, F] = ns.map((i) => `${L}.${i}`), rise = V.sub(REST(F), REST(H)), dug = d ? d.down * d.firm : 0;
            const s0 = l.fore ? V.add(top, turn(own, V.sub(REST(A), REST(`${L}.0`)))) : top, psi = Math.atan2(s0[2] - at[2] - (l.fore ? -0.02 : 0.02), Math.max(0.05, s0[1] - at[1]));    // (how far it leans ahead of its foot)
            if (l.fore) { load[`blade${k}`] = [0, 1, 0, 0.0085 * bearing * Math.max(0, 1 - (psi / 0.8) ** 2)]; const blade = mul(own, rx(clamp(0.42 * psi, -0.34, 0.34))); top = V.add(top, turn(own, [0, 0.010 * bearing * Math.max(0, 1 - (psi / 0.7) ** 2) - 0.004, 0])); set(`${L}.0`, blade, top); top = V.add(top, turn(blade, V.sub(REST(A), REST(`${L}.0`)))); }
            const l1 = V.len(V.sub(REST(J), REST(A))), l2 = V.len(V.sub(REST(H), REST(J))), full = 0.985 * (l1 + l2), pole = turn(own, [l.side * (l.fore ? 0.14 : 0.28),l.fore ? 0.05 : 0.15, l.fore ? -1 : 1]);
            // (Its heel or wrist comes up as it rolls over its toes, further if the leg would fall short.)
            const heel0 = (l.fore ? 0.55 : 0.60) * clamp(g.heel, -0.6, 1.2) + (l.fore ? 0.22 : 0.30) * Math.max(0, psi) + 0.7 * g.joint * (l.fore ? 1.1 : 0.7) + dug, foot = (a) => mul(yaw, rx(a)); let h = heel0; const ankleAt = (a) => V.sub(at, turn(foot(a), rise)); if (V.len(V.sub(ankleAt(h), top)) > full && !(d && d.firm > 0.5)) { let a = 0, c = 1; for (let q = 0; q < 12; q++) { const m = (a + c) / 2; if (V.len(V.sub(ankleAt(heel0 + 0.9 * m), top)) > full) a = m; else c = m; } h = heel0 + 0.9 * c; }
            const leg = limb([REST(A), REST(J), REST(H)], { from: top, to: ankleAt(h), held: own, pole, slack: 0.03, soft: 0.95 }); if (leg.short > judge.short && g.down) { judge.short = leg.short; judge.when = t; judge.whose = L; }
            set(A, leg.upper, top); set(J, leg.lower, leg.knee); set(H, foot(h), leg.ankle); const ball = V.add(leg.ankle, turn(foot(h), rise)); set(F, d ? mul(yaw, rx(dug + 0.25 * d.firm)) : mul(yaw, rx(g.down ? 0 : 0.55 * g.fold - 0.25 * g.reach + 0.5 * g.joint)), ball);
            const bent = 1 - V.len(V.sub(leg.ankle, top)) / (l1 + l2); if (l.fore) load[`arm${k}`] = [l.side, 0.1, -0.3, 0.004 * bearing * smooth(-0.3, 0.4, psi) + 0.012 * clamp(bent) + 0.004 * strains(t)]; else load[`ham${k}`] = [l.side, 0.1, -0.3, 0.006 * bearing * smooth(-0.2, 0.5, psi) + 0.010 * clamp(bent) + 0.005 * strains(t)];
            if (bearing && !d) { const q = was[L]; if (q && Math.abs(q.at[0] - g.p[0]) + Math.abs(q.at[2] - g.p[2]) < 1e-9) judge.slip = Math.max(judge.slip, V.len(V.sub(q.ball, ball))); was[L] = { at: g.p, ball }; } else was[L] = null;
        }

        // What is loose on it: each held where its work or its breath puts it, by a spring, thrown by what carries it.
        const air = (breath(t) - 0.35) * breathDeep(t); for (const [k, s] of [['L', 1], ['R', -1]]) { load[`flank${k}`] = [s, -0.1, 0, 0.0052 * air]; load[`rib${k}`] = [s, 0.25, 0, 0.0038 * air]; load[`rump${k}`] = [0, 1, 0, 0]; } load.belly = [0, -1, 0, 0.0045 * air]; load.scruff = [0, 1, 0, 0]; load.dewlap = [0, -1, 0, 0.002 * air];
        for (const [n, up, , , , hz] of LOOSE) {
            const i = OF[n], u = OF[up], at = V.add(P[u], turn(R[u], V.sub(AT[i], AT[u]))), [x, y, z1, much] = load[n], want = V.mul(turn(R[u], V.unit([x, y, z1])), much), w = 2 * Math.PI * hz, fat = hz < 5, q = loose[n] ??= { o: want, v: [0, 0, 0], at, s: [0, 0, 0] }, speed = f ? V.mul(V.sub(at, q.at), RATE) : [0, 0, 0]; let push = f > 1 ? V.mul(V.sub(speed, q.s), -RATE * (fat ? 0.85 : 0.35)) : [0, 0, 0]; const hard = V.len(push), top = 22; if (hard > 1e-6) push = V.mul(push, top * Math.tanh(hard / top) / hard); q.at = at; q.s = speed;
            for (let k = 0; k < 4; k++) { const h = dt / 4; q.v = V.add(q.v, V.mul(V.add(V.add(V.mul(V.sub(want, q.o), w * w), V.mul(q.v, -2 * (fat ? 0.20 : 0.45) * w)), push), h)); q.o = V.add(q.o, V.mul(q.v, h)); } const far = V.len(q.o), most = fat ? 0.020 : 0.014, o = far > 1e-6 ? V.mul(q.o, most * Math.tanh(far / most) / far) : q.o; R[i] = R[u]; P[i] = V.add(at, o);
        }
        // Its tail: carried after it, late.
        { const [late, up] = turned(t), rump = R[OF.pelvis], side = 0.35 * (look(t) - late) + 0.10 * going(t) * Math.sin(2 * Math.PI * phase(t) - 1.0) + 0.05 * Math.sin(1.7 * t); hang('tail0', mul(rump, euler(-up, side + 0.3 * wag(t, 3.6), 0))); hang('tail1', mul(R[OF.tail0], euler(-0.35 * up, 0.8 * side + 0.5 * wag(t, 4.4), 0))); hang('tail2', mul(R[OF.tail1], euler(-0.25 * up, 0.7 * side + 0.5 * wag(t, 5.2), 0))); }

        for (let i = 0; i < B; i++) write(all, i, R[i], P[i], 16 * B * f);
        const c = P[OF.scruff], a = loose.scruff, v = a.s; coat.set([-0.16 * v[0] - 9 * (a.o[0]) + 0.28 * wag(t, 1.2), -0.10 * v[1] - 6 * a.o[1], -0.10 * v[2] - 8 * a.o[2]], 3 * f);
        nose.set(V.add(P[OF.head], turn(face, V.sub(NOSE, REST('head')))), 3 * f); mouth.set(V.add(P[OF.head], turn(face, V.sub(LIPS, REST('head')))), 3 * f); chestAt.set(P[OF.chest], 3 * f); void c;
    }
    console.log(`STAGE badger bent its neck ${Math.min(...lean).toFixed(2)} .. ${Math.max(...lean).toFixed(2)}`);
    return { count: N, bones: B, rate: RATE, all, coat, nose, mouth, chest: chestAt, judge };
}
void [EYE, NAMES, ONE, TAIL_END, swing, tilt];
