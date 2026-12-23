// Can judge/texture.js tell real things apart by their sound? If it cannot, nothing it says of ours is worth anything.
//   node judge/telltexture.js learn [hits|clips|steps]   (steps: the clips of walks, each footfall by itself)   describes every recording that tools/refs.js fetched, into $SOUND_REFS/told (run it again when there are more)
//   node judge/telltexture.js test  [hits|clips] [one|many]   (one: each hit by itself, 50 s; many: all those of one take together, 5 s)   names each from the others: never from its own take, nor from any other of the same day (hits) or by the same hand (clips), or it would know the
//                                                  microphone and the room rather than the thing. By all that is told, by the spectrum alone, and by each part alone.
//   node judge/telltexture.js ours                 our own sounds beside the real ones: what each is taken for, and where it is unlike them
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { described, fullest, crowd, PARTS } from './texture.js';
const ROOT = process.env.SOUND_REFS ?? 'D:/datasets/sound-refs', LONG = PARTS.dies[1], HIT = 0.5, GOES = 2, MANY = 12, say = (s) => console.log(s);

/** A wav's samples, its first two channels as one. */
export function wav(file) {
    const b = fs.readFileSync(file); let o = 12, f = null; while (o + 8 <= b.length) { const id = b.toString('latin1', o, o + 4), n = b.readUInt32LE(o + 4), p = o + 8; if (id === 'fmt ') f = { kind: b.readUInt16LE(p), ch: b.readUInt16LE(p + 2), rate: b.readUInt32LE(p + 4), bits: b.readUInt16LE(p + 14) }; else if (id === 'data') {
        const w = f.bits / 8, all = Math.floor(Math.min(n, b.length - p) / w / f.ch), c = Math.min(2, f.ch), float = f.kind === 3 || (f.kind === 0xfffe && w === 4 && false), read = float ? (q) => b.readFloatLE(q) : w === 2 ? (q) => b.readInt16LE(q) / 32768 : w === 3 ? (q) => b.readIntLE(q, 3) / 8388608 : (q) => b.readInt32LE(q) / 2147483648, x = new Float64Array(all);
        for (let i = 0; i < all; i++) { let s = 0; for (let k = 0; k < c; k++) s += read(p + (i * f.ch + k) * w); x[i] = s / c; } return { x, rate: f.rate };
    } o = p + n + (n & 1); } throw new Error(`${file}: no sound in it`);
}
/** Where it is loudest (4 ms of it) within 80 ms of `t`: a sample. */
export function loudest(x, rate, t) { const h = Math.round(rate * 0.004); let best = 0, at = 0; for (let k = Math.max(h, Math.round((t - 0.08) * rate)); k < (t + 0.08) * rate && k + h < x.length; k += h) { let s = 0; for (let j = 0; j < h; j++) s += x[k + j] ** 2; if (s > best) { best = s; at = k; } } return at; }
/** The hits of one take: each from just before it is loudest near where it was marked, if nothing else comes too soon after. */
function ofTake(id) {
    const { x, rate } = wav(`${ROOT}/greatest-hits/${id}_mic.wav`), marks = fs.readFileSync(`${ROOT}/greatest-hits/${id}_times.txt`, 'utf8').trim().split('\n').map((l) => l.trim().split(/\s+/)).map(([t, of, act]) => ({ t: +t, of, act })), out = [];
    marks.forEach((m, i) => {
        if (m.of === 'None' || !['hit', 'scratch'].includes(m.act) || (marks[i + 1]?.t ?? 1e9) - m.t < HIT * 0.8) return; const at = loudest(x, rate, m.t);
        const a = Math.max(0, at - Math.round(0.006 * rate)), z = a + Math.round(HIT * rate); if (z > x.length || !at) return; const d = described(x.subarray(a, z), rate, { event: true }); if (d.every(Number.isFinite)) out.push([{ of: m.of, act: m.act, from: id, apart: id.slice(0, 10), t: +(a / rate).toFixed(3) }, Array.from(d)]);
    }); return out;
}
function ofClip(c) { const { x, rate } = wav(`${ROOT}/fsd50k/clips/${c.id}.wav`); if (x.length < GOES * rate) return []; const [a, z] = fullest(x, rate, GOES), n = z - a, loud = (p) => { let s = 0; for (let i = p; i < p + n; i++) s += x[i] * x[i]; return s; }, least = loud(a) / 10, at = [a];
    // (Its fullest stretch; and of a long one some more, wherever it goes on nearly as loud.)
    for (let p = a % n; p + n <= x.length; p += n) if (p !== a && loud(p) > least) at.push(p); const some = at.length <= 5 ? at : [a, ...[1, 2, 3, 4].map((k) => at[Math.round(k * (at.length - 1) / 4)])];
    return some.map((p) => [p, described(x.subarray(p, p + n), rate)]).filter(([, d]) => d.every(Number.isFinite)).map(([p, d]) => [{ of: c.kinds.join(','), from: c.id, apart: c.by, t: +(p / rate).toFixed(3) }, Array.from(d)]);
}

