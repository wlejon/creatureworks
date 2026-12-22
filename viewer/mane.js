// Long hair that swings: a mane, a forelock, a tail. A few guides (chains of places with weight) are let hang from its bones as it goes, kept out of its body (solid.js);
// and thousands of hairs are drawn between them (mane.bk).
//   mane(scene, read, kept, { pose(t) -> { at: its bones' 4x4, end to end, by: [x, y, z] }, time, loops, wind, floor?: how high the ground is it lies down on }) -> { count, draw(t), destroy() }
//       worked out once for all of an act, so that it can be gone through both ways
//   swinging(scene, read, kept) -> { count, step(dt, at, by, facing, wind), reset(at, by, facing), move(by, facing), destroy() }
//       worked out as it goes, for one that is ridden or driven: nobody knows where it will be next
// kept: maps/<creature>_solid.json's: bones, parts and `hair`: { sets: [{ name, hairs, locks, spread, uneven?: how much shorter its shortest lock is (0.34), tapers?: how much closer it is at its end (0..1), falls?: { many, ragged, point, drawn } the greater locks its locks fall in: how many, how much shorter the shortest is, how much shorter one's outer hairs are than its middle ones, how far they are drawn to that (0..1), heavy?: how many times its own weight more it is pulled down by where it is thrown up over its root (0), guides: [{ bones: [a, b, how much b], at, way, long, out, off }] }], meets: { set: bones' names }, colour, tip,
//     fine?: how wide a hair is (1), dull?: how much less it shines, loose?: how much less its locks draw together toward their ends (0..1) }
import { deep, solid } from "../motion/solid.js";
/** Who has such hair. (What else is long-haired wears it in its coat: lib/look/strands.js.) */
export const HAIRED = ['horse'];
const N = 10, RATE = 60, SUB = 2, TAU = 2 * Math.PI, STILL = [0, 0, 0];
/** Its guides, let hang: where they are (x: three numbers a place, N places a guide, in the world), and what moves them on. */
function hanging(kept) {
    const guides = kept.hair.sets.flatMap((s, k) => s.guides.map((g) => ({ ...g, set: k, seg: g.long / (N - 1) }))), G = guides.length, rest = kept.bones.map(([, p]) => p), nb = rest.length, S = solid(kept), heavy = guides.map((q) => kept.hair.sets[q.set].heavy ?? 0);
    // (A long trunk is many parts, one hardly further than the last: every third will do.)
    const meets = kept.hair.sets.map((s) => { const all = S.of((n) => new RegExp(kept.hair.meets[s.name]).test(n)); return all.filter((p, i) => p.l2 > 0.004 || i % 3 === 0); });
    const x = new Float64Array(3 * N * G), was = new Float64Array(3 * N * G), M = Array.from({ length: nb }, () => new Float64Array(9)), J = Array.from({ length: nb }, () => new Float64Array(3)), root = [0, 0, 0];
    /** Its bones, where they are in the world: as `at` has them, turned by R (rows), then moved by `by`. */
    const stand = (at, by, R) => {
        for (let b = 0; b < nb; b++) {
            const o = 16 * b, m = M[b], j = J[b];
            for (let c = 0; c < 4; c++) {
                const p = at[o + 4 * c], q = at[o + 4 * c + 1], r = at[o + 4 * c + 2], X = R ? R[0] * p + R[1] * q + R[2] * r : p, Y = R ? R[3] * p + R[4] * q + R[5] * r : q, Z = R ? R[6] * p + R[7] * q + R[8] * r : r;
                if (c < 3) { m[c] = X; m[3 + c] = Y; m[6 + c] = Z; } else { j[0] = X + by[0]; j[1] = Y + by[1]; j[2] = Z + by[2]; }
            }
        }
    };
    const turn = (b, v, e) => M[b][3 * e] * v[0] + M[b][3 * e + 1] * v[1] + M[b][3 * e + 2] * v[2];
    const place = ({ bones: [a, b, w], at }, p) => { const u = at.map((v, e) => v - rest[a][e]), z = at.map((v, e) => v - rest[b][e]); for (let e = 0; e < 3; e++) p[e] = (1 - w) * (turn(a, u, e) + J[a][e]) + w * (turn(b, z, e) + J[b][e]); };
    /**
     * One short while on: each falls, is slowed by the air, is drawn back to its length, and kept out of what it hangs over.
     * how: { dt, of (this while, of the last one), air (how the air goes), own (how it goes itself), blows (how hard the air comes at it), gusts, clock }
     */
    const step = ({ dt, of = 1, air, own = STILL, blows, gusts, clock, floor }, solidNow) => {
        const g = -9.81 * dt * dt;
        for (let k = 0; k < G; k++) {
            const q = guides[k], L = q.seg, o = 3 * N * k; place(q, root);
            // (Behind its head the air is slower, and turns over on itself: no two locks have the same of it, and it comes and goes.)
            const stir = 0.5 + 0.5 * Math.sin(7.3 * k), open = 0.5 + 0.22 * stir;
            for (let i = 1; i < N; i++) {
                const p = o + 3 * i, slow = Math.exp(-dt * (2.2 + 1.2 * i / N));
                for (let e = 0; e < 3; e++) { const a = (air[e] * open + own[e] * (1 - open) + blows * (e === 1 ? 0.2 : 0.13) * Math.sin(TAU * gusts[e] * clock + 2.1 * k + 1.9 * e - 0.5 * i)) * dt, v = ((x[p + e] - was[p + e]) * of - a) * slow + a; was[p + e] = x[p + e]; x[p + e] += v + (e === 1 ? g : 0) * (0.92 + 0.08 * stir + (/* (thrown up over its root, it is a mass that drags on itself, not hairs that fly) */ heavy[k] && x[p + 1] > root[1] ? heavy[k] : 0)); }
            }
            for (let e = 0; e < 3; e++) { x[o + e] = root[e]; was[o + e] = root[e]; }
            // (It comes out of its skin the way its root is set, and bends from there.)
            for (const [i, s] of [[1, 0.35], [2, 0.08]]) { const p = o + 3 * i; for (let e = 0; e < 3; e++) { const to = root[e] + L * i * turn(q.bones[0], q.way, e); x[p + e] += s * (to - x[p + e]); } }
            // (What comes to the ground lies on it, and is held there.)
            if (floor !== undefined) for (let i = 1; i < N; i++) { const p = o + 3 * i, low = floor + 0.012 + 0.02 * stir; if (x[p + 1] < low) { x[p + 1] = low; for (let e = 0; e < 3; e++) was[p + e] += 0.6 * (x[p + e] - was[p + e]); } }
            if (solidNow) for (let i = 1; i < N; i++) { const p = o + 3 * i; for (const part of solidNow[q.set]) { const h = deep(part, x[p], x[p + 1], x[p + 2], q.off ?? 0.012); if (h) { const d = Math.min(0.03, h[0]); /* (what it rubs on goes as it does) */ for (let e = 0; e < 3; e++) { x[p + e] += d * h[1 + e]; was[p + e] += 0.75 * d * h[1 + e] + 0.25 * (x[p + e] - was[p + e] - own[e] * dt); } } } }
            for (let r = 0; r < 3; r++) for (let i = 1; i < N; i++) {
                const p = o + 3 * i, a = p - 3, dx = x[p] - x[a], dy = x[p + 1] - x[a + 1], dz = x[p + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, s = (l - L) / l, up = i === 1 ? 0 : 0.35, down = 1 - up;
                x[p] -= down * s * dx; x[p + 1] -= down * s * dy; x[p + 2] -= down * s * dz; if (up) { x[a] += up * s * dx; x[a + 1] += up * s * dy; x[a + 2] += up * s * dz; }
            }
            // (However hard it is pulled it is never drawn out by more than a tenth.)
            for (let i = 1; i < N; i++) { const p = o + 3 * i, a = p - 3, dx = x[p] - x[a], dy = x[p + 1] - x[a + 1], dz = x[p + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz), s = 1.1 * L / l; if (s < 1) { x[p] = x[a] + s * dx; x[p + 1] = x[a + 1] + s * dy; x[p + 2] = x[a + 2] + s * dz; } }
        }
    };
    return {
        G, x, was, stand, step, bodies: () => meets.map((L) => L.map((p) => S.put(p, M, J))),
        /** Laid down its body, before it has hung at all. */
        lay() { for (const [k, q] of guides.entries()) { place(q, root); for (let i = 0; i < N; i++) for (let e = 0; e < 3; e++) x[3 * (N * k + i) + e] = was[3 * (N * k + i) + e] = root[e] + q.seg * i * (0.35 * turn(q.bones[0], q.way, e) + (e === 1 ? -0.9 : 0)); } },
        /** Which way is out of it, at each guide, four numbers each. */
        outs(to) { for (const [k, q] of guides.entries()) for (let e = 0; e < 3; e++) to[4 * k + e] = turn(q.bones[0], q.out, e); return to; },
    };
}
/** Its hairs: each a ribbon from its root to its tip, between two guides of its set. put(places: four numbers each, about `by`; by; its yaw; outs: which way is out of it at each guide, if that has changed). */
function ribbons(scene, read, kept) {
    const { sets } = kept.hair, guides = sets.flatMap((s) => s.guides), G = guides.length; let seed = 7; const any = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const SEG = 14, many = sets.reduce((s, q) => s + q.hairs, 0), V = 2 * (SEG + 1) * many, P = new Float32Array(3 * V), U = new Float32Array(2 * V), C = new Float32Array(4 * V), I = new Uint32Array(6 * SEG * many); let v = 0, n = 0, from = 0;
    for (const s of sets) {
        const last = s.guides.length - 1, some = (k, j) => { const q = Math.sin(k * 41.317 + j * 17.77 + 2.3) * 24634.6345; return q - Math.floor(q); };
        for (let h = 0; h < s.hairs; h++) {
            // (They go in locks: each stands by itself at its root, and goes in to the middle of its lock toward its end. No two locks are as long, and few hairs of one are as long as it.)
            const L = Math.floor(any() * s.locks), own = (k) => { const q = Math.sin(L * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); }, middle = Math.max(0.02, Math.min(last - 0.02, (L + own(1)) / s.locks * last)), g = Math.max(0, Math.min(last - 1e-3, middle + (any() + any() - 1) * 1.5 * last / s.locks));
            // (And its locks in greater ones, if it is told of those: each as long as it likes, its middle hairs the longest, drawn together to a point.)
            let short = 1, draw = 0; if (s.falls) {
                const { many, ragged = 0.4, point = 0.4, drawn: pull = 0.6 } = s.falls, u = g / last * many, edge = (k) => k + (k > 0 && k < many ? 0.7 * (some(k, 1) - 0.5) : 0); let k = Math.min(many - 1, Math.floor(u)); if (u < edge(k)) k--; else if (u >= edge(k + 1)) k++; k = Math.max(0, Math.min(many - 1, k));
                const a = edge(k), b = edge(k + 1), d = (u - (a + b) / 2) / ((b - a) / 2); short = (1 - ragged * some(k, 2)) * (1 - point * Math.min(1, Math.abs(d)) ** 1.6); draw = pull * (0.6 + 0.4 * some(k, 3)) * -d * (b - a) / 2 / many * last / (0.85 * Math.max(0.05, 1 - (kept.hair.loose ?? 0)));
            }
            const at = [from + g, short * (1 - (s.uneven ?? 0.34) * own(2)) * (1 - 0.5 * any() ** 2), any(), own(3)], spread = s.spread, dx = spread[0] * ((own(4) - 0.5) * 1.2 + 0.4 * (any() + any() - 1)), dz = spread[1] * ((own(5) - 0.5) * 1.2 + 0.4 * (any() + any() - 1));
            for (let j = 0; j <= SEG; j++) for (const side of [0, 1]) { const in1 = 1 - (s.tapers ?? 0) * (j / SEG) ** 1.5; P.set([dx * in1, 0.05 * (middle - g + draw), dz * in1], 3 * v); U.set([j / SEG, side], 2 * v); C.set(at, 4 * v); if (j < SEG && side) { const a = v - 1; I.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], n); n += 6; } v++; }
        }
        from += s.guides.length;
    }
    const thread = bro.kernel.createBuffer(16 * N * G), faces = bro.kernel.createBuffer(new Float32Array(guides.flatMap((g) => [...g.out, 0]))), normals = new Float32Array(3 * V); for (let i = 0; i < V; i++) normals[3 * i + 1] = 1;
    const node = scene.createMesh({ name: 'mane', data: new Mesh({ positions: P, normals, uvs: U, colors: C, indices: I }), roughness: 0.42, metallic: 0, twoSided: true, cullMargin: 8 });
    node.setShader({ module: read('viewer/mane.bk'), file: 'mane.bk', uniforms: { size: [N, G, 0, kept.hair.fine ?? 1], root: [...kept.hair.colour, kept.hair.dull ?? 0], tip: [...kept.hair.tip, kept.hair.loose ?? 0], at: [0, 0, 0, 0] } }); node.setShaderBuffer('thread', thread); node.setShaderBuffer('faces', faces);
    return { count: V, node, put(places, by, yaw = 0, outs = null) { thread.write(places); if (outs) faces.write(outs); node.setPosition(...by); node.setShaderUniform('at', [...by, yaw]); }, destroy() { node.destroy(); thread.destroy?.(); faces.destroy?.(); } };
}
export function mane(scene, read, kept, { pose, time, loops = false, wind = STILL, floor = undefined }) {
    const H = hanging(kept), { G, x } = H, steps = Math.round(time * RATE) + 1, kept4 = new Float32Array(4 * N * G * steps), now = new Float32Array(4 * N * G), blows = Math.hypot(...wind), gusts = [3, 2, 4].map((n) => (loops ? Math.max(1, Math.round(n * time)) / time : n));
    // (Its bones go evenly: where they are is asked at each while, not once for both. How it goes itself: by what it has moved since the one before.)
    const each = 1 / RATE / SUB, own = [0, 0, 0]; let from = null;
    const run = (t) => { for (let s = SUB - 1; s >= 0; s--) { const u = t - s * each, { at, by } = pose(clamp(u)); for (let e = 0; e < 3; e++) own[e] = from ? (by[e] - from[e]) / each : 0; from = [...by]; H.stand(at, by); H.step({ dt: each, air: wind, own, blows, gusts, clock: u, floor }, s ? null : H.bodies()); } };
    const clamp = (t) => (loops ? ((t % time) + time) % time : Math.max(0, Math.min(time - 1e-3, t)));
    { const { at, by } = pose(clamp(0)); H.stand(at, by); H.lay(); }
    // (It has hung, or gone its round, a while before it is seen. What goes round is kept from its last round, its end let run into its beginning.)
    const before = loops ? Math.ceil(3 / time) * time : 2.5; for (let i = Math.round(-before * RATE); i < 0; i++) run(loops ? clamp(i / RATE) : 0);
    const keep = (i, share = 1) => { for (let k = 0; k < N * G; k++) for (let e = 0; e < 3; e++) { const o = 4 * (N * G * i + k) + e; kept4[o] += share * (x[3 * k + e] - kept4[o]); } };
    for (let i = 0; i < steps; i++) { run(clamp(i / RATE)); keep(i); }
    if (loops) { const n = Math.min(12, steps >> 2); for (let i = 0; i < n; i++) { run(clamp(i / RATE)); keep(i, 1 - i / n); } }
    const R = ribbons(scene, read, kept);
    return {
        count: R.count, guides: G,
        /** (`by`: where in the world its middle is: it is drawn about that, so that it is seen wherever it goes.) */
        draw(t, by = STILL) {
            const f = Math.min(steps - 1.001, clamp(t) * RATE), i = Math.floor(f), u = f - i, a = 4 * N * G * i, b = a + 4 * N * G; for (let k = 0; k < now.length; k++) now[k] = kept4[a + k] + (kept4[b + k] - kept4[a + k]) * u - (by[k & 3] ?? 0); R.put(now, by);
        },
        /** What its guides do, for judging: [x, y, z] of one's place at step i. */
        at: (i, g, k) => { const o = 4 * (N * G * i + N * g + k); return [kept4[o], kept4[o + 1], kept4[o + 2]]; }, steps,
        destroy: R.destroy,
    };
}
/** A way of facing, a yaw (rad, 0 along +z) or a quaternion [x, y, z, w], as rows. */
const rows = (f) => { if (typeof f === 'number') { const c = Math.cos(f), s = Math.sin(f); return [c, 0, s, 0, 1, 0, -s, 0, c]; } const [x, y, z, w] = f; return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; };
const app = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]], back = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
/**
 * at: its bones' 4x4, as its body's pose() is given them; by, facing: where its body is put (move()'s or put()'s); wind: how the air goes in the world, m/s.
 * Once a frame, after the body is posed: step(dt, at, by, facing). Set down somewhere else: reset(at, by, facing), and its hair goes with it as it hangs.
 */
