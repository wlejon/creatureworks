// How a creature carries itself, where jolts say nothing: how far each joint of a leg is bent while its foot bears it, and how its trunk goes through a leap; set against what the others do.
//   . tools/env.sh; cpu 200 judge/poses.js $H <acts and gaits with commas, or a creature: all of its | -: only what is usual>        (tools/poses.sh)
// A step is told at four moments: as its foot is put down, as its hip goes over it, as it pushes off, and where in between its leg is bent most. A leg that bears weight is a strut: it gives a little after it lands, and opens as it pushes. Only steps
// that carry the body on are looked at (not one that sits, lies or shifts its feet), and those of a walk apart from those of a run (its speed for its height: v2 / g h over 0.5).
// A leap is told by its trunk's pitch (up + , down -, against how it stands) as it leaves, at the top and as it lands, how far its hind legs are drawn out as they leave and stay so, and how its fore legs give as they take it.
// Against what is usual: of each other creature the middle one of its steps, so that one with many acts does not count for more. ODD: past all but a tenth of them, and by more than 8 degrees. It is a question and not a fault: a mouse is folded, an elephant is a table.
import { read } from "./strange.js";
const fs = require('fs'), HZ = 60, DEG = 57.2958, [home, asked = '-'] = bro.app.argv, say = (s) => console.log(`POSES ${s}`);
const sorted = (a) => [...a].sort((p, q) => p - q), q = (a, u) => { const s = sorted(a), k = u * (s.length - 1), i = Math.floor(k); return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (k - i); }, mid = (a) => q(a, 0.5), r = (v) => Math.round(v);
const angle = (a, b, c) => { const u = a.map((v, e) => b[e] - v), w = c.map((v, e) => v - b[e]), l = Math.hypot(...u) * Math.hypot(...w); return l < 1e-9 ? 0 : DEG * Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / l))); };
const JOINT = { hind: ['knee', 'hock'], fore: ['elbow', 'wrist'] };

