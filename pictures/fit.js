// A body's numbers fitted to pictures of it, layer by layer, by gradient (bro.tensor's tape: rasterizeMesh's soft coverage against each
// picture's matte). The pictures lie over each other (pictures/unders.js draws what is under a coat over the coat's own picture): its skeleton,
// its muscles, its coat. One set of chain centres serves them all, and each layer has its own reach about them, each inside the next.
// It starts from the creature's own rows (its body.js ROWS, in the pixels of the picture they were read from), set over these pictures by the
// outlines' bounds and its legs on the paws found in them, and moves every station of pictures/tubes.js's tubes until each outline is its
// picture's.
//   fit.js <name> <out.json> <layer>=<picture.png>...      (layers from the innermost out: bones=draw/fox_under_bones_q.png coat=...)
//   -> out.json: { frame, pictures, centres: { <chain>: [[x, y, out]...] }, layers: { <layer>: { <chain>: [[top, bottom, wide]...] } }, iou,
//      edges: { <layer>: { <chain>: [[top x, top y, bottom x, bottom y, half-width]...] } }, start: { from, map, edges } (where it began) }
//      (picture px), and for each layer <out>_<layer>.png, its picture's matte grey and the fit over it (red where it is and the picture is not,
//      blue where the picture is and it is not), and <out>_<layer>_chains.png, its chains to lay over its picture.
// Run on GPU 0 with the workshop's library: CUDA_VISIBLE_DEVICES=0 bro-headless --grant files ../broworkshop/demos/menagerie pictures/fit.js -- ...
import { tubes } from './tubes.js';
import { HOME, BESIDE } from '../tools/home.js';
const BIREFNET = `${BESIDE}/brovisionml/weights/triposplat/background_removal/birefnet.safetensors`;
const [name, out, ...given] = bro.app.argv, began = Date.now();
const fs = require('fs'), T = bro.tensor; T.init();
const FW = 1216, FH = 832, STEPS = 160;
const SMOOTH = 3000, EVEN = 300, ORDER = 3e4, PIN = 2e5;   // how much its bends, its changes of reach, a layer outside the next and a held station moved cost against outline pixels
const path = (p) => (p.includes(':') ? p : `${HOME}/${p}`);
const cut = bro.vision.loadBirefnet(BIREFNET, { device: 'gpu', modelSize: 1024 });
/** A picture's matte at FW x FH (stretched, as an image model's picture is stretched back to the frame asked for). */
const matte = (p) => {
    const c = cut.removeBackground(path(p)), on = new Float32Array(FW * FH);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) on[y * FW + x] = c.alpha[Math.min(c.height - 1, Math.floor(y * c.height / FH)) * c.width + Math.min(c.width - 1, Math.floor(x * c.width / FW))] > 0.5 ? 1 : 0;
    return on;
};
const bounds = (on) => { let x0 = FW, x1 = 0, y0 = FH, y1 = 0; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (on[y * FW + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
/** Its paws: the runs of the outline a little above its lowest row, their middles (at the height where most of them stand apart). */
const paws = (on, b) => {
    let best = [];
    for (let y = b.y1 - 6; y > b.y1 - 70; y -= 4) {
        const runs = []; let s = -1;
        for (let x = 0; x <= FW; x++) { const v = x < FW && on[y * FW + x]; if (v && s < 0) s = x; if (!v && s >= 0) { if (x - s > 6) runs.push((s + x) / 2); s = -1; } }
        if (runs.length <= 4 && runs.length > best.length) best = runs;
    }
    return best;
};

const layers = given.map((g) => { const [n, p] = g.split('='); return { name: n, picture: p, on: matte(p) }; });
if (!layers.length) throw new Error('FIT: no layers given (<layer>=<picture.png>)');
const outer = layers.at(-1), tb = bounds(outer.on);

// Where it starts: its own rows set over the outermost picture.
const dir = 'creatures', { ROWS } = await import(`../${dir}/${name}/body.js`);   // (two ${}: bronze follows a one-${} import() before this runs)
const fb = bounds(matte(ROWS.picture)), sx = (tb.x1 - tb.x0) / (fb.x1 - fb.x0), sy = (tb.y1 - tb.y0) / (fb.y1 - fb.y0), sr = Math.sqrt(sx * sy);
const map = ([x, y]) => [tb.x0 + (x - fb.x0) * sx, tb.y0 + (y - fb.y0) * sy];
const wide = (x) => { const W = ROWS.wide; if (x <= W[0][0]) return W[0][1]; for (let i = 1; i < W.length; i++) if (x <= W[i][0]) return W[i - 1][1] + (W[i][1] - W[i - 1][1]) * (x - W[i - 1][0]) / (W[i][0] - W[i - 1][0]); return W.at(-1)[1]; };
const row = (r, w, o = 0) => [...map(r), r[2] * sr, r[2] * sr, w * sr, o * sr];
const chains = [
    { name: 'trunk', rows: ROWS.trunk.map((r) => row(r, wide(r[0]))), stations: 44 },
    { name: 'head', rows: ROWS.head.map((r) => row(r, r[2] * r[3])), stations: 10 },
    { name: 'jaw', rows: ROWS.jaw.map((r) => row(r, r[2] * r[3])), stations: 6 },
    { name: 'ear', rows: ROWS.ear.map((r) => row(r, r[2] * 0.4)), stations: 4 },
];
// (Its legs where its paws are: two fore, two hind, the near ones out towards whoever looks. Paws that stand together are found as one.)
const found = paws(outer.on, tb), legX = (L) => map(L.rows.at(-1))[0];
const at = found.length === 4 ? found : [legX(ROWS.legs.fore) - 15, legX(ROWS.legs.fore) + 15, legX(ROWS.legs.hind) - 15, legX(ROWS.legs.hind) + 15];
[['fore', 1], ['fore', -1], ['hind', 1], ['hind', -1]].forEach(([k, side], i) => {
    const L = ROWS.legs[k], dx = at[i] - legX(L), o = L.out[0] * side;
    // (A leg is stiffer than a trunk: its bones bend at its joints, and where legs overlap in the outline a soft one folds into the other.)
    // (Its top held where its shoulder or hip was: covered by its trunk, no outline says where a leg begins.)
    chains.push({ name: `${k}${side > 0 ? 'Near' : 'Far'}`, rows: L.rows.map((r) => { const v = row(r, r[2] * 0.9, o); v[0] += dx * Math.min(1, (r[1] - L.rows[0][1]) / 60); return v; }), stations: 12, stiff: 8, pin: [[0, PIN]] });
});

const body = tubes(chains, { frame: [FW, FH] });
const t = (arr, r, c) => { const x = T.createTensor(r, c); x.upload(arr); return x; };
const Mc = t(body.Mc, body.V, body.Kc), Mr = t(body.Mr, body.V, body.Kr), Sc = t(body.Sc, body.sRows[0], body.Kc), Sr = t(body.Sr, body.sRows[1], body.Kr), Dr = t(body.Dr, body.sRows[2], body.Kr);
const N0 = t(body.N0, body.Kr, 3), across = t(new Float32Array([1, 1, 1]), 3, 1);
const Pc = body.pins ? t(body.Pc, body.pins, body.Kc) : null, P0 = body.pins ? t(body.P0, body.pins, 3) : null;
const look = t(new Float32Array([0, 0, 19.9, 0, 0, 0, 0, 1, 0, 2 * Math.atan(1 / 19.9)]), 1, 10);
const light = t(new Float32Array([0.3, 0.6, 1, 1, 1, 1, 0.3]), 1, 7);
const pbr = t(new Float32Array(body.V * 6).map((_, i) => [0.8, 0.8, 0.8, 0.6, 0, 0][i % 6]), body.V, 6);
const tape = T.createTape(), C = tape.param(t(body.C0, body.Kc, 3));
// (Each layer starts as a share of the outermost: what is under a coat is thinner than it.)
const SHARE = { bones: 0.45, flesh: 0.8 };
const R = layers.map((l, i) => tape.param(t(body.R0.map((v) => v * (i === layers.length - 1 ? 1 : SHARE[l.name] ?? 0.7)), body.Kr, 3)));
/** A matte at w x h, in the alpha column of an RGBA image; and a weight that keeps only that column. */
const aim = (on, w, h) => {
    const a = new Float32Array(w * h * 4), k = new Float32Array(w * h * 4), f = FW / w;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let s = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) s += on[(y * f + j) * FW + x * f + i];
        a[(y * w + x) * 4 + 3] = s / (f * f); k[(y * w + x) * 4 + 3] = 1;
    }
    return [t(a, w * h, 4), t(k, w * h, 4)];
};
const reach = (r) => tape.matmul(tape.mul(r, N0), across);      // (each R row's reach along its own way out)
const square = (x) => tape.sumLoss(tape.mul(x, x));
for (const [w, lr, sig] of [[304, 0.004, 2.0], [608, 0.0015, 1.2]]) {
    const h = w * FH / FW, aims = layers.map((l) => aim(l.on, w, h)), pxNdc = 2 / h, per = (w / 608) ** 2;
    const opts = { width: w, height: h, sigma: (sig * pxNdc) ** 2, gamma: 0.05, background: [0, 0, 0] };
    for (let k = 0; k < STEPS; k++) {
        tape.begin();
        const base = tape.matmul(Mc, C), said = [];
        layers.forEach((l, i) => {
            const img = tape.rasterizeMesh(tape.add(base, tape.matmul(Mr, R[i])), body.faces, pbr, light, look, opts);
            const d = tape.sub(tape.mul(img, aims[i][1]), aims[i][0]);
            said.push(square(d) / per);
            square(tape.scale(tape.matmul(Sr, R[i]), Math.sqrt(SMOOTH * per))); square(tape.scale(tape.matmul(Dr, R[i]), Math.sqrt(EVEN * per)));
            // (Inside the next layer out, and reaching out at all.)
            if (i + 1 < layers.length) square(tape.scale(tape.relu(tape.sub(reach(R[i]), reach(R[i + 1]))), Math.sqrt(ORDER * per)));
            square(tape.scale(tape.relu(tape.scale(reach(R[i]), -1)), Math.sqrt(ORDER * per)));
        });
        square(tape.scale(tape.matmul(Sc, C), Math.sqrt(SMOOTH * per)));
        if (body.pins) square(tape.scale(tape.sub(tape.matmul(Pc, C), P0), Math.sqrt(per)));
        if (k % 80 === 0 || k === STEPS - 1) console.log(`FIT ${w}: step ${k} outline px ${layers.map((l, i) => `${l.name} ${said[i].toFixed(0)}`).join(', ')}`);
        tape.backward(); tape.adamStep({ lr });
    }
}

// What it came to: each fitted outline against its picture's, and its chains.
const Cq = C.download(), result = { frame: [FW, FH], pictures: Object.fromEntries(layers.map((l) => [l.name, l.picture])), centres: {}, layers: {}, iou: {} };
const COL = [[255, 220, 40], [255, 90, 200], [80, 220, 255], [140, 255, 120], [255, 140, 40], [200, 160, 255], [255, 255, 255], [120, 200, 160]];
layers.forEach((l, i) => {
    tape.begin();
    const W = 608, Hh = 416, Rq = R[i].download();
    const last = tape.rasterizeMesh(tape.add(tape.matmul(Mc, C), tape.matmul(Mr, R[i])), body.faces, pbr, light, look, { width: W, height: Hh, sigma: (2 / Hh) ** 2, gamma: 0.05, background: [0, 0, 0] }).download();
    const wa = aim(l.on, W, Hh)[0].download(), rgba = new Uint8Array(W * Hh * 4);
    let both = 0, either = 0;
    for (let p = 0; p < W * Hh; p++) {
        const f = last[p * 4 + 3] > 0.5, q = wa[p * 4 + 3] > 0.5; both += f && q; either += f || q;
        rgba.set([...(f && q ? [200, 200, 200] : f ? [230, 40, 30] : q ? [40, 90, 230] : [40, 40, 40]), 255], p * 4);
    }
    result.iou[l.name] = Math.round(1000 * both / either) / 1000;
    const rows = body.px(Cq, Rq);
    result.layers[l.name] = Object.fromEntries(Object.entries(rows).map(([n, r]) => [n, r.map((s) => s.slice(2, 5))]));
    if (!i) result.centres = Object.fromEntries(Object.entries(rows).map(([n, r]) => [n, r.map((s) => [s[0], s[1], s[5]])]));
    bro.image.encodePngFile(path(out).replace(/\.json$/, `_${l.name}.png`), rgba, W, Hh, 4);
    // (Its chains, clear but for them: each chain's middle, and its top and bottom.)
    const ink = new Uint8Array(FW * FH * 4), put = (x, y, c) => { for (let j = -1; j <= 1; j++) for (let e = -1; e <= 1; e++) { const X = Math.round(x) + e, Y = Math.round(y) + j; if (X >= 0 && Y >= 0 && X < FW && Y < FH) ink.set([...c, 255], (Y * FW + X) * 4); } };
    const line = (a, b, c) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1; for (let s = 0; s <= n; s++) put(a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n, c); };
    const P = (v) => [v[0] * body.half + FW / 2, body.half - v[1] * body.half];
    body.of.forEach(({ fc, fr, stations }, n) => {
        const c = COL[n % COL.length], g = (s) => { const cc = [Cq[(fc + s) * 3], Cq[(fc + s) * 3 + 1]], u = [Rq[(fr + 3 * s) * 3], Rq[(fr + 3 * s) * 3 + 1]], d = [Rq[(fr + 3 * s + 1) * 3], Rq[(fr + 3 * s + 1) * 3 + 1]]; return [P(cc), P([cc[0] + u[0], cc[1] + u[1]]), P([cc[0] + d[0], cc[1] + d[1]])]; };
        for (let s = 0; s < stations; s++) {
            const [m, top, bot] = g(s); line(top, bot, c.map((v) => v * 0.6));
            if (s) { const [m0, top0, bot0] = g(s - 1); line(m0, m, c); line(top0, top, c); line(bot0, bot, c); }
        }
    });
    bro.image.encodePngFile(path(out).replace(/\.json$/, `_${l.name}_chains.png`), ink, FW, FH, 4);
});
// (Each layer's stations as the two points where it ends across the chain, [top x, top y, bottom x, bottom y, half-width], and where it
// started from, so what was placed on the old body can be carried onto this one.)
const edges = (Cv, Rv) => Object.fromEntries(body.of.map(({ name: n, fc, fr, stations }) => [n, Array.from({ length: stations }, (_, s) => {
    const c = [Cv[(fc + s) * 3], Cv[(fc + s) * 3 + 1]], u = [Rv[(fr + 3 * s) * 3], Rv[(fr + 3 * s) * 3 + 1]], d = [Rv[(fr + 3 * s + 1) * 3], Rv[(fr + 3 * s + 1) * 3 + 1]];
    const P = (v) => [v[0] * body.half + FW / 2, body.half - v[1] * body.half];
    return [...P([c[0] + u[0], c[1] + u[1]]), ...P([c[0] + d[0], c[1] + d[1]]), Math.abs(Rv[(fr + 3 * s + 2) * 3 + 2]) * body.half].map((v) => Math.round(v * 10) / 10);
})]));
result.edges = Object.fromEntries(layers.map((l, i) => [l.name, edges(Cq, R[i].download())]));
result.start = { from: ROWS.picture, map: { from: fb, to: tb }, edges: edges(body.C0, body.R0) };
fs.writeFileSync(path(out), JSON.stringify(result).replace(/\],"/g, '],\n"'));
console.log(`FIT ${name} in ${((Date.now() - began) / 1000).toFixed(0)} s: outline iou ${Object.entries(result.iou).map(([n, v]) => `${n} ${v}`).join(', ')}`);
