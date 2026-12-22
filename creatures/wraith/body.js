// What is in the wraith's cloak: nobody. Old linen, wound about somebody who is not there any more: bands about a trunk, two arms, long hands and a neck, with gaps between them that are
// seen into; a thin veil over a face that is not there; a clasp. All of it on bones that nothing else shows.
//   NAMES, AT, UP                 its bones, as it stands at rest: upright, its arms straight down, its palms behind them
//   figure() -> { linen, veil, clasp }     each { P, N, U, C, I, W, B }: places, ways, uv, colours, triangles, and the bones that carry it
//     linen  uv: along the band (m), across it (-1..1)     colour: its own chance, how far to its nearer end (m, x 4), half its width (m, x 10), which kind (0 trunk, 0.5 limb, 1 finger)
//     veil   uv: round it (-1..1), down it (0..1)          colour: how far it is drawn in by a breath, how loose it hangs, how deep the shape under it lies there
//   RAGS                          the strips that hang off it (motion.js moves them): { bone, at, out, long, wide }, as it stands at rest
import { heldBy, making } from '../../bodies/plain.js';
import { V, clamp, random, smooth } from '../../bodies/vec.js';
const TAU = 2 * Math.PI, { sin, cos, exp, PI } = Math, bell = (d, w) => exp(-((d / w) ** 2));

// ── Its bones ────────────────────────────────────────────────────────────────
export const SHOULDER = 0.205, UPPER = 0.31, FORE = 0.32;
const BONES = [['hips', [0, 0.92, 0], null], ['chest', [0, 1.13, -0.012], 'hips'], ['neck', [0, 1.425, -0.004], 'chest'], ['head', [0, 1.49, 0.012], 'neck']];
for (const [k, s] of [['L', 1], ['R', -1]]) BONES.push([`upper${k}`, [SHOULDER * s, 1.36, -0.012], 'chest'], [`fore${k}`, [SHOULDER * s, 1.36 - UPPER, -0.012], `upper${k}`], [`hand${k}`, [SHOULDER * s, 1.36 - UPPER - FORE, -0.012], `fore${k}`],
    [`knuckle${k}`, [SHOULDER * s, 1.36 - UPPER - FORE - 0.088, -0.014], `hand${k}`], [`tips${k}`, [SHOULDER * s, 1.36 - UPPER - FORE - 0.136, -0.014], `knuckle${k}`], [`thumb${k}`, [(SHOULDER - 0.026) * s, 1.36 - UPPER - FORE - 0.03, -0.018], `hand${k}`]);
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, a]) => a), UP = BONES.map(([, , p]) => (p === null ? -1 : OF[p]));
/** The middle of its face, its eyes, and the light in its breast, as it stands. */
export const FACE = [0, 1.605, 0.07], EYE = [0.034, 0.002, 0.052], HEART = [0.012, 1.235, 0.006], CLASP = [0, 1.385, 0.118];

// ── Its shapes ───────────────────────────────────────────────────────────────
/** Numbers at a height, eased from row to row: rows [height, ...], the heights growing. */
const rows = (R) => (h) => { let i = 0; while (i < R.length - 2 && h > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], u = clamp((h - a[0]) / (b[0] - a[0])), k = u * u * (3 - 2 * u); return a.slice(1).map((v, e) => v + (b[e + 1] - v) * k); };
const TRUNK = rows([[0.70, 0.088, 0.070, 0.0], [0.80, 0.104, 0.080, 0.0], [0.92, 0.122, 0.088, 0.0], [1.03, 0.100, 0.076, -0.006], [1.15, 0.130, 0.098, -0.010], [1.27, 0.158, 0.108, -0.010], [1.35, 0.168, 0.088, -0.014], [1.405, 0.084, 0.066, -0.010], [1.44, 0.054, 0.054, -0.002], [1.53, 0.050, 0.054, 0.012]]);
/** Of its trunk, so high, so far round (0 before it, to its left): its place. (Hollow under its ribs, and between them.) */
const trunk = (h, a) => { const [x, z, m] = TRUNK(h), hollow = 0.014 * bell(h - 1.075, 0.05) * bell(cos(a) - 1, 0.5) + 0.004 * sin(h * 118) * smooth(1.12, 1.17, h) * smooth(1.33, 1.28, h); return [(x - hollow) * sin(a), h, m + (z - hollow) * cos(a)]; };
/** Of an arm, so far down it from its shoulder. */
const ARM = rows([[-0.05, 0.050, 0.046], [0.02, 0.052, 0.050], [0.14, 0.040, 0.041], [0.29, 0.032, 0.033], [0.32, 0.034, 0.036], [0.40, 0.034, 0.033], [0.60, 0.021, 0.024], [0.64, 0.024, 0.018], [0.68, 0.036, 0.016], [0.72, 0.038, 0.014]]);
const arm = (s) => (h, a) => { const [x, z] = ARM(h); return [s * (SHOULDER - 0.03 * smooth(0.0, -0.05, h)) + x * sin(a) * s, 1.36 - h, -0.012 + z * cos(a)]; };
/** A finger from its knuckle down: where it is rooted, which way it goes, how thick. */
const finger = (root, way, long, r) => (h, a) => { const u = h / long, x = V.unit(V.cross(way, [0, 0, 1])), z = V.cross(x, way), k = r * (1 - 0.45 * u) * (1 + 0.16 * bell(u - 0.42, 0.09)); return V.add(V.add(root, V.mul(way, h)), V.add(V.mul(x, k * sin(a)), V.mul(z, k * cos(a)))); };

