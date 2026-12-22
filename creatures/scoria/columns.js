// The side of Scoria's ledge, near: lava that cooled into columns, broken off at every height, each cracked across into drums. They are bodies of their own, stood before the ground's steep side: ground laid out
// from above has nothing to show on a wall but what it is drawn out by.
//   columns({ high, brink }) -> [{ mesh, rows }]: its kinds, and where each one stands (sixteen numbers: three rows of a matrix; its own number, 0.4 .. 1, three times: the engine dyes it with that, and its shader takes it out again; 1)
//   lowered(x, d) -> how much lower the ground is to lie there, d over the edge (m), so that it stays behind them
//   COLUMN(PARAMS, NOISE): its shader
import { V, random, smooth } from '../../bodies/vec.js';

const FROM = -16, TO = 62, DEEP = 6.6, LONG = 8.5;
export const lowered = (x, d) => (2.2 * smooth(0.0, 0.10, d) + 3.0 * smooth(0.2, 1.5, d)) * smooth(DEEP + 5, DEEP, d) * smooth(FROM, FROM + 3, x) * smooth(TO, TO - 6, x);

/** One: five to seven sides, its edges worn, its drums each a little aside from the next and chipped where they meet; its top broken off aslant. Its top's middle is 0, 0, 0; it is one across. */
function column(seed) {
    const rnd = random(seed), sides = 5 + Math.floor(3 * rnd()), P = [], N = [], I = [], planes = Array.from({ length: sides }, (_, i) => [(i + 0.5 * (rnd() - 0.5)) / sides * 2 * Math.PI, 0.44 + 0.12 * rnd()]);
    const out = (a) => { let r = 0.66; for (const [b, h] of planes) { const c = Math.cos(a - b); if (c > 0.05) r = Math.min(r, h / c); } return r; };
    // (Round it: more places near its edges than on its faces.)
    const turns = []; { const M = 720; let was = null; const marks = []; for (let i = 0; i < M; i++) { const a = i / M * 2 * Math.PI; let best = 9, who = -1; planes.forEach(([b, h], k) => { const c = Math.cos(a - b); if (c > 0.05 && h / c < best) { best = h / c; who = k; } }); if (was !== null && who !== was) marks.push(a); was = who; } marks.forEach((a, i) => { const b = i + 1 < marks.length ? marks[i + 1] : marks[0] + 2 * Math.PI; for (const u of [0, 0.10, 0.36, 0.64, 0.90]) turns.push(a + (b - a) * u); }); }
    const slant = [0.5 * (rnd() - 0.5), 0.5 * (rnd() - 0.5)], levels = []; for (let y = 0; y > -LONG;) { const h = 0.28 + 0.55 * rnd() ** 1.5, aside = [0.055 * (rnd() - 0.5), 0.055 * (rnd() - 0.5)], big = 0.95 + 0.10 * rnd(), chip = [6.283 * rnd(), rnd() < 0.45 ? 0.10 + 0.22 * rnd() : 0]; for (const [u, r] of [[0, 0.90], [0.05, 0.985], [0.35, 1], [0.70, 1], [0.95, 0.985], [1, 0.90]]) levels.push([y - h * u, r * big, aside, chip, u]); y -= h; }
    const K = turns.length, at = (i, j) => { const [y, r, aside, chip, u] = levels[i], a = turns[j % K], off = Math.max(0, Math.cos(a - chip[0])) ** 5 * chip[1] * Math.max(0, 1 - 2.2 * u), corner = j % 5 === 0 ? 0.955 : 1, q = out(a) * corner * (r - off), x = q * Math.sin(a) + aside[0], z = q * Math.cos(a) + aside[1]; return [x, y + (slant[0] * x + slant[1] * z) * Math.max(0, 1 + y / 0.8), z]; };
    for (let i = 0; i < levels.length; i++) for (let j = 0; j <= K; j++) { const n = V.cross(V.sub(at(i, j + 1), at(i, j + K - 1)), V.sub(at(Math.max(0, i - 1), j), at(Math.min(levels.length - 1, i + 1), j))), p = at(i, j), o = [p[0], 0, p[2]]; P.push(...p); N.push(...V.unit(V.dot(n, o) < 0 ? V.mul(n, -1) : n)); if (i + 1 < levels.length && j < K) { const c = i * (K + 1) + j, d = c + K + 1; I.push(c, d, c + 1, c + 1, d, d + 1); } }
    // (Its top: hollowed a little, and rough.)
    const n = V.unit([-slant[0], 1, -slant[1]]), from = P.length / 3; for (const [f, y] of [[1, 0], [0.62, 0.012], [0.3, -0.02]]) for (let j = 0; j <= K; j++) { const p = at(0, j); P.push(p[0] * f, p[1] * f + y + (f < 1 ? 0.03 * (rnd() - 0.5) : 0), p[2] * f); N.push(...V.unit(V.add(n, [0.35 * (rnd() - 0.5), 0, 0.35 * (rnd() - 0.5)]))); } P.push(0, -0.01, 0); N.push(...n);
    for (let j = 0; j < K; j++) { for (let i = 0; i < 2; i++) { const c = from + i * (K + 1) + j, d = c + K + 1; I.push(c, c + 1, d, c + 1, d + 1, d); } I.push(from + 2 * (K + 1) + j, from + 2 * (K + 1) + j + 1, from + 3 * (K + 1)); }
    return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) });
}

