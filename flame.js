// One of fire. It stands on what it burns; it is as tall as it has had to eat; and it has no bones, but a way that it rises, which wind and its own wishes bend.
//   const F = flamed(score) -> { time, rate, steps, N, P (Float32Array, 4 a node a step: place, how wide), H (Float32Array, HELD a step: see SAYS), said }
// Its nodes: BODY from its foot to its tip, ARM for each arm, its left first, and LOOSE that have got away from it.
// score: { time, seed, log: how high what it stands on is, place: [[t, x, z, yaw]...], hops: [[t, high, air]...], wind: [[t, x, z (m/s2), over]...], l, r: [[t, [out, up, ahead] (in its own heights, from its shoulder), over]...], parts: { channel: keys } }
// channels: tall (m), fat, heat (0 an ember .. 1), lean, sway, curl (its tip), out (its arms: 0 none .. 1), lid, wide, ex, ey, mouth, slant (above 0 sorry, below cross), dance (swaying in time), coal (how the ember under it glows), smoke
export const BODY = 14, ARM = 7, LOOSE = 6, N = BODY + 2 * ARM + LOOSE, HELD = 20, SAYS = { face: 0 /* place, then the way it faces (yaw), how far it nods */, size: 5, lid: 6, wide: 7, ex: 8, ey: 9, mouth: 10, slant: 11, heat: 12, coal: 13, smoke: 14, x: 15, z: 16, tall: 17, gust: 18 };
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const keyed = (keys = [], rest = 0) => (t) => { let v = rest; for (const [at, to, over = 0.4] of keys) { if (t <= at) break; v = mix(v, to, soft((t - at) / over)); } return v; };
const REST = { tall: 0.3, fat: 1, heat: 1, lean: 0, sway: 0, curl: 0, out: 0, lid: 0, wide: 0, ex: 0, ey: 0, mouth: 0, slant: 0, dance: 0, coal: 1, smoke: 0 };
const wander = (t, k) => Math.sin(2.3 * t + 1.7 * k) * 0.5 + Math.sin(3.9 * t + 2.9 * k + 1) * 0.32 + Math.sin(6.7 * t + 4.1 * k) * 0.2;
/** How wide it is, so far up it: narrow at its foot, full low down, drawn out to its tip. */
export const shape = (u) => Math.max(0.05, Math.sin(Math.PI * Math.min(1, 0.11 + 0.89 * u) ** 0.62)) ** 0.85 * (1 - 0.25 * u);

