// What keeps a hand from where it is told to go: at a moment of what one that stands up does, where each wrist would be, where it is, and what it lies against.
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/pushed.js -- <home> <act> <at (s)>
import { stood } from "../motion/upright.js"; import { deep, solid } from "../motion/solid.js";
import { UPRIGHTS } from "../acts/uprights.js"; import { TEMPERS } from "../acts/tempers.js"; import { RESTS } from "../acts/rests.js";
const fs = require('fs'), [home, name, at] = bro.app.argv, score = { ...UPRIGHTS, ...TEMPERS, ...RESTS }[name], say = (s) => console.log(`COURSE ${s}`), read = (k) => JSON.parse(fs.readFileSync(`${home}/maps/${score.creature}_${k}.json`, 'utf8')), body = read('body'), kept = read('solid'), f3 = (v) => v.map((x) => x.toFixed(3)).join(', ');
const T = Number(at), short = { ...score, time: T + 1 }, S = solid(kept), of = Object.fromEntries(body.bones.map((b, i) => [b.name, i]));
const inHead = ({ M, J }, p) => { const m = M[of.head], d = p.map((v, e) => v - J[of.head][e]); return [0, 1, 2].map((e) => m[e] * d[0] + m[3 + e] * d[1] + m[6 + e] * d[2] + body.bones[of.head].at[e]); };
const free = stood(body, short).frame(T), put = stood({ ...body, solid: kept }, short).frame(T);
for (const s of '+-') say(`${s}: its wrist, as its head stands: told ${f3(inHead(free, free.J[of[`hand${s}`]]))}; put ${f3(inHead(put, put.J[of[`hand${s}`]]))}; its elbow ${f3(inHead(put, put.J[of[`fore${s}`]]))}`);
const trunk = S.of((b) => /^(chest|belly|loin|pelvis|neck0|head|nose1?|jaw|leg\d\.0)$/.test(b)).map((p) => S.put(p, free.M, free.J));
for (const s of '+-') { const hit = new Map(); for (const p of S.of((b) => b.endsWith(s) && !/^(ear|arm)/.test(b))) for (const b of S.balls(p, free.M, free.J)) for (const o of trunk) { const h = deep(o, ...b), k = `${p.name} in ${o.p.name}`; if (h && h[0] > (hit.get(k)?.[0] ?? 0)) hit.set(k, h); } say(`${s}: told, it would be in: ${[...hit].sort((a, b) => b[1][0] - a[1][0]).slice(0, 6).map(([k, h]) => `${k} ${(100 * h[0]).toFixed(0)} cm (out: ${h.slice(1).map((v) => v.toFixed(1))})`).join('; ')}`); }