/** Its legs (of four joints; no more than four of them: an ant is nobody's measure) with their bends at each moment and when each foot is down; null, if it is not made so. */
function legged(M) {
    const legs = (M.body.legs ?? []).map((l, i) => ({ ...l, i })).filter((l) => (l.joints ?? 4) >= 4); if (!legs.length || legs.length > 4) return null;
    const X = (s, b) => { const k = 3 * (s * M.nb + b); return [M.X[k], M.X[k + 1], M.X[k + 2]]; }, T = (s, i) => { const t = M.feet[i].T; return [t[3 * s], t[3 * s + 1], t[3 * s + 2]]; }, at = (b) => M.body.bones[b].at;
    return { X, T, legs: legs.map((l) => {
        const b = l.bone, kind = l.fore ? 'fore' : 'hind', down = new Uint8Array(M.n), slow = 0.6 * M.tall / HZ, f = M.feet[l.i];
        for (let s = 0; s < M.n; s++) { const a = T(Math.max(0, s - 1), l.i), c = T(Math.min(M.n - 1, s + 1), l.i); down[s] = T(s, l.i)[1] < f.floor + 0.035 * M.tall && Math.hypot(c[0] - a[0], c[2] - a[2]) < 2 * slow ? 1 : 0; }
        const spells = []; for (let s = 0; s < M.n; s++) if (down[s] && !(s && down[s - 1])) { let e = s; while (e + 1 < M.n && down[e + 1]) e++; spells.push([s, e]); s = e; }
        return { ...l, kind, name: f.name, down, spells, bend: (s) => [angle(X(s, b), X(s, b + 1), X(s, b + 2)), angle(X(s, b + 1), X(s, b + 2), X(s, b + 3))], built: [angle(at(b), at(b + 1), at(b + 2)), angle(at(b + 1), at(b + 2), at(b + 3))] };
    }) };
}
/** Every step that carries it on: { leg, kind, pace, t: [down, over, push], land, over, push, most (each [2nd joint, 3rd]) }. */
function steps(M, L) {
    const out = [];
    for (const l of L.legs) for (const [a, b] of l.spells) {
        if (a === 0 || b === M.n - 1 || b - a < 4) continue; const h0 = L.X(a, l.bone), h1 = L.X(b, l.bone), go = [h1[0] - h0[0], h1[2] - h0[2]], far = Math.hypot(...go), v = far / ((b - a) / HZ); if (far < 0.25 * M.tall || v < 0.3 * M.tall) continue;
        const ahead = (s) => { const h = L.X(s, l.bone), t = L.T(s, l.i); return ((h[0] - t[0]) * go[0] + (h[2] - t[2]) * go[1]) / far; }; let over = a; while (over < b && ahead(over) < 0) over++;
        const push = Math.max(a, b - Math.max(1, Math.round(0.06 * (b - a)))), most = [0, 0]; for (let s = a; s <= b; s++) l.bend(s).forEach((v, k) => { most[k] = Math.max(most[k], v); });
        out.push({ leg: l.name, kind: l.kind, pace: v * v / (M.gravity * M.tall) > 0.5 ? 'run' : 'walk', t: [a, over, push].map((s) => s / HZ), land: l.bend(a), over: l.bend(over), push: l.bend(push), most });
    }
    return out;
}
/** Every time it is off the ground with all its feet for a fifth of a second and goes up and down as a thing thrown. */
function leaps(M, L) {
    const chest = M.names.indexOf('chest'), neck = M.names.indexOf('neck0'), hip = 0, fore = L.legs.filter((l) => l.kind === 'fore'), hind = L.legs.filter((l) => l.kind === 'hind'), to = neck >= 0 ? neck : chest; if (chest < 0 || !fore.length || !hind.length || M.loops) return [];
    const slope = (a, b) => DEG * Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])), rest = slope(M.body.bones[hip].at, M.body.bones[to].at), pitch = (s) => slope(L.X(s, hip), L.X(s, to)) - rest, out = [], up = (s) => L.legs.every((l) => L.T(s, l.i)[1] > M.feet[l.i].floor + 0.05 * M.tall);
    for (let a = 1; a < M.n; a++) if (up(a) && !up(a - 1)) {
        let b = a; while (b + 1 < M.n && up(b + 1)) b++; if (b === M.n - 1 || b - a < HZ / 5 || b - a > 1.6 * HZ) { a = b; continue; }
        const y = (s) => (L.X(s, hip)[1] + L.X(s, chest)[1]) / 2; let top = a; for (let s = a; s <= b; s++) if (y(s) > y(top)) top = s; if (y(top) - Math.max(y(a), y(b)) < 0.04 * M.tall) { a = b; continue; }
        const open = (s) => Math.min(...hind.map((l) => l.bend(s)[0])), after = Math.min(M.n - 1, b + Math.round(0.35 * HZ)); let give = [0, b, ''], out0 = 999, trail = 0; for (let s = Math.max(0, a - 6); s <= Math.min(b, a + 6); s++) out0 = Math.min(out0, open(s)); for (let s = a; s <= b && open(s) < 80; s++) trail++;
        for (let s = b; s <= after; s++) for (const l of fore) { const v = l.bend(s)[0]; if (v > give[0]) give = [v, s, l.name]; }
        out.push({ t: [a / HZ, top / HZ, b / HZ], leaves: pitch(a), top: pitch(top), lands: pitch(b), turns: pitch(a) - pitch(b), hind: out0, trails: trail / (b - a + 1), gives: give[0], at: give[1] / HZ, leg: give[2], up: (y(top) - y(a)) / M.tall }); a = b;
    }
    return out;
}
function look(act) { const M = read(home, act), L = legged(M); if (!L) return null; return { act, animal: M.animal, built: Object.fromEntries(['hind', 'fore'].map((k) => [k, L.legs.find((l) => l.kind === k)?.built])), steps: steps(M, L), leaps: leaps(M, L) }; }

