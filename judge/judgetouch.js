// How near two creatures of one act come to each other, skin to skin, as they are seen together: when they touch and with what, when there is a gap where there should be none, when one goes into the other and how far.
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/judgetouch.js -- <home> <act of the first> <act of another in it> [moments a second] [from] [to] [every: y, to be told each moment]
// (Where the second stands, or what it sits on, is read out of the show of a creature.jsonc where the two are named together.)
// (Told is the nearest place of one skin to the other's, whose it is, and where in the world; and how deep the furthest in is, to as far as NEAR. A thin sheet, a wing or an ear, has an inside too: one that lies close along another may be told as in it by its own thickness.)
const [home, one, two, often = '4', from = '0', to = '1e9', every] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), fs = require('fs'), NEAR = 0.07; const { skinned } = await import('../motion/skinned.js'), { nearest, nearestFace } = await import('../motion/near.js'), { riding, standing } = await import('../viewer/ride.js'), { manifests } = await import('../lib/creatures.js');
/** Where the second is, as that act has it: { rides } or { stands }, ride.js's. */
function seat() {
    const shows = manifests().flatMap((m) => Object.values(m.shows ?? {})), found = shows.find(([, cast]) => Array.isArray(cast) && cast[0] === one && cast.includes(two));
    if (!found) throw new Error(`error: no creature shows an act of ${one} and ${two}`);
    const [, cast, said] = found, nth = cast.indexOf(two);
    for (const word of ['rides', 'stands']) if (said[word]) return { [word]: Array.isArray(said[word]) ? said[word][nth - 1] : said[word] };
    return { stands: { at: [0, 0] } };
}
const P = seat(), A = skinned(home, one), B = skinned(home, two), cm = (v) => `${(100 * v).toFixed(1)} cm`, size = (P.rides ?? P.stands).scale ?? 1;
/** One's bones at a time, and where its middle is: they are kept about that. */
const now = (K, t) => { const k = Math.max(0, Math.min(K.G.steps - 1, Math.round(t * K.G.rate))), m = K.all.subarray(K.G.wide * k, K.G.wide * (k + 1)), o = 16 * K.nb + K.G.legs; return { m, by: [m[o], K.G.wings ? m[o + 1] - 0.9 : 0, m[o + 2]] }; };
const carried = (bone) => { const b = A.G.names.indexOf(bone), rest = A.W.bones[b][1]; return (t, p, way) => { const { m, by } = now(A, t), go = (v) => [0, 1, 2].map((k) => m[16 * b + k] * v[0] + m[16 * b + 4 + k] * v[1] + m[16 * b + 8 + k] * v[2]), q = go(p.map((v, i) => v - rest[i])); return { at: q.map((v, i) => v + m[16 * b + 12 + i] + (A.G.wings && i === 1 ? 0 : by[i])), way: way && go(way) }; }; };
const ride = P.rides ? riding({ time: A.G.time, carried }, P.rides) : standing(P.stands); say(`${one} and ${two}: the second ${P.rides ? `sits on its ${P.rides.bone}` : `stands at ${P.stands.at.map((v) => v.toFixed(2)).join(', ')}, turned ${(P.stands.turn ?? 0).toFixed(2)}`}, ${size} of its size`);
const put = (K, t, only, faces) => { const { m, by } = now(K, t); K.carry(m.subarray(0, 16 * K.nb), only, faces); for (let o = 0; o < K.p.length; o += 3) { K.p[o] += by[0]; if (!K.G.wings) K.p[o + 1] += by[1]; K.p[o + 2] += by[2]; } };
const stands = (t) => { const r = ride(t), O = r.at([0, 0, 0]), X = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => r.at(v).map((e, i) => e - O[i])), { p, N } = B; for (let o = 0; o < p.length; o += 3) { const [x, y, z, u, v, w] = [p[o], p[o + 1], p[o + 2], N[o], N[o + 1], N[o + 2]]; for (let e = 0; e < 3; e++) { p[o + e] = O[e] + X[0][e] * x + X[1][e] * y + X[2][e] * z; N[o + e] = (X[0][e] * u + X[1][e] * v + X[2][e] * w) / size; } } };
const few = (K) => { const step = Math.max(1, Math.floor(K.n / 700)), v = []; for (let i = 0; i < K.n; i += step) v.push(3 * i); return v; }, fewA = few(A), fewB = few(B), [someA, someB] = [[A, fewA], [B, fewB]].map(([K, f]) => { const m = new Uint8Array(K.n); for (const o of f) m[o / 3] = 1; return m; });
/** Which places of K are of bones that come near the other's (as the few of them have it): a byte for each. */
const nearby = (K, mine, its, O, far) => { const f = far * far, bones = new Uint8Array(K.W.bones.length), all = new Uint8Array(K.n); for (const a of mine) { const b = K.L.bone[4 * a / 3]; if (!bones[b]) for (const o of its) if ((K.p[a] - O.p[o]) ** 2 + (K.p[a + 1] - O.p[o + 1]) ** 2 + (K.p[a + 2] - O.p[o + 2]) ** 2 < f) { bones[b] = 1; break; } } for (let i = 0; i < K.n; i++) all[i] = bones[K.L.bone[4 * i]]; return all; };
const told = [];
for (let t = Number(from); t <= Math.min(Number(to), A.G.time, B.G.time); t += 1 / Number(often)) {
    put(A, t, someA); put(B, t, someB); stands(t); let d = Infinity; for (const a of fewA) for (const b of fewB) d = Math.min(d, (A.p[a] - B.p[b]) ** 2 + (A.p[a + 1] - B.p[b + 1]) ** 2 + (A.p[a + 2] - B.p[b + 2]) ** 2); d = Math.sqrt(d);
    const best = { t, d, deep: 0, many: 0 }, around = (K, is) => [0, 1, 2].map((e) => { let l = Infinity, h = -Infinity; for (let i = 0; i < K.n; i++) if (is[i]) { const v = K.p[3 * i + e]; if (v < l) l = v; if (v > h) h = v; } return [l, h]; });
    if (d < 0.3) {
        const isA = nearby(A, fewA, fewB, B, d + 0.2), isB = nearby(B, fewB, fewA, A, d + 0.2); put(A, t, isA, true); put(B, t, isB); stands(t); const h = NEAR, [bA, bB] = [around(A, isA), around(B, isB)], box = bA.map(([l, m], e) => [Math.max(l, bB[e][0]) - h, Math.min(m, bB[e][1]) + h]), p = A.p, q = B.p; best.d = Infinity;
        const both = box.every(([l, m]) => m > l), at = both && nearest(p, isA, box, h), out = (x, y, z) => x < box[0][0] || x > box[0][1] || y < box[1][0] || y > box[1][1] || z < box[2][0] || z > box[2][1];
        if (both) for (let i = 0; i < B.n; i++) {
            if (!isB[i]) continue; const x = q[3 * i], y = q[3 * i + 1], z = q[3 * i + 2]; if (out(x, y, z)) continue;
            const [k, near] = at(x, y, z); if (k < 0) continue; if (near < best.d) Object.assign(best, { d: near, a: A.part(k), b: B.part(i), at: [x, y, z] });
            // (Behind the skin nearest to it, and not merely past its edge: in it.)
            const in_ = -((x - p[3 * k]) * A.N[3 * k] + (y - p[3 * k + 1]) * A.N[3 * k + 1] + (z - p[3 * k + 2]) * A.N[3 * k + 2]); if (in_ > 0.6 * near && in_ > 0.002) { best.many++; if (in_ > best.deep) Object.assign(best, { deep: in_, ia: A.part(k), ib: B.part(i), into: [x, y, z] }); }
        }
        // (How far it is from skin to skin: from each one's places to the other's faces, for corners alone may be well apart where faces meet.)
        if (both) {
            const [toA, toB] = [[A, isA], [B, isB]].map(([K, is]) => nearestFace(K.p, K.I, is, box, h));
            for (const [K, is, to, mine, O, isO] of [[B, isB, toA, 'b', A, isA], [A, isA, toB, 'a', B, isB]]) {
                let who = -1; for (let i = 0; i < K.n; i++) if (is[i]) { const o = 3 * i; if (out(K.p[o], K.p[o + 1], K.p[o + 2])) continue; const f = to(K.p[o], K.p[o + 1], K.p[o + 2], best.d); if (f < best.d) { best.d = f; who = i; } }
                if (who >= 0) { best.at = [0, 1, 2].map((e) => K.p[3 * who + e]); best[mine] = K.part(who); const [k] = nearest(O.p, isO, box, h)(...best.at); if (k >= 0) best[mine === 'a' ? 'b' : 'a'] = O.part(k); }
            }
        }
        if (best.d === Infinity) best.d = d;
    }
    told.push(best); if (every) say(`${t.toFixed(2)} s: ${best.a ? `${cm(best.d)} between its ${best.a} and the other's ${best.b}, at ${best.at.map((v) => v.toFixed(2)).join(', ')}` : `some ${cm(best.d)}`}${best.deep > 0.004 ? `; the other's ${best.ib} is ${cm(best.deep)} in its ${best.ia}` : ''}`);
}
const runs = (is) => { const r = []; for (const b of told) if (is(b)) { const l = r.at(-1); if (l && b.t - l.at(-1).t < 1.5 / Number(often)) l.push(b); else r.push([b]); } return r; }, span = (r) => `${r[0].t.toFixed(1)} to ${r.at(-1).t.toFixed(1)} s`, names = (r, a, b) => { const c = {}; for (const e of r) if (e[a]) c[`${e[a]} and ${e[b]}`] = (c[`${e[a]} and ${e[b]}`] ?? 0) + 1; return Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k]) => k).join('; '); };
const least = told.reduce((a, b) => (b.d < a.d ? b : a)); say(`nearest ${cm(least.d)} at ${least.t.toFixed(2)} s${least.a ? `, its ${least.a} and the other's ${least.b}` : ''}`);
const TOUCH = 0.004; for (const r of runs((b) => b.a && b.d < TOUCH)) say(`touching ${span(r)}: ${names(r, 'a', 'b')}`);
// (What is close and does not touch is told as that, and how far off it stays: 1.7 cm of air under a foot is seen.)
for (const r of runs((b) => b.a && b.d >= TOUCH && b.d < 0.03)) { const d = r.map((b) => b.d); say(`close, not touching ${span(r)}: ${names(r, 'a', 'b')}; ${cm(Math.min(...d))} to ${cm(Math.max(...d))} apart`); }
// (One that sits on the other touches it all that while, or it hangs in the air.)
if (P.rides) for (const [a, b] of P.rides.sits) { const on = told.filter((m) => m.t >= a + 0.2 && m.t <= b - 0.05), off = on.filter((m) => m.d >= TOUCH); if (off.length) { const w = off.reduce((x, y) => (y.d > x.d ? y : x)); say(`IN THE AIR where it sits, ${a} to ${b} s: ${off.length} of ${on.length} moments, the furthest ${cm(w.d)} at ${w.t.toFixed(2)} s`); } }
for (const r of runs((b) => b.deep > 0.015)) { const w = r.reduce((a, b) => (b.deep > a.deep ? b : a)); say(`one in the other ${span(r)}: ${names(r, 'ia', 'ib')}; deepest ${cm(w.deep)}${w.deep > 0.8 * NEAR ? ' or more' : ''} at ${w.t.toFixed(2)} s, at ${w.into.map((v) => v.toFixed(2)).join(', ')}`); }
