// An egg that lies where it is put until a muzzle rolls it: egg(scene, read, { at: [x, z], r, time, muzzle: (t) -> [x, y, z], warm: (t) -> 0..1, bright }) -> { draw(t), destroy() }
// Where it is at every time is gone through once, from the muzzle's way, so that it can be looked at at any time.
const RATE = 120;
export function egg(scene, read, { at, r, time, muzzle, warm = () => 0, bright = 3000 }) {
    const n = 72, m = 72, P = [], N = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) {
        // (Blunter at one end than the other; it lies on its side.)
        const u = Math.PI * j / n, a = 2 * Math.PI * i / m, x = -Math.cos(u), w = Math.sin(u) * (1 - 0.16 * x), q = [1.32 * x, w * Math.cos(a), w * Math.sin(a)], l = Math.hypot(x / 1.32, q[1], q[2]) || 1; P.push(...q.map((v) => v * r)); N.push(x / 1.32 / l, q[1] / l, q[2] / l);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
    const node = scene.createMesh({ name: 'egg', data: new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) }), roughness: 0.3, metallic: 0, twoSided: true });
    node.setShader({ module: read('viewer/egg.bk'), file: 'egg.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { r, warm: 0, time: 0, bright } });
    // Pushed, it goes as it is pushed; let go, it rolls on a little, and rocks back to lie on its heavier side.
    const S = Math.ceil(time * RATE) + 1, way = new Float32Array(2 * S); let z = at[1], v = 0, roll = 0, spin = 0;
    for (let s = 0; s < S; s++) {
        const [x, y, f] = muzzle(s / RATE), h = y - r, reach = Math.abs(x - at[0]) < 1.1 * r && Math.abs(h) < r ? Math.sqrt(r * r - h * h) : 0, least = f + reach + 0.012; const was = z;
        v += -(Math.sin(2 * roll) * 1.1 + 2.2 * v) / RATE; z += v / RATE; if (reach && z < least && z > f - 0.4 * r) { z = least; v = (z - was) * RATE; }
        spin = (z - was) / r; roll += spin; way[2 * s] = z; way[2 * s + 1] = roll;
    }
    return { draw(t) { const f = Math.max(0, Math.min(S - 1.001, t * RATE)), i = Math.floor(f), u = f - i, a = way[2 * i + 1] + (way[2 * i + 3] - way[2 * i + 1]) * u; node.setPosition(at[0], r, way[2 * i] + (way[2 * i + 2] - way[2 * i]) * u); node.setRotation(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); node.setShaderUniform('warm', warm(t)); node.setShaderUniform('time', t); }, destroy() { node.destroy(); }, rolled: way[2 * S - 2] - at[1] };
}