// --- what every creature does (film/poses_usual.json would be stale as soon as one is changed: it takes some seconds, and is worked out each time) ---
const list = (d) => fs.readdirSync(`${home}/${d}`).filter((f) => f.endsWith('.json') && !/\.(said|worm)\.json$/.test(f) && !/^(fit|stride)/.test(f)).map((f) => f.slice(0, -5)), acts = [...new Set([...list('viewer/gone'), ...list('maps/gait')])], all = [], left = [];
for (const act of acts) { try { const o = look(act); if (o && (o.steps.length || o.leaps.length)) all.push(o); } catch (e) { left.push(act); } }
const MARKS = [['land', 'as it lands'], ['over', 'as its hip goes over it'], ['push', 'as it pushes off'], ['most', 'at its most']], LEAP = [['leaves', 'pitch as it leaves'], ['top', 'pitch at the top'], ['lands', 'pitch as it lands'], ['turns', 'it turns nose down by'], ['hind', 'its hind knees, drawn out'], ['gives', 'its elbows, as they give']];
const animals = [...new Set(all.map((o) => o.animal))];
/** Of each creature but `but` the middle one of what f picks out of what it does. */
const others = (but, f) => animals.filter((a) => a !== but).map((a) => [a, all.filter((o) => o.animal === a).flatMap(f)]).filter(([, v]) => v.length).map(([a, v]) => [a, mid(v)]);
const against = (v, U) => { const n = U.map(([, x]) => x); if (n.length < 4) return `(${n.length} others: ${U.map(([a, x]) => `${a} ${r(x)}`).join(', ') || 'none'})`; const lo = q(n, 0.1), hi = q(n, 0.9); return `(${n.length} others ${r(q(n, 0.25))} to ${r(q(n, 0.75))})${v > hi + 8 || v < lo - 8 ? ` ODD, ${v > hi ? 'more' : 'less'} than nearly all` : ''}`; };
const picks = asked === '-' ? [] : asked.split(',').flatMap((a) => (animals.includes(a) ? all.filter((o) => o.animal === a) : all.filter((o) => o.act === a).length ? all.filter((o) => o.act === a) : (say(`${a}: not judged: ${acts.some((k) => k === a || k.split('_')[0] === a) ? 'no steps and no leaps in it that could be told' : fs.existsSync(`${home}/creatures/${a.split('_')[0]}/show.js`) ? 'it stages itself (show.js), and its acts are not kept in viewer/gone, which is what is read here; tools/staged.sh <name> judge says whether it is borne' : 'nothing of that name is kept in viewer/gone or maps/gait'}`), [])));
let shown = '';
for (const o of picks) {
    if (shown !== o.animal) { shown = o.animal; for (const kind of ['hind', 'fore']) if (o.built[kind]) { const U = animals.filter((a) => a !== o.animal).map((a) => [a, all.find((p) => p.animal === a).built[kind]?.[0]]).filter(([, v]) => v !== undefined); say(`${o.animal} is built with its ${JOINT[kind][0]} bent ${r(o.built[kind][0])} and its ${JOINT[kind][1]} ${r(o.built[kind][1])}: the ${JOINT[kind][0]} ${against(o.built[kind][0], U)}`); } }
    for (const pace of ['walk', 'run']) for (const kind of ['hind', 'fore']) {
        const S = o.steps.filter((s) => s.kind === kind && s.pace === pace); if (!S.length) continue;
        say(`${o.act}, ${kind} feet, ${pace === 'run' ? 'running' : 'walking'}, ${S.length} steps:`);
        for (const k of [0, 1]) say(`    ${JOINT[kind][k].padEnd(6)}${MARKS.map(([m, what]) => { const v = mid(S.map((s) => s[m][k])); return `${what} ${r(v)} ${against(v, others(o.animal, (p) => p.steps.filter((s) => s.kind === kind && s.pace === pace).map((s) => s[m][k])))}`; }).join('; ')}`);
        const opens = mid(S.map((s) => s.most[0] - s.push[0])), worst = S.reduce((a, b) => (b.push[0] > a.push[0] ? b : a)); say(`    it opens by ${r(opens)} from its most to its push ${against(opens, others(o.animal, (p) => p.steps.filter((s) => s.kind === kind && s.pace === pace).map((s) => s.most[0] - s.push[0])))}; most folded as it pushes: ${worst.leg} at ${worst.t[2].toFixed(2)}, ${r(worst.push[0])}`);
    }
    for (const l of o.leaps) { say(`${o.act}, leaps from ${l.t[0].toFixed(2)} to ${l.t[2].toFixed(2)} s, at the top at ${l.t[1].toFixed(2)}, ${l.up.toFixed(2)} of its height up:`); for (const [k, what] of LEAP) say(`    ${what} ${r(l[k])}${k === 'gives' ? ` (${l.leg}, ${l.at.toFixed(2)} s)` : ''} ${against(l[k], others(o.animal, (p) => p.leaps.map((x) => x[k])))}`); say(`    its hind legs stay out for ${r(100 * l.trails)}% of the way ${against(100 * l.trails, others(o.animal, (p) => p.leaps.map((x) => 100 * x.trails)))}`); }
}
if (asked === '-') say('each creature, the middle of its steps: hind knee as its hip goes over it / as it pushes, walking, then running; elbow over, walking; its leaps: pitch leaving / landing, elbows give');
if (asked === '-') for (const a of animals) { const A = all.filter((o) => o.animal === a), m = (kind, pace, k) => { const v = A.flatMap((o) => o.steps.filter((s) => s.kind === kind && s.pace === pace).map((s) => s[k][0])); return v.length ? String(r(mid(v))) : '-'; }, J = A.flatMap((o) => o.leaps), j = (k) => (J.length ? r(mid(J.map((l) => l[k]))) : '-'); say(`  ${a.padEnd(10)} built ${String(r(A[0].built.hind?.[0] ?? 0)).padStart(3)}   walk ${m('hind', 'walk', 'over')}/${m('hind', 'walk', 'push')}   run ${m('hind', 'run', 'over')}/${m('hind', 'run', 'push')}   elbow ${m('fore', 'walk', 'over')}   ${J.length} leaps ${j('leaves')}/${j('lands')} ${j('gives')}`); }
if (asked === '-' && left.length) say(`left out: ${left.length} acts that are not kept as bones (${left.slice(0, 6).join(', ')}...)`);
