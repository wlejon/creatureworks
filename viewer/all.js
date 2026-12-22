// A picture of every creature in the viewer, its controls hidden, each at one moment of its first act: what there is, at a glance.
//   gpu 110 960 600 viewer/all.js <out dir> <part> <parts> [creatures, comma between] [how far through its act, 0..1]      out/all_<nn>_<creature>.png     (tools/all.sh lays them side by side)
const [out, part, parts, only, share = '0.4'] = bro.app.argv, until = (test, ms) => waitUntil(() => globalThis.viewer?.failed || test(), ms) && !globalThis.viewer?.failed;
if (!until(() => globalThis.viewer?.shown, 12000)) throw new Error('ALL FAIL: nothing is shown');
const { viewer } = globalThis, picks = viewer.picks.map((p, i) => [p.c, i]).filter(([c, i]) => (only ? only.split(',').includes(c.id) : true) && i % +parts === +part);
for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
for (const [c, i] of picks) {
    const act = Object.keys(c.acts).find((a) => c.acts[a][0] !== 'steered') ?? Object.keys(c.acts)[0]; viewer.show(c, act);
    if (!until(() => !viewer.waiting && viewer.shown.of === c && viewer.shown.act === act, 15000)) { console.log(`ALL FAIL: ${c.id} ${act} is not made`); continue; }
    viewer.play(false); viewer.seek(viewer.shown.time * +share); for (let k = 0; k < 12; k++) { advanceTime(1000 / 60); flush(); }
    screenshot(`${out}/all_${String(i).padStart(2, '0')}_${c.id}.png`); console.log(`ALL ${i} ${c.id} (${c.name}): ${act}`);
}
