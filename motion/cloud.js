// A small cloud that has taken to somebody (isle.js's `cloud`): no face and no limbs; what it feels is in how big it is, how dark, how high, how it goes, and whether it rains.
//   clouded(score.cloud, time, z(t) where the one it follows has got to) -> { at(t) -> [x, y, z], val(name, t), lobes(t) -> Float32Array of 8 a lobe, N, drops }
// cloud: { at: [[t, x, y, z from the other, over]...], parts: { size, dark, rain, lag (s behind the other), flat, shake } }
import { moved } from "./act.js";
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
/** Its lumps: where each is, how big, how late it comes after the rest. */
const LUMPS = [[0, 0.1, 0, 1.0, 0.1], [0.85, 0.0, 0.2, 0.78, 0.16], [-0.9, -0.02, -0.1, 0.8, 0.2], [0.35, 0.5, -0.2, 0.72, 0.28], [-0.4, 0.45, 0.25, 0.7, 0.32], [1.5, -0.14, -0.1, 0.5, 0.3], [-1.55, -0.14, 0.15, 0.52, 0.38], [0.05, -0.05, 0.85, 0.62, 0.24], [0.0, -0.05, -0.85, 0.62, 0.3], [0.0, 0.95, 0.05, 0.46, 0.45], [0.75, 0.42, 0.45, 0.46, 0.36], [-0.95, 0.35, -0.4, 0.48, 0.42], [1.0, -0.1, -0.7, 0.5, 0.34], [-0.95, -0.1, 0.75, 0.5, 0.36]];
export const N = LUMPS.length;
export function clouded(score, time, z) {
    const ch = {}; for (const [k, K] of Object.entries({ size: [[-1, 1, 0.1]], dark: [[-1, 0, 0.1]], rain: [[-1, 0, 0.1]], lag: [[-1, 0, 0.1]], flat: [[-1, 0, 0.1]], shake: [[-1, 0, 0.1]], wet: [[-1, 0, 0.1]], bloom: [[-1, 0, 0.1]], bow: [[-1, 0, 0.1]], ...score.parts })) ch[k] = moved(K, { from: -2, to: time, loose: 0.75 }); const val = (k, t) => ch[k](clamp(t, -2, time));
    const keyed = (t) => { let p = score.at[0].slice(1, 4); for (let i = 1; i < score.at.length; i++) { const [a, x, y, d, over] = score.at[i]; if (t <= a) break; const u = ease((t - a) / over); p = [mix(p[0], x, u), mix(p[1], y, u), mix(p[2], d, u)]; } const s = val('shake', t); return [p[0] + 0.14 * Math.sin(0.8 * t) + 0.05 * s * Math.sin(31 * t), p[1] + 0.12 * Math.sin(1.3 * t + 1), p[2] + 0.1 * Math.sin(0.63 * t + 2) + z(t - Math.max(0, val('lag', t)))]; };
    // (Worked out once, and read from then on.)
    const RATE = 60, from = -2, n = Math.ceil((time - from) * RATE) + 2, kept = new Float32Array(3 * n); for (let i = 0; i < n; i++) kept.set(keyed(from + i / RATE), 3 * i);
    const at = (t) => { const f = clamp((t - from) * RATE, 0, n - 1.001), i = Math.floor(f), u = f - i; return [0, 1, 2].map((k) => mix(kept[3 * i + k], kept[3 * i + 3 + k], u)); }, out = new Float32Array(8 * N);
    return {
        N, at, val,
        lobes(t) {
            const s = val('size', t), flat = val('flat', t), here = at(t); LUMPS.forEach(([x, y, d, r, late], i) => {
                const then = at(t - 1.3 * late * (1 + 0.5 * flat)), pull = 0.75, b = 1 + 0.07 * Math.sin(1.1 * t + 2.4 * i); for (let k = 0; k < 3; k++) out[8 * i + k] = mix(here[k], then[k], pull) + 1.25 * s * [x * (1 + 0.25 * flat), y * (1 - 0.55 * flat), d * (1 + 0.25 * flat)][k];
                out[8 * i + 3] = 1.36 * s * r * b * (1 - 0.18 * flat); out[8 * i + 4] = here[0]; out[8 * i + 5] = here[1]; out[8 * i + 6] = here[2]; out[8 * i + 7] = 0;
            }); return out;
        },
    };
}
