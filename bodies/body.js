// The crude bodies, posed by their bones, and the cameras that look at them.
import { skinned as skinOver } from "/lib/nature/beast.js";

/** (A body keeps the parts it was built of: own.js finds its muscles among them.) */
export const skinned = (frame, parts, opts) => ({ ...skinOver(frame, parts, opts), parts });
export const W = 1216, H = 864, GREY = [0.55, 0.52, 0.5];
export const both = (x, y, z) => [[x, y, z], [-x, y, z]];
export const deer = (D, cell = 0.0125, real = false) => ({ ...D.mouth.hang({ frame: D.frame, ...skinned(D.frame, D.parts(), { ...D.opts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: D.mouth, mid: 0.05, tips: {} });
/** Azimuths, from before it (0) round its left. `quarter` is kept back: no picture is made from it. */
export const VIEW = { side: Math.PI / 2, front: 0.6, rear: 2.45, far: -Math.PI / 2, quarter: 1.1, behind: 2.0 };

const rot = ([x, y, z]) => {
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
    // (Ry Rx Rz, rows.)
    return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
};
const mul = (a, b) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]));
const app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]);

/** Where each bone stands under `pose` ({ bone: [x, y, z] radians, lift }): its turn and its place. */
function place(frame, pose) {
    const done = [];
    for (const [i, [name, at, parent]] of frame.bones.entries()) {
        const own = rot(pose[name] ?? [0, 0, 0]), p = parent >= 0 && i ? done[parent] : null;
        if (!p) { done.push({ m: own, at: [at[0], at[1] + (pose.lift ?? 0), at[2]] }); continue; }
        const rest = frame.at[parent], d = app(p.m, at.map((v, k) => v - rest[k]));
        done.push({ m: mul(p.m, own), at: d.map((v, k) => v + p.at[k]) });
    }
    return done;
}

/** The body bent into `pose` and turned for a camera that always looks down -z: its places and normals, and its bones as sticks. */
export function bent(body, pose, azimuth, P = body.mesh.positions, N = body.mesh.normals) {
    const { frame, skin } = body, W4 = skin.boneWeights, B4 = skin.boneIndices;
    const at = place(frame, pose), n = P.length / 3, p = new Float32Array(3 * n), q = new Float32Array(3 * n);
    const c = Math.cos(-azimuth), s = Math.sin(-azimuth);
    let low = Infinity;
    for (let i = 0; i < n; i++) {
        let x = 0, y = 0, z = 0, u = 0, v = 0, w = 0, sum = 0;
        for (let k = 0; k < 4; k++) {
            const g = W4[4 * i + k];
            if (!g) continue;
            const b = at[B4[4 * i + k]], r = frame.at[B4[4 * i + k]], m = b.m, dx = P[3 * i] - r[0], dy = P[3 * i + 1] - r[1], dz = P[3 * i + 2] - r[2];
            const nx = N[3 * i], ny = N[3 * i + 1], nz = N[3 * i + 2];
            x += g * (m[0] * dx + m[1] * dy + m[2] * dz + b.at[0]); y += g * (m[3] * dx + m[4] * dy + m[5] * dz + b.at[1]); z += g * (m[6] * dx + m[7] * dy + m[8] * dz + b.at[2]);
            u += g * (m[0] * nx + m[1] * ny + m[2] * nz); v += g * (m[3] * nx + m[4] * ny + m[5] * nz); w += g * (m[6] * nx + m[7] * ny + m[8] * nz);
            sum += g;
        }
        x /= sum; y /= sum; z /= sum;
        const l = Math.hypot(u, v, w) || 1, zc = z - body.mid;
        p.set([c * x + s * zc, y, -s * x + c * zc], 3 * i);
        q.set([(c * u + s * w) / l, v / l, (-s * u + c * w) / l], 3 * i);
        low = Math.min(low, y);
    }
    // (Its lowest place on the ground, or `air` m over it.)
    const up = (pose.air ?? 0) - low;
    for (let i = 0; i < n; i++) p[3 * i + 1] += up;
    // Its bones as sticks, [from, to, which]: each joint to its parent's, and on to its `tips`.
    const turned = ([x, y, z]) => [c * x + s * (z - body.mid), y + up, -s * x + c * (z - body.mid)], sticks = [];
    for (const [i, [name, , parent]] of frame.bones.entries()) {
        if (i && parent >= 0) sticks.push([turned(at[parent].at), turned(at[i].at), i]);
        for (const tip of body.tips[name] ?? []) sticks.push([turned(at[i].at), turned(app(at[i].m, tip.map((v, k) => v - frame.at[i][k])).map((v, k) => v + at[i].at[k])), i + 0.5]);
    }
    return { positions: p, normals: q, sticks, up };
}

/** The camera for a body so bent: the whole of it in the frame, in its middle, with a little room round it.
 * (x is moved by -shift first. see(x, y, z) is the pixel it falls on and how deep, in metres.) */
export function cameraFor(p) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p[i]); hi[i % 3] = Math.max(hi[i % 3], p[i]); }
    const high = Math.max(hi[1] - lo[1], (hi[0] - lo[0]) * H / W) * 1.2, long = Math.hypot(hi[0] - lo[0], hi[2] - lo[2]), d = long > 4.2 ? 4 * long : 11, y = (lo[1] + hi[1]) / 2;
    return camera({ d, y, shift: (lo[0] + hi[0]) / 2, fov: 2 * Math.atan(high / 2 / d) * 180 / Math.PI });
}
export function camera({ d, y, shift, fov }) {
    const l = Math.hypot(0.9, d), fy = -0.9 / l, fz = -d / l, k = H / 2 / Math.tan(fov * Math.PI / 360);
    const see = (px, py, pz) => { const dy = py - y - 0.9, dz = pz - d, deep = fy * dy + fz * dz; return [W / 2 + k * (px - shift) / deep, H / 2 - k * (-fz * dy + fy * dz) / deep, deep]; };
    // (The way right, up and back to the eye, in the turned body's space: rows.)
    return { d, y, shift, fov, k, see, axes: [1, 0, 0, 0, -fz, fy, 0, -fy, -fz] };
}
