// Where the skin of a creature that stages itself is drawn out thin in its act: a groin as its leg trails, an armpit as its arm goes up. What it wears comes apart there, scales or feathers or hair, and shows it bare.
//   . tools/env.sh; cpu 110 judge/stretched.js <act> [moments a second: 6]        (tools/worst.sh asks it of every one that stages itself, and pictures what it finds; of the others: tools/judgestretch.sh)
// How: each piece of its skin (a triangle) is held against itself as it was made: how many times as long it is, the way it is longest. Pieces drawn to more than twice that lie together in a patch, of the bone they are most held by; each patch is told once, at its worst.
//   -> STRETCHED <act>: <bone> 3.1 times over 240 cm2 at 35.80 (35.40 to 36.90)         240: of its skin as it was made. film/stretched/<act>.json
//   FAIL     where more than twelve hundredths of its height, each way a hundredth, is drawn to more than twice; less is not told
import { stagedAct, plainBody } from './stagedact.js'; import { HOME } from '../tools/home.js';
const fs = require('fs'), [name, often = '6'] = scriptArgs, say = (s) => console.log(`STRETCHED ${name}: ${s}`), A = await stagedAct(name), MOST = 2;
if (!A) say('not judged: its act is not worked out by a motion.js of its own (bake())');
else run(A);
function run(A) {
    const { P, N, I, n, bone, names, held: { W, B }, rest } = plainBody(A), R = names.map((_, b) => rest(b)), T = I.length / 3, nb = names.length;
    let lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], P[3 * i + e]); hi[e] = Math.max(hi[e], P[3 * i + e]); }
    const tall = Math.cbrt([0, 1, 2].reduce((v, e) => v * Math.max(0.01, hi[e] - lo[e]), 1)), LEAST = 12 * (tall / 100) ** 2;
    // (Only what more than one bone holds can be drawn out at all; how each such piece lies in its own plane as it is made.)
    const two = new Uint8Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let k = 0; k < 4; k++) m = Math.max(m, W[4 * i + k]); two[i] = m < 0.995 ? 1 : 0; }
    const own = []; for (let t = 0; t < T; t++) { const a = I[3 * t], b = I[3 * t + 1], c = I[3 * t + 2]; if (two[a] || two[b] || two[c] || bone[a] !== bone[b] || bone[b] !== bone[c]) own.push(t); }
    // (A web is made to be drawn out: what its body.js says is one, MEANT.web(place, bone), is not asked.)
    if (A.body?.MEANT?.web) { let k = 0; for (const t of own) { const i = I[3 * t]; if (!A.body.MEANT.web([P[3 * i], P[3 * i + 1], P[3 * i + 2]], names[bone[i]])) own[k++] = t; } say(`(${Math.round(100 * (1 - k / own.length))}% of what could be drawn out is web, and is let be)`); own.length = k; }
    // (Some fifty thousand of them are enough. They are asked by small patches, each of one bone, a fortieth of its height across: a sliver of a piece alone is drawn long by nothing, all day.)
    const each = Math.max(1, Math.ceil(own.length / 50000)); if (each > 1) { let k = 0; for (let j = 0; j < own.length; j += each) own[k++] = own[j]; own.length = k; }
    const size = tall / 40, cells = new Map(), cell = new Uint32Array(own.length), whose = []; own.forEach((t, k) => { const i = I[3 * t], key = `${bone[i]} ${[0, 1, 2].map((e) => Math.floor(P[3 * i + e] / size)).join(' ')} ${N[3 * i] > 0 ? 1 : 0}`; if (!cells.has(key)) { cells.set(key, cells.size); whose.push(bone[i]); } cell[k] = cells.get(key); });
    const flat = new Float64Array(4 * own.length); own.forEach((t, k) => { const [a, b, c] = [0, 1, 2].map((e) => 3 * I[3 * t + e]), u = [0, 1, 2].map((e) => P[b + e] - P[a + e]), v = [0, 1, 2].map((e) => P[c + e] - P[a + e]), lu = Math.hypot(...u) || 1e-9, x = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / lu, y = Math.sqrt(Math.max(0, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - x * x)); flat.set(y < 1e-7 || lu < 1e-7 ? [0, 0, 0, 0] : [1 / lu, -x / (lu * y), 1 / y, 0.5 * lu * y], 4 * k); });
    const asked = new Uint8Array(n); for (const t of own) for (let e = 0; e < 3; e++) asked[I[3 * t + e]] = 1;
    const p = new Float64Array(3 * n), every = Math.max(1, Math.round(A.rate / Number(often))), finds = new Map();
    for (let s = 0; s < A.count; s += every) {
        const M = A.at(s); for (let i = 0; i < n; i++) if (asked[i]) { let x = 0, y = 0, z = 0; for (let k = 0; k < 4; k++) { const w = W[4 * i + k]; if (!w) continue; const b = B[4 * i + k], o = 16 * b, r = R[b], a = P[3 * i] - r[0], c = P[3 * i + 1] - r[1], d = P[3 * i + 2] - r[2]; x += w * (M[o] * a + M[o + 4] * c + M[o + 8] * d + M[o + 12]); y += w * (M[o + 1] * a + M[o + 5] * c + M[o + 9] * d + M[o + 13]); z += w * (M[o + 2] * a + M[o + 6] * c + M[o + 10] * d + M[o + 14]); } p[3 * i] = x; p[3 * i + 1] = y; p[3 * i + 2] = z; }
        const Q = new Float64Array(8 * whose.length); for (let k = 0; k < own.length; k++) { const i = flat[4 * k]; if (!i) continue; const t = own[k], a = 3 * I[3 * t], b = 3 * I[3 * t + 1], c = 3 * I[3 * t + 2], j = flat[4 * k + 1], m = flat[4 * k + 2]; let xx = 0, yy = 0, xy = 0;
            for (let e = 0; e < 3; e++) { const u = p[b + e] - p[a + e], v = p[c + e] - p[a + e], X = u * i, Y = u * j + v * m; xx += X * X; yy += Y * Y; xy += X * Y; }
            const h = (xx + yy) / 2, d = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy), most = Math.sqrt(h + d), area = flat[4 * k + 3], q = 8 * cell[k]; Q[q] += area; Q[q + 1] += area * Math.min(most, 8);
            const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; for (let e = 0; e < 3; e++) Q[q + 2 + e] += area * p[a + e]; Q[q + 5] += uy * vz - uz * vy; Q[q + 6] += uz * vx - ux * vz; Q[q + 7] += ux * vy - uy * vx; }
        const patch = new Map(); for (let c = 0; c < whose.length; c++) { const q = 8 * c; if (!Q[q] || Q[q + 1] < MOST * Q[q]) continue; const w = whose[c], g = patch.get(w) ?? { wide: 0, how: 0, at: [0, 0, 0], out: [0, 0, 0] }; patch.set(w, g); g.wide += each * Q[q]; g.how += each * Q[q + 1]; for (let e = 0; e < 3; e++) { g.at[e] += each * Q[q + 2 + e]; g.out[e] += Q[q + 5 + e]; } }
        for (const [w, g] of patch) { if (g.wide < LEAST) continue; const time = s / A.rate, bad = g.how, was = finds.get(w), l = Math.hypot(...g.out) || 1, f = was ?? { bone: names[w], from: time }; f.to = time; if (!was || bad > f.bad) Object.assign(f, { bad, t: time, how: g.how / g.wide, wide: g.wide, at: g.at.map((v) => v / g.wide), out: g.out.map((v) => v / l) }); finds.set(w, f); }
    }
    const found = [...finds.values()].sort((a, b) => b.bad - a.bad); fs.mkdirSync(`${HOME}/film/stretched`, { recursive: true }); fs.writeFileSync(`${HOME}/film/stretched/${name}.json`, JSON.stringify({ tall, found }));
    for (const f of found.slice(0, 10)) say(`FAIL ${f.bone} ${f.how.toFixed(1)} times over ${(1e4 * f.wide).toFixed(0)} cm2 at ${f.t.toFixed(2)} (${f.from.toFixed(2)} to ${f.to.toFixed(2)})`);
    say(`${found.length ? `${found.length} found` : 'none: its skin lies well'} (${Math.ceil(A.count / every)} moments, ${nb} bones, more than ${(1e4 * LEAST).toFixed(0)} cm2 is told)`);
}
