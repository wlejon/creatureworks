// Every act the viewer shows, and where: read off the `shows` of each creature.jsonc, so that there is one list.
//   shown(home) -> [{ name, kind, where, light, time (s; of those that are kept), creature, act }...]
import { manifests } from "../lib/creatures.js";
export function shown(home) {
    const fs = require('fs'), out = [], seen = new Set();
    for (const m of manifests()) for (const [act, [kind, names, more = {}]] of Object.entries(m.shows ?? {})) {
        const name = [names].flat().join('+'), key = `${kind} ${name}`; if (seen.has(key)) continue; seen.add(key);
        const path = `${home}/viewer/gone/${name.split('+')[0]}.json`, time = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, 'utf8')).time : undefined;
        out.push({ name, kind, act, creature: m.name, where: more.where ?? 'plain', light: more.light ?? 'day', time });
    }
    return out;
}
