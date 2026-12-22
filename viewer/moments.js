// Pictures of any moments of any acts of one creature, in one run, near by, with nothing about it but light and a floor: its coat is grown once, no act is worked out, no place is made.  tools/moments.sh, tools/worst.sh
//   bro-headless viewer/bare viewer/moments.js -- <home> <out dir> <list.json>
// list: [{ act, t, at?: [x, y, z] (where to look, as its bones are told: about its own middle), out?: [x, y, z] (from which way), wide? (m: how much of it the picture is high), text }]      (no `at`: the whole of it, from its left and before it)
//       world?: `at` is in the world, not about its middle; seen?: from where it is looked at at that time (several moments from one place)
//       cast?: [acts], said?: { rides or stands } (several together, as creature.jsonc places them; `at` is then in the world)
import { gone } from './gone.js'; import { riding, standing } from './ride.js'; import { birdOn } from '../judge/birdact.js'; import { pieces } from './pieces.js';
const fs = require('fs'), [home, out, file] = scriptArgs, list = JSON.parse(fs.readFileSync(file, 'utf8')), scene = document.querySelector('canvas').getContext('scene'), W = innerWidth, H = innerHeight, FOV = 24, unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const sun = scene.createLight({ type: 'directional', direction: [-0.55, -0.7, -0.35], color: [1, 0.96, 0.9], intensity: 100000, castsShadow: true }); scene.setAtmosphere({ groundAlbedo: [0.3, 0.3, 0.3] }); scene.setExposure({ mode: 'fixed', ev: 14.3 }); scene.setMSAA(8);
const floor = scene.createMesh({ name: 'floor', mesh: 'plane', halfW: 200, halfD: 200, color: '#8d8880', roughness: 0.95 });
const put = (css) => { const d = document.body.appendChild(document.createElement('div')); d.style.cssText = `position:fixed;${css}`; return d; }, label = put('left:10px;top:8px;right:10px;font:600 22px sans-serif;color:#fff'), said = label.appendChild(document.createElement('span')), mark = put(`left:${W / 2 - 38}px;top:${H / 2 - 38}px;width:70px;height:70px;border:3px solid #f0f;border-radius:50%;display:none`); said.style.cssText = 'background:#000a;padding:2px 8px;border-radius:5px';
/** Where all its bones are at a time: from here, to there (null: one that has none to ask for). */
const box = (g, t) => { if (!g.carried || !g.names || !g.rest) return null; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const n of g.names) g.carried(n)(Math.max(0, Math.min(g.time - 1e-3, t)), g.rest(n)).at.forEach((v, e) => { lo[e] = Math.min(lo[e], v); hi[e] = Math.max(hi[e], v); }); return [lo, hi]; }, sizes = new Map();
const began = Date.now(); let coat = null /* (lent to act after act of one creature) */, whose = '', shown = null, k = 0;
for (const m of [...list.keys()].sort((a, b) => list[a].act.localeCompare(list[b].act) || a - b)) {
    const { act, t, at, out: way, wide, text } = list[m];
    try {
        // (Several together, `cast`, are each their own, placed as `said` has it.)
        const from = list[m].from ?? home, kind = `${from} ${act.split('_')[0]}`; if (shown?.act !== `${from} ${act}`) {
            if (shown) shown.g.leave(); shown = null; const { cast, said } = list[m];
            if (cast) { coat?.destroy(); coat = null; const its = []; for (const c of cast) { const seat = its[0] && [said.rides ?? said.stands].flat()[its.length - 1]; its.push(gone(scene, home, c, undefined, undefined, seat && (said.rides ? riding(its[0], seat) : standing(seat)), seat?.scale ?? 1)); } shown = { act, g: { ...its[0], draw: (u) => { for (const i of its) i.draw(Math.min(u, i.time - 1e-3)); }, where: () => [0, 0, 0, 0], leave: () => { for (const i of its) i.destroy(); } } }; }
            else { const lent = whose === kind ? coat : (coat?.destroy(), coat = null), g = fs.existsSync(`${from}/viewer/gone/${act}.json`) ? gone(scene, from, act, undefined, undefined, undefined, 1, 1, lent) : birdOn(scene, act, fs.readFileSync(`${home}/viewer/piece.bk`, 'utf8'), pieces, lent) /* (a bird's: worked out now) */; coat ??= g.worn; whose = kind; shown = { act: `${from} ${act}`, g }; }
        }
        const g = shown.g; for (const u of [t - 0.1, t - 0.05, t]) { g.draw(Math.max(0, Math.min(g.time - 1e-3, u))); advanceTime(17); } const [x, y, z] = g.where(t);
        const tall = g.long ?? 1, head = g.where(list[m].seen ?? t)[3] ?? 0, all = at ? null : box(g, t);
        // (The whole of it, by where its bones are: every moment of an act that is asked for as large as the others.)
        if (all && !sizes.has(act)) sizes.set(act, Math.max(...list.filter((q) => q.act === act && !q.at).map((q) => { const b = box(g, q.t); return Math.max(b[1][1] - b[0][1], Math.hypot(b[1][0] - b[0][0], b[1][2] - b[0][2]) * H / W) * 1.25 + 0.12 * tall; })));
        const c = at && list[m].world ? at : at ? [at[0] + x, at[1], at[2] + z] : all ? all[0].map((v, e) => (v + all[1][e]) / 2) : [x, y * 0.5 + 0.25 * tall, z], high = wide ?? (all ? sizes.get(act) : 1.3 * tall), far = high / 2 / Math.tan(FOV * Math.PI / 360);
        // (From the way its skin faces there, but never from under the floor, and never straight down.)
        let d = way ? unit(way) : unit([Math.sin(head + 1.1), 0.18, Math.cos(head + 1.1)]); const flat = Math.hypot(d[0], d[2]); if (flat < 0.5) { const s = flat > 0.05 ? 0.5 / flat : 0; d = unit(s ? [d[0] * s, d[1], d[2] * s] : [Math.sin(head + 1.1), d[1], Math.cos(head + 1.1)]); } const least = (0.02 * tall - c[1]) / far; d = unit([d[0], Math.max(least, Math.min(0.8, d[1])), d[2]]);
        /* (Lit from over the shoulder of who looks: what is looked at is never on the dark side.) */ sun.direction = unit([-d[0] - 0.55 * d[2], -Math.max(0.45, d[1] + 0.35), -d[2] + 0.55 * d[0]]);
        scene.setCamera({ eye: c.map((v, e) => v + far * d[e]), target: c, fov: FOV, near: 0.03 * far, far: 400 + 4 * far }); said.textContent = text ?? `${act} ${t.toFixed(2)}`; mark.style.display = at ? 'block' : 'none';
        /* (The light has turned: its shadows are drawn anew a few pages a frame.) */ for (let i = 0; i < 14; i++) { g.draw(Math.max(0, Math.min(g.time - 1e-3, t - (i < 7 ? 0.01 : 0)))); advanceTime(17); } perf.settle(); screenshot(`${out}/m_${String(m).padStart(3, '0')}.png`); k++;
    } catch (e) { console.log(`MOMENTS FAIL ${act} ${t}: ${e.message}`); shown = null; }
}
console.log(`MOMENTS ${k} of ${list.length} pictures, ${((Date.now() - began) / 1000).toFixed(1)} s`);
