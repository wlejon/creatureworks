// A body as it is built, in plain clay under a low lamp, from all round and close at its head: its shape and nothing else, to sculpt by.
//   bro-headless demos/menagerie bodies/clay.js -- <out dir> <creature> [cell] [wings: 1, shut | 0] [views, comma between]
// Writes <out>/clay_<view>.png. views: side quarter front rear top head mouth (mouth: its head from before) face cheek (close at its head's bone, for one that is tall) skull skullside skullfront (its head alone, as large as the picture).
import { bent } from "./body.js";
import { bodyOf } from "./load.js";
import { GLIDER_WING, winged } from "../lib/look/wing.js";
import { DRAGON_WING, SPRITE_WING, SHEAR_WING } from "../lib/look/wingspecs.js";
const [out, creature, cell, wings = '1', views = 'side,quarter,front,rear,top,head'] = bro.app.argv, t0 = Date.now(), say = (s) => console.log(`CLAY ${((Date.now() - t0) / 1000).toFixed(1)} s: ${s}`);
for (let i = 0; i < 4000 && !globalThis.herd?.ready; i++) { wallSleep(10); advanceTime(16); }
const { herd } = globalThis, { scene, vp } = herd; globalThis.herdHeld = true; herd.add(0);
for (const f of herd.flocks.splice(0)) { f.still.visible = false; f.flying.visible = false; }
for (const id of ['bar', 'labels']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
scene.setExposure({ mode: 'fixed', ev: 15.5 }); const floor = scene.findByName('meadow'); if (floor) floor.visible = false;
const body = (await bodyOf(creature))(cell ? Number(cell) : undefined), { frame, mesh } = body, P = mesh.positions, N = mesh.normals;
say(`${P.length / 3} vertices`);
const CLAY = { color: [0.42, 0.4, 0.38], roughness: 0.62, metallic: 0 }, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); }
scene.createMesh({ data: new Mesh({ positions: P, normals: N, indices: mesh.indices }), ...CLAY });
if (wings === '1') for (const m of body.more ?? []) scene.createMesh({ data: new Mesh({ positions: m.P, normals: m.N, indices: m.I }), ...CLAY, twoSided: true });
const WING = { glider: GLIDER_WING, dragon: DRAGON_WING, sprite: SPRITE_WING, shear: SHEAR_WING }[creature];
if (WING && wings === '1') {
    const w = winged(WING, frame.bones.map(([name, at]) => ({ name, at }))), at = new Float32Array(16 * frame.bones.length);
    frame.bones.forEach(([, p], i) => { at[16 * i] = at[16 * i + 5] = at[16 * i + 10] = at[16 * i + 15] = 1; at.set(p, 16 * i + 12); });
    for (const side of [1, -1]) {
        const p = new Float32Array(3 * w.count), n = new Float32Array(3 * w.count); w.draw(at, side, { fold: 1 }, p, n);
        const I = Uint32Array.from(w.indices); if (side > 0) for (let t = 0; t < I.length; t += 3) [I[t + 1], I[t + 2]] = [I[t + 2], I[t + 1]];
        scene.createMesh({ data: new Mesh({ positions: p, normals: n.map((v) => -side * v), indices: I }), ...CLAY, twoSided: true });
    }
}
const mid = lo.map((v, k) => (v + hi[k]) / 2), high = hi[1] - lo[1], long = hi[2] - lo[2], h = frame.at[frame.of.head], head = [0, h[1] + 0.02, (h[2] + hi[2]) / 2];
const whole = Math.max(0.74 * long, 1.12 * high), VIEWS = { side: [Math.PI / 2, 0.04, mid, whole], quarter: [0.75, 0.16, mid, whole], front: [0, 0.06, mid, 1.15 * high], rear: [2.5, 0.25, mid, whole], top: [Math.PI / 2, 1.45, mid, 0.74 * long], head: [1.15, 0.1, head, 0.62 * high], mouth: [0.35, 0.1, head, 0.62 * high], face: [0.3, 0.05, [0, h[1], mid[2]], 0.62 * long], cheek: [1.0, 0.08, [0, h[1], mid[2]], 0.62 * long] };
// (Its skull's own box, whatever size the rest of it is: what goes with its head's bone and its jaw's.)
{
    const { boneWeights: W, boneIndices: B } = body.skin, own = [frame.of.head, frame.of.jaw], a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length / 3; i++) { let w = 0; for (let k = 0; k < 4; k++) if (own.includes(B[4 * i + k])) w += W[4 * i + k]; if (w > 0.6) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], P[3 * i + k]); b[k] = Math.max(b[k], P[3 * i + k]); } }
    const c = a.map((v, k) => (v + b[k]) / 2), size = 1.25 * Math.max(b[1] - a[1], (b[2] - a[2]) / 1.4, (b[0] - a[0]) / 1.4);
    Object.assign(VIEWS, { skull: [0.75, 0.12, c, size], skullside: [Math.PI / 2, 0.02, c, size], skullfront: [0, 0.03, c, size] });
}
let eye = null, lamps = [];
vp.onView((v) => { if (eye) { Object.assign(v, { mode: 'orthographic', up: [0, 1, 0], near: 0.1, far: 100 }, eye); delete v.quaternion; } });
for (const view of views.split(',')) {
    const [turn, up, target, size] = VIEWS[view], D = 12, way = [Math.sin(turn) * Math.cos(up), Math.sin(up), Math.cos(turn) * Math.cos(up)];
    eye = { position: target.map((v, k) => v + D * way[k]), target, size };
    // (One lamp high and well to the side of the eye, so that every hollow has a shadow; a faint one across from it.)
    for (const l of lamps) l.destroy(); const lamp = (a, e, color, intensity, castsShadow) => scene.createLight({ type: 'directional', direction: [-Math.sin(turn + a) * Math.cos(e), -Math.sin(e), -Math.cos(turn + a) * Math.cos(e)], color, intensity, castsShadow });
    lamps = [lamp(-1.05, 0.75, [1, 0.96, 0.9], 42000, true), lamp(1.3, 0.2, [0.75, 0.85, 1], 7000, false)];
    for (let i = 0; i < 14; i++) { advanceTime(1000 / 60); flush(); } screenshot(`${out}/clay_${view}.png`);
}
say('done');
