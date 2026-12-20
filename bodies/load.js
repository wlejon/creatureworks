// A creature's own body and coat, loaded from its folder when first asked for:
//   await bodyOf(name) -> its body.js's make(cell, real)       await coatOf(name) -> its coat.js's coat
// (No file in a creature's folder may import this one, even through another: bronze cannot yet load a
// module by import() that imports, however far back, the module the import() is written in.)
const fs = require('fs');
const HOME = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, '');
const own = async (name, file) => (fs.existsSync(`${HOME}/creatures/${name}/${file}`) ? import(`../creatures/${name}/${file}`) : null);

/** How creature `name`'s body is made: its body.js's make(cell, real) (`real`: in its own coat's colours, not clay). */
export async function bodyOf(name) {
    const m = await own(name, 'body.js');
    if (!m?.make) throw new Error(`creatures/${name}/body.js does not make a body (export make(cell, real))`);
    return m.make;
}
/** What creature `name` is covered in: its coat.js's coat. */
export async function coatOf(name) {
    const m = await own(name, 'coat.js');
    if (!m?.coat) throw new Error(`creatures/${name}/coat.js does not say what it is covered in (export coat)`);
    return m.coat;
}
