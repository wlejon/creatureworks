// What is heard in an act once it is made, kept in maps/heard/ until something it is made from is changed: it is there at once the next time, in this run or another.
//   soundKept(name, how) -> { read() -> what was written, or null, write(what sound/world.js's sourcesOf() gives) }
// (It imports nothing of what makes sound: a worker that only reads one back is ready in a moment.)
// What it is made from: every file of sound/, lib/, lib/sound/, lib/look/, acts/, motion/, bodies/ and its creature's folder, and its motion, gait and skin as they are kept. By their size and when they were written.
// (One file for an act in a place, written over when it is made anew: some 5 MB for 24 s of its place, and what it does besides. In it: how long what is told is, that (JSON, each list of numbers in it told as where it begins, how long it is and what 1 is), and then the lists, two bytes a number.)
import { HOME } from '../tools/home.js';
const fs = require('fs'), DIR = `${HOME}/maps/heard`;
const hash = (text, h = 2166136261) => { for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };
const one = (f) => { try { const s = fs.statSync(f); return `${f} ${s.size} ${Math.round(s.mtimeMs)}\n`; } catch { return ''; } };
const all = (dir) => { try { return fs.readdirSync(`${HOME}/${dir}`).filter((f) => /\.jsonc?$|\.js$/.test(f)).sort().map((f) => one(`${HOME}/${dir}/${f}`)).join(''); } catch { return ''; } };
/** `it` with each Float32Array in it as `put` has it; and back. */
const changed = (it, is, put) => { const go = (v) => (is(v) ? put(v) : Array.isArray(v) ? v.map(go) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, go(w)])) : v); return go(it); };

export function soundKept(name, how) {
    const { home, ...asked } = how, acts = name.split('+'), whose = new Set([how.creature].filter(Boolean)); for (const a of acts) { const p = a.split('_'); for (let k = p.length; k > 0; k--) if (fs.existsSync(`${HOME}/creatures/${p.slice(0, k).join('_')}/creature.jsonc`)) { whose.add(p.slice(0, k).join('_')); break; } }
    const from = [...['sound', 'lib/sound', 'lib', 'lib/look', 'acts', 'motion', 'bodies', ...[...whose].map((w) => `creatures/${w}`)].map(all), ...acts.flatMap((a) => [`viewer/gone/${a}.json`, `viewer/gone/${a}.bin`, `maps/gait/${a}.json`].map((f) => one(`${HOME}/${f}`))), ...[...whose].map((w) => one(`${HOME}/viewer/worn/${w}.json`))].join('');
    const what = JSON.stringify([name, asked]), key = `sources ${hash(from)}.${hash(from, 7)}.${hash(what)}`, { where, light, kind, creature } = how, file = `${DIR}/${name.replace(/[^\w+-]/g, '_')}.${hash(JSON.stringify([where, light, kind, creature])).toString(36)}`;
    return {
        read() {
            let f; try { f = fs.readFileSync(file); } catch { return null; } if (f.length < 8) return null; const head = new DataView(f.buffer, f.byteOffset, 4).getUint32(0, true); let told; try { told = JSON.parse(new TextDecoder().decode(f.subarray(4, 4 + head))); } catch { return null; } /* (it was written another way) */
            if (told.key !== key || f.length !== 4 + head + 2 * told.n) return null; const x = new Int16Array(f.buffer.slice(f.byteOffset + 4 + head, f.byteOffset + f.length));
            return changed(told.it, (v) => v?.$ !== undefined, ({ $: at, n, by }) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = by * x[at + i]; return a; });
        },
        /** (Written beside its place and then put there: one stopped half way leaves nothing.) */
        write(it) {
            const lists = []; let n = 0; const told = changed(it, ArrayBuffer.isView, (a) => { let top = 1e-6; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > top) top = v; } const q = { $: n, n: a.length, by: top / 32767 }; lists.push([a, q]); n += a.length; return q; });
            let head = new TextEncoder().encode(JSON.stringify({ key, n, it: told })); if (head.length % 2) head = new Uint8Array([...head, 32]); const out = new Uint8Array(4 + head.length + 2 * n), x = new Int16Array(out.buffer, 4 + head.length); new DataView(out.buffer).setUint32(0, head.length, true); out.set(head, 4);
            for (const [a, { $: at, by }] of lists) for (let i = 0; i < a.length; i++) x[at + i] = Math.round(a[i] / by); const beside = `${file}.${Math.floor(Math.random() * 1e9).toString(36)}`;
            try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(beside, out); fs.renameSync(beside, file); } catch (e) { try { fs.unlinkSync(beside); } catch { /* (it was not written) */ } console.log(`SOUND ${name} is not kept: ${e.message}`); }
        },
    };
}
