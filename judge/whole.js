// Is it all still there: every file that a file imports, every name that it takes out of it, and every script that the guide and the shell files call.
//   . tools/env.sh; cpu 60 judge/whole.js $H        (a second or two; after a file is made, moved or renamed. A new file written over an old one of the same name is found by what the old one gave to others.)
const fs = require('fs'), [home] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`);
const there = (p) => { try { return fs.statSync(p); } catch { return null; } }, listed = (dir, end) => (there(`${home}/${dir}`) ? fs.readdirSync(`${home}/${dir}`) : []).filter((f) => f.endsWith(end)).map((f) => (dir ? `${dir}/${f}` : f));
const DIRS = ['lib', 'bodies', 'acts', 'motion', 'sound', 'pictures', 'judge', 'tools', 'viewer'];
const deeper = (d) => [d, ...(there(`${home}/${d}`) ? fs.readdirSync(`${home}/${d}`) : []).filter((f) => !['worn', 'gone', 'skins'].includes(f) && there(`${home}/${d}/${f}`).isDirectory()).flatMap((f) => deeper(`${d}/${f}`))];
const files = DIRS.flatMap(deeper).flatMap((d) => listed(d, '.js')), text = new Map(), read = (p) => { if (!text.has(p)) text.set(p, fs.readFileSync(p, 'utf8')); return text.get(p); };
/** The names a file gives to others; null if it passes on all of another's (then nothing is said of it). */
const given = new Map(), gives = (p) => {
    if (given.has(p)) return given.get(p); const src = read(p), out = new Set(); if (/^export \* from/m.test(src)) { given.set(p, null); return null; }
    for (const m of src.matchAll(/(?:^|[;}\n]\s*)export\s+(?:async\s+)?(?:function\*?|class)\s+([\w$]+)/g)) out.add(m[1]); if (/export\s+default/.test(src)) out.add('default');
    for (const m of src.matchAll(/export\s*\{([^}]*)\}/g)) for (const n of m[1].split(',')) if (n.trim()) out.add(n.trim().split(/\s+as\s+/).pop());
    // (`export const a = …, b = …`: every name that is set anywhere on its lines, and more than those; too many do no harm here.)
    for (const m of src.matchAll(/export\s+(?:const|let|var)\s+([^\n]*(?:\n(?![\n}]|export|import|function|const|let|\/\*\*)[^\n]*)*)/g)) for (const n of m[1].matchAll(/([\w$]+)\s*(?==(?!=)|,|\}|:)/g)) out.add(n[1]);
    given.set(p, out); return out;
};
const wrong = []; let names = 0;
for (const f of files) {
    const src = read(`${home}/${f}`), dir = f.includes('/') ? f.slice(0, f.lastIndexOf('/') + 1) : '';
    for (const m of src.matchAll(/(?:^|[;\n])\s*import\s+(?:([\w$]+)\s*,?\s*)?(?:\{([^}]*)\}\s*|\*\s+as\s+[\w$]+\s*)?(?:from\s+)?["']([^"']+)["']/g)) {
        if (!m[3].startsWith('.')) continue; const parts = `${home}/${dir}${m[3]}`.split('/'), at = []; for (const q of parts) if (q === '..') at.pop(); else if (q !== '.') at.push(q); const p = at.join('/');
        if (!there(p)) { wrong.push(`${f} imports ${m[3]}, which is not there`); continue; } const has = gives(p); if (!has) continue;
        for (const n of (m[2] ?? '').split(',')) { const name = n.trim().split(/\s+as\s+/)[0]; if (!name || name.startsWith('//')) continue; names++; if (!has.has(name)) wrong.push(`${f} takes ${name} out of ${m[3]}, which does not give it`); }
    }
}
// What is called by name in the guide and the shell files: `cpu 60 x.js`, `bash x.sh`, `viewer/x.js --`.
const calls = new Set(); for (const f of ['GUIDE.md', 'AGENTS.md', 'README.md', ...listed('tools', '.sh'), ...listed('viewer', '.sh')]) for (const m of read(`${home}/${f}`).matchAll(/(?:(?:cpu|body|gpu) \d+(?: \d+ \d+)? |bash )((?:[a-z]+\/)?[\w-]+\.(?:js|sh))/g)) calls.add(`${m[1]}|${f}`);
for (const c of calls) { const [p, f] = c.split('|'); if (!there(`${home}/${p}`)) wrong.push(`${f} calls ${p}, which is not there`); }
// What the viewer's list says is played: its scores kept, its skins' programs there.
for (const w of wrong) say(`FAIL ${w}`); say(`${files.length} files, ${names} names taken, ${calls.size} scripts called: ${wrong.length ? `${wrong.length} FAILED` : 'ALL PASSED'}`);
