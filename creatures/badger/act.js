// What happens, and when, told once for its motion, its place, its sound and its film. It wants what lies under a flat
// stone; the stone is heavier than it is. Metres, seconds. The stone lies from z = 0 (its near edge) to z = DEEP, and is
// turned over about its far edge.
import { V, clamp, smooth, keys } from '../../bodies/vec.js';
import { footfalls } from '../../motion/weight.js';
export const LONG = 34, G = 9.81;
export const STONE = { deep: 0.28, wide: 0.42, thick: 0.095, sunk: 0.018 };
export const T = { stop: 5.5, hears: 7.75, digs: 8.85, dug: 12.35, under: 13.0, slips: 15.95, shakes: 16.75, looks: 18.3, again: 20.0, heaves: 20.7, shoves: 23.55, over: 24.10, finds: 26.1, takes: 28.14, chews: 28.75, licks: 32.0, sees: 32.75 };

// ── The stone ────────────────────────────────────────────────────────────────
const TIPS = Math.PI / 2 - Math.atan2(STONE.thick / 2, STONE.deep / 2), ARM = Math.hypot(STONE.thick, STONE.deep) / 2, PULL = G * ARM / (ARM * ARM + (STONE.deep ** 2 + STONE.thick ** 2) / 12);
/** Let go of at `turned`, turning at `speed`: how it goes on from there by its own weight, a knock and a small rebound where it comes down. */
const falls = (turned, speed, least, most, give) => { const dt = 1 / 2000, L = [turned]; let a = turned, v = speed, hit = 0; for (let i = 0; i < 3000; i++) { v += PULL * Math.sin(a - TIPS) * dt; a += v * dt; if (a < least) { a = least; v = -v * give; hit ||= i * dt; } if (a > most) { a = most; v = -v * give; hit ||= i * dt; } L.push(a); } return { hit, at: (s) => L[Math.round(clamp(s * 2000, 0, 3000))] }; };
const strain = (t) => 0.0035 * Math.sin(47 * t) + 0.0025 * Math.sin(61 * t + 1);
const first = keys([T.under + 0.15, 0], [13.75, 0.035], [14.15, 0.040], [14.9, 0.150], [15.25, 0.165], [15.6, 0.205], [T.slips, 0.215]), second = keys([T.heaves, 0], [21.12, 0.105], [21.36, 0.052], [21.52, 0.056], [22.02, 0.330], [22.28, 0.245], [22.46, 0.255], [22.98, 0.660], [23.20, 0.590], [23.36, 0.610], [T.over, 1.28]);    // (four heaves; after each it slips back some way)
const back = falls(first(T.slips), 0, 0, 9, 0.16), on = falls(1.28, 1.15, -9, Math.PI - 0.015, 0.13);
/** How far the stone is turned (rad), and when it comes down: the first time back in its bed, then on its back. */
export const tilt = (t) => (t < T.slips ? first(t) + strain(t) * smooth(13.3, 14, t) * smooth(T.slips, T.slips - 0.1, t) : t < T.heaves ? back.at(t - T.slips) : t < T.over ? second(t) + strain(t) * smooth(T.heaves, 21.2, t) * smooth(23.6, 23.2, t) : on.at(t - T.over));
export const THUD = [T.slips + back.hit, T.over + on.hit];
/** Where the stone stands then, for its own far lower edge as its middle: it goes over that edge until it is upright, and from there over the next, out of its bed onto the leaves. */
export const lies = (t) => { const a = tilt(t); if (a <= Math.PI / 2) return [0, -STONE.sunk, STONE.deep]; return [0, -STONE.sunk + (STONE.sunk - 0.003) * smooth(Math.PI / 2, 2.6, a) - STONE.thick * Math.cos(a), STONE.deep + STONE.thick - STONE.thick * Math.sin(a)]; };
/** A place of its underside `s` from its far edge (and x), in the world; and which way that side faces. */
export const under = (t, s, x = 0) => { const a = tilt(t); return [x, -STONE.sunk + s * Math.sin(a), STONE.deep - s * Math.cos(a)]; }, faces = (t) => { const a = tilt(t); return [0, -Math.cos(a), -Math.sin(a)]; };
const ALONG = keys([20, 0.266], [21.6, 0.264], [22.4, 0.256], [23.2, 0.250], [24.2, 0.254]);
/** Where the middle of its nose is as it bears on it: no more than its nose under the edge at first, further in as it goes up. How firmly (0..1). */
export const bears = (t) => ({ at: V.add(under(t, ALONG(t)), V.mul(faces(t), 0.0105)), firm: Math.max(smooth(T.under - 0.05, T.under + 0.25, t) * smooth(T.slips + 0.02, T.slips - 0.01, t), smooth(T.heaves - 0.35, T.heaves, t) * smooth(T.over + 0.10, T.over - 0.05, t)) });