const none = () => ({ P: [], N: [], U: [], C: [], I: [], W: [], B: [] }), whole = (g) => ({ P: Float32Array.from(g.P), N: Float32Array.from(g.N), U: Float32Array.from(g.U), C: Float32Array.from(g.C), I: Uint32Array.from(g.I), W: Float32Array.from(g.W), B: Uint32Array.from(g.B) });
/** The way a shape faces there, by its places. */
const faces = (S, h, a, out) => { const e = 1e-3, f = 0.02, p = V.sub(S(h + e, a), S(h - e, a)), q = V.sub(S(h, a + f), S(h, a - f)), n = V.unit(V.cross(p, q)); return V.dot(n, V.sub(S(h, a), out)) < 0 ? V.mul(n, -1) : n; };
/** A band laid on a shape: from so far round to so far round, its middle at height(a), half as wide as `half`, so far off the shape. Its edges stand off a little, and it is nowhere quite flat. */
function band(g, S, { from, to, height, half, off, bone, kind, chance, step = 0.03, across = 5, mid }) {
    const n = Math.max(3, Math.ceil(Math.abs(to - from) / step)), base = g.P.length / 3, way = V.sub(S(height(from) + 0.001, from + 0.1), S(height(from), from)); let along = 0, was = null, long = 0, before = null;
    for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n, p = S(height(a), a); if (before) long += V.len(V.sub(p, before)); before = p; }
    for (let i = 0; i <= n; i++) {
        const a = from + (to - from) * i / n, h = height(a), here = S(h, a); if (was) along += V.len(V.sub(here, was)); was = here;
        const wide = half * (1 + 0.16 * sin(7 * a + 40 * chance)) * smooth(-0.3, 1, Math.min(i, n - i) / 5);
        for (let j = 0; j < across; j++) {
            const x = 2 * j / (across - 1) - 1, y = h + x * wide, c = mid ? mid(h) : [0, h, 0], f = faces(S, y, a, c), o = off + 0.0022 * x * x * (0.6 + sin(3 * a + 9 * chance + 2 * x)) + 0.0016 * sin(11 * a + 30 * chance + 3 * x) + (x === 0 ? 0.0008 : 0), p = V.add(S(y, a), V.mul(f, o)), [b0, b1, w] = bone(y);
            g.P.push(...p); g.N.push(...f); g.U.push(along, x); g.C.push(chance, Math.min(1, 4 * Math.min(along, long - along)), 10 * half, kind); g.W.push(1 - w, w, 0, 0); g.B.push(OF[b0], OF[b1], 0, 0);
            if (i < n && j + 1 < across) { const k = base + i * across + j; g.I.push(k, k + 1, k + across, k + 1, k + across + 1, k + across); }
        }
    }
    return way;
}

