// creatures.js — what each creature is, read from its folder: creatures/<name>/creature.jsonc.
// That file is JSON with // comments, and is all that is said of a creature anywhere: its title and
// group, its skins and their editions, how it breathes and blinks, its voice, how it acts, how it is
// shown. Every list a tool keeps of creatures is made from these, so a creature is added by adding
// its folder, and by nothing else.
//   names() -> every creature's name; manifest(name) -> what it is (read once); manifests() -> all of them
//   having(field) -> { name: its field } for every creature that has it; whose(skin) -> the creature it is worn by
const fs = require('fs');
const HOME = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, '');
export const CREATURES = `${HOME}/creatures`;
const read = new Map();

/** JSON, with comments from // to the end of a line (not in a string). */
export function jsonc(text) {
    let out = '', k = 0;
    while (k < text.length) {
        const c = text[k];
        if (c === '"') { const from = k++; while (text[k] !== '"') k += text[k] === '\\' ? 2 : 1; out += text.slice(from, ++k); continue; }
        if (c === '/' && text[k + 1] === '/') { while (k < text.length && text[k] !== '\n') k++; continue; }
        out += c; k++;
    }
    return JSON.parse(out);
}

/** Every creature there is, by its folder's name. */
export function names() {
    return fs.readdirSync(CREATURES).filter((n) => fs.existsSync(`${CREATURES}/${n}/creature.jsonc`)).sort();
}

/** What creature `name` is: its creature.jsonc, with its name. */
export function manifest(name) {
    if (!read.has(name)) {
        const file = `${CREATURES}/${name}/creature.jsonc`;
        if (!fs.existsSync(file)) throw new Error(`there is no creature "${name}" (no ${file})`);
        try { read.set(name, { name, ...jsonc(fs.readFileSync(file, 'utf8')) }); } catch (e) { throw new Error(`creatures/${name}/creature.jsonc: ${e.message}`); }
    }
    return read.get(name);
}
export const manifests = () => names().map(manifest);

/** { name: manifest[field] } for every creature that has `field`. */
export const having = (field) => Object.fromEntries(manifests().filter((m) => m[field] !== undefined).map((m) => [m.name, m[field]]));

/** A module of creature `name`'s own (`body.js`, `coat.js`, `acts.js`), or null if it has none. Loaded when first asked for. */
export async function part(name, file) {
    if (!fs.existsSync(`${CREATURES}/${name}/${file}`)) return null;
    return import(`../creatures/${name}/${file}`);
}
/** Every creature's own `file` that it has: [[name, module]...]. */
export const parts = async (file) => (await Promise.all(names().map(async (n) => [n, await part(n, file)]))).filter(([, m]) => m);

/** The creature that wears skin `skin` (horse_mid is the horse's): its own name, or its name without the last _part, or whoever lists it. */
export function whose(skin) {
    for (const n of [skin, skin.replace(/_[^_]+$/, '')]) if (fs.existsSync(`${CREATURES}/${n}/creature.jsonc`) && manifest(n).skins?.[skin] !== undefined) return manifest(n);
    const m = manifests().find((c) => c.skins?.[skin] !== undefined);
    if (!m) throw new Error(`no creature wears a skin "${skin}"`);
    return m;
}
