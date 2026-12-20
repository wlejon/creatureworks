// Carries a body's skin by its bones, so that it bends as a body does:
//  - a chain of bones (pelvis to head, a tail, a trunk) bends as one smooth curve through its joints,
//    its turn shared along it, not a hinge at each joint;
//  - where limbs fold, the skin is evened and its own form laid back over that, so it neither creases nor thins;
//  - its muscles' heights stand on the skin so carried.
// And measures what came of it: volume kept, skin overstretched, skin turned inside out.
//   const s = skinner(body, P); const { p, q } = s.carry(at, heights, faces); s.judge(p)

const quat = (m) => {
    // (Of a 4x4 down its columns.)
    const [a, b, c, , d, e, f, , g, h, i] = m, t = a + e + i;
    if (t > 0) { const s = 2 * Math.sqrt(t + 1); return [(f - h) / s, (g - c) / s, (b - d) / s, s / 4]; }
    if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); return [s / 4, (d + b) / s, (g + c) / s, (f - h) / s]; }
    if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); return [(d + b) / s, s / 4, (h + f) / s, (g - c) / s]; }
    const s = 2 * Math.sqrt(1 + i - a - e); return [(g + c) / s, (h + f) / s, s / 4, (b - d) / s];
};
/** Rows of the turn `q`. */
const rows = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], sub = (a, b) => add(a, b, -1);

