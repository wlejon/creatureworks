// Does anything trail behind what moves? Each frame as it was drawn in play, then the same moment with all of it stood still: what differs is what came late.
//   bro-headless . viewer/trail.js -- <creature> <out dir> <act (its first word)> <at (s)> [turn] [nearer] [aim x,y,z]        -> <out>/moving.png, still.png; prints how far they differ
// (Not by screenshot(): that draws the moment again, and whatever eases by the clock has then caught up.)
const [id, out, word, at, turn, near, aim, long, aa] = bro.app.argv, { orbitRotation } = await import("/kit/viewport3d.js"), fs = require('fs');
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 15000) || globalThis.viewer?.failed) throw new Error(`TRAIL FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { c } = viewer.picks.find((p) => p.c.id === id), act = Object.keys(c.acts).find((a) => a.startsWith(word));
viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, 'it is not made'); viewer.play(false); for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
const { cam, vp, scene } = viewer, step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } }, tilt = viewer.shown.tilt ?? -0.12, T = Number(at);
viewer.seek(T); step(3); vp.reframe([...cam.pivot], cam.dist / Number(near ?? 1)); step(3);
if (Number(turn)) { cam.rot = orbitRotation(Number(turn), tilt); const [x, y, z, w] = cam.rot, d = cam.dist; cam.pos = [cam.pivot[0] + 2 * (x * z + w * y) * d, cam.pivot[1] + 2 * (y * z - w * x) * d, cam.pivot[2] + (1 - 2 * (x * x + y * y)) * d]; }
if (aim && aim !== '-') { const d = aim.split(',').map(Number); for (const k of ['pivot', 'pos']) cam[k] = cam[k].map((v, a) => v + d[a]); }
if (aa) scene.setTemporalAA(true); /* (as a user may have set it for everything: what it is not told the way of goes soft as it moves) */ const run = Number(long ?? 24); viewer.seek(T - run / 60); step(90); /* (settled where it was put first) */ for (let k = run; k >= 0; k--) { viewer.seek(T - k / 60); step(1); }
const take = (name) => { const i = scene.toImageData(), p = Uint8Array.from(i.data); fs.writeFileSync(`${out}/${name}.rgba`, p); return { p, w: i.width, h: i.height }; };
const moving = take('moving'); step(60); const still = take('still'); let sum = 0, many = 0;
for (let i = 0; i < moving.p.length; i += 4) { const d = Math.abs(moving.p[i + 1] - still.p[i + 1]); sum += d; if (d > 12) many++; }
console.log(`TRAIL ${id} ${act} ${T}: ${(sum / (moving.p.length / 4)).toFixed(3)} of 255 on the whole, ${(100 * many / (moving.p.length / 4)).toFixed(2)}% of it more than 12; ${moving.w}x${moving.h}`);
