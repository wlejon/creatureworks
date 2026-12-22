// Whether one that is steered goes where it is told, by the viewer's own ways: a click on the ground, a click with Shift, a button for each pose.
//   gpu 100 1280 720 viewer/steered.js <creature> <out dir>      out/steered_0.png ... ; stops at the first that fails
const [who, out] = bro.app.argv, fail = (s) => { throw new Error(`STEERED FAIL: ${s}`); }, until = (test, ms, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), ms) || globalThis.viewer?.failed) fail(what); };
until(() => globalThis.viewer?.shown, 12000, 'nothing is shown');
const { viewer } = globalThis, pick = viewer.picks.find(({ c }) => c.id === who) ?? fail(`no ${who}`), act = Object.keys(pick.c.acts).find((a) => pick.c.acts[a][0] === 'steered') ?? fail(`${who} has no act that is steered`);
viewer.show(pick.c, act); until(() => !viewer.waiting && viewer.shown.of === pick.c && viewer.shown.act === act, 12000, 'it is not made');
const stage = document.getElementById('stage'), box = stage.getBoundingClientRect(), scene = stage.getContext('scene'), run = (s) => { for (let i = 0; i < 60 * s; i++) { advanceTime(1000 / 60); flush(); } };
run(1); let shot = 0; const see = () => screenshot(`${out}/steered_${shot++}.png`), at = () => viewer.shown.middle(0); see();
for (const [dx, dz, shiftKey] of [[0.9, 0.5, false], [-0.8, 0.9, true]]) {
    const from = at(), to = [from[0] + dx, 0, from[2] + dz]; to[1] = viewer.shown.high(to[0], to[2]); const p = scene.projectLocal(...to), left = Math.hypot(dx, dz);
    stage.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: box.left + p.x, clientY: box.top + p.y, shiftKey, bubbles: true })); let t = 0; const off = () => Math.hypot(at()[0] - to[0], at()[2] - to[2]);
    while (t < 14 && off() > 0.2) { run(0.25); t += 0.25; if (t === 1.5) see(); } if (off() > 0.2) fail(`sent ${left.toFixed(2)} m${shiftKey ? ', hurrying' : ''}: still ${off().toFixed(2)} m off after ${t} s`); console.log(`STEERED ${left.toFixed(2)} m${shiftKey ? ', hurrying,' : ''} in ${t} s, ${off().toFixed(2)} m off`);
}
for (const b of document.querySelectorAll('#told button')) { b.click(); run(1.6); if (b.className !== 'on') fail(`${b.textContent} is not on`); see(); }
console.log('STEERED done');
