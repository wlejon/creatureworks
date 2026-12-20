// What a horse costs a frame, by which of its skins is worn and what is left out, and pictures of each from the same places:  bro-headless . viewer/costskins.js -- [out dir]
import { furred, gaited } from "../lib/look/furred.js"; import { HOME } from "../tools/home.js";
const fs = require('fs'), [out] = bro.app.argv, M = HOME, read = (f) => fs.readFileSync(`${M}/${f}`, 'utf8'), say = (s) => console.log(`COST ${s}`);
if (!waitUntil(() => globalThis.viewer?.failed || globalThis.viewer?.shown, 12000)) throw new Error('COST FAIL: no viewer');
const { scene, cam } = viewer; viewer.play(false); viewer.show(viewer.picks.find((p) => p.c.id === 'horse').c, 'Walk'); waitUntil(() => !viewer.waiting && viewer.shown.act === 'Walk', 12000);
viewer.shown.move?.(0, -50, 0); viewer.shown.draw = () => {}; for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
const FUR = { carry: read('lib/look/carry.bk'), hook: read('lib/look/furred.bk') }, gait = JSON.parse(read('maps/gait/horse_trot.json'));
const look = (d, side = 1.1, high = 1.5) => { const a = side, p = -Math.atan2(high - 1.15, d) / 2, s = Math.sin(a / 2), c = Math.cos(a / 2); cam.pivot = [0, 1.15, 0.15]; cam.dist = d; cam.pos = [d * Math.sin(a), high, 0.15 + d * Math.cos(a)]; cam.rot = [c * Math.sin(p), s * Math.cos(p), -s * Math.sin(p), c * Math.cos(p)]; };
const frame = (f) => { f?.(); advanceTime(1000 / 60); flush(); };
/** The GPU's own time, its drawing and its kernels, once all is built. */
const gpu = (step) => { for (let i = 0; i < 30; i++) frame(() => step?.(i)); perf.settle({ maxFrames: 2000 }); return perf.measure({ frames: 150, warm: 30, step: (i) => step?.(i), stepMs: 1000 / 60, kernels: true }); };
const mid = (v) => (typeof v === 'number' ? v : v?.mean ?? v?.median ?? v?.p50 ?? NaN), tell = (m, than) => `drawn ${(mid(m.gpu) - (than ? mid(than.gpu) : 0)).toFixed(2)} ms, carried ${(mid(m.kernels) - (than ? mid(than.kernels) : 0)).toFixed(2)} ms${than ? ' more than nobody' : ''}`;
look(3.4); const bare = gpu(); say(`nobody: ${tell(bare)}`); say(`(measure says: ${JSON.stringify(bare).slice(0, 700)})`);
for (const [skin, shells] of [['horse'], ['horse', 8], ['horse', 0], ['horse_mid'], ['horse_mid', 8], ['horse_far'], ['horse_far', 0]]) {
    say(`-- ${skin}${shells === undefined ? '' : `, ${shells} shells`}`); const worn = furred(scene, `${M}/viewer/worn`, skin, { ...FUR, shells }), body = gaited(worn, gait); look(3.4); body.move(0, 0, 0);
    const m = gpu((i) => body.pose(i / 43)); say(`${skin}: ${worn.count} places; ${tell(m, bare)}; drawn: ${Object.entries(m.passes).map(([k, v]) => [k, mid(v) - mid(bare.passes[k] ?? 0)]).filter(([, v]) => v > 0.01).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ')}`);
    say(`   kernels: ${Object.entries(m.kernelsBy).map(([k, v]) => `${k} ${JSON.stringify(v).slice(0, 60)}`).join('; ').slice(0, 600)}`);
    if (out && !(shells >= 0)) for (const [n, d, side] of [['near', 3.4, 1.1], ['head', 2.0, 0.7], ['far', 9, 1.1]]) { look(d, side); for (let i = 0; i < 4; i++) frame(() => body.pose(0.3)); screenshot(`${out}/skin_${n}_${skin}.png`); }
    body.destroy();
}
say('done');
