// What a shut wing lies on: its body's side, and over the widest of that round and up on its back, toward its middle, as a cloth laid over it would lie.
// A feather that stands `s` higher than its body is widest is not `s` up in the air there: it is `s` farther along its body's skin.
//   lapped(m, on, side, lay) -> { x(side)(y, z), dy(y, z) }: how far out the place lies that a wing held upright at its side has at (y, z), and how much higher it is (less than none: lower)
//     and widest(z): how high up it begins to go round
//   on(k): is place k of `m` of what it lies on; side(y, z): how far out its side is (plume.js's sides); lay: as there
//   laps(drape, y, z, lies) -> [x, y]: that place, `lies` out of its skin there (drape: { side, dy }, as plume.js's finish gives it)
import { mix } from "./bugs.js";

const Q = 48, W = 96, XS = 72, LEAST = 0.004;

export function laps({ side, dy }, y, z, lies) {
    const up = dy ? dy(y, z) : 0, x = side(y, z); if (!up) return [x + lies, y];
    const e = 0.02, a = 1 + (dy(y + e, z) - dy(y - e, z)) / (2 * e), b = (side(y - e, z) - side(y + e, z)) / (2 * e), l = Math.hypot(a, b) || 1; return [x + lies * a / l, y + up + lies * b / l];
}
export function lapped(m, on, side, { z: Z0 = -0.95, long = 1.792 } = {}) {
    const P = m.positions, STEP = long / (W - 1); let far = 0; for (let k = 0; k < P.length / 3; k++) if (on(k)) far = Math.max(far, P[3 * k]);
    const DX = far / (XS - 1), top = new Float32Array(W * XS).fill(-9), I = m.indices;
    // (How high its back is over each place of its plan.)
    for (let t = 0; t < I.length; t += 3) {
        const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; if (!on(a) || !on(b) || !on(c) || P[3 * a] < -DX) continue;
        for (let i = 0; i <= 4; i++) for (let j = 0; i + j <= 4; j++) { const u = i / 4, v = j / 4, w = 1 - u - v, at = (e) => w * P[3 * a + e] + u * P[3 * b + e] + v * P[3 * c + e], x = at(0); if (x < -0.5 * DX) continue; const q = Math.round((at(2) - Z0) / STEP) * XS + Math.min(XS - 1, Math.max(0, Math.round(x / DX))); if (q >= 0 && q < top.length) top[q] = Math.max(top[q], at(1)); }
    }
    // (Of each slice across it: from where it is widest up to its middle, by even steps along its skin.)
    const cut = Array.from({ length: W }, (_, i) => {
        let wide = XS - 1; while (wide >= 0 && top[i * XS + wide] < -8) wide--; if (wide < 4) return null;
        const line = []; for (let x = wide; x >= 0; x--) { const y = top[i * XS + x]; if (y > -8) line.push([x * DX, Math.max(y, line.at(-1)?.[1] ?? -9)]); }
        const s = [0]; for (let q = 1; q < line.length; q++) s.push(s[q - 1] + Math.hypot(line[q][0] - line[q - 1][0], line[q][1] - line[q - 1][1]));
        const all = s.at(-1), xs = [], ys = []; for (let q = 0, e = 0; q <= Q; q++) { const v = all * q / Q; while (e < s.length - 2 && s[e + 1] < v) e++; const f = (v - s[e]) / (s[e + 1] - s[e] || 1); xs.push(mix(line[e][0], line[e + 1][0], f)); ys.push(mix(line[e][1], line[e + 1][1], f)); }
        return [all, ...xs, ...ys];
    });
    // (Behind it, over its tail, it goes on as its last did, narrower and as its back slopes; before it, as its first.)
    const known = cut.map((c, i) => (c ? i : -1)).filter((i) => i >= 0), first = known[0], last = known.at(-1), N = 2 * Q + 3; for (let i = first; i <= last; i++) cut[i] ??= cut[i - 1];
    const back = Math.min(last, first + 2), slope = (cut[back + 6][N - 1] - cut[back][N - 1]) / 6;
    for (let i = back - 1; i >= 0; i--) cut[i] = cut[back].map((v, e) => (e > Q + 1 ? v - slope * (back - i) : v)); for (let i = last + 1; i < W; i++) cut[i] = cut[last];
    for (let n = 0; n < 4; n++) { const was = cut.slice(); for (let i = 1; i < W - 1; i++) cut[i] = was[i].map((v, e) => (2 * v + was[i - 1][e] + was[i + 1][e]) / 4); }
    const at = (y, z, side) => {
        const i = Math.max(0, Math.min(W - 1.001, (z - Z0) / STEP)), a = Math.floor(i), f = i - a, A = cut[a], B = cut[a + 1], g = (e) => mix(A[e], B[e], f), all = g(0), y0 = g(Q + 2), s = y - y0; if (s <= 0) return [side(y, z), 0];
        // (What would reach past its middle is drawn in before it.)
        const u = s / all, k = Q * Math.min(1, u < 0.75 ? u : 0.75 + 0.25 * (1 - Math.exp((0.75 - u) / 0.25))), q = Math.min(Q - 1, Math.floor(k)), h = k - q, x = mix(g(1 + q), g(2 + q), h), up = mix(g(Q + 2 + q), g(Q + 3 + q), h);
        return [Math.max(LEAST, side(y0, z) * x / g(1)), up - y];
    };
    // (Every place on it is this and `lies` out of its skin: the shader does the same, viewer/piece.bk's laid.)
    const widest = (z) => { const i = Math.max(0, Math.min(W - 1.001, (z - Z0) / STEP)), a = Math.floor(i); return mix(cut[a][Q + 2], cut[a + 1][Q + 2], i - a); };
    return { widest, x: (side) => (y, z) => at(y, z, side)[0], dy: (y, z) => at(y, z, side)[1] };
}
