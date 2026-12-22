// Every act of every creature in the viewer is opened, and drawn at three times: whatever does not open, or complains, is told.  bro-headless . viewer/checkall.js -- [nth part] [of how many]
//   (To be run after anything that many share is changed: solid.js, furred.js, mane.js, act.js, ... A file written over is found here.)
const [part = '0', of = '1'] = bro.app.argv, say = (s) => console.log(`ALL ${s}`), until = (p) => waitUntil(p, { timeoutMs: 40000 });
if (!until(() => globalThis.viewer?.failed || globalThis.viewer?.shown)) throw new Error('ALL FAIL: no viewer');
const { picks } = viewer; viewer.play(false); let n = 0, wrong = 0, seen = null; const was = console.error; console.error = (...a) => { seen ??= a.join(' '); was(...a); };
/** (The sound of each one's first act that is not steered too, as the viewer itself makes it: it comes, and is not silence. Of every act, judge/workheard.js.) */
const hear = () => { const { sound } = viewer, before = made; if (!until(() => sound.failed || sound.state.made > before)) throw new Error('no sound comes'); made = sound.state.made; if (sound.failed) throw new Error(`its sound failed: ${sound.failed}`); if (sound.state.peak < 0.001) throw new Error('its sound is silence'); };
let made = viewer.sound.state.made;
for (const [i, { c }] of picks.entries()) {
    if (i % +of !== +part) continue;
    const acts = Object.keys(c.acts ?? {}).length ? Object.keys(c.acts) : c.does ?? [];
    if (!acts.length) { say(`${c.id}: its acts are not found: ${Object.keys(c)}`); wrong++; continue; }
    for (const act of acts) {
        n++; seen = null; made = viewer.sound.state.made;
        try { viewer.show(c, act); if (!until(() => viewer.failed || (!viewer.waiting && viewer.shown?.of === c && viewer.shown.act === act))) throw new Error('it does not open'); if (viewer.failed) throw new Error(`failed: ${viewer.failed}`); for (const u of [0.1, 0.5, 0.9]) { viewer.seek(u * viewer.shown.time); advanceTime(1000 / 60); flush(); } if (seen) throw new Error(seen); if (act === acts.find((a) => c.acts?.[a]?.[0] !== 'steered')) hear(); }
        catch (e) { wrong++; say(`FAIL ${c.id}, ${act}: ${String(e?.message ?? e).slice(0, 200)}`); }
    }
}
say(`${n} acts of ${picks.length} creatures (part ${part} of ${of}): ${wrong ? `${wrong} FAILED` : 'all open'}`);
