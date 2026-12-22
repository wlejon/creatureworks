// Does a leg go through the trunk? What a leg lies against gives a little; but the middle of a shank is never inside its belly.
//   const T = trunk(home, who, body)        its trunk's own skin, as it is worn (viewer/worn/<who>), and where along its lower legs is looked; null, if it has no trunk or no legs
//   T.through(at) -> [{ leg, bone, deep, at }] at one moment (at: 16 numbers a bone, body.bones' order): of each leg that goes in, its deepest: how far the middle of it is under the trunk's skin (m), and at which bone
//   T.over(of, S, time, shelled?) -> [{ leg, bone, deep, from, to, at, share }] over an act (of(s): its bones at a step): the deepest, when, from when to when that spell of it lasts, and how much of the act it is in at all; those only that go further in than flesh gives
// Its legs are looked at from the joint above their feet's (a hock, a knee, a wrist) down: above that they lie in their own flank.
const fs = require('fs');
/** How far in the middle of a leg may be, of how thick it is: skin and fat give so much where one is lain on. */
export const GIVES = 0.5;
export function trunk(home, who, body) {
    const file = `${home}/viewer/worn/${who}`, legs = (body.legs ?? []).filter((l) => l.tip); if (!legs.length || !body.bones.some((b) => b.name === 'chest') || !fs.existsSync(`${file}.json`)) return null;
    const about = JSON.parse(fs.readFileSync(`${file}.json`, 'utf8')), raw = fs.readFileSync(`${file}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), L = {}; { let o = 0; for (const [k, [kind, n]] of Object.entries(about.lists)) { L[k] = new ({ Float32Array, Uint32Array, Int32Array })[kind](all, o, n); o += 4 * n; } }
    const covered = !!L.skinP, wide = covered ? 3 : 4, P = L.place ?? L.skinP, N = L.faces ?? L.skinN, W = L.weight ?? L.skinW, B = L.bone ?? L.skinB, n = P.length / wide, to = about.bones.map(([b]) => body.bones.findIndex((q) => q.name === b)), mid = about.bones.map(([b]) => /^(pelvis|loin|chest)$/.test(b));
    const held = (i) => { let s = 0; for (let k = 0; k < 4; k++) if (mid[B[4 * i + k]]) s += W[4 * i + k]; return s; }, own = []; for (let i = 0; i < n; i++) if ((covered || P[4 * i + 3] > 0.5) && held(i) > 0.6) own.push(i);
    if (own.length < 50) return null; const step = Math.max(1, Math.floor(own.length / 2500)), pts = own.filter((_, i) => i % step === 0), m = pts.length;
    const rest = body.bones.map((b) => b.at), M = 3 * m, p = new Float64Array(M), q = new Float64Array(M);
    // (How thick each is there: half the middle one of its own skin's distances from the bone's line.)
    const parts = legs.map((l, i) => {
        const end = l.bone + (l.joints ?? 4) - 1, line = []; for (let b = Math.max(l.bone + 1, end - 1); b <= end; b++) line.push([b, rest[b], b === end ? l.tip : rest[b + 1]]);
        return { name: l.name ?? `${l.fore ? 'fore' : 'hind'}${l.side > 0 ? '+' : '-'}`, line: line.map(([b, a, c]) => { const d = c.map((v, e) => v - a[e]), l2 = d.reduce((s, v) => s + v * v, 0) || 1, off = []; for (let j = 0; j < n; j += 3) { let k = 0; for (let e = 1; e < 4; e++) if (W[4 * j + e] > W[4 * j + k]) k = e; if (to[B[4 * j + k]] !== b) continue; const v = [0, 1, 2].map((e) => P[wide * j + e] - a[e]), t = v.reduce((s, x, e) => s + x * d[e], 0) / l2; if (t > 0 && t < 1) off.push(Math.hypot(...v.map((x, e) => x - t * d[e]))); } off.sort((x, y) => x - y); return { b, name: body.bones[b].name, r: off.length ? off[off.length >> 1] : 0.01, spots: [0.15, 0.4, 0.65, 0.9].map((t) => d.map((v, e) => a[e] + v * t - rest[b][e])) }; }) };
    });
    const put = (at, b, v, way) => { const o = 16 * b; return [0, 1, 2].map((e) => at[o + e] * v[0] + at[o + 4 + e] * v[1] + at[o + 8 + e] * v[2] + (way ? 0 : at[o + 12 + e])); };
    // (An act whose creature draws its legs in under a shell says so, marks.shelled. Then a leg is let be at those moments when all of it, from that joint to its toes, is under cover: whichever way it is looked for
    // from about its trunk, there is trunk further out than it, down to as low as it. One that shows below the rim, or before it, is judged as any other's.)
    const outer = []; for (let i = 0; i < n; i++) if (held(i) > 0.6) outer.push(i); const wall = outer.filter((_, i) => i % Math.max(1, Math.floor(outer.length / 6000)) === 0), AROUND = 72;
    /** How far out its trunk goes, and how low there, each way round from its middle. */
    function covers(at) {
        const V = wall.map((i) => { const v = [0, 0, 0]; let sum = 0; for (let k = 0; k < 4; k++) { const g = W[4 * i + k], b = to[B[4 * i + k]]; if (!g || b < 0) continue; sum += g; const c = put(at, b, [0, 1, 2].map((e) => P[wide * i + e] - rest[b][e])); for (let e = 0; e < 3; e++) v[e] += g * c[e]; } return v.map((x) => x / (sum || 1)); });
        const mx = V.reduce((s, v) => s + v[0], 0) / V.length, mz = V.reduce((s, v) => s + v[2], 0) / V.length, round = Array.from({ length: AROUND }, () => []), way = (v) => Math.floor((Math.atan2(v[0] - mx, v[2] - mz) / (2 * Math.PI) + 1) * AROUND) % AROUND, far = (v) => Math.hypot(v[0] - mx, v[2] - mz);
        for (const v of V) round[way(v)].push([far(v), v[1]]);
        return (c, r) => { const a = way(c), d = far(c); return [-1, 0, 1].some((k) => round[(a + k + AROUND) % AROUND].some(([out, y]) => out > d + r && y < c[1])); };
    }
    function through(at, shelled = false) {
        const under = shelled && covers(at); p.fill(0); q.fill(0); const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
        for (let j = 0; j < m; j++) { const i = pts[j]; let sum = 0; for (let k = 0; k < 4; k++) { const g = W[4 * i + k], b = to[B[4 * i + k]]; if (!g || b < 0) continue; sum += g; const o = 16 * b, x = P[wide * i] - rest[b][0], y = P[wide * i + 1] - rest[b][1], z = P[wide * i + 2] - rest[b][2], u = N[wide * i], v = N[wide * i + 1], w = N[wide * i + 2]; for (let e = 0; e < 3; e++) { p[3 * j + e] += g * (at[o + e] * x + at[o + 4 + e] * y + at[o + 8 + e] * z + at[o + 12 + e]); q[3 * j + e] += g * (at[o + e] * u + at[o + 4 + e] * v + at[o + 8 + e] * w); } } for (let e = 0; e < 3; e++) { p[3 * j + e] /= sum || 1; if (p[3 * j + e] < lo[e]) lo[e] = p[3 * j + e]; if (p[3 * j + e] > hi[e]) hi[e] = p[3 * j + e]; } }
        const out = [];
        for (const [i, part] of parts.entries()) { let worst = null; if (under && part.line.every(({ b, r, spots }) => spots.every((s) => under(put(at, b, s), r)))) continue; for (const { b, name, r, spots } of part.line) for (const s of spots) { const c = put(at, b, s); if (c.some((v, e) => v < lo[e] || v > hi[e])) continue;
            // (By the four nearest places of its trunk, and how each faces: one alone may lie in a fold.)
            const near = [[9e9, 0], [9e9, 0], [9e9, 0], [9e9, 0]]; for (let j = 0; j < m; j++) { const d = (p[3 * j] - c[0]) ** 2 + (p[3 * j + 1] - c[1]) ** 2 + (p[3 * j + 2] - c[2]) ** 2; if (d < near[3][0]) { near[3] = [d, j]; for (let k = 3; k > 0 && near[k][0] < near[k - 1][0]; k--) [near[k], near[k - 1]] = [near[k - 1], near[k]]; } }
            const deep = Math.min(...near.map(([, j]) => { const l = Math.hypot(q[3 * j], q[3 * j + 1], q[3 * j + 2]) || 1; return ((p[3 * j] - c[0]) * q[3 * j] + (p[3 * j + 1] - c[1]) * q[3 * j + 1] + (p[3 * j + 2] - c[2]) * q[3 * j + 2]) / l; })); if (deep > 0 && (!worst || deep / r > worst.deep / worst.r)) worst = { leg: part.name, bone: name, deep, r, at: c }; }
            if (worst) out.push(worst); }
        return out;
    }
    return { through, parts, over(of, S, time, shelled = false) {
        const found = new Map(), last = new Map();
        for (let s = 0; s < S; s++) for (const h of through(of(s), shelled)) { if (h.deep < GIVES * h.r) continue; const t = time(s), a = found.get(h.leg) ?? { leg: h.leg, bone: h.bone, deep: 0, r: h.r, at: t, from: t, to: t, many: 0, spell: t }; if (!(t - (last.get(h.leg) ?? -9) < 0.3)) a.spell = t; last.set(h.leg, t); a.many++; if (h.deep > a.deep) { a.deep = h.deep; a.bone = h.bone; a.r = h.r; a.at = t; a.from = a.spell; a.to = t; } if (a.from === a.spell) a.to = t; found.set(h.leg, a); }
        return [...found.values()].map((a) => ({ ...a, share: a.many / S })).sort((a, b) => b.deep - a.deep);
    } };
}
export const told = (h) => `${h.leg} goes through its trunk, the middle of it (${h.bone}) ${(100 * h.deep).toFixed(1)} cm under the skin there (half as thick as ${(100 * h.r).toFixed(1)}) at ${h.at.toFixed(2)}, from ${h.from.toFixed(2)} to ${h.to.toFixed(2)}, ${(100 * h.share).toFixed(0)}% of it all`;
