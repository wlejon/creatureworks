// The worst of what the judges found of one creature, over all its acts, as a list for viewer/moments.js to picture.  tools/worst.sh
//   judge/pickworst.js <home> <creature, or all> <how many> <list.json>         reads film/through/<act>.json (judge/judgethrough.js)
// The same two parts are shown twice at most, and a left leg's fault is a right one's.
// Two things are no faults, and are only counted: an ear in its neck by its root alone (`root`, through.js); and a leg folded against its trunk, its neck or another leg, whose skins meet along a line. That is told as deep, for the far side is what is nearest there, but next to
// nothing of it is in: what is so deep in for certain has more skin in than a square as wide as it is deep.
const LEG = /^(leg\d|trunk$|neck)/, touches = (h) => !h.cast && LEG.test(h.a) && LEG.test(h.b) && h.wide < h.deep ** 2, none = { root: 0, touch: 0, hidden: 0 };
const fs = require('fs'), [home, who, many, file] = (globalThis.scriptArgs ?? bro.app.argv), all = [], cm = (v) => (100 * v).toFixed(1);
for (const f of fs.readdirSync(`${home}/film/through`)) {
    if (!(who === 'all' || f.startsWith(`${who}_`)) || !f.endsWith('.json')) continue; const act = f.slice(0, -5), { tall, found, cast, said } = JSON.parse(fs.readFileSync(`${home}/film/through/${f}`, 'utf8'));
    for (const h of found) if (h.root) none.root++; else if (h.hidden) none.hidden++; else if (touches({ ...h, cast })) none.touch++; else all.push({ act, cast, said, t: h.t, at: h.at, out: h.out, wide: Math.max(0.55 * tall, 5 * Math.sqrt(h.wide)), kind: [h.a, h.b].map((p) => p.replace(/\bleg([0-3])/,(_, n) => (n % 2 ? 'fore' : 'hind')).replace(/[+-]$/, '')).sort().join('|') + (who === 'all' ? act.split('_')[0] : ''), bad: h.deep * Math.sqrt(h.wide) / tall ** 2 * Math.sqrt(Math.min(1, 0.15 + h.to - h.from)), text: `${who === 'all' ? act : act.slice(who.length + 1)} ${h.t.toFixed(2)}: ${h.a} in ${h.b}, ${cm(h.deep)} cm` });
}
all.sort((a, b) => b.bad - a.bad); const often = new Map(), list = [];
for (const h of all) { const n = often.get(h.kind) ?? 0; if (n >= (who === 'all' ? 1 : 2) || list.length >= Number(many)) continue; often.set(h.kind, n + 1); list.push(h); console.log(`WORST ${list.length}. ${h.text} (${(1000 * h.bad).toFixed(2)})`); }
console.log(`WORST ${who}: ${list.length} of ${all.length} found (left out: ${none.root} ears in their necks by their roots only, or gums in their throats, ${none.touch} folded legs that only touch, ${none.hidden} that nobody can see from any side)`); fs.writeFileSync(file, JSON.stringify(list));
