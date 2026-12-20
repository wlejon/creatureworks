// The sea cliff the glider lives on, drawn: its rock and turf (bodies/cliff.js's own surface, so what stands on it stands on it), the sea below.
//   shore(scene, read) -> { draw(t), destroy() }
import { on, SEA, BEND } from "../bodies/cliff.js";
import { fine } from "../bodies/plume.js";
import { facing } from "../bodies/skin.js";
import { tufts } from "./tufts.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** From one end to the other, close together (`least`) inside [a, b] and `more` times farther apart with each step out of it, `most` at most. */
function steps(from, a, b, to, least, more, most) { const mid = []; for (let v = a; v < b; v += least) mid.push(v); const go = (v, end, way) => { const out = []; let d = least; while (way * (end - v) > 0) { d = Math.min(most, d * more); v += way * d; out.push(way * (end - v) > 0 ? v : end); } return out; }; return [...go(a, from, -1).reverse(), ...mid, ...go(mid.at(-1), to, 1)]; }
const grid = (w, h) => { const I = new Uint32Array(6 * (w - 1) * (h - 1)); let n = 0; for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) { const a = j * w + i; I.set([a, a + w, a + 1, a + 1, a + w, a + w + 1], n); n += 6; } return I; };
/** How grown over its top is: none at the edge nor along where it goes. */
const turfed = (x, s) => smooth(-0.5, -3.2, s + 1.1 * fine([x, s, 4], 0.45)) * (1 - 0.75 * smooth(1.5, 0.5, Math.abs(Math.hypot(x + 0.7, Math.max(0, s + 4.1, -s - 4.6)) - 0.5) + 0.5 * fine([x, s, 8], 0.8)));
export function shore(scene, read) {
    const modules = { grain: read('lib/look/skins/common.bk') }, nodes = [];
    {
        const X = steps(-190, -4, 4, 190, 0.08, 1.06, 1.1), Z = [-2600, -1700, -1100, -720, -480, -330, -240, -180, -140, -112, -92, ...steps(-78, -7, 9, BEND - SEA + 4, 0.08, 1.05, 0.5)], w = X.length, h = Z.length, P = new Float32Array(3 * w * h), C = new Float32Array(4 * w * h); let k = 0;
        for (const s of Z) for (const x of X) { const p = on(x, s); P.set(p, 3 * k); C[4 * k] = s; C[4 * k + 1] = turfed(x, s); C[4 * k + 3] = 1; k++; }
        const I = grid(w, h), node = scene.createMesh({ name: 'cliff', data: new Mesh({ positions: P, normals: facing(P, I), indices: I, colors: C }), roughness: 0.9, metallic: 0 });
        node.setShader({ module: read('viewer/rock.bk'), file: 'rock.bk', modules, uniforms: { sea: SEA } }); nodes.push(node);
    }
    // Its grass, near where it goes: thick where nothing treads, thinner and shorter toward bare ground and farther off.
    const grass = tufts(scene, read, modules, { count: 52000, at(i, random) {
        const far = 26 * random() ** 0.75, a = Math.PI * random(), x = far * Math.cos(a) * 1.1, s = -0.4 - far * Math.sin(a), g = turfed(x, s) * (0.7 + 0.9 * (0.5 + 0.5 * fine([x, s, 6], 0.9)));
        return random() < g - 0.12 ? { p: on(x, s), grown: mix(0.45, 1.25, Math.min(1, g)) * (0.8 + 0.5 * (0.5 + 0.5 * fine([x, s, 1], 0.4))) } : null;
    } });
    nodes.push(grass);
    const X = steps(-26000, -60, 60, 26000, 1.3, 1.05, 3000), Z = steps(-26000, -24, 60, 26000, 1.1, 1.05, 3000), w = X.length, h = Z.length, P = new Float32Array(3 * w * h), N = new Float32Array(3 * w * h), C = new Float32Array(4 * w * h), foot = X.map((x) => (Math.abs(x) < 190 ? on(x, BEND - SEA - 0.5)[2] : -1e5)); let k = 0;
    for (const z of Z) X.forEach((x, i) => { P.set([x, SEA, z], 3 * k); N[3 * k + 1] = 1; C.set([Math.min(90, z - foot[i]), 0, 0, 1], 4 * k); k++; });
    const sea = scene.createMesh({ name: 'sea', data: new Mesh({ positions: P, normals: N, indices: grid(w, h), colors: C }), roughness: 0.1, metallic: 0, castsShadow: false, cullMargin: 3 });
    sea.setShader({ module: read('viewer/sea.bk'), file: 'sea.bk', modules, uniforms: { time: 0 } }); nodes.push(sea);
    return { draw(t) { sea.setShaderUniform('time', t); grass.setShaderUniform('time', t); }, destroy() { for (const n of nodes) n.destroy(); } };
}
