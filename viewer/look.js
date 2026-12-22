// Pictures of acts at given moments, the viewer's controls hidden, from given sides.
//   bro-headless . viewer/look.js -- <creature> <out dir> <act (its first word)> <times, comma between> [turn about it (rad)] [nearer (times)] [aim] [+ <creature> <act> <times> ...]...
// (aim: x,y,z to look aside of its middle by, m.)
// (No act: its first. No times: nine, evenly through it.)
// (+: another look, in the same run: look_<which look>_<which time>.png. One that cannot be made says so, and the rest go on.)
const [one, out, ...rest] = bro.app.argv, { orbitRotation } = await import("/kit/viewport3d.js"), looks = [[one]], first = (l) => looks.findIndex((k) => k[0] === l[0] && k[1] === l[1]); for (const a of rest) if (a === '+') looks.push([]); else looks.at(-1).push(a);
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 12000) || globalThis.viewer?.failed) throw new Error(`LOOK FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { cam, vp } = viewer, step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } };
for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
/** Where its camera is, to be put back: each look begins from where the viewer itself would stand. */
const camera = () => ({ pivot: [...cam.pivot], pos: [...cam.pos], rot: [...cam.rot], dist: cam.dist }); let home = null;
function look([id, word = '', asked, turn, near, aim], name) {
    const c = viewer.picks.find((p) => p.c.id === id)?.c; if (!c) throw new Error(`LOOK FAIL: no creature ${id}`); const act = Object.keys(c.acts).find((a) => a.startsWith(word)); if (!act) throw new Error(`LOOK FAIL: no act begins with ${word}: ${Object.keys(c.acts).join(', ')}`);
    // (An act that is there already is not made again: some take half a minute. The camera goes with what it looks at, so the one shown goes back to where it began before the camera does.)
    if (home) { viewer.seek(0); step(2); Object.assign(cam, home); } if (viewer.waiting || viewer.shown.of !== c || viewer.shown.act !== act) viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.of === c && viewer.shown.act === act, 'it is not made'); viewer.play(false); const times = asked || Array.from({ length: 9 }, (_, i) => (viewer.shown.time * (i + 0.5) / 9).toFixed(2)).join(',');
    viewer.seek(0); step(3); home = camera(); vp.reframe([...cam.pivot], cam.dist / Number(near ?? 1.25)); step(3);
    if (turn) { cam.rot = orbitRotation(Number(turn), viewer.shown.tilt ?? -0.12); const [x, y, z, w] = cam.rot, d = cam.dist; cam.pos = [cam.pivot[0] + 2 * (x * z + w * y) * d, cam.pivot[1] + 2 * (y * z - w * x) * d, cam.pivot[2] + (1 - 2 * (x * x + y * y)) * d]; }
    // (aim: @<bone>:x,y,z, a place on it as it was made: that is looked at, wherever it goes, from `nearer` metres off, `turn` round from before it, as that bone heads. In an act that was worked out and kept, only.)
    const bone = aim?.startsWith('@') && aim.slice(1).split(':'), goes = bone && viewer.shown.carried(bone[0]), by = bone && bone[1].split(',').map(Number);
    const follow = (s) => {
        const { at: to, way } = goes(s, by, [0, 0, 1]), d = Number(near ?? 1.5); cam.dist = d; cam.rot = orbitRotation(Math.atan2(way[0], way[2]) + Number(turn || 0), -0.1); cam.pivot = [...to];
        const [x, y, z, w] = cam.rot; cam.pos = [to[0] + 2 * (x * z + w * y) * d, to[1] + 2 * (y * z - w * x) * d, to[2] + (1 - 2 * (x * x + y * y)) * d];
    };
    if (aim && !bone) { const d = aim.split(',').map(Number); for (const k of ['pivot', 'pos']) cam[k] = cam[k].map((v, e) => v + d[e]); }
    for (const [k, t] of times.split(',').entries()) { viewer.seek(Number(t)); step(10); if (bone) { follow(Number(t)); step(2); } screenshot(`${out}/look_${name}${String(k).padStart(2, '0')}.png`); const say = (v) => v.map((x) => x.toFixed(2)).join(', '); console.log(`LOOK ${t} s: from ${say(cam.pos)} at ${say(cam.pivot)}`); }
}
if (looks.length === 1) look(looks[0], ''); else for (const [i, l] of [...looks.entries()].sort(([, a], [, b]) => first(a) - first(b)) /* (those of one act one after another) */) try { look(l, `${String(i).padStart(2, '0')}_`); } catch (e) { console.log(`LOOK FAIL ${l.join(' ')}: ${e.message}`); }
console.log('LOOK done');
