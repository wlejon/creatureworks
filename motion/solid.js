// A creature as solid things: the parts its flesh is made of (round-ended, wide or narrow), each carried by its bone. What is in what, how deep, and which way out: quick enough to be asked at every moment as it is made to move.
//   const S = solid(kept)       kept: maps/<creature>_solid.json (bodies/dump.js): { bones: [[name, at]...], parts: [{ bone, a, b, ra, rb, flat, flatb }...] }
//   S.of(test) -> its parts whose bone's name passes
//   S.put(part, M, J) -> that part where its bone has it (M: turns as rows, J: where each bone is)
//   S.balls(part, M, J) -> balls that fill it: [x, y, z, r]...
//   deep(put, p, r) -> null, or [how deep a ball is in it (m), the way out x, y, z]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mix = (a, b, t) => a + (b - a) * t;
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export function solid({ bones, parts }) {
    const own = parts.map((p) => { const at = bones[p.bone][1], a = sub(p.a, at), b = sub(p.b, at), d = sub(b, a); return { bone: p.bone, name: bones[p.bone][0], a, b, d, l2: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9, ra: p.ra, rb: p.rb, fa: p.flat ?? 1, fb: p.flatb ?? p.flat ?? 1 }; });
    for (const p of own) { p.mid = p.a.map((v, e) => (v + p.b[e]) / 2); p.round = Math.sqrt(p.l2) / 2 + Math.max(p.ra * Math.max(1, p.fa), p.rb * Math.max(1, p.fb)); }
    return {
        parts: own, of: (test) => own.filter((p) => test(p.name)),
        put(p, M, J) { const m = M[p.bone], j = J[p.bone], c = app(m, p.mid); return { p, m, j, c: [c[0] + j[0], c[1] + j[1], c[2] + j[2]] }; },
        /** (A part that is thin one way, as a palm is, is filled by three side by side.) */
        balls(p, M, J, steps = 2) {
            const m = M[p.bone], j = J[p.bone], out = [];
            for (let i = 0; i < steps; i++) {
                const t = steps === 1 ? 0.5 : i / (steps - 1), r = mix(p.ra, p.rb, t), f = mix(p.fa, p.fb, t), small = r * Math.min(1, f), q = p.a.map((v, e) => mix(v, p.b[e], t)), wide = r - small;
                // (Its breadth is across its own length, the way that is not x.)
                const l = Math.sqrt(p.l2), u = [p.d[0] / l, p.d[1] / l, p.d[2] / l], w = [0, u[2], -u[1]], k = Math.hypot(w[1], w[2]) || 1;
                for (const s of wide > 0.15 * r ? [-1, 0, 1] : [0]) { const c = app(m, [q[0], q[1] + s * wide * w[1] / k, q[2] + s * wide * w[2] / k]); out.push([c[0] + j[0], c[1] + j[1], c[2] + j[2], small]); }
            }
            return out;
        },
    };
}
export function deep({ p, m, j, c }, x, y, z, r) {
    const cx = x - c[0], cy = y - c[1], cz = z - c[2]; if (cx * cx + cy * cy + cz * cz > (p.round + r) ** 2) return null;
    const ox = x - j[0], oy = y - j[1], oz = z - j[2], qx = m[0] * ox + m[3] * oy + m[6] * oz - p.a[0], qy = m[1] * ox + m[4] * oy + m[7] * oz - p.a[1], qz = m[2] * ox + m[5] * oy + m[8] * oz - p.a[2];
    const t = Math.max(0, Math.min(1, (qx * p.d[0] + qy * p.d[1] + qz * p.d[2]) / p.l2)), R = p.ra + (p.rb - p.ra) * t, f = p.fa + (p.fb - p.fa) * t, ex = (qx - t * p.d[0]) / f, ey = qy - t * p.d[1], ez = qz - t * p.d[2], l = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-6;
    // (Its skin's own way out there, and how far along that way: as of a ball drawn out in x.)
    let nx = ex / l / f, ny = ey / l, nz = ez / l; const g = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= g; ny /= g; nz /= g;
    const d = (R - l) / g + r; if (d <= 0) return null;
    return [d, m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz];
}
