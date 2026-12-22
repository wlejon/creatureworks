// A creature that stages itself (creatures/<name>/show.js), filmed or looked at:
//   film.js -- <creature> film <out.webm> [first] [frames]          straight from the card to its video encoder, 60 a second (tools/staged.sh)
//   film.js -- <creature> stills <out> <t[:camera][:part]>,...      out_0.png ...; a camera is its show's (film, slow ...), or side|top|back|front|three; t may be a stretch, <from>..<to>/<every> (tools/staged.sh)
// (One with several acts is asked for by the act: <creature>_<act>, which its stage() is given.)
import { whoActs } from '../acts/load.js';
const [act, how, out, a1, a2] = scriptArgs, creature = whoActs(act), scene = document.querySelector('canvas').getContext('scene'), { stage } = await import(`../creatures/${creature}/${'show'}.js`), T0 = Date.now(), s = stage(scene, { act });
const SIDES = { side: [1, 0.12, 0], top: [0.02, 1, 0], back: [0.35, 0.35, -1], front: [0.25, 0.15, 1], three: [0.7, 0.35, 0.7], right: [-1, 0.12, 0], low: [0.7, -0.25, 0.5] }, near = innerHeight / 1080;
const aim = (t, camera) => { const from = SIDES[camera] ? s.middle(t).map((v, k) => v + SIDES[camera][k] / Math.hypot(...SIDES[camera]) * 1.9 * s.wide) : s.eye(t, camera)[0]; s.seen?.(from); if (SIDES[camera]) { const m = s.middle(t), d = SIDES[camera], l = Math.hypot(...d), far = 1.9 * s.wide; scene.setCamera({ eye: m.map((v, k) => v + d[k] / l * far), target: m, fov: 30, near: 0.03, far: 900 }); scene.setDepthOfField({}); return; }
    const [eye, target, fov, sharp, deep = 1, blur = 9] = s.eye(t, camera); scene.setCamera({ eye, target, fov, near: 0.03, far: 900 }); scene.setDepthOfField(blur ? { focusDistance: sharp, focalLength: deep * 0.9 * sharp, maxBlur: blur * near } : {}); };
s.draw(0); aim(0, 'film'); advanceTime(17); perf.settle(); console.log(`STAGE made in ${Date.now() - T0} ms, ${JSON.stringify(s.act?.judge ?? {})}`);
if (how === 'stills') {
    // (A stretch of time is that many moments of it; and each picture says when it is, from where, and what of it is shown.)
    const asked = a1.split(',').flatMap((q) => { const [t, ...how] = q.split(':'), m = /^([\d.]+?)\.\.([\d.]+)\/([\d.]+)$/.exec(t); if (!m) return [[+t, ...how]]; const l = []; for (let k = 0; +m[1] + k * m[3] <= +m[2] + 1e-6; k++) l.push([+(+m[1] + k * m[3]).toFixed(3), ...how]); return l; });
    const label = document.body.appendChild(document.createElement('div')); label.style.cssText = `position:fixed;left:14px;top:10px;font:600 ${Math.round(innerHeight / 27)}px sans-serif;color:#fff;background:#0009;padding:2px 10px;border-radius:5px`; const was = Object.fromEntries(Object.entries(s.nodes).map(([k, n]) => [k, n.visible]));
    let i = 0; for (const [t, camera = 'film', part] of asked) {
        const parts = part?.split('+'), none = parts?.filter((k) => !(k in s.nodes)) ?? []; if (!Number.isFinite(t) || none.length) { console.log(`STAGE FAIL ${none.length ? `it has no part ${none.join(', ')}: ${Object.keys(s.nodes).join(', ')}` : `not a time: ${a1}`}`); continue; }
        for (const [k, n] of Object.entries(s.nodes)) n.visible = parts ? parts.includes(k) : was[k];
        s.draw(t); aim(t, camera); label.textContent = [`${t} s`, camera, part].filter(Boolean).join('  '); for (let k = 0; k < 3; k++) { advanceTime(17); flush(); } screenshot(`${out}_${String(i++).padStart(2, '0')}.png`);
    }
}
else {
    const F = s.film, a = Number(a1 ?? 0), b = Math.min(F.length, a + Number(a2 ?? 1e9)), film = new VideoEncoder({ path: out, width: innerWidth, height: innerHeight, fps: 60, codec: 'av1', bitrateKbps: 150000, keyframeIntervalSec: 1 }), T = Date.now();
    for (let f = a; f < b; f++) { s.draw(F[f][0]); aim(...F[f]); advanceTime(1000 / 60); film.addViewportFrame(); } film.finish(); console.log(`FILM ${b - a} frames, ${Date.now() - T} ms, by ${film.backend}`);
}
