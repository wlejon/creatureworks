// The worst of an act of a creature that stages itself, as tools/staged.sh takes moments to picture.  tools/worst.sh
//   judge/pickstaged.js <home> <act> <how many> <file to write>          two lines: what goes through what (film/through/<act>.json) and where its skin is drawn out thin (film/stretched/<act>.json); what jumps, topples and hangs, a tenth of a second before, then, a tenth after (film/borne/<act>.json), and first where what trails writhes (film/writhes/<act>.json)
// One place at one moment is told once, by the worst that is there: a foot in a belly is twenty finds, a toe and a nail at a time.
const fs = require('fs'), [home, act, many, out] = scriptArgs, read = (d) => { const f = `${home}/film/${d}/${act}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; }, say = (s) => console.log(`WORST ${s}`);
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), at = (p, d, wide) => `@${[...p, ...d, wide].map((v) => v.toFixed(3)).join('/')}`, words = (s) => s.replace(/[:,]/g, ' ');
const once = (list, near) => { const l = []; for (const h of list) if (!l.some((k) => Math.abs(k.t - h.t) < 0.4 && far(k.at, h.at) < near)) l.push(h); return l; };
const T = read('through'), M = read('borne'), W = read('writhes'), thin = read('stretched');
const through = !T ? [] : once(T.found.filter((h) => !h.root), 0.3 * T.tall).slice(0, +many), moves = [...(W?.finds ?? []).slice(0, 3), ...(!M ? [] : once(M.finds, 0.2 * M.long).slice(0, Math.ceil(many / 3)))];
for (const [i, h] of through.entries()) say(`${i + 1}. ${h.a} in ${h.b}, ${(100 * h.deep).toFixed(1)} cm over ${(1e4 * h.wide).toFixed(0)} cm2 at ${h.t.toFixed(2)} s`);
const drawn = (thin?.found ?? []).slice(0, Math.ceil(many / 3)); for (const h of drawn) say(`skin of the ${h.bone} drawn out ${h.how.toFixed(1)} times over ${(1e4 * h.wide).toFixed(0)} cm2 at ${h.t.toFixed(2)} s`);
for (const h of moves) say(`moves: ${h.says} at ${h.t.toFixed(2)} s`);
// (Seen from outside of what it goes into, but never from under the ground, and a little from above.)
const from = (d) => { const l = Math.hypot(d[0], d[2]); return l < 0.3 ? [0.8, 0.35, 0.5] : [d[0] / l, Math.max(0.2, Math.min(0.9, d[1] / l)), d[2] / l]; };
fs.writeFileSync(out, `${[[...through.map((h, i) => `${h.t.toFixed(2)}:${at(h.at, from(h.out), 5 * Math.sqrt(h.wide) + 0.35 * T.tall)}::${words(`${i + 1}. ${h.a} in ${h.b} ${(100 * h.deep).toFixed(1)} cm`)}`), ...drawn.map((h) => `${h.t.toFixed(2)}:${at(h.at, from(h.out), 3 * Math.sqrt(h.wide) + 0.35 * thin.tall)}::${words(`${h.bone} drawn out ${h.how.toFixed(1)} times`)}`)].join(','),
    moves.flatMap((h) => [-0.1, 0, 0.1].map((d) => `${Math.max(0, h.t + d).toFixed(3)}:${at(h.at, [0.8, 0.25, 0.6], /^(writhes|folds)$/.test(h.what) ? 1.1 * W.long : 0.7 * M.long)}::${words(d ? '' : h.what)}`)).join(',')].join('\n')}\n`);
