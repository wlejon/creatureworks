// Looks at each creature in the viewer: that it is made, how long a frame's work takes, and a picture of it at a few moments. Stops at the first that fails.
//   bro-headless . viewer/check.js -- <first creature> <out dir> [creatures, comma between] [shots each]
const [, out, only, shotArg] = bro.app.argv, SHOTS = Number(shotArg ?? 2), say = (s) => console.log(`CHECK ${s}`);
if (!out || !/[a-z]/i.test(out)) throw new Error(`CHECK FAIL: say where its pictures go (the second argument)${out ? `: "${out}" is a number, not a folder` : ''}`);
const until = (test, ms, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), ms) || globalThis.viewer?.failed) throw new Error(`CHECK FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 12000, 'nothing is shown');
const { viewer } = globalThis;
for (const { c } of viewer.picks) {
    if (only && !only.split(',').includes(c.id)) continue;
    for (const act of Object.keys(c.acts)) {
        viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.of === c && viewer.shown.act === act, 12000, `${c.name} ${act} is not made`);
        const spent = [], whole = []; let at = Date.now();
        for (let i = 0; i < 90; i++) { advanceTime(1000 / 60); flush(); spent.push(viewer.spent); const now = Date.now(); whole.push(now - at); at = now; }
        const last = whole.slice(45).sort((x, y) => x - y);
        say(`${c.name}, ${act}: a whole frame ${last[22]} ms, the longest of 45 ${last[44]}; its own script ${spent.slice(45).sort((x, y) => x - y)[22]} ms`);
        viewer.play(false);
        for (let k = 0; k < SHOTS; k++) { viewer.seek(viewer.shown.time * (k + 0.3) / SHOTS); for (let i = 0; i < 12; i++) { advanceTime(1000 / 60); flush(); } screenshot(`${out}/view_${c.id}_${act.split(' ')[0].toLowerCase()}_${k}.png`); }
        viewer.play(true);
    }
}
say('done');