export function columns({ high, brink, n2 }) {
    const KINDS = 5, rnd = random(51), kinds = Array.from({ length: KINDS }, (_, k) => ({ mesh: column(90 + k), rows: [] }));
    for (let x = FROM, i = 0; x < TO; i++) {
        const s = 0.50 * (1 + 0.035 * Math.max(0, Math.abs(x) - 9));
        for (let d = -0.03, j = 0; d < DEEP; j++, d += 0.84 * s) {
            const px = x + (j % 2 ? 0.5 * s : 0) + 0.16 * s * (rnd() - 0.5), pd = d + 0.14 * s * (rnd() - 0.5), z = brink(px) + pd, own = rnd();
            // (In stands of ten or twenty that have broken off together; here and there one alone, lower.)
            // (And they go down in few high steps, the edge of each running in and out: a little lower row by row they were a stair.)
            const t = Math.max(0, pd + 2.3 * (n2(0.42 * px + 31, 0.35 * pd + 9) - 0.42) + 0.9 * (n2(1.3 * px + 5, 1.1 * pd) - 0.5)) / 1.9, step = Math.floor(t), f = t - step, high_ = 2.7 + 1.5 * n2(0.2 * px, 3.1 * step), alone = own < 0.16 ? 0.35 + 7 * own : 0;
            const down = pd < 0.10 ? 0.16 * own - 0.03 + (own > 0.8 ? 2.5 * (own - 0.8) : 0) : 0.12 + high_ * (step + 0.16 * f) + 0.55 * own * own + alone;
            const edge = high(px, Math.min(z, brink(px) - 0.02)), top = edge - Math.max(pd < 0.12 ? -0.03 : 0.08, down), a = 6.283 * rnd(), w = 1.16 * s * (0.86 + 0.32 * rnd()), c = Math.cos(a) * w, q = Math.sin(a) * w, lean = 0.05 * (rnd() - 0.5), out = 0.03 + 0.05 * rnd();
            kinds[Math.floor(KINDS * rnd())].rows.push(c, -lean, q, px, 0, 1, 0, top, -q, -out, c, z, 0.4 + 0.6 * own, 0.4 + 0.6 * own, 0.4 + 0.6 * own, 1);
        }
        x += s;
    }
    return kinds;
}

export const COLUMN = (PARAMS, NOISE) => `
module hook;
import mesh;
${PARAMS}
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, (v.instance_color.x - 0.4) / 0.6); return o; }
/** How high its face stands: pits where gas was, grain, and the marks its crack left across it as it went down, a finger apart. */
fn face(p: vec3<f32>, near: f32, close: f32) -> f32 { let pits = smoothstep(0.64, 0.80, n3(p * 71.0)) * smoothstep(0.35, 0.6, n3(p * 5.0)); return 0.030 * n3(p * 3.2) + 0.014 * n3(p * 9.0) * near + 0.0065 * n3(p * 27.0) * near - 0.0030 * pits * close + 0.0032 * n3(p * 60.0) * near + 0.0024 * n3(p * 130.0) * close + 0.0045 * n3(vec3<f32>(p.x * 2.0, p.y * 24.0, p.z * 2.0)) * near; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let q = v.world_pos + params.cam.xyz; let k = v.v0.w; let p = q + vec3<f32>(7.0 * k); let far = v.cam_dist; let near = 1.0 - smoothstep(16.0, 50.0, far); let close = 1.0 - smoothstep(6.0, 16.0, far);
    let e = 0.004 + 0.0009 * far; let h = face(p, near, close); let slope = vec3<f32>(face(p + vec3<f32>(e, 0.0, 0.0), near, close) - h, face(p + vec3<f32>(0.0, e, 0.0), near, close) - h, face(p + vec3<f32>(0.0, 0.0, e), near, close) - h) / e; let n = normalize(s.normal);
    let g = n3(p * 120.0); let g2 = n3(p * 26.0); let patch = n3(q * 0.55); let some = n3(p * 6.0);
    // Black as the ledge is, and as red in places; pale dust where it can lie, and run down from there.
    var c = mix(vec3<f32>(0.021, 0.019, 0.020), vec3<f32>(0.050, 0.040, 0.038), g2); c = mix(c, vec3<f32>(0.120, 0.036, 0.021), 0.80 * smoothstep(0.52, 0.72, patch + 0.30 * (some - 0.5) + 0.22 * (k - 0.5))); c = c * (0.65 + 0.7 * mix(0.5, g, close)) * (0.75 + 0.5 * k);
    let runs = n3(vec3<f32>(p.x * 7.0, p.y * 0.6, p.z * 7.0)); c = mix(c, vec3<f32>(0.120, 0.106, 0.100), 0.40 * smoothstep(0.55, 0.85, runs + 0.25 * (some - 0.5)));
    let lies = smoothstep(0.55, 0.85, n.y + 0.4 * (g2 - 0.5)) * smoothstep(0.30, 0.55, n3(p * 4.0)); c = mix(c, vec3<f32>(0.150, 0.138, 0.132) * (0.75 + 0.5 * g), 0.75 * lies);
    // (Dark between two of them, the darker the deeper under its top.)
    let deep = smoothstep(0.0, 1.6, -v.v0.y);
    let pit = smoothstep(0.64, 0.80, n3(p * 71.0)) * smoothstep(0.35, 0.6, n3(p * 5.0)) * close; c = c * (1.0 - 0.45 * pit) * (1.0 - 0.30 * deep);
    let air = 1.0 - exp(-0.0050 * max(far - 12.0, 0.0));
    o.base_color = c * (1.0 - air) / (0.4 + 0.6 * k); o.roughness = mix(0.60 + 0.25 * g2, 0.95, lies); o.specular = mix(0.45, 0.1, lies) * (1.0 - air); o.normal = normalize(n - (slope - n * dot(slope, n)) * 1.1); o.emissive = vec3<f32>(0.42, 0.34, 0.44) * air * params.white * 0.62;
    return o;
}`;
