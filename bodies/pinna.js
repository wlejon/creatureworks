// An ear as a leaf of skin: a rolled stalk at its foot, opening to a cup whose rims turn in, thick along its middle, ridged down its inside, its end rounded or drawn to a point.
// Takes what beast.js's own `ear` does, so a body that asks for one can be given this.
//   pinna({ vertex, sheet }, frame) -> ear({ side, way, wide, long, half, cup, point, inner(u, t), outer })
// outer: a colour, or outer(t), or 'coat': its back is coloured and haired by its creature's own coat.js, as its head is (coat.js here), and its rims inside have hair, `hairy` of the coat's.
import { FURRED, HAIRY } from './eared.js';
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function pinna({ vertex, sheet }, frame) {
    return ({ side, way, wide, long, half, cup = 0.03, point = 0, root = 0.12 /* how far on it goes behind its bone, of its length: in under the skin */, stem = 0.2 /* how wide it is there: less for a leaf that hangs by a stalk */,
        curl = 0 /* how far its end leans over, against `wide`, of its length */, thick = Math.max(0.005, 0.03 * long), ridge = 0.05 /* how high the folds in it are, of `half` */, hairy = 0.7, inner, outer }) => {
        const bone = frame.of[side > 0 ? 'ear+' : 'ear-'], foot = frame.at[bone], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, furred = outer === 'coat';
        const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const up = unit(way), w0 = wide.map((v, k) => v - up[k] * (wide[0] * up[0] + wide[1] * up[1] + wide[2] * up[2])), across = unit(w0), back = cross(up, across).map((v) => v * side);
        const ROWS = 32, COLS = 32, flat = Math.min(1, cup / half);
        const at = (t, u, folds = 0) => {
            // (How far round it is rolled, each way: most of a tube at its foot, a shallow cup above. Its rims turn in a little further than the rest.)
            const open = Math.min(1, Math.max(0, (t + 0.12) / 0.55)), A = 1.9 + (0.55 + 0.9 * flat - 1.9) * open * open * (3 - 2 * open);
            const s = Math.max(0, Math.min(1, stem + (1 - stem) * t)), w = half * Math.max(0.02, Math.sin(Math.PI * s ** (1 - 0.3 * point)) ** (0.55 + 0.5 * point)), r = w / Math.sin(Math.min(A, Math.PI / 2)), a = u * A * (1 + 0.16 * u ** 4);
            // (One edge of it is straighter, the other fuller. The folds run up it from its foot and are lost before its end.)
            const x = r * Math.sin(a) * (1 + 0.1 * u * open) - curl * long * Math.max(0, t) ** 2, y = r * (Math.cos(a) - Math.cos(Math.min(A, 1.6))) - 0.1 * long * t * t - folds * ridge * half * (0.5 + 0.5 * Math.cos(9 * u + 1.5 * t)) * smooth(-0.1, 0.15, t) * smooth(0.95, 0.5, t) * smooth(0.95, 0.6, Math.abs(u));
            return foot.map((v, k) => v + up[k] * long * t + across[k] * x + back[k] * y);
        };
        for (const within of [true, false]) {
            const rows = Array.from({ length: ROWS + 1 }, (_, j) => Array.from({ length: COLS + 1 }, (_, i) => {
                /* (closer together toward its end and its edges, which are round) */ const t = -root + (1 + root) * (1 - (1 - j / ROWS) ** 1.7), u = Math.sin((i / COLS - 0.5) * Math.PI), F = within ? 1 : 0, p = at(t, u, F), e = 0.01, T = Math.min(0.97, t);
                const a = at(T + e, u, F).map((v, k) => v - at(T - e, u, F)[k]), b = at(T, Math.min(1, u + e), F).map((v, k) => v - at(T, Math.max(-1, u - e), F)[k]);
                const n = unit(cross(a, b).map((v) => v * side));
                // (Its two faces are one at its rim, or one sees in between them.)
                const deep = within || i === 0 || i === COLS || j === ROWS ? 0 : thick * (1 - 0.5 * Math.max(0, t)) * Math.sqrt(Math.max(0, 1 - u * u)) * Math.sqrt(1 - Math.max(0, t) ** 12);
                // (Darker down in it, where no light comes.)
                const shade = 0.3 + 0.7 * smooth(-0.05, 0.4, t + 0.25 * Math.abs(u)), color = within ? inner(u, t).map((v) => v * shade) : furred ? [0.1, 0.1, 0.1] : typeof outer === 'function' ? outer(t) : outer;
                return vertex(p.map((v, k) => v + n[k] * deep), n.map((v) => (within ? -v : v)), color, !furred ? 0.12 : within ? HAIRY + hairy * smooth(0.35, 0.85, Math.abs(u) + 0.3 * smooth(0.5, 1, t)) * smooth(0, 0.2, t) : FURRED, bone);
            }));
            sheet(rows, (side > 0) !== within);
        }
    };
}
