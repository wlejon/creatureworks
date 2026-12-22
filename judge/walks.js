// How level, how even and how well carried a creature goes: stride by stride, wherever it goes on its feet. An eye sees a trunk that rocks, a pace that surges and feet that hang at once; no jolt is in any of them, so judge/strange.js is silent.
//   . tools/env.sh; cpu 200 judge/walks.js $H <creatures or acts, comma between | -: a line for each creature>        (tools/walks.sh)
// A stride is from where a foot comes down to where it comes down next, if it carried the body on in between; what goes steadily up or down, faster or slower through it, is taken off. Told of each, by its height (the chest's over the ground):
//   rises    how far its hips and its chest go up and down (% of its height). Animals that walk keep them within some 5; a big one's less.
//   rocks    how far its trunk tips, nose up and nose down (deg). Some 3 to 6 walking.
//   surges   how much its pace swells and falls, of the pace itself (%). Some 10 to 30 walking.
//   hangs    how much steeper than it stands a foot is carried through the middle of its swing (deg): over 60 it dangles from its ankle, as nobody's does who is awake; a foot folded back under a leg that is lifted high is told as well, and is right.
// STIFF: its hips and chest hardly rise at all (under LEAST), as if it were drawn along over its legs; not told of what has six legs and more.
// A walk and a run are apart (its speed for its height: v2 / g h over 0.5): a run rises and rocks more, and is only set against others' runs. LOOK: past what a walk has (LIMIT), or past nearly all others by a half. A question, not a fault: a lame one limps, a thing on stilts hangs its feet.
import { read, downs } from './strange.js'; import { readStaged } from './stagedmotion.js'; import { whoActs } from '../acts/load.js';
const fs = require('fs'), HZ = 60, DEG = 57.2958, [home, asked = '-'] = scriptArgs, say = (s) => console.log(`WALKS ${s}`), LIMIT = { rises: 9, rocks: 9, surges: 50, hangs: 60 }, UNIT = { rises: '%', rocks: '°', surges: '%', hangs: '°' }, KEYS = Object.keys(LIMIT), LEAST = { walk: 1, run: 2.5 };
const sorted = (a) => [...a].sort((p, q) => p - q), q = (a, u) => { const s = sorted(a), k = u * (s.length - 1), i = Math.floor(k); return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (k - i); }, mid = (a) => q(a, 0.5);
/** How far a row of numbers goes up and down about the straight line from its beginning to its end. */
const swing = (a) => { const n = a.length - 1; let lo = Infinity, hi = -Infinity; a.forEach((v, i) => { const u = v - a[0] - (a[n] - a[0]) * i / n; if (u < lo) lo = u; if (u > hi) hi = u; }); return hi - lo; };

/** Every stride of an act: { t: [from, to], foot, pace, how: walk or run, rises, rocks, surges, hangs }. */
export function strides(M) {
    const hip = Math.max(0, M.names.indexOf('pelvis')), chest = M.names.indexOf('chest'), out = []; if (!M.feet.length || M.feet.length > 6) return out; const D = downs(M), X = (s, b) => { const k = 3 * (s * M.nb + b); return [M.X[k], M.X[k + 1], M.X[k + 2]]; };
    const middle = Array.from({ length: M.n }, (_, s) => { const a = X(s, hip), b = chest < 0 ? a : X(s, chest); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }), W = 3, pace = (s) => { const a = Math.max(0, s - W), b = Math.min(M.n - 1, s + W); return Math.hypot(middle[b][0] - middle[a][0], middle[b][2] - middle[a][2]) * HZ / (b - a); };
    const held = new Uint8Array(M.n); for (const l of D) for (const [a, b] of l ?? []) held.fill(1, a, b + 1);
    M.feet.forEach((f, i) => {
        // (Its foot: from its ankle to where it ends; of one whose toes are not told, from the joint over that.)
        const ends = (s) => [0, 1, 2].map((e) => f.T[3 * s + e]), flat = Math.hypot(...X(0, f.bone).map((c, e) => c - ends(0)[e])) < 0.03 * M.tall, ankle = flat && M.up[f.bone] >= 0 ? M.up[f.bone] : f.bone;
        const l = (D[i] ?? []).filter(([a, b]) => b - a >= 3), slope = (s) => { const a = X(s, ankle), t = ends(s); return DEG * Math.atan2(a[1] - t[1], Math.hypot(a[0] - t[0], a[2] - t[2])); };
        for (let k = 0; k + 1 < l.length; k++) {
            const [a, off] = l[k], b = l[k + 1][0], far = Math.hypot(middle[b][0] - middle[a][0], middle[b][2] - middle[a][2]), v = far * HZ / (b - a); if (b - a < 8 || b - a > 5 * HZ || b - off < 4 || far < 0.35 * M.tall || v < 0.25 * M.tall) continue;
            const S = Array.from({ length: b - a + 1 }, (_, u) => a + u), how = v * v / (M.gravity * M.tall) > 0.5 ? 'run' : 'walk'; if (S.filter((s) => !held[s]).length > (how === 'walk' ? 0.1 : 0.6) * S.length || (how === 'run' && (b - a) / HZ > 2 * Math.PI * Math.sqrt(M.tall / M.gravity))) continue; // (It leapt, or ran and stood: no stride of a run is as slow as a leg swings by itself.)
            const row = (g) => S.map(g), stands = mid(S.filter((s) => s <= off).map(slope)), air = S.filter((s) => s > off + 0.35 * (b - off) && s < off + 0.8 * (b - off)).map(slope), paces = row(pace);
            // (Its foot was down ten times as long as it was in the air: it stood there and fed, or looked, and what its trunk did then is no stride's. The slowest walk has it down some six times as long.)
            if (off - a > 10 * (b - off)) continue;
            // (One that sets off or stops within it is not told of its pace.)
            out.push({ t: [a / HZ, b / HZ], foot: f.name, feet: M.feet.length, pace: v, how, rises: 100 * Math.max(swing(row((s) => X(s, hip)[1])), chest < 0 ? 0 : swing(row((s) => X(s, chest)[1]))) / M.tall, rocks: chest < 0 ? 0 : swing(row((s) => { const p = X(s, hip), c = X(s, chest); return DEG * Math.atan2(c[1] - p[1], Math.hypot(c[0] - p[0], c[2] - p[2])); })), surges: Math.abs(paces.at(-1) - paces[0]) > 0.5 * v ? 0 : 100 * swing(paces) / v, hangs: air.length ? Math.max(0, mid(air) - stands) : 0 });
        }
    });
    return out;
}

