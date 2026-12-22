// What takes long to work out (a skin and its scales, an act), kept in maps/ and read from there until what it is made from changes.
//   kept('lull_act', ['creatures/lull/motion.js', 'creatures/lull/body.js'], () => bake(), '')
// It is made again when the text of any file named (up to a line "// ── Its colours", if it has one: what comes after is not shape), or `more`, is another.
// What is kept may be numbers, words, lists, objects, and Float32Array / Uint32Array, inside each other as they like; no functions.
import { HOME } from '../tools/home.js';
const fs = require('fs'), TYPES = { Float32Array, Uint32Array };

export function kept(name, files, make, more = '') {
    const file = `${HOME}/maps/${name}`, text = files.map((f) => fs.readFileSync(`${HOME}/${f}`, 'utf8').split('// ── Its colours')[0]).join('') + more; let key = 2166136261; for (let i = 0; i < text.length; i++) key = Math.imul(key ^ text.charCodeAt(i), 16777619);
    if (fs.existsSync(`${file}.json`)) { const j = JSON.parse(fs.readFileSync(`${file}.json`, 'utf8')); if (j.key === key) { const raw = fs.readFileSync(`${file}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), read = (o) => { if (Array.isArray(o)) return o.map(read); if (o && typeof o === 'object') return o.$ ? new TYPES[o.$](all, o.at, o.long) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, read(v)])); return o; }; return read(j.it); } }
    const it = make(), parts = []; let at = 0; const write = (o) => { if (ArrayBuffer.isView(o)) { const q = { $: o instanceof Float32Array ? 'Float32Array' : 'Uint32Array', at, long: o.length }; parts.push([at, o]); at += o.byteLength; return q; } if (Array.isArray(o)) return o.map(write); if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, write(v)])); return o; }, told = write(it), all = new Uint8Array(at);
    for (const [a, o] of parts) all.set(new Uint8Array(o.buffer, o.byteOffset, o.byteLength), a);
    // (Each written beside its place and then put there, what says how to read it taken away first and put back last: one that is stopped half way leaves nothing kept, and not the numbers of one making with the words of another.)
    const beside = `${file}.${Math.floor(Math.random() * 1e9).toString(36)}`; fs.writeFileSync(`${beside}.bin`, all); fs.writeFileSync(`${beside}.json`, JSON.stringify({ key, it: told }));
    try { if (fs.existsSync(`${file}.json`)) fs.unlinkSync(`${file}.json`); fs.renameSync(`${beside}.bin`, `${file}.bin`); fs.renameSync(`${beside}.json`, `${file}.json`); } catch { for (const f of [`${beside}.bin`, `${beside}.json`]) if (fs.existsSync(f)) fs.unlinkSync(f); /* (another is reading it, or putting its own there: it is made again next time) */ }
    return it;
}
