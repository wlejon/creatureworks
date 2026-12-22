// What takes seconds to work out of a creature's skin (its coat's hairs, its lids), kept in a file once it is, and read from there while all it was made of is the same.
//   madeOf(url, told, lists) -> a name for what is made of them: of the code that makes it (its import.meta.url), of what that is told (as JSON has it) and of lists of numbers, every bit
//   kept(file, name, make) -> what make() gives, { about: {...}, lists: { <name>: a typed array } }: read from `file` if that keeps it by that name, or else made, and kept there in place of what was. (file: null, it is only made. What is null is not kept.)
const fs = require('fs'), crypto = require('crypto'), KINDS = { Float32Array, Float64Array, Uint32Array, Int32Array }, up = (n) => Math.ceil(n / 8) * 8, bytes = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
export function madeOf(url, told, lists) {
    const h = crypto.createHash('sha256'); h.update(fs.readFileSync(decodeURIComponent(new URL(url).pathname).replace(/^\/([A-Za-z]:)/, '$1')));
    h.update(JSON.stringify([told, lists.map((a) => a.length)])); for (const a of lists) h.update(bytes(ArrayBuffer.isView(a) ? a : Float64Array.from(a))); return h.digest('hex');
}
export function kept(file, name, make) {
    const had = file && read(file, name); if (had) return had; const made = make(); if (file && made) write(file, name, made); return made;
}
// (A file: the name, 64 letters; how long the next is, 8 bytes; { about, lists: [name, kind, how many] } as JSON; then the lists. Each begins at a multiple of 8.)
function read(file, name) {
    let f = null; try {
        f = fs.openSync(file, 'r'); const head = new Uint8Array(72); if (fs.readSync(f, head, 0, 72, 0) !== 72 || new TextDecoder().decode(head.subarray(0, 64)) !== name) return null;
        const long = new Uint32Array(head.buffer, 64, 1)[0], said = new Uint8Array(long); if (fs.readSync(f, said, 0, long, 72) !== long) return null;
        const { about, lists } = JSON.parse(new TextDecoder().decode(said)), from = 72 + up(long), all = new Uint8Array(lists.reduce((n, [, kind, count]) => n + up(count * KINDS[kind].BYTES_PER_ELEMENT), 0));
        if (fs.fstatSync(f).size !== from + all.length || fs.readSync(f, all, 0, all.length, from) !== all.length) return null;
        const out = {}; let at = 0; for (const [k, kind, count] of lists) { out[k] = new KINDS[kind](all.buffer, at, count); at += up(out[k].byteLength); } return { about, lists: out };
    } catch { return null; } finally { if (f !== null) fs.closeSync(f); }
}
// (Written beside it and then put there, for others may be reading it, or writing theirs. Where nothing can be written nothing is kept.)
function write(file, name, { about, lists }) {
    const beside = `${file}.${Math.floor(Math.random() * 1e9).toString(36)}`; try {
        const said = new TextEncoder().encode(JSON.stringify({ about, lists: Object.entries(lists).map(([k, a]) => [k, a.constructor.name, a.length]) })), head = new Uint8Array(72 + up(said.length)); head.set(new TextEncoder().encode(name)); new Uint32Array(head.buffer, 64, 1)[0] = said.length; head.set(said, 72);
        const f = fs.openSync(beside, 'w'); try { fs.writeSync(f, head); for (const a of Object.values(lists)) { fs.writeSync(f, bytes(a)); if (a.byteLength % 8) fs.writeSync(f, new Uint8Array(8 - a.byteLength % 8)); } } finally { fs.closeSync(f); } fs.renameSync(beside, file);
    } catch { try { fs.unlinkSync(beside); } catch { /* (it was not even begun) */ } }
}
