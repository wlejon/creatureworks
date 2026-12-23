// What numbers make a thing be heard as what it is? Found once for each thing in judge/fitwhat.js, against recordings of the real one (tools/refs.js, then telltexture.js learn), never for a scene.
//   node judge/fit.js quiet                      first: the quiet before real hits, so that ours is heard over the same wind: each over that of all kinds by turns, or it is the place that is known and not the thing
//   node judge/fit.js fit <subject,...> 0        named again as they were last found, nothing sought
//   node judge/fit.js fit <subject,...> [s]     each fitted on half of the days (or hands) of recording for s seconds (50), 15 searches at once in all; then named by the other half alone, beside real ones named the same way
//   node judge/fit.js better <subject,...> <a found.json of before>   which is nearer, that or what is found now, by the fitting half alone: it is kept
//   node judge/fit.js cross <subject,...>        is it the thing that is known, or the place? Named over the quiet of each kind of place, and over none
//   node judge/fit.js levels                     how loud each ground is beside the others, struck and scraped, by the recordings: a fit hears only what it is like
//   node judge/fit.js keep                   writes what has been found to lib/sound/found.js, which is what is played from
// Found is kept in $SOUND_REFS/told/found.json until then. A search is scored by eight judges: each quarter of the fitting half is left out by two of them, and of those one hears what goes with what and the other takes nearly every number by itself. What pleases only one of them is that one's fault, not the thing.
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { BANDS, PARTS, asked, crowd, described, fullest } from './texture.js';
import { LEAD, loudest, told, wav } from './telltexture.js';
import { ROOT, SR, SUBJECTS, found } from './fitwhat.js';
const N = SR / 2, ALL = 15, say = (s) => console.log(s), here = fileURLToPath(import.meta.url), WHERE = ['leaf', 'dirt', 'grass', 'gravel', 'rock'];

