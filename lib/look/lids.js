// A creature's eyelids: over each eye two folds of skin, from a rim that lies on the ball down to the skin about it, that turn over it as it blinks (lids.bk).
//   lids(scene, { has, eye, drawn, scale, rough, hook, modules, uniforms, look }) -> { node, out, life(shut), destroy() } | null
// has: its lists as viewer/wear.js leaves them; eye: its left eye { at: [x, y, z, how high], half: [x, y, z] }, as life.js finds it.
// look (creature.jsonc's `lids`): { up, down: how far they stand open over its middle and under it, wide: how far to its corners, slant: how much higher the outer corner is, out: how far
// they reach over the skin about it }, all in radii of the eye.
const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, sum: (o, ...P) => P.reduce((s, [v, k]) => s.map((c, e) => c + v[e] * k), o) };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ROUND = 72, RINGS = 18, THICK = 0.075;

export function lids(scene, { has, eye, drawn, scale = 1, rough, hook, modules, uniforms, look: given }) {
    const look = given ?? {}, { place: P, faces: F, colors: C, triangles: I, eye: wet } = has, r = eye.at[3], { up = 0.82, down = 0.7, wide = 0.97, slant = 0.08, out: OUT = 1.8 } = look; if (!(r > 0.001)) return null;
    const pos = [], nor = [], tan = [], col = [], uv = [], ind = [], rest = [], eyes = [], at3 = (A, i) => [A[4 * i], A[4 * i + 1], A[4 * i + 2]];
    for (const s of [1, -1]) {
        const E = [s * eye.at[0], eye.at[1], eye.at[2]], half = eye.half.map((v) => v / r), balls = [], near = []; let way = [0, 0, 0];
        for (let i = 0; i < wet.length; i++) { const d = Math.hypot(P[4 * i] - E[0], P[4 * i + 1] - E[1], P[4 * i + 2] - E[2]) / r; if (wet[i]) { if (d < 1.4 && C[4 * i] < 0.005) balls.push(i); } else if (P[4 * i + 3] > 0.5 && d < 2) way = V.sum(way, [at3(F, i), 1]); }
        // (Some were made with lids of their own, bodies/lids.js's: pieces that are not skin, close about the ball. They keep those, unless they say how these are to be: `ownLids`.)
        const made = ownLids(has, eye.at); let own = 0; for (let i = 0; i < wet.length; i++) if (made(i)) own++;
        if ((own > 40 && !given) || balls.length < 8 || !(Math.hypot(...way) > 1e-6)) return null;
        // Its own axes: out of its head, to its outer corner, up.
        way = V.unit(way); const top = V.unit(V.sum([0, 1, 0], [way, -way[1]])), side = V.unit(V.cross(top, way)).map((v) => v * s), local = (p) => { const d = V.sub(p, E); return [V.dot(d, side) / r, V.dot(d, top) / r, V.dot(d, way) / r]; }, world = (x, y, z) => V.sum(E, [side, x * r], [top, y * r], [way, z * r]);
        for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (wet[v[0]] || P[4 * v[0] + 3] < 0.5) continue; const q = v.map((i) => local(at3(P, i))); if (q.some((p) => Math.hypot(...p) < 3.2)) near.push([v, q]); }
        // The skin under a place on it: how far out it is, and which corners of it are there.
        const skin = (x, y) => { let best = null; for (const [v, [a, b, c]] of near) { const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue; const z = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * w; if (z > -1.5 && (!best || z > best.z)) best = { z, v, k: [1 - u - w, u, w] }; } return best; };
        const ball = (x, y) => { const d = V.sum([0, 0, 0], [side, x], [top, y]), q = d.map((v, e) => v / half[e]), w = way.map((v, e) => v / half[e]), a = V.dot(w, w), b = V.dot(q, w), c = V.dot(q, q) - 1, k = b * b - a * c; return k > 0 ? (Math.sqrt(k) - b) / a : 0; };
        // Each lid as a net: round from corner to corner, and from its rim out.
        for (const upper of [1, 0]) {
            const m = ROUND + 1, X = [], Z = new Float32Array(m * RINGS), hit = [];
            for (let i = 0; i < RINGS; i++) for (let j = 0; j < m; j++) {
                const f = (j / ROUND + (upper ? 0 : 1)) * Math.PI, c = Math.cos(f), k = Math.sin(f), t = (i / (RINGS - 1)) ** 1.35, x0 = c * wide, y0 = Math.sign(k) * Math.abs(k) ** 1.15 * (upper ? up : down) + slant * c, x = x0 + (OUT * c - x0) * t, y = y0 + (OUT * k - y0) * t;
                const rim = ball(x0, y0) + THICK, on = skin(x, y), end = skin(OUT * c, OUT * k); X.push([x, y, t]); hit.push(on ?? end);
                const low = (on?.z ?? -0.5) + 0.05 * smooth(1, 0.7, t) - 0.05 * smooth(0.85, 1, t), far = end?.z ?? -0.3; Z[i * m + j] = Math.max(rim + (far - rim) * smooth(0, 1, t) ** 0.9, low, ball(x, y) > 0 ? ball(x, y) + THICK * 0.9 : -9); if (t > 0.999) Z[i * m + j] = far - 0.05;
            }
            // (Eased of its corners, its rim and its end held.)
            for (let q = 0; q < 6; q++) { const O = Z.slice(); for (let i = 1; i + 1 < RINGS; i++) for (let j = 0; j < m; j++) { const a = O[i * m + Math.max(0, j - 1)], b = O[i * m + Math.min(ROUND, j + 1)]; Z[i * m + j] = Math.max(0.4 * O[i * m + j] + 0.15 * (a + b + O[(i - 1) * m + j] + O[(i + 1) * m + j]), ball(X[i * m + j][0], X[i * m + j][1]) + 0.045); } }
            const spot = (i, j) => { const [x, y] = X[i * m + j]; return world(x, y, Z[i * m + j]); }, from = pos.length / 3 | 0;
            const e = eyes.length / 16, tri = frame(balls, P), carried = (p) => { const d = V.sub(p, tri.o); return tri.axes.map((a) => V.dot(d, a)); }, turn = (v) => tri.axes.map((a) => V.dot(v, a));
            for (let i = -1; i < RINGS; i++) for (let j = 0; j < m; j++) {
                const k = Math.max(0, i), [x, y, t] = X[k * m + j], p = i < 0 ? world(x, y, ball(x, y) - 0.03) : spot(k, j), h = hit[k * m + j]; let n = V.unit(V.cross(V.sub(spot(Math.min(RINGS - 1, k + 1), j), spot(Math.max(0, k - 1), j)), V.sub(spot(k, Math.min(ROUND, j + 1)), spot(k, Math.max(0, j - 1))))); if (V.dot(n, way) < 0) n = n.map((v) => -v);
                const c = [0, 0, 0, 0]; if (h) { let f = [0, 0, 0]; h.v.forEach((v, q) => { for (let a = 0; a < 4; a++) c[a] += h.k[q] * C[4 * v + a]; f = V.sum(f, [at3(F, v), h.k[q]]); }); n = V.unit(V.sum([0, 0, 0], [n, 1 - smooth(0.6, 1, t)], [V.unit(f), smooth(0.6, 1, t)])); }
                // How far it turns to shut: from where its rim is to where the two of them meet, less the further from its rim.
                const [x0, y0] = X[j], z0 = Math.max(0.05, ball(x0, y0)), meet = -0.34 * (1 - (x0 / wide) ** 2) + slant * x0 / wide, a = (Math.atan2(y0, z0) - Math.atan2(meet, Math.max(0.05, ball(x0, meet)))) * (1 - smooth(0.02, 0.8, t));
                const l = [0.33, 0, 0.944], lay = V.unit(V.sum(l, [n, -V.dot(l, n)])); pos.push(...carried(p)); nor.push(...turn(n)); tan.push(...turn(lay), 1); col.push(...c); uv.push(a, i < 0 ? -0.05 : t);
                // (Past its fold it is painted as the skin under it is, by the place on that, so that what is drawn there goes on over its edge.)
                const under = h && i >= 0 ? world(x, y, Z[k * m + j] + (h.z - Z[k * m + j]) * smooth(0.25, 0.6, t)) : p; rest.push(...under, e, ...n, upper);
            }
            // (Wound to face out: which way that is goes by the side of its head it is on.)
            for (let i = 0; i < RINGS; i++) for (let j = 0; j < ROUND; j++) { const a = from + i * m + j, b = a + 1, c = a + m, d = c + 1; ind.push(...(s > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
            eyes.push(...tri.of, 0, ...carried(E), r * ball(0, 0), ...turn(side), 0, ...turn(way), 0);
        }
    }
    const node = scene.createMesh({ name: 'lids', data: new Mesh({ positions: new Float32Array(pos), normals: new Float32Array(nor), tangents: new Float32Array(tan), colors: new Float32Array(col), uvs: new Float32Array(uv), indices: new Uint32Array(ind) }), roughness: rough, metallic: 0, twoSided: true, castsShadow: false /* (its edge would, a dark crescent on the skin it runs out over) */, cullMargin: 9 });
    const R = bro.kernel.createBuffer(new Float32Array(rest)), Y = bro.kernel.createBuffer(new Float32Array(eyes)); node.setScale(scale, scale, scale);
    node.setShader({ module: hook, file: 'lids.bk', modules, uniforms: { ...uniforms, shut: 0 } }); node.setShaderBuffer('drawn', drawn); node.setShaderBuffer('rest', R); node.setShaderBuffer('eyes', Y);
    return { node, out: OUT, life(shut) { node.setShaderUniform('shut', shut); }, destroy() { node.destroy(); R.destroy(); Y.destroy(); } };
}
/** Whether a vertex is of the lids it was made with, or their lashes: pieces about its eyes that are not skin, nor the balls themselves. */
export const ownLids = ({ place: P, colors: C }, [x, y, z, r]) => (i) => { if (P[4 * i + 3] >= 0.5) return false; const d = Math.hypot(Math.abs(P[4 * i]) - x, P[4 * i + 1] - y, P[4 * i + 2] - z) / r; return d < 2.4 && (C[4 * i] >= 0.005 || d > 1.2); };
/** Three places of a ball that make a good frame of it, and that frame: along the first side, across, out of it. (lids.bk works it out again of where they are carried.) */
function frame(balls, P) {
    const at = (i) => [P[4 * i], P[4 * i + 1], P[4 * i + 2]], a = balls[0], o = at(a), far = (f) => balls.reduce((b, i) => (f(at(i)) > f(at(b)) ? i : b), a), b = far((p) => Math.hypot(...V.sub(p, o))), e1 = V.unit(V.sub(at(b), o)), c = far((p) => Math.hypot(...V.cross(e1, V.sub(p, o)))), n = V.unit(V.cross(e1, V.sub(at(c), o)));
    return { of: [a, b, c], o, axes: [e1, V.cross(n, e1), n] };
}
