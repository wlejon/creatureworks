// An act as it is played, frame after frame, its camera following as it does: what pops, blinks or slides is seen here, and not in look.js's stills, which have settled.
//   bro-headless . viewer/frames.js -- <creature> <out dir> <act (its first word)> <from (s)> <how many> [turn (rad)] [nearer (times)] [aim x,y,z] [still: 1, the act stands still and the camera goes round]
const [id, out, word, from, many, turn, near, aim, still] = bro.app.argv, { orbitRotation } = await import("/kit/viewport3d.js");
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 15000) || globalThis.viewer?.failed) throw new Error(`LOOK FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { c } = viewer.picks.find((p) => p.c.id === id), act = Object.keys(c.acts).find((a) => a.startsWith(word));
viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, 'it is not made'); viewer.play(false); for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
const { cam, vp } = viewer, step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } }, tilt = viewer.shown.tilt ?? -0.12;
const round = (a) => { cam.rot = orbitRotation(a, tilt); const [x, y, z, w] = cam.rot, d = cam.dist; cam.pos = [cam.pivot[0] + 2 * (x * z + w * y) * d, cam.pivot[1] + 2 * (y * z - w * x) * d, cam.pivot[2] + (1 - 2 * (x * x + y * y)) * d]; };
viewer.seek(Number(from)); step(3); vp.reframe([...cam.pivot], cam.dist / Number(near ?? 1)); step(3); if (Number(turn)) round(Number(turn)); if (aim && aim !== '-') { const d = aim.split(',').map(Number); for (const k of ['pivot', 'pos']) cam[k] = cam[k].map((v, e) => v + d[e]); }
step(20); const t0 = Number(from);
for (let k = 0; k < Number(many); k++) { if (still) round(Number(turn) + 0.004 * k); else viewer.seek(t0 + k / 60); step(1); screenshot(`${out}/f_${String(k).padStart(3, '0')}.png`); }
// (The last one again, stood still: what differs is what moving does to the picture, and not what the act does.)
viewer.play(false); for (const n of [1, 2, 4, 30]) { step(n); screenshot(`${out}/still_${String(n).padStart(2, '0')}.png`); const s = viewer.scene.stats ?? {}; console.log(`LOOK ${n} on: moving ${JSON.stringify(s.shadowMoving)?.slice(0, 200)} drawn ${s.shadowPagesDrawn} wanted ${s.shadowPagesWanted}`); }
console.log(`LOOK done at ${viewer.t?.toFixed?.(2) ?? '?'}`);
