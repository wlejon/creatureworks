// A creature that stages itself (creatures/<name>/show.js), filmed or looked at:
//   film.js -- <creature> film <out.webm> [first] [frames]          straight from the card to its video encoder, 60 a second (tools/staged.sh)
//   film.js -- <creature> stills <out> <t[:camera][:part]>,...      out_0.png ...; a camera is its show's (film, slow ...), or side|top|back|front|three; t may be a stretch, <from>..<to>/<every>, or all/<n>: so many moments of all of it (tools/staged.sh)
// (One with several acts is asked for by the act: <creature>_<act>, which its stage() is given.)
import { whoActs } from '../acts/load.js';
const [act, how, out, a1, a2] = scriptArgs, creature = whoActs(act), scene = document.querySelector('canvas').getContext('scene'), lights = [];
// (What it is lit by is kept, so that a picture can be made without one of them; and a mesh with places that are not numbers is told of: it is not drawn, and nobody says why.)
{
    const lit = scene.createLight.bind(scene); scene.createLight = (o) => { const n = lit(o); lights.push({ n, casts: !!o.castsShadow, name: o.name ?? o.type }); return n; };
    for (const make of ['createMesh', 'createSkinnedMesh', 'createInstancedMesh']) if (scene[make]) { const made = scene[make].bind(scene); scene[make] = (o, ...more) => { const P = (o?.data ?? o?.mesh)?.positions; if (P) { let bad = 0; for (let i = 0; i < P.length; i++) if (!Number.isFinite(P[i])) bad++; if (bad) console.log(`STAGE FAIL ${o.name ?? 'a mesh'}: ${Math.ceil(bad / 3)} or more of its ${P.length / 3} places are not numbers: it will not be seen`); } return made(o, ...more); }; }
}
const { stage } = await import(`../creatures/${creature}/${'show'}.js`), T0 = Date.now(), s = stage(scene, { act });
const SIDES = { side: [1, 0.12, 0], top: [0.02, 1, 0], back: [0.35, 0.35, -1], front: [0.25, 0.15, 1], three: [0.7, 0.35, 0.7], right: [-1, 0.12, 0], low: [0.7, -0.25, 0.5] }, near = innerHeight / 1080;
// (@x/y/z/dx/dy/dz/wide: at a place, from that way out of it, so much of it across: what judge/stagedthrough.js says to see, a ring round it.)
const ring = document.body.appendChild(document.createElement('div')); ring.style.cssText = `position:fixed;left:${innerWidth / 2 - innerHeight / 7}px;top:${innerHeight / 2 - innerHeight / 7}px;width:${innerHeight / 3.5}px;height:${innerHeight / 3.5}px;box-sizing:border-box;border:3px solid #f33;border-radius:50%;display:none`;
const aim = (t, camera) => { ring.style.display = camera[0] === '@' ? 'block' : 'none';
    if (camera[0] === '@') { const [x, y, z, a, b, c, wide] = camera.slice(1).split('/').map(Number), l = Math.hypot(a, b, c) || 1, far = 2.2 * wide, eye = [x + a / l * far, Math.max(0.02, y + b / l * far), z + c / l * far]; s.seen?.(eye); scene.setCamera({ eye, target: [x, y, z], fov: 26, near: 0.01, far: 900 }); scene.setDepthOfField({}); return; }
    const from = SIDES[camera] ? s.middle(t).map((v, k) => v + SIDES[camera][k] / Math.hypot(...SIDES[camera]) * 1.9 * s.wide) : s.eye(t, camera)[0]; s.seen?.(from); if (SIDES[camera]) { const m = s.middle(t), d = SIDES[camera], l = Math.hypot(...d), far = 1.9 * s.wide; scene.setCamera({ eye: m.map((v, k) => v + d[k] / l * far), target: m, fov: 30, near: 0.03, far: 900 }); scene.setDepthOfField({}); return; }
    const [eye, target, fov, sharp, deep = 1, blur = 9] = s.eye(t, camera); scene.setCamera({ eye, target, fov, near: 0.03, far: 900 }); scene.setDepthOfField(blur ? { focusDistance: sharp, focalLength: deep * 0.9 * sharp, maxBlur: blur * near } : {}); };
