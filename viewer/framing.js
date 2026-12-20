// How every act is framed, as the viewer opens it: whether its head leaves the picture, how much of the picture it fills, whether its face is seen.
// Nothing is looked at: its bones are put through the eye.   bro-headless . viewer/framing.js -- <ids with commas, or -> [n-th part] [of how many]
// A line for an act: FRAME <id>, <act> | fills (the middle of it, the least, the most: the larger of its width and height against the picture's) | head out (% of the time) and the longest of it (from-to) | some of it out (%) | face seen (% of the time: turned to the eye, at all) | hidden (% of the time, and the longest of it: something stands before its face, a stone, another, its own hand)
// (Those of more than one: the first two, together for how much they fill, each for its head. An act without bones is left out, and said.)
const [which = '-', part = '0', of = '1'] = bro.app.argv, until = (p, what) => { if (!waitUntil(() => globalThis.viewer?.failed || p(), { timeoutMs: 40000 }) || globalThis.viewer?.failed) throw new Error(`FRAME FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { cam } = viewer, ids = which === '-' ? null : which.split(','), step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } }, EVERY = 0.25;
for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
const wide = innerWidth / innerHeight, tall = () => Math.tan(cam.fov * Math.PI / 360);
/** Where a point is in the picture: -1..1 across and up, and how far off. */
const seen = (p) => { const [x, y, z, w] = cam.rot, d = p.map((v, e) => v - cam.pos[e]), R = [[1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)], [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)], [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]], [a, b, c] = R.map((r) => r[0] * d[0] + r[1] * d[1] + r[2] * d[2]); return c < -1e-3 ? [a / -c / tall() / wide, b / -c / tall(), -c] : [9, 9, -c]; };
for (const [i, { c }] of viewer.picks.entries()) {
    if (i % +of !== +part || (ids && !ids.includes(c.id))) continue;
    for (const act of Object.keys(c.acts)) {
        viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act && viewer.shown.of === c, `${c.id}, ${act} is not made`); viewer.play(false); viewer.seek(0); step(2); const { cast, time, hears } = viewer.shown, own = hears?.at ?? ((t) => t);   /* (a part of an act: when in all of it that is) */
        if (!cast) { console.log(`FRAME ${c.id}, ${act} | no bones`); continue; }
        const who = cast.slice(0, 2).map((g) => ({ g, head: g.names.includes('head') && g.carried('head'), bones: g.names.map((b) => [g.carried(b), g.rest(b)]) })), fills = [], out = who.map(() => []), behind = who.map(() => []), faces = who.map(() => 0); let cut = 0, n = 0;
        for (let s = 0; s < time - 0.01; s += EVERY) {
            viewer.seek(s); step(1); n++; const t = own(s); let lo = [9, 9], hi = [-9, -9], gone = false;
            for (const [k, { g, head, bones }] of who.entries()) {
                for (const [at, rest] of bones) { const [x, y] = seen(at(t, rest).at); lo = [Math.min(lo[0], x), Math.min(lo[1], y)]; hi = [Math.max(hi[0], x), Math.max(hi[1], y)]; gone ||= Math.max(Math.abs(x), Math.abs(y)) > 1; }
                if (!head || !g.tip) continue; const root = head(t, g.rest('head')).at, nose = head(t, g.tip).at, a = seen(root), b = seen(nose), to = nose.map((v, e) => v - root[e]), eye = cam.pos.map((v, e) => v - root[e]), l = Math.hypot(...to) * Math.hypot(...eye);
                if ([a, b].some((q) => Math.max(Math.abs(q[0]), Math.abs(q[1])) > 1)) out[k].push(t); if (to.reduce((s, v, e) => s + v * eye[e], 0) / l > -0.17) faces[k]++;
                // (Rays to its brow, its face and the end of its nose: what two of them meet well before that stands in the way.)
                { const d = [0, 0.5, 1].flatMap((u) => { const q = root.map((v, e) => v + u * to[e] - cam.pos[e]), l = Math.hypot(...q); return q.map((v) => v / l); }), short = Math.hypot(...eye) - 1.4 * Math.hypot(...to); if (short > 0.05) { const hit = viewer.scene.raycastBatch(Float32Array.from([...cam.pos, ...cam.pos, ...cam.pos]), Float32Array.from(d), short); if ([0, 9, 18].filter((o) => hit[o] > 0.02).length > 1) behind[k].push(t); } }
            }
            fills.push(Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2); if (gone) cut++;
        }
        fills.sort((a, b) => a - b); const pc = (v) => `${Math.round(100 * v)}%`, longest = (a) => { let best = [0, 0], s = 0; for (let k = 1; k <= a.length; k++) if (k === a.length || a[k] - a[k - 1] > 1.5 * EVERY) { if (a[k - 1] - a[s] >= best[1] - best[0]) best = [a[s], a[k - 1]]; s = k; } return a.length ? ` (${best.map((v) => v.toFixed(1)).join('-')})` : ''; };
        console.log(`FRAME ${c.id}, ${act} | ${pc(fills[n >> 1])} ${pc(fills[0])} ${pc(fills[n - 1])} | ${out.map((a) => pc(a.length / n) + longest(a)).join(', ')} | ${pc(cut / n)} | ${faces.map((f) => pc(f / n)).join(', ')} | ${behind.map((a) => pc(a.length / n) + longest(a)).join(', ')}`);
    }
}
console.log('FRAME done');
