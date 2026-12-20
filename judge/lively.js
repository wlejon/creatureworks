// How alive a kept motion is, in numbers, from its bones alone: what an eye says as stiff, small, floppy, dead or hard worked for nothing.
//   . tools/env.sh; cpu 60 judge/lively.js $H <act> [act...]      one act told part by part      |      cpu 110 judge/lively.js $H all [part of] [how many parts]      a line each, for sorting (tools/lively.sh)
// What is told:
//   goes    how far its chest gets from its middle place, in its own heights (across, up)
//   spine, neck, head, tail, legs     how far each turns on what carries it: from its 5th to its 95th hundredth of the act (degrees, the most moved of the part's bones)
//   snap    its quickest twentieth over its middle pace, its joints' all together: under 3 all is drifted through at one pace; over 12 it twitches and stands
//   still   the share of the act in which it hardly moves (under a twelfth of its quickest): a hold is good, all holds are not
//   late    how long after its tail's root (or its neck's) the end does the same (s): 0, it is a board
//   flop    how often a second its lower leg turns back on itself while its foot is off the ground (a step is 2 to 4)
//   fold    the most a knee, an elbow, a hock or a wrist is folded beyond how it stands (degrees), and the share of the act past 95
//   lifts   of one with wings, off the ground: how much of what speeds it comes with its downstrokes (-1..1), and how much pace it gains in the second and a half after it leaves (m/s in its own heights)
//   dead    the parts that never turn 2 degrees
const fs = require('fs'), [home, which, ...more] = bro.app.argv, TAU = 2 * Math.PI, DEG = 57.2958;
const read = (p) => { const r = fs.readFileSync(p); return new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)); };
const at = (a, q) => { const s = Float64Array.from(a).sort(); return s.length ? s[Math.max(0, Math.min(s.length - 1, Math.round(q * (s.length - 1))))] : 0; }, span = (a) => at(a, 0.95) - at(a, 0.05);
const kin = (names) => names.map((n) => {
    const leg = /^leg(\d+)\.(\d)$/.exec(n), neck = /^neck(\d)$/.exec(n), of = (m) => names.indexOf(m), first = (...m) => { for (const k of m) { const i = of(k); if (i >= 0) return i; } return -1; };
    if (leg) return +leg[2] ? of(`leg${leg[1]}.${leg[2] - 1}`) : +leg[1] % 2 ? first('chest', 'loin', 'pelvis') : first('pelvis', 'loin', 'chest'); if (neck) return +neck[1] ? of(`neck${neck[1] - 1}`) : of('chest');
    if (n === 'head') { for (let k = 9; k >= 0; k--) if (of(`neck${k}`) >= 0) return of(`neck${k}`); return of('chest'); } if (n === 'loin') return of('pelvis'); if (n === 'chest') return first('loin', 'pelvis');
    if (n === 'tail') return of('pelvis'); const t = /^tail(\d)$/.exec(n); if (t) return first(`tail${t[1] - 1}`, 'tail', 'pelvis'); if (/^(jaw|ear)/.test(n)) return of('head'); return n === names[0] ? -1 : 0;
});
function told(name) {
    const G = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')); if (!G.names) throw new Error('it has no bones'); const A = read(`${home}/viewer/gone/${name}.bin`); const { wide, names } = G, nb = names.length, up = kin(names), STEP = Math.max(1, Math.round(G.rate / 60)), hz = G.rate / STEP, n = Math.floor((G.steps - 1) / STEP) + 1, where = 16 * nb + G.legs, of = (b) => names.indexOf(b);
    const R = (s, b, c, r) => A[s * STEP * wide + 16 * b + 4 * c + r], P = (s, b) => { const o = s * STEP * wide; return [A[o + 16 * b + 12] + A[o + where], A[o + 16 * b + 13], A[o + 16 * b + 14] + A[o + where + 2]]; };
    // Each joint as a turn vector against what carries it; its angles and how fast they go.
    const turn = (s, b) => { const p = up[b], M = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let v = 0; for (let k = 0; k < 3; k++) v += p < 0 ? (k === i ? 1 : 0) * R(s, b, j, k) : R(s, p, i, k) * R(s, b, j, k); M.push(v); } const c = Math.max(-1, Math.min(1, (M[0] + M[4] + M[8] - 1) / 2)), a = Math.acos(c), q = Math.hypot(M[7] - M[5], M[2] - M[6], M[3] - M[1]) || 1; return [(M[7] - M[5]) / q * a, (M[2] - M[6]) / q * a, (M[3] - M[1]) / q * a]; };
    const T = names.map((_, b) => Array.from({ length: n }, (_, s) => turn(s, b))), moved = names.map((_, b) => DEG * Math.max(...[0, 1, 2].map((e) => span(T[b].map((v) => v[e])))));
    const speed = Array.from({ length: n - 1 }, (_, s) => { let v = 0, m = 0; for (let b = 0; b < nb; b++) if (up[b] >= 0 && !/^(ear|jaw|arm|elbow|wrist|finger)/.test(names[b])) { v += Math.hypot(...[0, 1, 2].map((e) => T[b][s + 1][e] - T[b][s][e])) ** 2; m++; } return Math.sqrt(v / Math.max(1, m)) * hz; });
    const chest = Math.max(0, of('chest')), C = Array.from({ length: n }, (_, s) => P(s, chest)), feet = names.flatMap((m, b) => (/^leg\d+\.3$/.test(m) ? [b] : [])), tall = Math.max(0.02, at(C.map((c, s) => c[1] - (feet.length ? Math.min(...feet.map((f) => P(s, f)[1])) : 0)), 0.5));
    const mid = [0, 1, 2].map((e) => at(C.map((c) => c[e]), 0.5)), across = at(C.map((c) => Math.hypot(c[0] - mid[0], c[2] - mid[2])), 0.95) / tall, rises = span(C.map((c) => c[1])) / tall;
    const part = (re) => { const l = names.flatMap((m, b) => (re.test(m) ? [moved[b]] : [])); return l.length ? Math.max(...l) : null; };
    // The end of its tail (or neck) after its root.
    const chain = names.flatMap((m, b) => (/^tail\d*$/.test(m) ? [b] : [])), line = chain.length > 2 ? chain : names.flatMap((m, b) => (/^neck\d$|^head$/.test(m) ? [b] : [])); let late = null;
    if (line.length > 1) { const a = T[line[0]], z = T[line.at(-1)], best = [0, -2]; for (const e of [0, 1]) { const x = a.map((v) => v[e]), y = z.map((v) => v[e]), m = (v) => v.reduce((p, c) => p + c, 0) / v.length, mx = m(x), my = m(y); for (let k = 0; k < 0.8 * hz; k++) { let p = 0, q = 0, r = 0; for (let s = 0; s + k < n; s++) { p += (x[s] - mx) * (y[s + k] - my); q += (x[s] - mx) ** 2; r += (y[s + k] - my) ** 2; } const c = p / (Math.sqrt(q * r) || 1) * (q > 1e-4 * n ? 1 : 0.01); if (c > best[1]) { best[0] = k / hz; best[1] = c; } } } late = best[0]; }
    // Its legs: how often each lower one turns back in the air, how far its joints are folded.
    let flips = 0, aloft = 0, fold = 0, tight = 0, joints = 0;
    for (const f of feet) {
        const leg = names[f].slice(0, -1), k = of(`${leg}1`), w = of(`${leg}2`), h = of(`${leg}0`), low = at(C.map((_, s) => P(s, f)[1]), 0.1), bend = (a, b, c, s) => { const x = P(s, a), y = P(s, b), z = P(s, c), u = x.map((v, e) => v - y[e]), v = z.map((v, e) => v - y[e]); return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(...u) * Math.hypot(...v) || 1)))); };
        if (k < 0 || w < 0 || h < 0) continue;
        for (const [a, b, c] of [[h, k, w], [k, w, f]]) { const B = Array.from({ length: n }, (_, s) => bend(a, b, c, s)), stood = at(B, 0.85); joints++; fold = Math.max(fold, DEG * (stood - Math.min(...B))); tight += B.filter((v) => Math.PI - v > 1.66).length / n; if (b === k) { let last = B[0], dir = 0; for (let s = 1; s < n; s++) { const high = P(s, f)[1] > low + 0.12 * tall; if (!high) { last = B[s]; dir = 0; continue; } aloft++; if (Math.abs(B[s] - last) > 0.07) { const d = Math.sign(B[s] - last); if (dir && d !== dir) flips++; dir = d; last = B[s]; } else if (dir && Math.sign(B[s] - last) === dir) last = B[s]; } } }
    }
    let lifts = null;
    if (G.wings && feet.length) {
        const free = Array.from({ length: n }, (_, s) => Math.min(...feet.map((f) => P(s, f)[1])) > at(C.map((_, q) => P(q, feet[0])[1]), 0.02) + 0.25 * tall), W = (s) => A[s * STEP * wide + where + 5], r = Math.round(0.05 * hz), V = C.map((_, s) => { const a = C[Math.max(0, s - r)], b = C[Math.min(n - 1, s + r)], d = (Math.min(n - 1, s + r) - Math.max(0, s - r)) / hz; return a.map((v, e) => (b[e] - v) / d); });
        let p = 0, q = 0, z = 0, m = 0; const D = [], U = []; for (let s = r; s < n - r; s++) if (free[s]) { const v = Math.hypot(...V[s]) || 1, a = V[s + r].map((c, e) => (c - V[s - r][e]) / (2 * r / hz)), along = (a[0] * V[s][0] + a[1] * V[s][1] + a[2] * V[s][2]) / v; D.push(-(W(s + r) - W(s - r))); U.push(along + a[1]); }
        const md = D.reduce((a, b) => a + b, 0) / (D.length || 1), mu = U.reduce((a, b) => a + b, 0) / (U.length || 1); D.forEach((d, i) => { p += (d - md) * (U[i] - mu); q += (d - md) ** 2; z += (U[i] - mu) ** 2; });
        const off = free.findIndex((f, s) => f && s > 0 && !free[s - 1]); lifts = D.length > hz / 2 ? [p / (Math.sqrt(q * z) || 1), off < 0 ? null : (Math.hypot(...V[Math.min(n - 1, off + Math.round(1.5 * hz))]) - Math.hypot(...V[off])) / tall] : null;
    }
    // (Dead is never turned at all: a yawn of two seconds in forty is under the 95th of its moments, and moves.)
    const ever = (b) => DEG * Math.max(...[0, 1, 2].map((e) => { const v = T[b].map((q) => q[e]); return at(v, 0.995) - at(v, 0.005); }));
    const quick = at(speed, 0.95), dead = names.filter((m, b) => up[b] >= 0 && moved[b] < 2 && ever(b) < 2 &&!/^(arm|elbow|wrist|finger)/.test(m));
    return { name, time: G.time, across, rises, spine: part(/^(loin|chest)$/), neck: part(/^neck/), head: part(/^head$/), tail: part(/^tail/), legs: part(/^leg/), snap: quick / (at(speed, 0.5) || 1e-6), still: speed.filter((v) => v < quick / 12).length / speed.length, late, flop: aloft ? flips / (aloft / hz) : null, fold: joints ? fold : null, tight: joints ? tight / joints : null, lifts, dead, quick, moved: names.map((m, b) => [m, moved[b]]) };
}
const f = (v, d = 0, w = 5) => (v === null || v === undefined ? '-' : v.toFixed(d)).padStart(w), say = (s) => console.log(`COURSE ${s}`);
const row = (t) => `${t.name.padEnd(18)}${f(t.time, 0, 4)} |${f(t.across, 1)}${f(t.rises, 2)} |${f(t.spine)}${f(t.neck)}${f(t.head)}${f(t.tail)}${f(t.legs)} |${f(t.snap, 1)}${f(100 * t.still, 0, 4)}%${f(t.late, 2)} |${f(t.flop, 1)}${f(t.fold, 0, 4)}${f(t.tight === null ? null : 100 * t.tight, 0, 4)}% |${t.lifts ? `${f(t.lifts[0], 2)}${f(t.lifts[1], 1)}` : '    -    -'} | ${t.dead.length ? `dead: ${t.dead.slice(0, 5).join(' ')}${t.dead.length > 5 ? ` and ${t.dead.length - 5}` : ''}` : ''}`;
if (which === 'all') {
    const [part = '0', parts = '1'] = more, list = fs.readdirSync(`${home}/viewer/gone`).filter((p) => p.endsWith('.json') && !/\.(said|worm)/.test(p)).map((p) => p.slice(0, -5)).sort().filter((_, i) => i % +parts === +part);
    for (const name of list) try { say(row(told(name))); } catch (e) { say(`${name.padEnd(18)} not read: ${e.message}`); }
} else for (const name of [which, ...more]) { const t = told(name); say(row(t)); say(`   ${t.moved.map(([m, v]) => `${m} ${v.toFixed(0)}`).join(', ')}`); }
