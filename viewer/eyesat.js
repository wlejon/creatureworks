// Where a worn creature's eyes are, against their lids and the skin about them:  cpu 60 viewer/eyesat.js <home> <creature>
// (Each whole piece near its head that is not skin: its middle, its size, whether it is an eye; and the nearest skin before its middle.)
const fs = require('fs'), [home, id] = bro.app.argv, J = JSON.parse(fs.readFileSync(`${home}/viewer/worn/${id}.json`, 'utf8')), raw = fs.readFileSync(`${home}/viewer/worn/${id}.bin`), L = {}; let at = 0;
const bytes = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); for (const [k, [kind, n]] of Object.entries(J.lists)) { L[k] = new globalThis[kind](bytes, at, n); at += 4 * n; }
const n = J.count, P = L.place, up = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
for (let t = 0; t < L.triangles.length; t += 3) { const a = find(L.triangles[t]); up[find(L.triangles[t + 1])] = a; up[find(L.triangles[t + 2])] = a; }
const pieces = new Map(); for (let i = 0; i < n; i++) if (P[4 * i + 3] < 0.5) { const r = find(i); if (!pieces.has(r)) pieces.set(r, []); pieces.get(r).push(i); }
const H = J.bones.find(([b]) => b === 'head')[1], f = (v) => v.map((e) => e.toFixed(3)).join(' ');
for (const piece of pieces.values()) {
    const lo = [0, 1, 2].map((a) => piece.reduce((v, i) => Math.min(v, P[4 * i + a]), Infinity)), hi = [0, 1, 2].map((a) => piece.reduce((v, i) => Math.max(v, P[4 * i + a]), -Infinity)), c = lo.map((v, a) => (v + hi[a]) / 2); const eyes = piece.filter((i) => L.eye[i]).length, black = piece.filter((i) => L.colors[4 * i] < 0.005).length;
    if (c[0] < 0 || (!eyes && Math.hypot(...c.map((v, a) => v - H[a])) > 1)) continue;
    let front = -Infinity; for (let i = 0; i < n; i++) if (P[4 * i + 3] > 0.5 && Math.hypot(P[4 * i] - c[0], P[4 * i + 1] - c[1]) < 0.3 * (hi[0] - lo[0]) && P[4 * i + 2] > c[2] - 2 * (hi[0] - lo[0])) front = Math.max(front, P[4 * i + 2]);
    // (Which way its faces are turned: its volume as they have it, below nothing if inside out; and what carries it.)
    const of = new Set(piece), T = L.triangles; let v6 = 0, tris = 0; for (let t = 0; t < T.length; t += 3) if (of.has(T[t])) { const [a, b, d] = [0, 1, 2].map((k) => [0, 1, 2].map((e) => P[4 * T[t + k] + e] - c[e])); tris++; v6 += a[0] * (b[1] * d[2] - b[2] * d[1]) + a[1] * (b[2] * d[0] - b[0] * d[2]) + a[2] * (b[0] * d[1] - b[1] * d[0]); }
    const i0 = piece[0]; console.log(`EYESAT volume ${(v6 / 6).toFixed(6)} in ${tris} faces; on ${[0, 1, 2, 3].filter((k) => L.weight[4 * i0 + k] > 0.01).map((k) => `${J.bones[L.bone[4 * i0 + k]][0]} ${L.weight[4 * i0 + k].toFixed(2)}`)}; faces ${f([...L.faces.subarray(4 * i0, 4 * i0 + 3)])}; colour ${f([...L.colors.subarray(4 * i0, 4 * i0 + 4)])}`);
    console.log(`EYESAT ${piece.length} vertices, eye ${eyes}, black ${black}, from ${f(lo)} to ${f(hi)}, skin there reaches ${front.toFixed(3)}`);
}