export function facing(P, I) {
    const N = new Float32Array(P.length);
    for (let t = 0; t < I.length; t += 3) {
        const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z;
    }
    for (let i = 0; i < N.length; i += 3) { const l = Math.sqrt(N[i] ** 2 + N[i + 1] ** 2 + N[i + 2] ** 2) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    return N;
}

const PER = 24, WIDE = 0.6;   // samples a bone along a chain; how far its turn is shared, in bones
/** `body`: { frame, skin, mesh }. `P`: its skin's places as it stands. */
export function skinner({ frame, skin, mesh, stiff: shell }, P) {
    const I = mesh.indices, n = P.length / 3, W = Float32Array.from(skin.boneWeights), B = Uint32Array.from(skin.boneIndices), names = frame.bones.map(([b]) => b), REST = frame.at;
    // --- who is next to whom; which is its skin (not its ears and eyes) ---
    const root = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
    for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); }
    const size = new Int32Array(n); let main = 0;
    for (let i = 0; i < n; i++) size[find(i)]++;
    for (let i = 0; i < n; i++) if (size[i] > size[main]) main = i;
    const whole = Uint8Array.from({ length: n }, (_, i) => (find(i) === main ? 1 : 0));
    const start = new Int32Array(n + 1), near = new Int32Array(I.length);
    for (const i of I) start[i + 1]++;
    for (let i = 0; i < n; i++) start[i + 1] += start[i];
    { const f = start.slice(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) near[f[I[t + k]]++] = I[t + (k + 1) % 3]; }
    const even1 = (a, times) => { let b = Float32Array.from(a), c = Float32Array.from(a); for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) if (whole[i]) { let s = 0; const u = start[i], v = start[i + 1]; for (let e = u; e < v; e++) s += b[near[e]]; c[i] = s / (v - u); } [b, c] = [c, b]; } return b; };
    const even3 = (a, times) => { let b = Float32Array.from(a), c = Float32Array.from(a); for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) if (whole[i]) { let x = 0, y = 0, z = 0; const u = start[i], v = start[i + 1], g = 1 / (v - u), o = 3 * i; for (let e = u; e < v; e++) { const j = 3 * near[e]; x += b[j]; y += b[j + 1]; z += b[j + 2]; } c[o] = 0.5 * b[o] + 0.5 * g * x; c[o + 1] = 0.5 * b[o + 1] + 0.5 * g * y; c[o + 2] = 0.5 * b[o + 2] + 0.5 * g * z; } [b, c] = [c, b]; } return b; };

    // Its joints' hold on it shared over some 2 cm of skin more than it was built with, so that a joint
    // that opens far stretches a band of skin, not a line of it.
    {
        let edge = 0, count = 0;
        for (let t = 0; t < I.length; t += 300) if (whole[I[t]]) { const a = 3 * I[t], b = 3 * I[t + 1]; edge += Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]); count++; }
        const times = Math.round((0.02 / (edge / count)) ** 2), of = names.map(() => null), top = new Float32Array(4 * n), who = new Uint32Array(4 * n);
        for (let i = 0; i < n; i++) if (whole[i]) for (let k = 0; k < 4; k++) if (W[4 * i + k]) (of[B[4 * i + k]] ??= new Float32Array(n))[i] += W[4 * i + k];
        for (const [b, w] of of.entries()) if (w) {
            const v = even1(w, times);
            for (let i = 0; i < n; i++) { const g = v[i]; if (g < 0.004) continue; let k = 3; if (g <= top[4 * i + k]) continue; while (k > 0 && g > top[4 * i + k - 1]) { top[4 * i + k] = top[4 * i + k - 1]; who[4 * i + k] = who[4 * i + k - 1]; k--; } top[4 * i + k] = g; who[4 * i + k] = b; }
        }
        for (let i = 0; i < n; i++) if (whole[i]) { let sum = 0; for (let k = 0; k < 4; k++) sum += top[4 * i + k]; for (let k = 0; k < 4; k++) { W[4 * i + k] = top[4 * i + k] / sum; B[4 * i + k] = who[4 * i + k]; } }
    }

    // --- its chains ---
    const run = (test) => names.map((b, i) => [b, i]).filter(([b]) => test.test(b)).map(([, i]) => i);
    const chains = [{ bones: run(/^(pelvis|loin|chest|neck\d|head)$/), head: true }, { bones: run(/^tail\d*$/) }, { bones: run(/^trunk\d$/) }].filter((c) => c.bones.length > 1);
    const ofChain = new Int8Array(names.length).fill(-1);
    for (const [c, ch] of chains.entries()) {
        const J = ch.bones.map((b) => REST[b]), m = J.length;
        // (A tail goes on past its last joint; the trunk ends at the head, which keeps its shape.)
        if (!ch.head) J.push(add(J[m - 1], sub(J[m - 1], J[m - 2])));
        ch.rest = J; ch.parts = J.length - 1;
        for (const b of ch.bones) if (!(ch.head && names[b] === 'head')) ofChain[b] = c;
        // Where along it each place of the skin is, 0 at its first joint, evened over the skin.
        const s = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            let best = Infinity;
            for (let k = 0; k < ch.parts; k++) {
                const d = sub(J[k + 1], J[k]), y = P[3 * i + 1] - J[k][1], z = P[3 * i + 2] - J[k][2], t = Math.max(0, Math.min(1, (y * d[1] + z * d[2]) / (d[1] ** 2 + d[2] ** 2))), far = (y - t * d[1]) ** 2 + (z - t * d[2]) ** 2;
                if (far < best) { best = far; s[i] = k + t; }
            }
        }
        ch.s = even1(s, ch.head ? 40 : 4);
        // (What is laid on one of its bones and does not bend, as a shell does not: `stiff`, the bone. Every place of it goes with the same one of its samples. Anything else laid on it follows the skin under it.)
        const stiff = shell ? ch.bones.findIndex((b) => names[b] === shell) : -1; if (stiff >= 0) for (let i = 0; i < n; i++) if (!whole[i] && W[4 * i] > 0.99 && B[4 * i] === ch.bones[stiff]) ch.s[i] = stiff + 0.5;
    }
    /** A chain's turns and shifts at each of its samples, for a pose: x -> R x + T, 12 numbers each. */
    function curve(ch, at) {
        const Q = ch.bones.map((b) => quat(at[b])), J = ch.bones.map((b) => at[b].slice(12, 15)), count = ch.parts * PER + 1, out = new Float64Array(12 * count);
        if (J.length <= ch.parts) { const m = J.length - 1; J.push(add(J[m], app(rows(Q[m]), sub(ch.rest[m + 1], ch.rest[m])))); }
        const R = [], C = [J[0]];
        for (let k = 0; k < count; k++) {
            const s = k / PER, q = [0, 0, 0, 0], near = Math.min(Q.length - 1, Math.floor(s));
            for (const [b, p] of Q.entries()) { const g = Math.exp(-((s - b - 0.5) ** 2) / (2 * WIDE * WIDE)) * Math.sign(p[0] * Q[near][0] + p[1] * Q[near][1] + p[2] * Q[near][2] + p[3] * Q[near][3] || 1); for (let a = 0; a < 4; a++) q[a] += g * p[a]; }
            const l = Math.hypot(...q); R.push(rows(q.map((v) => v / l)));
            if (k) { const b = Math.min(ch.parts - 1, Math.floor((k - 0.5) / PER)), d = sub(ch.rest[b + 1], ch.rest[b]), a = app(R[k - 1], d), c = app(R[k], d); C.push([0, 1, 2].map((v) => C[k - 1][v] + (a[v] + c[v]) / 2 / PER)); }
        }
        // (Through its joints, what sharing its turns has moved it off them given back.)
        const off = J.map((j, b) => sub(j, C[b * PER]));
        for (let k = 0; k < count; k++) {
            const b = Math.min(ch.parts - 1, Math.floor(k / PER)), t = k / PER - b, r = add(ch.rest[b], sub(ch.rest[b + 1], ch.rest[b]), t), c = app(R[k], r);
            out.set(R[k], 12 * k);
            for (let a = 0; a < 3; a++) out[12 * k + 9 + a] = C[k][a] + off[b][a] * (1 - t) + off[b + 1][a] * t - c[a];
        }
        return out;
    }
    function carried(at) {
        const curves = chains.map((ch) => curve(ch, at)), p = new Float32Array(3 * n);
        const M = names.map((_, b) => { const m = at[b], r = REST[b]; return [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10], m[12] - m[0] * r[0] - m[4] * r[1] - m[8] * r[2], m[13] - m[1] * r[0] - m[5] * r[1] - m[9] * r[2], m[14] - m[2] * r[0] - m[6] * r[1] - m[10] * r[2]]; });
        for (let i = 0; i < n; i++) {
            const a = P[3 * i], b = P[3 * i + 1], c = P[3 * i + 2];
            let x = 0, y = 0, z = 0, sum = 0;
            for (let k = 0; k < 4; k++) {
                const g = W[4 * i + k];
                if (!g) continue;
                const bone = B[4 * i + k], h = ofChain[bone];
                sum += g;
                if (h < 0) { const m = M[bone]; x += g * (m[0] * a + m[1] * b + m[2] * c + m[9]); y += g * (m[3] * a + m[4] * b + m[5] * c + m[10]); z += g * (m[6] * a + m[7] * b + m[8] * c + m[11]); continue; }
                const m = curves[h], f = chains[h].s[i] * PER, u = Math.min(m.length / 12 - 2, Math.floor(f)), t = f - u;
                for (let e = 0; e < 2; e++) { const o = 12 * (u + e), v = g * (e ? t : 1 - t); x += v * (m[o] * a + m[o + 1] * b + m[o + 2] * c + m[o + 9]); y += v * (m[o + 3] * a + m[o + 4] * b + m[o + 5] * c + m[o + 10]); z += v * (m[o + 6] * a + m[o + 7] * b + m[o + 8] * c + m[o + 11]); }
            }
            p[3 * i] = x / sum; p[3 * i + 1] = y / sum; p[3 * i + 2] = z / sum;
        }
        return p;
    }

    // --- its form over its evened skin, in each place's own frame ---
    const TIMES = 36;
    const much = (() => {
        // (Where it folds: trunk, and the tops of its legs. Thin shanks, feet, tails and its face are carried as they are.)
        const of = names.map((b) => (/^(pelvis|loin|chest|neck\d)$/.test(b) ? 1 : /^leg\d\.0$/.test(b) ? 1 : /^leg\d\.1$/.test(b) ? 0.7 : /^leg\d\.2$/.test(b) ? 0.25 : 0)), a = new Float32Array(n);
        for (let i = 0; i < n; i++) if (whole[i]) for (let k = 0; k < 4; k++) a[i] += W[4 * i + k] * of[B[4 * i + k]];
        return even1(a, 12);
    })();
    const frames = (S, N, i, to) => {
        // (About its own facing: toward its first neighbour, and across.)
        const o = 3 * i, j = 3 * near[start[i]]; let x = S[j] - S[o], y = S[j + 1] - S[o + 1], z = S[j + 2] - S[o + 2];
        const a = N[o], b = N[o + 1], c = N[o + 2], d = x * a + y * b + z * c; x -= d * a; y -= d * b; z -= d * c;
        const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l;
        to[0] = a; to[1] = b; to[2] = c; to[3] = x; to[4] = y; to[5] = z; to[6] = b * z - c * y; to[7] = c * x - a * z; to[8] = a * y - b * x;
    };
    const N0 = facing(P, I), S0 = even3(P, TIMES), SN0 = facing(S0, I), own = new Float32Array(3 * n), f = new Float64Array(9);
    for (let i = 0; i < n; i++) if (whole[i]) { frames(S0, SN0, i, f); const x = P[3 * i] - S0[3 * i], y = P[3 * i + 1] - S0[3 * i + 1], z = P[3 * i + 2] - S0[3 * i + 2]; for (let a = 0; a < 3; a++) own[3 * i + a] = f[3 * a] * x + f[3 * a + 1] * y + f[3 * a + 2] * z; }

    const volume = (p) => { let v = 0; for (let t = 0; t < I.length; t += 3) { if (!whole[I[t]]) continue; const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2]; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v / 6; };
    const V0 = volume(P);
    /** Its skin in a pose (`at`: each bone's 4x4): standing `heights` (m) off it, and facing as `faces` (as it
     * stands, unit) says over what its own triangles do, `share` of it. */
    function carry(at, heights, faces, share = 0.3) {
        const p = carried(at), S = even3(p, TIMES), SN = facing(S, I);
        for (let i = 0; i < n; i++) if (whole[i] && much[i] > 0.01) {
            frames(S, SN, i, f);
            const o = 3 * i, g = Math.min(1, much[i]), u = own[o], v = own[o + 1], w = own[o + 2];
            for (let a = 0; a < 3; a++) p[o + a] += g * (S[o + a] + f[a] * u + f[3 + a] * v + f[6 + a] * w - p[o + a]);
        }
        // (Flesh is not pressed smaller: what volume it has lost or gained is given back, evenly over its trunk and haunches.)
        let base = facing(p, I);
        for (let round = 0; round < 2; round++) {
            let area = 0; const before = volume(p);
            for (let t = 0; t < I.length; t += 3) if (whole[I[t]]) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; area += Math.min(1, much[I[t]]) * Math.sqrt((uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2) / 2; }
            const out = (V0 - before) / area;
            for (let i = 0; i < n; i++) if (whole[i]) { const g = out * Math.min(1, much[i]); for (let a = 0; a < 3; a++) p[3 * i + a] += g * base[3 * i + a]; }
            base = facing(p, I);
        }
        if (heights) for (let i = 0; i < 3 * n; i++) p[i] += heights[(i / 3) | 0] * base[i];
        const q = facing(p, I), h = new Float64Array(9);
        if (faces) for (let i = 0; i < n; i++) if (whole[i]) {
            const o = 3 * i, x = faces[o] - N0[o], y = faces[o + 1] - N0[o + 1], z = faces[o + 2] - N0[o + 2];
            frames(P, N0, i, f); frames(p, base, i, h);
            let l = 0;
            for (let a = 0; a < 3; a++) { let v = q[o + a]; for (let k = 0; k < 3; k++) v += share * h[3 * k + a] * (f[3 * k] * x + f[3 * k + 1] * y + f[3 * k + 2] * z); q[o + a] = v; l += v * v; }
            l = Math.sqrt(l) || 1; q[o] /= l; q[o + 1] /= l; q[o + 2] /= l;
        }
        return { p, q };
    }

    // --- what came of it ---
        /** { volume: of what it was; torn: the share of its edges over 2.5 times as long; folded: of its triangles that
     * face against the skin about them; where: the bone most of those are on }. */
    function judge(p) {
        const S = facing(even3(p, 8), I); let torn = 0, folded = 0, edges = 0, tris = 0; const on = new Map();
        for (let t = 0; t < I.length; t += 3) {
            if (!whole[I[t]]) continue;
            const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2];
            tris++;
            const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
            const bad = (uy * vz - uz * vy) * S[a] + (uz * vx - ux * vz) * S[a + 1] + (ux * vy - uy * vx) * S[a + 2] < 0;
            const rx = P[b] - P[a], ry = P[b + 1] - P[a + 1], rz = P[b + 2] - P[a + 2], long = ux * ux + uy * uy + uz * uz > 6.25 * (rx * rx + ry * ry + rz * rz) && ux * ux + uy * uy + uz * uz > 2.5e-5;
            edges++; if (long) torn++; if (bad) folded++;
            if (bad || long) { const k = names[B[4 * I[t]]]; on.set(k, (on.get(k) ?? 0) + 1); }
        }
        return { volume: volume(p) / V0, torn: torn / edges, folded: folded / tris, where: [...on].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '' };
    }
    /** What carries it, for doing the same elsewhere (lib/look/carry.bk). `pairs`: round each vertex, its triangles' other two corners. */
    const within = { get pairs() { const p = new Uint32Array(2 * I.length), f = start.slice(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const o = f[I[t + k]]++; p[2 * o] = I[t + (k + 1) % 3]; p[2 * o + 1] = I[t + (k + 2) % 3]; } return p; }, W, B, chains, much, own, start, whole, N: N0, V0 };
    return { carry, judge, curves: (at) => chains.map((ch) => curve(ch, at)), whole, N: N0, start, near, names, within };
}
