// Where Lull comes: a lake before it is day, without a breath on it, so that there are two skies; hills in mist; a few rushes; one great star.
import { random } from '../../bodies/vec.js';
import { COMMON } from './look.js';

const SKY = `
module hook;
import mesh;
${COMMON}
/** A line of hills as frost and water leave them: sharp above, wide below, small crests on great ones. 0 .. 1 */
fn crest(x: f32, k: f32) -> f32 {
    var h = 0.0; var a = 0.5; var f = 1.0; var w = 1.0;
    for (var i = 0; i < 6; i = i + 1) { let r = 1.0 - abs(2.0 * n3(vec3<f32>(x * f + 7.3 * f32(i), k, 0.5)) - 1.0); let q = r * r * w; h = h + a * q; w = clamp(1.4 * q, 0.15, 1.0); a = a * 0.46; f = f * 2.17; }
    return h;
}
/** Light and shade on a slope, down from its crest. -1 .. 1 */
fn spur(x: f32, down: f32, k: f32) -> f32 {
    let at = x * 6.0 + 9.0 * down; let q = n3(vec3<f32>(at, down * 14.0, k)) + 0.55 * n3(vec3<f32>(at * 2.7 - 16.0 * down, down * 40.0, k + 3.0)) + 0.3 * n3(vec3<f32>(at * 7.1 + 30.0 * down, down * 95.0, k + 6.0));
    return (q / 0.925 - 1.0) * 1.7 * exp(-down * 9.0);
}
/** How far spruces stand over the ground there, so many to a radian. */
fn spruce(az: f32, many: f32, k: f32) -> f32 {
    let x = az * many; let i = floor(x); let tall = 0.0040 + 0.0085 * pow(h31(vec3<f32>(i, k, 1.0)), 1.6); let off = abs(fract(x) - 0.5 - 0.25 * (h31(vec3<f32>(i, k, 2.0)) - 0.5)) * 2.6;
    let up = max(0.0, 1.0 - off); return tall * (up + 0.07 * sin(up * 38.0) * smoothstep(0.0, 0.3, up) * smoothstep(1.0, 0.7, up));
}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.normal, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    var d =normalize(v.v0.xyz); let low = step(d.y, 0.0);
    // (Below, all of it is the water's picture of it, and leans as the water does.)
    if (d.y < -0.02) { let hit = params.cam.xyz + d * (params.cam.y / -d.y); let w = slope(hit.xz) * exp(-length(hit - params.cam.xyz) * 0.08); d = normalize(d + vec3<f32>(w.x, 0.0, w.y) * 1.6); }
    let e = abs(d.y); var c = sky(d);
    let az = atan2(d.x, -d.z);
    // Stars, small, fewer near the light.
    let q = vec3<f32>(d.x, e, d.z) * 95.0; let id = floor(q); let h = h31(id);
    let spot = length(fract(q) - vec3<f32>(0.5) - 0.3 * (vec3<f32>(h31(id + vec3<f32>(3.0)), h31(id + vec3<f32>(5.0)), h31(id + vec3<f32>(9.0))) - vec3<f32>(0.5)));
    c = c + vec3<f32>(0.75, 0.85, 1.0) * step(0.982, h) * smoothstep(0.20, 0.04, spot) * smoothstep(0.10, 0.45, e) * (0.25 + 0.9 * h31(id + vec3<f32>(1.0))) * (0.8 + 0.2 * sin(params.time * (2.0 + 3.0 * h) + 40.0 * h));
    // Three lines of hills, each paler than the one before it; mist lying at their feet.
    let far = 0.062 + 0.105 * crest(az * 2.1 + 4.0, 1.0);
    let mid = 0.036 + 0.075 * crest(az * 3.3 + 9.0, 5.0);
    let ground = 0.012 + 0.036 * n3(vec3<f32>(az * 5.0 + 2.0, 8.0, 0.0)) + 0.008 * n3(vec3<f32>(az * 17.0, 4.0, 0.0));
    let near = ground + max(spruce(az, 230.0, 1.0), max(spruce(az + 0.31, 310.0, 2.0), 0.8 * spruce(az + 0.77, 420.0, 3.0))) * (0.35 + 0.65 * smoothstep(0.30, 0.55, n3(vec3<f32>(az * 13.0, 6.0, 0.0))));
    let glow = sky(vec3<f32>(d.x, 0.03, d.z));
    // (Their spurs: each slope that is turned to the dawn a little lighter, the gullies between a little darker, less and less toward the mist.)
    c = mix(c, mix(glow, vec3<f32>(0.036, 0.046, 0.092), 0.62) * (1.0 + 0.30 * spur(az * 2.1 + 4.0, far - e, 1.0)), smoothstep(far + 0.0012, far - 0.0012, e));
    c = mix(c, mix(glow, vec3<f32>(0.018, 0.026, 0.060), 0.80) * (1.0 + 0.36 * spur(az * 3.3 + 9.0, mid - e, 5.0)), smoothstep(mid + 0.0010, mid - 0.0010, e));
    c = mix(c, mix(glow, vec3<f32>(0.007, 0.011, 0.028), 0.92) * (0.85 + 0.35 * n3(vec3<f32>(az * 260.0, e * 420.0, 2.0))), smoothstep(near + 0.0007, near - 0.0007, e));
    let bank = exp(-e * 34.0) * (0.60 + 0.55 * n3(vec3<f32>(az * 4.0 + 0.02 * params.time, e * 30.0, 0.05 * params.time))) + 0.45 * exp(-abs(e - 0.055) * 46.0) * smoothstep(0.35, 0.75, n3(vec3<f32>(az * 3.0 - 0.015 * params.time, 4.0, 0.0)));
    c = mix(c, mix(glow, MIST * 1.5, 0.45), clamp(bank, 0.0, 0.92));
    // The one star, over; and in the water.
    let to = vec3<f32>(params.dir.x, params.dir.y, params.dir.z); let u = vec3<f32>(d.x, e, d.z); let near1 = acos(clamp(dot(u, to), -1.0, 1.0));
    let side = normalize(cross(to, vec3<f32>(0.0, 1.0, 0.0))); let over = cross(side, to); let p = vec2<f32>(dot(u - to, side), dot(u - to, over));
    let twinkle = 0.92 + 0.08 * sin(params.time * 5.1) * sin(params.time * 3.3);
    let ray = exp(-abs(p.x) * 900.0) * exp(-abs(p.y) * 48.0) + exp(-abs(p.y) * 900.0) * exp(-abs(p.x) * 48.0);
    let star = 9.0 * smoothstep(0.0042, 0.0018, near1) + 0.55 * exp(-near1 * 95.0) + 0.10 * exp(-near1 * 20.0) + 0.9 * ray;
    c = c + vec3<f32>(0.80, 0.93, 1.0) * star * twinkle * mix(params.star, params.glass, low);
    o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = c * mix(1.0, 0.80, low) * params.white;
    return o;
}`;
const WATER = `
module hook;
import mesh;
${COMMON}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let p = v.world_pos.xz + params.cam.xz; let e = -normalize(v.world_pos);
    let w = slope(p) * exp(-v.cam_dist * 0.05); let n = normalize(vec3<f32>(-w.x, 1.0, -w.y));
    // What it gives back is drawn under it; it is itself only what it keeps, more the steeper one looks down, and the shine on its rings.
    let give = 0.10 + 0.90 * pow(1.0 - max(dot(n, e), 0.0), 3.0);
    let way = n * (2.0 * dot(n, e)) - e; let flat = vec3<f32>(-e.x, e.y, -e.z);
    let more = max(sky(vec3<f32>(way.x, abs(way.y), way.z)) - sky(flat), vec3<f32>(0.0)); let lean = length(w);
    let mist = 0.55 * (1.0 - exp(-v.cam_dist * 0.045)) * (0.45 + 0.75 * n3(vec3<f32>(p.x * 0.35 + 0.05 * params.time, 0.0, p.y * 0.55 + 0.03 * params.time)));
    o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0;
    let deep = vec3<f32>(0.004, 0.009, 0.020);
    let keep = clamp(0.62 * (1.0 - give), 0.0, 0.9);
    // (A glint from the light drunk there, on the rings about its mouth.)
    let lit = LIGHT * 1.6 * lean * params.dir.w * exp(-length(p - params.r0.xy) * 1.8);
    o.emissive = (mix(deep, MIST * 0.9, mist / max(mist + keep, 0.02)) + 5.0 * more + lit * 3.0) * params.white;
    o.alpha = clamp(keep * (1.0 - mist) + mist + 0.7 * lean, 0.0, 0.95);
    return o;
}`;
const RUSH = `
module hook;
import mesh;
${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let m = shaken(v.world_pos + params.cam.xyz); o.pos = v.pos + m; o.world_pos = v.world_pos + m; o.v0 = v.color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let e = -normalize(v.world_pos); let ne = abs(dot(normalize(s.normal), e));
    o.base_color = vec3<f32>(0.006, 0.008, 0.012); o.specular = 0.2; o.roughness = 0.7;
    o.emissive = misted(vec3<f32>(0.004, 0.006, 0.012) + sky(vec3<f32>(-e.x, 0.05, -e.z)) * 0.55 * pow(1.0 - ne, 2.0), v.cam_dist * 1.2) * params.white;
    return o;
}`;

