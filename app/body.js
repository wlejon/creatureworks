// The crude bodies, posed by their bones, and the cameras that look at them.
import { skinned as skinOver } from "/lib/nature/beast.js";
import { DEER, deerOpts, deerParts } from "/lib/nature/deer.js";
import { BREAKER, breakerOpts, breakerParts } from "./breaker.js";
import { DRAGON, DRAGON_MOUTH, dragonOpts, dragonParts } from "./dragon.js";
import { LUME, LUME_MOUTH, lumeOpts, lumeParts } from "./lume.js";
import { SHAG, shagOpts, shagParts } from "./shag.js";
import { DRIFTER, DRIFTER_MOUTH, drifterOpts, drifterParts } from "./drifter.js";
import { COIL, COIL_MOUTH, coilOpts, coilParts } from "./coil.js";
import { GIANT, GIANT_MOUTH, giantOpts, giantParts } from "./giant.js";
import { STAG, STAG_MOUTH, stagOpts, stagParts } from "./stag.js";
import { SPRITE, SPRITE_MOUTH, spriteOpts, spriteParts } from "./sprite.js";
import { ELEPHANT, ELEPHANT_MOUTH, elephantOpts, elephantParts } from "./elephant.js";
import { GLIDER, GLIDER_MOUTH, gliderOpts, gliderParts } from "./glider.js";
import { GRAZER, grazerOpts, grazerParts } from "./grazer.js";
import { HUNTER, hunterOpts, hunterParts } from "./hunter.js";
import { MOUSE, mouseOpts, mouseParts } from "./mouse.js";
import { pinna } from "./pinna.js";
import { evenly } from "./hold.js";
import { REEF, reefHold, reefOpts, reefParts } from "./reef.js";
import { SCOLD, SCOLD_MOUTH, scoldOpts, scoldParts } from "./scold.js";
import { WARDEN, wardenOpts, wardenParts } from "./warden.js";
import { BLOOM, bloomHold, bloomOpts, bloomParts } from "./bloom.js";
import { TWAIN,twainOpts, twainParts } from "./twain.js";
import { STRANGE,strangeParts } from "./strange.js";
import { HORSE, HORSE_MOUTH, horseOpts, horseParts } from "./horse.js";
import { SHOAL, SHOAL_MOUTH, shoalOpts, shoalParts } from "./shoal.js";
import { PENDLE, PENDLE_MOUTH, pendleOpts, pendleParts } from "./pendle.js";
import { SHEAR, SHEAR_MOUTH, shearOpts, shearParts } from "./shear.js";

