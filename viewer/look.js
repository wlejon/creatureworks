// Pictures of one act at given moments, its controls hidden, from a given side.
//   bro-headless . viewer/look.js -- <creature> <out dir> <act (its first word)> <times, comma between> [turn about it (rad)] [nearer (times)]
// (aim: x,y,z to look aside of its middle by, m.)
const [id, out, word, times, turn, near, aim] = bro.app.argv, { orbitRotation } = await import("/kit/viewport3d.js");
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 12000) || globalThis.viewer?.failed) throw new Error(`LOOK FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { c } = viewer.picks.find((p) => p.c.id === id), act = Object.keys(c.acts).find((a) => a.startsWith(word));
viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, 'it is not made'); viewer.play(false);
for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
const { cam, vp } = viewer, step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } };
step(3); vp.reframe([...cam.pivot], cam.dist / Number(near ?? 1.25)); step(3);
if (turn) { cam.rot = orbitRotation(Number(turn), viewer.shown.tilt ?? -0.12); const [x, y, z, w] = cam.rot, d = cam.dist; cam.pos = [cam.pivot[0] + 2 * (x * z + w * y) * d, cam.pivot[1] + 2 * (y * z - w * x) * d, cam.pivot[2] + (1 - 2 * (x * x + y * y)) * d]; }
if (aim) { const d = aim.split(',').map(Number); for (const k of ['pivot', 'pos']) cam[k] = cam[k].map((v, e) => v + d[e]); }
for (const [k, t] of times.split(',').entries()) { viewer.seek(Number(t)); step(10); screenshot(`${out}/look_${String(k).padStart(2, '0')}.png`); const say = (v) => v.map((x) => x.toFixed(2)).join(', '); console.log(`LOOK ${t} s: from ${say(cam.pos)} at ${say(cam.pivot)}`); }
console.log('LOOK done');
