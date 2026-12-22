// A fox hunts a mouse under the snow. One act of 14.5 s, worked out whole at 120 a second: bake() -> its bones' matrices.
// It walks (each hind foot set in the print its fore foot left), stops on three legs, listens, gathers itself, leaps
// (in the air it only falls), goes in head first, rummages, comes out, shakes, and sees that it was watched.
import { MUSCLES, AT, UP, OF, TAIL_END, V, clamp, smooth } from './body.js';
export const LONG = 14.5, RATE = 120, G = 9.81;
const mul = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return o; };
const turn = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const euler = (x, y = 0, z = 0) => mul(ry(y), mul(rx(x), rz(z)));
/** The least turn that takes unit a to unit b. */
const swing = (a, b) => { const v = V.cross(a, b), c = V.dot(a, b), k = 1 / (1 + Math.max(c, -0.9999)); return [c + k * v[0] * v[0], k * v[0] * v[1] - v[2], k * v[0] * v[2] + v[1], k * v[0] * v[1] + v[2], c + k * v[1] * v[1], k * v[1] * v[2] - v[0], k * v[0] * v[2] - v[1], k * v[1] * v[2] + v[0], c + k * v[2] * v[2]]; };
/** Keys in time -> a smooth way through them that never overshoots (Fritsch-Carlson). */
function keys(...K) {
    const n = K.length, d = [], m = new Array(n).fill(0); for (let i = 0; i + 1 < n; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
    for (let i = 1; i + 1 < n; i++) if (d[i - 1] * d[i] > 0) { const a = K[i][0] - K[i - 1][0], b = K[i + 1][0] - K[i][0]; m[i] = 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); }
    return (t) => { if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u; return K[i][1] * (2 * u3 - 3 * u2 + 1) + K[i + 1][1] * (3 * u2 - 2 * u3) + h * (m[i] * (u3 - 2 * u2 + u) + m[i + 1] * (u3 - u2)); };
}

