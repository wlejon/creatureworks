// A wall, the flags before it, one of the small ones, and its shadow (../shades.js).
//   shade(scene, name, { read, way: the light's }) -> { time, draw(t), middle(t), way, sun(t), destroy() }
import { pips } from "./pips.js"; import { SHADES, shaded } from "../motion/shades.js";
const BACK = -0.62, HIGH = 1.78, LONG = 5.2, OUT = 1.15;
/** A box with no bottom and no back, its faces each cut up enough to be lit evenly. */
function box([x0, y0, z0], [x1, y1, z1]) {
    const P = [], N = [], I = [], face = (o, a, b, n, u, v) => { const s = P.length / 3; for (let j = 0; j <= v; j++) for (let i = 0; i <= u; i++) { P.push(...o.map((c, e) => c + a[e] * i / u + b[e] * j / v)); N.push(...n); } for (let j = 0; j < v; j++) for (let i = 0; i < u; i++) { const q = s + j * (u + 1) + i; I.push(q, q + 1, q + u + 1, q + 1, q + u + 2, q + u + 1); } }, X = x1 - x0, Y = y1 - y0, Z = z1 - z0;
    face([x0, y0, z1], [X, 0, 0], [0, Y, 0], [0, 0, 1], 60, 12); face([x0, y1, z1], [X, 0, 0], [0, 0, -Z], [0, 1, 0], 60, 8); face([x1, y0, z1], [0, 0, -Z], [0, Y, 0], [1, 0, 0], 4, 4); face([x0, y0, z0], [0, 0, Z], [0, Y, 0], [-1, 0, 0], 4, 4);
    return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) });
}
export function shade(scene, name, { read, way }) {
    const g = pips(scene, name, { read, shadows: false }), act = SHADES[name], at = shaded(act, (t) => g.state(t, 0)), l = Math.hypot(...way), w = way.map((v) => v / l), module = read('viewer/shade.bk'), modules = { grain: read('lib/look/skins/common.bk') };
    const view = (t) => { let v = act.view[0].slice(1, 4); for (const [a, ...k] of act.view.slice(1)) { if (t <= a) break; const u = Math.min(1, (t - a) / k[3]), w = u * u * (3 - 2 * u); v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
    const uniforms = { way: [...w, 0], pose: [0, 0, 1, 1], more: [1, 0, 0, 1], plume: [0, 1, 1, 0], face: [0, 0, 0, 0], arm: [0, 0, 0, 0], feet: [0, 0, 0, 0] };
    const parts = [[0, [-LONG, 0, BACK - 0.3], [LONG, HIGH, BACK]], [1, [-LONG - 0.06, HIGH, BACK - 0.36], [LONG + 0.06, HIGH + 0.09, BACK + 0.05]], [1, [-LONG - 0.3, -0.2, BACK - 0.4], [LONG + 0.3, 0.0, OUT]]].map(([kind, a, b]) => { const q = scene.createMesh({ name: 'wall', data: box(a, b), roughness: 0.9, metallic: 0 }); q.setShader({ module, file: 'shade.bk', modules, uniforms: { kind, ...uniforms } }); return q; });
    return {
        time: 62, count: g.count, way: g.way, sun: (t) => at(t).sun, zoom: (t) => view(t)[0], middle: (t) => { const [, x, y] = view(t); return [x, y, -0.1]; },
        draw(t) {
            g.draw(t); const s = at(t), k = { way: [...w, s.z], pose: [s.x, s.y, 0.9 * s.size, s.wide], more: [s.tall, s.lean, s.face, s.legs], plume: [1.2 * s.bend, 1.25 * s.plume, Math.max(0, (s.sun - 0.12) / 0.88), 0], face: [s.horns, s.gape, s.eyes, s.anger], arm: [s.arms, s.flap, s.claws, 0], feet: s.feet };
            for (const q of parts) for (const [n, v] of Object.entries(k)) q.setShaderUniform(n, v);
        },
        destroy() { g.destroy(); for (const q of parts) q.destroy(); },
    };
}