s.draw(0); aim(0, 'film'); advanceTime(17); perf.settle(); console.log(`STAGE made in ${Date.now() - T0} ms, ${JSON.stringify(s.act?.judge ?? {})}`);
// (What was set on a node that no node has does nothing, and nobody says so: `frustumCulled` was in sixteen files.)
{ const unknown = new Set(Object.values(s.nodes).flatMap((n) => Object.keys(n))); if (unknown.size) console.log(`STAGE says: set on its nodes, and unknown to the engine: ${[...unknown].join(', ')}`); }
if (how === 'stills') {
    // (A stretch of time is that many moments of it; and each picture says when it is, from where, and what of it is shown.)
    const asked = a1.split(',').flatMap((q) => { const [t, ...how] = q.split(':'), all = /^all\/(\d+)$/.exec(t); if (all) return Array.from({ length: +all[1] }, (_, k) => [+((k + 0.5) * s.time / all[1]).toFixed(2), ...how]); const m = /^([\d.]+?)\.\.([\d.]+)\/([\d.]+)$/.exec(t); if (!m) return [[+t, ...how]]; const l = []; for (let k = 0; +m[1] + k * m[3] <= +m[2] + 1e-6; k++) l.push([+(+m[1] + k * m[3]).toFixed(3), ...how]); return l; });
    const label = document.body.appendChild(document.createElement('div')); label.style.cssText = `position:fixed;left:14px;top:10px;font:600 ${Math.round(innerHeight / 27)}px sans-serif;color:#fff;background:#0009;padding:2px 10px;border-radius:5px`; const was = Object.fromEntries(Object.entries(s.nodes).map(([k, n]) => [k, n.visible]));
    let i = 0; for (const [t, camera = 'film', part, words] of asked) { /* (words: what is said of it, on the picture) */
        // (-<part>: all but that. ~light0, ~shadows: without that light, without any shadow. =albedo, =normals, =roughness: that alone of it.)
        const told = part ? part.split('+') : [], less = told.filter((k) => k[0] === '-').map((k) => k.slice(1)), dark = told.filter((k) => k[0] === '~').map((k) => k.slice(1)), view = told.find((k) => k[0] === '=')?.slice(1) ?? null, only = told.filter((k) => !/^[-~=]/.test(k)), parts = only.length ? only : undefined, none = [...only, ...less].filter((k) => !(k in s.nodes)).concat(dark.filter((k) => k !== 'shadows' && !lights[/^light(\d+)$/.exec(k)?.[1]]).map((k) => `~${k} (its lights: ${lights.map((l, i) => `light${i} ${l.name}`).join(', ')})`)); if (!Number.isFinite(t) || none.length) { console.log(`STAGE FAIL ${none.length ? `it has no part ${none.join(', ')}: ${Object.keys(s.nodes).join(', ')}` : `not a time: ${a1}`}`); continue; }
        for (const [k, n] of Object.entries(s.nodes)) n.visible = (parts ? parts.includes(k) : was[k]) && !less.includes(k);
        scene.setDebugView(view); s.draw(t); aim(t, camera); /* (after it has drawn: a stage may set its lights by the moment) */ const back = []; for (const [i, l] of lights.entries()) { if (dark.includes(`light${i}`)) { back.push([l.n, 'intensity', l.n.intensity]); l.n.intensity = 0; } if (dark.includes('shadows') && l.casts) { back.push([l.n, 'castsShadow', true]); l.n.castsShadow = false; } } label.textContent = [`${t} s`, camera[0] === '@' ? '' : camera, part, words].filter(Boolean).join('  '); for (let k = 0; k < 3; k++) { advanceTime(17); flush(); } screenshot(`${out}_${String(i++).padStart(2, '0')}.png`); for (const [n, k, v] of back) n[k] = v;
    }
}
else {
    const F = s.film, a = Number(a1 ?? 0), b = Math.min(F.length, a + Number(a2 ?? 1e9)), film = new VideoEncoder({ path: out, width: innerWidth, height: innerHeight, fps: 60, codec: s.codec ?? 'av1' /* (a stage may ask for 'vp9', slower, where the card's encoder puts colours into its fur) */, bitrateKbps: innerHeight > 1100 ? 150000 : 16000, keyframeIntervalSec: 1 }), T = Date.now();
    for (let f = a; f < b; f++) { s.draw(F[f][0]); aim(...F[f]); advanceTime(1000 / 60); film.addViewportFrame(); } film.finish(); console.log(`FILM ${b - a} frames, ${Date.now() - T} ms, by ${film.backend}`);
}