/** Single footfalls: [from, to] in samples, each half a second from just before it is loudest, where one stands clear of what is about it. */
export const LEAD = 0.02;
export function footfalls(x, rate) {
    const h = Math.round(0.01 * rate), E = []; for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let k = i; k < i + h; k++) s += x[k] * x[k]; E.push(s); } const mid = [...E].sort((a, b) => a - b)[E.length >> 1], out = [], top = Math.max(...E); let last = -99;
    for (let i = 3; i < E.length - 3; i++) if (E[i] > 6 * mid && E[i] > top / 60 && i - last > 27) { let best = i; for (let k = Math.max(0, i - 14); k <= Math.min(E.length - 1, i + 14); k++) if (E[k] > E[best]) best = k; if (best !== i) continue; const at = loudest(x, rate, i * 0.01 + 0.005), a = at - Math.round(LEAD * rate), z = a + Math.round(HIT * rate); if (a >= 0 && z <= x.length) { out.push([a, z]); last = i; } }
    return out;
}
function ofSteps(c) { const { x, rate } = wav(`${ROOT}/fsd50k/clips/${c.id}.wav`), of = c.kinds.filter((k) => k.startsWith('steps ')); if (of.length !== 1) return []; return footfalls(x, rate).slice(0, 40).map(([a, z]) => [{ of: of[0], act: 'step', from: c.id, apart: c.by, t: +(a / rate).toFixed(3) }, Array.from(described(x.subarray(a, z), rate, { event: true }))]).filter(([, d]) => d.every(Number.isFinite)); }