// ── The way its middle goes ──────────────────────────────────────────────────
const S = 0.40, DUTY = 0.68, SINK = -0.030;                 // its stride (m), the share of it a foot stands, how deep a paw goes in
const V0 = 0.58, SLOW = 1.9, STOP = 3.3, PHI0 = 4.59 - (V0 * SLOW + V0 * (STOP - SLOW) / 2) / S;
const phase = (t) => PHI0 + (t < SLOW ? V0 * t : t < STOP ? V0 * SLOW + V0 * ((t - SLOW) - (t - SLOW) ** 2 / (2 * (STOP - SLOW))) : V0 * (SLOW + STOP) / 2) / S;
const OFF = 6.56, VY = 3.5, VZ = 1.75, PUSH = 0.126, Y0 = 0.42, Z0 = 1.97;
export const HIT = OFF + (VY + Math.sqrt(VY * VY + 2 * G * (Y0 - 0.40))) / G, INTO = 0.113;
const ZH = Z0 + VZ * (HIT - OFF), VH = VY - G * (HIT - OFF), END = S * 4.59, YP = Y0 - VY * PUSH / 2, ZP = Z0 - VZ * PUSH / 2;
const yBefore = keys([0, 0.272], [1.8, 0.272], [3.3, 0.274], [4.9, 0.274], [5.5, 0.248], [6.0, 0.202], [6.2, 0.194], [OFF - PUSH, YP]), yAfter = keys([HIT + INTO, 0.40 + VH * INTO / 2], [7.55, 0.203], [7.8, 0.222], [8.3, 0.205], [8.75, 0.222], [9.2, 0.212], [9.7, 0.250], [10.2, 0.274], [10.5, 0.266], [11.7, 0.272], [LONG, 0.275]);
const zBefore = keys([STOP, END], [5.0, END], [5.9, END - 0.030], [6.2, END - 0.036], [OFF - PUSH, ZP]), zAfter = keys([HIT + INTO, ZH + VZ * INTO / 2], [7.8, ZH + 0.105], [8.4, ZH + 0.085], [8.8, ZH + 0.11], [9.2, ZH + 0.10], [10.0, ZH + 0.005], [LONG, ZH]);
function middle(t) {
    if (t < OFF - PUSH) return [0, yBefore(t), t < STOP ? S * phase(t) : zBefore(t)];
    if (t < OFF) { const s = t - (OFF - PUSH); return [0, YP + VY * s * s / (2 * PUSH), ZP + VZ * s * s / (2 * PUSH)]; }
    if (t < HIT) { const s = t - OFF; return [0, Y0 + VY * s - G * s * s / 2, Z0 + VZ * s]; }
    if (t < HIT + INTO) { const s = t - HIT, k = 1 - s / (2 * INTO); return [0, 0.40 + VH * s * k, ZH + VZ * s * k]; }
    return [0, yAfter(t), zAfter(t)];
}
const pitch = keys([0, 0], [3.3, 0.03], [5.5, 0.03], [6.0, 0.03], [6.2, -0.07], [6.40, -0.36], [OFF, -0.80], [6.68, -0.76], [6.95, 0.02], [HIT, 1.10], [HIT + INTO, 1.32], [7.55, 1.22], [7.76, 0.64], [7.95, 0.58], [9.2, 0.60], [9.7, 0.24], [10.2, 0], [LONG, 0]);
const flex = keys([0, 0], [4.9, 0.02], [6.0, 0.17], [6.3, 0.16], [OFF, -0.13], [6.72, 0.02], [6.95, 0.33], [HIT, 0.02], [7.5, -0.02], [7.8, 0.16], [9.2, 0.18], [10.2, 0], [LONG, 0]);
const neck = keys([0, 0.18], [1.6, 0.28], [3.3, 0.52], [3.9, 0.44], [4.9, 0.46], [6.0, 0.36], [6.3, 0.34], [OFF, 0.62], [6.95, 0.95], [HIT, 0.66], [7.8, 0.70], [9.2, 0.66], [9.75, 0.50], [10.3, 0.20], [11.7, 0.16], [12.2, 0.0], [LONG, 0.02]);
const nod = keys([0, 0.10], [1.6, 0.16], [3.3, 0.30], [4.9, 0.36], [6.0, 0.24], [6.3, 0.10], [OFF, 0.0], [6.95, 0.80], [HIT, 1.30], [7.6, 1.42], [7.95, 1.22], [8.3, 1.40], [8.7, 1.18], [9.2, 1.36], [9.7, 0.72], [10.15, 0.18], [10.45, 0.26], [11.7, 0.14], [12.15, 0.08], [LONG, 0.08]);
const look = keys([0, 0.10], [0.7, 0.22], [1.4, -0.10], [2.0, 0], [8.0, 0], [8.3, 0.22], [8.6, -0.20], [8.95, 0.16], [9.2, 0], [11.75, 0], [12.08, 1.12], [LONG, 1.14]);
const cock = keys([0, 0], [3.62, 0], [3.80, 0.40], [4.28, 0.40], [4.46, -0.33], [4.95, -0.33], [5.25, 0], [12.75, 0], [12.95, 0.27], [LONG, 0.27]);
const lift = keys([0, -0.72], [2.0, -0.62], [3.3, -0.42], [5.0, -0.40], [6.0, -0.30], [6.3, -0.42], [OFF, -0.25], [6.9, 0.25], [HIT, 0.45], [7.8, 0.75], [8.6, 0.60], [9.2, 0.70], [10.2, -0.55], [10.5, -0.30], [11.6, -0.60], [12.4, -0.88], [LONG, -0.90]);
const lean = keys([0, 0], [5.55, 0], [5.72, 0.09], [5.90, -0.09], [6.06, 0.07], [6.2, 0], [7.8, 0], [8.15, 0.15], [8.5, -0.14], [8.85, 0.12], [9.2, 0], [LONG, 0]);
// Its shake: from its head back to its tail.
const SHAKE = [10.52, 11.62], shook = (t) => { const u = clamp((t - SHAKE[0]) / (SHAKE[1] - SHAKE[0])); return Math.pow(Math.sin(Math.PI * u), 0.7) * (1 - 0.3 * u); }, wag = (t, late) => shook(t - late * 0.02) * Math.sin(2 * Math.PI * 6.0 * (t - SHAKE[0]) - late);
export const shaking = (t) => shook(t) * Math.sin(2 * Math.PI * 6.0 * (t - SHAKE[0]) - 0.6);
const DART = [[0, 0.02, 0], [0.45, 0.16, -0.05], [1.2, -0.12, -0.04], [1.75, 0.0, -0.10], [3.5, 0.05, -0.12], [4.1, -0.07, -0.10], [4.4, 0.04, -0.14], [5.1, 0, -0.12], [10.3, 0.05, 0], [11.60, 0.30, 0.02], [11.95, 0.10, 0.02], [12.15, 0.0, 0.02], [12.9, 0.03, 0.03], [13.3, -0.02, 0.01], [14.0, 0.02, 0.02]];
const gaze = (t, k) => { let i = 0; while (i + 1 < DART.length && DART[i + 1][0] <= t) i++; const u = smooth(0, 0.045, t - DART[i][0]), a = DART[Math.max(0, i - 1)][k]; return a + (DART[i][k] - a) * u; };
// Its ears: turned out (+), laid back (+). Each goes its own way as it listens.
const earOut = [keys([0, 0.25], [1.0, 0.5], [1.15, 0.05], [3.3, -0.12], [4.05, -0.12], [4.15, 0.42], [4.3, -0.15], [LONG - 1.0, 0.1], [LONG - 0.92, 0.75], [LONG - 0.75, 0.1], [LONG, 0.1]), keys([0, 0.1], [1.7, 0.1], [1.85, 0.6], [2.2, 0.1], [3.4, -0.15], [4.7, -0.15], [4.78, 0.35], [4.95, -0.15], [LONG, 0.05])];
const earBack = keys([0, 0.10], [3.2, 0.05], [3.5, -0.16], [5.9, -0.16], [6.4, 0.25], [6.8, 0.1], [HIT - 0.1, 0.75], [9.6, 0.85], [10.1, 0.15], [11.7, 0.0], [12.1, -0.12], [LONG, -0.10]);
const shut = (t) => { let s = smooth(HIT - 0.07, HIT - 0.01, t) * (1 - smooth(9.95, 10.15, t)); for (const b of [0.9, 2.6, 5.3, 12.55, 13.7]) s = Math.max(s, 1 - Math.abs(clamp((t - b) / 0.075, -1, 1))); return Math.max(s, 0.85 * Math.min(1, 2 * shook(t))); };

