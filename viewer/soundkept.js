// An act's sound once it is made, kept in maps/heard/ until something it is made from is changed: it is there at once the next time, in this run or another.
//   soundKept(name, how) -> { read() -> { rate, left, right } or null, write({ rate, left, right }) }
// (It imports nothing of what makes sound: a worker that only reads one back is ready in a moment.)
// What it is made from: every file of sound/, lib/, lib/sound/, lib/look/, acts/, motion/, bodies/ and its creature's folder, and its motion, gait and skin as they are kept. By their size and when they were written.
// (One file for an act in a place, written over when it is made anew: some 5 MB for 24 s.)
import { HOME } from '../tools/home.js';
const fs = require('fs'), RATE = 48000, HEAD = 256, DIR = `${HOME}/maps/heard`;
const hash = (text, h = 2166136261) => { for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };
const one = (f) => { try { const s = fs.statSync(f); return `${f} ${s.size} ${Math.round(s.mtimeMs)}\n`; } catch { return ''; } };
const all = (dir) => { try { return fs.readdirSync(`${HOME}/${dir}`).filter((f) => /\.jsonc?$|\.js$/.test(f)).sort().map((f) => one(`${HOME}/${dir}/${f}`)).join(''); } catch { return ''; } };

export function soundKept(name, how) {
    const { home, ...asked } = how, acts = name.split('+'), whose = new Set([how.creature].filter(Boolean)); for (const a of acts) { const p = a.split('_'); for (let k = p.length; k > 0; k--) if (fs.existsSync(`${HOME}/creatures/${p.slice(0, k).join('_')}/creature.jsonc`)) { whose.add(p.slice(0, k).join('_')); break; } }
    const from = [...['sound', 'lib/sound', 'lib', 'lib/look', 'acts', 'motion', 'bodies', ...[...whose].map((w) => `creatures/${w}`)].map(all), ...acts.flatMap((a) => [`viewer/gone/${a}.json`, `viewer/gone/${a}.bin`, `maps/gait/${a}.json`].map((f) => one(`${HOME}/${f}`))), ...[...whose].map((w) => one(`${HOME}/viewer/worn/${w}.json`))].join('');
    const what = JSON.stringify([name, asked]), key = `${hash(from)}.${hash(from, 7)}.${hash(what)}`, { where, light, kind, creature } = how, file = `${DIR}/${name.replace(/[^\w+-]/g, '_')}.${hash(JSON.stringify([where, light, kind, creature])).toString(36)}`;
    return {
        read() {
            let f; try { f = fs.readFileSync(file); } catch { return null; } const told = JSON.parse(new TextDecoder().decode(f.subarray(0, HEAD)).trim()); if (told.key !== key || f.length !== HEAD + 4 * told.n) return null;
            const x = new Int16Array(f.buffer.slice(f.byteOffset + HEAD, f.byteOffset + f.length)), n = told.n, by = told.top / 32767, left = new Float32Array(n), right = new Float32Array(n); for (let i = 0; i < n; i++) { left[i] = by * x[i]; right[i] = by * x[n + i]; } return { rate: RATE, left, right };
        },
        /** (Written beside its place and then put there: one stopped half way leaves nothing.) */
        write({ left, right }) {
            const n = left.length; let top = 1e-6; for (const a of [left, right]) for (let i = 0; i < n; i++) { const v = Math.abs(a[i]); if (v > top) top = v; } const out = new Uint8Array(HEAD + 4 * n).fill(32), x = new Int16Array(out.buffer, HEAD), by = 32767 / top; for (let i = 0; i < n; i++) { x[i] = Math.round(by * left[i]); x[n + i] = Math.round(by * right[i]); }
            out.set(new TextEncoder().encode(JSON.stringify({ key, n, top }))); const beside = `${file}.${Math.floor(Math.random() * 1e9).toString(36)}`;
            try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(beside, out); fs.renameSync(beside, file); } catch (e) { try { fs.unlinkSync(beside); } catch { /* (it was not written) */ } console.log(`SOUND ${name} is not kept: ${e.message}`); }
        },
    };
}
