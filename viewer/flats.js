// Wide open tidal flats: grey mud and a mirror skin of shallow water as far as one can see, with no tree and nowhere to hide.
//   flats(scene, read, way) -> { stir([gone.js's...]), draw(t, slide?), destroy() }
const steps = (a, b, least, far) => {
    const out = []; for (let v = a; v <= b; v += least) out.push(v);
    for (let d = least, v = out.at(-1); v < far;) { d *= 1.14; v += d; out.push(v); }
    for (let d = least, v = out[0]; v > -far;) { d *= 1.14; v -= d; out.unshift(v); }
    return out;
};
export function flats(scene, read, all = [[0, 0]]) {
    const modules = { grain: read('lib/look/skins/common.bk') };
    const xs = all.map((p) => p[0]), zs = all.map((p) => p[1]);
    const box = [Math.min(...xs) - 10, Math.max(...xs) + 10, Math.min(...zs) - 10, Math.max(...zs) + 10];
    const X = steps(box[0], box[1], 0.25, 1800), Z = steps(box[2], box[3], 0.25, 1800);
    const w = X.length, h = Z.length, P = new Float32Array(3 * w * h), N = new Float32Array(3 * w * h), I = new Uint32Array(6 * (w - 1) * (h - 1));
    let k = 0, n = 0;
    for (const z of Z) for (const x of X) { P.set([x, 0, z], 3 * k); N[3 * k + 1] = 1; k++; }
    for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) { const a = j * w + i; I.set([a, a + w, a + 1, a + 1, a + w, a + w + 1], n); n += 6; }
    const land = scene.createMesh({ name: 'flats', data: new Mesh({ positions: P, normals: N, indices: I }), roughness: 0.4, metallic: 0, castsShadow: false });
    land.setShader({ module: read('viewer/flats.bk'), file: 'flats.bk', modules, uniforms: { time: 0, slide: [0, 0], first: 0, last: 0 } });
    land.setShaderBuffer('rings', bro.kernel.createBuffer(new Float32Array(4))); let rings = [];
    return {
        land,
        /** What stirs its water: each foot as it comes down and as it is drawn out, and a nose as long as it is in it. Rings go out from there. */
        stir(all) {
            for (const g of all) {
                const big = Math.min(1.6, 0.55 + 0.11 * g.long), tip = g.tip && g.carried('head');
                for (const [t, leg, , down] of g.falls ?? []) { const b = `leg${leg}.3`, r = g.rest(b), f = g.carried(b); for (const [at, k] of [[t, 1], [t + down, 0.6]]) if (at > 0 && at < g.time - 0.1) { const q = f(at, [r[0], r[1], r[2] + 0.03 * g.long]).at; rings.push([q[0], q[2], at, big * k]); } }
                if (tip) for (let t = 0; t < g.time - 0.1; t += 0.22) { const q = tip(t, g.tip).at; if (q[1] < 0.07) rings.push([q[0], q[2], t, 0.45 * big]); }
            }
            rings = rings.sort((a, b) => a[2] - b[2]).slice(0, 512); if (!rings.length) return; const b = bro.kernel.createBuffer(Float32Array.from(rings.flat())); land.setShaderBuffer('rings', b);
        },
        draw(t, slide = null) {
            land.setShaderUniform('time', t); if (slide) land.setShaderUniform('slide', slide);
            if (rings.length) { const last = rings.findIndex((r) => r[2] > t), n = last < 0 ? rings.length : last, first = rings.findIndex((r) => r[2] > t - 5); land.setShaderUniform('last', n); land.setShaderUniform('first', first < 0 ? n : Math.max(first, n - 40)); }
        },
        destroy() { land.destroy(); },
    };
}
