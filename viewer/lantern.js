// Lanterns: bells of the air, a crowd of them (lantern.bk has their shape and how each moves).
//   lanterns(scene, read, { at: [[x, y, z, size, colour 0..1]...], when: [in step from, to, fright, shine again (s)], glow (nits), beat (s) }) -> { draw(t), where(i, t), destroy(), count }
const TAU = 2 * Math.PI, smooth = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, fract = (x) => x - Math.floor(x);

/** One of them, a mesh that says what each of its vertices is: colour [what: 0 bell, 0.2 heart, 0.5 arm, 1 thread; which; how far along], uv.x round or across it. */
function one() {
    const P = [], N = [], U = [], C = [], I = [];
    const sheet = (kind, id, rows, cols, across) => { const first = P.length / 3; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const s = j / rows, u = across(i / cols); P.push(0.01 * u, 1 - 4 * s, 0.01 * s); N.push(0, 1, 0); U.push(u, s); C.push(kind, id, s, 1); } for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = first + j * (cols + 1) + i; I.push(a, a + cols + 1, a + 1, a + 1, a + cols + 1, a + cols + 2); } };
    sheet(0.2, 0, 12, 32, (u) => u);
    for (let i = 0; i < 4; i++) sheet(0.5, (i + 0.5) / 4, 150, 8, (u) => 2 * u - 1);
    for (let i = 0; i < 32; i++) sheet(1, i / 32, 44, 4, (u) => u);
    sheet(0, 0, 36, 160, (u) => u);
    return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(U), colors: new Float32Array(C), indices: new Uint32Array(I) });
}

export function lanterns(scene, read, { at, when = [1e6, 1e6 + 1, 1e6, 1e6], glow, beat = 3.4, lights = 3 }) {
    const owns = at.map(([, , , , hue], i) => [fract(0.13 + 0.618 * i), 1.6 * (fract(0.37 + 0.414 * i) - 0.5), hue, fract(0.21 + 0.732 * i)]);
    const node = scene.createInstancedMesh({ name: 'lanterns', mesh: one(), capacity: at.length, instances: new Float32Array(at.flatMap(([x, y, z, s], i) => [s, 0, 0, x, 0, s, 0, y, 0, 0, s, z, ...owns[i]])), color: [1, 1, 1, 0.5], roughness: 0.15, twoSided: true, castsShadow: false, restless: true });
    node.setShader({ module: read('viewer/lantern.bk'), file: 'lantern.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { when, time: 0, glow, beat, off: 0 } });
    // (lantern.bk's phase, fright and at_time.)
    const phase = (o, t) => t / beat + o[1] * (1 - smooth(when[0], when[1], t)), fright = (o, t) => t - when[2] - 0.9 * o[3];
    const carried = (o, t) => { const k = 37 * o[0], x = phase(o, t), f = fright(o, t), away = smooth(0.12, 1.7, f) * (1 - smooth(4, 17, f)); return [0.9 * Math.sin(0.11 * t + k) + 0.5 * Math.sin(0.23 * t + 2.3 * k) + 1.5 * away * Math.sin(3.1 * k), 0.4 * Math.sin(0.17 * t + 1.7 * k) - 0.16 * Math.sin(TAU * (x - 0.1)) + 2.6 * away, 0.9 * Math.cos(0.13 * t + 1.3 * k) + 0.4 * Math.sin(0.29 * t + k) + 1.5 * away * Math.cos(3.1 * k)]; };
    const where = (i, t) => { const [x, y, z, s] = at[i], c = carried(owns[i], t); return [x + s * c[0], y + s * c[1], z + s * c[2]]; };
    const hue = (h) => (h < 0.42 ? [0.15, 0.65, 1] : h < 0.85 ? [1, 0.3, 0.65] : [1, 0.65, 0.25]);
    // (The first few light what is under them.)
    const lamps = at.slice(0, lights).map(([x, y, z, s, h]) => ({ s, l: scene.createLight({ type: 'point', position: [x, y, z], color: hue(h), intensity: 0, range: 9 * Math.max(0.5, s), castsShadow: false }) }));
    return {
        where, count: at.length * 30000,
        draw(t) { node.setShaderUniform('time', t); lamps.forEach(({ s, l }, i) => { const o = owns[i], x = fract(phase(o, t) - 0.2), wave = smooth(0, 0.1, x) * Math.exp(-5 * x), dark = smooth(0, 0.18, fright(o, t)) * (1 - smooth(when[3] + 4.5 * o[3], when[3] + 4.5 * o[3] + 2.2, t)); const p = where(i, t); l.position = [p[0], p[1] - 0.3 * s, p[2]]; l.intensity = glow * s * s * 9 * (0.5 + 1.6 * wave) * (1 - 0.97 * dark); }); },
        destroy() { node.destroy(); for (const { l } of lamps) l.destroy(); },
    };
}
