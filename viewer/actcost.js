// What one act costs a frame on the GPU, its drawing and its kernels, with temporal antialiasing and reflections on as a user may have them.
//   bro-headless --width 2560 --height 1440 . viewer/actcost.js -- <creature> <act (its first word)> [from (s)]
const [id, word, from = '2'] = bro.app.argv, until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 15000) || globalThis.viewer?.failed) throw new Error(`COST FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { c } = viewer.picks.find((p) => p.c.id === id), act = Object.keys(c.acts).find((a) => a.startsWith(word)); if (!act) throw new Error(`COST FAIL: ${id} has no act "${word}": ${Object.keys(c.acts).join('; ')}`);
viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, 'it is not made'); viewer.play(false);
viewer.scene.setTemporalAA(true); viewer.scene.setSSR({ enabled: true });
viewer.seek(Number(from)); for (let i = 0; i < 20; i++) { advanceTime(1000 / 60); flush(); }
perf.settle({ maxFrames: 2000 });
const m = perf.measure({ frames: 120, warm: 20, step: (i) => viewer.seek(Number(from) + i / 60), stepMs: 1000 / 60, kernels: true }), mid = (v) => (typeof v === 'number' ? v : v?.mean ?? v?.median ?? v?.p50 ?? NaN);
console.log(`COST ${id} ${act}: drawn ${mid(m.gpu).toFixed(2)} ms, carried ${mid(m.kernels).toFixed(2)} ms, all ${mid(m.total).toFixed(2)} ms a frame`);