/** The recordings of a set, each with the half it is in: whole days (or whoever made it), so that no microphone is in both. */
const SMOOTH = ['wind', 'wind in trees', 'waves'], ACT = { hits: 'hit', scratches: 'scratch', steps: 'step' }, sets = new Map();
export function rowsOf(set) {
    if (sets.has(set)) return sets.get(set); let all = told(set === 'scratches' ? 'hits' : set); if (ACT[set]) all = all.filter((r) => r.act === ACT[set]); else all = all.map((r) => ({ ...r, of: one(r.of) })).filter((r) => r.of);
    // (Air and water moving have no pops in them. Where a recording has, that is a bird, a twig or the microphone; and it was by those that wind was known: 77 in 100 of the quarter with most of them, 7 of the quarter with fewest.)
    if (set === 'clips') { const [m] = PARTS.moves, pops = (d) => { let s = 0; for (let b = 20; b < 30; b++) s += d[m + 2 * BANDS + b] / 10; return s; }; all = all.filter((r) => !SMOOTH.includes(r.of) || pops(r.d) < 2); }
    // (Of clips and steps, by the maker's own name and nothing else: were it by their place in a list, whoever is added would move all after them into the other half, and what was fitted to would be judged by. The days of the hits are a list that is whole.)
    const apart = [...new Set(all.map((r) => r.apart))].sort(), seen = {}, lot = (a) => { let h = 2166136261; for (const c of String(a)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return (h ^ (h >>> 13)) >>> 0; }, listed = ACT[set] && set !== 'steps', half = new Map(apart.map((a, i) => [a, listed ? i % 2 : lot(a) % 2])), quarter = new Map(apart.map((a, i) => [a, listed ? (i >> 1) % 4 : (lot(a) >> 1) % 4])); all = all.filter((r) => (seen[r.from + r.of] = (seen[r.from + r.of] ?? 0) + 1) <= 12).map((r) => ({ ...r, half: half.get(r.apart), quarter: quarter.get(r.apart) }));
    const n = {}; for (const r of all) (n[r.of] ??= [0, 0])[r.half]++; all = all.filter((r) => Math.min(...n[r.of]) >= 5); sets.set(set, all); return all;
}
/** What a clip is of, if of one thing only. */
const ONE = ['wings', 'wind', 'fire', 'rain', 'waves', 'stream', 'splash', 'steps snow', 'steps leaves', 'steps gravel', 'steps grass', 'steps stone'], one = (of) => { const own = of.split(','), k = own.includes('wind in trees') ? ['wind in trees'] : own.filter((n) => ONE.includes(n)); return k.length === 1 ? k[0] : null; };
const parts = (set) => ({ use: ['spectrum', 'moves', 'rates', 'together', ...(set === 'clips' ? [] : ['dies'])] }), learnt = (rows, set, ease) => crowd(rows.map((r) => r.d), rows.map((r) => r.of), { ...parts(set), ...(ease ? { ease } : {}) }).bare;
const energy = (x, a, z) => { let s = 0; for (let i = a; i < z; i++) s += x[i] * x[i]; return s / (z - a); };

function quiet() {
    const rows = rowsOf('hits'), out = [], sounds = []; for (const of of WHERE) for (const half of [0, 1]) {
        const takes = [...new Set(rows.filter((r) => r.of === of && r.half === half).map((r) => r.from))]; let n = 0; for (const id of takes) {
            if (n >= 14) break; const marks = fs.readFileSync(`${ROOT}/greatest-hits/${id}_times.txt`, 'utf8').trim().split('\n').map((l) => +l.split(' ')[0]), still = (q) => !marks.some((m) => m > q.t - 1.1 && m < q.t - 0.05), r = rows.find((q) => q.from === id && q.of === of && q.t > 0.6 && still(q)) ?? rows.find((q) => q.from === id && q.t > 0.6 && still(q)); if (!r) continue;
            const { x, rate } = wav(`${ROOT}/greatest-hits/${id}_mic.wav`), by = Math.round(rate / SR), at = Math.round(r.t * rate), b = new Float32Array(N); if (rate !== by * SR) continue; for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < by; k++) s += x[at - Math.round(0.03 * rate) - N * by + i * by + k]; b[i] = s / by; }
            sounds.push(b); out.push({ of, half, from: id, hit: energy(x, at, at + Math.round(0.1 * rate)) }); n++; } say(`${of}, half ${half}: the quiet of ${n} takes of ${takes.length}`); }
    fs.writeFileSync(`${ROOT}/told/quiet.json`, JSON.stringify(out)); fs.writeFileSync(`${ROOT}/told/quiet.bin`, Buffer.concat(sounds.map((s) => Buffer.from(s.buffer))));
}
export const quiets = () => { const J = JSON.parse(fs.readFileSync(`${ROOT}/told/quiet.json`, 'utf8')), B = fs.readFileSync(`${ROOT}/told/quiet.bin`); return J.map((q, i) => ({ ...q, x: new Float32Array(B.buffer.slice(B.byteOffset + 4 * N * i, B.byteOffset + 4 * N * (i + 1))) })); };
/** By turns that of each kind of place. */
export const mixed = (Q, h) => { const by = WHERE.map((k) => Q.filter((q) => q.of === k && q.half === h)); return Array.from({ length: 100 }, (_, i) => { const l = by[i % by.length]; return l[Math.floor(i / by.length) % l.length]; }); };

/** Dials (0..1 each) to numbers, and back. */
const set = (o, path, v) => { const p = path.split('.'); let q = o; for (const k of p.slice(0, -1)) q = q[k] ??= /^\d+$/.test(p.at(-1)) ? [] : {}; q[p.at(-1)] = v; }, get = (o, path) => path.split('.').reduce((q, k) => q?.[k], o), clone = (o) => JSON.parse(JSON.stringify(o ?? {}));
const merged = (a, b) => { const o = clone(a); for (const [k, v] of Object.entries(b ?? {})) o[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...o[k], ...clone(v) } : v; return o; };
const numbers = (S, base, u) => { const o = clone(base); S.dials.forEach(([p, a, b], i) => set(o, p, +(a * (b / a) ** Math.max(0, Math.min(1, u[i]))).toPrecision(3))); return o; };
const turned = (S, G) => S.dials.map(([p, a, b]) => { const v = get(G, p); return v > 0 ? Math.max(0, Math.min(1, Math.log(v / a) / Math.log(b / a))) : 0.5; });

