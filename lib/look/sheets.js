// Veils drawn: a sheet laid by the card over chains worked out beforehand (motion/chains.js), or a ribbon along one of them.
//   sheet({ R, K, film, ribbon, tint }, { across, down }) -> { P, N, U, C, I, joints }     a mesh finer than its joints, and where these are all through the act, on the card
//     film      [frame][ray][joint] x, y, z; ribbon: one chain with a width, not a web between many; tint(r) -> what its color.x is at ray r (between two rays too)
//     its uv    x: which ray, and between which two (a ribbon: 0, 1, 2 across it); y: how far down it, 0 at its root .. 1 at its end
//   LAID, for a shader's module, after its own `params` with `joints: vec4<f32>` in it (the frame, how many rays, how many joints to one, how many frames; joints(f, veil) gives it) and
//   `@binding(4, 14) var film_of: read_buffer<f32>` (setShaderBuffer('film_of', joints)):
//     laid(uv, width) -> { p, n }        where the sheet is there, and how it faces; width: 0 for a web, a ribbon's half width there otherwise
export const joints = (f, { R, K, film }) => [f, R, K, film.length / (3 * R * K)];

export function sheet({ R, K, film, ribbon = false, tint = () => 0 }, { across = 4, down = 2 } = {}) {
    if (ribbon) across = 1; const X = ribbon ? 3 : (R - 1) * across + 1, Y = (K - 1) * down + 1, n = X * Y, P = new Float32Array(3 * n), N = new Float32Array(3 * n), U = new Float32Array(2 * n), C = new Float32Array(4 * n), I = [];
    for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) { const k = i * Y + j; U.set([i / across, j / (Y - 1)], 2 * k); C.set([tint(ribbon ? 0 : i / across), ribbon ? 1 : 0, 0, 1], 4 * k); P.set([0.01 * i, 0, 0.01 * j], 3 * k); N[3 * k + 1] = 1; if (i + 1 < X && j + 1 < Y) I.push(k, k + 1, k + Y, k + 1, k + Y + 1, k + Y); }
    // (At rest it reaches from corner to corner of all the room it takes in the act, over the ground and under: by that it is judged to be in sight or not.)
    let far = 1; for (const x of film) far = Math.max(far, Math.abs(x)); P.fill(-far, 0, 3); P.fill(far, 3 * (n - 1), 3 * n);
    return { P, N, U, C, I: new Uint32Array(I), joints: bro.kernel.createBuffer(film) };
}

export const LAID = `
struct Laid { p: vec3<f32>, n: vec3<f32> }
fn joint(r: i32, k: i32) -> vec3<f32> {
    let R = params.joints.y as i32; let K = params.joints.z as i32; let f = floor(params.joints.x); let row = clamp(r, 0, R - 1) * K + clamp(k, 0, K - 1);
    let i = 3 * ((f as i32) * R * K + row); let j = 3 * (min(f as i32 + 1, params.joints.w as i32 - 1) * R * K + row);
    return mix(vec3<f32>(film_of[i], film_of[i + 1], film_of[i + 2]), vec3<f32>(film_of[j], film_of[j + 1], film_of[j + 2]), params.joints.x - f);
}
fn cubic(t: f32) -> vec4<f32> { let a = t * t; let b = a * t; return vec4<f32>(-0.5 * b + a - 0.5 * t, 1.5 * b - 2.5 * a + 1.0, -1.5 * b + 2.0 * a + 0.5 * t, 0.5 * b - 0.5 * a); }
fn cubic_way(t: f32) -> vec4<f32> { let a = t * t; return vec4<f32>(-1.5 * a + 2.0 * t - 0.5, 4.5 * a - 5.0 * t, -4.5 * a + 4.0 * t + 0.5, 1.5 * a - t); }
fn laid(uv: vec2<f32>, width: f32) -> Laid {
    let down = uv.y * (params.joints.z - 1.0); let ky = floor(down) as i32; let wy = cubic(fract(down)); var p = vec3<f32>(0.0); var a = vec3<f32>(0.0); var b = vec3<f32>(0.0);
    if (width > 0.0) {
        // About one chain, its side carried along it from joint to joint.
        var side = vec3<f32>(1.0, 0.0, 0.0);
        for (var q = 0; q < 4; q = q + 1) { p = p + joint(0, ky + q - 1) * wy[q]; }
        for (var q = 0; q <= ky; q = q + 1) { let t = normalize(joint(0, q + 1) - joint(0, q - 1)); side = normalize(side - t * dot(side, t)); }
        b = normalize(joint(0, ky + 1) - joint(0, ky)); side = normalize(side - b * dot(side, b)); a = side; p = p + side * ((uv.x - 1.0) * width);
    } else {
        let wx = cubic(fract(uv.x)); let dx = cubic_way(fract(uv.x)); let dy = cubic_way(fract(down)); let kx = floor(uv.x) as i32;
        for (var i = 0; i < 4; i = i + 1) { for (var j = 0; j < 4; j = j + 1) { let g = joint(kx + i - 1, ky + j - 1); p = p + g * (wx[i] * wy[j]); a = a + g * (dx[i] * wy[j]); b = b + g * (wx[i] * dy[j]); } }
    }
    let n = cross(a, b); return Laid(p, n / max(length(n), 1e-9));
}`;
