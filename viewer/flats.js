// Wide open tidal flats: grey mud and a mirror skin of shallow water as far as one can see, with no tree and nowhere to hide.
//   flats(scene, read, way) -> { draw(t, slide?), destroy() }
const steps = (a, b, least, far) => {
    const out = []; for (let v = a; v <= b; v += least) out.push(v);
    for (let d = least, v = out.at(-1); v < far;) { d *= 1.14; v += d; out.push(v); }
    for (let d = least, v = out[0]; v > -far;) { d *= 1.14; v -= d; out.unshift(v); }
    return out;
};
export function flats(scene, read, all = [[0, 0]]) {
    const modules = { grain: read('viewer/skins/common.bk') };
    const xs = all.map((p) => p[0]), zs = all.map((p) => p[1]);
    const box = [Math.min(...xs) - 10, Math.max(...xs) + 10, Math.min(...zs) - 10, Math.max(...zs) + 10];
    const X = steps(box[0], box[1], 0.25, 1800), Z = steps(box[2], box[3], 0.25, 1800);
    const w = X.length, h = Z.length, P = new Float32Array(3 * w * h), N = new Float32Array(3 * w * h), I = new Uint32Array(6 * (w - 1) * (h - 1));
    let k = 0, n = 0;
    for (const z of Z) for (const x of X) { P.set([x, 0, z], 3 * k); N[3 * k + 1] = 1; k++; }
    for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) { const a = j * w + i; I.set([a, a + w, a + 1, a + 1, a + w, a + w + 1], n); n += 6; }
    const land = scene.createMesh({ name: 'flats', data: new Mesh({ positions: P, normals: N, indices: I }), roughness: 0.4, metallic: 0, castsShadow: false });
    land.setShader({ module: read('viewer/flats.bk'), file: 'flats.bk', modules, uniforms: { time: 0, slide: [0, 0] } });
    return {
        land,
        draw(t, slide = null) { land.setShaderUniform('time', t); if (slide) land.setShaderUniform('slide', slide); },
        destroy() { land.destroy(); },
    };
}
