// A light that goes about by itself over wet ground at night (marks.wisp of an act); it may be swallowed, and shine through whoever has it, and come out again, and sit down on them.
//   wisp(scene, read, g (gone.js), plan, bright) -> { at(t), draw(t), destroy() }
// plan: { way: [[t, x, y, z]...], within: [{ from, to, bone, at: [x, y, z] (as it was made) }], sits: [{ from, to, bone, at, over }], lit: [[t, how bright it shines through]...], size (m) }
// What has it inside is told so by its skin's `own.x` (lib/look/skins/croon.bk: its bag shines), and what is about it is lit by it. How it looks itself: wisp.bk.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
/** Through all of `way` smoothly. */
export const along = (way, t) => { const n = way.length; if (t <= way[0][0]) return way[0].slice(1); if (t >= way[n - 1][0]) return way[n - 1].slice(1); let i = 0; while (t > way[i + 1][0]) i++; const a = way[Math.max(0, i - 1)], b = way[i], c = way[i + 1], d = way[Math.min(n - 1, i + 2)], h = c[0] - b[0], u = (t - b[0]) / h, u2 = u * u, u3 = u2 * u; return [1, 2, 3].map((k) => { const m0 = (c[k] - a[k]) / Math.max(1e-3, c[0] - a[0]) * h, m1 = (d[k] - b[k]) / Math.max(1e-3, d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[k] + (u3 - u2) * m1; }); };
const keyed = (K, t) => { if (!K || t <= K[0][0]) return K?.[0][1] ?? 0; let i = 0; while (i + 1 < K.length && t > K[i + 1][0]) i++; if (i + 1 >= K.length) return K[i][1]; return mix(K[i][1], K[i + 1][1], ease((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); };
export function wisp(scene, read, g, { way, within = [], sits = [], lit, size = 0.045 }, bright) {
    const COLD = [0.3, 1, 0.66], WARM = [1, 0.46, 0.1], N = 10, bones = {}, of = (s, t) => (bones[s.bone] ??= g.carried(s.bone))(t, s.at).at;
    // (Its heart, and sparks that go round it and are left behind a little.)
    const sparks = Array.from({ length: N - 1 }, (_, i) => ({ r: size * (0.16 + 0.16 * ((0.3 + 0.618 * i) % 1)), late: 0.05 + 0.5 * ((0.7 + 0.414 * i) % 1), far: size * (1.6 + 2.8 * ((0.1 + 0.732 * i) % 1)), w: 1.6 + 2.2 * ((0.5 + 0.523 * i) % 1), p: 2.4 * i }));
    const rows = new Float32Array(8 * N), buf = bro.kernel.createBuffer(rows.byteLength), body = scene.createVolume({ name: 'wisp', module: read('viewer/wisp.bk'), file: 'wisp.bk', uniforms: { count: N, time: 0 } }); body.setShaderBuffer('lights', buf);
    const lamp = scene.createLight({ type: 'point', position: [0, 1, 0], color: COLD, intensity: 0, range: 11, castsShadow: false });
    const inside = (t) => within.find((s) => t >= s.from && t < s.to), breathes = (t) => 0.82 + 0.12 * Math.sin(2.3 * t) + 0.06 * Math.sin(5.9 * t + 1);
    const at = (t) => {
        const w = inside(t); if (w) return of(w, t);
        let p = along(way, t).map((v, k) => v + [0.05 * Math.sin(1.7 * t) + 0.02 * Math.sin(4.3 * t + 1), 0.06 * Math.sin(2.1 * t + 2) + 0.02 * Math.sin(5.1 * t), 0.05 * Math.sin(1.9 * t + 4)][k]);
        for (const s of sits) { const u = ease((t - s.from + (s.over ?? 0.8)) / (s.over ?? 0.8)) * (1 - ease((t - s.to) / 0.4)); if (u > 0) { const to = of(s, t); p = p.map((v, k) => mix(v, to[k], u)); } } return p;
    };
    const put = (i, p, r, c, much) => { rows.set([...p, r, ...c, much], 8 * i); };
    return {
        at, draw(t) {
            const w = inside(t), p = at(t), k = breathes(t), through = w ? keyed(lit, t) : 0; put(0, p, size * (0.85 + 0.2 * k), COLD, w ? 0 : 9 * bright * k);
            for (const [i, s] of sparks.entries()) { const q = at(t - s.late), a = s.w * t + s.p; put(i + 1, [q[0] + s.far * Math.cos(a), q[1] + s.far * 0.8 * Math.sin(1.3 * a + s.p), q[2] + s.far * Math.sin(a)], s.r, COLD, w || inside(t - s.late) ? 0 : 4 * bright * (0.6 + 0.4 * Math.sin(3 * a))); }
            buf.write(rows); body.setShaderUniform('time', t); g.own([through * bright, 0, t, 0]);
            // (Out of it, it lights things from where it is; inside, from before the bag it shines through.)
            lamp.position = w ? [p[0], p[1], p[2] + 0.42] : p; lamp.color = w ? WARM : COLD; lamp.intensity = bright * (w ? 3.2 * through : 3.4 * k);
        },
        destroy() { body.destroy(); buf.destroy?.(); lamp.destroy(); },
    };
}
