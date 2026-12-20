// A moth that goes about somebody, and sits down on them (marks.moth of an act).
//   moth(scene, read, g (gone.js), plan) -> { draw(t), destroy() }
// plan: { way: [[t, x, y, z]...] (its flight, through these, with a flutter of its own), sits: [{ from, to, bone?, at: [x, y, z] (of the bone's creature, standing; or of the world), over }], size (m, a wing) }
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const quat = (x, y, z) => { const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], t = m[0] + m[4] + m[8], q = t > 0 ? [m[7] - m[5], m[2] - m[6], m[3] - m[1], 1 + t] : m[0] > m[4] && m[0] > m[8] ? [1 + m[0] - m[4] - m[8], m[1] + m[3], m[2] + m[6], m[7] - m[5]] : m[4] > m[8] ? [m[1] + m[3], 1 + m[4] - m[0] - m[8], m[5] + m[7], m[2] - m[6]] : [m[2] + m[6], m[5] + m[7], 1 + m[8] - m[0] - m[4], m[3] - m[1]], l = Math.hypot(...q); return q.map((v) => v / l); };
/** One side's two wings, out along +x, its front +z, 1 long: pale, with a dark edge, bars and an eye on each. */
function wing() {
    const P = [], N = [], C = [], I = [], n = 18, m = 14, sheet = (front, back, long, eye) => {
        const o = P.length / 3;
        for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
            const u = i / n, v = j / m, a = mix(back, front, v), r = long * (0.86 + 0.14 * Math.cos(3 * (a - 0.5 * (front + back)))) * (1 - 0.05 * Math.abs(Math.sin(v * 5 * Math.PI))) * u, x = r * Math.cos(a), z = r * Math.sin(a); P.push(x, 0.05 * Math.sin(Math.PI * u), z); N.push(0, 1, 0);
            const d = Math.hypot(u - 0.62, (v - 0.55) * 0.9), bar = Math.exp(-(((u - 0.82) / 0.03) ** 2)) * 0.7 + 0.5 * Math.exp(-(((u - 0.36) / 0.025) ** 2)), edge = ease((u - 0.9) / 0.1), k = Math.max(bar, edge, eye * (d < 0.11 ? 1 : 0)), warm = eye * Math.exp(-(((d - 0.14) / 0.035) ** 2)), c = [0.86, 0.8, 0.62].map((w, e) => mix(w * (0.82 + 0.18 * Math.sin(v * 40)), [0.16, 0.08, 0.04][e], k)); C.push(...c.map((w, e) => mix(w, [0.9, 0.36, 0.08][e], warm)), 1);
        }
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    };
    sheet(1.05, -0.05, 1, 1); sheet(0.1, -1.15, 0.78, 0.8); return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), colors: new Float32Array(C) };
}
export function moth(scene, read, g, { way, sits = [], size = 0.05 }) {
    const own = wing(), other = { ...own, positions: own.positions.map((v, i) => (i % 3 ? v : -v)), indices: own.indices.map((_, i, a) => a[i % 3 === 0 ? i : i % 3 === 1 ? i + 1 : i - 1]) }, feelers = [1, -1].map(() => scene.createMesh({ mesh: 'sphere', radius: 1, roughness: 0.9, metallic: 0, color: [0.3, 0.2, 0.11, 1] }));
    const wings = [own, other].map((data) => scene.createMesh({ data: new Mesh(data),roughness: 0.8, metallic: 0, twoSided: true, emissive: 0.3, emissiveColor: [1, 0.87, 0.57]})), body = scene.createMesh({ mesh: 'sphere', radius: 1, roughness: 0.95, metallic: 0, color: [0.62, 0.5, 0.34, 1] }), bones = {}, all = [...wings, body, ...feelers];
    const along = (t) => { const n = way.length; if (t <= way[0][0]) return way[0].slice(1); if (t >= way[n - 1][0]) return way[n - 1].slice(1); let i = 0; while (t > way[i + 1][0]) i++; const a = way[Math.max(0, i - 1)], b = way[i], c = way[i + 1], d = way[Math.min(n - 1, i + 2)], h = c[0] - b[0], u = (t - b[0]) / h, u2 = u * u, u3 = u2 * u; return [1, 2, 3].map((k) => { const m0 = (c[k] - a[k]) / Math.max(1e-3, c[0] - a[0]) * h, m1 = (d[k] - b[k]) / Math.max(1e-3, d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[k] + (u3 - u2) * m1; }); };
    /** Where it is, how much it sits (0..1), and what way is up and ahead there. */
    const state = (t) => {
        const p = along(t), f = [0.035 * Math.sin(5.1 * t) + 0.025 * Math.sin(8.3 * t + 1), 0.045 * Math.sin(7.3 * t + 2) + 0.02 * Math.sin(13 * t), 0.035 * Math.sin(6.1 * t + 4)]; let at = p.map((v, k) => v + f[k]), sat = 0, up = [0, 1, 0], ahead = null;
        for (const s of sits) { const u = ease((t - s.from + (s.over ?? 0.5)) / (s.over ?? 0.5)) * (1 - ease((t - s.to) / 0.35)); if (u <= 0) continue; let to = s.at; if (s.bone) { const b = bones[s.bone] ??= g.carried(s.bone); const c = b(t, s.at, [0, 1, 0]); to = c.at; up = unit(c.way); ahead = b(t, s.at, [0, 0, -1]).way; } at = at.map((v, k) => mix(v, to[k], u)); sat = Math.max(sat, u); }
        return { at, sat, up, ahead };
    };
    return {
        at: (t) => state(t).at,
        draw(t) {
            const s = state(t), a = along(t - 0.15), b = along(t + 0.15), go = [b[0] - a[0], 0, b[2] - a[2]]; let z = s.sat > 0.5 && s.ahead ? s.ahead : Math.hypot(...go) > 0.01 ? go : [0.3, 0, 1]; const up = s.sat > 0.5 ? s.up : unit([0, 1, 0]), x = unit(cross(up, unit(z))); z = cross(x, up);
            // (In the air they beat, eight a second; sat down they are laid out flat and breathed up and down, slowly.)
            const beat = mix(0.25 + 1.0 * Math.sin(TAU * 8 * t), 0.35 + 0.35 * Math.sin(TAU * 0.4 * t) + 0.3 * Math.max(0, Math.sin(TAU * 0.13 * t)) ** 8, s.sat), lift = s.at.map((v, k) => v + up[k] * size * 0.16);
            for (const [i, w] of wings.entries()) { const q = i ? -1 : 1, c = Math.cos(beat), n = q * Math.sin(beat), X = x.map((v, k) => c * v + n * up[k]), Y = x.map((v, k) => -n * v + c * up[k]); w.setPosition(...lift); w.setRotation(...quat(X, Y, z)); w.setScale(size, size, size); }
            for (const [i, f] of feelers.entries()) { const q = i ? -1 : 1, d = unit(z.map((v, k) => v + 0.55 * q * x[k] + 0.35 * up[k])), e = unit(cross(up, d)); f.setPosition(...lift.map((v, k) => v + size * (0.36 * z[k] + 0.2 * d[k]))); f.setRotation(...quat(e, cross(d, e), d)); f.setScale(size * 0.018, size * 0.018, size * 0.22); }
            body.setPosition(...lift); body.setRotation(...quat(x, up, z)); body.setScale(size * 0.11, size * 0.11, size * 0.4);
        },
        destroy() { for (const q of all) q.destroy(); },
    };
}