// ── Its feet ─────────────────────────────────────────────────────────────────
const LEGS = [['HL', 0, 1, -0.156], ['FL', 0.25, 1, 0.166], ['HR', 0.5, -1, -0.156], ['FR', 0.75, -1, 0.166]].map(([name, at, side, z]) => ({ name, at, side, z, fore: name[0] === 'F' }));
const timeOf = (phi) => { let a = 0, b = STOP; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (phase(m) < phi) a = m; else b = m; } return a; };
// Steps after its stop, then after its leap: [lifts, lands, z, y, how high].
const LATER = { FR: [[5.0, 5.38, 2.085, SINK, 0.0]], FL: [], HL: [[5.42, 5.66, 1.765, SINK, 0.035]], HR: [[5.70, 5.86, 1.772, SINK, 0.018]] };
const DOWN = { FL: [[HIT + 0.02, 3.49, -0.17]], FR: [[HIT + 0.02, 3.52, -0.18]], HL: [[7.70, 3.105, SINK - 0.02]], HR: [[7.77, 3.055, SINK - 0.02]] };
const AFTER = { FL: [[8.10, 8.22, 3.47, -0.17, 0.03], [8.42, 8.54, 3.50, -0.18, 0.03], [9.30, 9.50, 3.40, -0.045, 0.06]], FR: [[8.26, 8.38, 3.50, -0.18, 0.03], [8.60, 8.72, 3.47, -0.17, 0.03], [9.46, 9.66, 3.385, -0.045, 0.06]], HL: [[9.90, 10.10, 3.085, SINK, 0.03]], HR: [[10.05, 10.24, 3.050, SINK, 0.03]] };
const inAir = { fore: keys([OFF - 0.24, 0], [OFF - 0.10, 1], [HIT - 0.02, 1], [HIT + 0.05, 0]), HL: keys([OFF - 0.01, 0], [OFF + 0.17, 1], [7.56, 1], [7.70, 0]), HR: keys([OFF - 0.005, 0], [OFF + 0.18, 1], [7.63, 1], [7.77, 0]) };
// In the air: where each foot is from its shoulder or hip, in its trunk's own frame (up, ahead), and how folded.
const AIR = { foreY: keys([6.3, -0.20], [OFF, -0.120], [6.80, -0.115], [7.02, -0.17], [HIT, -0.135]), foreZ: keys([6.3, 0.06], [OFF, 0.085], [6.80, 0.055], [7.02, 0.12], [HIT, 0.205]), foreFold: keys([6.3, 0], [OFF, 1.0], [6.82, 1.15], [7.05, 0.5], [HIT, 0]),
    hindY: keys([OFF, -0.21], [6.78, -0.20], [6.98, -0.212], [HIT, -0.20], [7.7, -0.24]), hindZ: keys([OFF, -0.27], [6.78, -0.22], [6.98, -0.020], [HIT, -0.215], [7.45, -0.22], [7.7, -0.06]), hindFold: keys([OFF, 0.3], [6.98, 0.6], [HIT, 0.4], [7.7, 0.1]) };
