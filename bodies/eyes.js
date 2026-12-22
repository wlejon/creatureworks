// Eyes, as meshes on bones: a ball for each, seen from its front.
//   eyeballs([{ at, way, r, bone, much }...], K) -> { P, N, U, W, B, I }     much: how far round it goes from its front, of half a turn (0.6); its uv is how far out from its middle each way: length(uv) 0 at the pupil's middle, 1 at the ball's side
//   lids([{ at, way, r, bone, reach: how far round it goes, of half a turn (0.35) }...])    -> the same shape: a cap of skin over each, open: turned about lidAxis(way) at `at` by LID it is shut. Its uv.x is 2, by which a shader knows it.
import { V } from './vec.js';
export const LID = 1.62;
export const lidAxis = (way) => V.unit(V.cross([0, 1, 0], way));

const ball = (E, { at, way, r, bone }, much, K, uv) => { const w = V.unit(way), side = V.unit(V.cross([0, 1, 0], w)), up = V.cross(w, side), from = E.P.length / 3;
    for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const a = i / K * much * Math.PI, g = j / K * 2 * Math.PI, d = V.add(V.mul(w, Math.cos(a)), V.mul(V.add(V.mul(side, Math.cos(g)), V.mul(up, Math.sin(g))), Math.sin(a))); E.P.push(...V.add(at, V.mul(d, r))); E.N.push(...d); E.U.push(...uv(a, g)); E.W.push(1, 0, 0, 0); E.B.push(bone, 0, 0, 0); if (i < K && j < K) { const q = from + i * (K + 1) + j, n = q + K + 1; E.I.push(q, n, q + 1, q + 1, n, n + 1); } } };
const typed = (E) => ({ P: new Float32Array(E.P), N: new Float32Array(E.N), U: new Float32Array(E.U), W: new Float32Array(E.W), B: new Uint32Array(E.B), I: new Uint32Array(E.I) }), empty = () => ({ P: [], N: [], U: [], W: [], B: [], I: [] });
export function eyeballs(list, K = 36) { const E = empty(); for (const e of list) ball(E, e, e.much ?? 0.6, K, (a, g) => [Math.sin(a) * Math.cos(g), Math.sin(a) * Math.sin(g)]); return typed(E); }
export function lids(list, K = 20) { const E = empty(); for (const e of list) { const w = V.unit(e.way), up = V.cross(w, lidAxis(w)); ball(E, { ...e, r: 1.07 * e.r, way: V.add(V.mul(w, Math.cos(LID)), V.mul(up, Math.sin(LID))) }, e.reach ?? 0.35, K, (a, g) => [2 + 0.4 * Math.sin(a) * Math.cos(g), Math.sin(a) * Math.sin(g)]); } /* (uv.x over 1.5: a lid; and where on it) */ return typed(E); }
/** Two of them as one mesh. */
export function joined(a, b) { const n = a.P.length / 3, put = (k, T) => { const o = new T(a[k].length + b[k].length); o.set(a[k]); o.set(b[k], a[k].length); return o; }, I = put('I', Uint32Array); for (let i = a.I.length; i < I.length; i++) I[i] += n; return { P: put('P', Float32Array), N: put('N', Float32Array), U: put('U', Float32Array), W: put('W', Float32Array), B: put('B', Uint32Array), I }; }