function linen() {
    const g = none(), rnd = random(11), on = (h) => (h < 1.13 ? ['hips', 'chest', smooth(0.98, 1.13, h)] : h < 1.40 ? ['chest', 'neck', smooth(1.36, 1.44, h) * 0.5] : ['neck', 'head', smooth(1.44, 1.53, h)]);
    // Round its trunk, from its loins up: each a turn or two, aslant, some half fallen down. Fewer before its breast, or its light would not be seen.
    for (let i = 0; i < 30; i++) {
        const y = 0.755 + 0.70 * (i + 0.6 * rnd()) / 30, slant = (0.022 + 0.05 * rnd()) * (rnd() < 0.5 ? 1 : -1) * smooth(1.46, 1.36, y), at = TAU * rnd(), turns = 0.75 + 1.1 * rnd(), climb = 0.028 * (rnd() - 0.3), sag = (0.015 + 0.02 * rnd()) * smooth(1.42, 1.3, y);
        band(g, trunk, { from: at, to: at + TAU * turns, height: (a) => y + slant * sin(a - at * 1.7) + climb * (a - at) / TAU - sag * bell(cos(a) - 1, 0.6), half: 0.0165 + 0.010 * rnd(), off: 0.002 + 0.0024 * (i % 4), bone: on, kind: 0, chance: rnd(), step: 0.07, mid: (h) => [0, h, TRUNK(h)[2]] });
    }
    // Over one shoulder and under the other arm, both ways.
    for (const s of [1, -1]) for (let k = 0; k < 2; k++) band(g, trunk, { from: -PI * 0.75, to: PI * 0.75, height: (a) => 1.245 + 0.028 * k + s * 0.115 * sin(a) - 0.03 * bell(cos(a) - 1, 0.5), half: 0.021, off: 0.012 + 0.002 * k, bone: on, kind: 0, chance: rnd(), step: 0.07, mid: (h) => [0, h, TRUNK(h)[2]] });
    for (const s of [1, -1]) {
        const k = s > 0 ? 'L' : 'R', down = (h) => { const d = 1.36 - h; return d < UPPER ? [`upper${k}`, `fore${k}`, 0.5 * smooth(UPPER - 0.045, UPPER, d)] : d < UPPER + 0.045 ? [`upper${k}`, `fore${k}`, 0.5 + 0.5 * smooth(UPPER, UPPER + 0.045, d)] : [`fore${k}`, `hand${k}`, smooth(UPPER + FORE - 0.025, UPPER + FORE + 0.025, d)]; };
        const S = (h, a) => arm(s)(1.36 - h, a), mid = (h) => [s * SHOULDER, h, -0.012];
        // One long strip round and round down each arm, and a second over it the other way, looser.
        for (const [way, from, to, half, pitch, off] of [[1, -0.045, 0.40, 0.0155, 0.036, 0.001], [1, 0.36, 0.715, 0.0125, 0.027, 0.001], [-1, -0.02, 0.30, 0.013, 0.082, 0.0045], [-1, 0.33, 0.66, 0.011, 0.062, 0.0045]]) {
            const turns = (to - from) / pitch, c = rnd(), wob = 0.006 * rnd(); band(g, S, { from: 0, to: way * TAU * turns, height: (a) => 1.36 - from - pitch * Math.abs(a) / TAU + wob * sin(1.3 * a), half, off, bone: down, kind: 0.5, chance: c, step: 0.24, mid });
        }
        // Its hands: long, thin, a strip to each finger, and nothing in them.
        const wrist = AT[OF[`hand${k}`]], knuckle = AT[OF[`knuckle${k}`]];
        for (let f = 0; f < 5; f++) {
            const thumb = f === 4, root = thumb ? [wrist[0] - 0.024 * s, wrist[1] - 0.026, wrist[2] - 0.006] : [knuckle[0] + s * (-0.0255 + 0.0170 * f), knuckle[1] + 0.018 - 0.004 * (f === 3) + 0.003 * (f === 1), knuckle[2] + 0.002 * (f === 1 || f === 2)], way = V.unit(thumb ? [-0.62 * s, -0.78, -0.12] : [s * (-0.10 + 0.075 * f), -1, 0]);
            const long = thumb ? 0.078 : [0.118, 0.132, 0.124, 0.100][f], r = thumb ? 0.0098 : [0.0086, 0.0088, 0.0084, 0.0074][f], F = finger(root, way, long, r), c = rnd(), turns = long / 0.0088;
            const on5 = (h) => (thumb ? [`hand${k}`, `thumb${k}`, smooth(0.0, 0.02, h)] : h < 0.045 ? [`hand${k}`, `knuckle${k}`, smooth(0.004, 0.030, h)] : [`knuckle${k}`, `tips${k}`, smooth(0.054, 0.076, h)]);
            band(g, F, { from: 0, to: TAU * turns, height: (a) => long * a / (TAU * turns), half: 0.0056, off: 0.0004, bone: on5, kind: 1, chance: c, step: 0.5, across: 4, mid: (h) => V.add(root, V.mul(way, h)) });
            band(g, F, { from: 2, to: 2 - TAU * 3.2, height: (a) => long * (0.86 - 0.8 * (2 - a) / (TAU * 3.2)), half: 0.0042, off: 0.0014, bone: on5, kind: 1, chance: rnd(), step: 0.4, across: 3, mid: (h) => V.add(root, V.mul(way, h)) });
        }
        // Across the back of the hand and round between thumb and finger.
        for (let q = 0; q < 3; q++) { const c = rnd(); band(g, S, { from: 0.4 * q, to: 0.4 * q + TAU * 1.15, height: (a) => 1.36 - 0.655 - 0.021 * q + 0.016 * sin(a + q) * (q % 2 ? 1 : -1), half: 0.0125, off: 0.003 + 0.001 * q, bone: down, kind: 0.5, chance: c, step: 0.2, mid }); }
    }
    return whole(g);
}