export function swinging(scene, read, kept) {
    const H = hanging(kept), { G, x, was } = H, R = ribbons(scene, read, kept), now = new Float32Array(4 * N * G), outs = new Float32Array(4 * G), GUSTS = [3, 2, 4], EACH = 1 / (RATE * SUB), FAR = 4, LONG = 0.25;
    let last = null, dt0 = EACH, clock = 0, goes = [0, 0, 0], mid = null;
    const draw = (by, turns) => { for (let k = 0; k < N * G; k++) for (let e = 0; e < 3; e++) now[4 * k + e] = x[3 * k + e] - by[e]; R.put(now, by, Math.atan2(turns[2], turns[8]), H.outs(outs)); };
    const remember = (at, by, turns) => { last = { at: Float64Array.from(at), by: [...by], turns }; mid ??= new Float64Array(at.length); };
    const put = (at, by, facing) => {
        const turns = rows(facing);
        if (!last) { H.stand(at, by, turns); H.lay(); const solidNow = H.bodies(); for (let i = 0; i < 180; i++) H.step({ dt: EACH, air: STILL, blows: 0, gusts: GUSTS, clock: 0 }, i % SUB ? solidNow : null); goes = [0, 0, 0]; dt0 = EACH; }
        else {
            for (const A of [x, was]) for (let k = 0; k < N * G; k++) { const p = app(turns, back(last.turns, [0, 1, 2].map((e) => A[3 * k + e] - last.by[e]))); for (let e = 0; e < 3; e++) A[3 * k + e] = p[e] + by[e]; }
            goes = app(turns, back(last.turns, goes)); H.stand(at, by, turns);
        }
        remember(at, by, turns); draw(by, turns);
    };
    return {
        count: R.count, guides: G, node: R.node, reset: put,
        /** (A jump of more than 4 m, or a quarter of a second without a step, is taken for being set down somewhere else.) */
        step(dt, at, by, facing = 0, wind = STILL) {
            if (!(dt > 0)) { if (!last) put(at, by, facing); return; }
            if (!last || dt > LONG || Math.hypot(by[0] - last.by[0], by[1] - last.by[1], by[2] - last.by[2]) > FAR) return put(at, by, facing);
            const turns = rows(facing), n = Math.max(1, Math.round(dt / EACH)), each = dt / n, soon = 1 - Math.exp(-dt / 0.08); for (let e = 0; e < 3; e++) goes[e] += soon * ((by[e] - last.by[e]) / dt - goes[e]);
            const blows = Math.hypot(goes[0] - wind[0], goes[1] - wind[1], goes[2] - wind[2]);
            // (Between two frames its bones go evenly from where they were.)
            for (let s = 1; s <= n; s++) {
                const u = s / n, T = turns.map((v, i) => last.turns[i] + (v - last.turns[i]) * u); clock += each; for (let i = 0; i < mid.length; i++) mid[i] = last.at[i] + (at[i] - last.at[i]) * u;
                H.stand(mid, by.map((v, e) => last.by[e] + (v - last.by[e]) * u), T); H.step({ dt: each, of: each / dt0, air: wind, own: goes, blows, gusts: GUSTS, clock }, (n - s) % SUB ? null : H.bodies()); dt0 = each;
            }
            remember(at, by, turns); draw(by, turns);
        },
        /** Where its guides are: [x, y, z] in the world. */
        at: (g, k) => { const o = 3 * (N * g + k); return [x[o], x[o + 1], x[o + 2]]; },
        destroy: R.destroy,
    };
}