/** Where a foot is set, as the world has it: { at, fold (0 standing), down }. */
function trod(leg, t) {
    const x = 0.030 * leg.side, place = (k) => S * (k + leg.at + DUTY / 2) + leg.z;
    const step = (from, to, u, high) => { const e = u * u * (3 - 2 * u); return { at: [x * (1 + 0.25 * Math.sin(Math.PI * u)), from[1] + (to[1] - from[1]) * e + high * Math.sin(Math.PI * Math.pow(u, 0.85)), from[0] + (to[0] - from[0]) * e], fold: Math.sin(Math.PI * Math.min(1, u * 1.15)) * Math.min(1, high / 0.05), down: false }; };
    const phi = phase(Math.min(t, STOP)) - leg.at, k = Math.floor(phi), f = phi - k;
    if (t < 6.9) {
        let was = f < DUTY ? { at: [x, SINK, place(k)], fold: 0, down: true } : step([place(k), SINK], [place(k + 1), SINK], (f - DUTY) / (1 - DUTY), leg.fore ? 0.075 : 0.060);
        for (const [a, b, z, y, high] of LATER[leg.name]) { if (t >= b) was = { at: [x, y, z], fold: 0, down: true }; else if (t > a) { const u = (t - a) / (b - a), s = step([was.at[2], was.at[1]], [z, y], u, high); was = { ...s, fold: was.fold * (1 - u * u) + s.fold }; } }
        return was;
    }
    const [[, z0, y0]] = DOWN[leg.name]; let was = { at: [x * 1.15, y0, z0], fold: 0, down: true };
    for (const [a, b, z, y, high] of AFTER[leg.name]) { if (t >= b) was = { at: [x * 1.15, y, z], fold: 0, down: true }; else if (t > a) was = step([was.at[2], was.at[1]], [z, y], (t - a) / (b - a), high); }
    return was;
}
/** Every print it leaves: { t, x, z, deep }. */
export const prints = (() => { const L = []; for (const leg of LEGS) { const x = 0.030 * leg.side; for (let k = -1; k < 5; k++) { const lands = k + leg.at; if (lands <= phase(STOP)) L.push({ t: lands < PHI0 ? -1 : timeOf(lands), x, z: S * (lands + DUTY / 2) + leg.z, y: SINK, fore: leg.fore }); }
    for (const [, b, z, y] of LATER[leg.name]) L.push({ t: b, x, z, y, fore: leg.fore }); for (const [t, z, y] of DOWN[leg.name]) if (!leg.fore) L.push({ t, x: x * 1.15, z, y, fore: false }); for (const [, b, z, y] of AFTER[leg.name]) if (b > 9) L.push({ t: b, x: x * 1.15, z, y, fore: leg.fore }); } return L; })();
export const PLUNGE = { t: HIT, z: 3.45 };

const REST = (n) => AT[OF[n]], long = (a, b) => V.len(V.sub(AT[OF[b]], AT[OF[a]])), way = (a, b) => V.unit(V.sub(AT[OF[b]], AT[OF[a]]));

