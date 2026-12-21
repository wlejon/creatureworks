// How deep a creature's coat is: its photograph's outline against the outline of a drawing of it with its coat taken away, made to lie over it
// (the same pose, framing and size, on the same plain ground). Column by column along it: where its coat's top and its body's top are, and its bottoms.
//   bro-headless --no-gpu --grant files <app> pictures/under.js -- <coated.png> <bare.png> <out.json> <BiRefNet's .safetensors> [every: px, 8] [rows below this are its legs: px]
// -> out.json { every, columns: [[x, coat top, body top, coat bottom, body bottom], ...] (px, -1 where nothing is), deep: { top, bottom } (its middling
// depth, px), within: how much of the body lies inside the coat }
const fs = require('fs'), [coated, bare, out, weights, every = '8', legs = '1e9'] = bro.app.argv, say = (s) => console.log(`UNDER ${s}`), E = Number(every), L = Number(legs);
/** Where it is: what BiRefNet (bro.vision's matting) cuts out of its ground, at half or more of its cover. A painted ground is not plain (it darkens to
 * its edges, and sweeps up from the floor), so it is never told by its colour. */
const matting = bro.vision.loadBirefnet(weights, { device: 'gpu', modelSize: 1024 });
function shape(file) {
    const cut = matting.removeBackground(file), { width: W, height: H, alpha } = cut;
    const on = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) on[i] = alpha[i] > 0.5 ? 1 : 0;
    // (Specks gone: kept only where most of its neighbours are too.)
    const kept = new Uint8Array(W * H); for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { let n = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) n += on[(y + j) * W + x + i]; kept[y * W + x] = n > 15 ? 1 : 0; }
    return { W, H, on: kept };
}
const A = shape(coated), B = shape(bare); if (A.W !== B.W || A.H !== B.H) throw new Error(`UNDER FAIL: ${A.W}x${A.H} and ${B.W}x${B.H} are not the same size`);
const { W, H } = A, span = (s, x) => { let t = -1, b = -1; for (let y = 0; y < Math.min(H, L); y++) if (s.on[y * W + x]) { if (t < 0) t = y; b = y; } return [t, b]; };
const columns = []; let both = 0, body = 0;
for (let x = 0; x < W; x += E) { const [ct, cb] = span(A, x), [bt, bb] = span(B, x); if (ct >= 0 || bt >= 0) columns.push([x, ct, bt, cb, bb]); }
for (let i = 0; i < W * H; i++) if (B.on[i]) { body++; if (A.on[i]) both++; }
const mid = (v) => { const s = v.filter((d) => Number.isFinite(d)).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
const deep = { top: mid(columns.map(([, ct, bt]) => (ct >= 0 && bt >= 0 ? bt - ct : NaN))), bottom: mid(columns.map(([, , , cb, bb]) => (cb >= 0 && bb >= 0 ? cb - bb : NaN))) };
// (Beside it, the two outlines as a picture: its coat grey, its body red, where they are both, pale.)
const px = new Uint8Array(4 * W * H); for (let i = 0; i < W * H; i++) { const a = A.on[i], c = B.on[i]; px.set(a && c ? [235, 200, 190, 255] : c ? [220, 30, 30, 255] : a ? [110, 110, 110, 255] : [0, 0, 0, 255], 4 * i); }
bro.image.encodePngFile(out.replace(/\.json$/, '.png'), px, W, H, 4);
fs.writeFileSync(out, JSON.stringify({ every: E, columns, deep, within: both / body }));
say(`${columns.length} columns; its coat is ${deep.top} px deep over its body's top and ${deep.bottom} px under its bottom (middling); ${(100 * both / body).toFixed(1)}% of its body lies inside its coat`);
for (const [x, ct, bt, cb, bb] of columns.filter((_, i) => i % 6 === 0)) say(`x ${String(x).padStart(4)}: coat ${ct}..${cb}, body ${bt}..${bb}${ct >= 0 && bt >= 0 ? `: ${bt - ct} over, ${cb - bb} under` : ''}`);
