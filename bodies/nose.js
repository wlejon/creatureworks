// A bare nose: a pad of wet skin over the end of a muzzle, its two nostrils sunk in it with the soft rims about them, a groove down its middle to the lip. Finer than a body's cell, so laid on it, not built with it.
//   const N = nose({ from, edge, holes, ... });   N.cuts(R): what is to be cut out of the flesh behind its nostrils;   N.lay(tools, parts): puts it on;   N.on(p): 0..1, whether a place on the skin lies under it (bare and black there)
// Places on it are told by which way they lie from `from` ([x, y, z], in the middle of the muzzle): [degrees out from straight ahead, degrees up].
// edge: [[up, how far out it goes there]...], from its lowest up; holes: [[out, up, half as wide]...], a nostril from its wide end by its middle line to its tail.
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A smooth line through [key, value]s in order. */
const line = (T, k) => { if (k <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (k <= T[i][0]) return mix(T[i - 1][1], T[i][1], smooth(0, 1, (k - T[i - 1][0]) / (T[i][0] - T[i - 1][0])) * 0.5 + 0.5 * (k - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
// lip(z): how high its lips meet there; close: [how far the skin over them is drawn down to meet, from how high up on] (m): jaw.js's `drawn`
// onLip: it goes down to its lip, as a deer's and a dog's does; false: it ends above it
export function nose({ from, edge, holes, bone, lip, onLip = true, close = [0, 1e-9], deep = 0.013, rim = 0.0022, proud = 0.0016, groove = 0.0012, color = [0.008, 0.007, 0.007], inside = [0.0012, 0.0009, 0.0009] }) {
    const way = (out, up) => [Math.cos(up * RAD) * Math.sin(out * RAD), Math.sin(up * RAD), Math.cos(up * RAD) * Math.cos(out * RAD)], low = edge[0][0], high = edge.at(-1)[0], wide = (up) => line(edge, up), E = Math.max(...edge.map((e) => e[1])) / 79 /* (its rims and margins, for one that is a small knob on a face, not a muzzle's end) */;
    /** How far a place is from a nostril's edge, in degrees: less than 0 in it. */
    const off = (out, up) => { let near = 99; for (let i = 0; i + 1 < holes.length; i++) { const [a, b] = [holes[i], holes[i + 1]], c = Math.cos(up * RAD), d = [(b[0] - a[0]) * c, b[1] - a[1]], q = [(out - a[0]) * c, up - a[1]], u = clamp((q[0] * d[0] + q[1] * d[1]) / (d[0] ** 2 + d[1] ** 2)); near = Math.min(near, Math.hypot(q[0] - u * d[0], q[1] - u * d[1]) - mix(a[2], b[2], u)); } return near; };
    return {
        /** [from, to, how thick]: along each nostril, from `R[0]` to `R[1]` m out from the middle, for its left. */
        cuts: (R) => holes.map(([out, up, r]) => { const w = way(out, up); return [from.map((v, k) => v + w[k] * R[0]), from.map((v, k) => v + w[k] * R[1]), 1.15 * r * RAD * R[1]]; }),
        on([x, y1, z]) { const l = lip(z), a = y1 - l, y = a > 0 && a < close[1] ? l + close[0] + a * (close[1] - close[0]) / close[1] : y1; if (a < -0.0005) return 0; const d = unit([Math.abs(x) - from[0], y - from[1], z - from[2]]), up = Math.asin(d[1]) / RAD, out = Math.atan2(d[0], d[2]) / RAD; return z < from[2] - 0.02 ? 0 : smooth(5 * E, 9 * E, wide(up) - out) * smooth(high - E, high - 5 * E, up) * smooth(low - 4 * E, low, up); },
        lay({ sheet, vertex }, parts, { melt, share }) {
            // The muzzle under it, made finely by itself: how far out its skin is each way.
            const M = bro.creature.flesh(parts, { cell: 0.0035, melt, share }), P = M.positions, I = M.indices, V = [0, 1, 2], tris = []; for (let t = 0; t < I.length; t += 3) { const T = V.map((k) => V.map((a) => P[3 * I[t + k] + a] - from[a])); if (Math.max(...T.map((p) => p[2])) > -0.02) tris.push([T[0], V.map((a) => T[1][a] - T[0][a]), V.map((a) => T[2][a] - T[0][a])]); }
            const far = (d) => { let most = 0; for (const [a, e1, e2] of tris) { const q = cross(d, e2), det = e1[0] * q[0] + e1[1] * q[1] + e1[2] * q[2]; if (Math.abs(det) < 1e-14) continue; const u = -(a[0] * q[0] + a[1] * q[1] + a[2] * q[2]) / det; if (u < -1e-4 || u > 1.0001) continue; const r = cross(a.map((v) => -v), e1), v = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / det; if (v < -1e-4 || u + v > 1.0001) continue; most = Math.max(most, (e2[0] * r[0] + e2[1] * r[1] + e2[2] * r[2]) / det); } return most; };
            const ROWS = 64, COLS = 120, places = [], shade = [];
            for (let j = 0; j <= ROWS; j++) {
                const up = mix(low - 4 * E, high, j / ROWS), A = Math.max(2, wide(up)), row = [], tones = [];
                for (let i = 0; i <= COLS; i++) {
                    const s = 2 * i / COLS - 1, out = s * A, h = off(Math.abs(out), up), w = way(out, up), R = far(w), end = Math.min((1 - Math.abs(s)) * A, high - up, onLip ? 99 : up - low + 4 * E);
                    // (Stands a little out of the skin and goes in under it at its edge; its rims are round and full, and turn over into the holes.)
                    const lift = mix(-2 * proud, proud, smooth(0, 6 * E, end)) + rim * Math.exp(-(((h - 2.6 * E) / (2.6 * E)) ** 2)) - groove * Math.exp(-((out / (2.2 * E)) ** 2)) * smooth(16 * E, 6 * E, up) - deep * smooth(0.6 * E, -3.2 * E, h), p = from.map((v, k) => v + w[k] * (R + lift));
                    // (The skin over its lip is drawn down as its mouth is shut, jaw.js: so is this.)
                    const l = lip(p[2]), a = p[1] - l; if (a < close[1]) p[1] = l + Math.max(0, a - close[0]) * close[1] / (close[1] - close[0]) - Math.max(0, close[0] - a); if (p[1] < l + 0.0006) { const under = clamp((l + 0.0006 - p[1]) / 0.006); p[1] = l + 0.0006; p[2] -= 0.004 * under; } row.push(p); tones.push(smooth(0.2 * E, -2.4 * E, h));
                }
                places.push(row); shade.push(tones);
            }
            sheet(places.map((row, j) => row.map((p, i) => { const a = row[Math.max(0, i - 1)], b = row[Math.min(COLS, i + 1)], c = places[Math.max(0, j - 1)][i], d = places[Math.min(ROWS, j + 1)][i]; let n = unit(cross(b.map((v, k) => v - a[k]), d.map((v, k) => v - c[k]))); if (n[0] * (p[0] - from[0]) + n[1] * (p[1] - from[1]) + n[2] * (p[2] - from[2]) < 0) n = n.map((v) => -v); return vertex(p, n, color.map((v, k) => mix(v, inside[k], shade[j][i])), 0, bone); })), false);
        },
    };
}