export function bake() {
    const N = Math.ceil(LONG * RATE) + 1, B = AT.length, all = new Float32Array(16 * B * N), coat = new Float32Array(3 * N), nose = new Float32Array(3 * N), chestAt = new Float32Array(3 * N), dt = 1 / RATE;
    const R = new Array(B), P = new Array(B), judge = { short: 0, when: 0, whose: '', slip: 0, planted: 0 }, was = {};
    let tail = null, before = null; const ways = [], loose = {}, load = {};
    const set = (name, r, p) => { const i = OF[name]; R[i] = r; P[i] = p; };
    const hang = (name, r) => { const i = OF[name], u = UP[i]; R[i] = r; P[i] = V.add(P[u], turn(R[u], V.sub(AT[i], AT[u]))); };
    for (let f = 0; f < N; f++) {
        const t = f * dt, phi = phase(Math.min(t, STOP)), go = clamp((STOP - t) / 0.9), w = 2 * Math.PI * phi, breath = 0.0022 * Math.sin(2 * Math.PI * (t > 9.5 ? 1.15 : 0.55) * t) * (1 - smooth(OFF - 0.3, OFF, t) * (1 - smooth(7.8, 8.2, t)));
        const M = middle(t); M[1] += go * 0.0045 * Math.cos(2 * w + 0.9) + breath; M[0] += go * 0.006 * Math.sin(w + 0.6) + 0.10 * lean(t);
        const p = pitch(t) + go * 0.012 * Math.sin(2 * w), x = flex(t);
        const root = euler(p, 0.35 * lean(t), 0.17 * wag(t, 1.5)); set('mid', root, M);
        hang('pelvis', mul(root, euler(-x, -go * 0.055 * Math.cos(w) - 1.0 * lean(t), go * 0.050 * Math.sin(w + 0.4) + 0.10 * wag(t, 2.3) + 0.5 * lean(t))));
        hang('chest', mul(root, euler(x, go * 0.045 * Math.cos(w - 1.3) + 0.5 * lean(t), -go * 0.035 * Math.sin(w - 0.9) + 0.16 * wag(t, 0.8))));
        const chest = R[OF.chest], n = neck(t), yaw = look(t);
        const face = mul(ry(yaw), mul(rx(nod(t) + go * 0.02 * Math.sin(2 * w + 1.2)), rz(cock(t) + 0.62 * wag(t, 0))));
        hang('neck0', mul(ry(0.28 * yaw), mul(chest, euler(n * 0.75, 0, 0.12 * wag(t, 0.5))))); hang('neck1', mul(ry(0.62 * yaw), mul(chest, euler(n * 1.1, 0, 0.30 * wag(t, 0.3) + 0.25 * cock(t))))); hang('head', face);
        for (const [i, s] of [[0, 1], [1, -1]]) hang(i ? 'earR' : 'earL', mul(face, euler(-earBack(t), s * earOut[i](t), s * -0.25 * earBack(t) + 0.7 * wag(t, 1.4 + 0.5 * i))));
        for (const n of ['eyeL', 'eyeR']) hang(n, mul(face, euler(-gaze(t, 2), gaze(t, 1), 0)));
        const lids = shut(t); for (const [n, s] of [['lidL', 1], ['lidR', -1]]) { const out = V.unit([0.74 * s, 0, -0.66]), q = (a) => { const c = Math.cos(a), k = Math.sin(a), [X, Y, Z] = V.mul(out, s); return [c + X * X * (1 - c), X * Y * (1 - c) - Z * k, X * Z * (1 - c) + Y * k, Y * X * (1 - c) + Z * k, c + Y * Y * (1 - c), Y * Z * (1 - c) - X * k, Z * X * (1 - c) - Y * k, Z * Y * (1 - c) + X * k, c + Z * Z * (1 - c)]; };
            hang(`${n}U`, mul(face, q(0.66 * lids - 0.03 * smooth(3.3, 3.6, t)))); hang(`${n}D`, mul(face, q(-0.30 * lids))); }

        // Its legs, each bent to reach its foot.
        for (const leg of LEGS) {
            const L = leg.name, g = trod(leg, t), up = leg.fore ? R[OF.chest] : R[OF.pelvis], air = clamp(leg.fore ? inAir.fore(t) : inAir[L](t));
            let hip = V.add(P[UP[OF[`${L}0`]]], turn(up, V.sub(REST(`${L}0`), AT[UP[OF[`${L}0`]]]))), at = g.at, fold = g.fold, top = `${L}0`;
            const own = leg.fore ? V.add(hip, turn(up, V.sub(REST(`${L}1`), REST(`${L}0`)))) : hip;
            if (air > 0) { const late = (leg.side > 0 ? 0 : 0.018), a = V.add(own, turn(up, leg.fore ? [0.004 * leg.side, AIR.foreY(t - late), AIR.foreZ(t - late)] : [0.008 * leg.side, AIR.hindY(t - late), AIR.hindZ(t - late)])); at = V.mix(at, a, air); fold = fold * (1 - air) + air * (leg.fore ? AIR.foreFold(t - late) : AIR.hindFold(t - late)); }
            // How the leg leans: its hip or shoulder ahead of its foot, +.
            const d = V.sub(own, at), psi = Math.atan2(d[2], Math.max(0.02, d[1])), trunk = p + (leg.fore ? x : -x);
            let upper = `${L}0`, mid = `${L}1`, low = `${L}2`, toe = `${L}3`;
            if (leg.fore) { const blade = mul(up, rx(clamp((0.45 + 0.27 * go) * psi * (1 - air) + 0.45 * air * -0.5, -0.32 - 0.12 * go, 0.38 + 0.08 * go))); set(top, blade, hip); hip = V.add(hip, turn(blade, V.sub(REST(`${L}1`), REST(top)))); upper = `${L}1`; mid = `${L}2`; low = `${L}3`; toe = `${L}4`; }
            const foot = (leg.fore ? -0.20 + 0.50 * psi + 1.9 * Math.max(0, psi) ** 2 : -0.27 + 0.85 * psi) * (1 - air) + air * (psi + (leg.fore ? 0.0 : -0.25)) + (leg.fore ? 0.95 : 0.55) * fold, rise = long(low, toe);
            let ankle = V.add(at, [0, rise * Math.cos(foot), rise * Math.sin(foot)]);
            const l1 = long(upper, mid), l2 = long(mid, low);
            // (Where its leg would fall short of its foot, it rolls over its toes toward its shoulder or hip, by just what it lacks.)
            if (air < 1 && V.len(V.sub(ankle, hip)) > (l1 + l2) * 0.985) { const q = V.sub(hip, at), full = Math.atan2(q[2], q[1]); let a = 0, b = 1; for (let k = 0; k < 14; k++) { const m = (a + b) / 2, f1 = foot + (full - foot) * m, p1 = V.add(at, [0, rise * Math.cos(f1), rise * Math.sin(f1)]); if (V.len(V.sub(p1, hip)) > (l1 + l2) * 0.985) a = m; else b = m; } const f1 = foot + (full - foot) * b * (1 - air); ankle = V.add(at, [0, rise * Math.cos(f1), rise * Math.sin(f1)]); }
            let to = V.sub(ankle, hip), far = V.len(to); const most = (l1 + l2) * 0.992;
            if (far > most) { const short = far - most; if (g.down && air < 0.01) { if (short > judge.short) { judge.short = short; judge.when = t; judge.whose = L; } } ankle = V.add(hip, V.mul(to, most / far)); to = V.sub(ankle, hip); far = most; }
            const least = Math.sqrt(l1 * l1 + l2 * l2 - 2 * l1 * l2 * Math.cos(leg.fore ? 0.90 : 0.84)); if (far < least && air > 0) { const by = far + (least - far) * smooth(0, 0.3, air); ankle = V.add(hip, V.mul(to, by / far)); at = V.add(at, V.mul(to, by / far - 1)); to = V.sub(ankle, hip); far = by; }
            const a = (l1 * l1 - l2 * l2 + far * far) / (2 * far), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), e = V.mul(to, 1 / far), own_ = [up[0] * e[0] + up[3] * e[1] + up[6] * e[2], up[1] * e[0] + up[4] * e[1] + up[7] * e[2], up[2] * e[0] + up[5] * e[1] + up[8] * e[2]], way1 = leg.fore ? 1 : -1, pole = turn(up, [(leg.fore ? 0.18 : 0.44) * leg.side, -way1 * own_[2], way1 * own_[1]]), b = V.unit(V.sub(pole, V.mul(e, V.dot(pole, e)))), knee = V.add(hip, V.add(V.mul(e, a), V.mul(b, h)));
            const seg = (from, a, b) => mul(swing(turn(up, way(from[0], from[1])), V.unit(V.sub(b, a))), up);
            set(upper, seg([upper, mid], hip, knee), hip); set(mid, seg([mid, low], knee, ankle), knee);
            const ball = V.add(ankle, V.mul(V.unit(V.sub(at, ankle)), rise)); set(low, seg([low, toe], ankle, ball), ankle);
            set(toe, rx((1 - air) * 0.75 * fold + air * (trunk + (leg.fore ? 0.55 + 0.5 * fold : 1.0))), ball);
            // How hard it works: a leg that stands bears it, most as it passes under; the thigh as it drives back.
            { const bears = g.down ? 1 - air : 0, k = leg.side > 0 ? 'L' : 'R', shut = 1 - (far - 0.12) / (l1 + l2 - 0.12); if (leg.fore) { load[`blade${k}`] = [0.10 * leg.side, 1, 0, 0.0085 * bears * Math.max(0, 1 - (psi / 0.55) ** 2) - 0.0015]; load[`arm${k}`] = [leg.side, 0, -0.2, 0.0045 * bears * smooth(-0.3, 0.3, psi) + 0.0060 * clamp(shut * 1.6)]; } else load[`haunch${k}`] = [leg.side, 0.1, 0.1, 0.0060 * bears * smooth(-0.25, 0.35, psi) + 0.0065 * clamp(shut * 1.4)]; }
            if (g.down && air < 0.01) { const k = was[L]; if (k && V.len(V.sub(k.at, at)) < 1e-9) { judge.slip = Math.max(judge.slip, V.len(V.sub(k.ball, ball))); judge.planted++; } was[L] = { at, ball }; } else was[L] = null;
        }

        // Its muscles and its belly: each held where its work puts it, by a spring, and thrown by what carries it.
        for (const s of ['L', 'R']) load[`rib${s}`] = [s === 'L' ? 1 : -1, 0.15, 0, 0.0018 + breath * (t > 9.5 ? 1.5 : 0.9)]; load.belly = [0, -1, 0, 0.001 + 0.7 * breath];
        for (const [n, up] of MUSCLES) { const i = OF[n], u = OF[up], at = V.add(P[u], turn(R[u], V.sub(AT[i], AT[u]))), [x0, y0, z0, much] = load[n], want = V.mul(turn(R[u], V.unit([x0, y0, z0])), much), soft = n === 'belly' ? 26 : /^(rib|blade)/.test(n) ? 60 : 38, q = loose[n] ??= { o: want, v: [0, 0, 0], at, w: [0, 0, 0] };
            const speed = f ? V.mul(V.sub(at, q.at), RATE) : [0, 0, 0]; let push = f > 1 ? V.mul(V.sub(speed, q.w), -RATE * 0.45) : [0, 0, 0]; const hard = V.len(push); if (hard > 14) push = V.mul(push, 14 / hard); q.at = at; q.w = speed;
            for (let k = 0; k < 4; k++) { const h = dt / 4; q.v = V.add(q.v, V.mul(V.add(V.add(V.mul(V.sub(want, q.o), soft * soft), V.mul(q.v, -2 * 0.42 * soft)), push), h)); q.o = V.add(q.o, V.mul(q.v, h)); }
            const far = V.len(q.o), o = far > 0.014 ? V.mul(q.o, 0.014 / far) : q.o; R[i] = R[u]; P[i] = V.add(at, o); }

        // Its brush: six links that follow where it holds them, late, and heavy.
        const rp = R[OF.pelvis], wantAt = [V.add(P[OF.pelvis], turn(rp, V.sub(REST('tail0'), REST('pelvis'))))]; let hold = mul(rp, euler(lift(t), 0, 0)); const sway = 0.10 * go * Math.sin(w - 0.8) + (t > 7.7 && t < 9.6 ? 0.42 * Math.sin(5.2 * t) : 0) + 0.10 * Math.sin(1.3 * t) + 0.8 * wag(t, 3.2);
        for (let i = 0; i < 6; i++) { hold = mul(hold, euler(i ? 0.10 : 0, (i ? 0.22 : 0.45) * sway, 0)); const d = V.sub(i < 5 ? AT[OF.tail0 + i + 1] : TAIL_END, AT[OF.tail0 + i]); wantAt.push(V.add(wantAt[i], turn(hold, d))); }
        if (!tail) tail = wantAt.map((q) => ({ p: q, v: [0, 0, 0] }));
        tail[0].p = wantAt[0];
        for (let s = 0; s < 4; s++) { const h = dt / 4; for (let i = 1; i < 7; i++) { const q = tail[i], k = (15 - 1.1 * i) ** 2, c = 2 * 0.42 * Math.sqrt(k), root = tail[i - 1]; // (each link held toward where it would lie from the one before)
            const aim = V.add(root.p, V.sub(wantAt[i], wantAt[i - 1])), acc = V.sub(V.mul(V.sub(aim, q.p), k), V.mul(q.v, c)); acc[1] -= 1.5; q.v = V.add(q.v, V.mul(acc, h)); let to = V.add(q.p, V.mul(q.v, h)); { const want = V.unit(V.sub(aim, root.p)), is = V.unit(V.sub(to, root.p)), c0 = V.dot(want, is); if (c0 < 0.80) { const side = V.unit(V.sub(is, V.mul(want, c0))); to = V.add(root.p, V.add(V.mul(want, 0.80), V.mul(side, 0.60))); } } { const line = i > 1 ? V.unit(V.sub(root.p, tail[i - 2].p)) : V.unit(turn(rp, V.sub(AT[OF.tail1], AT[OF.tail0]))), is = V.unit(V.sub(to, root.p)), c0 = V.dot(line, is), most = i > 1 ? 0.46 : 0.85, bent = Math.acos(clamp(c0, -1, 1)), free = 0.45 * most; if (bent > free) { const b = free + (most - free) * Math.tanh((bent - free) / (most - free)), side = V.unit(V.sub(is, V.mul(line, c0))); to = V.add(root.p, V.add(V.mul(line, Math.cos(b)), V.mul(side, Math.sin(b)))); } } const l = V.len(V.sub(wantAt[i], wantAt[i - 1])); to = V.add(root.p, V.mul(V.unit(V.sub(to, root.p)), l)); if (to[1] < 0.045) to[1] = 0.045; q.v = V.mul(V.sub(to, q.p), 1 / h); q.p = to; } }
        // (Its links' ways are kept, and eased over a few hundredths of a second once all are known.)
        ways.push({ rp, at: tail[0].p, d: Array.from({ length: 6 }, (_, i) => V.unit(V.sub(tail[i + 1].p, tail[i].p))) });
        for (let i = 0, held = rp; i < 6; i++) { const d = V.unit(V.sub(i < 5 ? AT[OF.tail0 + i + 1] : TAIL_END, AT[OF.tail0 + i])); held = mul(swing(turn(held, d), V.unit(V.sub(tail[i + 1].p, tail[i].p))), held); set(`tail${i}`, held, tail[i].p); }

        for (let i = 0; i < B; i++) { const r = R[i], c = V.sub(P[i], turn(r, AT[i])), o = 16 * (B * f + i); for (let a = 0; a < 3; a++) { all[o + 4 * a] = r[a]; all[o + 4 * a + 1] = r[3 + a]; all[o + 4 * a + 2] = r[6 + a]; all[o + 12 + a] = c[a]; } all[o + 15] = 1; }
        // Its coat streams from the way it goes, and is thrown out as it shakes.
        const C = P[OF.chest], v = before ? V.mul(V.sub(C, before), RATE) : [0, 0, 0]; before = C; coat.set([-0.10 * v[0] + 0.62 * wag(t, 1.2), -0.10 * v[1], -0.10 * v[2]], 3 * f);
        nose.set(V.add(P[OF.head], turn(R[OF.head], V.sub([0, 0.415, 0.394], REST('head')))), 3 * f); chestAt.set(C, 3 * f);
    }
    for (let f = 0; f < N; f++) { let held = ways[f].rp, from = ways[f].at;
        for (let i = 0; i < 6; i++) { let to = [0, 0, 0]; for (let k = -9; k <= 9; k++) to = V.add(to, V.mul(ways[clamp(f + k, 0, N - 1)].d[i], Math.exp(-k * k / 24))); to = V.unit(to);
            const b = OF.tail0 + i, rest = V.sub(i < 5 ? AT[b + 1] : TAIL_END, AT[b]); held = mul(swing(turn(held, V.unit(rest)), to), held); const c = V.sub(from, turn(held, AT[b])), o = 16 * (B * f + b);
            for (let a = 0; a < 3; a++) { all[o + 4 * a] = held[a]; all[o + 4 * a + 1] = held[3 + a]; all[o + 4 * a + 2] = held[6 + a]; all[o + 12 + a] = c[a]; } from = V.add(from, turn(held, rest)); } }
    return { count: N, bones: B, all, coat, nose, chest: chestAt, judge };
}
