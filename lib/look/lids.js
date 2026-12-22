// A creature's eyelids: over each eye two folds of skin, from a rim that lies on the ball down to the skin about it, that turn over it as it blinks (lidded.bk; painted by lids.bk). Its coat grows on them.
//   lids(scene, { has, eye, drawn, scale, rough, hairy, hook, kernel, modules, uniforms, look }) -> { node, out, skin, life(shut), turn(places), destroy() } | null
// has: its lists as viewer/wear.js leaves them; eye: its left eye { at: [x, y, z, how high], half: [x, y, z] }, as life.js finds it; hairy: whether its coat is of strands, and grows on them.
// drawn: what is drawn of its skin (carry.bk), with room after that for LIDDED places more, theirs; turn(places): puts them there, by where its skin's own are (4 numbers each).
// skin: { place, faces, colors, bone, weight, triangles, rim, wide }: lists as `has`'s, of them alone, open: what strands.js roots hairs in (rim: how far out from its rim each place is, 0..1; wide: how large each triangle is at the most, open or shut).
// look (creature.jsonc's `lids`): { up, down: how far they stand open over its middle and under it, wide: how far to its corners, slant: how much higher the outer corner is, out: how far
// they reach over the skin about it }, all in radii of the eye; { sharp: how pointed its corners are: 1.15, 1.6 an almond; dark: how broad the black along their rims is, 1; tear: how dark a line runs
// from its inner corner down beside its nose, 0..1, as a cat's does; lashes: how long those of its upper lid are at the most, in radii of the eye: none without; thins: how much narrower that black is when they are shut, 0..1 }.
import { kept, madeOf } from "./kept.js";
const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, sum: (o, ...P) => P.reduce((s, [v, k]) => s.map((c, e) => c + v[e] * k), o) };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// (SINK: how far a shut eye is drawn back into its head, of how wide it is: a beast's is, so that its lids lie shut nearly flush with its face. Of one with a coat: on a bare hide they would go in under it, and leave its edge standing.)
const ROUND = 72, RINGS = 18, THICK = 0.075, SINK = 0.34, NET = 65;
/** How many lashes an upper lid has, and of how many places each is: a blade, two a step along it. */
const LASHES = 64, STEPS = 5;
/** How many places its lids are, and their lashes, at the most. */
export const LIDDED = 4 * (RINGS + 1) * (ROUND + 1) + 4 * LASHES * STEPS;
let compiled = null;