async function learn(set) {
    const jobs = set === 'hits' ? fs.readdirSync(`${ROOT}/greatest-hits`).filter((f) => f.endsWith('_times.txt')).map((f) => f.slice(0, -10)).filter((id) => fs.existsSync(`${ROOT}/greatest-hits/${id}_mic.wav`)) : JSON.parse(fs.readFileSync(`${ROOT}/fsd50k/index.json`, 'utf8')).filter((c) => (set !== 'steps' || c.kinds.some((k) => k.startsWith('steps '))) && fs.existsSync(`${ROOT}/fsd50k/clips/${c.id}.wav`)).map(({ id, kinds, by }) => ({ id, kinds, by }));
    const rows = [], t0 = Date.now(); let next = 0, bad = 0; await Promise.all(Array.from({ length: MANY }, () => new Promise((done) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { set } }), give = () => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.terminate(); done(); } }; w.on('message', (r) => { if (r.bad) { bad++; if (bad < 6) say(`   ${r.bad}`); } else rows.push(...r); give(); }); w.on('error', (e) => { say(`FAIL ${e.message}`); done(); }); give(); })));
    rows.sort((a, b) => (a[0].from + a[0].t < b[0].from + b[0].t ? -1 : 1)); fs.mkdirSync(`${ROOT}/told`, { recursive: true }); fs.writeFileSync(`${ROOT}/told/${set}.json`, JSON.stringify(rows.map((r) => r[0]))); fs.writeFileSync(`${ROOT}/told/${set}.bin`, Buffer.from(Float32Array.from(rows.flatMap((r) => r[1])).buffer)); say(`${set}: ${rows.length} described, of ${jobs.length} recordings (${bad} unreadable), ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
/** What was learnt: [{ ...what it is, d }]. */
export function told(set) { const b = fs.readFileSync(`${ROOT}/told/${set}.bin`), all = new Float32Array(b.buffer, b.byteOffset, b.length / 4); return JSON.parse(fs.readFileSync(`${ROOT}/told/${set}.json`, 'utf8')).map((r, i) => ({ ...r, d: all.subarray(i * LONG, (i + 1) * LONG) })); }

/** Kinds of clips that are not also of another of these, so that right and wrong mean something. */
const GOING = ['wind', 'fire', 'rain', 'waves', 'stream', 'splash'];
function test(set, many = false, ease) {
    let all = told(set); if (set === 'clips') all = all.map((r) => { const k = r.of.split(',').filter((n) => GOING.includes(n)); return { ...r, of: k.length === 1 ? k[0] : null }; }).filter((r) => r.of); else all = all.filter((r) => r.act !== 'scratch');
    // No kind with too few recordings to learn from; no take with more than its share.
    const seen = {}; all = all.filter((r) => (seen[r.from + r.of] = (seen[r.from + r.of] ?? 0) + 1) <= 12); const days = {}; for (const r of all) (days[r.of] ??= new Set()).add(r.apart); all = all.filter((r) => days[r.of].size >= 5);
    // (many: all the hits of one take on one thing are heard before it is named, as ours will be: one alone may be anything.)
    if (many) { const T = new Map(); for (const r of all) { const k = `${r.from} ${r.of}`; if (!T.has(k)) T.set(k, { ...r, d: Float64Array.from(r.d), n: 1 }); else { const t = T.get(k); t.n++; r.d.forEach((v, i) => { t.d[i] += v; }); } } all = [...T.values()].filter((t) => t.n >= 3); for (const t of all) t.d = t.d.map((v) => v / t.n); const left = {}; for (const r of all) (left[r.of] ??= new Set()).add(r.apart); all = all.filter((r) => left[r.of].size >= 5); }
    const kinds = [...new Set(all.map((r) => r.of))].sort(), groups = [...new Set(all.map((r) => r.apart))].sort(), fold = new Map(groups.map((g, i) => [g, i % 5])); say(`${set}: ${all.length} of ${kinds.length} kinds, from ${groups.length} ${set === 'hits' ? 'days' : 'hands'}; by chance ${(100 / kinds.length).toFixed(0)}% are named right`);
    const run = (use) => { const got = all.map(() => null); for (let f = 0; f < 5; f++) { const known = all.filter((r) => fold.get(r.apart) !== f), c = crowd(known.map((r) => r.d), known.map((r) => r.of), { use, ease }); all.forEach((r, i) => { if (fold.get(r.apart) === f) got[i] = c.near(r.d); }); } const right = kinds.map((k) => { const own = all.flatMap((r, i) => (r.of === k ? [i] : [])); return [own.filter((i) => got[i][0][0] === k).length / own.length, own.filter((i) => got[i].slice(0, 3).some((g) => g[0] === k)).length / own.length]; }); return { got, right, mean: right.reduce((s, r) => s + r[0], 0) / kinds.length, three: right.reduce((s, r) => s + r[1], 0) / kinds.length }; };
    const parts = Object.keys(PARTS).filter((p) => p !== 'dies' || set !== 'clips'), whole = run(parts); for (const [name, r] of [['all of it', whole], ...parts.map((p) => [`${p} alone`, run([p])]), ['all but spectrum', run(parts.filter((p) => p !== 'spectrum'))]]) say(`   ${name.padEnd(18)} ${(100 * r.mean).toFixed(0)}% right, ${(100 * r.three).toFixed(0)}% in its first three`);
    say('by all of it, each kind and what it is most taken for:'); kinds.forEach((k, j) => { const took = {}; let n = 0; all.forEach((r, i) => { if (r.of === k) { n++; const g = whole.got[i][0][0]; took[g] = (took[g] ?? 0) + 1; } }); say(`   ${k.padEnd(12)} ${String(n).padStart(5)}  ${String(Math.round(100 * whole.right[j][0])).padStart(3)}%   ${Object.entries(took).filter(([g]) => g !== k).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g, c]) => `${g} ${Math.round(100 * c / n)}%`).join(', ')}`); });
}

/** Ours, each beside recordings of what it is meant to be: what it is named, and how many in a hundred of the real ones are at least as odd among their own kind (50: as usual as they come; 0: none is as odd as it).
 *  Each part by itself says where it is not like them. A walk is told from recorded walks. */
async function ours() {
    const { MATTER } = await import('../lib/sound/matter.js'), V = await import('../sound/voices.js'), SR = 48000, STEPS = ['snow', 'leaves', 'gravel', 'grass', 'stone'].map((g) => `steps ${g}`), all = told('clips').map((r) => { const own = r.of.split(','), k = own.includes('wind in trees') ? ['wind in trees'] : own.filter((n) => GOING.includes(n) || STEPS.includes(n)); return { ...r, of: k.length === 1 ? k[0] : null }; }).filter((r) => r.of);
    const walk = (ground, seed) => { const x = new Float32Array(3 * SR); for (let k = 0; k < 5; k++) { const f = MATTER.footfall(SR, { weight: 0.45, ground, hard: 0.9 + 0.1 * Math.sin(3 * k + seed), foot: 'hoof', long: 0.35 }, 10 * seed + k), at = Math.round((0.1 + 0.55 * k + 0.02 * Math.sin(5 * k + seed)) * SR); for (let i = 0; i < f.length && at + i < x.length; i++) x[at + i] += f[i]; } return x; };
    const made = [['steps snow', 'our snow', (s) => walk('snow', s)], ['steps leaves', 'our litter', (s) => walk('litter', s)], ['steps grass', 'our grass', (s) => walk('grass', s)], ['steps stone', 'our stone', (s) => walk('stone', s)], ['wind', 'air (plain)', (s) => V.air(SR, s, { seconds: 6, low: 220, high: 1300 })], ['wind', 'air (high)', (s) => V.air(SR, s, { seconds: 6, low: 1400, high: 4800 })], ['wind in trees', 'leafage', (s) => V.leafage(SR, s, { seconds: 8 })],
        ['fire', 'blaze', (s) => V.blaze(SR, s, { seconds: 8 })], ['rain', 'patter', (s) => V.patter(SR, s, { seconds: 6 })], ['stream', 'flow', (s) => V.flow(SR, s, { seconds: 6 })], ['stream', 'glen', (s) => V.glen(SR, s)], ['waves', 'surf', (s) => V.surf(SR, s, { seconds: 6 })]].map(([of, name, f]) => ({ of, name, D: [1, 2, 3, 4].map((s) => { let x = f(s); if (!x.BYTES_PER_ELEMENT) x = x[0]; const [a, z] = fullest(x, SR, GOES); return described(x.subarray(a, z), SR); }) }));
    const groups = [...new Set(all.map((r) => r.apart))].sort(), fold = new Map(groups.map((g, i) => [g, i % 5])), parts = Object.keys(PARTS).filter((p) => p !== 'dies'), uses = [parts, ...parts.map((p) => [p])], real = uses.map(() => ({})), said = made.map(() => ({ odd: uses.map(() => 0), named: {} })), right = {};
    uses.forEach((use, u) => { for (let f = 0; f < 5; f++) { const known = all.filter((r) => fold.get(r.apart) !== f), c = crowd(known.map((r) => r.d), known.map((r) => r.of), { use }); for (const r of all) if (fold.get(r.apart) === f) { (real[u][r.of] ??= []).push(c.odd(r.d, r.of)); if (!u) (right[r.of] ??= []).push(c.near(r.d)[0][0] === r.of); }
        made.forEach((m, i) => { for (const d of m.D) { said[i].odd[u] += c.odd(d, m.of) / 5 / m.D.length; if (!u) { const n = c.near(d)[0][0]; said[i].named[n] = (said[i].named[n] ?? 0) + 1; } } }); } });
    say('real ones, how many, and how many in a hundred are named right among these:'); for (const [k, v] of Object.entries(right)) say(`   ${k.padEnd(15)} ${String(v.length).padStart(4)}  ${Math.round(100 * v.filter(Boolean).length / v.length)}`);
    say(`${'ours'.padEnd(14)}${'meant'.padEnd(15)}  ${['all', ...parts].map((p) => p.padStart(9)).join('')}   named`); made.forEach((m, i) => { const all4 = 5 * m.D.length; say(`${m.name.padEnd(14)}${m.of.padEnd(15)}  ${uses.map((_, u) => { const R = real[u][m.of]; return String(Math.round(100 * R.filter((v) => v >= said[i].odd[u]).length / R.length)).padStart(9); }).join('')}   ${Object.entries(said[i].named).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${Math.round(100 * c / all4)}%`).slice(0, 3).join(', ')}`); });
}

if (!isMainThread) { if (workerData?.set) parentPort.on('message', (j) => { try { parentPort.postMessage({ hits: ofTake, clips: ofClip, steps: ofSteps }[workerData.set](j)); } catch (e) { parentPort.postMessage({ bad: e.message }); } }); }
else if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === fs.realpathSync(process.argv[1]).toLowerCase()) { const [what, set] = process.argv.slice(2), sets = set ? [set] : ['hits', 'clips', 'steps']; if (what === 'learn') for (const s of sets) await learn(s); else if (what === 'test') for (const s of sets) for (const many of s !== 'clips' ? { one: [false], many: [true] }[process.argv[4]] ?? [false, true] : [false]) test(s, many); else if (what === 'ours') await ours(); else say('learn, test or ours'); }
