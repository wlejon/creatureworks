// Does a skin made small (pack.js) look as the one it was made from? Each is drawn standing, bent a little at every joint, from its own files, from the small ones, and from its own again (how far two pictures of one thing differ).
//   bro-headless . viewer/sameskin.js -- <names, comma between> [out dir: the two, and how they differ (x8), as .rgba]
import { furred } from "./furred.js"; import { readSkin, skinFolder } from "../../broworkshop/lib/nature/skins.js"; import { HOME } from "../tools/home.js";
const fs = require('fs'), [names, out] = bro.app.argv, M = HOME, read = (f) => fs.readFileSync(`${M}/${f}`, 'utf8'), say = (s) => console.log(`SAME ${s}`);
if (!waitUntil(() => globalThis.viewer?.failed || globalThis.viewer?.shown, 12000)) throw new Error('SAME FAIL: no viewer');
const { scene, cam } = viewer; viewer.play(false); viewer.show(viewer.picks.find((p) => p.c.id === 'horse').c, 'Walk'); waitUntil(() => !viewer.waiting && viewer.shown.act === 'Walk', 12000);
viewer.shown.move?.(0, -50, 0); viewer.shown.draw = () => {};
const FUR = { carry: read('viewer/carry.bk'), hook: read('viewer/furred.bk'), wing: read('viewer/wing.bk') };
function pictured(name, skin) {
    const t0 = Date.now(), d = furred(scene, `${M}/viewer/worn`, name, { ...FUR, skin }), ms = Date.now() - t0, about = JSON.parse(read(`viewer/worn/${name}.json`)), at = new Float32Array(16 * d.names.length);
    let lo = Infinity, hi = -Infinity, z0 = Infinity, z1 = -Infinity; about.bones.forEach(([, p], i) => { const a = 0.12 * Math.sin(2.4 * i), c = Math.cos(a), s = Math.sin(a); at.set([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, ...p, 1], 16 * i); lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); });
    const y = (lo + hi) / 2, z = (z0 + z1) / 2, far = 1.5 * Math.max(hi - lo, z1 - z0, 0.6), a = 1; cam.pivot = [0, y, z]; cam.dist = far; cam.pos = [far * Math.sin(a), y, z + far * Math.cos(a)]; cam.rot = [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
    d.move(0, 0, 0); for (let i = 0; i < 6; i++) { d.pose(at, [0.4, 0.4, 0.4, 0.4]); advanceTime(1000 / 60); flush(); } perf.settle({ maxFrames: 600 }); d.pose(at, [0.4, 0.4, 0.4, 0.4]); flush();
    const img = scene.toImageData(), px = Uint8Array.from(img.data); d.destroy(); flush(); return { px, w: img.width, h: img.height, ms };
}
const apart = (a, b) => { let sum = 0, over = 0, most = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); sum += d; if (d > 12) over++; if (d > most) most = d; } return { mean: sum / (a.length / 4), over: 100 * over / (a.length / 4), most }; }, told = (d) => `${d.mean.toFixed(3)} of 255 on the whole, ${d.over.toFixed(2)}% of it more than 12, the most ${d.most}`;
/** The most that any patch of 16 x 16 differs by, evened over itself. (A hair that falls on the next pixel is no difference to be seen; its shape or its colour being other is.) */
const patches = (a, b, w, h) => { let most = 0; for (let y = 0; y + 16 <= h; y += 16) for (let x = 0; x + 16 <= w; x += 16) for (let c = 0; c < 3; c++) { let s = 0; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const o = 4 * ((y + j) * w + x + i) + c; s += a[o] - b[o]; } most = Math.max(most, Math.abs(s) / 256); } return most; };
for (const name of names.split(',')) {
    try {
        const t0 = Date.now(), skin = await readSkin(`${M}/film/assets/${skinFolder(name)}`), ms = Date.now() - t0;
        if (out === 'which') {   // (which of its lists is it that makes it look other?)
            const about = JSON.parse(read(`viewer/worn/${name}.json`)), raw = fs.readFileSync(`${M}/viewer/worn/${name}.bin`), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), was = {}; let at = 0; for (const [k, [kind, long]] of Object.entries(about.lists)) { was[k] = new ({ Float32Array, Uint32Array })[kind](buf, at, long); at += 4 * long; }
            const own = pictured(name); for (const k of ['place', 'weight', 'along', 'form', 'low', 'share', 'colors', 'uvs']) { const p = pictured(name, { about: skin.about, lists: { ...was, [k]: skin.lists[k] } }); say(`${name}, its ${k} small and the rest its own: a patch off by ${patches(own.px, p.px, own.w, own.h).toFixed(1)}; ${told(apart(own.px, p.px))}`); } continue;
        }
        const own = pictured(name), small = pictured(name, skin), again = pictured(name), d = apart(own.px, small.px), floor = apart(own.px, again.px), patch = patches(own.px, small.px, own.w, own.h), still = patches(own.px, again.px, own.w, own.h), bad = patch > still + 4 || d.mean > floor.mean + 1;
        say(`${bad ? 'FAIL' : 'ok'} ${name}: no patch of it off by more than ${patch.toFixed(1)} of 255 (its own twice ${still.toFixed(1)}); small against its own ${told(d)}; its own twice ${told(floor)}; read in ${ms.toFixed(0)} ms, set up in ${small.ms.toFixed(0)} (its own ${own.ms.toFixed(0)})`);
        if (out) { const diff = own.px.map((v, i) => (i % 4 === 3 ? 255 : Math.min(255, 8 * Math.abs(v - small.px[i])))); for (const [k, p] of [['own', own.px], ['small', small.px], ['apart', diff]]) fs.writeFileSync(`${out}/${name}_${k}.rgba`, p); }
    } catch (e) { say(`FAIL ${name}: ${e.message}`); }
}
say('done');