const list = (d) => (fs.existsSync(`${home}/${d}`) ? fs.readdirSync(`${home}/${d}`).filter((f) => f.endsWith('.json') && !/\.(said|worm)\.json$/.test(f) && !/^(fit|stride)/.test(f)).map((f) => f.slice(0, -5)) : []), staged = fs.readdirSync(`${home}/creatures`).filter((c) => fs.existsSync(`${home}/creatures/${c}/show.js`)), all = [];
const look = async (act, M) => { const s = strides(M ?? read(home, act)); if (s.length) all.push({ act, animal: act.split('_')[0], s }); };
for (const act of new Set([...list('viewer/gone'), ...list('maps/gait')])) { try { await look(act); } catch { /* (not one that strange.js can read) */ } }
const names = asked === '-' ? [] : asked.split(',');
for (const c of staged) {
    if (names.length && !names.some((n) => whoActs(n) === c)) continue; const text = fs.readFileSync(`${home}/creatures/${c}/creature.jsonc`, 'utf8'), acts = [...text.matchAll(/\["staged", *"([a-z_0-9]+)"/g)].map((m) => m[1]);
    for (const act of new Set(acts)) { if (names.length && !names.includes(c) && !names.includes(act)) continue; try { const M = await readStaged(act); if (M) await look(act, M); } catch (e) { say(`${act}: not judged: ${e.message.slice(0, 160)}`); } }
}
const animals = [...new Set(all.map((o) => o.animal))], of = (a, how) => all.filter((o) => o.animal === a).flatMap((o) => o.s.filter((x) => x.how === how));
const USUAL = Object.fromEntries(['walk', 'run'].map((how) => [how, Object.fromEntries(KEYS.map((k) => [k, animals.map((a) => [a, of(a, how)]).filter(([, l]) => l.length > 1).map(([a, l]) => [a, mid(l.map((x) => x[k]))])]))]));
const tell = (name, l, but) => {
    for (const how of ['walk', 'run']) {
        const S = l.filter((x) => x.how === how); if (!S.length) continue;
        const parts = KEYS.map((k) => { const v = mid(S.map((x) => x[k])), worst = S.reduce((a, b) => (b[k] > a[k] ? b : a)), others = USUAL[how][k].filter(([a]) => a !== but).map(([, x]) => x), most = others.length > 3 ? q(others, 0.9) : Infinity, still = k === 'rises' && v < LEAST[how] && S.length > 5 && S[0].feet < 5, odd = !still && ((how === 'walk' && v > LIMIT[k]) || v > 1.5 * Math.max(most, 0.5 * LIMIT[k])); return { odd, text: `${k} ${v.toFixed(k === 'rises' || k === 'rocks' ? 1 : 0)}${UNIT[k]}${still ? ` STIFF (its steps are not seen in its trunk: animals' rise by ${how === 'walk' ? '1.5 to 4' : '4 to 12'}%)` : ''}${worst[k] > 1.5 * v && worst[k] > 0.6 * LIMIT[k] ? ` (${worst[k].toFixed(0)} at ${worst.t[0].toFixed(2)}, ${worst.foot})` : ''}${odd ? ` LOOK (half of ${others.length} others ${q(others.length ? others : [0], 0.5).toFixed(0)}, nearly all under ${others.length ? q(others, 0.9).toFixed(0) : '?'})` : ''}` }; });
        say(`${name}: ${how}s, ${S.length} strides, ${mid(S.map((x) => x.pace)).toFixed(2)} m/s, ${mid(S.map((x) => x.t[1] - x.t[0])).toFixed(2)} s each: ${parts.map((p) => p.text).join('; ')}`);
    }
};
if (!names.length) for (const a of animals) tell(a, all.filter((o) => o.animal === a).flatMap((o) => o.s), a);
else for (const n of names) { const got = all.filter((o) => o.animal === n || o.act === n); if (!got.length) say(`${n}: no strides in it that could be told`); for (const o of got) tell(o.act, o.s, o.animal); }
