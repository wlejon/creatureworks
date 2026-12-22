// Does what hangs or trails from it writhe: plumes, veils, streamers, a cloak's threads, a tail, that go to and fro many times a second, and not because what they are rooted in does?
//   . tools/env.sh; cpu 110 judge/writhes.js <act> [from s] [to s]        (tools/worst.sh asks it of every one that stages itself, and pictures what it finds)
// Asked of: the chains a motion.js gives to be drawn (bake()'s veils: every joint, as it is drawn); a cloth kept in viewer/gone (the wraith's: every sixth of its threads); and else the rows of bones that hang (a tail,
// ears, a crest...), of an act that is kept there, that stages itself, or that is a bird's flight.
// How: a place on it turns back when it has gone more than `LEAST` of its length one way and then as much the other, along any of three axes. Turned back and back again, each time within a fifth of a second, it shakes; a thing
// that sweeps and settles turns back once or twice, slowly. What its root does, carried stiffly out to that place, is taken off: a tail on a body that is shaken is shaken too.
// Asked too: is one, at any moment, folded up in a zigzag, as a stiff thing never is (a FAIL).
//   FAIL     5 times and more on end, by more than a twentieth of its length;   less is only told: a quill that quivers, a streamer that flutters in the wind
import { whoActs } from '../acts/load.js'; import { HOME } from '../tools/home.js'; import { stagedAct } from './stagedact.js';
const fs = require('fs'), [who, from = 0, to = 1e9] = scriptArgs, own = whoActs(who), say = (s) => console.log(`WRITHES ${who}: ${s}`), LEAST = 0.004, QUICK = 0.2, HANGS = /^(tail|ear|crest|plume|hair|mane|tress|streamer|feeler|whisker|barbel|dewlap|wattle|trunk|horn|fan|beard|tuft|fringe)/;