// ── Its feet ─────────────────────────────────────────────────────────────────
export const STRIDE = 0.41, DUTY = 0.66, ZSTOP = -0.475;
const PACE = (t) => 0.50 * (1 - smooth(3.7, T.stop, t)) * (1 - 0.10 * Math.exp(-(((t - 2.3) / 0.5) ** 2))), N = 1200, went = [0]; for (let i = 1; i <= N; i++) went.push(went[i - 1] + PACE((i - 0.5) / N * T.stop) * T.stop / N);
/** How far its middle has gone, z; where it is in its stride (cycles). */
export const gone = (t) => { const f = clamp(t / T.stop) * N, i = Math.min(N - 1, Math.floor(f)); return ZSTOP - went[N] + went[i] + (f - i) * (went[i + 1] - went[i]); };
const PHI = 6.36, phase0 = (z) => PHI + (z - ZSTOP) / STRIDE; export const phase = (t) => phase0(gone(t)), going = (t) => smooth(0.02, 0.30, t < T.stop ? PACE(t) : 0);
const when = (phi) => { let a = 0, b = T.stop; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (phase(m) < phi) a = m; else b = m; } return a; };
export const LEGS = [{ n: 0, at: 0, side: 1, fore: false, x: 0.066, z: -0.150 }, { n: 1, at: 0.23, side: 1, fore: true, x: 0.060, z: 0.142 }, { n: 2, at: 0.5, side: -1, fore: false, x: 0.066, z: -0.150 }, { n: 3, at: 0.73, side: -1, fore: true, x: 0.060, z: 0.142 }];
/** Its claws in the earth: { leg, t: when they strike, side }. Each is lifted 0.15 before and down again 0.21 after, so that one of them always stands. */
export const STROKES = []; for (let i = 0, t = T.digs + 0.25; i < 9; i++) { const n = i % 2 ? 3 : 1; STROKES.push({ leg: n, t, side: n === 1 ? 1 : -1 }); t += i === 4 ? 0.52 : 0.335 + 0.02 * Math.sin(3 * i); }
const START = {}, MOVES = [];
for (const l of LEGS) { const place = (k) => STRIDE * (k + l.at + DUTY / 2 - PHI) + ZSTOP + l.z, x = l.x * l.side, k0 = Math.floor(phase(0) - l.at), f0 = phase(0) - l.at - k0, turned = 0.10 * l.side; let k = k0; if (f0 >= DUTY) k++; START[l.n] = [x, place(k), turned]; for (;; k++) { const lift = k + l.at + DUTY, land = k + 1 + l.at; if (land > phase(T.stop) - 0.02) break; MOVES.push({ foot: l.n, lift: when(lift), land: when(land), to: [x, place(k + 1), turned], high: l.fore ? 0.034 : 0.026 }); } l.last = place(k); }
// Then its few steps by themselves: [foot, lifts, lands, x, z, how high].
const STEPS = [[2, 5.62, 5.98, -0.074, -0.640, 0.022], [3, 6.35, 6.70, -0.070, -0.315, 0.030], [0, 7.10, 7.45, 0.078, -0.615, 0.022], [1, 8.10, 8.45, 0.070, -0.300, 0.030], [0, 12.42, 12.72, 0.084, -0.575, 0.022], [2, 12.80, 13.08, -0.082, -0.590, 0.022],
    [1, 16.10, 16.36, 0.082, -0.335, 0.030], [2, 16.28, 16.56, -0.080, -0.665, 0.028], [0, 16.68, 16.94, 0.084, -0.650, 0.022], [3, 16.38, 16.66, -0.078, -0.372, 0.030], [3, 18.95, 19.28, -0.080, -0.290, 0.030], [1, 19.42, 19.74, 0.084, -0.275, 0.030], [0, 19.80, 20.12, 0.088, -0.560, 0.022], [2, 20.18, 20.48, -0.086, -0.575, 0.022],
    [0, 21.13, 21.40, 0.090, -0.586, 0.008], [2, 21.60, 21.98, -0.084, -0.470, 0.022], [2, 22.05, 22.30, -0.086, -0.496, 0.008], [1, 22.22, 22.55, 0.086, -0.170, 0.030], [0, 22.70, 23.02, 0.086, -0.400, 0.022], [3, 23.06, 23.36, -0.084, -0.115, 0.030], [2, 23.42, 23.74, -0.084, -0.360, 0.022], [1, 24.26, 24.54, 0.088, -0.020, 0.034], [3, 24.62, 24.90, -0.088, -0.035, 0.030], [0, 25.46, 25.80, 0.080, -0.325, 0.022]];