/** Both eyes' lids as lists: what is drawn of them (pos, nor, tan, col, uv, ind), what lidded.bk is told of them (rest, eyes, made3, sunk), and as skin (own_...); null where there are none to be. */
function shaped({ has, eye, hairy, look: given }) {
    const look = given ?? {}, { place: P, faces: F, colors: C, triangles: I, eye: wet, bone: B, weight: W } = has, r = eye.at[3], { up = 0.82, down = 0.7, wide = 0.97, slant = 0.08, out: OUT = 1.8, sharp = 1.15, tear = 0, lashes = 0 } = look, fringe = []; if (!(r > 0.001)) return null;
    const pos = [], nor = [], tan = [], col = [], uv = [], ind = [], rest = [], made3 = [], eyes = [], sunk = [], at3 = (A, i) => [A[4 * i], A[4 * i + 1], A[4 * i + 2]], first = P.length / 4;
    const own3 = { place: [], faces: [], colors: [], bone: [], weight: [], triangles: [], rim: [], wide: [] };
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
        // (By where they lie, in squares a tenth of its radius wide: a small one with great eyes has tens of thousands of triangles about them, and twelve thousand places are asked of.)
        const square = (v) => Math.max(0, Math.min(63, Math.floor(10 * v) + 32)), squares = Array.from({ length: 64 * 64 }, () => []); for (const e of near) { const [i0, i1, j0, j1] = [0, 1].flatMap((a) => { const w = e[1].map((p) => p[a]); return [square(Math.min(...w) - 1e-3), square(Math.max(...w) + 1e-3)]; }); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) squares[64 * j + i].push(e); }
        const skin = (x, y) => { let best = null; for (const [v, [a, b, c]] of squares[64 * square(y) + square(x)]) { const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue; const z = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * w; if (z > -1.5 && (!best || z > best.z)) best = { z, v, k: [1 - u - w, u, w] }; } return best; };
        const ball = (x, y) => { const d = V.sum([0, 0, 0], [side, x], [top, y]), q = d.map((v, e) => v / half[e]), w = way.map((v, e) => v / half[e]), a = V.dot(w, w), b = V.dot(q, w), c = V.dot(q, q) - 1, k = b * b - a * c; return k > 0 ? (Math.sqrt(k) - b) / a : 0; };
        const colored = (h) => { const c = [0, 0, 0, 0]; h?.v.forEach((v, q) => { for (let a = 0; a < 4; a++) c[a] += h.k[q] * C[4 * v + a]; }); return c; };
        // How far out they go each way: to OUT, or to where the skin falls away steeply under them, as down the side of a mound an eye stands on: laid on from before, they would run down that in steps.
        const AROUND = 2 * ROUND, STEEP = 1.9; let ends = Array.from({ length: AROUND }, (_, q) => { const a = q / AROUND * 2 * Math.PI, c = Math.cos(a), k = Math.sin(a), h = 0.05; let to = OUT; for (let l = 1.1; l < OUT; l += h / 2) { const z0 = skin(l * c, l * k)?.z, z1 = skin((l + h) * c, (l + h) * k)?.z; if (z0 !== undefined && (z1 === undefined || (z0 - z1) / h > STEEP)) { to = Math.max(1.12, l - 0.04); break; } } return to; });
        { const least = ends.map((_, q) => Math.min(...[-3, -2, -1, 0, 1, 2, 3].map((d) => ends[(q + d + AROUND) % AROUND]))); ends = least; for (let r = 0; r < 12; r++) ends = ends.map((v, q) => Math.min(least[q], (ends[(q + AROUND - 1) % AROUND] + 2 * v + ends[(q + 1) % AROUND]) / 4)); }
        // How it lies shut: one skin over the ball (drawn back, if it is) and what is about that, drawn smooth over the crease between them, so that no edge shows where a lid meets its face. A net of heights, and how it faces.
        const wideAs = 1.1 * OUT, cell = 2 * wideAs / (NET - 1), back = hairy ? SINK * ball(0, 0) : 0, floor = new Float32Array(NET * NET), over = new Float32Array(NET * NET), known = (x, y) => { const l = Math.hypot(x, y), h = skin(x, y) ?? (l > OUT ? skin(x * OUT / l, y * OUT / l) : null); return h?.z ?? -0.5; };
        for (let j = 0; j < NET; j++) for (let i = 0; i < NET; i++) { const x = i * cell - wideAs, y = j * cell - wideAs, h = 0.6 * cell, b = Math.max(ball(x, y), ball(x - h, y), ball(x + h, y), ball(x, y - h), ball(x, y + h)) /* (steep at its edge) */; floor[j * NET + i] = Math.max(known(x, y) + 0.05 * smooth(OUT, 0.8 * OUT, Math.hypot(x, y)), b > 0 ? b - back + 0.6 * THICK : -9); }
        over.set(floor); for (let q = 0; q < 90; q++) { const O = over.slice(); for (let j = 1; j + 1 < NET; j++) for (let i = 1; i + 1 < NET; i++) { const a = j * NET + i; over[a] = Math.max(floor[a] - (q < 80 ? 0 : 0.02), 0.2 * O[a] + 0.2 * (O[a - 1] + O[a + 1] + O[a - NET] + O[a + NET])); } }
        const laid = (x, y) => { const u = clamp((x + wideAs) / cell, 0, NET - 1.001), w = clamp((y + wideAs) / cell, 0, NET - 1.001), i = Math.floor(u), j = Math.floor(w), a = j * NET + i, f = u - i, g = w - j; return (over[a] * (1 - f) + over[a + 1] * f) * (1 - g) + (over[a + NET] * (1 - f) + over[a + NET + 1] * f) * g; };
        const facing = (x, y) => V.unit(V.sum(way, [side, -(laid(x + cell, y) - laid(x - cell, y)) / (2 * cell)], [top, -(laid(x, y + cell) - laid(x, y - cell)) / (2 * cell)]));
        // Each lid as a net: round from corner to corner, and from its rim out.
        for (const upper of [1, 0]) {
            const m = ROUND + 1, X = [], Z = new Float32Array(m * RINGS), hit = [], about = [];
            for (let i = 0; i < RINGS; i++) for (let j = 0; j < m; j++) {
                const f = (j / ROUND + (upper ? 0 : 1)) * Math.PI, c = Math.cos(f), k = Math.sin(f), t = (i / (RINGS - 1)) ** 1.35, x0 = c * wide, y0 = Math.sign(k) * Math.abs(k) ** sharp * (upper ? up : down) + slant * c, last = ends[(j + (upper ? 0 : ROUND)) % AROUND], to = (t) => [x0 + (last * c - x0) * t, y0 + (last * k - y0) * t], [x, y] = to(t);
                const rim = ball(x0, y0) + THICK, on = skin(x, y), end = skin(last * c, last * k); X.push([x, y, t]); hit.push(on ?? end); if (i === 0) about.push(colored(skin(...to(0.85)) ?? end));
                const low = (on?.z ?? -0.5) + 0.05 * smooth(1, 0.7, t) - 0.05 * smooth(0.85, 1, t), far = end?.z ?? -0.3; Z[i * m + j] = Math.max(rim + (far - rim) * smooth(0, 1, t) ** 0.9, low, ball(x, y) > 0 ? ball(x, y) + THICK * 0.9 : -9); if (t > 0.999) Z[i * m + j] = far - 0.05;
            }
            // (What it is coloured by, eased round it, or a mark beyond it would be drawn in over it in a ray.)
            for (let q = 0; q < 60; q++) { const O = about.slice(); for (let j = 1; j < ROUND; j++) about[j] = O[j].map((v, a) => (v + O[j - 1][a] + O[j + 1][a]) / 3); }
            // (Eased of its corners, its rim and its end held.)
            for (let q = 0; q < 6; q++) { const O = Z.slice(); for (let i = 1; i + 1 < RINGS; i++) for (let j = 0; j < m; j++) { const a = O[i * m + Math.max(0, j - 1)], b = O[i * m + Math.min(ROUND, j + 1)]; Z[i * m + j] = Math.max(0.4 * O[i * m + j] + 0.15 * (a + b + O[(i - 1) * m + j] + O[(i + 1) * m + j]), ball(X[i * m + j][0], X[i * m + j][1]) + 0.045); } }
            const spot = (i, j) => { const [x, y] = X[i * m + j]; return world(x, y, Z[i * m + j]); }, from = pos.length / 3 | 0;
            const e = eyes.length / 16, tri = frame(balls, P), carried = (p) => { const d = V.sub(p, tri.o); return tri.axes.map((a) => V.dot(d, a)); }, turn = (v) => tri.axes.map((a) => V.dot(v, a)), shutAt = [];
            for (let i = -1; i < RINGS; i++) for (let j = 0; j < m; j++) {
                const k = Math.max(0, i), [x, y, t] = X[k * m + j], z = i < 0 ? ball(x, y) - 0.03 : Z[k * m + j], p = world(x, y, z), h = hit[k * m + j]; let n = V.unit(V.cross(V.sub(spot(Math.min(RINGS - 1, k + 1), j), spot(Math.max(0, k - 1), j)), V.sub(spot(k, Math.min(ROUND, j + 1)), spot(k, Math.max(0, j - 1))))); if (V.dot(n, way) < 0) n = n.map((v) => -v);
                let c = colored(h); if (h) { let f = [0, 0, 0]; h.v.forEach((v, q) => { f = V.sum(f, [at3(F, v), h.k[q]]); }); n = V.unit(V.sum([0, 0, 0], [n, 1 - smooth(0.6, 1, t)], [V.unit(f), smooth(0.6, 1, t)])); }
                // (One with hair is coloured, and its hair as long, as its face is just beyond them, not as the skin that lies under them, about its ball, is.)
                if (hairy) { const k = smooth(0.55, 0.95, t); c = about[j].map((v, a) => v + (c[a] - v) * k); }
                if (tear) { const u = clamp(-0.55 * (x + wide) - 0.835 * (y + slant), 0, 2), k = 1 - 0.96 * tear * smooth(0.24, 0.09, Math.hypot(x + wide + 0.55 * u, y + slant + 0.835 * u)); c = c.map((v, a) => (a < 3 ? v * k : v)); }
                // How far it turns to shut: from where its rim is to where the two of them meet, less the further from its rim.
                const [x0, y0] = X[j], z0 = Math.max(0.05, ball(x0, y0)), meet = -0.34 * (1 - (x0 / wide) ** 2) + slant * x0 / wide, a = (Math.atan2(y0, z0) - Math.atan2(meet, Math.max(0.05, ball(x0, meet)))) * (1 - smooth(0.02, 0.8, t));
                const l = [0.33, 0, 0.944], lay = V.unit(V.sum(l, [n, -V.dot(l, n)])), rim = i < 0 ? -0.05 : t; pos.push(...carried(p)); nor.push(...turn(n)); tan.push(...turn(lay), 1); col.push(...c); uv.push(a, rim); // (Shut, each place is drawn down over that toward the line they meet on; not by how far it turns, which near its corners, where a flat ball falls away, would take one lid through the other.)
                const sx = x, sy = y + (meet - y0) * (1 - smooth(0.02, 0.8, t)), held = smooth(0.8, 1, t), lies = laid(sx, sy) * (1 - held) + z * held - (i < 0 ? 0.12 : 0), so = V.unit(V.sum([0, 0, 0], [facing(sx, sy), 1 - held], [n, held]));
                made3.push(...carried(p), a, ...turn(n), rim, ...turn(lay), e, ...carried(world(sx, sy, lies)), 0, ...turn(so), 0);
                own3.place.push(...p, 1); own3.faces.push(...n, 0); own3.colors.push(...c); own3.rim.push(rim); const on = h ? h.v[0] : balls[0]; for (let q = 0; q < 4; q++) { own3.bone.push(B[4 * on + q]); own3.weight.push(W[4 * on + q]); }
                shutAt.push([x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]);
                // (Past its fold it is painted as the skin under it is, by the place on that, so that what is drawn there goes on over its edge.)
                // (But where it stands clear of that, down the side of an eye that bulges, by its own: one spot far under it would be drawn out along all of its fall.)
                const under = h && i >= 0 ? world(x, y, Z[k * m + j] + (h.z - Z[k * m + j]) * smooth(0.25, 0.6, t) * (1 - smooth(0.12, 0.35, Z[k * m + j] - h.z))) : p; rest.push(...under, e, ...n, upper);
            }
            // (Wound to face out: which way that is goes by the side of its head it is on.)
            for (let i = 0; i < RINGS; i++) for (let j = 0; j < ROUND; j++) {
                const a = from + i * m + j, b = a + 1, c = a + m, d = c + 1, two = s > 0 ? [[a, c, b], [b, c, d]] : [[a, b, c], [b, d, c]];
                for (const f of two) { ind.push(...f); if (i > 0) { const large = (A) => Math.hypot(...V.cross(V.sub(A[1], A[0]), V.sub(A[2], A[0]))) / 2; own3.triangles.push(...f.map((v) => first + v)); own3.wide.push(Math.max(large(f.map((v) => own3.place.slice(4 * v, 4 * v + 3))), r * r * large(f.map((v) => shutAt[v - from])))); } }
            }
            // Its lashes, each a blade from its rim that goes out, lies over a little to its outer corner and turns up at its end; shut, they hang down over its cheek. (Laid after both eyes' lids: what a hair roots in is counted by those.)
            if (upper && lashes) fringe.push(() => {
                const some = (k, a) => { const v = Math.sin(127.1 * k + 311.7 * a) * 43758.5453; return v - Math.floor(v); };
                for (let k = 0; k < LASHES; k++) {
                    const f = (0.07 + 0.86 * (k + 0.7 * some(k, 1)) / LASHES) * Math.PI, c = Math.cos(f), x = c * wide, y = Math.abs(Math.sin(f)) ** sharp * up + slant * c, z = ball(x, y) + 0.6 * THICK, long = lashes * (0.45 + 0.55 * Math.sin(f) ** 0.6) * (0.85 + 0.25 * c) * (0.72 + 0.28 * some(k, 2)), lean = 0.5 * c + 0.3 * (some(k, 3) - 0.5), from = pos.length / 3;
                    const meet = -0.34 * (1 - (x / wide) ** 2) + slant * x / wide, a = Math.atan2(y, Math.max(0.05, ball(x, y))) - Math.atan2(meet, Math.max(0.05, ball(x, meet))), n = V.unit(V.sum([0, 0, 0], [way, 0.6], [top, 0.8])), so = V.unit(V.sum([0, 0, 0], [way, 0.9], [top, 0.4])), lay = V.unit(V.sum([0, 0, 0], [way, 0.8], [top, -0.6]));
                    for (let j = 0; j < STEPS; j++) for (const e of [-1, 1]) {
                        const u = j / (STEPS - 1), w = e * 0.021 * (1 - 0.85 * u), p = world(x + w + lean * long * u, y + long * (0.1 * u + 0.42 * u * u), z + long * u * (0.95 - 0.25 * u)), q = world(x + w + lean * long * u, meet - long * (0.62 * u - 0.3 * u * u), laid(x, meet) + 0.03 + long * u * (0.78 - 0.1 * u));
                        pos.push(...carried(p)); nor.push(...turn(n)); tan.push(...turn(lay), 1); col.push(0.008, 0.006, 0.006, 0); uv.push(a, 0); made3.push(...carried(p), a, ...turn(n), 0, ...turn(lay), e4, ...carried(q), 0, ...turn(so), 0); rest.push(...p, e4, ...n, 1);
                        if (j + 1 < STEPS && e < 0) { const i = from + 2 * j; ind.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
                    }
                }
            });
            const e4 = eyes.length / 16; eyes.push(...tri.of, 0, ...carried(E), r * ball(0, 0), ...turn(side), s, ...turn(way), hairy ? SINK : 0);
            if (upper) for (let i = 0; i < wet.length; i++) if (wet[i] && Math.hypot(...V.sub(at3(P, i), E)) < 1.4 * r) sunk.push(i, e);
        }
    }
    for (const laid of fringe) laid();
    const f = (a) => new Float32Array(a), u = (a) => new Uint32Array(a);
    return { about: {}, lists: { pos: f(pos), nor: f(nor), tan: f(tan), col: f(col), uv: f(uv), ind: u(ind), rest: f(rest), eyes: f(eyes), made3: f(made3), sunk: new Int32Array(sunk), own_place: f(own3.place), own_faces: f(own3.faces), own_colors: f(own3.colors), own_bone: u(own3.bone), own_weight: f(own3.weight), own_triangles: u(own3.triangles), own_rim: new Float64Array(own3.rim), own_wide: new Float64Array(own3.wide) } };
}
/** `keep`: a file they are kept in once they are shaped (kept.js), which takes a second, and five the first time. */
export function lids(scene, { has, eye, drawn, scale = 1, rough, hairy = false, hook, kernel, modules, uniforms, look, keep = null }) {
    const is = kept(keep, keep && madeOf(import.meta.url, [[...eye.at], eye.half, hairy, look ?? null], [has.place, has.faces, has.colors, has.bone, has.weight, has.triangles, has.eye]), () => shaped({ has, eye, hairy, look })); if (!is) return null;
    const { pos, nor, tan, col, uv, ind, rest, eyes, made3, sunk } = is.lists, { out: OUT = 1.8, dark = 1, thins = 0 } = look ?? {}, first = has.place.length / 4;
    const node = scene.createMesh({ name: 'lids', data: new Mesh({ positions: pos, normals: nor, tangents: tan, colors: col, uvs: uv, indices: ind }), roughness: rough, metallic: 0, twoSided: true, castsShadow: false /* (its edge would, a dark crescent on the skin it runs out over) */, cullMargin: 9 });
    const made = [], buffer = (a) => { const b = bro.kernel.createBuffer(a); made.push(b); return b; }, R = buffer(rest), Y = buffer(eyes), G = buffer(made3), S = buffer(sunk), K = compiled ??= bro.kernel.compile(kernel, { file: 'lidded.bk' }); node.setScale(scale, scale, scale);
    node.setShader({ module: hook, file: 'lids.bk', modules, uniforms: { ...uniforms, shut: 0, first, dark } }); node.setShaderBuffer('drawn', drawn); node.setShaderBuffer('rest', R); let shut = 0;
    const skin = Object.fromEntries(['place', 'faces', 'colors', 'bone', 'weight', 'triangles', 'rim', 'wide'].map((k) => [k, is.lists[`own_${k}`]]));
    return {
        node, out: OUT, skin, life(v) { shut = v; node.setShaderUniform('shut', shut); if (thins) node.setShaderUniform('dark', dark * (1 - thins * smooth(0.5, 1, shut))); },
        turn(places) { K.kernel('k_lids').dispatch(pos.length / 3, places, G, Y, shut, first, drawn); K.kernel('k_sunk').dispatch(sunk.length / 2, places, S, Y, shut, drawn); },
        destroy() { node.destroy(); for (const b of made) b.destroy(); },
    };
}
/** Whether a vertex is of the lids it was made with, or their lashes: pieces about its eyes that are not skin, nor the balls themselves. */
export const ownLids = ({ place: P, colors: C }, [x, y, z, r]) => (i) => { if (P[4 * i + 3] >= 0.5) return false; const d = Math.hypot(Math.abs(P[4 * i]) - x, P[4 * i + 1] - y, P[4 * i + 2] - z) / r; return d < 2.4 && (C[4 * i] >= 0.005 || d > 1.2); };
/** Three places of a ball that make a good frame of it, and that frame: along the first side, across, out of it. (lidded.bk works it out again of where they are carried.) */
function frame(balls, P) {
    const at = (i) => [P[4 * i], P[4 * i + 1], P[4 * i + 2]], a = balls[0], o = at(a), far = (f) => balls.reduce((b, i) => (f(at(i)) > f(at(b)) ? i : b), a), b = far((p) => Math.hypot(...V.sub(p, o))), e1 = V.unit(V.sub(at(b), o)), c = far((p) => Math.hypot(...V.cross(e1, V.sub(p, o)))), n = V.unit(V.cross(e1, V.sub(at(c), o)));
    return { of: [a, b, c], o, axes: [e1, V.cross(n, e1), n] };
}
