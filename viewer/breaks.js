// A standing stone that something goes through:  breaking(scene, read, { at: [x, z], tall, wide, seed, when (s) }, { time, scale (its world's, m to a metre here), hits: [{ r, half, at(t) -> [x, y, z] }...] }, look) -> { draw(t), way: [[x, z]...], destroy() }
// It is whole until `when`; then each piece of it goes where a simulation of it, struck by what `hits`, has put it. All of that is worked out once, so it can be gone through either way and stopped.
import { facing } from "../bodies/skin.js";
const RATE = 60, TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t;
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
/** Dust thrown up: puffs: [{ t, at, go (m/s), size (m, at last), lasts }...], each slowing in the air, spreading, thinning, and let down again. -> { draw(t), destroy() } */
export function dusty(scene, read, puffs, color, thick = 9) {
    const MAX = 192, data = new Float32Array(12 * MAX), node = scene.createVolume({ module: read('viewer/fire.bk'), file: 'fire.bk', name: 'dust', uniforms: { count: 0, bright: 0, time: 0, thick, dust: [...color, 1] } }), buf = bro.kernel.createBuffer(data.byteLength); buf.write(data); node.setShaderBuffer('puffs', buf);
    return {
        draw(t) {
            let n = 0; for (const [k, p] of puffs.entries()) {
                const age = t - p.t, u = age / p.lasts; if (age <= 0 || u >= 1 || n >= MAX) continue; const far = (1 - Math.exp(-2.6 * age)) / 2.6, r = p.size * (0.25 + 0.75 * (1 - Math.exp(-2.2 * age / p.lasts * 3))), y = Math.max(0.35 * r, p.at[1] + p.go[1] * far - (p.falls ?? 0.12) * age * age);
                data.set([p.at[0] + p.go[0] * far, y, p.at[2] + p.go[2] * far, r, 0, 1, 0, 0.37 * k + 0.12 * age, 0.5, Math.min(1, 12 * age) * (1 - u) ** 1.6, 1, k], 12 * n++);
            }
            if (n) buf.write(data.subarray(0, 12 * n)); node.setShaderUniform('count', n); node.setShaderUniform('time', 0.12 * t);
        },
        destroy() { node.destroy(); buf.destroy(); },
    };
}
/** The stone cut into pieces, each nearer its own middle than any other's: -> [{ at, corners (about at), mesh }...], and last all of it in one. */
function cut({ tall, wide, seed = 3, count = 46 }) {
    const random = seeded(seed), hull = [[0, 1, 0, 0.93 * tall], [0, -1, 0, 0]];   // (planes: n, how far out along it)
    for (let i = 0; i < 9; i++) { const a = TAU * (i + 0.5 * random()) / 9, up = 0.1 + 0.2 * random(), l = Math.hypot(1, up); hull.push([Math.cos(a) / l, up / l, Math.sin(a) / l, (wide * mix(0.85, 1.1, random()) + up * 0.12 * tall) / l]); }
    for (let i = 0; i < 4; i++) { const a = TAU * random(), y = 0.75, l = Math.hypot(1, y); hull.push([Math.cos(a) / l, y / l, Math.sin(a) / l, (0.3 * wide + y * mix(0.82, 0.95, random()) * tall) / l]); }
    const inside = (p) => hull.every(([a, b, c, d]) => a * p[0] + b * p[1] + c * p[2] < d - 0.04 * wide), seeds = [];
    // (Small pieces where it is struck, big ones above and below.)
    for (let tries = 0; seeds.length < count && tries < 9000; tries++) { const p = [2.4 * wide * (random() - 0.5), tall * random(), 2.4 * wide * (random() - 0.5)], near = Math.abs(p[1] / tall - 0.48), apart = wide * mix(0.26, 0.62, Math.min(1, 2.4 * near)); if (inside(p) && seeds.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > apart)) seeds.push(p); }
    const whole = [0, 0.4 * tall, 0];
    return [...seeds, whole].map((at) => {
        const all = at === whole, planes = hull.map(([a, b, c, d]) => [a, b, c, d - (a * at[0] + b * at[1] + c * at[2])]); if (!all) for (const q of seeds) if (q !== at) { const d = q.map((v, i) => v - at[i]), l = Math.hypot(...d); planes.push([...d.map((v) => v / l), l / 2]); }
        const n = all ? 90 : 26, m = all ? 120 : 36, P = [], C = [], I = [], corners = []; let size = 0;
        for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const u = Math.PI * j / n, a = TAU * i / m, e = [Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a)]; let r = 9; for (const [x, y, z, d] of planes) { const k = e[0] * x + e[1] * y + e[2] * z; if (k > 1e-4) r = Math.min(r, d / k); } const p = e.map((v) => v * r); size = Math.max(size, r); P.push(...p.map((v) => 1.004 * v)); C.push(...p.map((v, k) => v + at[k]), 1); if (j % 4 === 1 && i % 5 === 0) corners.push(...p.map((v) => 0.97 * v)); }
        for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
        const positions = new Float32Array(P), indices = new Uint32Array(I); return { at, corners, size, mesh: new Mesh({ positions, normals: facing(positions, indices), indices, colors: new Float32Array(C) }) };
    });
}
export function breaking(scene, read, { at: [X, Z], when, ...stone }, { time, scale, hits }, look) {
    const parts = cut(stone), whole = parts.pop(), w = bro.dynamics.createWorld(), steps = Math.ceil((time - when + 0.3) * RATE) + 1, kept = new Float32Array(7 * parts.length * steps), from = when - 0.15;
    w.setGravity([0, -9.81 / scale, 0]); w.addBox({ position: [X, -1, Z], half: [60, 1, 60], mass: 0, friction: 0.9 });
    const bodies = parts.map((p) => w.addHull({ points: p.corners, position: [X + p.at[0], p.at[1], Z + p.at[2]], mass: 900 * p.size ** 3, friction: 0.75, restitution: 0.08, linearDamping: 0.02, angularDamping: 0.25 }));
    const struck = hits.map((h) => ({ ...h, body: h.r ? w.addSphere({ position: h.at(from), radius: h.r, kinematic: true, mass: 0, friction: 0.15 }) : w.addBox({ position: h.at(from), half: h.half, kinematic: true, mass: 0, friction: 0.5 }) }));   // (round ones: what comes down on its back rolls off)
    for (let s = 0; s < steps; s++) { const t = from + s / RATE; bodies.forEach((b, i) => kept.set(w.pose(b), 7 * (s * parts.length + i))); for (const h of struck) { const p = h.at(Math.min(time - 1e-3, t + 1 / RATE)); w.moveTo(h.body, [...p, 0, 0, 0, 1], 1 / RATE); } w.step(1 / RATE, 6); }
    w.destroy();
    // Dust: out of it where it is struck, then from under each piece as it comes down.
    const random = seeded(77), puffs = [], goes = hits[0].at(when + 0.05).map((v, e) => (v - hits[0].at(when - 0.05)[e]) / 0.1);
    for (let i = 0; i < 46; i++) { const y = stone.tall * random() ** 0.8 * 0.85, a = TAU * random(), o = 0.8 * stone.wide, s = 1.2 + 2.4 * random(); puffs.push({ t: when + 0.02 + 0.25 * random() + 0.1 * Math.abs(y - 1.2), at: [X + o * Math.cos(a), y, Z + o * Math.sin(a)], go: [s * Math.cos(a) + 0.35 * goes[0], 0.5 + 0.9 * random(), s * Math.sin(a) + 0.45 * goes[2]], size: 0.45 + 0.65 * random(), lasts: 2.2 + 3.2 * random() }); }
    parts.forEach((p, i) => { for (let s = 12; s + 2 < steps; s++) { const y = (k) => kept[7 * (k * parts.length + i) + 1], v = (y(s) - y(s - 1)) * RATE, next = (y(s + 2) - y(s + 1)) * RATE; if (v < -1.2 && next > 0.4 * v && y(s) < 1.1 * p.size) { const o = 7 * (s * parts.length + i); for (let e = 0; e < 2; e++) { const a = TAU * random(); puffs.push({ t: from + s / RATE, at: [kept[o], 0.08, kept[o + 2]], go: [1.1 * Math.cos(a), 0.45, 1.1 * Math.sin(a)], size: 0.7 * p.size + 0.35 * random(), lasts: 1.4 + 1.8 * random() }); } break; } } });
    const dust = dusty(scene, read, puffs, look.dust ?? [0.34, 0.22, 0.14]), show = (data, name) => { const q = scene.createMesh({ name, data, roughness: 0.85, metallic: 0 }); q.setShader({ module: read('viewer/piece_of.bk'), file: 'piece_of.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { dark: look.dark, light: look.light, top: look.top, wide: stone.wide, tall: stone.tall } }); return q; }, one = show(whole.mesh, 'stone'); one.setPosition(X, whole.at[1], Z);
    const nodes = parts.map((p, i) => show(p.mesh, `piece${i}`));
    return {
        way: [[X, Z]], draw(t) {
            const broken = t >= when; one.visible = !broken; for (const n of nodes) n.visible = broken; dust.draw(t); if (!broken) return;
            const f = Math.max(0, Math.min(steps - 1.001, (t - from) * RATE)), s = Math.floor(f), u = f - s;
            nodes.forEach((n, i) => { const a = 7 * (s * parts.length + i), b = a + 7 * parts.length, k = (e) => kept[a + e] + (kept[b + e] - kept[a + e]) * u; n.setPosition(k(0), k(1), k(2)); const same = [3, 4, 5, 6].reduce((v, e) => v + kept[a + e] * kept[b + e], 0) < 0 ? -1 : 1, q = [3, 4, 5, 6].map((e) => kept[a + e] * (1 - u) + same * kept[b + e] * u), l = Math.hypot(...q) || 1; n.setRotation(...q.map((v) => v / l)); });
        },
        destroy() { dust.destroy(); one.destroy(); for (const n of nodes) n.destroy(); },
    };
}
