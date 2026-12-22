// What the warden is armed with, as shapes: plates with a real edge to them, blades ground from both sides, tubes that close round a limb.
//   slab(t, { at(s, u), from, ... })      a plate: at() is its outer face, s from its hinge 0 to its free edge 1, u -1..1 across it
//   blade(t, { line, thick, ... })        a blade: its middle line and half its breadth, its cutting edge on one side
// `t` is what a body's `more` is given ({ vertex, sheet }: lib/nature/beast.js). All in metres.
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const plus = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** The materials of it, as its skin (skin.bk) knows them by their colour: glazed shell, pale (what is outermost) and smoked (what lies under that); black glass, sinew, and the gilt it is lined and mended with. */
export const SHELL = [0.4, 0.345, 0.27], SMOKE = [0.125, 0.112, 0.105], BLADE = [0.012, 0.013, 0.02], SINEW = [0.03, 0.017, 0.014], GILT = [0.5, 0.27, 0.05];

/** A grid of places as a sheet, its normals from itself, facing the way out(j, i) does. `round`: its first and last column are one. */
export function lay({ vertex, sheet }, G, { bone, color, out, round = false }) {
    const R = G.length - 1, C = G[0].length - 1, m = [R >> 1, C >> 1];
    const normal = (j, i) => {
        const a = G[Math.max(0, j - 1)][i], b = G[Math.min(R, j + 1)][i], c = G[j][i > 0 ? i - 1 : round ? C - 1 : 0], d = G[j][i < C ? i + 1 : round ? 1 : C];
        return unit(cross(sub(d, c), sub(b, a)));
    };
    const way = dot(normal(...m), out(...m)) < 0 ? -1 : 1;
    const rows = G.map((row, j) => row.map((p, i) => { let n = normal(j, i).map((v) => v * way); if (!(Math.hypot(...n) > 0.5)) n = unit(out(j, i)); return vertex(p, n, color(j, i), 0, bone); }));
    sheet(rows, way < 0); return rows[0][0];
}
/** Several sheets made one piece of (by a triangle of no size between them), so that a leg's skin carries them as one (viewer/wear.js). */
const weld = ({ sheet }, [a, ...rest]) => { for (const b of rest) sheet([[a, a], [b, b]]); };

/** A collar where something comes out of a plate: a ring round `at`, that goes `way`, `tall` along `up` and `wide` across that (m, to the middle of what it is bent of), `thick` and `long` the half of that. */
export function collar(t, { at, way, up, tall, wide, thick, long, bone, color = () => SHELL }) {
    const w = unit(way), n = unit(plus(up, w, -dot(up, w))), q = cross(w, n), C = t.coarse ? 12 : 36, R = 10, turn = (i) => [Math.cos(2 * Math.PI * i / C), Math.sin(2 * Math.PI * i / C)], round = (j) => [Math.cos(Math.PI * (1 + 2 * j / R)), Math.sin(Math.PI * (1 + 2 * j / R))], out = (j, i) => { const [c, s] = turn(i), [a, b] = round(j), r = unit(plus(n.map((v) => v * c / tall), q, s / wide)); return plus(r.map((v) => v * a), w, b); };
    lay(t, Array.from({ length: R + 1 }, (_, j) => Array.from({ length: C + 1 }, (_, i) => { const [c, s] = turn(i), [a, b] = round(j); return plus(plus(plus(at, n, c * (tall + thick * a)), q, s * (wide + thick * a)), w, long * b); })), { bone, color, round: true, out });
}

/** What `make(t)` lays, held by a limb's bone as at `root`: a hard piece on a leg goes as the skin nearest its first 13 places does (viewer/wear.js), and by a joint that goes half with each of two bones,
 *  so that a greave turned half as far as its shin and hung in the air beside it. Its first places are a bead of 2 mm, in the sinew in the middle of the bone it belongs to. */
export function rooted(t, root, bone, make) {
    const round = (i, r) => [r * Math.cos(Math.PI * i / 6), 0, r * Math.sin(Math.PI * i / 6)], rings = [[0.0002, -0.001], [0.001, -0.0005], [0.001, 0.0005], [0.0002, 0.001]];
    const bead = rings.map(([r, y]) => Array.from({ length: 13 }, (_, i) => { const [x, , z] = round(i, r); return [root[0] + x, root[1] + y, root[2] + z]; }));
    const hold = lay(t, bead, { bone, color: () => SINEW, out: (j, i) => unit([round(i, 1)[0], rings[j][1] * 1000, round(i, 1)[2]]), round: true }); let first;
    make({ ...t, vertex: (...a) => { const i = t.vertex(...a); first ??= i; return i; } });
    weld(t, [hold, first]);
}

