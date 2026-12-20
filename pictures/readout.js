// Reads a creature's proportions out of a picture of it on blue: cuts it out, then follows each limb down its middle and says how thick it is there.
//   bro-headless --no-gpu --grant files tests/_smoke_app pictures/readout.js -- <home> <readings .json> [out: the picture marked with what was read, .png]
// readings: { picture, share: red over blue that is it and not the screen, limbs: { name: [[x, y]...] } }: places near a limb's middle, in pixels, by eye; each is
// moved to the middle itself (where it is farthest from the edge all round), and between two the way between is read at every `step` pixels.
// -> <readings>_read.json: { limbs: { name: [[x, y, half thickness]...] } }
const fs = require('fs'), [HOME, file, marked] = bro.app.argv, about = JSON.parse(fs.readFileSync(`${HOME}/${file}`, 'utf8')), { share = 0.19, step = 12 } = about;
const pic = bro.image.decodeOriented(`${HOME}/${about.picture}`), { width: W, height: H, pixels: D } = pic, say = (s) => console.log(`READ ${s}`);
const C = D.length / (W * H), on = new Uint8Array(W * H);
// (Red over blue, evened over 5 x 5: the picture is grainy.)
const sums = [0, 2].map((c) => { const S = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += D[C * (y * W + x) + c]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + row; } } return S; });
const mean = (S, x, y, r) => { const a = Math.max(0, x - r), b = Math.min(W, x + r + 1), c = Math.max(0, y - r), d = Math.min(H, y + r + 1); return S[d * (W + 1) + b] - S[c * (W + 1) + b] - S[d * (W + 1) + a] + S[c * (W + 1) + a]; };
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) on[y * W + x] = about.over !== undefined ? (mean(sums[0], x, y, 1) > 9 * about.over ? 1 : 0) : mean(sums[0], x, y, 2) > share * mean(sums[1], x, y, 2) ? 1 : 0;   // (`over`: on black, as bright as this)
// How far each place in it is from its edge (exact, by rows then columns).
const far = new Float32Array(W * H), g = new Float32Array(W * H);
for (let x = 0; x < W; x++) { let d = 1e4; for (let y = 0; y < H; y++) g[y * W + x] = d = on[y * W + x] ? d + 1 : 0; d = 1e4; for (let y = H - 1; y >= 0; y--) { d = on[y * W + x] ? d + 1 : 0; if (d < g[y * W + x]) g[y * W + x] = d; } }
const REACH = 160; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!on[y * W + x]) continue; let best = g[y * W + x] ** 2; for (let k = 1; k < REACH && k * k < best; k++) { for (const u of [x - k, x + k]) if (u >= 0 && u < W) { const v = g[y * W + u]; best = Math.min(best, k * k + v * v); } } far[y * W + x] = Math.sqrt(best); }
const at = (x, y) => far[Math.max(0, Math.min(H - 1, Math.round(y))) * W + Math.max(0, Math.min(W - 1, Math.round(x)))];
/** Across the way a limb goes, the place within `r` farthest from its edges. */
const middle = ([x, y], [dx, dy], r) => { let best = [x, y, at(x, y)]; for (let k = -r; k <= r; k++) { const p = [x - dy * k, y + dx * k], v = at(...p) - 0.02 * Math.abs(k); if (v > best[2] + 1e-3) best = [...p, v]; } return [best[0], best[1], at(best[0], best[1])]; };
const limbs = {};
for (const [name, P] of Object.entries(about.limbs)) {
    const out = [];
    for (let i = 0; i + 1 < P.length; i++) { const d = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], l = Math.hypot(...d), n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n + (i + 2 === P.length ? 1 : 0); k++) { const u = k / n; out.push(middle([P[i][0] + d[0] * u, P[i][1] + d[1] * u], [d[0] / l, d[1] / l], about.within?.[name] ?? 12).map((v) => Math.round(10 * v) / 10)); } }
    limbs[name] = out; say(`${name}: ${out.length} places, half as thick as ${Math.min(...out.map((p) => p[2]))} to ${Math.max(...out.map((p) => p[2]))}`);
}
fs.writeFileSync(`${HOME}/${file.replace('.json', '_read.json')}`, JSON.stringify({ width: W, height: H, limbs }));
let many = 0; for (const v of on) many += v; say(`it is ${(100 * many / W / H).toFixed(1)}% of the picture`);
if (marked) {
    const O = new Uint8ClampedArray(4 * W * H); for (let i = 0; i < W * H; i++) { const v = on[i] ? 70 + Math.min(130, 2 * far[i]) : 15; O.set([v, v, v, 255], 4 * i); }
    const dot = (x, y, c, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const p = Math.round(x) + i, q = Math.round(y) + j; if (p >= 0 && q >= 0 && p < W && q < H) O.set([...c, 255], 4 * (q * W + p)); } };
    for (const L of Object.values(limbs)) for (const [x, y, r] of L) { for (let a = 0; a < 48; a++) dot(x + r * Math.cos(a / 48 * 6.2832), y + r * Math.sin(a / 48 * 6.2832), [255, 150, 40], 0); dot(x, y, [90, 220, 255], 1); }
    bro.image.encodePngFile(`${HOME}/${marked}`, O, W, H, 4);
}
