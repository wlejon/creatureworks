// Draws a body of pieces (bugs.js, flies.js) as its bones are: shell, eyes, bristles and wings each of their own stuff.
//   drawer(scene, body) -> { pose(at, sweep?) }   at: 16 numbers a bone; fluff: how far its coat stands out (`puff`); sweep: the same at moments its wings are seen at all together, as a wing too fast to see is
import { facing } from "./skin.js";
import { KIND } from "./bugs.js";
import { laps } from "./drape.js";
import { HOME } from "../tools/home.js";
const FEATHER = require('fs').readFileSync(`${HOME}/bodies/feather.bk`, 'utf8');

const ONE = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const one = (count) => { const w = new Float32Array(4 * count); for (let i = 0; i < count; i++) w[4 * i] = 1; return new bro.rigging.SkinData({ boneWeights: w, boneIndices: new Uint32Array(4 * count), inverseBindMatrices: ONE, boneCount: 1 }); };
export function drawer(scene, { positions: P, indices: I, colors, uvs, bone, bone2, blend, kind, bones, look, puff, drape, plumed }) {
    const n = P.length / 3, N = facing(P, I), R = bones.map((b) => b.at), to = new Int32Array(n);
    if (plumed) for (let k = 3 * plumed.from; k < 3 * n; k++) N[k] = plumed.soft[k];
    const parts = KIND.map((name, k) => {
        to.fill(-1); const from = [], tri = [];
        for (let t = 0; t < I.length; t += 3) if (kind[I[t]] === k) for (let e = 0; e < 3; e++) { const i = I[t + e]; if (to[i] < 0) { to[i] = from.length; from.push(i); } tri.push(to[i]); }
        const pick = (A, m) => { const o = new Float32Array(m * from.length); for (let i = 0; i < from.length; i++) for (let a = 0; a < m; a++) o[m * i + a] = A[m * from[i] + a]; return o; };
        return { name, from, indices: new Uint32Array(tri), colors: pick(colors, 4), uvs: pick(uvs, 2), coat: name === 'shell' ? look.coat : null, rough: { shell: look.rough, wet: 0.1, bristle: 0.55, clear: look.wing, scales: look.wing, vane: look.vane, plume: 0.9 }[name], skin: name === 'shell' && look.coat ? one(from.length) : null, nodes: [] };
    }).filter((p) => p.indices.length);
    /** A part's places and the way they face, its bones being `at`. */
    const posed = (from, at, fluff, shut) => {
        const p = new Float32Array(3 * from.length), q = new Float32Array(3 * from.length);
        for (let j = 0; j < from.length; j++) {
            const i = from[j], o = 3 * i, e = 3 * j, w = blend ? blend[i] : 0; let out = fluff && puff && i >= puff.from && i < puff.from + puff.count ? puff.much * fluff * puff.share[i - puff.from] : 0; if (plumed && i >= plumed.from) out += plumed.over[i] * shut[P[o] > 0 ? 0 : 1];
            for (let s = 0; s < (w > 0 ? 2 : 1); s++) {
                const b = s ? bone2[i] : bone[i], k = s ? w : 1 - w, m = 16 * b, r = R[b], u = N[o], v = N[o + 1], t = N[o + 2], x = P[o] + out * u - r[0], y = P[o + 1] + out * v - r[1], z = P[o + 2] + out * t - r[2];
                for (let a = 0; a < 3; a++) { p[e + a] += k * (at[m + a] * x + at[m + 4 + a] * y + at[m + 8 + a] * z + at[m + 12 + a]); q[e + a] += k * (at[m + a] * u + at[m + 4 + a] * v + at[m + 8 + a] * t); }
            }
        }
        // (What lies on its sides as its wings are shut: how far out its body is there, and a little more.)
        if (drape && (shut[0] > 0 || shut[1] > 0)) {
            const m = 16 * drape.bone, r = R[drape.bone];
            for (let j = 0; j < from.length; j++) {
                const lies = drape.lies[from[j]]; if (lies < -0.5) continue; // (-1: not of a wing; a little under 0: within its body, shut)
                const e = 3 * j, dx = p[e] - at[m + 12], dy = p[e + 1] - at[m + 13], dz = p[e + 2] - at[m + 14], vx = dx * at[m] + dy * at[m + 1] + dz * at[m + 2], vy = dx * at[m + 4] + dy * at[m + 5] + dz * at[m + 6], vz = dx * at[m + 8] + dy * at[m + 9] + dz * at[m + 10], s = P[3 * from[j]] > 0 ? 1 : -1, k = shut[s > 0 ? 0 : 1], [X, Y] = laps(drape, vy + r[1], vz + r[2], lies + 1.5 * (puff?.much ?? 0.07) * fluff), by = (s * X - r[0] - vx) * k, up = (Y - r[1] - vy) * k;
                for (let a = 0; a < 3; a++) p[e + a] += by * at[m + a] + up * at[m + 4 + a];
            }
            // (Those lying there face as they lie now; the rest as their bones have them.)
            if (from.length && drape.lies[from[0]] >= 0) { if (!plumed) return { positions: p, normals: null }; return { positions: p, normals: q, lain: (f) => { for (let j = 0; j < from.length; j++) if (from[j] < plumed.from) for (let a = 0; a < 3; a++) q[3 * j + a] = f[3 * j + a]; } }; }
        }
        return { positions: p, normals: q };
    };
    return {
        pose(at, sweep, fluff = 0, shut = [0, 0], only) {
            for (const part of parts) {
                if (only && !only.includes(part.name)) continue;
                const wing = part.name === 'clear' || part.name === 'scales', shown = wing && sweep?.length ? sweep : [at], thin = wing && shown.length > 1;
                for (let g = 0; g < shown.length; g++) {
                    const set = posed(part.from, shown[g], fluff, shut); set.normals ??= facing(set.positions, part.indices); if (set.lain) { set.lain(facing(set.positions, part.indices)); delete set.lain; }
                    const mesh = new Mesh({ ...set, indices: part.indices, colors: part.colors, uvs: part.uvs }), old = part.nodes[g];
                    if (part.skin) { part.nodes[g] = scene.createSkinnedMesh({ mesh, skin: part.skin, roughness: part.rough, metallic: 0, coat: part.coat }); old?.destroy(); }
                    else if (old) old.updateMesh(mesh);
                    // (A wing seen at several moments at once: each as faint as its share of the time.)
                    else part.nodes[g] = scene.createMesh({ data: mesh, roughness: thin ? 0.6 : part.rough, metallic: 0, ...(part.name === 'clear' || thin ? { color: [1, 1, 1, thin ? Math.min(0.99, 1.5 / shown.length) : 0.99], vertexColorTint: true, castsShadow: part.name === 'scales', twoSided: true } : part.name === 'plume' ? { castsShadow: false } : part.name === 'vane' || (part.name === 'scales' && look.thin) ? { twoSided: true, alphaCutoff: 0.5 } : {}) });
                    if (!old && !thin && !part.skin && (part.name === 'vane' || (part.name === 'scales' && look.thin))) part.nodes[g].setShader({ module: FEATHER, file: 'feather.bk', uniforms: { thin: look.sheer ?? 0.15, gloss: 0.72 } });
                }
            }
        },
        count: n,
    };
}
