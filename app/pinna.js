// An ear as a leaf of skin: rolled close at its foot, opening to a cup, its rim thin and its end rounded
// or drawn to a point. Takes what beast.js's own `ear` does, so a body that asks for one can be given this.
//   pinna({ vertex, sheet }, frame) -> ear({ side, way, wide, long, half, cup, point, inner(u), outer })
export function pinna({ vertex, sheet }, frame) {
    return ({ side, way, wide, long, half, cup = 0.03, point = 0, root = 0.12 /* how far on it goes behind its bone, of its length: in under the skin */, stem = 0.2 /* how wide it is there: less for a leaf that hangs by a stalk */, inner, outer }) => {
        const bone = frame.of[side > 0 ? 'ear+' : 'ear-'], foot = frame.at[bone], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
        const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const up = unit(way), w0 = wide.map((v, k) => v - up[k] * (wide[0] * up[0] + wide[1] * up[1] + wide[2] * up[2])), across = unit(w0), back = cross(up, across).map((v) => v * side);
        const ROWS = 28, COLS = 24, flat = Math.min(1, cup / half);
        const at = (t, u) => {
            // (How far round it is rolled, each way: most of a tube at its foot, a shallow cup above.)
            const open = Math.min(1, Math.max(0, (t + 0.12) / 0.55)), A = 1.9 + (0.55 + 0.9 * flat - 1.9) * open * open * (3 - 2 * open);
            const s = Math.max(0, Math.min(1, stem + (1 - stem) * t)), w = half * Math.max(0.02, Math.sin(Math.PI * s ** (1 - 0.3 * point)) ** (0.55 + 0.5 * point)), r = w / Math.sin(Math.min(A, Math.PI / 2)), a = u * A;
            const x = r * Math.sin(a), y = r * (Math.cos(a) - Math.cos(Math.min(A, 1.6))) - 0.1 * long * t * t;
            return foot.map((v, k) => v + up[k] * long * t + across[k] * x + back[k] * y);
        };
        for (const within of [true, false]) {
            const rows = Array.from({ length: ROWS + 1 }, (_, j) => Array.from({ length: COLS + 1 }, (_, i) => {
                /* (closer together toward its end and its edges, which are round) */ const t = -root + (1 + root) * (1 - (1 - j / ROWS) ** 1.7), u = Math.sin((i / COLS - 0.5) * Math.PI), p = at(t, u), e = 0.01, T = Math.min(0.97, t);
                const a = at(T + e, u).map((v, k) => v - at(T - e, u)[k]), b = at(T, Math.min(1, u + e)).map((v, k) => v - at(T, Math.max(-1, u - e))[k]);
                const n = unit(cross(a, b).map((v) => v * side));
                // (Its two faces are one at its rim, or one sees in between them.)
                const thick = within || i === 0 || i === COLS || j === ROWS ? 0 : 0.005 * (1 - 0.5 * Math.max(0, t)) * Math.sqrt(Math.max(0, 1 - u * u)) * Math.sqrt(1 - Math.max(0, t) ** 12);
                return vertex(p.map((v, k) => v + n[k] * thick), n.map((v) => (within ? -v : v)), within ? inner(u) : typeof outer === 'function' ? outer(t) : outer, 0.12, bone);
            }));
            sheet(rows, (side > 0) !== within);
        }
    };
}