/** Across a plate's edge, from its face to its back: [how far in from its outline, how high over its face], in breadths and depths of its edge. A line is cut along inside it, and filled with gilt. */
const RIM = [[3.1, 0], [2.75, -0.05], [2.55, -0.34], [2.1, -0.34], [1.9, -0.05], [1.65, 0.04], [0.8, 0.02], [0.3, -0.18], [0.02, -0.55], [0, -0.75], [0.2, -1]];

/** A plate, `thick` m, its edge `edge` m broad. `from`: a place it is seen from outside of. worn: how pale its edge has been worn. */
export function slab(t, { at, from, bone, thick = 0.008, edge = 0.0035, rows = 12, cols = 12, color = SHELL, inner = SINEW, line = GILT, worn = 1.35, dim = 0.3, under = 0.45 }) {
    if (t.coarse) { rows = Math.ceil(rows / 3); cols = Math.ceil(cols / 3); }   // (For the judges, which want to know where it is, not how it looks.)
    const e = 0.004, long = Math.hypot(...sub(at(1, 0), at(0, 0))), half = Math.max(Math.hypot(...sub(at(0.4, 1), at(0.4, 0))), Math.hypot(...sub(at(0.4, -1), at(0.4, 0))));
    const raw = (s, u) => unit(cross(sub(at(s, Math.min(1, u + e)), at(s, Math.max(-1, u - e))), sub(at(Math.min(1, s + e), u), at(Math.max(0, s - e), u))));
    const way = dot(raw(0.5, 0.01), sub(at(0.5, 0.01), from)) < 0 ? -1 : 1, n = (s, u) => raw(s, u).map((v) => v * way);
    const inset = ([s, u], w) => [0.5 + (s - 0.5) * (1 - 2 * w / long), u * (1 - w / half)];
    // (Dark where it goes in under the one before it.)
    const shade = (s, k = 1) => color.map((v) => v * k * mix(dim, 1, ease(0.02, under, s)));
    // Its face and its back.
    const w0 = RIM[0][0] * edge, w1 = RIM.at(-1)[0] * edge, grid = (w, h) => Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => { const [s, u] = inset([j / rows, i / cols * 2 - 1], w), m = n(s, u); return plus(at(s, u), m, h); }));
    const face = lay(t, grid(w0, 0), { bone, color: (j) => shade(j / rows), out: (j, i) => n(j / rows, i / cols * 2 - 1) });
    const back = lay(t, grid(w1, -thick), { bone, color: () => inner, out: (j, i) => n(j / rows, i / cols * 2 - 1).map((v) => -v) });
    // Its edge, all the way round it.
    // (Place for place where its face's outline is, so that no light comes through between them.)
    const loop = [], S = rows, U = cols; for (let k = 0; k < S; k++) loop.push([k / S, -1]); for (let k = 0; k < U; k++) loop.push([1, k / U * 2 - 1]); for (let k = 0; k < S; k++) loop.push([1 - k / S, 1]); for (let k = 0; k <= U; k++) loop.push([0, 1 - k / U * 2]);
    const rim = lay(t, RIM.map(([w, h]) => loop.map((q) => { const [s, u] = inset(q, w * edge); return plus(at(s, u), n(s, u), h * thick); })), {
        bone, round: true, color: (j, i) => { const [s] = inset(loop[i], RIM[j][0] * edge); return j === 2 || j === 3 ? (line === GILT ? GILT : line.map((v) => v * mix(dim, 1, ease(0.02, under, s)))) : j >= 9 ? inner : shade(s, j >= 5 ? worn : 1); },
        // (Which way is out: at the middle of its rows it faces as its face does, and outward.)
        out: (j, i) => n(...inset(loop[i], RIM[j][0] * edge)),
    });
    weld(t, [face, back, rim]);
}

/** A great blade: as `blade`, but ground, with a facet of its own `bevel` m broad all along its edge, and `chips` struck out of that here and there: [[how far along it 0..1, half as long (m), how deep (m)]...].
 *  (A few, each a shallow scoop with a clean rim. A nick at every row of it looked like torn paper.) */
