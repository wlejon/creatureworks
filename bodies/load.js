// A creature's own body and coat, loaded from its folder when first asked for:
//   await bodyOf(name) -> its body.js's make(cell, real)       await coatOf(name) -> its coat.js's coat, or its family's (coats.js)
// (Its path has two ${}: such an import() is answered when it is called, so ten thousand creatures are
// not all compiled into every tool that might load one.)
import { coatFrom } from "./coats.js";
import { looksOf } from "../lib/look/looks.js";
const fs = require('fs');
const HOME = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, '');
const own = async (name, file) => (fs.existsSync(`${HOME}/creatures/${name}/${file}`) ? import(`../creatures/${name}/${file}`) : null);

/** How creature `name`'s body is made: its body.js's make(cell, real) (`real`: in its own coat's colours, not clay). */
export async function bodyOf(name) {
    const m = await own(name, 'body.js');
    if (!m?.make) throw new Error(`creatures/${name}/body.js does not make a body (export make(cell, real))`);
    return m.make;
}
/** What creature `name` is covered in: its coat.js's coat, or, if it has none, one made from its looks (its family's, under its own). */
export async function coatOf(name) {
    const m = await own(name, 'coat.js');
    if (m && !m.coat) throw new Error(`creatures/${name}/coat.js does not say what it is covered in (export coat)`);
    return m?.coat ?? coatFrom(looksOf(name).coat);
}
