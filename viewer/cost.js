// What a frame of a creature costs, with parts of it left out:  bro-headless . viewer/cost.js -- <creature>
const until = (test) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 12000) || viewer.failed) throw new Error('COST FAIL'); };
until(() => globalThis.viewer?.shown);
const { scene } = viewer, act = Object.keys(viewer.shown.of.acts).at(-1); viewer.show(viewer.shown.of, act); until(() => !viewer.waiting && viewer.shown.act === act);
const frames = (n, f) => { const o = []; for (let i = 0; i < n; i++) { const t = Date.now(); f(i); o.push(Date.now() - t); } return o; };
const tell = (what, o) => console.log(`COST ${what}: ${(o.reduce((a, b) => a + b) / o.length).toFixed(2)} ms, the longest ${Math.max(...o)}`);
const frame = () => { advanceTime(1000 / 60); flush(); };
frames(60, frame); tell('a whole frame', frames(120, frame));
tell('its pose alone', frames(120, (i) => viewer.shown.draw(i / 60, 1 / 60)));
viewer.play(false); const draw = viewer.shown.draw; viewer.shown.draw = () => {}; frames(20, frame); tell('drawn, not posed', frames(120, frame));
const kids = []; const walk = (n) => { for (const k of n.children ?? []) { kids.push(k); walk(k); } }; walk(scene.root ?? scene);
for (const name of ['wing1', 'wing-1']) { const k = scene.find?.(name) ?? kids.find((q) => q.name === name); if (k) k.visible = false; else console.log(`COST no ${name}`); }
frames(20, frame); tell('and no wings drawn', frames(120, frame));
viewer.shown.draw = draw; viewer.play(true); frames(20, frame); tell('posed, no wings drawn', frames(120, frame));
console.log('COST done');
