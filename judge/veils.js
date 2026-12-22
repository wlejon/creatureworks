// Whether veils (rows of chains worked out beforehand, as creatures/lull/motion.js bakes them) sweep or shake:  cpu 60 judge/veils.js <creature> [from s] [to s]
//   for each: how fast its ends go against its body (m/s: the middle of them, and the fastest hundredth, and when), and how often an end that is
//   really moving (0.3 m/s) turns right back on itself from one sixtieth to the next (a thing that sweeps never does)
// (Of one with several acts: judge/veils.js <creature>_<act>, or its first.)
import { whoActs } from '../acts/load.js';
const [who, from = 0, to = 1e9] = scriptArgs, own = whoActs(who), { bake } = await import(`../creatures/${own}/${'motion'}.js`), act = bake(who === own ? undefined : who), F0 = 1 + Math.floor(60 * from), N = Math.min(act.count, Math.floor(60 * to)), med = (l, q) => l.sort((a, b) => a - b)[Math.floor(q * (l.length - 1))];
// (What they hang from, first: how fast each bone turns, rad/s, and how fast it goes. A veil cannot be calm on a body that is not.)
{ const B = act.bones, say = []; for (let b = 0; b < B; b++) { let turn = [0, 0]; for (let f = F0; f < N; f++) { const p = 16 * (B * (f - 1) + b), q = 16 * (B * f + b); let tr = 0; for (const e of [0, 1, 2, 4, 5, 6, 8, 9, 10]) tr += act.all[p + e] * act.all[q + e]; const w = 60 * Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))); if (w > turn[0]) turn = [w, f / 60]; } say.push([b, ...turn]); } say.sort((x, y) => y[1] - x[1]); console.log(`VEILS bones that turn fastest: ${say.slice(0, 6).map(([b, w, t]) => `${b} ${w.toFixed(1)} rad/s at ${t.toFixed(2)} s`).join('; ')}; the head ${say.find(([b]) => b === 0).slice(1).map((x) => x.toFixed(2)).join(' at ')} s`); }
for (const v of act.veils) {
    const m = 3 * v.R * v.K, speeds = [], worst = [0, 0]; let back = 0, moving = 0;
    for (let i = 0; i < v.R; i++) { const at = 3 * (i * v.K + v.K - 1), root = 3 * i * v.K; let was = null; for (let f = F0; f < N; f++) { const d = [0, 1, 2].map((e) => (v.film[m * f + at + e] - v.film[m * (f - 1) + at + e] - (v.film[m * f + root + e] - v.film[m * (f - 1) + root + e])) * 60), s = Math.hypot(...d); speeds.push(s); if (s > worst[0]) { worst[0] = s; worst[1] = f / 60; } if (was && s > 0.3 && Math.hypot(...was) > 0.3) { moving++; if (d[0] * was[0] + d[1] * was[1] + d[2] * was[2] < 0) back++; } was = d; } }
    console.log(`VEILS ${v.name}: middle ${med(speeds, 0.5).toFixed(2)}, fastest hundredth ${med(speeds, 0.99).toFixed(2)}, fastest ${worst[0].toFixed(1)} at ${worst[1].toFixed(2)} s; turns back ${(100 * back / Math.max(1, moving)).toFixed(2)}%`);
}
