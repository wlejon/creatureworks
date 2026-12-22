// What some bones of a creature that stages itself do over a stretch of its act, moment by moment, in numbers: to be read before a cause is guessed at, once a judge has said when and which.
//   . tools/env.sh; cpu 110 judge/limb.js <creature or <creature>_<act>> <a pattern of its bones' names: ^FL> <from s> <to s> [rows: 12]
// For each bone: where it is (x y z, cm from where the first of them is at first); up, how high over its ground (cm); goes, how fast (cm/s); bent, the angle at it between the bone before and the bone after it (deg, 180: straight);
//   long, how long it is from the bone that carries it, against how it was made (1.00); turned, how far it has turned about since the row before (deg)
//   < marks where a bone turns or goes much otherwise than in the rows beside it, and one that is drawn out or pressed together.
import { stagedAct } from './stagedact.js';
const [name, which = '.', from = '0', to = '1', rows = '12'] = scriptArgs, A = await stagedAct(name), say = (s) => console.log(`LIMB ${s}`); if (!A) throw new Error(`LIMB FAIL: ${name} has no act of its own (motion.js: bake())`);
const { AT, UP } = A.body, ground = (await import(`../creatures/${A.own}/${'motion'}.js`)).GROUND ?? (() => 0), re = new RegExp(which), bones = A.names.flatMap((n, b) => (re.test(n) ? [b] : [])); if (!bones.length) throw new Error(`LIMB FAIL: no bone of it is called ${which}: ${A.names.join(' ')}`);
const step = (t) => Math.max(0, Math.min(A.count - 1, Math.round(t * A.rate))), at = (s, b, q = AT[b]) => { const M = A.at(s), o = 16 * b, c = A.made ? q : q.map((v, e) => v - AT[b][e]); return [0, 1, 2].map((e) => M[o + e] * c[0] + M[o + 4 + e] * c[1] + M[o + 8 + e] * c[2] + M[o + 12 + e]); };
const less = (a, b) => a.map((v, e) => v - b[e]), len = (a) => Math.hypot(...a), dot = (a, b) => a.reduce((s, v, e) => s + v * b[e], 0), N = Math.max(2, +rows), S = Array.from({ length: N }, (_, k) => step(+from + (to - from) * k / (N - 1))), next = A.names.map((_, b) => UP.findIndex((u, c) => u === b && c > b));
const turn = (s, r, b) => { const M = A.at(s), Q = A.at(r), o = 16 * b; let tr = 0; for (let c = 0; c < 3; c++) for (let e = 0; e < 3; e++) tr += M[o + 4 * c + e] * Q[o + 4 * c + e]; return Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) * 57.2958; };
const home = at(S[0], bones[0]), num = (v, w, d = 1) => v.toFixed(d).padStart(w);
say(`${name}, ${bones.length} bones, ${(+from).toFixed(2)} to ${(+to).toFixed(2)} s, ${N} moments ${((to - from) / (N - 1)).toFixed(3)} s apart; cm from ${home.map((v) => v.toFixed(2)).join(' ')} m`);
for (const b of bones.slice(0, 40)) {
    const rest = UP[b] >= 0 ? len(less(AT[b], AT[UP[b]])) : 0, R = S.map((s, k) => {
        const p = at(s, b), h = Math.max(1, Math.round(A.rate / 60)), v = len(less(at(Math.min(A.count - 1, s + h), b), at(Math.max(0, s - h), b))) / ((Math.min(A.count - 1, s + h) - Math.max(0, s - h)) / A.rate), up = UP[b] >= 0 ? less(at(s, UP[b]), p) : null, on = next[b] >= 0 ? less(at(s, next[b]), p) : null;
        return { t: s / A.rate, p, high: p[1] - ground(p[0], p[2]), v, bent: up && on && len(up) > 1e-6 && len(on) > 1e-6 ? Math.acos(Math.max(-1, Math.min(1, dot(up, on) / len(up) / len(on)))) * 57.2958 : NaN, long: rest > 1e-6 && up ? len(up) / rest : NaN, turned: k ? turn(s, S[k - 1], b) : 0 };
    });
    say(`${A.names[b]}${UP[b] >= 0 ? `, on ${A.names[UP[b]]}, ${num(100 * rest, 0)} cm long` : ''}`); say('      t        x      y      z      up    goes   bent   long  turned');
    R.forEach((r, k) => { const near = [R[k - 1], R[k + 1]].filter(Boolean), odd = (key, least) => near.length === 2 && Number.isFinite(r[key]) && near.every((q) => Math.abs(r[key] - q[key]) > least) && Math.sign(r[key] - near[0][key]) === Math.sign(r[key] - near[1][key]), m = [odd('v', 0.3 * Math.max(0.2, ...near.map((q) => q.v))) && 'speed', k > 1 && odd('turned', 8) && 'turn', odd('bent', 8) && 'bend', Math.abs(r.long - 1) > 0.06 && 'length'].filter(Boolean);
        const q = less(r.p, home).map((v) => 100 * v); say(`  ${num(r.t, 6, 2)}  ${q.map((v) => num(v, 6)).join(' ')}  ${num(100 * r.high, 6)}  ${num(100 * r.v, 6)}  ${Number.isFinite(r.bent) ? num(r.bent, 5, 0) : '    -'}  ${Number.isFinite(r.long) ? num(r.long, 5, 2) : '    -'}  ${num(r.turned, 6)}${m.length ? `   < ${m.join(', ')}` : ''}`); });
}
if (bones.length > 40) say(`(${bones.length - 40} more bones are called so: ask for fewer)`);