export function flamed(score) {
    const rate = 60, sub = 3, dt = 1 / (rate * sub), steps = Math.floor(score.time * rate), P = new Float32Array(4 * N * steps), H = new Float32Array(HELD * steps), C = Object.fromEntries(Object.entries(REST).map(([k, v]) => [k, keyed(score.parts?.[k], v)])), said = { fast: [0, 0] };
    const place = (t) => { const K = score.place; let v = K[0].slice(1); for (let i = 1; i < K.length; i++) { const [a, b] = [K[i - 1], K[i]]; if (t <= a[0]) break; const u = soft((t - a[0]) / (b[0] - a[0])); v = [1, 2, 3].map((e) => mix(a[e], b[e], u)); } return v; };
    const wind = (t) => { let x = 0, z = 0; for (const [at, a, b, over = 0.5] of score.wind ?? []) { if (t <= at) break; const u = soft((t - at) / over); x = mix(x, a, u); z = mix(z, b, u); } return [x, z]; };
    const hand = { l: score.l ?? [], r: score.r ?? [] }, held = (keys, t) => { let v = [0.5, 0.15, 0.1]; for (const [at, to, over = 0.5] of keys) { if (t <= at) break; const u = soft((t - at) / over); v = v.map((q, i) => mix(q, to[i], u)); } return v; };
    const nodes = Array.from({ length: BODY + 2 * ARM }, () => ({ p: [score.place[0][1], score.log, score.place[0][2]], v: [0, 0, 0] })), loose = Array.from({ length: LOOSE }, (_, i) => ({ p: [0, -9, 0], v: [0, 0, 0], r: 0, r0: 0, age: 9, lasts: 0.5, i })); let due = 0.3, next = 0;
    const tick = (k) => {
        const t = k * dt, [x, z, yaw] = place(t), g = wind(t), gust = Math.hypot(g[0], g[1]), c = {}; for (const q in REST) c[q] = C[q](t);
        let up = 0; for (const [at, high, air] of score.hops ?? []) { const u = (t - at) / air; if (u > 0 && u < 1) up = 4 * high * u * (1 - u); if (u > -0.25 && u <= 0) c.tall *= 1 - 0.25 * Math.sin(Math.PI * (1 + 4 * u) * 0.5 + 0); if (u >= 1 && u < 1.4) c.tall *= 1 - 0.2 * (1.4 - u) / 0.4; }
        const tall = c.tall, s = Math.sin(yaw), o = Math.cos(yaw), beat = TAU * 1.15 * t, side = c.sway + c.dance * 0.34 * Math.sin(beat), bob = 1 + 0.07 * c.dance * Math.cos(2 * beat), foot = [x, score.log + up, z], left = [o, 0, -s], ahead = [s, 0, o], seg = tall * bob / (BODY - 1);
        // Its way up: bent evenly by how it leans, more toward its tip by how it curls.
        let a = 0, b = 0, p = [...foot]; const want = []; for (let i = 0; i < BODY; i++) { const u = i / (BODY - 1); want.push([...p]); a = side * (0.25 + 1.1 * u) - c.dance * 0.5 * Math.sin(beat - 2.2 * u) * u; b = c.lean * (0.25 + 1.1 * u) + c.curl * u * u * 1.6; const w = [left[0] * Math.sin(a) + ahead[0] * Math.sin(b), Math.cos(a) * Math.cos(b), left[2] * Math.sin(a) + ahead[2] * Math.sin(b)], l = Math.hypot(...w); p = p.map((v, e) => v + w[e] / l * seg); }
        const body = (i) => nodes[i].p, at = (u) => { const f = u * (BODY - 1), i = Math.min(BODY - 2, Math.floor(f)), e = f - i; return [0, 1, 2].map((q) => mix(body(i)[q], body(i + 1)[q], e)); }, wide = (u) => 0.23 * tall * c.fat * shape(u);
        // Its arms: out of its sides, and up as everything of it goes, unless it means something by them.
        for (const [j, key] of ['l', 'r'].entries()) { const sgn = j ? -1 : 1, root = at(0.42), h = held(hand[key], t), q = (v) => [0, 1, 2].map((e) => tall * (sgn * v[0] * left[e] + v[2] * ahead[e] + (e === 1 ? v[1] : 0))), end = q(h), mid = q([h[0] * 0.75 + 0.1, h[1] * 0.35 - 0.06, h[2] * 0.5]); for (let i = 0; i < ARM; i++) { const u = i / (ARM - 1) * c.out, w = 2 * u * (1 - u), v = u * u; want.push(root.map((r, e) => r + left[e] * sgn * 0.5 * wide(0.42) * Math.min(1, 3 * u) + w * mid[e] + v * end[e])); } }
        nodes.forEach((n, i) => {
            const arm = i >= BODY, u = arm ? (i - BODY) % ARM / (ARM - 1) : i / (BODY - 1), free = arm ? 0.25 + 0.75 * u : u ** 1.2, f = arm ? mix(14, 9, u) : mix(40, 8.5, u ** 0.7), goal = want[i], flick = free * tall;
            const pull = [g[0] * free * (0.6 + 0.4 * u), -0.35 * gust * free * u, g[1] * free * (0.6 + 0.4 * u)], shaken = [wander(t * 1.5, i * 0.35 + (arm ? i : 0)), 0.5 * wander(t * 1.9 + 4, i * 0.4), wander(t * 1.4 + 9, i * 0.35)].map((v) => v * flick * (9 + (arm ? 0.6 : 1.6) * gust));
            for (let e = 0; e < 3; e++) { n.v[e] += (f * f * (goal[e] - n.p[e]) - 1.15 * f * n.v[e] + pull[e] * 1.0 + shaken[e]) * dt; n.p[e] += n.v[e] * dt; } if (arm && u > 0) { const o = nodes[i - 1].p, far = Math.hypot(n.p[0] - o[0], n.p[1] - o[1], n.p[2] - o[2]), most = 0.115 * tall + 0.01; if (far > most) for (let e = 0; e < 3; e++) { const to = o[e] + (n.p[e] - o[e]) * most / far; n.v[e] += 0.5 * (to - n.p[e]) / dt * 0.05; n.p[e] = to; } } if (n.p[1] < score.log + 0.01) n.p[1] = score.log + 0.01; const q = Math.hypot(...n.v); if (q > said.fast[0]) said.fast = [q, t];
        });
        // Licks of it get away, off its tip, and go out.
        if (t > due && tall > 0.09 && c.heat > 0.4) { const q = loose[next++ % LOOSE], tip = body(BODY - 2); q.p = [...tip]; q.v = [0.3 * wander(t, 3) + 0.5 * g[0] * 0.2, 0.5 + 0.9 * tall, 0.3 * wander(t, 8) + 0.5 * g[1] * 0.2]; q.r0 = wide(0.72) * (0.5 + 0.4 * Math.abs(wander(t, 5))); q.age = 0; q.lasts = 0.28 + 0.25 * Math.abs(wander(t, 1)); due = t + 0.14 + 0.35 * Math.abs(wander(1.7 * t, 2)); }
        for (const q of loose) { q.age += dt; const u = q.age / q.lasts; q.r = u < 1 ? q.r0 * (1 - u) ** 0.7 : 0; for (let e = 0; e < 3; e++) { q.v[e] += (e === 1 ? 1.5 : (e ? g[1] : g[0]) * 0.8) * dt; q.p[e] += q.v[e] * dt; } }
        if (k % sub === 0) {
            const m = k / sub; nodes.forEach((n, i) => { const arm = i >= BODY, u = arm ? (i - BODY) % ARM / (ARM - 1) : i / (BODY - 1); let r = arm ? 0.092 * tall * c.fat * (1.15 - 0.62 * u) * Math.min(1, c.out * 2.5) * (c.out > 0.02 ? 1 : 0) : wide(u); const far = arm && u > 0 ? Math.hypot(...n.p.map((v, e) => v - nodes[i - 1].p[e])) : 0; if (r > 0) r = Math.max(r, Math.min(0.75 * far, 0.12 * tall) /* (drawn out, it is still one arm) */); P.set([...n.p, r * (0.25 + 0.75 * Math.min(1, c.heat * 1.4))], 4 * (m * N + i)); }); loose.forEach((q, i) => P.set([...q.p, q.r], 4 * (m * N + BODY + 2 * ARM + i)));
            const f = at(0.36), v = at(0.5), w = at(0.24), d = v.map((e, i) => e - w[i]), nod = Math.atan2(d[0] * ahead[0] + d[2] * ahead[2], Math.max(0.01, d[1])); H.set([...f, yaw, nod, wide(0.36), c.lid, c.wide, c.ex, c.ey, c.mouth, c.slant, c.heat, c.coal, c.smoke, x, z, tall, gust, up], HELD * m);
        }
    };
    for (let k = 0; k < steps * sub; k++) tick(k);
    return { time: score.time, rate, steps, N, P, H, said };
}
