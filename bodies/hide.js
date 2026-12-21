// A skin and what it is covered in, as real shapes and not as shading: scales, granules, plates, spines, each its own small solid
// planted on the skin, shaped to fit between its neighbours, and held by the bones that hold the skin under it. They have edges
// against the sky, they shade each other, and as the skin bends they stay whole and the skin between them shows.
//
//   const hide = covered({ P, N, I, W, B }, { say, seeds, apart, ... })      over a plain skin (its places, normals, triangles, and its bones' weights and numbers,
//                                                                       four a vertex; taubin and evened ease one): a mesh, and where each piece is
//
// `say(p, n, v)` is asked at each place for what grows there: null (nothing), or
//   { r         how wide, half across (m)
//     way       which way it lies (a scale's point, a feather's tip); long: how much longer that way than across (1)
//     high      how high it stands, by its r (0.4)
//     flat      0 a dome .. 1 a plate with a hard edge;  point: 0 .. 1 drawn up to a point;  lean: how far its top is carried along `way`, by its r
//     group     pieces of two groups do not press on each other (either lip); or apart(g, h) says which two do not }
// `seeds` are pieces put where they are wanted ({ p, n, r, ... }) before the rest: a crest, a row of lips.
import { V, clamp, random } from './vec.js';

/** Who is next to whom: { start, to }, the vertices round v being to[start[v]..start[v + 1]]. */
export function neighbours(I, n) {
    const many = new Int32Array(n + 1); for (const i of I) many[i + 1] += 2; for (let i = 0; i < n; i++) many[i + 1] += many[i];
    const all = new Int32Array(many[n]), at = many.slice(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3]; all[at[a]++] = b; all[at[b]++] = a; }
    const start = new Int32Array(n + 1), to = []; for (let v = 0; v < n; v++) { const own = [...new Set(all.subarray(many[v], many[v + 1]))]; for (const u of own) to.push(u); start[v + 1] = to.length; }
    return { start, to: Int32Array.from(to) };
}
/** Smooth normals of a mesh. */
export function normalsOf(P, I, N = new Float32Array(P.length)) {
    N.fill(0);
    for (let t = 0; t < I.length; t += 3) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } }
    for (let i = 0; i < N.length; i += 3) { const l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    return N;
}
/** P eased of small bumps where much(v) > 0, in and out by turns so that it does not shrink. */
export function taubin(P, near, much, rounds) {
    const n = P.length / 3, { start, to } = near, on = [], D = new Float32Array(3 * n); for (let v = 0; v < n; v++) { const k = much(v); if (k > 0 && start[v + 1] > start[v]) on.push([v, k]); }
    for (let r = 0; r < rounds; r++) { const by = r % 2 ? -0.53 : 0.50;
        for (const [v] of on) { let x = 0, y = 0, z = 0; const a = start[v], b = start[v + 1], g = 1 / (b - a); for (let q = a; q < b; q++) { const u = 3 * to[q]; x += P[u]; y += P[u + 1]; z += P[u + 2]; } D[3 * v] = x * g - P[3 * v]; D[3 * v + 1] = y * g - P[3 * v + 1]; D[3 * v + 2] = z * g - P[3 * v + 2]; }
        for (const [v, k] of on) for (let e = 0; e < 3; e++) P[3 * v + e] += by * k * D[3 * v + e]; }
}
/** Each vertex's hold by its bones evened along the skin, times(v) rounds: { W, B }, four a vertex. */
export function evened(w, b, K, near, times) {
    const n = w.length / 4, { start, to } = near, T = Int32Array.from({ length: n }, (_, v) => times(v)), most = T.reduce((a, v) => Math.max(a, v), 0); let A = new Float32Array(n * K), Z = new Float32Array(n * K);
    for (let i = 0; i < 4 * n; i++) A[(i >> 2) * K + b[i]] += w[i];
    const step = (r) => { for (let v = 0; v < n; v++) { const a = start[v], e = start[v + 1], s = v * K; if (r >= T[v] || e === a) { for (let k = 0; k < K; k++) Z[s + k] = A[s + k]; continue; } const g = 0.6 / (e - a); for (let k = 0; k < K; k++) Z[s + k] = 0.4 * A[s + k]; for (let j = a; j < e; j++) { const u = to[j] * K; for (let k = 0; k < K; k++) Z[s + k] += g * A[u + k]; } } };
    for (let r = 0; r < most; r++) { step(r); [A, Z] = [Z, A]; }
    const W = new Float32Array(4 * n), B = new Uint32Array(4 * n);
    for (let v = 0; v < n; v++) { let sum = 0; for (let q = 0; q < 4; q++) { let best = 0, at = 0; for (let k = 0; k < K; k++) if (A[v * K + k] > best) { best = A[v * K + k]; at = k; } W[4 * v + q] = best; B[4 * v + q] = at; A[v * K + at] = 0; sum += best; } for (let q = 0; q < 4; q++) W[4 * v + q] /= sum || 1; }
    return { W, B };
}
/** Places kept by where they are, within `box` (lo, hi): put(i, x, y, z), near(x, y, z, reach) -> how many, their numbers in `found`. */
export function grid(size, [lo, hi], most) {
    const nx = Math.ceil((hi[0] - lo[0]) / size) + 3, ny = Math.ceil((hi[1] - lo[1]) / size) + 3, nz = Math.ceil((hi[2] - lo[2]) / size) + 3, head = new Int32Array(nx * ny * nz).fill(-1), next = new Int32Array(most).fill(-1), found = new Int32Array(8192);
    const cx = (v) => Math.max(0, Math.min(nx - 1, Math.floor((v - lo[0]) / size) + 1)), cy = (v) => Math.max(0, Math.min(ny - 1, Math.floor((v - lo[1]) / size) + 1)), cz = (v) => Math.max(0, Math.min(nz - 1, Math.floor((v - lo[2]) / size) + 1));
    return { found, put(i, x, y, z) { const k = (cx(x) * ny + cy(y)) * nz + cz(z); next[i] = head[k]; head[k] = i; },
        near(x, y, z, reach) { let many = 0; const a1 = cx(x + reach), b0 = cy(y - reach), b1 = cy(y + reach), d0 = cz(z - reach), d1 = cz(z + reach); for (let a = cx(x - reach); a <= a1; a++) for (let b = b0; b <= b1; b++) for (let d = d0; d <= d1; d++) for (let i = head[(a * ny + b) * nz + d]; i >= 0 && many < 8192; i = next[i]) found[many++] = i; return many; } };
}
const boxOf = (P, more = 0) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const e = i % 3; if (P[i] < lo[e]) lo[e] = P[i]; if (P[i] > hi[e]) hi[e] = P[i]; } return [lo.map((v) => v - more), hi.map((v) => v + more)]; };
/** What make() gives ({ count, pieces, P, N, U, W, B, I, each }), kept in `file` and read from there while `key` (the text it all depends on) is the same. */
export function keptIn(file, key, make) {
    const fs = require('fs'); let h = 2166136261; for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619); h >>>= 0;
    const parts = [['P', Float32Array], ['N', Float32Array], ['U', Float32Array], ['W', Float32Array], ['B', Uint32Array], ['I', Uint32Array]];
    if (fs.existsSync(`${file}.json`)) { const j = JSON.parse(fs.readFileSync(`${file}.json`, 'utf8')); if (j.key === h) { const raw = fs.readFileSync(`${file}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); let at = 0; const o = { count: j.count, each: j.each, pieces: j.pieces }; for (const [k, T] of parts) { o[k] = new T(all, at, j.long[k]); at += 4 * j.long[k]; } return o; } }
    const o = make(), long = Object.fromEntries(parts.map(([k]) => [k, o[k].length])), all = new Uint8Array(4 * Object.values(long).reduce((a, b) => a + b, 0)); let at = 0; for (const [k] of parts) { all.set(new Uint8Array(o[k].buffer, o[k].byteOffset, o[k].byteLength), at); at += o[k].byteLength; }
    fs.writeFileSync(`${file}.bin`, all); fs.writeFileSync(`${file}.json`, JSON.stringify({ key: h, count: o.count, each: o.each, long, pieces: o.pieces.map((g) => ({ p: g.p.map((v) => +v.toFixed(5)), n: g.n.map((v) => +v.toFixed(3)), r: +g.r.toFixed(5), kind: g.kind })) })); return o;
}

/**
 * skin { P, N, I, W, B } covered. seeds: pieces set by hand ({ p, n, ...what say gives }), which are not moved and which the rest make room for.
 * round: how many corners a piece is drawn with; rings: how far out each ring of it is (0..1; one past 1 goes down into the skin).
 * rounds: how often they shift to fit; tight: how much of its room each fills.
 * Its uv is (which piece, how far out from its middle 0..1). `pieces`: { p, n, t, r, ...} for each.
 */
export function covered(skin, { say, seeds = [], seed = 5, round = 10, rings = [0.42, 0.74, 0.93, 1.05], rounds = 6, tight = 0.97, close = 1, sharp = 7, apart = (g, h) => g.group !== h.group }) {
    const { P, N, I, W, B } = skin, n = P.length / 3, rnd = random(seed), at3 = (A, v) => [A[3 * v], A[3 * v + 1], A[3 * v + 2]];
    // The skin by place, to lay things on it: where it is, and which way it faces, near any place.
    let edge = 0; for (let t = 0; t < I.length; t += 300) edge += V.len(V.sub(at3(P, I[t]), at3(P, I[t + 1]))); edge /= Math.ceil(I.length / 300);
    const box = boxOf(P, 0.02), under = grid(1.5 * edge, box, n); for (let v = 0; v < n; v++) under.put(v, P[3 * v], P[3 * v + 1], P[3 * v + 2]);
    const s2 = 1 / (1.1 * edge) ** 2, beyond = (2.2 * edge) ** 2, lay = (p, m) => { let sum = 0, h = 0, x = 0, y = 0, z = 0, best = 1e9, who = -1; const px = p[0], py = p[1], pz = p[2], mx = m[0], my = m[1], mz = m[2], many = under.near(px, py, pz, 2.2 * edge), found = under.found;
        for (let q = 0; q < many; q++) { const v = found[q], o = 3 * v, dx = px - P[o], dy = py - P[o + 1], dz = pz - P[o + 2], d = dx * dx + dy * dy + dz * dz; if (d > beyond || mx * N[o] + my * N[o + 1] + mz * N[o + 2] < 0.1) continue; const w = Math.exp(-d * s2) + 1e-9, up = dx * N[o] + dy * N[o + 1] + dz * N[o + 2]; sum += w; h += w * up; x += w * N[o]; y += w * N[o + 1]; z += w * N[o + 2]; if (d < best) { best = d; who = v; } }
        if (who < 0) return { p, n: m, v: -1 }; const q = V.unit([x, y, z]); return { p: V.sub(p, V.mul(q, h / sum)), n: q, v: who }; };

    // ── Planted: tried at random all over it, as thickly as they are small, each kept if it has room.
    const list = [], frame = (g) => { const w = g.way ?? [0, 0, -1], t = V.sub(w, V.mul(g.n, V.dot(w, g.n))); g.t = V.len(t) > 1e-4 ? V.unit(t) : V.unit(V.cross(g.n, [1, 0.3, 0])); g.b = V.cross(g.n, g.t); g.long ??= 1; g.high ??= 0.4; return g; };
    const tries = [], much = []; let all = 0, widest = 0;
    for (let t = 0; t < I.length; t += 3) { const a = at3(P, I[t]), area = V.len(V.cross(V.sub(at3(P, I[t + 1]), a), V.sub(at3(P, I[t + 2]), a))) / 2, g = say(a, at3(N, I[t]), I[t]); if (!g) continue; widest = Math.max(widest, g.r * (g.long ?? 1)); const k = 9 * close * area / (g.r * g.r * (g.long ?? 1)); all += k; tries.push(t); much.push(k); }
    for (const g of seeds) widest = Math.max(widest, g.r * (g.long ?? 1));
    const where = grid(2 * widest, box, Math.ceil(all) + seeds.length + 9), far = (g, q) => { const d = V.sub(q, g.p), x = V.dot(d, g.t) / g.long, y = V.dot(d, g.b), z = V.dot(d, g.n); return Math.sqrt(x * x + y * y + z * z); };
    const room = (g, k) => { const many = where.near(g.p[0], g.p[1], g.p[2], (g.r * g.long + widest) * k); for (let q = 0; q < many; q++) { const h = list[where.found[q]]; if (apart(g, h) || V.dot(h.n, g.n) < -0.2) continue; if (Math.min(far(g, h.p), far(h, g.p)) < k * (g.r + h.r)) return false; } return true; };
    const keep = (g) => { where.put(list.length, g.p[0], g.p[1], g.p[2]); list.push(g); };
    for (const s of seeds) { const l = lay(s.p, s.n), g = frame({ ...s, p: l.p, n: l.v < 0 ? s.n : l.n, v: l.v, set: true }); keep(g); }
    const some = []; tries.forEach((t, i) => { const k = Math.floor(much[i]) + (rnd() < much[i] % 1 ? 1 : 0); for (let j = 0; j < k; j++) some.push([t, rnd()]); }); some.sort((a, b) => a[1] - b[1]);
    for (const [t] of some) { let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const c = 1 - a - b, p = [0, 0, 0], m = [0, 0, 0]; for (let e = 0; e < 3; e++) { p[e] = c * P[3 * I[t] + e] + a * P[3 * I[t + 1] + e] + b * P[3 * I[t + 2] + e]; m[e] = c * N[3 * I[t] + e] + a * N[3 * I[t + 1] + e] + b * N[3 * I[t + 2] + e]; }
        const v = I[t + (c > a ? (c > b ? 0 : 2) : a > b ? 1 : 2)], u = V.unit(m), s = say(p, u, v); if (!s) continue; const g = frame({ ...s, p, n: u, v }); if (room(g, 0.80)) keep(g); }

    // ── Each fits itself between its neighbours: how far out its edge is each way, half way to each of them by their sizes, its corners rounded.
    const count = list.length, FINE = 24, C = Array.from({ length: FINE }, (_, k) => [Math.cos(2 * Math.PI * k / FINE), Math.sin(2 * Math.PI * k / FINE)]), out = new Float32Array(count * FINE);
    const fit = (last) => { const by = grid(2 * widest, box, count); list.forEach((g, i) => by.put(i, g.p[0], g.p[1], g.p[2])); const moved = [];
        for (let i = 0; i < count; i++) { const g = list[i], reach = 1.5 * g.r, sum = new Float64Array(FINE).fill(Math.pow(1 / reach, sharp));
            const many = by.near(g.p[0], g.p[1], g.p[2], 1.5 * g.r * g.long + widest); for (let e = 0; e < many; e++) { const j = by.found[e]; if (j === i) continue; const h = list[j]; if (apart(g, h) || V.dot(h.n, g.n) < -0.2) continue; const d = V.sub(h.p, g.p), z = V.dot(d, g.n), x = V.dot(d, g.t) / g.long, y = V.dot(d, g.b), l = Math.sqrt(x * x + y * y + z * z); if (l > 2.6 * Math.max(g.r, h.r) || l < 1e-9) continue; const flat = Math.hypot(x, y) || 1e-9, half = Math.max(0.15 * g.r, (l * l + g.r * g.r - h.r * h.r) / (2 * l)), ux = x / flat, uy = y / flat; for (let k = 0; k < FINE; k++) { const c = C[k][0] * ux + C[k][1] * uy; if (c > 0) sum[k] += Math.pow(c / half, sharp); } }
            let mx = 0, my = 0, area = 0; for (let k = 0; k < FINE; k++) { const q = out[i * FINE + k] = Math.pow(sum[k], -1 / sharp); area += q * q; mx += q * q * q * C[k][0]; my += q * q * q * C[k][1]; }
            if (!last && !g.set) moved.push([g, 2 / 3 * mx / area, 2 / 3 * my / area]); }
        for (const [g, x, y] of moved) { const l = lay(V.add(g.p, V.add(V.mul(g.t, 0.8 * x * g.long), V.mul(g.b, 0.8 * y))), g.n); if (l.v < 0) continue; const s = say(l.p, l.n, l.v); if (!s || s.group !== g.group) continue; Object.assign(g, s, { p: l.p, n: l.n, v: l.v }); frame(g); } };
    for (let r = 0; r < rounds; r++) fit(false); fit(true);

    // ── Their shapes.
    const R = rings.length, each = 1 + round * R, Q = new Float32Array(3 * each * count), M = new Float32Array(3 * each * count), U = new Float32Array(2 * each * count), Wo = new Float32Array(4 * each * count), Bo = new Uint32Array(4 * each * count), J = new Uint32Array(count * 3 * round * (2 * R - 1));
    let j = 0; const put = (k, p, m, i, f, v) => { Q.set(p, 3 * k); M.set(m, 3 * k); U[2 * k] = i; U[2 * k + 1] = f; for (let e = 0; e < 4; e++) { Wo[4 * k + e] = W[4 * v + e]; Bo[4 * k + e] = B[4 * v + e]; } };
    for (let i = 0; i < count; i++) { const g = list[i], H = g.high * g.r, flat = g.flat ?? 0, point = g.point ?? 0, lean = (g.lean ?? 0) * g.r, o = i * each, v = g.hold ?? g.v;
        // (How high it is at f of the way out, and how steep: a dome, a plate, a cone, or between.)
        const e = 2 + 7 * flat, rise = (f) => { const u = clamp(f), dome = 1 - Math.pow(u, e), cone = Math.pow(1 - u, 1.25); return H * (f > 1 ? -1.8 * (f - 1) / 0.05 * 0.3 : dome + (cone - dome) * point); }, steep = (f) => (rise(Math.min(1, f + 0.01)) - rise(Math.max(0, f - 0.01))) / (Math.min(1, f + 0.01) - Math.max(0, f - 0.01));
        const carried = (f) => lean * Math.max(0, rise(f)) / (H || 1), foot = lay(g.p, g.n), top = foot.n; put(o, V.add(V.add(foot.p, V.mul(top, H)), V.mul(g.t, lean)), top, i, 0, v < 0 ? 0 : v);
        for (let a = 0; a < round; a++) { const k = (a + 0.5 * (i & 1)) / round * FINE, k0 = Math.floor(k) % FINE, u = k - Math.floor(k), q = tight * (out[i * FINE + k0] * (1 - u) + out[i * FINE + (k0 + 1) % FINE] * u), c = Math.cos(2 * Math.PI * k / FINE), s = Math.sin(2 * Math.PI * k / FINE), way = V.add(V.mul(g.t, c * q * g.long), V.mul(g.b, s * q)), side = V.unit(way), wide = V.len(way);
            for (let r = 0; r < R; r++) { const f = rings[r], l = lay(V.add(g.p, V.mul(way, f)), g.n), m = V.unit(V.sub(l.n, V.mul(side, Math.max(-4, steep(Math.min(f, 0.985)) / wide)))); put(o + 1 + r * round + a, V.add(V.add(l.p, V.mul(l.n, rise(f))), V.mul(g.t, carried(f))), m, i, Math.min(1, f), v < 0 ? 0 : v); }
            const b = (a + 1) % round, A = (r, x) => o + 1 + r * round + x; J[j++] = o; J[j++] = A(0, a); J[j++] = A(0, b); for (let r = 0; r + 1 < R; r++) { J[j++] = A(r, a); J[j++] = A(r + 1, a); J[j++] = A(r + 1, b); J[j++] = A(r, a); J[j++] = A(r + 1, b); J[j++] = A(r, b); } } }
    return { count, pieces: list, P: Q, N: M, U, W: Wo, B: Bo, I: J, each };
}
