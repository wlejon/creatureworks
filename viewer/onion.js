// A stretch of an act in one picture: the eye stands still, and each moment is laid over the ones before it, which are paler. How far it goes, how it speeds up, what moves and what does not.
//   bro-headless . viewer/onion.js -- <creature> <out dir> <act (its first word)> <from (s)> <to (s)> [how many] [turn] [nearer] [apart: each moment shifted so much of the picture's width to the side: for an act done on the spot]
const [id, out, word, from, to, count = '8', turn = '1.5', near = '1', apart = '0'] = bro.app.argv, { orbitRotation } = await import("/kit/viewport3d.js"), fs = require('fs');
const began = Date.now(), took = []; const lap = (what) => took.push(`${what} ${((Date.now() - began) / 1000).toFixed(1)}`);
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 15000) || globalThis.viewer?.failed) throw new Error(`ONION FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { c } = viewer.picks.find((p) => p.c.id === id), act = Object.keys(c.acts).find((a) => a.startsWith(word)); if (!act) throw new Error(`ONION FAIL: no act begins with ${word}: ${Object.keys(c.acts).join(', ')}`);
viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, 'it is not made'); viewer.play(false); for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
lap('made'); const { cam, vp, scene } = viewer, step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } }, N = Number(count), T = Array.from({ length: N }, (_, i) => Number(from) + (Number(to) - Number(from)) * i / Math.max(1, N - 1));
// Where it is all along, and an eye that has the whole of that in sight.
let chest = null; try { const f = viewer.shown.carried?.('chest'); if (f) { f(0, [0, 0, 0]); chest = f; } } catch { /* (not one that was kept) */ }
step(3); const size = cam.dist, spots = []; for (const t of T) { viewer.seek(t); step(2); const p = chest ? chest(t, [0, 0.8, 0]).at : [...cam.pivot]; if (p.every(Number.isFinite)) spots.push(p); }
const low = [0, 1, 2].map((e) => Math.min(...spots.map((p) => p[e]))), high = [0, 1, 2].map((e) => Math.max(...spots.map((p) => p[e]))), mid = low.map((v, e) => (v + high[e]) / 2), wide = Math.hypot(...high.map((v, e) => v - low[e])), dist = (size * (Number(apart) ? Math.max(1, 0.8 / Number(apart)) : 1) + 1.1 * wide) / Number(near);
const hold = () => { cam.dist = dist; cam.pivot = [...mid]; const r = cam.rot = orbitRotation(Number(turn), -0.1), [x, y, z, w] = r; cam.pos = [mid[0] + 2 * (x * z + w * y) * dist, mid[1] + 2 * (y * z - w * x) * dist, mid[2] + (1 - 2 * (x * x + y * y)) * dist]; };
lap('found'); const shots = []; let W = 0, H = 0; for (const t of T) { viewer.seek(t); step(6); hold(); step(3); const i = scene.toImageData(); W = i.width; H = i.height; shots.push(Uint8Array.from(i.data)); } lap('drawn');
// What is there in most of them is behind it; what is not, is it. (`apart`: there it is never gone from where it stands, so each has a picture's slice to itself.)
const shift = Math.round(Number(apart) * W), wideOut = W + shift * (N - 1), pic = new Uint8Array(4 * wideOut * H);
if (shift) { const x0 = Math.round((W - shift) / 2); const total = shift * N, o = new Uint8Array(4 * total * H); for (let k = 0; k < N; k++) for (let y = 0; y < H; y++) o.set(shots[k].subarray(4 * (y * W + x0), 4 * (y * W + x0 + shift)), 4 * (y * total + k * shift)); fs.writeFileSync(`${out}/onion.rgba`, o); console.log(`ONION ${id} ${act}: ${N} from ${from} to ${to} s; ${total}x${H}`); }
else {
    // (In functions of their own: millions of places, and a module's own top level goes through them some twenty times slower.)
    const between = (all, n, size) => { const mid = new Uint8Array(size), v = new Uint8Array(n), h = n >> 1; for (let i = 0; i < size; i++) { for (let k = 0; k < n; k++) { const c = all[k * size + i]; let j = k; while (j > 0 && v[j - 1] > c) { v[j] = v[j - 1]; j--; } v[j] = c; } mid[i] = v[h]; } return mid; };
    const lay = (pic, back, s, a) => { for (let i = 0; i < pic.length; i += 4) { const x = s[i] - back[i], y = s[i + 1] - back[i + 1], z = s[i + 2] - back[i + 2]; if (Math.abs(x) + Math.abs(y) + Math.abs(z) > 40) { pic[i] = back[i] + x * a; pic[i + 1] = back[i + 1] + y * a; pic[i + 2] = back[i + 2] + z * a; } } };
    const size = 4 * W * H, all = new Uint8Array(N * size); shots.forEach((s, k) => all.set(s, k * size)); const back = between(all, N, size); pic.set(back); shots.forEach((s, k) => lay(pic, back, s, 0.5 + 0.5 * (k + 1) / N));
    lap('laid'); fs.writeFileSync(`${out}/onion.rgba`, pic); console.log(`ONION (${took.join(', ')} s)`); console.log(`ONION ${id} ${act}: ${N} from ${from} to ${to} s, goes ${wide.toFixed(1)} m; ${W}x${H}`);
}
