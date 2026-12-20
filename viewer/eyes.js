// What bro.eye makes of a creature's look at one moment of an act: how it is lit, its own colours, how rough it is, its light and dark.
//   bro-headless --width 1280 --height 800 --grant files . viewer/eyes.js -- <creature> <out.png> <act (its first word)> <at s>
const [id, out, word, at] = bro.app.argv, until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 12000) || globalThis.viewer?.failed) throw new Error(`EYES FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { c } = viewer.picks.find((p) => p.c.id === id), act = Object.keys(c.acts).find((a) => a.startsWith(word)), say = (k, v) => console.log(`EYES ${id} ${k}: ${JSON.stringify(v, (_, x) => (typeof x === 'number' ? Math.round(1000 * x) / 1000 : x))?.slice(0, 900)}`);
viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, 'it is not made'); viewer.play(false); viewer.seek(Number(at));
for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
for (let i = 0; i < 12; i++) { advanceTime(1000 / 60); flush(); }
const l = bro.eye.lookdev(viewer.scene, { path: out, sheetWidth: 1600, sheetHeight: 1000 });
say('look', { ...l, path: undefined });
const m = bro.eye.measure(undefined, { rows: 1, cols: 1 }); say('detail', { bands: m.detailBands, chroma: m.chromaMean, hues: m.hueEntropy, colours: m.dominantColors?.map((d) => `${d.hex} ${Math.round(100 * d.share)}%`) });