export function place(scene, { white, star, rings }) {
    scene.setAtmosphere(null); scene.setBloom({ threshold: 0.9, intensity: 0.42 });
    const lights = [scene.createLight({ type: 'directional', direction: [-0.35, -0.55, 0.75], color: [1.0, 0.70, 0.58], intensity: 0.55 * white, castsShadow: false, name: 'dawn' }), scene.createLight({ type: 'directional', direction: [-0.45, -0.70, -0.60], color: [0.62, 0.78, 1.0], intensity: 0.50 * white, castsShadow: false, name: 'the high sky' })];
    const nodes = [], uniforms = (u) => ({ time: 0, white, full: 0, under: u, star: 1, glass: 1, front: 0, open: 0, cam: [0, 0, 0, 0], dir: [...star, 0], gulp: [-9, -9, -9, 0], r0: rings[0], r1: rings[1], r2: rings[2] }), add = (n, module, file, u = 0) => { n.setShader({ module, file, uniforms: uniforms(u) }); n.frustumCulled = false; nodes.push(n); return n; };
    const dome = add(scene.createMesh({ name: 'two skies', mesh: 'sphere', radius: 400, twoSided: true, castsShadow: false, roughness: 1 }), SKY, 'lull_sky.bk');
    { const P = [], N = [], I = [], n = 40, line = Array.from({ length: n + 1 }, (_, i) => { const u = 2 * i / n - 1; return 150 * Math.sign(u) * Math.abs(u) ** 2.4; }); for (const z of line) for (const x of line) { P.push(x, 0, z); N.push(0, 1, 0); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } add(scene.createMesh({ name: 'the water', positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), color: [1, 1, 1, 0.5], roughness: 1, castsShadow: false, twoSided: true }), WATER, 'lull_water.bk'); }
    // Rushes, each over and under.
    for (const s of [1, -1]) { const P = [], C = [], I = [], r2 = random(77); for (const [cx, cz, many, wide, tall] of [[2.6, -1.6, 15, 0.55, 1.5], [-6.6, -3.4, 22, 0.9, 1.9], [5.2, -5.5, 24, 1.3, 2.0], [-7.6, -7.0, 26, 1.7, 2.1], [9.0, -12, 26, 2.4, 2.2]]) for (let k = 0; k < many; k++) { const a = 6.283 * r2(), d = wide * Math.sqrt(r2()), x = cx + d * Math.cos(a), z = cz + d * Math.sin(a), h = tall * (0.45 + 0.65 * r2()), lean = 0.45 * r2() ** 2, g = 6.283 * r2(), thick = 0.006 + 0.006 * r2(), head = r2() < 0.22, from = P.length / 3, L = 22, M = 7; for (let i = 0; i <= L; i++) { const u = i / L, c = [x + lean * h * u ** 2.2 * Math.cos(g), h * u * (1 - 0.18 * lean * u), z + lean * h * u ** 2.2 * Math.sin(g)], w = head && u > 0.80 && u < 0.95 ? 0.021 * Math.min(1, 14 * (u - 0.80), 14 * (0.95 - u)) ** 0.5 + 0.003 : thick * (1 - 0.88 * u); for (let j = 0; j <= M; j++) { const b = j / M * 6.2832; P.push(c[0] + w * Math.cos(b), s * c[1], c[2] + w * Math.sin(b)); C.push(u, 0, 0, 1); if (i < L && j < M) { const q = from + i * (M + 1) + j, e = q + M + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } } } const m = new Mesh({ positions: new Float32Array(P), colors: new Float32Array(C), indices: new Uint32Array(I) }); m.computeNormals?.(); add(scene.createMesh({ name: 'rushes', data: m, color: [1, 1, 1], roughness: 0.7, castsShadow: false, twoSided: true }), RUSH, 'lull_rush.bk', s < 0 ? 1 : 0); }
    return { tell(name, value) { for (const n of nodes) n.setShaderUniform(name, value); }, at(eye) { dome.setPosition(...eye); }, destroy() { for (const n of [...nodes, ...lights]) n.destroy(); } };
}