/** Ours as it would have been taken: laid over a real quiet at that take's own level and cut out as real ones are. */
export function taken(S, G, seed, q) {
    const x = S.make(G, seed); if (!S.place) { const [a, z] = fullest(x, SR, 2); return described(x.subarray(a, z), SR); }
    // (A hit begins where it is loudest, as in telltexture.js; a scrape is marked where it begins to be heard.)
    let from = 0; if (S.set === 'steps') { let best = 0; const h = Math.round(0.004 * SR); for (let i = 0; i + h < x.length; i += h) { const e = energy(x, i, i + h); if (e > best) { best = e; from = i; } } from = Math.max(0, from - Math.round(LEAD * SR)); } if (S.set === 'scratches') { const at = loudest(x, SR, 0.09); from = Math.max(0, at - Math.round(0.006 * SR)); } const y = new Float64Array(N), g = Math.sqrt((q?.hit ?? 1) / (energy(x, from + Math.round(0.006 * SR), from + Math.round(0.106 * SR)) + 1e-20)); for (let i = 0; i < N; i++) y[i] = g * (x[from + i] ?? 0) + (q?.x[i] ?? 0); return described(y, SR, { event: true });
}
/** Hansen's CMA-ES, for few numbers: gives points, takes how bad each is. */
function search(n, rnd, from, sigma = from ? 0.12 : 0.22) {
    const L = 16, mu = 8, w0 = Array.from({ length: mu }, (_, i) => Math.log(mu + 0.5) - Math.log(i + 1)), sw = w0.reduce((a, b) => a + b), W = w0.map((v) => v / sw), me = 1 / W.reduce((s, v) => s + v * v, 0), cs = (me + 2) / (n + me + 5), ds = 1 + cs, cc = 4 / (n + 4), c1 = 2 / ((n + 1.3) ** 2 + me), cm = Math.min(1 - c1, 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me)), chi = Math.sqrt(n) * (1 - 1 / (4 * n)), nor = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
    let m = from ?? Array.from({ length: n }, () => 0.2 + 0.6 * rnd()), C = m.map((_, i) => m.map((_, j) => +(i === j))), pc = m.map(() => 0), ps = m.map(() => 0), A, P;
    const chol = () => { A = C.map((r) => r.map(() => 0)); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = C[i][j]; for (let k = 0; k < j; k++) s -= A[i][k] * A[j][k]; A[i][j] = i === j ? Math.sqrt(Math.max(1e-10, s)) : s / A[j][j]; } };
    return { ask() { chol(); P = Array.from({ length: L }, () => { const z = m.map(nor), y = A.map((r) => r.reduce((s, v, k) => s + v * z[k], 0)); return { z, y, x: m.map((v, i) => v + sigma * y[i]) }; }); return P.map((p) => p.x); },
        tell(bad) { const o = P.map((p, i) => [bad[i] + 20 * p.x.reduce((s, v) => s + Math.max(0, -v, v - 1) ** 2, 0), p]).sort((a, b) => a[0] - b[0]).slice(0, mu).map((e) => e[1]), y = m.map((_, i) => W.reduce((s, w, k) => s + w * o[k].y[i], 0)), z = m.map((_, i) => W.reduce((s, w, k) => s + w * o[k].z[i], 0)); m = m.map((v, i) => v + sigma * y[i]); ps = ps.map((v, i) => (1 - cs) * v + Math.sqrt(cs * (2 - cs) * me) * z[i]); const l = Math.hypot(...ps); pc = pc.map((v, i) => (1 - cc) * v + Math.sqrt(cc * (2 - cc) * me) * y[i]);
            C = C.map((r, i) => r.map((v, j) => (1 - c1 - cm) * v + c1 * pc[i] * pc[j] + cm * W.reduce((s, w, k) => s + w * o[k].y[i] * o[k].y[j], 0))); sigma = Math.min(0.5, sigma * Math.exp(cs / ds * (l / chi - 1))); }, get mean() { return m; } };
}
function work({ name, start, long, crowds, Q }) {
    const S = SUBJECTS[name], had = found(), base = merged(S.needs ? had[S.needs] : {}, S.fixed), J = Object.fromEntries(Object.entries(crowds).map(([k, v]) => [k, v.map(asked)])), last = had[name]; let s = 1000 * start + 7; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }, C = search(S.dials.length, rnd, start < 1 && last ? turned(S, last) : null), q0 = S.place ? mixed(Q, 0) : [null], EACH = S.all ? Math.max(3, Math.round(12 / S.all.length)) : S.place ? 8 : 3, t0 = Date.now(); let gen = 0;
    // (How far the middle of ours is from the middle of the real, and how often another kind is nearer to one of ours than its own.)
    // (One found on several kinds at once: nearly as bad as the worst of them, or it is good at one and lets another go.)
    const bad = (G, k, which) => { const all = (S.all ?? [null]).map((a) => { const T = a ? { ...S, ...a } : S; return one(T, G, k, which.map((i) => J[T.set][i])); }); return (all.reduce((s, v) => s + v ** 4, 0) / all.length) ** 0.25; }, one = (S, G, k, judges) => {
        const D = Array.from({ length: EACH }, (_, i) => taken(S, G, 1 + i + EACH * k, q0[(i + EACH * k) % q0.length])); let sum = 0; for (const c of judges) { const E = D.map(c.even), m = new Float64Array(E[0].length); for (const e of E) for (let i = 0; i < m.length; i++) m[i] += e[i] / E.length; let lost = 0; for (const e of E) { const own = c.from(e, S.kind); let other = 1e9; for (const o of c.kinds) if (o !== S.kind) other = Math.min(other, c.from(e, o)); lost += Math.log1p(Math.exp((own ** 2 - other ** 2) / 0.03)) / E.length; } sum += c.from(m, S.kind) ** 2 + 0.12 * lost; } return sum / judges.length;
    };
    if (workerData.only) { let cost = 0; for (let k = 100; k < 112; k++) cost += bad(workerData.only, k, [0, 1, 2, 3, 4, 5, 6, 7]) / 12; return { name, start, gen: 0, cost, G: workerData.only }; }
    while (Date.now() - t0 < 1000 * long) { const two = [gen % 4, 4 + (gen + 1 + (gen >> 2) % 3) % 4]; C.tell(C.ask().map((x) => bad(numbers(S, base, x), gen % 50, two))); gen++; }
    const G = numbers(S, base, C.mean); let cost = 0; for (let k = 100; k < 106; k++) cost += bad(G, k, [0, 1, 2, 3, 4, 5, 6, 7]) / 6; return { name, start, gen, cost, G };
}
/** How ours is named by those who have heard only the other half. */
function named(S, G, c, Q, many = 96) { const n = {}, odd = [], q = S.place ? mixed(Q, 1) : [null]; for (let i = 0; i < many; i++) { const e = c.near(taken(S, G, 5000 + i, q[i % q.length])); n[e[0][0]] = (n[e[0][0]] ?? 0) + 1; odd.push(e.find((v) => v[0] === S.kind)[1]); } return { n, odd: odd.sort((a, b) => a - b)[many >> 1], of: many }; }
const most = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round(100 * v / n)}%`).join(', ');
/** Those a search is scored by. */
const judges = (r, set) => [null, 0.97].flatMap((ease) => [0, 1, 2, 3].map((k) => learnt(r.filter((e) => e.half === 0 && e.quarter !== k), set, ease)));
async function fit(names, long) {
    const Q = names.some((n) => SUBJECTS[n].place) ? quiets() : [], crowds = {}, rows = {}; const setsOf = (n) => [...new Set((SUBJECTS[n].all ?? [{}]).map((a) => a.set ?? SUBJECTS[n].set))]; for (const set of names.flatMap(setsOf)) { if (crowds[set]) continue; const r = rows[set] = rowsOf(set); crowds[set] = judges(r, set); }
    const each = Math.max(1, Math.floor(ALL / names.length)), got = !long ? names.map((name) => ({ name, gen: 0, cost: 0, G: found()[name] })) : await Promise.all(names.flatMap((name) => Array.from({ length: each }, (_, start) => new Promise((ok, no) => { const w = new Worker(here, { workerData: { name, start, long, crowds: Object.fromEntries(setsOf(name).map((s) => [s, crowds[s]])), Q } }); w.on('message', ok); w.on('error', no); })))), had = found(), by = {}, before = {};
    for (const [name, S] of names.flatMap((n) => (SUBJECTS[n].all ?? [null]).map((a) => [n, a ? { ...SUBJECTS[n], ...a } : SUBJECTS[n]]))) {
        const all = got.filter((g) => g.name === name).sort((a, b) => a.cost - b.cost), g = all[0], c = by[S.set] ??= asked(learnt(rows[S.set].filter((e) => e.half === 1), S.set)), o = named(S, g.G, c, Q), real = rows[S.set].filter((r) => r.of === S.kind && r.half === 0), rn = {}, ro = []; for (const r of real) { const e = c.near(r.d); rn[e[0][0]] = (rn[e[0][0]] ?? 0) + 1; ro.push(e.find((v) => v[0] === S.kind)[1]); }
        // (Which is kept is settled by its cost alone. How each of the others would have been named is only said, so that it is seen how much of it is luck.)
        if (long) say(`${name}: each search, by its cost: ${all.map((s) => `${s.cost.toFixed(3)} known ${Math.round(100 * (named(S, s.G, c, Q, 48).n[S.kind] ?? 0) / 48)}%`).join(', ')}`);
        had[name] = { ...g.G, ours: Math.round(100 * (o.n[S.kind] ?? 0) / o.of), real: Math.round(100 * (rn[S.kind] ?? 0) / real.length) }; if (S.all) (had[name].each = { ...(before[name] ??= {}) })[`${S.kind} ${S.set}`] = [had[name].ours, had[name].real], before[name] = had[name].each; say(`${(S.all ? `${name}: ${S.kind} ${S.set}` : name).padEnd(12)} known: ours ${had[name].ours}%, real ${had[name].real}%   how odd: ours ${o.odd.toFixed(2)}, real ${ro.sort((a, b) => a - b)[ro.length >> 1].toFixed(2)}   (${g.gen} rounds; ended at ${all.map((a) => a.cost.toFixed(2)).join(' ')})\n     ours taken for ${most(o.n, o.of)}\n     real taken for ${most(rn, real.length)}\n     ${JSON.stringify(g.G)}`);
    } fs.writeFileSync(`${ROOT}/told/found.json`, JSON.stringify(had, null, 1));
}
/** Of what was found before (another found.json) and now, which is nearer by the fitting half alone? The nearer is kept; those who will judge are not asked. */
async function better(names, before) {
    const was = JSON.parse(fs.readFileSync(before, 'utf8')), had = found(), Q = quiets(), sets = [...new Set(names.map((n) => SUBJECTS[n].set))], crowds = Object.fromEntries(sets.map((set) => [set, judges(rowsOf(set), set)]));
    const cost = (name, only) => new Promise((ok, no) => { const w = new Worker(here, { workerData: { name, start: 0, long: 0, only, crowds, Q } }); w.on('message', (m) => ok(m.cost)); w.on('error', no); });
    for (const n of names) { const [a, b] = await Promise.all([cost(n, was[n]), cost(n, had[n])]); say(`${n.padEnd(12)} before ${a.toFixed(3)}   now ${b.toFixed(3)}   kept: ${a < b ? 'before' : 'now'}`); if (a < b) had[n] = was[n]; }
    fs.writeFileSync(`${ROOT}/told/found.json`, JSON.stringify(had, null, 1));
}
function cross(names) {
    const Q = quiets().filter((q) => q.half === 1), had = found(), by = {}; say(`how many in a hundred are known for what they are, over the quiet of ${WHERE.join(', ')}, or none`); for (const name of names) {
        const S = SUBJECTS[name], c = by[S.set] ??= asked(learnt(rowsOf(S.set).filter((e) => e.half === 1), S.set)), n = {}; say(`${name.padEnd(12)} ${[...WHERE, null].map((o) => { const at = o ? Q.filter((q) => q.of === o) : [null]; let k = 0; for (let i = 0; i < 40; i++) { const g = c.near(taken(S, had[name], 9000 + i, at[i % at.length]))[0][0]; n[g] = (n[g] ?? 0) + 1; if (g === S.kind) k++; } return String(Math.round(100 * k / 40)).padStart(5); }).join('')}    ${most(n, 40 * 6)}`); }
}
/**
 * How loud is each beside the others? A fit hears only what a thing is like. But one microphone went over all of them: so, from its recordings, how loud a blow on each ground is, and a stick drawn along it, over the quiet of the same take; and ours the same way.
 * Told by each half of the days by itself too: where those are far apart it was the place or the hand, not the ground. Kept in told/levels.json: what to make each louder by, all of them about the same as before.
 */
function levels() {
    const EACH = [...WHERE, 'wood'], dB = (e) => 10 * Math.log10(e + 1e-14), mid = (l) => [...l].sort((a, b) => a - b)[l.length >> 1], long = 0.4, takes = new Map(), out = {}, had = found();
    for (const [act, set] of [['it', 'hits'], ['drag', 'scratches']]) for (const r of rowsOf(set)) if (EACH.includes(r.of)) { if (!takes.has(r.from)) takes.set(r.from, []); takes.get(r.from).push({ ...r, d: null, act }); }
    const real = {}; for (const [id, rows] of takes) { const { x, rate } = wav(`${ROOT}/greatest-hits/${id}_mic.wav`), h = Math.round(0.05 * rate), q = []; for (let i = 0; i + h < x.length; i += h) q.push(energy(x, i, i + h)); const still = q.sort((a, b) => a - b)[Math.floor(q.length / 10)]; for (const r of rows) { const a = Math.round(r.t * rate), e = energy(x, a, Math.min(x.length, a + Math.round(long * rate))) - still; if (e > 0) ((real[`${r.of} ${r.act}`] ??= [[], []])[r.half]).push(dB(e)); } }
    for (const of of EACH) for (const act of ['it', 'drag']) {
        const name = act === 'it' ? of : `${of} drag`, S = SUBJECTS[name], G = { ...merged(S.needs ? had[S.needs] : {}, had[name]), heard: { ...had[name].heard, about: 0.01 } }, E = []; for (let k = 0; k < 60; k++) { const x = S.make(G, 7000 + k); let at = 0, best = 0; const h = Math.round(0.004 * SR); for (let i = 0; i + h < x.length; i += h) { const e = energy(x, i, i + h); if (e > best) { best = e; at = i; } } if (act === 'drag') at = Math.round(0.05 * SR); E.push(dB(energy(x, at, Math.min(x.length, at + Math.round(long * SR))))); }
        const [p, q] = real[`${of} ${act}`]; out[of] = { ...out[of], [act]: { real: mid([...p, ...q]), halves: [mid(p), mid(q)], ours: mid(E), of: p.length + q.length } };
    }
    const all = WHERE.map((of) => out[of].it.real - out[of].it.ours), mean = all.reduce((s, v) => s + v, 0) / all.length; for (const of of EACH) for (const act of ['it', 'drag']) { const o = out[of][act]; o.by = +(10 ** ((o.real - o.ours - mean) / 20)).toFixed(3); say(`${of.padEnd(7)} ${act.padEnd(5)} real ${o.real.toFixed(1)} dB (by halves ${o.halves.map((v) => v.toFixed(1)).join(', ')}; ${o.of} of them)   ours ${o.ours.toFixed(1)}   made ${(20 * Math.log10(o.by)).toFixed(1)} dB louder`); }
    fs.writeFileSync(`${ROOT}/told/levels.json`, JSON.stringify(out, null, 1));
}
/** What has been found, as the library has it: a thing's scrape goes with its hit, and how well each is known beside the real one with both. */
function keep() {
    const out = {}; for (const [k, { heard, ours, real, each, ...v }] of Object.entries(found())) { if (!SUBJECTS[k]) continue; if (each) { out[k] = { ...v, known: each }; continue; } if (k.endsWith(' trod')) { const of = k.slice(0, -5); out[of] = { ...out[of], under: v, known: { ...out[of]?.known, under: [ours, real] } }; continue; } const [of, drag] = k.split(' drag'); if (drag === undefined) out[of] = { ...out[of], ...v, known: { ...out[of]?.known, it: [ours, real] } }; else out[of] = { ...out[of], drag: v.drag, known: { ...out[of]?.known, drag: [ours, real] } }; }
    const loud = fs.existsSync(`${ROOT}/told/levels.json`) ? JSON.parse(fs.readFileSync(`${ROOT}/told/levels.json`, 'utf8')) : {}; for (const [k, v] of Object.entries(loud)) if (out[k]) out[k].loud = [v.it.by, v.drag.by];
    fs.writeFileSync(fileURLToPath(new URL('../lib/sound/found.js', import.meta.url)), `// Written by judge/fit.js keep: what each thing sounds of, found from recordings of the real one, never by hand and never for a scene (lib/sound/struck.js says what the numbers of a ground are).\n// known: how many in a hundred of ours, and of real ones, are named right by a judge that has heard neither. loud: what a blow on it, and a scrape along it, are to be made louder by to be as loud beside the others as they really are (judge/fit.js levels; one that has none was never struck beside them).\nexport const FOUND = {\n${Object.entries(out).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}\n};\n`); say(Object.entries(out).map(([k, v]) => `${k} ${JSON.stringify(v.known)}`).join('\n'));
}
if (!isMainThread) { if (workerData?.crowds) parentPort.postMessage(work(workerData)); }
else if (process.argv[1] && here.toLowerCase() === fs.realpathSync(process.argv[1]).toLowerCase()) { const [what, which, long] = process.argv.slice(2), names = which?.split(',') ?? []; for (const n of names) if (!SUBJECTS[n]) throw new Error(`no such subject: ${n} (${Object.keys(SUBJECTS).join(', ')})`); if (what === 'quiet') quiet(); else if (what === 'fit') await fit(names, +(long ?? 50)); else if (what === 'better') await better(names, long); else if (what === 'cross') cross(names); else if (what === 'levels') levels(); else if (what === 'keep') keep(); else say('quiet, fit, cross, levels or keep'); }
