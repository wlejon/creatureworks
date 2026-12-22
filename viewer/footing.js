// One creature's feet on another's skin: its own act has it on level ground; here that ground is the other's skin under it, as that is at every moment.
//   footed(home, ride (ride.js's riding()), the other's act, its own act) -> ride, as it was, and: stand(t, p): a step of its own act (its bones' 4x4, gone.js's), its legs set on that skin
// All of it is leaned and lifted, evenly, to how its feet's places lie; then each leg reaches the rest of the way, and its foot lies as the skin under it does. A foot it lifts is let go of as it rises.
import { curve } from "../motion/skinned.js";
const fs = require('fs'), read = (p) => { const r = fs.readFileSync(p); return r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength); }, json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((v, i) => v - b[i]), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
/** The least turn that takes one way to another: [x, y, z, w]. */
const between = (a, b) => { const c = cross(a, b), w = 1 + dot(a, b), l = Math.hypot(...c, w) || 1; return [...c.map((v) => v / l), w / l]; };
const spun = ([x, y, z, w], v) => { const u = cross([x, y, z], v).map((c) => 2 * c), k = cross([x, y, z], u); return v.map((c, i) => c + w * u[i] + k[i]); };
const times = ([a, b, c, d], [x, y, z, w]) => [d * x + a * w + b * z - c * y, d * y - a * z + b * w + c * x, d * z + a * y - b * x + c * w, d * w - a * x - b * y - c * z];
const PER = 24, SINKS = 0.003 /* how far the skin gives under a foot (m) */, LEAN = 0.5, OFTEN = 8 /* moments a second its lean is asked at */;
/** An act as it is kept, and where its middle is. */
const act = (home, name) => { const G = json(`${home}/viewer/gone/${name}.json`), all = new Float32Array(read(`${home}/viewer/gone/${name}.bin`)), o = 16 * G.names.length + G.legs, now = new Float32Array(G.wide); return { G, o, at(t) { const f = clamp(t * G.rate, 0, G.steps - 1.001), i = Math.floor(f), u = f - i, a = G.wide * i; for (let k = 0; k < G.wide; k++) now[k] = all[a + k] + (all[a + G.wide + k] - all[a + k]) * u; return now; } }; };
const worn = (home, name) => { const who = name.split('_')[0], W = json(`${home}/viewer/worn/${who}.json`), raw = read(`${home}/viewer/worn/${who}.bin`), L = {}; let at = 0; for (const [k, [kind, n]] of Object.entries(W.lists)) { L[k] = new ({ Float32Array, Uint32Array })[kind](raw, at, n); at += 4 * n; } return { W, L }; };
/** The skin about a place on it, within `far` of it as it was made: put(t) -> its places in the world. */
function patch(home, name, spot, far) {
    const { W, L } = worn(home, name), A = act(home, name), n = W.count, I = L.triangles, nb = W.bones.length, chainOf = new Int8Array(nb).fill(-1); W.chains.forEach((c, k) => { for (const b of c.bones) if (W.bones[b][0] !== 'head') chainOf[b] = k; });
    // (Its skin alone: what grows on it, a fern or a mushroom, bears nobody.)
    const root = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); }
    // (Of one that is of many pieces, a tor of its stones, those that are large there.)
    const near = Uint8Array.from({ length: n }, (_, i) => (Math.hypot(L.place[4 * i] - spot[0], L.place[4 * i + 1] - spot[1], L.place[4 * i + 2] - spot[2]) < far ? 1 : 0)), size = new Int32Array(n); let most = 0; for (let i = 0; i < n; i++) if (near[i]) most = Math.max(most, ++size[find(i)]);
    const to = new Int32Array(n).fill(-1), which = [], tri = []; for (let t = 0; t < I.length; t += 3) { const c = [I[t], I[t + 1], I[t + 2]]; if (size[find(c[0])] < 0.2 * most || !(near[c[0]] && near[c[1]] && near[c[2]])) continue; for (const i of c) { if (to[i] < 0) { to[i] = which.length; which.push(i); } tri.push(to[i]); } }
    let same = 0; for (let t = 0; t < tri.length; t += 3) { const [a, b, c] = [0, 1, 2].map((k) => { const i = which[tri[t + k]]; return [...L.place.subarray(4 * i, 4 * i + 3)]; }), i = which[tri[t]]; same += dot(cross(sub(b, a), sub(c, a)), [...L.faces.subarray(4 * i, 4 * i + 3)]); }
    const p = new Float32Array(3 * which.length), pick = (K) => Float32Array.from({ length: 4 * which.length }, (_, k) => K[4 * which[k >> 2] + (k & 3)]), place = pick(L.place), weight = pick(L.weight), bone = pick(L.bone), along = pick(L.along);
    return {
        p, tri: Uint32Array.from(tri), out: Math.sign(same) || 1, time: A.G.time,
        put(t) {
            const m = A.at(t), by = [m[A.o], 0, m[A.o + 2]], M = W.bones.map(([, r], b) => { const q = [m[16 * b], m[16 * b + 4], m[16 * b + 8], m[16 * b + 1], m[16 * b + 5], m[16 * b + 9], m[16 * b + 2], m[16 * b + 6], m[16 * b + 10]]; return [...q, ...[0, 1, 2].map((e) => m[16 * b + 12 + e] - q[3 * e] * r[0] - q[3 * e + 1] * r[1] - q[3 * e + 2] * r[2])]; }), S = W.chains.map((c) => curve(c, m));
            for (let i = 0; i < which.length; i++) {
                const a = place[4 * i], b = place[4 * i + 1], c = place[4 * i + 2]; let x = 0, y = 0, z = 0, sum = 0;
                const add = (q, g) => { x += g * (q[0] * a + q[1] * b + q[2] * c + q[9]); y += g * (q[3] * a + q[4] * b + q[5] * c + q[10]); z += g * (q[6] * a + q[7] * b + q[8] * c + q[11]); };
                for (let k = 0; k < 4; k++) { const g = weight[4 * i + k]; if (!g) continue; sum += g; const o = bone[4 * i + k], h = chainOf[o]; if (h < 0) add(M[o], g); else { const f = along[4 * i + h] * PER, u = clamp(Math.floor(f), 0, S[h].length - 2); add(S[h][u], g * (1 - f + u)); add(S[h][u + 1], g * (f - u)); } }
                p[3 * i] = x / sum + by[0]; p[3 * i + 1] = y / sum + by[1]; p[3 * i + 2] = z / sum + by[2];
            }
        },
    };
}
export function footed(home, ride, host, name) {
    const { seat } = ride, size = seat.scale ?? 1, P = patch(home, host, seat.at, 4.5 * size), own = act(home, name), { W, L } = worn(home, name), names = own.G.names, own_ = new Float32Array(P.p.length), [T, p] = [P.tri, own_];
    const legs = [...new Set(names.map((n) => n.match(/^(leg\d+)\.\d+$/)?.[1]).filter(Boolean))].map((leg) => {
        const line = names.map((n, i) => [n, i]).filter(([n]) => n.startsWith(`${leg}.`)).map(([, i]) => i), foot = line.at(-1), of = []; let low = Infinity;
        for (let i = 0; i < W.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (L.weight[4 * i + j] > L.weight[4 * i + k]) k = j; if (L.bone[4 * i + k] === foot) { of.push(i); low = Math.min(low, L.place[4 * i + 1]); } }
        // (Its sole, from the middle of it: where the skin under it is asked.)
        const sole = of.filter((i) => L.place[4 * i + 1] < low + 0.02).map((i) => [L.place[4 * i], L.place[4 * i + 2]]), c = [0, 1].map((e) => (Math.min(...sole.map((s) => s[e])) + Math.max(...sole.map((s) => s[e]))) / 2), r = 0.7 * Math.max(...sole.map((s) => Math.hypot(s[0] - c[0], s[1] - c[1])));
        const rest = W.bones[foot][1]; return { line, foot, r, sole: [c[0] - rest[0], low - rest[1], c[1] - rest[2]] };
    });
    const carry = (m, b, v) => [0, 1, 2].map((e) => m[16 * b + e] * v[0] + m[16 * b + 4 + e] * v[1] + m[16 * b + 8 + e] * v[2] + m[16 * b + 12 + e]), RING = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)])];
    /** The other's skin at t as one of its own act's metres has it, if `r` is where it is. */
    const under = (r, t) => { if (P.at !== t) { P.put(t); P.at = t; } const O = r.at([0, 0, 0]), X = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => sub(r.at(v), O)), d = size * size, q = P.p; for (let o = 0; o < q.length; o += 3) { const x = q[o] - O[0], y = q[o + 1] - O[1], z = q[o + 2] - O[2]; for (let e = 0; e < 3; e++) own_[o + e] = (X[e][0] * x + X[e][1] * y + X[e][2] * z) / d; } };
    /** How high it is under each of some places ([x, z], and how high it is looked for about). */
    const heights = (spots) => {
        const h = spots.map(() => null), lo = [0, 1].map((e) => Math.min(...spots.map((s) => s[e]))), hi = [0, 1].map((e) => Math.max(...spots.map((s) => s[e])));
        for (let k = 0; k < T.length; k += 3) {
            const a = 3 * T[k], b = 3 * T[k + 1], c = 3 * T[k + 2], ax = p[a], az = p[a + 2], bx = p[b], bz = p[b + 2], cx = p[c], cz = p[c + 2];
            if (Math.max(ax, bx, cx) < lo[0] || Math.min(ax, bx, cx) > hi[0] || Math.max(az, bz, cz) < lo[1] || Math.min(az, bz, cz) > hi[1]) continue;
            const D = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); if (D * P.out <= 1e-12) continue;   // (what faces down bears nothing)
            for (const [i, [x, z, about]] of spots.entries()) { const v = ((z - az) * (cx - ax) - (x - ax) * (cz - az)) / D, w = ((bz - az) * (x - ax) - (bx - ax) * (z - az)) / D; if (v < 0 || w < 0 || v + w > 1) continue; const y = p[a + 1] + v * (p[b + 1] - p[a + 1]) + w * (p[c + 1] - p[a + 1]); if (Math.abs(y - about) < 0.75 && (h[i] === null || Math.abs(y - about) < Math.abs(h[i] - about))) h[i] = y; }
        }
        return h;
    };
    /** The even ground nearest to some heights: [slope along x, along z, how high at 0, 0]; `stiff`: how unwilling to lean. */
    const plane = (at, stiff) => {
        const n = at.length; if (!n) return [0, 0, 0]; const [x, z, y] = [0, 1, 2].map((e) => at.reduce((s, q) => s + q[e], 0) / n); let xx = stiff, zz = stiff, xz = 0, xy = 0, zy = 0; for (const q of at) { const a = q[0] - x, b = q[1] - z, c = q[2] - y; xx += a * a; zz += b * b; xz += a * b; xy += a * c; zy += b * c; }
        const D = xx * zz - xz * xz, a = clamp((xy * zz - zy * xz) / D, -LEAN, LEAN), b = clamp((zy * xx - xy * xz) / D, -LEAN, LEAN); return [a, b, y - a * x - b * z];
    };
    const middle = (m, f) => { const s = carry(m, f.foot, f.sole); return [s[0] + m[own.o], s[1], s[2] + m[own.o + 2]]; };
    /** It leaned and lifted so, of its own. */
    const leaned = (r, [a, b, c]) => { const q = between([0, 1, 0], unit([-a, 1, -b])); return { ...r, q: times(r.q, q), at: (v) => { const w = spun(q, v); w[1] += c; return r.at(w); } }; };
    // (A foot that would come down past an edge, where nothing is within its reach, is set further in, toward the middle of its feet.)
    const INWARD = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7], REACH = 0.42, inward = (S, s, u) => [0, 2].map((e) => s[e] + u * (S.reduce((a, q) => a + q[e], 0) / S.length - s[e]));
    const kept = new Map(), last = Math.min(P.time, own.G.time), knot = (i) => {
        if (kept.has(i)) return kept.get(i); const t = clamp(i / OFTEN, 0, last), r = ride(t), m = own.at(t); let v = [0, 0, 0];
        if (r.sits > 0.01) { const S = legs.map((f) => middle(m, f)); under(r, t); const h = heights(S.flatMap((s) => INWARD.map((u) => [...inward(S, s, u), 0]))), n = INWARD.length, at = S.map((_, k) => { const its = h.slice(n * k, n * (k + 1)), far = its.map((y) => (y === null ? 1 : Math.abs(y))), i = far.findIndex((y) => y < REACH); return i < 0 ? far.indexOf(Math.min(...far)) : i; }); v = [...plane(S.map((s, k) => [...inward(S, s, INWARD[at[k]]), h[n * k + at[k]]]).filter((q) => q[2] !== null), 0.004), ...at.map((i) => INWARD[i])]; }
        else v = null; kept.set(i, v); return v;
    };
    const lean = (t) => { const f = t * OFTEN, v = [0, 0, 0, ...legs.map(() => 0)]; let w = 0; for (let i = Math.floor(f) - 4; i <= Math.floor(f) + 5; i++) { const k = knot(i); if (!k) continue; const g = Math.exp(-(((i - f) / 1.8) ** 2)); w += g; for (let e = 0; e < v.length; e++) v[e] += g * k[e]; } return w ? v.map((c) => c / w) : v; };
    let was = [NaN]; const on = (t) => { if (was[0] === t) return was[1]; const r = ride(t), l = r.sits > 0 ? lean(t).map((v) => v * r.sits) : null; was = [t, l ? leaned(r, l) : r]; return was[1]; };
    on.stand = (t, m) => {
        const r = on(t); if (!(r.sits > 0.01)) return; under(r, t);
        const S = legs.map((f) => middle(m, f)), drawn = lean(t).slice(3), T = S.map((s, k) => { const [x, z] = inward(S, s, r.sits * drawn[k]); return [x, s[1], z]; }), all = heights(T.flatMap(([x, , z], k) => RING.map(([a, b]) => [x + legs[k].r * a, z + legs[k].r * b, 0])));
        for (const [k, f] of legs.entries()) {
            const its = RING.map(([a, b], i) => [legs[k].r * a, legs[k].r * b, all[7 * k + i]]).filter((q) => q[2] !== null), down = r.sits * (1 - smooth(0.05, 0.35, S[k][1])); if (!its.length || !down) continue;
            const [a, b, h] = plane(its, 0.3 * f.r * f.r), turn = between([0, 1, 0], unit([-a * down, 1, -b * down])), by = [m[own.o], 0, m[own.o + 2]], c = sub(S[k], by), J = f.line.map((i) => [m[16 * i + 12], m[16 * i + 13], m[16 * i + 14]]), was = J.map((v) => v.slice()), n = J.length - 1;
            const to = spun(turn, sub(J[n], c)).map((v, e) => v + c[e] + (e === 1 ? 0 : down * (T[k][e] - S[k][e]))); to[1] += down * (h - SINKS / size);
            // (Its hip stays; its knee and hock give, as they were bent.)
            const long = J.slice(1).map((v, i) => Math.hypot(...sub(v, J[i]))), hip = J[0].slice(), toward = (a, b, l) => { const d = unit(sub(b, a)); return a.map((v, e) => v + l * d[e]); };
            for (let i = 0; i < 12; i++) { J[n] = to.slice(); for (let j = n - 1; j >= 0; j--) J[j] = toward(J[j + 1], J[j], long[j]); J[0] = hip.slice(); for (let j = 1; j <= n; j++) J[j] = toward(J[j - 1], J[j], long[j - 1]); }
            for (const [j, i] of f.line.entries()) { const q = j === n ? turn : between(unit(sub(was[j + 1], was[j])), unit(sub(J[j + 1], J[j]))); for (let e = 0; e < 3; e++) { const v = spun(q, [m[16 * i + 4 * e], m[16 * i + 4 * e + 1], m[16 * i + 4 * e + 2]]); m.set(v, 16 * i + 4 * e); } m.set(J[j], 16 * i + 12); }
        }
    };
    return on;
}