// ── What hangs: [{ name, K, long, at(f, k) -> [x, y, z] }], its first joint its root ─────────────
let L = [], count = 0, rate = 60, what = '';
const rows = (names, up, place) => { const kids = names.map((_, i) => names.findIndex((_, j) => up[j] === i && HANGS.test(names[j]))), out = []; names.forEach((n, i) => { if (!HANGS.test(n) || (up[i] >= 0 && HANGS.test(names[up[i]]))) return; const row = up[i] >= 0 ? [up[i], i] : [i]; for (let k = kids[i]; k >= 0; k = kids[k]) row.push(k); if (row.length > 2) out.push({ name: n, K: row.length, at: (f, k) => place(f, row[k]) }); }); return out; };
const A = await stagedAct(who).catch((e) => { if (/motion\.js has no bake/.test(e.message)) return null; throw e; }), gone = `${HOME}/viewer/gone/${who}`;
if (A) {
    ({ count, rate } = A); what = 'chains';
    for (const v of A.act.veils ?? []) for (let i = 0; i < v.R; i++) { const m = 3 * v.R * v.K; L.push({ name: v.R > 1 ? `${v.name} ray ${i}` : v.name, K: v.K, at: (f, k) => { const o = m * f + 3 * (i * v.K + k); return [v.film[o], v.film[o + 1], v.film[o + 2]]; } }); }
    if (!L.length) { what = 'rows of bones'; const nb = A.names.length, { AT, UP } = A.body; L = rows(A.names, UP, (f, b) => { const M = A.act.all, o = 16 * (nb * f + b), p = A.made ? AT[b] : [0, 0, 0]; return [0, 1, 2].map((e) => M[o + e] * p[0] + M[o + 4 + e] * p[1] + M[o + 8 + e] * p[2] + M[o + 12 + e]); }); }
} else if (fs.existsSync(`${gone}.json`)) {
    const G = JSON.parse(fs.readFileSync(`${gone}.json`, 'utf8')), raw = fs.readFileSync(`${gone}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); count = G.steps; rate = G.rate;
    if (G.M) { what = 'threads'; const P = new Int16Array(all, 0, 3 * G.N * G.steps); for (let i = 0; i < G.M; i += 6) L.push({ name: `thread ${i}`, K: G.R, step: 6, at: (f, k) => { const o = 3 * (G.N * f + k * G.M + i); return [P[o] / 8000, P[o + 1] / 8000, P[o + 2] / 8000]; } }); }
    else if (G.names) { what = 'rows of bones'; const F = new Float32Array(all), file = `${HOME}/maps/${own}_body.json`, B = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).bones : []; const up = G.names.map((n) => { const b = B.find((x) => x.name === n); return b ? G.names.indexOf(B[b.parent]?.name) : -1; }); L = rows(G.names, up, (f, b) => { const o = G.wide * f + 16 * b; return [F[o + 12], F[o + 13], F[o + 14]]; }); }
} else {
    const { TRIP } = await import('../acts/tripspecs.js'), spec = TRIP[who]; if (spec) { const { BIRD } = await import('../bodies/birds.js'), { trip } = await import('../motion/trip.js'), body = BIRD[own](), T = trip(body, spec); what = 'rows of bones'; count = Math.floor(60 * T.time); const M = Array.from({ length: count }, (_, f) => Float32Array.from(T.at(f / 60))); L = rows(body.bones.map((b) => b.name), body.bones.map((b) => (typeof b.parent === 'string' ? body.bones.findIndex((x) => x.name === b.parent) : b.parent ?? -1)), (f, b) => [...M[f].subarray(16 * b + 12, 16 * b + 15)]); }
}

// ── How it goes ──────────────────────────────────────────────────────────────
const a = Math.max(0, Math.round(from * rate)), b = Math.min(count - 1, Math.round(to * rate)), n = b - a + 1, found = [];
/** Where a row of numbers turns back, having gone more than `least`: [[at, how far it had gone]...]. */
const turns = (X, least) => { const out = []; let way = 0, top = X[0], at = 0, last = X[0]; for (let i = 1; i < X.length; i++) { const x = X[i]; if (way === 0) { if (Math.abs(x - top) > least) { way = Math.sign(x - top); last = top; top = x; at = i; } continue; } if ((x - top) * way > 0) { top = x; at = i; } else if ((top - x) * way > least) { out.push([at, Math.abs(top - last)]); last = top; top = x; at = i; way = -way; } } return out; };
for (const [l, q] of L.entries()) {
    let long = 0; { let p = q.at(a, 0); for (let k = 1; k < q.K; k++) { const c = q.at(a, k); long += Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]); p = c; } } q.long = long; if (long < 0.02) continue;
    const root = Array.from({ length: n }, (_, i) => q.at(a + i, 0)), next = root.map((r, i) => { const c = q.at(a + i, 1), d = [c[0] - r[0], c[1] - r[1], c[2] - r[2]], s = Math.hypot(...d) || 1; return d.map((v) => v / s); }), step = q.step ?? 1;
    for (let k = q.K - 1; k > 1; k -= step) {
        const P = root.map((_, i) => q.at(a + i, k)), away = long * k / (q.K - 1);
        for (let e = 0; e < 3; e++) {
            const X = P.map((p) => p[e]), T = turns(X, LEAST * long); let i = 0;
            while (i < T.length) { let j = i; while (j + 1 < T.length && T[j + 1][0] - T[j][0] <= QUICK * rate) j++; const many = j - i + 1;
                if (many >= 4) { const s0 = Math.max(0, T[i][0] - Math.round(0.1 * rate)), s1 = Math.min(n, T[j][0] + Math.round(0.1 * rate)), R = turns(root.slice(s0, s1).map((r, h) => r[e] + next[s0 + h][e] * away), LEAST * long), far = (l) => (l.length > 1 ? l.slice(1).reduce((s, [, v]) => s + v, 0) / (l.length - 1) : 0), its = far(T.slice(i, j + 1)), roots = R.length >= 0.6 * many ? far(R) : 0; if (its > 1.6 * roots) found.push({ l, k, many, from: (a + T[i][0]) / rate, to: (a + T[j][0]) / rate, far: its, share: its / long, hz: (many - 1) / 2 / ((T[j][0] - T[i][0]) / rate), at: P[T[(i + j) >> 1][0]] }); }
                i = j + 1; } } } }

// ── Whether it is folded up in a zigzag: one bend against the next, six on end and more, each by more than 8 degrees ─
const folds = []; for (const [l, q] of L.entries()) {
    if (q.K < 9 || !(q.long > 0.02)) continue; const most = { many: 0 }; let from = -1, to = -1;
    for (let i = 0; i < n; i++) { let p = q.at(a + i, 0), c = q.at(a + i, 1), was = null, run = 0, long = 0, end = 0, out = 0, deep = 0;   /* (out: how far each joint stands off the line between the two beside it, all of this run's together) */ for (let k = 2; k < q.K; k++) { const x = q.at(a + i, k), u = [c[0] - p[0], c[1] - p[1], c[2] - p[2]], v = [x[0] - c[0], x[1] - c[1], x[2] - c[2]], s = Math.hypot(...u) || 1, r = Math.hypot(...v) || 1, bend = [0, 1, 2].map((e) => v[e] / r - u[e] / s), far = Math.hypot(...bend); run = far > 0.14 ? (was && bend[0] * was[0] + bend[1] * was[1] + bend[2] * was[2] < -0.3 * far * Math.hypot(...was) ? run + 1 : 1) : 0; out = (run > 1 ? out : 0) + 0.25 * far * (s + r); was = far > 0.14 ? bend : null; if (run > long) { long = run; end = k; deep = out / run; } p = c; c = x; }
        if (long >= 6) { if (from < 0) from = i; to = i; if (long > most.many) Object.assign(most, { many: long, i, deep, at: q.at(a + i, end) }); } }
    if (most.many) folds.push({ l, from: (a + from) / rate, to: (a + to) / rate, ...most });
}

// ── Told together what goes on at one time ───────────────────────────────────
const times = []; for (const h of [...found].sort((x, y) => x.from - y.from)) { const g = times.at(-1); if (g && h.from < g.to + 0.15) { g.list.push(h); g.to = Math.max(g.to, h.to); } else times.push({ from: h.from, to: h.to, list: [h] }); }
for (const g of times) { g.worst = g.list.reduce((x, y) => (y.many * y.share > x.many * x.share ? y : x)); g.who = new Set(g.list.map((h) => h.l)).size; g.bad = g.list.some((h) => h.many >= 5 && h.share > 0.05); }
times.sort((x, y) => (y.bad - x.bad) || y.who * y.worst.many * y.worst.share - x.who * x.worst.many * x.worst.share);
if (!L.length) say('NOT JUDGED for what trails: nothing of it hangs in a row (no chains, no threads, no tail or the like of more than one bone)');
else {
    const tell = ({ from: s, to: e, who: m, worst: h, bad }) => say(`${bad ? 'FAIL' : '     '} from ${s.toFixed(2)} to ${e.toFixed(2)} s ${m} of ${L.length} shake: ${L[h.l].name} worst, ${Math.round(100 * h.k / (L[h.l].K - 1))}% out, ${(100 * h.far).toFixed(1)} cm to and fro (${(100 * h.share).toFixed(1)}% of its length) ${h.hz.toFixed(1)} times a second, ${h.many} turns on end`);
    for (const g of times.slice(0, 6)) tell(g); if (times.length > 6) say(`      and ${times.length - 6} less`);
    const worst = folds.reduce((x, y) => (!x || y.many > x.many ? y : x), null); if (worst) say(`FAIL from ${Math.min(...folds.map((f) => f.from)).toFixed(2)} to ${Math.max(...folds.map((f) => f.to)).toFixed(2)} s ${folds.length} of ${L.length} fold up in a zigzag at some time: ${L[worst.l].name} worst, ${worst.many} bends one against the next, each ${(1000 * worst.deep).toFixed(1)} mm deep, at ${((a + worst.i) / rate).toFixed(2)} s`);
    const bad = times.filter((g) => g.bad), all = times.reduce((s, g) => s + g.to - g.from, 0); say(`${bad.length || worst ? `${bad.length + (worst ? 1 : 0)} FAILED` : 'ALL PASSED'} (${L.length} ${what}, ${(n / rate).toFixed(1)} s; something shakes for ${all.toFixed(1)} s of it)`);
    fs.mkdirSync(`${HOME}/film/writhes`, { recursive: true }); if (a === 0 && b === count - 1) fs.writeFileSync(`${HOME}/film/writhes/${who}.json`, JSON.stringify({ who: own, long: Math.max(...L.map((q) => q.long ?? 0)), finds: [...(worst ? [{ what: 'folds', says: `${L[worst.l].name} folds up in a zigzag`, t: (a + worst.i) / rate, at: worst.at }] : []), ...bad.map((g) => ({ what: 'writhes', says: `${L[g.worst.l].name} and ${g.who - 1} more writhe, ${(100 * g.worst.far).toFixed(1)} cm ${g.worst.hz.toFixed(1)} times a second, ${g.from.toFixed(2)} to ${g.to.toFixed(2)} s`, t: (g.worst.from + g.worst.to) / 2, at: g.worst.at }))] }));
}
