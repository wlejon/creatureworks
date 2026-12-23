// Has what is heard in an act, beside the viewer (a worker): { id, name, how } -> { id, ... } as sound/world.js's sourcesOf() has it, or { id, failed }. One that was made before is read back (soundkept.js).
// One that was not comes twice: first its place alone (part: true), which is there soon, then all of it. Only what was asked for last is made: what is on its way when another is asked for is dropped.
import { soundKept } from './soundkept.js';
let last = 0; const send = (id, s, more) => self.postMessage({ id, ...more, ...s }, [...new Set([s.place.left, s.place.right, ...(s.clips ?? []), ...(s.echo ? [s.echo.left, s.echo.right] : [])].map((a) => a.buffer))]);
self.onmessage = async ({ data: { id, name, how } }) => {
    last = id; if (!name) return;   // (the viewer has it already: what was being made is not wanted)
    await new Promise((done) => { setTimeout(done, 0); }); if (id !== last) return;   // (others may have been asked for while the one before was being made)
    try {
        const kept = soundKept(name, how), had = kept.read(); if (had) return send(id, had);
        // (What makes sound is a great deal of code: it is not loaded until something is to be made. Two ${}: or it would be, with this.)
        const { sourcesOf } = await import(`../${'sound'}/${'world'}.js`), s = await sourcesOf(name, { ...how, goesOn: () => id === last, placed: (p) => send(id, p, { part: true }) }); if (!s) return;
        kept.write(s); send(id, s);
    } catch (e) { console.log(`SOUND ${name}: ${e.stack ?? e}`); self.postMessage({ id, failed: `${e.message}` }); }
};
