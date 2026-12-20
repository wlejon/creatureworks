// Every act the viewer shows, and where: read off its own list (viewer/main.js), so that there is one list.
//   shown(home) -> [{ name, kind, where, light, time (s; of those that are kept), creature, act }...]
export function shown(home) {
    const fs = require('fs'), text = fs.readFileSync(`${home}/viewer/main.js`, 'utf8'), from = text.indexOf("['Invented'"), list = text.slice(from, text.indexOf('const PACES')), out = [], seen = new Set();
    for (const [, act, kind, names, more = ''] of list.matchAll(/(?:'([^'\n]+)'|\b[A-Z]\w*): \['(\w+)', (\[[^\]]*\]|'[^']+')(?:, \{((?:[^{}]|\{[^{}]*\})*)\})?/g)) {
        const name = [...names.matchAll(/'([^']+)'/g)].map((m) => m[1]).join('+'), key = `${kind} ${name}`; if (seen.has(key)) continue; seen.add(key);
        const said = (k) => more.match(new RegExp(`\\b${k}: '(\\w+)'`))?.[1], path = `${home}/viewer/gone/${name.split('+')[0]}.json`, time = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, 'utf8')).time : undefined;
        out.push({ name, kind, act, where: said('where') ?? 'plain', light: said('light') ?? 'day', time });
    }
    return out;
}
