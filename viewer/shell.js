// A shell that is picked up, worn, and lived in (marks.shell of an act: reefs.js, reef_shell).
//   shell(scene, read, g (gone.js), plan) -> { draw(t), at(t) -> [x, y, z], destroy() }
// It goes with whoever has it: an arm (the middle of the arm's coil), the head, the ground; from one to the next it goes evenly, from where it is.
import { facing } from "../bodies/skin.js";
import { fine } from "../bodies/plume.js";
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// (Turns as rows.)
const mul = (a, b) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]); return o; }, app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const about = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const quat = (m) => { const t = m[0] + m[4] + m[8], q = t > 0 ? [m[7] - m[5], m[2] - m[6], m[3] - m[1], 1 + t] : m[0] > m[4] && m[0] > m[8] ? [1 + m[0] - m[4] - m[8], m[1] + m[3], m[2] + m[6], m[7] - m[5]] : m[4] > m[8] ? [m[1] + m[3], 1 + m[4] - m[0] - m[8], m[5] + m[7], m[2] - m[6]] : [m[2] + m[6], m[5] + m[7], 1 + m[8] - m[0] - m[4], m[3] - m[1]], l = Math.hypot(...q); return q.map((v) => v / l); };
const unquat = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
/** From one turn to another, the short way. */
const between = (a, b, u) => { const p = quat(a); let q = quat(b); if (p.reduce((s, v, i) => s + v * q[i], 0) < 0) q = q.map((v) => -v); const r = p.map((v, i) => mix(v, q[i], u)), l = Math.hypot(...r); return unquat(r.map((v) => v / l)); };
/** [t, value, over] keys. */
const keyed = (K) => (t) => { let v = K[0][1]; for (const [at, to, over] of K.slice(1)) { if (t <= at) break; v = mix(v, to, ease((t - at) / over)); } return v; };
const SIZE = 0.2, TURNS = 5, GROWS = Math.log(1.72) / TAU, END = TURNS * TAU;
/** How its tube goes round, as big as the last of it is 1: its point up, its mouth to +z. */
const coil = (a) => { const s = Math.exp(GROWS * (a - END)), b = a - END; return { s, at: [0.42 * s * Math.cos(b), 1.12 - 1.32 * s, 0.42 * s * Math.sin(b)], out: [Math.cos(b), 0, Math.sin(b)] }; };
const MOUTH = (() => { const c = coil(END); return c.at.map((v) => v * SIZE); })();
function made() {
    const P = [], C = [], U = [], I = [], n = 640, m = 73, skinned = (inner) => {
        const first = P.length / 3;
        for (let j = 0; j <= n; j++) {
            const a = END * (0.06 + 0.94 * j / n), { s, at, out } = coil(a), lip = ease((a - END + 0.9) / 0.9), rib = 0.5 + 0.5 * Math.cos(a * 11), r0 = s * 0.46 * (1 + 0.16 * lip) * (inner ? 0.93 : 1);
            for (let i = 0; i < m; i++) {
                const q = TAU * i / (m - 1), c = Math.cos(q), d = Math.sin(q); U.push(inner ? -a : a, q); const shoulder = Math.exp(-(((q - 0.75) / 0.34) ** 2)), knob = inner ? 0 : shoulder * (0.1 + 0.2 * rib ** 3), low = d < 0 ? 1 + 0.5 * d * d * (0.35 + 0.65 * lip) : 1, r = r0 * (1 + knob + (inner ? 0 : 0.018 * Math.cos(q * 26)));
                const p = add(add(at, out, r * c), [0, 1, 0], r * d * low); P.push(...p.map((v) => v * SIZE));
                const band = 0.5 + 0.5 * Math.sin(q * 5 + 1.2 * fine([3 * p[0], 3 * p[1], 3 * p[2]], 2) * 3), spot = clamp(1.6 * fine([7 * p[0] + 3, 9 * p[1], 7 * p[2]], 3) + 0.75), pale = [0.42, 0.29, 0.17], rust = [0.15, 0.032, 0.012], pink = [0.6, 0.2, 0.15];
                C.push(...(inner ? pink.map((v) => v * mix(0.35, 1, lip)) : pale.map((v, e) => mix(mix(v, rust[e], 0.75 * band * spot), pink[e], 0.5 * lip * lip))), 1);
            }
        }
        for (let j = 0; j < n; j++) for (let i = 0; i + 1 < m; i++) { const a = first + j * m + i, b = a + 1; inner ? I.push(a, a + m, b, b, a + m, b + m) : I.push(a, b, a + m, b, b + m, a + m); } return first;
    };
    const out = skinned(false), in_ = skinned(true); for (let i = 0; i + 1 < m; i++) { const a = out + n * m + i, b = a + 1, c = in_ + n * m + i, d = c + 1; I.push(a, b, c, b, d, c); }
    // (Its tube's seam is one place twice over: both face as one.)
    const p = new Float32Array(P), q = new Uint32Array(I), N = facing(p, q); for (const first of [out, in_]) for (let j = 0; j <= n; j++) { const a = 3 * (first + j * m), b = a + 3 * (m - 1), s = [0, 1, 2].map((e) => N[a + e] + N[b + e]), l = Math.hypot(...s) || 1; for (let e = 0; e < 3; e++) N[a + e] = N[b + e] = s[e] / l; }
    return { positions: p, normals: N, indices: q, colors: new Float32Array(C), uvs: new Float32Array(U) };
}
/** A limb's piece, 1 long up y, thick as `r` at its start and its end. */
const piece = (a, b) => { const P = [], N = [], I = [], n = 8, m = 10; for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const u = j / n, q = TAU * i / m, r = mix(a, b, u) * (0.9 + 0.25 * Math.sin(Math.PI * u)); P.push(r * Math.cos(q), u, r * Math.sin(q)); N.push(Math.cos(q), 0, Math.sin(q)); } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const k = j * m + i, l = j * m + (i + 1) % m; I.push(k, k + m, l, l, k + m, l + m); } return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) }; };
export function shell(scene, read, g, plan) {
    const node = scene.createMesh({ name: 'shell', data: new Mesh(made()), roughness: 0.42, metallic: 0, twoSided: true }), all = [node]; node.setShader({ module: read('viewer/shell.bk'), file: 'shell.bk', modules: { grain: read('lib/look/skins/common.bk') } });
    // Who has it: where, and how that is turned.
    const bones = {}, carried = (b) => (bones[b] ??= { go: g.carried(b), rest: g.rest(b) }), turnOf = (b, t) => { const { go, rest } = carried(b), [x, y, z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((w) => unit(go(t, rest, w).way)); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
    const LIES = (yaw) => mul(about([0, 1, 0], yaw), about([1, 0, 0], -1.12)), SAT = 0.083, walk = plan.walk, walks = (t) => { let i = 0; while (i + 2 < walk.length && t > walk[i + 1][0]) i++; const [a, b] = [walk[i], walk[i + 1]], u = clamp((t - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], u), mix(a[2], b[2], u)]; };
    const crab = keyed(plan.crab), peek = keyed(plan.peeks);
    const holder = { ground: () => ({ p: [0, 0, 0], R: [1, 0, 0, 0, 1, 0, 0, 0, 1] }), head: (t) => ({ p: carried('crown1').go(t, [0, 1.028, -0.085]).at, R: turnOf('crown1', t) }) };
    for (const i of [0, 7]) holder[`arm${i}`] = (t) => { let p = [0, 0, 0]; for (let k = 8; k <= 11; k++) { const { go, rest } = carried(`arm${i}.${k}`); p = add(p, go(t, rest).at, 0.25); } return { p, R: turnOf(`arm${i}.9`, t) }; };
    const on = { arm0: (rel) => ({ p: [0, 0, 0], R: rel.R }), head: () => ({ p: [-0.03, 0.105, 0.0], R: about([1, 0, 0], -0.5) }), ground: (rel, h) => ({ p: [h.at[0], SAT, h.at[1]], R: LIES(h.yaw) }) };
    const first = { p: [plan.lies[0], SAT * 0.92, plan.lies[1]], R: mul(about([0, 1, 0], plan.lies[2]), about([1, 0, 0], -1.75)) }, H = plan.holds.map((h) => ({ ...h }));
    const pose = (t, n = H.length) => {
        let i = n - 1; while (i >= 0 && t < H[i].t) i--; if (i < 0) { let rock = 0; for (const r of plan.rocks) if (t > r) rock += 0.22 * Math.exp(-4 * (t - r)) * Math.sin(15 * (t - r)); return { p: add(first.p, [0, 0, 1], 0.06 * rock), R: mul(about([1, 0, 0], rock), first.R) }; }
        const h = H[i]; if (!h.rel) { const was = pose(h.t, i), w = holder[h.on](h.t), b = flip(w.R); h.rel = { p: app(b, sub(was.p, w.p)), R: mul(b, was.R) }; h.to = on[h.on](h.rel, h); }
        const u = ease((t - h.t) / h.over), w = holder[h.on](t), p = h.rel.p.map((v, k) => mix(v, h.to.p[k], u)), R = between(h.rel.R, h.to.R, u), it = { p: add(w.p, app(w.R, p)), R: mul(w.R, R) };
        if (h.on === 'ground' && t > walk[0][0]) { const [x, z] = walks(t), [x1, z1] = walks(t + 0.15), [x0, z0] = walks(t - 0.15), go = Math.hypot(x1 - x0, z1 - z0) / 0.3, s = 14 * t; it.p = [x, SAT + 0.014 + (go > 0.02 ? 0.006 * Math.sin(2 * s) : 0), z]; it.R = mul(about([0, 0, 1], go > 0.02 ? 0.045 * Math.sin(s) : 0), it.R); }
        return it;
    };
    // Who lives in it: six legs, two claws, two eyes on stalks.
    const colour = { leg: [0.5, 0.11, 0.045], claw: [0.6, 0.17, 0.07], stalk: [0.62, 0.3, 0.16], eye: [0.006, 0.006, 0.008] }, limb = (a, b, c, rough = 0.4) => { const q = scene.createMesh({ data: new Mesh(piece(a, b)), roughness: rough, metallic: 0, color: [...c, 1], twoSided: true }); all.push(q); return q; };
    const put = (q, a, b) => { const d = sub(b, a), l = len(d) || 1e-5, y = d.map((v) => v / l), x = unit(cross(Math.abs(y[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], y)), z = cross(x, y); q.setPosition(...a); q.setRotation(...quat([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]])); q.setScale(1, l, 1); };
    const legs = [1, -1].flatMap((s) => [0, 1, 2].map((k) => ({ s, k, a: limb(0.0085, 0.0075, colour.leg), b: limb(0.0075, 0.002, colour.leg) }))), claws = [1, -1].map((s) => ({ s, a: limb(0.009, 0.011, colour.claw), b: limb(s > 0 ? 0.02 : 0.015, 0.004, colour.claw) })), eyes = [1, -1].map((s) => { const ball = scene.createMesh({ mesh: 'sphere', radius: 0.0185, roughness: 0.06, metallic: 0, color: [...colour.eye, 1] }); all.push(ball); return { s, stalk: limb(0.007, 0.009, colour.stalk), ball }; });
    return {
        at: (t) => pose(t).p,
        draw(t) {
            const { p, R } = pose(t), out = crab(t), look = peek(t); node.setPosition(...p); node.setRotation(...quat(R)); const home = add(p, app(R, MOUTH)), shown = out > 0.02; for (const q of all.slice(1)) q.visible = shown; if (!shown) return;
            // (Its own front is the way the shell's mouth goes, level; its up is up.)
            const f0 = app(R, [0, -0.35, 1]), front = unit([f0[0], 0, f0[2]]), side = cross([0, 1, 0], front), walking = H.at(-1).rel && t > walk[0][0], at = (x, y, z) => add(add(add(home, side, x), [0, 1, 0], y), front, z), step = walking ? (() => { const a = walks(t - 0.1), b = walks(t + 0.1); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2; })() : 0, low = H.at(-1).rel && t > H.at(-1).t + 0.3 ? 0.004 : home[1] - 0.06;
            for (const L of legs) {
                const ph = 14 * t / TAU + 0.33 * L.k + (L.s > 0 ? 0.5 : 0), w = ph - Math.floor(ph), go = step > 0.02 ? 1 : 0, sw = go * 0.02 * (w < 0.6 ? 1 - 2 * w / 0.6 : -1 + 2 * (w - 0.6) / 0.4), up = go * (w > 0.6 ? 0.018 * Math.sin(Math.PI * (w - 0.6) / 0.4) : 0);
                const root = at(0.018 * L.s, -0.005, -0.03 + 0.05 * out), foot = add(at(L.s * (0.03 + 0.075 * out), 0, -0.03 + out * (0.075 - 0.045 * L.k) + 0.02 * out), [0, 0, 0]); foot[1] = mix(root[1], low + up, out); const toe = add(foot, front, sw), knee = add(mixed(root, toe, 0.48), [0, 1, 0], 0.045 * out + 0.4 * up); put(L.a, root, knee); put(L.b, knee, toe);
            }
            for (const C of claws) { const wag = 0.012 * Math.sin(2.6 * t + C.s), root = at(0.022 * C.s, 0.0, -0.02 + 0.04 * out), elbow = at(C.s * (0.03 + 0.03 * out), 0.012 * out + wag, -0.01 + 0.075 * out), end = at(C.s * (0.02 + 0.012 * out), -0.008 + 0.006 * out + wag, 0.0 + 0.13 * out); put(C.a, root, elbow); put(C.b, elbow, end); }
            for (const E of eyes) { const root = at(0.012 * E.s, 0.012, -0.02 + 0.05 * out), tip = at(0.024 * E.s * (0.6 + 0.4 * out) + 0.008 * look, 0.014 + 0.085 * out - 0.05 * Math.max(0, look) * out, -0.015 + 0.1 * out + 0.04 * look * out); put(E.stalk, root, tip); E.ball.setPosition(...tip); }
        },
        destroy() { for (const q of all) q.destroy(); },
    };
}
const mixed = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
