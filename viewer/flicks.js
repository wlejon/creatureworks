// What blinks: a shadow that comes and goes, two surfaces fighting for the same place, a leaf that pops. None of it is in any still.
//   bro-headless . viewer/flicks.js -- <ids with commas, or -> <out dir> [act's first words, or -] [moments, 8] [turn] [nearer] [only at s]
// The act is gone through very slowly (1/4000 s a picture), so that nothing on it, nor the ground under a gallop, moves a pixel between one picture and the next. A place that is light, dark, light over
// three of them is then no motion: it blinked. Told: how much of the picture did at the worst moment, when, and where; and, as flicks.sh draws it, those three side by side.
const [which, out, word, many = '8', turn, near, only] = bro.app.argv.map((a) => a === '-' ? undefined : a),{ orbitRotation } = await import("/kit/viewport3d.js"), fs = require('fs');
const until = (test, what) => { if (!waitUntil(() => globalThis.viewer?.failed || test(), 15000) || globalThis.viewer?.failed) throw new Error(`FLICKS FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { cam, vp, scene } = viewer, wanted = which?.split(','), seen = new Set(), frame = () => { advanceTime(1000 / 60); flush(); };
scene.setTemporalAA(true); scene.setSSR({ enabled: true });   // as a window has them
const SLOW = 1 / 4000, WARM = 14, TAKEN = 8, BLINK = 18, TILE = 16, HALF = 48; let k = 0;
const picture = () => { const { data, width, height } = scene.toImageData(), L = new Float32Array(width * height); for (let i = 0; i < L.length; i++) L[i] = 0.3 * data[4 * i] + 0.59 * data[4 * i + 1] + 0.11 * data[4 * i + 2]; return { data, L, width, height }; };
// (Wings so quick that they go by pixels even so: how much slower again.)
const FAST = { bee: 60, dragonfly: 20, butterfly: 10, hummingbird: 20 };
/** Three pictures, the part about a place cut out of each, side by side, as a .ppm. */
const three = (P, x, y, path) => {
    const W = P[0].width, H = P[0].height, x0 = Math.max(0, Math.min(W - 2 * HALF, x - HALF)), y0 = Math.max(0, Math.min(H - 2 * HALF, y - HALF)), w = 6 * HALF, head = new TextEncoder().encode(`P6\n${w} ${2 * HALF}\n255\n`), all = new Uint8Array(head.length + 3 * w * 2 * HALF); all.set(head);
    for (const [n, p] of P.entries()) for (let j = 0; j < 2 * HALF; j++) for (let i = 0; i < 2 * HALF; i++) for (let c = 0; c < 3; c++) all[head.length + 3 * (j * w + n * 2 * HALF + i) + c] = p.data[4 * ((y0 + j) * W + x0 + i) + c];
    fs.writeFileSync(path, all);
};
for (const { c } of viewer.picks) {
    if ((wanted && !wanted.includes(c.id)) || seen.has(c.id)) continue; seen.add(c.id);
    for (const act of Object.keys(c.acts)) {
        if (word && word !== '-' && !act.startsWith(word)) continue;
        viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act, `${c.id}, ${act} is not made`); viewer.play(false); for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
        for (let i = 0; i < 3; i++) frame(); if (near) vp.reframe([...cam.pivot], cam.dist / Number(near)); for (let i = 0; i < 3; i++) frame();
        if (turn) { cam.rot = orbitRotation(Number(turn), viewer.shown.tilt ?? -0.12); const [x, y, z, w] = cam.rot, d = cam.dist; cam.pos = [cam.pivot[0] + 2 * (x * z + w * y) * d, cam.pivot[1] + 2 * (y * z - w * x) * d, cam.pivot[2] + (1 - 2 * (x * x + y * y)) * d]; }
        let worst = { share: -1 }; const N = only ? 1 : Number(many), shares = [];
        for (let m = 0; m < N; m++) {
            let t = only ? Number(only) : viewer.shown.time * (m + 0.5) / N; const step = () => { t += SLOW / (FAST[c.id] ?? 1); viewer.seek(t); frame(); }; const from = t;
            for (let i = 0; i < WARM; i++) step(); const P = []; for (let i = 0; i < TAKEN; i++) { step(); P.push(picture()); }
            if (P[0].L.every((v) => v < 8)) throw new Error(`FLICKS FAIL: ${c.id}, ${act} is all black at ${t.toFixed(2)} s`);
            const { width: W, height: H } = P[0], A = Math.ceil(W / TILE), tiles = new Uint32Array(A * Math.ceil(H / TILE)), at = new Uint8Array(tiles.length); let sum = 0;
            for (let i = 0; i < W * H; i++) { let most = 0, when = 0; for (let f = 1; f + 1 < TAKEN; f++) { const a = P[f - 1].L[i], b = P[f].L[i], d = P[f + 1].L[i], v = Math.min(Math.abs(b - a), Math.abs(b - d)) - Math.abs(a - d); if (v > most) { most = v; when = f; } } if (most > BLINK) { sum++; const q = Math.floor(Math.floor(i / W) / TILE) * A + Math.floor((i % W) / TILE); tiles[q]++; at[q] = when; } }
            const q = tiles.reduce((b, v, i) => v > tiles[b] ? i : b, 0), share = 1e4 * sum / (W * H); shares.push(share);
            if (share > worst.share) { const f = Math.max(1, at[q]); worst = { share, from, x: (q % A + 0.5) * TILE, y: (Math.floor(q / A) + 0.5) * TILE, tile: tiles[q], P: [P[f - 1], P[f], P[f + 1]] }; }
        }
        three(worst.P, worst.x, worst.y, `${out}/f_${String(k++).padStart(2, '0')}.ppm`);
        console.log(`FLICKS ${worst.share.toFixed(1).padStart(6)} of 10000 blink ${c.id}, ${act}: at ${worst.from.toFixed(2)}, most at ${worst.x | 0}, ${worst.y | 0} (${worst.tile} of ${TILE * TILE} there); each moment ${shares.map((v) => v.toFixed(0)).join(' ')}`);
    }
}
console.log('FLICKS done');
