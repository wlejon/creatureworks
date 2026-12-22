// Every act the viewer shows, and where: read off the `shows` of each creature.jsonc, so that there is one list.
//   shown(home) -> [{ name, kind, where, light, time (s; of those that are kept), creature, act }...]
import { manifests } from "../lib/creatures.js";
export function shown(home) {
    const fs = require('fs'), out = [], seen = new Set();
    // (One that stages itself says how long it is in its own files; one with several acts, of each in its `shows`: { "time": s }. Not known: undefined, and its judges say so.)
    const staged = (name) => { for (const f of ['motion', 'show']) { const p = `${home}/creatures/${name}/${f}.js`, m = fs.existsSync(p) && /\bLONG = ([\d.]+)/.exec(fs.readFileSync(p, 'utf8')); if (m) return Number(m[1]); } };
    for (const m of manifests()) for (const [act, [kind, names, more = {}]] of Object.entries(m.shows ?? {})) {
        const name = [names].flat().join('+'), key = `${kind} ${name}`; if (seen.has(key)) continue; seen.add(key);
        const path = `${home}/viewer/gone/${name.split('+')[0]}.json`, time = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, 'utf8')).time : kind === 'staged' ? more.time ?? staged(names) : undefined;
        out.push({ name, kind, act, creature: m.name, where: more.where ?? 'plain', light: more.light ?? 'day', time });
    }
    return out;
}
