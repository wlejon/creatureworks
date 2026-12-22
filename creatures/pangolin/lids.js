// The pangolin's eyelids: about each eye one skin, from its face in over the ball, with a slit in it that the ball looks out of. Shut, the slit is a line and the skin whole; no edge
// shows where a lid meets the face, for there is none. (The idea is lib/look/lids.js's; that one is drawn with a furred coat's own lists and kernels, which this creature has not.)
//   lidded(plain, E, tint) -> { P, N, C, I, shut(much) }     plain: its skin { P, N, I }; E: its eyes [{ at, way, r }...]; tint(p) -> [r, g, b, wet]: how the face is coloured there; shut(0..1): lays P and N
import { V, clamp, smooth } from '../../bodies/vec.js';
import { lidAxis } from '../../bodies/eyes.js';

// (All in radii of the ball. WIDE, UP, DOWN: how far its slit goes to its corners, over its middle and under it; OUT: how far out the skin of it ends in the face's.)
const ROUND = 64, RINGS = 14, WIDE = 0.82, UP = 0.60, DOWN = 0.52, OUT = 2.0, THICK = 0.07, NET = 49, REACH = 1.08 * OUT, CELL = 2 * REACH / (NET - 1);

export function lidded(plain, E, tint) {
    const M = ROUND + 1, ROWS = RINGS + 1, n = E.length * M * ROWS, P = new Float32Array(3 * n), N = new Float32Array(3 * n), C = new Float32Array(4 * n), I = [];
    const eyes = E.map(({ at, way, r }, e) => {
        const w = V.unit(way), side = lidAxis(w), up = V.cross(w, side), near = [], world = (x, y, z) => V.add(at, V.add(V.mul(side, x * r), V.add(V.mul(up, y * r), V.mul(w, z * r)))), local = (v) => { const d = V.sub([plain.P[3 * v], plain.P[3 * v + 1], plain.P[3 * v + 2]], at); return [V.dot(d, side) / r, V.dot(d, up) / r, V.dot(d, w) / r]; };
        for (let t = 0; t < plain.I.length; t += 3) { const v = [plain.I[t], plain.I[t + 1], plain.I[t + 2]], a = local(v[0]); if (Math.hypot(...a) < 4) near.push([v, [a, local(v[1]), local(v[2])]]); }
        /** The face there: how far out it is, and how it lies. */
        const face = (x, y) => { let best = null; for (const [v, [a, b, c]] of near) { const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, k = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u < -1e-4 || k < -1e-4 || u + k > 1.0001) continue; const z = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * k; if (!best || z > best.z) best = { z, v, k: [1 - u - k, u, k] }; } return best; };
        const ball = (x, y) => { const d = 1 - x * x - y * y; return d > 0 ? Math.sqrt(d) : -9; };
        // One skin over both: no lower than the ball and the face, and drawn smooth across the ditch between them.
        const floor = new Float32Array(NET * NET), bare = new Float32Array(NET * NET), net = new Float32Array(NET * NET); for (let j = 0; j < NET; j++) for (let i = 0; i < NET; i++) { const x = i * CELL - REACH, y = j * CELL - REACH; bare[j * NET + i] = face(x, y)?.z ?? -0.5; floor[j * NET + i] = Math.max(bare[j * NET + i], ball(x, y) + THICK); }
        { const O = bare.slice(); for (let j = 1; j + 1 < NET; j++) for (let i = 1; i + 1 < NET; i++) for (const d of [-NET - 1, -NET, -NET + 1, -1, 1, NET - 1, NET, NET + 1]) bare[j * NET + i] = Math.max(bare[j * NET + i], O[j * NET + i + d]); } // (Its hole has steep sides: near one, as high as that.)
        net.set(floor); for (let q = 0; q < 70; q++) { const O = net.slice(); for (let j = 1; j + 1 < NET; j++) for (let i = 1; i + 1 < NET; i++) { const a = j * NET + i; net[a] = Math.max(floor[a] - (q < 62 ? 0 : 0.015), 0.2 * (O[a] + O[a - 1] + O[a + 1] + O[a - NET] + O[a + NET])); } }
        const laid = (x, y, net_ = net) => { const u = clamp((x + REACH) / CELL, 0, NET - 1.001), k = clamp((y + REACH) / CELL, 0, NET - 1.001), i = Math.floor(u), j = Math.floor(k), a = j * NET + i, f = u - i, g = k - j; return (net_[a] * (1 - f) + net_[a + 1] * f) * (1 - g) + (net_[a + NET] * (1 - f) + net_[a + NET + 1] * f) * g; }, skin = (x, y) => laid(x, y, bare);
        const from = e * M * ROWS, edge = Array.from({ length: M }, (_, j) => { const a = j / ROUND * 2 * Math.PI, x = OUT * Math.cos(a), y = OUT * Math.sin(a), h = face(x, y); let d = w; if (h) { d = [0, 0, 0]; h.v.forEach((v, q) => { d = V.add(d, V.mul([plain.N[3 * v], plain.N[3 * v + 1], plain.N[3 * v + 2]], h.k[q])); }); } return { x, y, z: h?.z ?? -0.5, d: V.unit(d) }; });
        for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < ROUND; j++) { const a = from + i * M + j; I.push(a, a + M, a + 1, a + 1, a + M, a + M + 1); }
        return { from, world, laid, skin, ball, edge, w };
    });
    const shut = (much) => {
        for (const { from, world, laid, skin, ball, edge, w } of eyes) {
            for (let j = 0; j < M; j++) {
                const a = j / ROUND * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), x0 = WIDE * c, meet = -0.26 * (1 - c * c), y0 = s >= 0 ? UP * s ** 1.1 : -DOWN * (-s) ** 1.1, k = s >= 0 ? much : much * much, yi = y0 + (meet - y0) * k, o = edge[j];
                // (Its first row goes in behind its rim, or that would be as thin as paper.)
                for (let i = 0; i < ROWS; i++) { const t = (Math.max(0, i - 1) / (RINGS - 1)) ** 1.4, x = x0 + (o.x - x0) * t, y = yi + (o.y - yi) * t, on = Math.max(ball(x, y) + THICK, skin(x, y) + 0.03), over = laid(x, y) + 0.03 * smooth(1, 0.8, t), z = over + (Math.max(on, -0.2) - over) * (1 - smooth(0, 0.35, t)); P.set(world(x, y, (z + (o.z - 0.04 - z) * smooth(0.85, 1, t)) - (i ? 0 : 0.14)), 3 * (from + i * M + j)); }
            }
            const at = (i, j) => { const q = 3 * (from + i * M + (j + ROUND) % ROUND); return [P[q], P[q + 1], P[q + 2]]; };
            for (let i = 0; i < ROWS; i++) for (let j = 0; j < M; j++) { const t = (Math.max(0, i - 1) / (RINGS - 1)) ** 1.4; let d = V.cross(V.sub(at(Math.min(ROWS - 1, Math.max(2, i + 1)), j), at(Math.max(1, i - 1), j)), V.sub(at(Math.max(1, i), j + 1), at(Math.max(1, i), j - 1))); if (V.dot(d, w) < 0) d = V.mul(d, -1); N.set(V.unit(V.mix(V.unit(d), edge[j].d, smooth(0.55, 0.95, t))), 3 * (from + i * M + j)); }
        }
    };
    shut(0); eyes.forEach(({ from }) => { for (let i = 0; i < ROWS; i++) for (let j = 0; j < M; j++) { const v = from + i * M + j, t = (Math.max(0, i - 1) / (RINGS - 1)) ** 1.4, c = tint([P[3 * v], P[3 * v + 1], P[3 * v + 2]]), k = 0.32 + 0.68 * smooth(0, 0.16, t); C.set([c[0] * k, c[1] * k, c[2] * k, Math.max(c[3], 0.5 * smooth(0.10, 0, t))], 4 * v); } });
    return { P, N, C, I: new Uint32Array(I), shut };
}