/** The veil: how a face would lie under it. x, y from the middle of the face (m), and how far it lies out before that. */
const under = (x, y) => { const X = Math.abs(x); return 0.0075 * bell(y - 0.026, 0.011) * bell(X - 0.030, 0.030) - 0.0165 * bell(y - 0.001, 0.0155) * bell(X - 0.034, 0.0185) + 0.019 * bell(x, 0.0105) * bell(y + 0.016, 0.021) + 0.0065 * bell(X - 0.050, 0.019) * bell(y + 0.018, 0.013) - 0.0125 * bell(X - 0.040, 0.018) * bell(y + 0.050, 0.020) - 0.0075 * bell(x, 0.021) * bell(y + 0.054, 0.009) + 0.007 * bell(x, 0.020) * bell(y + 0.086, 0.014); };
function veil() {
    const g = none(), m = 97, n = 131, [cx, cy, cz] = FACE; let k = 0;
    const at = (u, v) => {
        const a = 1.72 * u, y = 0.118 - 0.36 * v, t = clamp((y - 0.0) / 0.123, -1, 1), hang = smooth(-0.075, -0.125, y), round = Math.sqrt(Math.max(0.03, 1 - (y > 0 ? t * t : 0.42 * (Math.min(-y, 0.1) / 0.1) ** 2))), rx = 0.077 * round * (1 - 0.35 * hang), rz = 0.092 * round * (1 - 0.30 * hang), x = rx * sin(a), z = rz * cos(a) - 0.045;
        // (Drawn over what is under it, and in folds where it hangs.)
        const fold = (0.0035 * smooth(0.35, 1, Math.abs(u)) + 0.010 * hang) * sin(17 * u + 3 * sin(4 * v)) + 0.004 * hang * sin(41 * u + 7 * v), face = under(x, y) * smooth(1.0, 0.5, Math.abs(a)) * (1 - hang);
        return [cx + x + fold * sin(a), cy + y, cz + z + face + fold * cos(a) + 0.012 * hang];
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) {
        const u = 2 * i / (m - 1) - 1, v = j / (n - 1), p = at(u, v), e = 0.004, a = V.sub(at(u + e, v), at(u - e, v)), b = V.sub(at(u, v + e), at(u, v - e)), f = V.unit(V.cross(b, a)), x = p[0] - cx, y = p[1] - cy, hang = smooth(-0.06, -0.24, y);
        g.P.push(...p); g.N.push(...f); g.U.push(u, v); g.C.push(bell(x, 0.030) * bell(y + 0.054, 0.018), hang, clamp(0.5 + 25 * under(x, y)), 1); g.W.push(1, 0, 0, 0); g.B.push(OF.head, 0, 0, 0);
        if (i + 1 < m && j + 1 < n) g.I.push(k, k + m, k + 1, k + 1, k + m, k + m + 1); k++;
    }
    return whole(g);
}

