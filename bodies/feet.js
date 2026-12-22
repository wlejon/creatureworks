// A bird's legs and feet: a feathered shin, a scaled shank, toes that taper to a claw. What they are covered in is real shapes on a plain skin:
// broad plates down the front of the shank and over the top of each toe, each one's end over the next; small round granules at the sides and behind; a pad
// under each joint of a toe; a claw that comes out of a cuff.  One way for every bird: its lengths and its colours are its own.
//   legs(m, { hip, foot, leg: [shin, shank], toes: [{ turn, long, back }], thick, thigh, down, color, dark, claw, nail, booted }) -> its thighs, as `turned` gives them, and .shanks
import { mix, smooth, over, add, sub, unit, gauss, along } from "./bugs.js";

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], TOP = Math.PI / 2;
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/** A limb's skin as a place to lay things on: rows as `turned` has them, evenly along it; bulge(t, a): how far out it stands past them. at(t, a, h) -> h over it; long: its length (m); half(t): how wide it is there. */
function limb(rows, up, bulge = () => 0) {
    const mid = (t) => along(rows, t).slice(0, 3); let long = 0; for (let i = 0; i < 40; i++) long += Math.hypot(...sub(mid((i + 1) / 40), mid(i / 40)));
    return { rows, bulge, long, half: (t) => along(rows, t)[3], at(t, a, h = 0) {
        const r = along(rows, t), w = unit(sub(mid(Math.min(1, t + 0.01)), mid(Math.max(0, t - 0.01)))), side = unit(cross(up, w)), top = cross(w, side), C = Math.cos(a), Z = Math.sin(a), u = Z > 0 ? r[4] : r[5] ?? r[4], out = unit(add(side.map((v) => v * C / r[3]), top, Z / u));
        return add(add(add(r.slice(0, 3), side, r[3] * C), top, u * Z), out, bulge(t, a) + h);
    } };
}
/** One broad plate across it from t0 to t1, `wide` round to each side of its top: it comes out from under the one before and its end stands over the next, a little bowed. */
function plate(m, L, { t0, t1, wide, high, bow = 0.3, bones, tint }) {
    const U = [0, 0.2, 0.5, 0.74, 0.88, 0.97, 1.03], H = [-0.5, 0.25, 0.62, 0.9, 1, 0.72, -0.35], A = 12;
    m.sheet(U.length - 1, A, (i, j) => {
        const v = 2 * j / A - 1, edge = 1 - Math.abs(v) ** 5, t = mix(t0, t1, U[i] + bow * (0.4 - v * v) * (i ? 1 : 0.6)), h = high * (H[i] * mix(0.35, 1, edge) - 0.9 * Math.abs(v) ** 9), q = Math.max(0, Math.min(1, t));
        return { p: L.at(q, TOP + v * wide, h), c: [...tint(H[i] < 0.3 ? 0.75 : 0.18 * (1 - H[i]) + 0.25 * Math.abs(v) ** 4), 0], ...bones(q) };
    }, false, 0);
}
/** A small round one: a dome of six sides, r across along it and round it. */
function granule(m, L, t, a, r, high, bones, tint, k) {
    const o = m.positions.length / 3, w = L.half(t), b = bones(t), K = 6, put = (p, c) => { const q = m.positions.length / 3; m.positions.push(...p); m.colors.push(...c, 0); m.uvs.push(0, 0); m.bone.push(b.b); m.bone2[q] = b.b2; m.blend[q] = b.w; m.kind.push(0); };
    put(L.at(t, a, high), tint(0));
    for (const [f, h, c] of [[0.62, 0.72, 0.1], [1.04, -0.35, 0.8]]) for (let i = 0; i < K; i++) { const g = 2 * Math.PI * (i + 0.5 * hash(k, 3)) / K, x = f * r * (0.92 + 0.16 * hash(k, 10 + i)); put(L.at(Math.max(0, Math.min(1, t + x * Math.sin(g) / L.long)), a + x * Math.cos(g) / w, h * high), tint(c)); }
    for (let i = 0; i < K; i++) { const p = o + 1 + i, q = o + 1 + (i + 1) % K; m.indices.push(o, p, q, p, p + K, q, q, p + K, q + K); }
}
/** Its covering: plates over the top (each `pitch` of its width there long), granules (`fine` of its width across) over all the rest. from, to: where along it. */
function clad(m, L, { pitch, wide, fine, high = 0.11, from = 0, to = 1, plates = from /* (where its plates begin: before that it is under something) */, bones, color, dark, seed, below = () => 1 }) {
    const tinted = (k) => { const q = 0.86 + 0.26 * hash(k, 1); return (deep) => over(color, dark, Math.min(1, deep + 0.12 * hash(k, 2))).map((v) => v * q); };
    let k = seed; for (let t = plates; t < to;) { const w = L.half(t), d = pitch * w * (0.9 + 0.2 * hash(k, 5)) / L.long, end = t + 1.4 * d > to ? to : t + d; plate(m, L, { t0: t - 0.18 * d, t1: end, wide: wide * (0.97 + 0.06 * hash(k, 6)), high: high * w, bones, tint: tinted(k) }); t = end; k++; }
    // (Row by row round behind, each row's between the last one's.)
    let row = 0; for (let t = from; t < to; row++) {
        const w = L.half(t), g = fine * w, a0 = TOP + 0.95 * wide, all = 2 * (Math.PI - 0.95 * wide), many = Math.max(3, Math.round(all * w / g)), step = all / many;
        for (let i = 0; i <= many; i++) { const a = a0 + (i + (row % 2 ? 0.5 : 0) + 0.24 * (hash(k, 7) - 0.5)) * step; k++; if (a > a0 + all + 0.3 * step) continue; const s = below(t, a); granule(m, L, Math.max(0, Math.min(1, t + 0.2 * (hash(k, 8) - 0.5) * g / L.long)), a, 0.56 * g * (0.9 + 0.2 * hash(k, 9)), 0.26 * g * s, bones, tinted(k), k); }
        t += 0.86 * g / L.long;
    }
}

