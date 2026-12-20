// A creature's two wings of skin (bodies/wing.js), live.
//   wings(scene, spec, bones [[name, at]...], { hook, grain }) -> { count, pose(at, states [left, right]), move(x, y, z, yaw), destroy() }
import { winged } from "../bodies/wing.js";
/** How a wing looks if its spec's `look` says nothing else (wing.bk's Look): the glider's. */
const PLAIN = { dark: [0.05, 0.034, 0.034, 0], pale: [0.1, 0.068, 0.06, 0], vein: [0.05, 0.015, 0.016, 0.55], edge: [0.17, 0.125, 0.1, 0.6], arm: [0.02, 0.018, 0.02, 0], limb: [0.055, 0.045, 0.044, 0], claw: [0.3, 0.25, 0.18, 0], glow: [0, 0, 0, 0], see: [1, 1, 0, 0] };
export function wings(scene, spec, bones, { hook, grain }, scale = 1) {
    const w = winged(spec, bones.map(([name, at]) => ({ name, at }))), n = w.count, limbs = w.tubes.length;
    const see = (spec.look?.see ?? PLAIN.see).slice(0, 2), P = new Float32Array(3 * n), N = new Float32Array(3 * n), both = [1, -1].map((side) => {
        // (The right one is the left's mirror: its triangles wound the other way.)
        const I = Uint32Array.from(w.indices); if (side > 0) for (let t = 0; t < I.length; t += 3) [I[t + 1], I[t + 2]] = [I[t + 2], I[t + 1]];
        const V = new Float32Array(16 * n);
        for (let i = 0; i < n; i++) { const [k, u, v] = w.uv[i], o = 16 * i, what = i < w.skins ? 0 : k - w.sheets.length === limbs - 1 ? 2 : 1; V[o + 4] = 1; const t = w.tubes[k - w.sheets.length], r = t?.radius(0.4); V[o + 6] = i < w.skins ? w.rest[3 * i] : r * Math.cos(v * 2 * Math.PI); V[o + 7] = i < w.skins ? w.rest[3 * i + 2] : t.long * u + 3 * k; V[o + 8] = what; V[o + 9] = u; V[o + 10] = i < w.skins ? v : 0.5 + r * Math.sin(v * 2 * Math.PI);   // (a limb: round it and along it, whatever way it lies)
 V[o + 11] = 1; V[o + 12] = 1; V[o + 15] = 1; }
        const buffer = bro.kernel.createBuffer(V), pick = (a, m) => { const o = new Float32Array(m * n); for (let i = 0; i < n; i++) for (let e = 0; e < m; e++) o[m * i + e] = V[16 * i + a + e]; return o; };
        const node = scene.createMesh({ name: `wing${side}`, data: new Mesh({ positions: Float32Array.from(w.rest), normals: pick(3, 3), uvs: pick(6, 2), colors: pick(8, 4), indices: I }), roughness: 0.55, metallic: 0, twoSided: true, flesh: true, subsurface: 0.5, cullMargin: 4 });
        node.setShader({ module: hook, file: 'wing.bk', modules: { grain }, uniforms: { ...PLAIN, ...spec.look, see: [...(spec.look?.see ?? PLAIN.see).slice(0, 2), scale, 0] } }); node.setScale(scale, scale, scale); node.setVertexBuffer(buffer, { min: [-4, -3, -4], max: [4, 5, 4] });
        return { side, node, buffer, V };
    });
    return {
        count: 2 * n,
        pose(at, states) { both.forEach(({ side, node, buffer, V }, k) => { w.draw(at, side, states[k], P, N); put(V, P, N, n, side); buffer.write(V); node.setShaderUniform('see', [...see, scale, Math.max(0, Math.min(1, states[k].fold ?? 0))]); }); },
        put(p, q) { for (const { node } of both) { node.setPosition(...p); node.setRotation(...q); } },
        move(x, y, z, yaw = 0) { for (const { node } of both) { node.setPosition(x, y, z); node.setRotation(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); } },
        destroy() { for (const { node, buffer } of both) { node.destroy(); buffer.destroy(); } },
    };
}
function put(V, P, N, n, side) { for (let i = 0, o = 0, q = 0; i < n; i++, o += 16, q += 3) { V[o] = P[q]; V[o + 1] = P[q + 1]; V[o + 2] = P[q + 2]; V[o + 3] = -side * N[q]; V[o + 4] = -side * N[q + 1]; V[o + 5] = -side * N[q + 2]; } }
