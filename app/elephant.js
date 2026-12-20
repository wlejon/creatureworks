// An African elephant, built to its pictures (draw/elephant_c_*.png) at 1.3 m to its shoulder: a pillar
// under each corner, its wrists and knees low, its trunk a chain of seven bones, its tail of three.
import { frameOf } from "/lib/nature/beast.js";
const trunk = [[0, 0.99, 1.0], [0, 0.82, 1.05], [0, 0.66, 1.07], [0, 0.51, 1.07], [0, 0.37, 1.06], [0, 0.24, 1.05], [0, 0.13, 1.06]], END = [0, 0.05, 1.1];
const tail = [[0, 0.98, -0.72], [0, 0.8, -0.79], [0, 0.6, -0.8]];
export const ELEPHANT = frameOf({
    spine: [
        ['pelvis', [0, 0.93, -0.42], -1], ['loin', [0, 1.0, -0.1], 0], ['chest', [0, 1.0, 0.22], 1],
        ['neck0', [0, 1.0, 0.55], 2], ['head', [0, 1.03, 0.72], 3],
        ['ear+', [0.17, 1.08, 0.68], 4], ['ear-', [-0.17, 1.08, 0.68], 4],
        ...trunk.map((at, i) => [`trunk${i}`, at, i ? 6 + i : 4]),
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 13 + i : 0]),
    ],
    fore: [[0.17, 0.84, 0.42], [0.185, 0.58, 0.31], [0.18, 0.24, 0.345], [0.18, 0.07, 0.34], [0.18, 0, 0.42]],
    hind: [[0.16, 0.86, -0.44], [0.175, 0.5, -0.385], [0.17, 0.19, -0.47], [0.17, 0.07, -0.46], [0.17, 0, -0.38]],
    neck: {},
});
export function elephantParts() {
    const p = [], of = ELEPHANT.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra, rb, melt: 0.032, ...more });
    // Its barrel: [z, top, bottom, half width].
    const S = [[-0.64, 1.04, 0.74, 0.12], [-0.52, 1.16, 0.62, 0.22], [-0.34, 1.225, 0.54, 0.27], [-0.1, 1.235, 0.5, 0.3], [0.15, 1.23, 0.53, 0.295], [0.36, 1.275, 0.6, 0.25], [0.54, 1.25, 0.72, 0.18]];
    for (let i = 0; i + 1 < S.length; i++) { const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2; add(z < -0.25 ? 'pelvis' : z < 0.06 ? 'loin' : 'chest', at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: (S[i][3] / r(S[i]) + S[i + 1][3] / r(S[i + 1])) / 2, melt: 0.012 }); }
    add('neck0', [0, 0.99, 0.5], [0, 1.0, 0.72], 0.24, 0.2, { flat: 0.8 });
    // Its head: a high domed skull, broad at the cheeks, its face falling steeply into the trunk.
    add('head', [0, 1.1, 0.74], [0, 1.11, 0.85], 0.17, 0.13, { flat: 1.05 });
    add('head', [0, 1.1, 0.84], [0, 0.95, 1.0], 0.14, 0.1, { flat: 1.1 });
    add('head', [0, 0.92, 0.74], [0, 0.8, 0.84], 0.12, 0.045, { flat: 0.9 });
    const R = [0.1, 0.083, 0.071, 0.061, 0.051, 0.043, 0.036, 0.028];
    [...trunk, END].slice(0, -1).forEach((a, i) => add(`trunk${i}`, a, trunk[i + 1] ?? END, R[i], R[i + 1], { melt: i ? 0.004 : 0.03 }));
    add('tail', [0, 1.04, -0.68], tail[1], 0.045, 0.026); add('tail1', tail[1], tail[2], 0.026, 0.018, { melt: 0.02 }); add('tail2', tail[2], [0, 0.45, -0.8], 0.018, 0.024, { melt: 0.02 });
    for (const [k, s, l] of [['+', 1, 0], ['-', -1, 2]]) {
        const m = (x, y, z) => [s * x, y, z];
        add('head', m(0.09, 1.02, 0.86), m(0.11, 0.9, 0.84), 0.075, 0.07);                       // cheek
        add('head', m(0.092, 0.87, 0.93), m(0.102, 0.81, 0.985), 0.04, 0.036, { melt: 0.02 });   // where its tusk comes out
        const F = ELEPHANT.legs[l + 1].at, H = ELEPHANT.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        add('chest', m(0.15, 1.08, 0.3), F[0], 0.13, 0.15, { flat: 0.7 });                       // shoulder blade
        add(f(0), F[0], F[1], 0.14, 0.108, { flat: 0.8 }); add(f(1), F[1], F[2], 0.1, 0.07); add(f(2), F[2], F[3], 0.071, 0.077);
        add('pelvis', m(0.14, 0.98, -0.45), H[0], 0.15, 0.19, { flat: 0.75 });                   // haunch
        add(h(0), H[0], H[1], 0.18, 0.108, { flat: 0.78 }); add(h(1), H[1], H[2], 0.098, 0.068); add(h(2), H[2], H[3], 0.069, 0.075);
        for (const [n, A] of [[f(3), F], [h(3), H]]) {
            const [x, , z] = A[3];
            add(n, [x, 0.075, z], [x, 0.05, z + 0.03], 0.085, 0.093, { up: 0.7, down: 0.5, melt: 0.03 });
            for (const a of [-0.8, -0.27, 0.27, 0.8]) add(n, [x + 0.088 * Math.sin(a), 0.04, z + 0.03 + 0.088 * Math.cos(a)], [x + 0.1 * Math.sin(a), 0.022, z + 0.03 + 0.093 * Math.cos(a)], 0.022, 0.02, { melt: 0.008 });
        }
    }
    return p;
}
const mix = (a, b, t) => a + (b - a) * t;
/** Its ear, a leaf: hinged down the side of its head (v 0 to 1), spread back to its edge (u), curled, two sheets of it. */
function leaf({ vertex, sheet }, s) {
    const edge = [[1.21, 0.6], [1.24, 0.46], [1.17, 0.35], [1.03, 0.33], [0.88, 0.39], [0.75, 0.5], [0.7, 0.585], [0.76, 0.65], [0.86, 0.69]], U = 36, V = 72;
    const at = (u, v) => {
        const f = v * (edge.length - 1), i = Math.min(edge.length - 2, Math.floor(f)), t = f - i, p = (k) => edge[Math.max(0, Math.min(edge.length - 1, k))], c = (a) => { const [q, r, w, x] = [p(i - 1)[a], p(i)[a], p(i + 1)[a], p(i + 2)[a]]; return r + 0.5 * t * (w - q + t * (2 * q - 5 * r + 4 * w - x + t * (3 * (r - w) + x - q))); };
        return [s * (0.165 - 0.075 * (1 - u) ** 2 * Math.max(0, 1 - 2.2 * v) + 0.175 * Math.sin(u * 1.5) ** 0.8 * (1 - 0.25 * v) + 0.01 * u * u * Math.sin(13 * v)), mix(1.19 - 0.27 * v, c(0), u), mix(0.71, c(1), u)];
    };
    for (const side of [1, -1]) sheet(Array.from({ length: U + 1 }, (_, j) => Array.from({ length: V + 1 }, (_, i) => {
        const u = j / U, v = i / V, p = at(u, v), a = at(Math.min(1, u + 0.02), v).map((x, k) => x - at(Math.max(0, u - 0.02), v)[k]), b = at(u, Math.min(1, v + 0.02)).map((x, k) => x - at(u, Math.max(0, v - 0.02))[k]);
        const n0 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = -s * side * Math.hypot(...n0) || 1, n = n0.map((x) => x / l);
        const thick = 0.009 * (1 - 0.6 * u);
        return vertex(p.map((x, k) => x + n[k] * thick), n, [0, 0, 0], 0, ELEPHANT.of[s > 0 ? 'ear+' : 'ear-']);
    })), (side > 0) !== (s > 0));
}
/** Its tusk: out of its lip, down, forward and up a little, round and drawn to a blunt point. */
function tusk({ vertex, sheet }, s) {
    const line = (t) => [s * (0.098 + 0.05 * t), 0.84 - 0.24 * t + 0.13 * t * t, 0.955 + 0.27 * t];
    sheet(Array.from({ length: 17 }, (_, j) => { const t = j / 16, c = line(t), a = line(t + 0.01).map((v, k) => v - line(t - 0.01)[k]), l = Math.hypot(...a), w = a.map((v) => v / l), e = [0, w[2], -w[1]], m = Math.hypot(...e), E = e.map((v) => v / m), F = [w[1] * E[2] - w[2] * E[1], w[2] * E[0] - w[0] * E[2], w[0] * E[1] - w[1] * E[0]], r = 0.026 * (1 - 0.45 * t) * Math.sqrt(Math.max(0.002, 1 - t ** 8)); return Array.from({ length: 17 }, (_, i) => { const q = 2 * Math.PI * i / 16, n = E.map((v, k) => v * Math.cos(q) + F[k] * Math.sin(q)); return vertex(c.map((v, k) => v + n[k] * r), n, [0, 0, 0], 0, ELEPHANT.of.head); }); }), false);
}
export const elephantOpts = { melt: 0.016, share: 0.06, more: (tools) => { for (const s of [-1, 1]) { tools.ball([0.142 * s, 1.03, 0.93], [0.014, 0.014, 0.016], [0, 0, 0]); leaf(tools, s); tusk(tools, s); } } };
