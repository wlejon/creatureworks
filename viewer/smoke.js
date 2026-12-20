// The one of smoke (../smoke.js) and its room at night: a table, a wall with a window in it, the moon outside, a candle on a dish, and a seed.
//   smoke(scene, name, { read, white (nits), way (the light's) }) -> { time, count, draw(t), view(t), destroy() }
import { facing } from "../bodies/skin.js"; import { fine } from "../bodies/plume.js"; import { wisp } from "./pips.js"; import { N, WICK, smoking } from "../motion/smoke.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v));
/** The window's opening: least x, least y, most x, most y; and the wall it is in. */
const PANE = [-1.72, 0.95, 0.22, 3.45], WALL = -1.75, THICK = 0.22;
const made = (P, I, uv) => { const p = new Float32Array(P), i = new Uint32Array(I), C = new Float32Array(P.length / 3 * 4); for (let k = 0; k < P.length / 3; k++) C.set([P[3 * k], P[3 * k + 1], P[3 * k + 2], 1], 4 * k); return new Mesh({ positions: p, normals: facing(p, i), indices: i, colors: C, ...(uv ? { uvs: new Float32Array(uv) } : {}) }); };
const boxes = (list) => { const P = [], I = []; for (const [x0, y0, z0, x1, y1, z1] of list) for (const [o, u, v] of [[[x0, y0, z1], [x1 - x0, 0, 0], [0, y1 - y0, 0]], [[x1, y0, z0], [x0 - x1, 0, 0], [0, y1 - y0, 0]], [[x1, y0, z1], [0, 0, z0 - z1], [0, y1 - y0, 0]], [[x0, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0]], [[x0, y1, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1]], [[x0, y0, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0]]]) { const b = P.length / 3; for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) P.push(...o.map((q, k) => q + a * u[k] + c * v[k])); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } return made(P, I); };
/** Turned about y: f(how far along 0..1, turn) -> [radius, height]. */
const turned = (n, m, f) => { const P = [], I = [], U = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const a = TAU * i / m, [r, y] = f(j / n, a); P.push(r * Math.cos(a), y, r * Math.sin(a)); U.push(i / m, j / n); } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const q = j * (m + 1) + i; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } return made(P, I, U); };
export function smoke(scene, name, { read, white, way }) {
    const F = smoking(name), modules = { grain: read('lib/look/skins/common.bk') }, all = [], l = Math.hypot(...way), dir = way.map((v) => v / l);
    const thing = (data, kind, more = {}) => { const q = scene.createMesh({ data, roughness: 0.8, metallic: 0, ...more }); q.setShader({ module: read('viewer/room.bk'), file: 'room.bk', modules, uniforms: { kind, white, time: 0, hot: 0 } }); all.push(q); return q; };
    const [x0, y0, x1, y1] = PANE, z0 = WALL - THICK, w = (x1 - x0) / 3, h = (y1 - y0) / 2, b = 0.028;
    thing(boxes([[-5, -0.16, -1.2, 5, 0, 2.2]]), 0); thing(boxes([[-9, -3, z0, x0, 7, WALL], [x1, -3, z0, 9, 7, WALL], [x0, -3, z0, x1, y0, WALL], [x0, y1, z0, x1, 7, WALL], [-9, 7, z0, 9, 7.2, 4], [-9, -3, -6, -8.8, 7, 4]]), 1);
    thing(boxes([...[1, 2].map((i) => [x0 + i * w - b, y0, WALL - 0.14, x0 + i * w + b, y1, WALL - 0.08]), [x0, y0 + h - b, WALL - 0.14, x1, y0 + h + b, WALL - 0.08], [x0 - 0.06, y0 - 0.07, WALL - 0.16, x1 + 0.06, y0, WALL + 0.14]]), 1);
    thing(boxes([[-22, -6, -14.1, 18, 16, -14]]), 3, { castsShadow: false });
    // (Wax that has run: thicker in places down its side, and a hollow in its top.)
    thing(turned(60, 72, (u, a) => { const side = clamp(u / 0.7), top = clamp((u - 0.7) / 0.3), run = Math.max(0, fine([2.2 * Math.cos(a), 0.4, 2.2 * Math.sin(a)], 1)), far = Math.max(0, fine([2.6 * Math.cos(a) + 5, 0.7 * side, 2.6 * Math.sin(a)], 1)); return [(0.118 + 0.07 * run * Math.min(1, 1.6 * side + 0.2) + 0.02 * far) * (1 - top) ** 0.8 + 0.0005, u < 0.7 ? 0.04 + 0.52 * side + 0.03 * run * side : 0.56 + 0.03 * run * (1 - top) - 0.028 * Math.sin(Math.PI * Math.min(1, 0.5 * top + 0.0)) ]; }), 2);
    const wax = all.at(-1); thing(turned(30, 64, (u) => [u < 0.5 ? mix(0.02, 0.3, u * 2) : mix(0.3, 0.02, (u - 0.5) * 2), u < 0.5 ? 0.002 + 0.05 * (2 * u) ** 3 : 0.012 + 0.045 * (2 - 2 * u) ** 3]), 4, { twoSided: true });
    const wick = thing(turned(14, 10, (u, a) => [0.009 * (1 - u ** 8) + 0.0004, 0.52 + 0.12 * u]), 6), light = thing(turned(40, 28, (u) => { const s = Math.sin(Math.PI * u ** 0.62); return [0.05 * s ** 1.2 * (1 - 0.35 * u) + 0.0004, 0.57 + 0.27 * u]; }), 5, { castsShadow: false });
    const lamp = scene.createLight({ type: 'point', position: [0, 0.75, 0.0], color: [1, 0.52, 0.2], intensity: 0, range: 9, castsShadow: true }), coal = scene.createLight({ type: 'point', position: [WICK[0], WICK[1] + 0.02, 0.03], color: [1, 0.32, 0.08], intensity: 0, range: 2.5, castsShadow: false });
    const seed = scene.createMesh({ data: new Mesh(wisp()), roughness: 0.5, metallic: 0, twoSided: true }); seed.setShader({ module: read('viewer/downy.bk'), file: 'downy.bk', modules, uniforms: { kind: 5, seed: 0, look: [0, 0, 0, 0], bend: [0, 0, 0, 0] } }); all.push(seed);
    const body = scene.createVolume({ name: 'smoke', module: read('viewer/smoke.bk'), file: 'smoke.bk', uniforms: { count: N, white, time: 0, dust: 0.02, way: [...dir, WALL], pane: PANE, face: [0, 0, 0, 0], turn: [0, 0, 0, 1], wick: [...WICK, 0], flame: [0, 0, 0, 0] } }), buf = bro.kernel.createBuffer(new Float32Array(12 * N).byteLength); body.setShaderBuffer('nodes', buf);
    return {
        time: F.time, count: 30000, view: F.view,
        draw(t) {
            const L = F.looks(t), f = Math.max(0, F.val('flame', t)), e = Math.max(0, F.val('ember', t)), see = clamp((F.val('body', t) - 0.35) / 0.5) * (1 - clamp(F.val('thin', t))), s = F.seed(t); buf.write(F.nodes(t));
            body.setShaderUniform('time', t); body.setShaderUniform('face', [...L.at, see]); body.setShaderUniform('turn', [L.yaw, L.nod, L.tilt, L.lid]); body.setShaderUniform('wick', [...WICK, f > 0.05 ? 0 : e]); body.setShaderUniform('flame', [f, L.wide, 0, 0]);
            const flick = 1 + 0.08 * Math.sin(13 * t) + 0.06 * Math.sin(23 * t + 1); lamp.intensity = white * 2.6 * f * flick; lamp.position = [0.03 * Math.sin(7 * t) * f, 0.78, 0.02]; coal.intensity = white * 0.05 * e;
            light.visible = f > 0.02; light.setScale(0.6 + 0.4 * f, 0.4 + 0.6 * f, 0.6 + 0.4 * f); light.setPosition(0, 0.57 * (0.6 - 0.6 * f), 0); light.setShaderUniform('time', t); light.setShaderUniform('hot', f); wax.setShaderUniform('hot', f * flick); wick.setShaderUniform('hot', e); wick.setShaderUniform('time', t);
            seed.visible = t > 11; seed.setPosition(...s.at); { const a = s.turn / 2, c = s.tip / 2, A = [Math.sin(c), 0, 0, Math.cos(c)], B = [0, Math.sin(a), 0, Math.cos(a)]; seed.setRotation(A[3] * B[0] + A[0] * B[3] + A[1] * B[2] - A[2] * B[1], A[3] * B[1] - A[0] * B[2] + A[1] * B[3] + A[2] * B[0], A[3] * B[2] + A[0] * B[1] - A[1] * B[0] + A[2] * B[3], A[3] * B[3] - A[0] * B[0] - A[1] * B[1] - A[2] * B[2]); } seed.setScale(1.35, 1.35, 1.35);
        },
        destroy() { body.destroy(); buf.destroy(); lamp.destroy(); coal.destroy(); for (const q of all) q.destroy(); },
    };
}
