// Eyelids: a shell over an eye, open in an almond between its two lids, the corner before it the lower, the upper lid the heavier; run out under its face's skin. Finer than a body's
// cell, so laid on it, not built with it.
//   lids(tools, s, { at: [x, y, z] (of its left eye), r, way: [out, 0, ahead] (where it looks), bone, rim: its colour at its edge, skin: and beyond, tilt?: how far its front corner is down (rad),
//        open?: [how far up, how far down] (of r), long?: half its length (rad), reach?: how far its lids run up and down round the eye (rad), round?: and how far to its sides (1.9; 3.14, all about the ball of one that stands clear of its head, whose bare back would be seen from beyond), thick? })      s: 1 its left, -1 its right
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function lids({ sheet, vertex }, s, { at, r: R0, way, bone, rim, skin, tilt = 0.2, open = [0.36, 0.52], long = 1.15, reach = 1.5, round = 1.9, thick = 0.05 }) {
    const L = unit([way[0] * s, way[1] || 0.06, way[2]]), f = unit(cross([0, 1, 0], L)).map((v) => v * s), u = unit(cross(L, f)).map((v) => v * s), R = f.map((v, k) => v * Math.cos(tilt) - u[k] * Math.sin(tilt)), U = u.map((v, k) => v * Math.cos(tilt) + f[k] * Math.sin(tilt)), N = 36, V = 12, C = [at[0] * s, at[1], at[2]];
    for (const up of [1, -1]) sheet(Array.from({ length: V + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => {
        const a = (2 * i / N - 1) * round, edge = open[up > 0 ? 0 : 1] * (Math.abs(a) < long ? Math.cos(a / long * Math.PI / 2) ** 0.8 : 0), t = Math.max(0, j - 1) / (V - 1), e = up * (edge + (reach - edge) * t), r = R0 * (j === 0 ? 0.985 : 1 + thick + thick * Math.sin(Math.PI * Math.min(1, 2 * t)) - 0.1 * Math.max(0, t - 0.5));
        const n = L.map((v, k) => v * Math.cos(a) * Math.cos(e) + R[k] * Math.sin(a) * Math.cos(e) + U[k] * Math.sin(e));
        return vertex(n.map((v, k) => C[k] + v * r), j ? n : n.map((v, k) => v * 0.4 - up * U[k] * 0.9), j < 2 ? rim : skin, 0, bone);
    })), (s > 0) !== (up > 0));
}
