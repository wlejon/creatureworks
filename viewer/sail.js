// The petal of ../sails.js.   sail(scene, read) -> { put({ at, q, belly, flap }, t, lies), destroy() }
export function sail(scene, read) {
    const n = 90, m = 72, U = [], P = [], N = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const x = 2 * i / m - 1, v = j / n; U.push(x, v); P.push(0.7 * x, 1.5 * v, 0.2 * Math.sin(9 * x)); N.push(0, 0, 1); if (j < n && i < m) { const a = j * (m + 1) + i; I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } }
    const node = scene.createMesh({ name: 'petal', data: new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(U), indices: new Uint32Array(I) }), roughness: 0.5, metallic: 0, twoSided: true, cullMargin: 3 });
    node.setShader({ module: read('viewer/sail.bk'), file: 'sail.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { belly: 0, flap: 0, time: 0, lies: 1 } });
    return { put({ at, q, belly, flap }, t, lies) { node.setPosition(...at); node.setRotation(...q); for (const [k, v] of Object.entries({ belly, flap, time: t, lies })) node.setShaderUniform(k, v); }, destroy() { node.destroy(); } };
}