export function legs(m, { hip, foot, leg, toes, thick: w0, thigh, down, color, dark, claw = [0.035, 0.022, 0.016], nail = 1, booted = false /* (feathered to its toes) */ }) {
    const thighs = [], groove = () => ({ c: over(color, dark, 0.85).map((v) => 0.8 * v) }), shanks = thighs.shanks = [];
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        const K = [hip[0] * s, hip[1], hip[2]], P = [foot[0] * s, foot[1], foot[2]], seed = s > 0 ? 100 : 5100, only = (b) => () => ({ b, b2: b, w: 0 });
        m.hang(`shin${k}`, K, 'body'); thighs.push(m.turned(`shin${k}`, m.rod(K, add(K, [0, -leg[0], 0]), thigh), down, { n: 40, m: 30, up: [0, 0, 1] }));
        const shank = m.hang(`shank${k}`, K, `shin${k}`), S = limb(m.rod(K, add(K, [0, -leg[1], 0]), [[0, 1.3 * w0, 1.55 * w0], [0.09, 1.12 * w0, 1.4 * w0], [0.25, 0.86 * w0, 1.12 * w0], [0.5, 0.78 * w0, 1.02 * w0], [0.75, 0.8 * w0, 1.02 * w0], [0.93, 1.0 * w0, 1.1 * w0], [1, 1.05 * w0]]), [0, 0, 1]);
        shanks.push(m.turned(shank, S.rows, groove, { n: 60, m: 20, up: [0, 0, 1] }));
        if (!booted) clad(m, S, { pitch: 1.75, wide: 1.35, fine: 0.5, high: 0.1, to: 0.955, bones: only(shank), color, dark, seed });
        // (What its toes grow out of: no wider than they are together.)
        const ankle = m.hang(`foot${k}`, P, `shank${k}`), F = limb([[-1.25, 0.35], [-0.8, 0.86], [0, 1.08], [0.7, 0.95], [1.25, 0.4]].map(([z, r]) => [P[0], P[1] - 0.1 * w0, P[2] + z * w0, r * w0, 0.95 * r * w0, 0.95 * r * w0]), [0, 1, 0]);
        m.turned(ankle, F.rows, groove, { n: 24, m: 24 }); clad(m, F, { pitch: 0.62, wide: 1.4, fine: 0.36, high: 0.1, bones: only(ankle), color, dark, seed: seed + 900, plates: booted ? 0.35 : 0.55 });
        toes.forEach((g, i) => {
            const way = g.back ? -1 : 1, half = g.long * 0.5, at = (z, y) => [P[0], P[1] + y, P[2] + way * z], N = nail * w0 / 0.0118, root = 0.0047 * N, tip = Math.max(0.52 * w0, 1.16 * root), end = 0.8 * g.long;
            const toe = m.hang(`toe${k}${i}`, P, `foot${k}`), last = m.hang(`nail${k}${i}`, at(half, 0), `toe${k}${i}`), bones = (t) => ({ b: toe, b2: last, w: smooth(half - 0.9 * w0, half + 0.9 * w0, t * end) });
            // (Thicker at its joints by a little; under each stretch between them a pad.)
            const joints = g.back ? [0.52] : [0.34, 0.64], pads = g.back ? [0.3, 0.84] : [0.2, 0.5, 0.85], R = 8;
            const wide = (t) => mix(0.84 * w0, tip, t ** 0.8) * (1 + 0.07 * joints.reduce((v, j) => v + gauss(t - j, 0.05), 0)), low = (t) => -mix(0.003 + 0.94 * w0, 0.01 + 0.66 * w0, smooth(0, 0.7, t));
            const L = limb(Array.from({ length: R + 1 }, (_, q) => { const t = q / R, h = wide(t); return [...at(t * end, low(t) + 0.98 * h), h, 0.98 * h, 0.98 * h]; }), [0, 1, 0], (t, a) => { const under = Math.max(0, -Math.sin(a)) ** 1.5; return under * wide(t) * (0.3 * pads.reduce((v, j) => v + gauss(t - j, 0.075), 0) - 0.12); });
            m.turned(toe, L.rows, (t, a) => ({ ...groove(), d: L.bulge(t, a), ...bones(t) }), { n: 48, m: 20 });
            clad(m, L, { pitch: 0.95, wide: 1.32, fine: 0.4, high: 0.13, from: 0.1, to: 1, bones, color, dark, seed: seed + 1000 * (i + 1), below: (t, a) => 1 + 0.3 * Math.max(0, -Math.sin(a)) });
            // (Its claw: out of the end of the toe, a little up, then round and down until its point is on the ground its pads are on. Deeper than it is wide, a keel along its back.)
            const y0 = low(1) + 1.05 * tip, C = 9, far = 0.25 * nail * g.long + 0.5 * tip, RISE = 0.5;
            const path = (turn) => { const p = [[end - 0.2 * tip, y0 - 0.12 * root]]; for (let q = 0; q < C; q++) { const a = RISE - turn * ((q + 0.5) / C) ** 0.8; p.push([p[q][0] + far / C * Math.cos(a), p[q][1] + far / C * Math.sin(a)]); } return p; };
            let turn = 0.6; while (turn < 1.9 && path(turn)[C][1] > low(1) - 0.0015 * nail) turn += 0.02; const way0 = path(turn);
            m.turned(last, way0.map(([z, y], q) => { const u = q / C, r = Math.max(0.03 * root, root * (q ? 1 : 0.7) * (1 - u) ** 0.8 * (1 + 0.12 * Math.sin(Math.PI * u))); return [...at(z, y), 0.8 * r, 1.1 * r, 0.95 * r]; }),
                (t, a) => ({ c: over(claw, claw.map((v) => 0.55 * v), smooth(0.3, 0.9, t)), d: root * 0.1 * (1 - t) * (Math.max(0, Math.sin(a)) ** 12 - Math.max(0, -Math.sin(a)) ** 6) }), { n: 40, m: 24 });
            // (The cuff it comes out of: the toe's skin drawn in round its root, a soft rim, longer over its back than under it.)
            const lean = [Math.cos(0.8 * RISE), Math.sin(0.8 * RISE)], cuff = [[-0.75, 1.02 * tip], [-0.2, 1.06 * tip], [0.3, mix(tip, root, 0.45)], [0.62, 1.16 * root], [0.78, 0.98 * root], [0.7, 0.7 * root]].map(([u, r]) => [...at(end + u * tip * lean[0], y0 + (u - 0.2) * tip * lean[1] * 0.6), 0.92 * r, r, r]);
            m.turned(last, cuff, (t, a, p) => { const q = hash(Math.round(9 * t), Math.round(a * 3)); return { c: over(color, dark, 0.12 + 0.35 * smooth(0.72, 0.95, t) + 0.12 * q), d: 0.05 * tip * Math.sin(26 * t) * smooth(0.75, 0.5, t) + 0.12 * tip * Math.max(0, Math.sin(a)) * smooth(0.2, 0.6, t) }; }, { n: 30, m: 24 });
        });
    }
    return thighs;
}
