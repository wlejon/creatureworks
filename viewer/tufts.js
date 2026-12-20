// Tufts of grass stood on a surface, where they are said to grow:  tufts(scene, read, modules, { count, at(i, random) -> { p: [x, y, z], grown } | null }) -> its node
const mix = (a, b, t) => a + (b - a) * t;
export function tufts(scene, read, modules, { count, at, hook = 'turf.bk', uniforms = { time: 0, dry: 0 }, stout = 1 }) {   // (stout: how broad its blades are, of a tall tuft's)
    let seed = 7; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    // One tuft: blades out of one root, the outer ones lying over farther; each a bent strip that narrows to its tip.
    const P = [], N = [], C = [], I = [], BLADES = 16, SEGS = 4;
    for (let b = 0; b < BLADES; b++) {
        const a = random() * 2 * Math.PI, out = Math.sqrt(random()), long = mix(0.2, 0.12, out) * mix(0.7, 1.3, random()), lie = mix(0.1, 0.95, out), w = stout * mix(0.0016, 0.003, random()), root = [0.035 * out * Math.cos(a), 0.035 * out * Math.sin(a)], turn = a + mix(-0.6, 0.6, random()), d = [Math.cos(turn), Math.sin(turn)], kind = random(), first = P.length / 3;
        for (let s = 0; s <= SEGS; s++) {
            const u = s / SEGS, e = lie * u * (0.6 + 0.8 * u), far = long * u * Math.sin(Math.min(1.4, e)), up = long * u * Math.cos(Math.min(1.4, e)), k = w * (1 - u ** 1.6) + 0.0002;
            for (const side of [-1, 1]) { P.push(root[0] + d[0] * far - d[1] * k * side, up - 0.01, root[1] + d[1] * far + d[0] * k * side); N.push(-d[0] * 0.6, 0.8, -d[1] * 0.6); C.push(u, kind, 0, 1); }
            if (s) { const q = first + 2 * s; I.push(q - 2, q - 1, q, q, q - 1, q + 1); }
        }
    }
    const rows = []; for (let i = 0; i < count; i++) { const g = at(i, random); if (!g) continue; const a = random() * 2 * Math.PI, s = g.grown * mix(0.75, 1.25, random()), c = s * Math.cos(a), q = s * Math.sin(a), [x, y, z] = g.p; rows.push(c, 0, q, x, 0, s, 0, y, -q, 0, c, z, x, z, 0, 1); }
    const node = scene.createInstancedMesh({ name: 'tufts', mesh: new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(C), indices: new Uint32Array(I) }), capacity: rows.length / 16, instances: new Float32Array(rows), roughness: 0.6, twoSided: true, castsShadow: false });
    node.setShader({ module: read(`viewer/${hook}`), file: hook, modules, uniforms });
    return node;
}
