// Is one that stages itself borne by what it touches? Its act is worked out whole (creatures/<name>/motion.js's bake()), so no foot of it is known to the other judges: here its own surface is laid on its bones, moment by moment.
//   . tools/env.sh; cpu 110 judge/borne.js <creature or <creature>_<act>> [from s] [to s]        (tools/staged.sh <creature> judge)
// Told, each with the part, the moment and how much:
//   hangs    nothing of it touches the ground, and it does not fall as a thing falls
//   topples  its weight comes down outside of all that it touches: nothing holds up the rest (one whose motion.js has  export const BLOWN = true  is held by the wind too, which is not worked out here: told, and no fault)
// and, for whoever reads it to say whether it is meant:
//   glides   it goes along and nothing that touches stands still: how far, and how much of that across the way it goes (one that skates does it along itself)
//   sinks    a part goes into the ground (snow, a hole)
//   jumps    a joint is off its own path for a moment (judge/strange.js's jolts; not its lids, eyes and ears, which are quick)
// The ground is y = 0, or as high as its motion.js says (export const GROUND = (x, z) => ...); one that flies, swims or holds on to something is said not to be judged. Its weight is that of its body's volume, a thing as heavy in one part as in another.
import { whoActs } from '../acts/load.js'; import { HOME } from '../tools/home.js'; import { stood } from '../viewer/standing.js'; import { called, strange } from './strange.js'; import { kept } from '../bodies/kept.js'; import { plainSkin } from './stagedact.js';
const [who, from = 0, to = 1e9] = scriptArgs, own = whoActs(who), say = (s) => console.log(`BORNE ${s}`), HZ = 60, G = 9.81;
const motion = await import(`../creatures/${own}/${'motion'}.js`), { NAMES, AT, UP } = await import(`../creatures/${own}/${'body'}.js`); if (!motion.bake) throw new Error(`BORNE FAIL: creatures/${own}/motion.js has no bake()`); const ground = motion.GROUND ?? (() => 0);
if (motion.ACTS && !motion.ACTS[who]) throw new Error(`BORNE FAIL: ${own} has several acts, say which: ${Object.keys(motion.ACTS).join(', ')}`);
// (Kept as its show.js keeps it, so that it is worked out once for both.)
const T = [Date.now()], act = kept(who === own ? `${own}_act` : who, motion.FROM ?? [`creatures/${own}/motion.js`, `creatures/${own}/body.js`], () => motion.bake(who === own ? undefined : who)); T.push(Date.now()); const nb = NAMES.length, every = Math.round((act.rate ?? motion.RATE ?? 60) / HZ), A = act.all, n = Math.floor((act.count - 1) / every) + 1, o = (s, b) => 16 * (s * every * nb + b);
// (Its bones' matrices carry a place from where it was made, or from the bone itself: whichever leaves its joints together.)
const put = (i, x, y, z) => [A[i] * x + A[i + 4] * y + A[i + 8] * z + A[i + 12], A[i + 1] * x + A[i + 5] * y + A[i + 9] * z + A[i + 13], A[i + 2] * x + A[i + 6] * y + A[i + 10] * z + A[i + 14]];
const apart = (made) => { let d = 0; for (let b = 0; b < nb; b++) if (UP[b] >= 0) for (const s of [0, n >> 1, n - 1]) { const p = UP[b], q = made ? put(o(s, b), ...AT[b]) : put(o(s, b), 0, 0, 0), r = made ? put(o(s, p), ...AT[b]) : put(o(s, p), ...AT[b].map((v, e) => v - AT[p][e])); d += Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]); } return d; };
const made = apart(true) < apart(false), base = (b) => (made ? [0, 0, 0] : AT[b]), on = (s, b, p) => { const c = base(b); return put(o(s, b), p[0] - c[0], p[1] - c[1], p[2] - c[2]); };