/** (A body keeps the parts it was built of: own.js finds its muscles among them.) */
const skinned = (frame, parts, opts) => ({ ...skinOver(frame, parts, opts), parts });
export const W = 1216, H = 864, GREY = [0.55, 0.52, 0.5];
const both = (x, y, z) => [[x, y, z], [-x, y, z]];
export const BODY = {
    // (`real`: in its own coat's colours, not clay.)
    hind: (cell = 0.0125, real = false) => ({
        frame: DEER, ...skinned(DEER, deerParts(false), { ...deerOpts(false), ...(real ? {} : { coat: () => [...GREY, 0], clay: GREY }), more: (t) => deerOpts(false).more({ ...t, ear: pinna(t, DEER) }), cell }), mid: 0.05,
        tips: { head: [[0, 1.4, 1.06]], 'ear+': [[0.12, 1.7, 0.74]], 'ear-': [[-0.12, 1.7, 0.74]], tail: [[0, 0.92, -0.82]] },
    }),
    stag: (cell = 0.0125, real = false) => ({ ...STAG_MOUTH.hang({ frame: STAG, ...skinned(STAG, stagParts(), { ...stagOpts(), ...(real ? {} : { coat: () => [...GREY, 0], clay: GREY }), cell }) }), mouth: STAG_MOUTH, mid: 0.05, tips: {} }),
    elephant: (cell = 0.0125, real = false) => ({ ...ELEPHANT_MOUTH.hang({ frame: ELEPHANT, ...skinned(ELEPHANT, elephantParts(), { ...elephantOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: ELEPHANT_MOUTH, mid: 0.12, tips: {}, look: [0.68, 0.12] }),
    mouse: (cell = 0.0125, real = false) => ({ frame: MOUSE, ...skinned(MOUSE, mouseParts(), { ...mouseOpts, more: (t) => mouseOpts.more({ ...t, ear: pinna(t, MOUSE) }), cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: -0.52, tips: {}, look: [0.5, -0.52] }),
    glider: (cell = 0.0125, real = false) => ({ ...GLIDER_MOUTH.hang({ frame: GLIDER, ...skinned(GLIDER, gliderParts(), { ...gliderOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: GLIDER_MOUTH, mid: 0, tips: {}, look: [0.75, 0] }),
    hunter: (cell = 0.0075, real = false) => ({ frame: HUNTER, ...skinned(HUNTER, hunterParts(), { ...hunterOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: -0.02, tips: {}, look: [0.55, -0.02] }),
    grazer: (cell = 0.0125, real = false) => ({ frame: GRAZER, ...skinned(GRAZER, grazerParts(), { ...grazerOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.85, 0.08] }),
    breaker: (cell = 0.0125, real = false) => ({ frame: BREAKER, ...skinned(BREAKER, breakerParts(), { ...breakerOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0.05, tips: {}, look: [0.9, 0.05] }),
    dragon: (cell = 0.0125, real = false) => ({ ...DRAGON_MOUTH.hang({ frame: DRAGON, ...skinned(DRAGON, dragonParts(), { ...dragonOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: DRAGON_MOUTH, mid: -0.65, tips: {}, look: [1.0, -0.65] }),
    sprite: (cell = 0.009, real = false) => ({ ...SPRITE_MOUTH.hang({ frame: SPRITE, ...skinned(SPRITE, spriteParts(), { ...spriteOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SPRITE_MOUTH, mid: -0.96, tips: {}, look: [0.65, -0.96] }),
    drifter: (cell = 0.0125, real = false) => ({ ...DRIFTER_MOUTH.hang({ frame: DRIFTER, ...skinned(DRIFTER, drifterParts(), { ...drifterOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: DRIFTER_MOUTH, mid: -0.37, tips: {}, look: [0.9, -0.37] }),
    giant: (cell = 0.0125, real = false) => ({ ...GIANT_MOUTH.hang({ frame: GIANT, ...skinned(GIANT, giantParts(), { ...giantOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: GIANT_MOUTH, mid: 0, tips: {}, look: [1.15, 0] }),
    reef: (cell = 0.0125, real = false) => evenly({ frame: REEF, ...skinned(REEF, reefParts(), { ...reefOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.5, 0] }, reefHold(cell)),
    warden: (cell = 0.0125, real = false) => ({ frame: WARDEN, ...skinned(WARDEN, wardenParts(), { ...wardenOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [1.1, 0] }),
    bloom: (cell= 0.0125, real = false) => bloomHold({ frame: BLOOM, ...skinned(BLOOM, bloomParts(), { ...bloomOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.7, 0] }),
    twain: (cell= 0.0125, real = false) => ({ frame: TWAIN, ...skinned(TWAIN, twainParts(), { ...twainOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.6, 0] }),
    scold: (cell = 0.006, real = false) => ({ ...SCOLD_MOUTH.hang({ frame: SCOLD, ...skinned(SCOLD, scoldParts(), { ...scoldOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SCOLD_MOUTH, mid: 0, tips: {}, look: [0.6, 0] }),
    coil: (cell = 0.0125, real = false) => ({ ...COIL_MOUTH.hang({ frame: COIL, ...skinned(COIL, coilParts(), { ...coilOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: COIL_MOUTH, mid: 0, tips: {}, look: [0.3, 2.5] }),
    lume: (cell = 0.0075, real = false) => ({ ...LUME_MOUTH.hang({ frame: LUME, ...skinned(LUME, lumeParts(), { ...lumeOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: LUME_MOUTH, mid: -0.12, tips: {}, look: [0.75, -0.12] }),
    horse: (cell = 0.0125, real = false) => ({ ...HORSE_MOUTH.hang({ frame: HORSE, ...skinned(HORSE, horseParts(), { ...horseOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: HORSE_MOUTH, mid: 0.1, tips: {}, look: [1.05, 0.2, 3.9] }),
    shoal: (cell = 0.0125, real = false) => ({ ...SHOAL_MOUTH.hang({ frame: SHOAL, ...skinned(SHOAL, shoalParts(), { ...shoalOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SHOAL_MOUTH, mid: -0.05, tips: {}, look: [0.9, -0.05] }),
    pendle: (cell = 0.0125, real = false) => ({ ...PENDLE_MOUTH.hang({ frame: PENDLE, ...skinned(PENDLE, pendleParts(), { ...pendleOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: PENDLE_MOUTH, mid: 0, tips: {}, look: [0.9, 0] }),
    shear: (cell =0.0125, real = false) => ({ ...SHEAR_MOUTH.hang({ frame: SHEAR, ...skinned(SHEAR, shearParts(), { ...shearOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SHEAR_MOUTH, mid: -0.06, tips: {}, look: [0.85, -0.06] }),
    shag: (cell = 0.0125, real = false) => ({ frame: SHAG, ...skinned(SHAG, shagParts(), { ...shagOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.6, 0] }),
    strange: (cell = 0.0125) => ({
        frame: STRANGE, ...skinned(STRANGE, strangeParts(), { cell, melt: 0.03, share: 0.06, coat: () => [...GREY, 0] }), mid: -0.15,
        tips: {
            head: [[0, 1.1, 1.42], ...both(0.52, 1.2, 1.14)], tail: both(0.3, 1.5, -1.75), toes: [[0, 0.035, -0.34]],
            'hand+': [[0.74, 0.03, 0.86]], 'hand-': [[-0.74, 0.03, 0.86]], 'claw+': [[0.17, 0.82, 1.0]], 'claw-': [[-0.17, 0.82, 1.0]],
        },
    }),
};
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

/** How long each animal's neck is against the one it was built and drawn with. */
export const NECK = { hind: 0.78, stag: 0.78 };
/** The body with its neck drawn in along itself to that length: its bones, its mesh, and `P`, places of the same skin.
 * (Its pictures show it as it was built, so its flesh is fitted to that, and this is done after.) */
export function necked(creature, body, P = null) {
    const k = NECK[creature]; if (!k) return body;
    // (Each read of a skin.* array is a copy of it: read once.)
    const { frame, skin, mesh } = body, W4 = skin.boneWeights, B4 = skin.boneIndices, of = frame.of, a = frame.at[of.neck0], b = frame.at[of.head], d = b.map((v, i) => v - a[i]), dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, along = (x, y, z) => Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / dd));
    const kind = frame.bones.map(([n]) => (/^(head|ear|jaw)/.test(n) ? 1 : /^neck/.test(n) ? 2 : 0)), moved = (p, g) => p.map((v, i) => v + (k - 1) * g * d[i]);
    const at = frame.at.map((p, i) => (kind[i] ? moved(p, kind[i] === 1 ? 1 : along(...p)) : p));
    const n = mesh.positions.length / 3, g = new Float32Array(n), M = mesh.positions;
    for (let i = 0; i < n; i++) { const t = along(M[3 * i], M[3 * i + 1], M[3 * i + 2]); let sum = 0; for (let e = 0; e < 4; e++) { const w = W4[4 * i + e], c = kind[B4[4 * i + e]]; sum += w; g[i] += w * (c === 1 ? 1 : c ? t : 0); } g[i] /= sum; }
    const draw = (A) => { const o = Float32Array.from(A); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) o[3 * i + e] += (k - 1) * g[i] * d[e]; return o; };
    if (P) P.set(draw(P));
    return { ...body, frame: { ...frame, at, bones: frame.bones.map(([name, , ...more], i) => [name, at[i], ...more]) }, mesh: { positions: draw(M), normals: mesh.normals, indices: mesh.indices, colors: mesh.colors } };
}