export function ground(t, { line, across, flat, thick, ridge = 0.35, bone, bevel, chips = [] }) {
    const M = line.length - 1, long = line.reduce((s, [p], j) => s + (j ? Math.hypot(...sub(p, line[j - 1][0])) : 0), 0), most = Math.max(...line.map(([, w]) => w)), some = t.coarse ? [] : chips.map(([u, half, deep]) => [u * M, half * M / long, deep]);
    const js = [...line.keys(), ...some.flatMap(([j, half]) => [-1, -0.8, -0.5, -0.2, 0.2, 0.5, 0.8, 1].map((k) => j + k * half))].filter((j) => j >= 0 && j <= M).sort((a, b) => a - b).filter((j, i, a) => !i || j - a[i - 1] > 0.02);
    const rows = js.map((j) => {
        const a = Math.min(M - 1, Math.floor(j)), f = j - a, [p, w] = [0, 1].map((k) => (k ? mix(line[a][1], line[a + 1][1], f) : line[a][0].map((v, e) => mix(v, line[a + 1][0][e], f)))), slim = Math.min(1, w / (0.55 * most)) * thick;
        const bite = some.reduce((s, [c, half, deep]) => Math.max(s, deep * Math.sqrt(Math.max(0, 1 - ((j - c) / half) ** 2))), 0), edge = Math.min(0.3 * w, bite) - w, line_ = Math.max(Math.min(bevel, 0.4 * w) - w, edge + 0.0012), q = unit(across(a).map((v, e) => mix(v, across(a + 1)[e], f)));
        return { line_, edge, struck: bite > 0.0004, ridge: Math.max(line_, w * ridge), w, put: (v, deep, side) => plus(plus(p, q, v), flat, side * slim * deep) };
    });
    const made = [], strip = (V, side, color) => made.push(lay(t, rows.map((r) => V.map((f) => { const [v, d] = f(r); return r.put(v, d, side); })), { bone, color, out: () => flat.map((x) => x * side) }));
    for (const side of [1, -1]) {
        strip([(r) => [r.edge, 0.015], (r) => [r.line_, 0.3]], side, (j, i) => BLADE.map((x) => x * (rows[j].struck ? 1 : i ? 3.4 : 7)));   // (what is struck out of it is glass again, dark)
        // (Hollow from there to its ridge; and from that to its back.)
        strip([0, 1, 2, 3].map((k) => (r) => [mix(r.line_, r.ridge, k / 3), mix(0.3, 1, (k / 3) ** 1.5)]), side, () => BLADE);
        strip([0, 0.5, 1].map((k) => (r) => [mix(r.ridge, r.w, k), mix(1, 0.45, k)]), side, () => BLADE);
    }
    weld(t, made); lay(t, rows.map((r) => [r.put(r.w, 0.45, 1), r.put(r.w, 0.45, -1)]), { bone, color: () => BLADE, out: (j) => across(Math.round(js[j])) });
}

/** A blade down a line of [place, half its breadth (m)], broad along `across(j)`, thin along `flat`. Sharp at its -1 side; its ridge at `ridge` (-1..1); blunt at its back unless `both`. */
export function blade(t, { line, across, flat, thick, ridge = 0.35, both = false, bone, color = (u, v) => BLADE.map((x) => x * (1 + 7 * ease(-0.55, -1, v))) }) {
    const M = line.length - 1;
    const most = Math.max(...line.map(([, w]) => w)), spot = (j, v, side) => {
        const [p, w] = line[j], a = across(j), slim = Math.min(1, w / (0.55 * most)) * thick;
        const deep = v <= ridge ? (v + 1) / (ridge + 1) : both ? (1 - v) / (1 - ridge) : mix(1, 0.45, (v - ridge) / (1 - ridge));
        // (Hollow ground: its edge is thin a good way in.)
        return plus(plus(p, a, w * v), flat, side * slim * (v <= ridge ? deep ** 1.35 : deep));
    };
    const strip = (V, side) => lay(t, line.map((_, j) => V.map((v) => spot(j, v, side))), { bone, color: (j, i) => color(j / M, V[i]), out: () => flat.map((x) => x * side) });
    const made = []; for (const side of [1, -1]) made.push(strip([0, 1, 2, 3].map((k) => mix(-1, ridge, k / 3)), side), strip([ridge, mix(ridge, 1, 0.5), 1], side));
    weld(t, made);
    if (!both) lay(t, line.map((_, j) => [spot(j, 1, 1), spot(j, 1, -1)]), { bone, color: (j) => color(j / M, 1), out: (j) => across(j) });
}
