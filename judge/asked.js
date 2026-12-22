// Is what is asked for there at all? Said in half a second, before a tool waits its turn for the GPU (env.sh's asked).
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/asked.js -- <home> acts <creature> <act's first word> [<creature> <act>]...
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/asked.js -- <home> stops <creature> <stop,stop...>
import { manifests } from "../lib/creatures.js";
const fs = require('fs'), [home, what, ...of] = bro.app.argv, all = manifests(), no = (s) => console.log(`ASKED FAIL: ${s}`);
/** Those of these names that are most like what was asked for. */
const like = (name, names) => { const pairs = (s) => new Set([...` ${s.toLowerCase()} `].map((c, i, a) => c + (a[i + 1] ?? ''))), P = pairs(name); return names.map((n) => { const Q = pairs(n); return [n, [...P].filter((p) => Q.has(p)).length / (P.size + Q.size)]; }).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n).join(', '); };
if (what === 'acts') for (let i = 0; i < of.length; i += 2) {
    const [name, word] = [of[i], of[i + 1] ?? ''], m = all.find((q) => q.name === name && q.shows);
    if (!m) no(`no creature shown is called "${name}": ${like(name, all.filter((q) => q.shows).map((q) => q.name))}?`);
    else if (!Object.keys(m.shows).some((a) => a.startsWith(word))) no(`no act of ${name} begins with "${word}": ${Object.keys(m.shows).join('; ')}`);
} else {
    // (Its stops are named by its bones, near.js; which of them are too small to stop at, only that can say.)
    // (One at a moment of an act, wraith@wraith_rises:18.5, is asked for by what comes before the @.)
    const [whole, stops = '-'] = of, name = whole.split('@')[0], f = `${home}/maps/${name}_body.json`, bones = fs.existsSync(f) && !fs.existsSync(`${home}/creatures/${name}/look.js`) /* (one drawn its own way has its own bones) */ ? JSON.parse(fs.readFileSync(f, 'utf8')).bones.map((b) => b.name) : null;
    if (!bones && !fs.existsSync(`${home}/viewer/worn/${name}.json`) /* (one worn further off) */ && !all.some((m) => m.name === name)) no(`no creature is called "${name}": ${like(name, all.map((m) => m.name))}?`);
    else if (bones && stops !== '-') {
        const stems = [...new Set(['whole', 'behind', 'head', 'face', 'side', 'chin', 'eye', 'half', 'shut', 'nose', 'nose_side', 'mouth', 'hide', 'foot0', 'foot1', ...(name === 'stag' ? ['antlers'] : []), ...bones.map((b) => (/^leg\d/.test(b) ? b.split('.')[0] : b.replace(/(?<=.)[.]?\d+$/, '')))])];
        for (const s of stops.split(',')) if (!stems.includes(s)) no(`${name} has no stop "${s}": ${stems.filter((q) => !/-/.test(q)).join(' ')}`);
    }
}