// ── Its surface: of each bone's part, the places furthest out each way; and its weight ─────────
const files = ['body', 'look', 'hide', 'groom', 'sizes'].map((f) => `creatures/${own}/${f}.js`).filter((f) => require('fs').existsSync(`${HOME}/${f}`)); let it = null;
const WAYS = []; for (let i = 0; i < 40; i++) { const y = 1 - 2 * (i + 0.5) / 40, r = Math.sqrt(1 - y * y), a = 2.399963 * i; WAYS.push([r * Math.cos(a), y, r * Math.sin(a)]); }
// (Plates and the like may each have a bone of its own, after the body's: they are left out, the skin under them is judged.)
// (Its bare skin where its body.js gives it, and its horn, `hard()`, if it has such: what is laid over it, scale by scale, takes a minute to make and bears nothing. Else all that it gives to be drawn.)
const body = await import(`../creatures/${own}/${'body'}.js`), bare = () => {
    const l = [['skin', body.skinOf && body.skinOf.length < 2 ? body.skinOf() : plainSkin(own, body)],...(body.hard ? [['hard', body.hard()]] : [])], n = l.reduce((s, [, g]) => s + g.P.length / 3, 0), P = new Float32Array(3 * n), bone = new Uint32Array(n), I = [], ends = []; let at = 0;
    for (const [k, g] of l) { const m = g.P.length / 3; P.set(g.P, 3 * at); for (let i = 0; i < m; i++) { let w = -1; for (let e = 0; e < 4; e++) if (g.W[4 * i + e] > w) { w = g.W[4 * i + e]; bone[at + i] = g.B[4 * i + e]; } } for (const i of g.I) I.push(i + at); at += m; ends.push([k, at]); }
    return { n, P, I, bone, kind: (i) => ends.find(([, e]) => i < e)[0] };
};
const laid = () => {
const best = Array.from({ length: nb }, () => WAYS.map(() => [-1e9, -1])); for (let i = 0; i < it.n; i++) { const b = it.bone[i]; if (b >= nb) continue; const x = it.P[3 * i], y = it.P[3 * i + 1], z = it.P[3 * i + 2]; for (const [k, w] of WAYS.entries()) { const v = w[0] * x + w[1] * y + w[2] * z; if (v > best[b][k][0]) best[b][k] = [v, i]; } }
const pts = best.map((l) => [...new Set(l.map(([, i]) => i).filter((i) => i >= 0))].map((i) => [it.P[3 * i], it.P[3 * i + 1], it.P[3 * i + 2]]));
const flesh = [...Array(it.n).keys()].some((i) => it.kind(i) === 'skin') ? 'skin' : null, W = Array.from({ length: nb }, () => [0, 0, 0, 0]);
for (let t = 0; t < it.I.length; t += 3) { const [i, j, k] = [it.I[t], it.I[t + 1], it.I[t + 2]]; if ((flesh && it.kind(i) !== flesh) || it.bone[i] >= nb) continue; const p = [i, j, k].map((q) => [it.P[3 * q], it.P[3 * q + 1], it.P[3 * q + 2]]), [a, b, c] = p, v = (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, w = W[it.bone[i]]; w[3] += v; for (let e = 0; e < 3; e++) w[e] += v * (a[e] + b[e] + c[e]) / 4; }
return { pts, W }; };
// (Kept: to make a whole skin again only to see how it goes is most of the time this takes.)
const [none, sure] = [Symbol(), [...files, 'viewer/standing.js', 'judge/borne.js', 'bodies/hide.js', 'bodies/vec.js', 'bodies/eyes.js']]; let there = none; try { there = kept(`borne_${own}`, sure, () => { throw none; }); } catch (e) { if (e !== none) throw e; } if (there === none) { it = body.skinOf && (body.skinOf.length < 2 || body.make) ? bare() : await stood(null, HOME, own); const l = laid(); there = kept(`borne_${own}`, sure, () => l); }
const { pts, W } = there; T.push(Date.now());
const mass = W.reduce((s, w) => s + w[3], 0), heart = (s) => { const c = [0, 0, 0]; for (let b = 0; b < nb; b++) { const [x, y, z, m] = W[b], i = o(s, b), k = base(b), X = x - m * k[0], Y = y - m * k[1], Z = z - m * k[2]; for (let e = 0; e < 3; e++) c[e] += A[i + e] * X + A[i + 4 + e] * Y + A[i + 8 + e] * Z + A[i + 12 + e] * m; } return c.map((v) => v / mass); };
const ends = [0, 1, 2].map((e) => { let lo = 1e9, hi = -1e9; for (const p of pts.flat()) { lo = Math.min(lo, p[e]); hi = Math.max(hi, p[e]); } return hi - lo; }), long = Math.max(...ends), NEAR = 0.012 * long, a0 = Math.max(0, Math.round(from * HZ)), b0 = Math.min(n - 1, Math.round(to * HZ)), sec = (s) => (s / HZ).toFixed(2), LEGS = AT.flatMap((p, b) => (/^leg\d+\.0$/.test(NAMES[b]) ? [{ n: +NAMES[b].slice(3, -2), side: Math.sign(p[0]), fore: p[2] > AT[0][2] + 0.1 * long, joints: 4 }] : [])).sort((x, y) => x.n - y.n) /* (by their numbers: a body may list its fore legs first) */, name = (b) => called(NAMES[b], { legs: LEGS }), cm = (v) => `${(100 * v).toFixed(1)} cm`;

// ── What touches, at every moment ──────────────────────────────────────────
const low = new Float32Array(n), lowest = new Int32Array(n), touch = [], C = []; for (let s = 0; s < n; s++) C.push(heart(s));
for (let s = 0; s < n; s++) { const t = new Map(); let m = 1e9; for (let b = 0; b < nb; b++) for (const p of pts[b]) { const q = on(s, b, p), y = q[1] - ground(q[0], q[2]); if (y < m) { m = y; lowest[s] = b; } if (y < NEAR) { if (!t.has(b)) t.set(b, []); t.get(b).push([q, p]); } } low[s] = m; touch.push(t); }
const runs = (test, least) => { const out = []; let k = -1; for (let s = a0; s <= b0 + 1; s++) { const y = s <= b0 && test(s); if (y && k < 0) k = s; if (!y && k >= 0) { if (s - k >= least) out.push([k, s - 1]); k = -1; } } return out; };
const finds = [] /* (kept for tools/worst.sh to picture: when, and where) */, wrong = [], tell = (bad, s) => { if (bad) wrong.push(s); say(`${bad ? 'FAIL' : '     '} ${s}`); }, aloft = runs((s) => !touch[s].size, 6), off = aloft.reduce((s, [p, q]) => s + q - p + 1, 0) / (b0 - a0 + 1);
say(`${who}: ${((b0 - a0) / HZ).toFixed(1)} s, ${long.toFixed(2)} m long, ${nb} bones, ${(1000 * mass).toFixed(1)} litres; on the ground ${Math.round(100 * (1 - off))}% of it`);
if (mass <= 0) say('FAIL its body has no inside that can be weighed: it was not judged for its weight');
const H = 5, speedUp = (s, e) => { const p = Math.max(H, Math.min(n - 1 - H, s)); return (C[p + H][e] - 2 * C[p][e] + C[p - H][e]) * (HZ / H) ** 2; };
if (off > 0.6) say('NOT JUDGED for what bears it: it is off the ground nearly all the time, so it flies, swims or holds on to something');
else if (mass > 0) {
    for (const [p, q] of aloft) { const swims = (motion.UNBORNE ?? []).find(([u, v]) => p / HZ > u - 0.3 && q / HZ < v + 0.3); if (swims) { say(`      off the ground from ${sec(p)} to ${sec(q)} s, and is meant to be: it swims or flies then (motion.js: UNBORNE)`); continue; } let g = 0, m = 0; for (let s = p + 2; s <= q - 2; s++) { g -= speedUp(s, 1); m++; } g /= Math.max(1, m); if (q - p > 8 && g < 0.6 * G) finds.push({ what: 'hangs', says: 'hangs', t: (p + q) / 2 / HZ, at: C[(p + q) >> 1] }); if (q - p > 8) tell(g < 0.6 * G, `hangs: nothing touches from ${sec(p)} to ${sec(q)} s, ${cm(Math.max(...low.slice(p, q + 1)))} up at most, and it falls at ${(g / G).toFixed(2)} of what a thing falls at`); }
    // (Where its weight comes down, with how it speeds up: against the outline of what it touches.)
    const outside = (s) => {
        const l = [...touch[s].values()].flat().map(([q]) => [q[0], q[2]]); if (!l.length) return 0; const up = Math.max(0.3 * G, G + speedUp(s, 1)), z = [0, 2].map((e) => C[s][e] - (C[s][1] - ground(C[s][0], C[s][2])) * speedUp(s, e) / up);
        l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, hull = l.length > 2 ? [...half(l), ...half([...l].reverse())] : l;
        let within = hull.length > 2, d = 1e9; for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length], x = b[0] - a[0], y = b[1] - a[1], u = Math.max(0, Math.min(1, ((z[0] - a[0]) * x + (z[1] - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(z[0] - a[0] - u * x, z[1] - a[1] - u * y)); if (turn(a, b, z) < 0) within = false; } return within ? 0 : d;
    };
    const far = Float32Array.from({ length: n }, (_, s) => (s < a0 || s > b0 ? 0 : outside(s))), tips = runs((s) => far[s] > 0.05 * long, 9).map(([p, q]) => { let w = p; for (let s = p; s <= q; s++) if (far[s] > far[w]) w = s; return [p, q, w]; }).sort((x, y) => (y[1] - y[0]) * far[y[2]] - (x[1] - x[0]) * far[x[2]]);
    if (!motion.BLOWN) for (const [, , w] of tips.slice(0, 2)) finds.push({ what: 'topples', says: `topples, ${cm(far[w])} outside`, t: w / HZ, at: C[w] });
    for (const [p, q, w] of tips.slice(0, 5)) tell(!motion.BLOWN && (far[w] > 0.10 * long || q - p >= 0.3 * HZ) /* (less, and shorter, is no more than its claws and what each part really weighs may make up) */, `${motion.BLOWN ? 'leans on the wind' : 'topples'}: from ${sec(p)} to ${sec(q)} s its weight comes down ${cm(far[w])} outside of what it touches (at ${sec(w)} s: ${[...touch[w].keys()].map(name).slice(0, 6).join(', ')})`); if (tips.length > 5) say(`      and ${tips.length - 5} shorter`); if (!tips.length) tell(false, 'never topples');
    const deep = new Map(); for (let s = a0; s <= b0; s++) if (low[s] < -NEAR && !(deep.get(lowest[s])?.[0] < low[s])) deep.set(lowest[s], [low[s], s]); const D = [...deep].sort((x, y) => x[1][0] - y[1][0]); for (const [b, [v, s]] of D.slice(0, 4)) tell(false, `sinks: ${name(b)} ${cm(-v)} into the ground at ${sec(s)} s`);
    // (Of all that touches, what goes slowest from this moment to the next, as its bone carries it: what stands. A foot that only skims the ground is not that, as long as another stands.)
    const still = Array.from({ length: n }, (_, s) => { if (s < a0 || s >= b0) return null; let best = null; const w = [C[s + 1][0] - C[s][0], C[s + 1][2] - C[s][2]], l = Math.hypot(...w); for (const [b, list] of touch[s]) for (const [u, at] of list) { const v = on(s + 1, b, at), g = [v[0] - u[0], v[2] - u[2]], d = Math.hypot(...g); if (!best || d < best[0]) best = [d, b, l > 1e-4 ? Math.abs(g[0] * w[1] - g[1] * w[0]) / l : d]; } return best; });
    const slid = runs((s) => still[s] && still[s][0] * HZ > 0.12 * long, 5).map(([p, q]) => { let d = 0, aside = 0; const by = new Map(); for (let s = p; s <= q; s++) { const [v, b, a] = still[s]; d += v; aside += a; by.set(b, (by.get(b) ?? 0) + v); } return [d, aside, p, q, [...by].sort((x, y) => y[1] - x[1])[0][0]]; }).filter(([d]) => d > 2 * NEAR).sort((x, y) => y[0] - x[0]);
    for (const [d, aside, p, q, b] of slid.slice(0, 5)) tell(false, `glides: ${cm(d)}, ${cm(aside)} of it aside, from ${sec(p)} to ${sec(q)} s, nothing standing still (slowest: ${name(b)})`); if (slid.length > 5) say(`      and ${slid.length - 5} shorter`); if (!slid.length) tell(false, 'never glides');
}

// ── What jumps ─────────────────────────────────────────────────────────────
const X = new Float32Array(3 * n * nb), Q = new Float32Array(4 * n * nb);
for (let s = 0; s < n; s++) for (let b = 0; b < nb; b++) {
    const i = o(s, b), k = s * nb + b; X.set(on(s, b, AT[b]), 3 * k); const p = UP[b] < 0 ? null : o(s, UP[b]), m = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m.push(p === null ? A[i + 4 * c + r] : A[p + 4 * r] * A[i + 4 * c] + A[p + 4 * r + 1] * A[i + 4 * c + 1] + A[p + 4 * r + 2] * A[i + 4 * c + 2]);
    for (let c = 0; c < 3; c++) { const l = Math.hypot(m[c], m[3 + c], m[6 + c]) || 1; m[c] /= l; m[3 + c] /= l; m[6 + c] /= l; } const r = (v) => Math.sqrt(Math.max(0, v)) / 2, g = (v) => (v < 0 ? -1 : 1), q = [g(m[7] - m[5]) * r(1 + m[0] - m[4] - m[8]), g(m[2] - m[6]) * r(1 - m[0] + m[4] - m[8]), g(m[3] - m[1]) * r(1 - m[0] - m[4] + m[8]), r(1 + m[0] + m[4] + m[8])], l = Math.hypot(...q) || 1; Q.set(q.map((v) => v / l), 4 * k);
}
const M = { act: who, animal: own, body: { bones: NAMES.map((nm, b) => ({ name: nm, at: AT[b], parent: UP[b] })), legs: LEGS }, names: NAMES, up: UP, nb, n, X, Q, feet: [], loops: false, time: (n - 1) / HZ, gravity: G, tall: 0.35 * long };
const jolts = strange(M, a0 / HZ, b0 / HZ).finds.filter((f) => (f.what === 'jolt' && !/lid|eye|ear/i.test(NAMES[f.bone])) || f.what === 'hitch'); for (const f of jolts.slice(0, 5)) tell(false, `jumps (${f.v.toFixed(1)}): ${f.says} at ${f.t.toFixed(2)} s`);
for (const f of jolts.slice(0, 12)) { const s = Math.round(f.t * HZ), k = f.bone >= 0 ? 3 * (s * nb + f.bone) : -1; finds.push({ what: f.bone >= 0 ? `${name(f.bone)} jumps` : f.what, says: f.says, t: f.t, at: k >= 0 ? [...X.subarray(k, k + 3)] : C[s] }); }
{ const fs = require('fs'); fs.mkdirSync(`${HOME}/film/borne`, { recursive: true }); if (a0 === 0 && b0 === n - 1) fs.writeFileSync(`${HOME}/film/borne/${who}.json`, JSON.stringify({ who: own, long, finds })); }
T.push(Date.now()); say(`      (${T.slice(1).map((t, i) => `${['its act', 'its skin', 'judged'][i]} ${((t - T[i]) / 1000).toFixed(1)} s`).join(', ')})`);
say(wrong.length ? `${wrong.length} FAILED` : off > 0.6 || mass <= 0 ? 'nothing found, but what bears it was NOT JUDGED' : 'ALL PASSED');
