// One creature on another: what it stands on is a place on the other's skin, and goes as that does; off it, that is only where it came from, gone after slowly.
//   riding(host (gone.js's), { bone, at: [x, y, z], up: [x, y, z] (that skin's facing, both as it was made), turn (which way its own ahead is, rad), scale, sits: [[from, to]...] })
//     (footing.js sets each of its feet on that skin)
//     -> (t) -> { at(p) -> [x, y, z] (a place of its own course's, its metres, in the world), q: [x, y, z, w], sits: 0..1 }
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/** The turn whose x, y and z are these. */
const quat = (a, b, c) => { const t = a[0] + b[1] + c[2], s = (v) => Math.sqrt(Math.max(0, v)) / 2, g = (v) => (v < 0 ? -1 : 1), q = [g(b[2] - c[1]) * s(1 + a[0] - b[1] - c[2]), g(c[0] - a[2]) * s(1 - a[0] + b[1] - c[2]), g(a[1] - b[0]) * s(1 - a[0] - b[1] + c[2]), s(1 + t)], l = Math.hypot(...q) || 1; return q.map((v) => v / l); };
const turned = ([x, y, z, w], v) => { const u = cross([x, y, z], v).map((c) => 2 * c), k = cross([x, y, z], u); return v.map((c, i) => c + w * u[i] + k[i]); };
/** One set down somewhere, another way round, of another size: `at` [x, z], `turn` which way its own ahead is (rad). As `riding` gives it. */
export const standing = ({ at, turn = 0, scale = 1 }) => { const q = [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)], on = { sits: 1, q, at: (p) => turned(q, p).map((v, i) => scale * v + [at[0], 0, at[1]][i]) }; return () => on; };
// (`ahead`: the way its own ahead lies along that skin, as it was made, if that is not `turn`: a hand hangs as it is made and is held out flat.)
export function riding(host, { bone, at, up = [0, 1, 0], turn = 0, ahead = [Math.sin(turn), 0, Math.cos(turn)], scale = 1, sits }) {
    const on = host.carried(bone), U = unit(up), last = host.time - 1e-3, spot = (t) => on(Math.max(0, Math.min(last, t)), at).at;
    const seat = { bone, at, up, scale, sits };
    return Object.assign((t) => {
        const k = sits.reduce((s, [a, b]) => Math.max(s, ease(a - 0.22, a + 0.1, t) * (1 - ease(b - 0.02, b + 0.3, t))), 0), T = Math.max(0, Math.min(last, t)), here = spot(T);
        const slow = [0, 0, 0]; let w = 0; for (let i = -6; i <= 6; i++) { const g = Math.exp(-((i / 3) ** 2)), p = spot(T + 0.12 * i); w += g; for (let e = 0; e < 3; e++) slow[e] += g * p[e]; }
        const n = on(T, at, U).way, f = on(T, at, ahead).way, y = unit(n), x = unit(cross(y, f)), z = cross(x, y), Q = quat(x, y, z), free = [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)], same = Q.reduce((s, v, i) => s + v * free[i], 0) < 0 ? -1 : 1;
        const q = Q.map((v, i) => k * v + (1 - k) * same * free[i]), l = Math.hypot(...q), r = q.map((v) => v / l), o = here.map((v, i) => k * v + (1 - k) * slow[i] / w);
        return { sits: k, q: r, at: (p) => turned(r, p).map((v, i) => o[i] + scale * v) };
    }, { seat, on: host.act });
}
