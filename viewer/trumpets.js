// A trumpet vine up a cane, live (trumpets.bk): its flowers where ../sips.js has them, opened and nodding as it says.
//   trumpets(scene, read, F (sips.js's)) -> { draw(t), destroy() }
import { facing } from "../bodies/skin.js";
import { noise } from "../bodies/noise.js";
import { CANE, TUBE, blossom } from "../motion/sips.js";
const TAU = 2 * Math.PI, RAD = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const empty = () => ({ P: [], U: [], C: [], I: [] }), made = ({ P, U, C, I }) => { const p = new Float32Array(P), i = new Uint32Array(I); return new Mesh({ positions: p, normals: facing(p, i), indices: i, uvs: new Float32Array(U), colors: new Float32Array(C) }); };
/** A tube along a line: at(u) -> [x, y, z], thick(u), colour(u). */
function tube(M, at, thick, colour, n = 40, m = 14, sway = 0) {
    const first = M.P.length / 3; let side = null;
    for (let j = 0; j <= n; j++) {
        const u = j / n, p = at(u), way = unit(sub(at(Math.min(1, u + 1e-3)), at(Math.max(0, u - 1e-3)))); side = unit(cross(way, side ? cross(side, way) : Math.abs(way[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const up = cross(side, way), r = thick(u), c = colour(u);
        for (let i = 0; i <= m; i++) { const a = TAU * i / m; M.P.push(...add(add(p, side, r * Math.cos(a)), up, r * Math.sin(a))); M.U.push(i / m, u); M.C.push(...c, sway); }
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = first + j * (m + 1) + i, b = a + m + 1; M.I.push(a, a + 1, b, a + 1, b + 1, b); }
}
/** Nine leaflets on a stalk, its way along +z, its face up; toothed, each with a fold down its middle. */
function spray(seed) {
    const M = empty(), random = seeded(seed), DARK = [0.03, 0.1, 0.012], LIGHT = [0.085, 0.2, 0.03], curve = (u) => [0.02 * Math.sin(5 * u), 0.16 * Math.sin(2.1 * u) - 0.2 * u * u, u];
    tube(M, curve, (u) => 0.012 * (1 - 0.6 * u), () => [0.07, 0.13, 0.025], 24, 6, 0);
    const leaflet = (at, way, long) => {
        const first = M.P.length / 3, n = 22, side = unit(cross([0, 1, 0], way)), up = cross(way, side), droop = mix(0.2, 0.5, random()), curl = mix(-0.1, 0.12, random()), tone = random();
        for (let j = 0; j <= n; j++) for (let i = 0; i <= 8; i++) {
            const v = j / n, x = i / 4 - 1, tooth = 1 + 0.07 * (1 - ((v * 8) % 1)) * smooth(0.08, 0.3, v), w = 0.27 * long * Math.sin(Math.PI * v ** 0.72) ** 0.9 * (1 - 0.25 * v) * (Math.abs(x) > 0.9 ? tooth : 1), q = add(add(add(at, way, long * v * (1 - 0.1 * droop)), side, x * w + curl * v * v * long), up, 0.3 * Math.abs(x) * w - droop * long * v * v + 0.012 * Math.sin(9 * v + 3 * x));
            M.P.push(...q); M.U.push(x, v); M.C.push(...DARK.map((c, e) => mix(c, LIGHT[e], clamp(0.25 + 0.4 * tone + 0.35 * v))), 0.25 * at[2] + 0.1);
        }
        for (let j = 0; j < n; j++) for (let i = 0; i < 8; i++) { const a = first + 9 * j + i; M.I.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); }
    };
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const u = 0.3 + 0.19 * k; leaflet(curve(u), unit([s, 0.12 * random(), 0.5 + 0.25 * random()]), mix(0.34, 0.44, random()) * (1 - 0.09 * Math.abs(k - 1))); }
    leaflet(curve(1), unit([0.05, -0.1, 1]), 0.42); return made(M);
}
export function trumpets(scene, read, F) {
    const modules = { grain: read('lib/look/skins/common.bk') }, module = read('viewer/trumpets.bk'), all = [], random = seeded(77);
    const as = (name, data, kind, more = {}) => { const q = scene.createMesh({ name, data, roughness: 0.5, metallic: 0, twoSided: true, cullMargin: 1, ...more }); q.setShader({ module, file: 'trumpets.bk', modules, uniforms: { open: 1, then: 1, kind, time: 0 } }); all.push(q); return q; };
    // The cane: jointed, not quite straight.
    const TOP = 9, joints = []; for (let y = 0.25; y < TOP; y += mix(0.9, 1.25, random())) joints.push(y); const leans = (y) => [0.012 * Math.sin(1.3 * y), y, 0.012 * Math.sin(0.9 * y + 1)];
    { const M = empty(), near = (y) => joints.reduce((s, j) => Math.max(s, Math.exp(-(((y - j) / 0.022) ** 2))), 0); tube(M, (u) => leans(-0.3 + (TOP + 0.3) * u), (u) => { const y = -0.3 + (TOP + 0.3) * u; return CANE * (1 - 0.02 * y) + 0.011 * near(y) - 0.006 * near(y - 0.05); }, (u) => { const k = near(-0.3 + (TOP + 0.3) * u + 0.02); return [k, k, k]; }, 1400, 28); as('cane', made(M), 3); }
    // The vine, twice and more round it.
    const turns = (y) => 0.6 + 2.6 * y + 0.35 * Math.sin(1.7 * y), vine = (y, off = 0.034) => { const a = turns(y), r = CANE + off + 0.012 * Math.sin(5 * y); return add(leans(y), [r * Math.sin(a), 0, r * Math.cos(a)]); }, bark = () => [0.5, 0.5, 0.5];
    { const M = empty(); tube(M, (u) => vine(-0.25 + 8.8 * u), (u) => mix(0.042, 0.02, u) * (1 + 0.12 * noise(40 * u, 2, 1)), bark, 900, 12); as('vine', made(M), 4); }
    // Each flower: the stalk it is on, its cup, what it is made of, what it holds.
    const flowers = F.flowers.map((f, n) => {
        // (It leaves the vine where that comes by on its side of the cane, goes up, and over.)
        const { from, way } = f, M = empty(), a1 = Math.atan2(from[0], from[2]), off = (y) => Math.abs(Math.atan2(Math.sin(a1 - turns(y)), Math.cos(a1 - turns(y)))); let low = from[1] - 0.3; for (let y = low; y > from[1] - 1.4; y -= 0.02) if (off(y) < off(low) - 0.02) low = y;
        const p0 = vine(low), p1 = add(p0, [0.5 * Math.sin(a1) * 0.12, 0.55 * (from[1] - low) + 0.1, 0.5 * Math.cos(a1) * 0.12]), p2 = add(from, way, -0.19), stalk = (u) => { const v = 1 - u; return [0, 1, 2].map((e) => v * v * v * p0[e] + 3 * v * v * u * p1[e] + 3 * v * u * u * p2[e] + u * u * u * from[e]); };
        tube(M, stalk, (u) => 0.017 + 0.008 * smooth(0.8, 1, u), () => [0.12, 0.16, 0.03], 60, 10); as('stalk', made(M), 1);
        // (Along +z, its root at 0.)
        const cup = empty(); { const N = 22, R = 40, first = 0; for (let j = 0; j <= N; j++) for (let i = 0; i <= R; i++) { const v = j / N, a = TAU * i / R, tooth = 0.06 * Math.abs(Math.cos(2.5 * a)) ** 1.5 * smooth(0.6, 1, v), r = v < 0.12 ? 0.07 * Math.sqrt(v / 0.12) : 0.07 + 0.018 * v; cup.P.push(r * Math.cos(a), r * Math.sin(a), -0.025 + 0.24 * v + tooth); cup.U.push(i / R, v); cup.C.push(...[0, 1, 2].map((e) => mix([0.16, 0.18, 0.03][e], [0.55, 0.2, 0.03][e], v)), 0); } for (let j = 0; j < N; j++) for (let i = 0; i < R; i++) { const a = first + j * (R + 1) + i; cup.I.push(a, a + 1, a + R + 1, a + 1, a + R + 2, a + R + 1); } }
        const petals = { P: [], U: [], C: [], I: [] }, A = 180, B = 90; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const v = (j / B) ** 0.9; petals.P.push(...blossom(TAU * i / A, v, F.open(n, F.time))); petals.U.push(TAU * i / A, v); petals.C.push(1, 1, 1, 0); } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i; petals.I.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1); }
        const held = empty(); for (let k = 0; k < 4; k++) { const s = [-0.6, -0.22, 0.22, 0.6][k], long = TUBE + [-0.1, 0.0, 0.02, -0.08][k]; const path = (u) => [s * 0.09 * Math.sin(1.7 * u), 0.03 + (0.072 + 0.01 * u) * Math.sin(1.5 * u) * Math.cos(s), 0.08 + (long - 0.08) * u]; tube(held, path, () => 0.0052, () => [0.75, 0.6, 0.28], 24, 6); const e = path(1); for (const d of [-1, 1]) tube(held, (u) => [e[0] + d * 0.03 * (u - 0.05), e[1] - 0.006 - 0.01 * u, e[2] - 0.016 + 0.034 * u], (u) => 0.0095 * Math.sin(Math.PI * clamp(0.08 + 0.84 * u)) ** 0.6, () => [0.8, 0.5, 0.1], 8, 7); }
        const open = F.open(n, 0), group = [as('flower', made(petals), 0), as('cup', made(cup), 1), as('stamens', made(held), 2)]; group[0].setShaderUniform('then', open); return { f, n, group, side: unit(cross([0, 1, 0], way)), was: open };
    });
    // Leaves, where they are in nobody's way.
    const rows = [[], []], clear = (a, y) => F.flowers.every((f) => { const b = Math.atan2(-Math.sin(f.round * RAD), -Math.cos(f.round * RAD)), off = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); return off > 0.75 || Math.abs(y - f.high - 0.1) > 0.62; });
    for (let y = 0.15, k = 0; y < 8.4; y += 0.17, k++) { const a = turns(y) + (k % 2 ? 1.1 : -1.1) + 0.5 * (random() - 0.5); if (!clear(a, y)) continue; const s = mix(0.5, 0.78, random()), dip = mix(-0.15, 0.45, random()), p = vine(y), z = [Math.sin(a) * Math.cos(dip), -Math.sin(dip) + 0.1, Math.cos(a) * Math.cos(dip)], w = unit(z), x = unit(cross([0, 1, 0], w)), u = cross(w, x); rows[k % 2].push([s * x[0], s * u[0], s * w[0], p[0], s * x[1], s * u[1], s * w[1], p[1], s * x[2], s * u[2], s * w[2], p[2], 1, 1, 1, 1]); }
    const leaves = rows.map((r, i) => { const q = scene.createInstancedMesh({ name: 'leaves', mesh: spray(5 + 31 * i), capacity: r.length, instances: new Float32Array(r.flat()), roughness: 0.8, twoSided: true }); q.setShader({ module: read('viewer/grown.bk'), file: 'grown.bk', modules, uniforms: { time: 0, leaf: 1, gloss: 0, spots: 0, shine: 0 } }); all.push(q); return q; });
    const quat = (x, y, z) => { const t = x[0] + y[1] + z[2], q = t > 0 ? [y[2] - z[1], z[0] - x[2], x[1] - y[0], 1 + t] : x[0] > y[1] && x[0] > z[2] ? [1 + x[0] - y[1] - z[2], y[0] + x[1], z[0] + x[2], y[2] - z[1]] : y[1] > z[2] ? [y[0] + x[1], 1 + y[1] - x[0] - z[2], z[1] + y[2], z[0] - x[2]] : [z[0] + x[2], z[1] + y[2], 1 + z[2] - x[0] - y[1], x[1] - y[0]], l = Math.hypot(...q); return q.map((v) => v / l); };
    return {
        draw(t) {
            for (const q of leaves) q.setShaderUniform('time', t);
            for (const o of flowers) {
                // (It nods about its root, up and down.)
                const b = F.nudge(o.n, t) * RAD, up = cross(o.f.way, o.side), z = unit(add(o.f.way.map((v) => v * Math.cos(b)), up, Math.sin(b))), x = o.side, y = cross(z, x), q = quat(x, y, z), open = F.open(o.n, t);
                for (const g of o.group) { g.setPosition(...o.f.from); g.setRotation(...q); } o.group[0].setShaderUniform('then', o.was); o.group[0].setShaderUniform('open', open); o.was = open; o.group[2].visible = open > 0.3;
            }
        },
        destroy() { for (const q of all) q.destroy(); },
    };
}
