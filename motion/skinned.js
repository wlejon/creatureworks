// A creature's finished skin, carried by its bones through an act it has done, as lib/look/carry.bk's first step does it (its muscles and its fur are not looked at): what judgeskin.js and judgestretch.js look into.
//   skinned(home, act) -> { who, W (what was worn), L (its lists), G (the act), all (its steps), nb (bones), n (places), I (its triangles), p (where each place is), N (which way its skin faces), edge (how far apart they are), part(i), carry(a step's bones), held() }
const fs = require('fs'), PER = 24, WIDE = 0.6;
// (It stops itself at MOST bytes of memory: several of these run at once, on a machine that is in use.)
const MOST = 6e9;
const read = (p) => { const r = fs.readFileSync(p); return r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength); }, json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
// --- its bones' rows, and its chains' samples' (lib/look/furred.js's) ---
const quat = (m, o) => { const a = m[o], b = m[o + 1], c = m[o + 2], d = m[o + 4], e = m[o + 5], f = m[o + 6], g = m[o + 8], h = m[o + 9], i = m[o + 10], t = a + e + i; if (t > 0) { const s = 2 * Math.sqrt(t + 1); return [(f - h) / s, (g - c) / s, (b - d) / s, s / 4]; } if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); return [s / 4, (d + b) / s, (g + c) / s, (f - h) / s]; } if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); return [(d + b) / s, s / 4, (h + f) / s, (g - c) / s]; } const s = 2 * Math.sqrt(1 + i - a - e); return [(g + c) / s, (h + f) / s, s / 4, (b - d) / s]; };
const rows = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], turned = (m, v) => [0, 3, 6].map((k) => m[k] * v[0] + m[k + 1] * v[1] + m[k + 2] * v[2]);
export function curve({ rest, parts, bones }, at) {
    const H = bones.map((b) => Math.hypot(at[16 * b], at[16 * b + 1], at[16 * b + 2])), thin = H.some((h) => h < 0.999); if (thin) { at = at.slice(); bones.forEach((b, i) => { for (let e = 0; e < 8; e++) if (e % 4 < 3) at[16 * b + e] /= H[i]; }); }
    const wide = (k) => { let s = 0, w = 0; H.forEach((h, b) => { const g = Math.exp(-((k / PER - b - 0.5) ** 2) / (2 * WIDE * WIDE)); s += g * h; w += g; }); return s / w; };
    const Q = bones.map((b) => quat(at, 16 * b)), J = bones.map((b) => [...at.subarray(16 * b + 12, 16 * b + 15)]), R = [], C = [J[0]], out = [], count = parts * PER + 1, part = (k) => Math.min(parts - 1, Math.floor(k / PER));
    if (J.length <= parts) { const m = J.length - 1, d = turned(rows(Q[m]), rest[m + 1].map((v, a) => v - rest[m][a])); J.push(J[m].map((v, a) => v + d[a])); }
    for (let k = 0; k < count; k++) {
        const s = k / PER, q = [0, 0, 0, 0], near = Q[Math.min(Q.length - 1, Math.floor(s))]; Q.forEach((p, b) => { const g = Math.exp(-((s - b - 0.5) ** 2) / (2 * WIDE * WIDE)) * (p.reduce((v, w, a) => v + w * near[a], 0) < 0 ? -1 : 1); for (let a = 0; a < 4; a++) q[a] += g * p[a]; });
        const l = Math.hypot(...q); R.push(rows(q.map((v) => v / l))); if (k) { const b = part(k - 0.5), d = rest[b + 1].map((v, a) => v - rest[b][a]), u = turned(R[k - 1], d), w = turned(R[k], d); C.push(C[k - 1].map((v, a) => v + (u[a] + w[a]) / 2 / PER)); }
    }
    const off = J.map((j, b) => j.map((v, a) => v - C[b * PER][a])); for (let k = 0; k < count; k++) { if (thin) { const h = wide(k); for (const e of [0, 1, 3, 4, 6, 7]) R[k][e] *= h; } const b = part(k), t = k / PER - b, c = turned(R[k], rest[b].map((v, a) => v + (rest[b + 1][a] - v) * t)); out.push([...R[k], ...[0, 1, 2].map((a) => C[k][a] + off[b][a] * (1 - t) + off[b + 1][a] * t - c[a])]); }
    return out;
}
export function skinned(home, name) {
    const who = name.split('_')[0], W = json(`${home}/viewer/worn/${who}.json`), raw = read(`${home}/viewer/worn/${who}.bin`), L = {}; { let at = 0; for (const [k, [kind, n]] of Object.entries(W.lists)) { L[k] = new ({ Float32Array, Uint32Array })[kind](raw, at, n); at += 4 * n; } }
    const G = json(`${home}/viewer/gone/${name}.json`), all = new Float32Array(read(`${home}/viewer/gone/${name}.bin`)), nb = G.names.length, n = W.count, I = L.triangles, chainOf = new Int8Array(nb).fill(-1), p = new Float32Array(3 * n), N = new Float32Array(3 * n); let held = 0;
    W.chains.forEach((c, k) => { for (const b of c.bones) if (W.bones[b][0] !== 'head') chainOf[b] = k; });
    /** (only: a byte for each place, 1 for those that are wanted: the others are left, and which way any faces, but if `faces`: then of those.) */
    function carry(at, only, faces) {
        const now = perf.stats().processBytes; held = Math.max(held, now); if (now > MOST) throw new Error(`error: more memory than it may have: ${(now / 1e9).toFixed(2)} GB`);
        const M = W.bones.map(([, r], b) => { const m = at.subarray(16 * b, 16 * b + 16), q = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]], c = turned(q, r); return [...q, m[12] - c[0], m[13] - c[1], m[14] - c[2]]; }), S = W.chains.map((c) => curve(c, at));
        for (let i = 0; i < n; i++) {
            if (only && !only[i]) continue; const a = L.place[4 * i], b = L.place[4 * i + 1], c = L.place[4 * i + 2]; let x = 0, y = 0, z = 0, sum = 0;
            const put = (m, g) => { x += g * (m[0] * a + m[1] * b + m[2] * c + m[9]); y += g * (m[3] * a + m[4] * b + m[5] * c + m[10]); z += g * (m[6] * a + m[7] * b + m[8] * c + m[11]); };
            for (let k = 0; k < 4; k++) { const g = L.weight[4 * i + k]; if (!g) continue; sum += g; const o = L.bone[4 * i + k], h = chainOf[o]; if (h < 0) put(M[o], g); else { const f = L.along[4 * i + h] * PER, u = Math.max(0, Math.min(S[h].length - 2, Math.floor(f))), t = f - u; put(S[h][u], g * (1 - t)); put(S[h][u + 1], g * t); } }
            p[3 * i] = x / sum; p[3 * i + 1] = y / sum; p[3 * i + 2] = z / sum;
        }
        if (only && !faces) return; N.fill(0); for (let t = 0; t < I.length; t += 3) { if (only && !(only[I[t]] && only[I[t + 1]] && only[I[t + 2]])) continue; const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const o of [a, b, c]) { N[o] += x; N[o + 1] += y; N[o + 2] += z; } }
        for (let o = 0; o < 3 * n; o += 3) { const l = Math.hypot(N[o], N[o + 1], N[o + 2]) || 1; N[o] /= l; N[o + 1] /= l; N[o + 2] /= l; }
    }
    let edge = 0; for (let t = 0; t < 3000; t += 3) edge += Math.hypot(...[0, 1, 2].map((a) => L.place[4 * I[t] + a] - L.place[4 * I[t + 1] + a])) / 1000;
    return { who, W, L, G, all, nb, n, I, p, N, edge, carry, part: (i) => W.bones[L.bone[4 * i]][0], held: () => held };
}