for (const [foot, lift, land, x, z, high] of STEPS) MOVES.push({ foot, lift, land, to: [x, z, 0.12 * Math.sign(x)], high });
for (const s of STROKES) MOVES.push({ foot: s.leg, lift: s.t - 0.15, land: s.t + 0.21, to: [0.074 * s.side, -0.225, 0.16 * s.side], high: 0.03, dig: true });
export const FEET = footfalls(START, MOVES, LONG);
/** Each time a foot comes down: { t, leg, x, z, fore, hard }. */
export const FALLS = MOVES.map((m) => ({ t: m.land, leg: m.foot, x: m.to[0], z: m.to[1], fore: m.foot % 2 === 1, dig: !!m.dig })).sort((a, b) => a.t - b.t);

/** How much of the grub is out of its mouth, from its head end (1: all; 0: none): held near its tail, then in at three bites. */
export const OUT = keys([28.93, 0.84], [29.06, 0.60], [29.28, 0.62], [29.42, 0.32], [29.66, 0.34], [29.80, -0.02]);
/** A fore paw as it digs: { p, down: how far its toes point down (rad), firm } or null. */
const DIG = { at: keys, y: keys([-0.15, 0.015], [-0.075, 0.066], [0, 0.004], [0.030, -0.022], [0.085, -0.028], [0.13, 0.002], [0.165, 0.026], [0.21, 0.015]), z: keys([-0.15, -0.225], [-0.065, -0.135], [0, -0.092], [0.030, -0.097], [0.085, -0.155], [0.13, -0.225], [0.165, -0.247], [0.21, -0.225]), x: keys([-0.15, 0.074], [-0.02, 0.040], [0.08, 0.043], [0.21, 0.074]), down: keys([-0.15, 0.10], [-0.065, 0.15], [0, 0.90], [0.08, 1.25], [0.13, 1.5], [0.17, 0.9], [0.21, 0.05]) };
export const paw = (leg, t) => {
    for (const s of STROKES) if (s.leg === leg && t > s.t - 0.15 && t < s.t + 0.21) { const u = t - s.t; return { p: [DIG.x(u) * s.side, DIG.y(u), DIG.z(u)], down: DIG.down(u), firm: 1 }; }
    return null;
};
export { clamp, smooth, keys, V };
