// Every creature's face, each as large as its picture, found by itself: where its head's own skin is, as it was worn.
//   bro-headless . viewer/faces.js -- <home> <out dir> <which: ids with commas, or -> <turn (rad; 0 before it, 1.5 its left side)> <nearer> <when: how far through its act, 0..1> [act's first words]
// (An act that was worked out and kept has to be shown: a creature that only walks is told, and left out.)
const fs = require('fs'), [home, out, which, turn = '0.7', near = '1', when = '0.3', word = ''] = bro.app.argv, { orbitRotation } = await import("/kit/viewport3d.js");
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 15000) || globalThis.viewer?.failed) throw new Error(`FACES FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { cam, vp } = viewer, seen = new Set(), wanted = which && which !== '-' ? which.split(',') : null, step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } };
const list = viewer.picks.map((p) => p.c).filter((c) => (!wanted || wanted.includes(c.id)) && !seen.has(c.id) && seen.add(c.id)); let k = 0;
/** The box its head's skin lies in, as it was made. */
function headOf(name) {
    const J = JSON.parse(fs.readFileSync(`${home}/viewer/worn/${name}.json`, 'utf8')), raw = fs.readFileSync(`${home}/viewer/worn/${name}.bin`), bytes = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), L = {}; let at = 0;
    for (const [n, [kind, long]] of Object.entries(J.lists)) { L[n] = new globalThis[kind](bytes, at, long); at += 4 * long; }
    const mine = J.bones.map(([b]) => /^(head|jaw|crown1|snout)$/.test(b)), P = L.place, lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
    // (One that is all pieces, with no skin over them, by its pieces.)
    for (const least of [0.5, -1]) if (!(hi[0] > lo[0])) for (let i = 0; i < J.count; i++) if (P[4 * i + 3] > least) { let w = 0; for (let e = 0; e < 4; e++) if (mine[L.bone[4 * i + e]]) w += L.weight[4 * i + e]; if (w > 0.6) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P[4 * i + a]); hi[a] = Math.max(hi[a], P[4 * i + a]); } }
    return hi[0] > lo[0] && { at: lo.map((v, a) => (v + hi[a]) / 2), size: hi.map((v, a) => v - lo[a]) };
}
for (const c of list) {
    const acts = Object.entries(c.acts).filter(([a, s]) => s[0] === 'course' && a.startsWith(word)).map(([a]) => a), act = acts[0]; if (!act) continue;
    viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, `${c.id} is not made`); viewer.play(false); for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
    const g = viewer.shown.cast?.[0]; if (!g?.names.includes('head') || !fs.existsSync(`${home}/viewer/worn/${g.breathes}.json`)) { console.log(`FACES - ${c.id}: no head to look at`); continue; }
    const found = headOf(g.breathes); if (!found) { console.log(`FACES - ${c.id}: its head's bone carries none of it (a head on a chain: look.sh)`); continue; }
    const { at, size } = found, t = Number(when) * viewer.shown.time, go = g.carried('head');
    viewer.seek(t); step(3); const { at: to, way } = go(t, at, [0, 0, 1]), d = 2.5 * Math.max(size[1], size[0], 0.75 * size[2]) / Number(near);
    vp.reframe([...to], d); step(2); cam.rot = orbitRotation(Math.atan2(way[0], way[2]) + Number(turn), -0.08); cam.pivot = [...to]; cam.dist = d;
    const [x, y, z, w] = cam.rot; cam.pos = [to[0] + 2 * (x * z + w * y) * d, to[1] + 2 * (y * z - w * x) * d, to[2] + (1 - 2 * (x * x + y * y)) * d];
    step(40); screenshot(`${out}/s_${String(k++).padStart(2, '0')}.png`); console.log(`FACES ${k} ${c.id} (${act} at ${t.toFixed(1)} s)`);
}
console.log('FACES done');
