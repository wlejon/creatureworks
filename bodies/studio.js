// Poses a crude body by its bones, freely, and draws each pose as pictures from
// one camera: grey clay on the grass, its normals as the camera has them, its
// depth (near white) and its bones as sticks.
// Writes <out>/<name>_<pose>_<view>_{clay,normal,depth,sticks}.png.
//   bro-headless demos/menagerie bodies/studio.js -- <out> <creature[|fit.bin|name]> <pose,..> <view,..>
// (With a fit, fit.js's, the body is as that left it and its pictures are `name`'s.)
import { GREY, H, VIEW, W, bent, cameraFor } from "./body.js";
import { bodyOf } from "./load.js";
import { POSES } from "./poses.js";
const fs = require('fs');

const [out, which, poses, views] = bro.app.argv, [creature, fit, called = creature] = which.split('|');
// (In the menagerie's scene, its beasts and birds put away.)
for (let i = 0; i < 4000 && !globalThis.herd?.ready; i++) { wallSleep(10); advanceTime(16); }
const { herd } = globalThis, { scene, vp } = herd;
globalThis.herdHeld = true;
herd.add(0);
for (const f of herd.flocks.splice(0)) { f.still.visible = false; f.flying.visible = false; }
for (const id of ['bar', 'labels']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
scene.setExposure({ mode: 'fixed', ev: 15 });
const floor = scene.findByName('meadow');
let eye = null;
vp.onView((v) => { if (eye) { Object.assign(v, { mode: 'perspective', up: [0, 1, 0] }, eye); delete v.quaternion; } });

/** The sticks as the camera sees them: coloured lines on black, the near over the far. */
function drawSticks(path, sticks, { see }) {
    const px = new Uint8ClampedArray(4 * W * H).fill(0);
    for (let i = 3; i < px.length; i += 4) px[i] = 255;
    const dot = (cx, cy, r, rgb) => {
        for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++)
            if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) px.set(rgb, 4 * (W * y + x));
    };
    const seen = sticks.map(([a, b, i]) => [see(...a), see(...b), i]).sort((p, q) => q[0][2] + q[1][2] - p[0][2] - p[1][2]);
    for (const [a, b, i] of seen) {
        const h = (i * 0.381966) % 1 * 6, rgb = [0, 4, 2].map((o) => 255 * Math.max(0, Math.min(1, Math.abs((h + o) % 6 - 3) - 1)));
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
        for (let j = 0; j <= n; j++) dot(a[0] + (b[0] - a[0]) * j / Math.max(1, n), a[1] + (b[1] - a[1]) * j / Math.max(1, n), 5, rgb);
        for (const e of [a, b]) dot(e[0], e[1], 8, [255, 255, 255]);
    }
    bro.image.encodePngFile(path, px, W, H, 4);
}

function shot(path) {
    for (let i = 0; i < 12; i++) { advanceTime(1000 / 60); flush(); }
    screenshot(path);
    // (Its middle, W by H of it, at W by H.)
    const full = bro.image.decodeOriented(path), k = full.height / H, x0 = (full.width - W * k) / 2, px = new Uint8ClampedArray(4 * W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = Math.min(full.width - 1.001, x0 + (x + 0.5) * k - 0.5), v = Math.min(full.height - 1.001, Math.max(0, (y + 0.5) * k - 0.5)), i = u | 0, j = v | 0, f = u - i, g = v - j;
        for (let c = 0; c < 4; c++) {
            const at = (a, b) => full.pixels[4 * (full.width * b + a) + c];
            px[4 * (W * y + x) + c] = (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g;
        }
    }
    bro.image.encodePngFile(path, px, W, H, 4);
}

let body = (await bodyOf(creature))(), P = body.mesh.positions, N = body.mesh.normals;
if (fit) {
    const raw = fs.readFileSync(fit), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    body = (await bodyOf(creature))(Number(all[0].toFixed(5)));
    const n = body.mesh.positions.length;
    if (all.length !== 1 + 2 * n) throw new Error(`${fit} is of another mesh: ${all.length} numbers for ${n}`);
    P = all.slice(1, 1 + n); N = all.slice(1 + n);
}
for (const pose of poses.split(',')) for (const view of views.split(',')) {
    const { positions, normals, sticks } = bent(body, POSES[creature][pose], VIEW[view], P, N), cam = cameraFor(positions);
    const name = `${out}/${called}_${pose}_${view}`;
    drawSticks(`${name}_sticks.png`, sticks, cam);
    for (let i = 0; i < positions.length; i += 3) positions[i] -= cam.shift;
    const node = scene.createMesh({ data: new Mesh({ positions, normals, indices: body.mesh.indices }), color: GREY, roughness: 0.65, metallic: 0 });
    const look = (near, far) => ({ position: [0, cam.y + 0.9, cam.d], target: [0, cam.y, 0], fov: cam.fov, near, far });
    // (Clay with its ground needs a far view; the maps a tight one, for depth.)
    eye = look(0.1, 1000);
    floor.visible = true;
    shot(`${name}_clay.png`);
    floor.visible = false;
    const half = Math.max(2.2, cam.d > 11 ? cam.d / 8 + 0.3 : 0);   // (a long one's whole length)
    eye = look(cam.d - half, cam.d + half);
    scene.setDebugView('normals');
    shot(`${name}_normal.png`);
    scene.setDebugView('view_depth');
    shot(`${name}_depth.png`);
    scene.setDebugView(null);
    // (Near white, its ground black, as depth pictures are given to image models.)
    const dm = bro.image.decodeOriented(`${name}_depth.png`), nm = bro.image.decodeOriented(`${name}_normal.png`);
    const on = (i) => nm.pixels[i] + nm.pixels[i + 1] + nm.pixels[i + 2] > 12;
    // (Its edge is blended with the empty ground, which is as near as can be: the range is of what
    // lies well inside it, and at its edge each takes the furthest of those about it.)
    const raw = Float32Array.from({ length: W * H }, (_, i) => dm.pixels[4 * i]), row = 4 * W, inside = (i) => [-16, 16, -4 * row, 4 * row].every((o) => on(i + o));
    // (All but a hundredth of it at either end: a toe or a horn nearer than all the rest would leave the rest dark.)
    const many = new Uint32Array(256); let all = 0;
    for (let i = 4 * row; i < dm.pixels.length - 4 * row; i += 4) if (on(i) && inside(i)) { many[raw[i / 4]]++; all++; }
    const past = (share) => { let s = 0; for (let v = 0; v < 256; v++) { s += many[v]; if (s > share * all) return v; } return 255; }, lo = past(0.01), hi = past(0.99);
    for (let i = 0; i < dm.pixels.length; i += 4) {
        let far = raw[i / 4];
        if (on(i) && far < lo + 0.3 * (hi - lo) && !inside(i)) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) far = Math.max(far, raw[i / 4 + y * W + x] || 0);
        const g = on(i) ? 255 - 150 * Math.max(0, Math.min(1, (far - lo) / Math.max(1, hi - lo))) : 0;
        dm.pixels[i] = dm.pixels[i + 1] = dm.pixels[i + 2] = g; dm.pixels[i + 3] = 255;
    }
    bro.image.encodePngFile(`${name}_depth.png`, dm.pixels, dm.width, dm.height, 4);
    console.log(`STUDIO ${name} depth ${lo}..${hi}`);
    node.destroy();
}
