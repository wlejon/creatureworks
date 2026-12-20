// Every creature from the same side, each as large as its picture: to weigh their shapes against each other.
//   bro-headless . viewer/survey.js -- <out dir> <turn (rad; 1.5 its side)> <nearer> <which: ids with commas, or -> [act's first word: the one that begins so, where there is one (Walk)]
const [out, turn, near, which, word = 'Walk'] = bro.app.argv, { orbitRotation } = await import("/kit/viewport3d.js");
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 15000) || globalThis.viewer?.failed) throw new Error(`SURVEY FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { cam, vp } = viewer, seen = new Set(), wanted = which && which !== '-' ? which.split(',') : null, step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } };
const list = viewer.picks.map((p) => p.c).filter((c) => (!wanted || wanted.includes(c.id)) && !seen.has(c.id) && seen.add(c.id)); let k = 0;
for (const c of list) {
    const acts = Object.keys(c.acts), act = acts.find((a) => a.startsWith(word)) ?? acts[0];
    viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, `${c.id} is not made`); viewer.play(false); for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
    // (Not walking it is looked at a third of the way through: one that comes out of the clouds is in them as it begins.)
    viewer.seek(act.startsWith(word) ? 0.4 : 0.35 * viewer.shown.time); step(3); vp.reframe([...cam.pivot], cam.dist / Number(near)); step(2);
    cam.rot = orbitRotation(Number(turn), -0.1); const [x, y, z, w] = cam.rot, d = cam.dist; cam.pos = [cam.pivot[0] + 2 * (x * z + w * y) * d, cam.pivot[1] + 2 * (y * z - w * x) * d, cam.pivot[2] + (1 - 2 * (x * x + y * y)) * d];
    step(8); screenshot(`${out}/s_${String(k++).padStart(2, '0')}.png`); console.log(`SURVEY ${k} ${c.id}: ${act}`);
}
console.log('SURVEY done');