/** The clasp at its throat: two round plates and a link between them, of old silver. uv: from the middle of its plate, colour x: 1 its stone. */
function clasp() {
    const g = none(); let base = 0;
    const lathe = (c, way, ring) => { const x = V.unit(V.cross([0, 1, 0], way)), y = V.cross(way, x), M = 40; ring.forEach(([r, h, stone], i) => { const [r0, h0] = ring[Math.max(0, i - 1)], [r1, h1] = ring[Math.min(ring.length - 1, i + 1)], l = Math.hypot(r1 - r0, h1 - h0) || 1; for (let j = 0; j <= M; j++) { const a = TAU * j / M, d = V.add(V.mul(x, cos(a)), V.mul(y, sin(a))), f = V.unit(V.add(V.mul(d, -(h1 - h0) / l), V.mul(way, (r1 - r0) / l))); g.P.push(...V.add(c, V.add(V.mul(d, r), V.mul(way, h)))); g.N.push(...f); g.U.push(r * cos(a) / 0.02, r * sin(a) / 0.02); g.C.push(stone ? 1 : 0, 0, 0, 1); g.W.push(1, 0, 0, 0); g.B.push(OF.chest, 0, 0, 0); if (i + 1 < ring.length && j < M) { const k = base + i * (M + 1) + j; g.I.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); } } }); base = g.P.length / 3; };
    const [, y, z] = CLASP; for (const s of [1, -1]) lathe([0.026 * s, y, z], V.unit([0.25 * s, 0.12, 1]), [[0.0001, 0.0085, 1], [0.0035, 0.0078, 1], [0.0062, 0.0052, 1], [0.0068, 0.0034], [0.0082, 0.0052], [0.0096, 0.0040], [0.0110, 0.0028], [0.0150, 0.0024], [0.0164, 0.0040], [0.0180, 0.0038], [0.0190, 0.0010], [0.0186, -0.0022], [0.0001, -0.0024]]);
    // (Its link: a short bar, bent.)
    { const M = 14, L = 16; for (let i = 0; i <= L; i++) for (let j = 0; j <= M; j++) { const u = 2 * i / L - 1, a = TAU * j / M, d = [0, cos(a), sin(a)], r = 0.0026 * (1 + 0.5 * bell(u, 0.18)); g.P.push(0.012 * u, y - 0.004 * (1 - u * u) + r * d[1], z + 0.004 + r * d[2]); g.N.push(...d); g.U.push(1.2, 0); g.C.push(0, 0, 0, 1); g.W.push(1, 0, 0, 0); g.B.push(OF.chest, 0, 0, 0); if (i < L && j < M) { const k = base + i * (M + 1) + j; g.I.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); } } }
    return whole(g);
}
export const figure = () => ({ linen: linen(), veil: veil(), clasp: clasp() });
/** Its skin's hold on its bones; and what is in the cloak as a plain body, as the tools take one (tools/clay.sh). */
export const held = heldBy(AT.length), make = making({ names: NAMES, at: AT, up: UP, skinOf: () => { const all = none(); for (const g of [linen(), veil()]) { const base = all.P.length / 3; for (const k of ['P', 'N', 'W', 'B']) for (const v of g[k]) all[k].push(v); for (const i of g.I) all.I.push(i + base); } return whole(all); }, parts: () => [] });

// ── What hangs off it ────────────────────────────────────────────────────────
export const RAGS = (() => {
    const rnd = random(5), out = [];
    // About its loins, long: it has no legs, only these. From its wrists and its elbows, short. From its neck, down its back and its breast.
    for (let i = 0; i < 15; i++) { const a = TAU * (i + 0.35 * rnd()) / 15, h = 0.80 + 0.10 * rnd(), p = trunk(h, a); out.push({ bone: 'hips', at: p, out: [sin(a), 0, cos(a)], long: 0.62 + 0.30 * rnd(), wide: 0.052 + 0.030 * rnd() }); }
    for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R'; for (const [b, d, a, long, wide] of [['fore', 0.60, 2.4, 0.42, 0.026], ['fore', 0.55, -2.6, 0.30, 0.022], ['fore', 0.36, 3.1, 0.34, 0.030], ['hand', 0.665, 3.0, 0.24, 0.018]]) out.push({ bone: `${b}${k}`, at: arm(s)(d, a), out: [sin(a) * s, 0, cos(a)], long: long * (0.85 + 0.3 * rnd()), wide }); }
    for (const [a, h, long, wide] of [[0.55, 1.36, 0.42, 0.034], [-0.35, 1.31, 0.30, 0.028], [2.7, 1.38, 0.62, 0.05]]) out.push({ bone: 'chest', at: trunk(h, a), out: [sin(a), 0, cos(a)], long, wide });
    return out;
})();
