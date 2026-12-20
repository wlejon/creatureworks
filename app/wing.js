// A wing of skin on an arm and three long fingers, opened and folded. Nothing of it is simulated: for a pose of its body and five
// numbers it is always the same, so a motion can be gone over either way.
//   const w = winged(spec, body's bones [{ name, at }]) -> { count, indices, colors, rest, draw(at, side, state, positions, normals, o), joints(at, side, state) }
// state: { fold: 0 spread .. 1 shut, up: how far it is raised (rad), sweep: forward (rad; past 1: wrapped round before its breast, 2 altogether), twist: its leading edge up (rad), load: how full of air (1 gliding), time (s) }
// Each bone keeps its length: what is given is which way each points, spread and shut, in the frame of what carries it, and it goes from one to the other
// round the shorter way, the arm first and the hand after. The skin between two ribs hangs by what it has over the way across, less what it draws in by itself.
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.sqrt(dot(a, a)), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a + (b - a) * t, lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], clamp = (v) => Math.max(0, Math.min(1, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** From one way to another, the short way round. */
function round(a, b, t) { const c = Math.max(-1, Math.min(1, dot(a, b))), w = Math.acos(c), s = Math.sin(w); if (s < 1e-4) return unit(lerp(a, b, t)); const p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s; return [p * a[0] + q * b[0], p * a[1] + q * b[1], p * a[2] + q * b[2]]; }
const turnX = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, c * y - s * z, s * y + c * z]; }, turnY = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [c * x + s * z, y, -s * x + c * z]; }, turnZ = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [c * x - s * y, s * x + c * y, z]; };
/** A smooth line through points, at u (0..1 over them all). */
function through(P, u) {
    const f = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], out = [0, 0, 0];
    for (let e = 0; e < 3; e++) out[e] = b[e] + 0.5 * t * (c[e] - a[e] + t * (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e] + t * (3 * (b[e] - c[e]) + d[e] - a[e])));
    return out;
}

/** Two smooth lines at u, and `v` of the way from the one to the other: put in `out` from `o`. */
function onto(A, B, u, v, out, o) {
    const place = (P, e) => { const f = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i, a = P[Math.max(0, i - 1)][e], b = P[i][e], c = P[i + 1][e], d = P[Math.min(P.length - 1, i + 2)][e]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
    for (let e = 0; e < 3; e++) { const a = place(A, e); out[o + e] = a + (place(B, e) - a) * v; }
}

/** spec: { carries: the bone it hangs from, shoulder, root: (inside the body, where its arm's tube starts), arm: [{ long, open, shut, when: [from, to of its opening] }] (shoulder to wrist, then the first finger's bones), fingers: [{ long, open, shut }] (from its wrist),
 *   flank: [[bone, place as made]...] (where its skin is fast to the body, from its shoulder back), front: [bone, place] (where the skin before its arm is fast), thick: { upper, fore, hand, finger, thumb: [radius along each, evenly] }, draws: how much of what it has over it draws in } */
export function winged(spec, bones) {
    const of = (n) => bones.findIndex((b) => b.name === n), atOf = (n) => bones[of(n)].at, ELBOW = 2;
    const put = (at, b, p, s) => { const r = bones[b].at, x = p[0] * s - r[0], y = p[1] - r[1], z = p[2] - r[2], o = 16 * b; return [at[o] * x + at[o + 4] * y + at[o + 8] * z + at[o + 12], at[o + 1] * x + at[o + 5] * y + at[o + 9] * z + at[o + 13], at[o + 2] * x + at[o + 6] * y + at[o + 10] * z + at[o + 14]]; };
    const turn = (at, b, d) => { const o = 16 * b; return [at[o] * d[0] + at[o + 4] * d[1] + at[o + 8] * d[2], at[o + 1] * d[0] + at[o + 5] * d[1] + at[o + 9] * d[2], at[o + 2] * d[0] + at[o + 6] * d[1] + at[o + 10] * d[2]]; };
    const hung = of(spec.carries), own = spec.flank.map(([b, p]) => [b.map(of), p]), front = [of(spec.front[0]), spec.front[1]], arm = spec.arm.map((b) => ({ when: [0, 1], ...b, open: unit(b.open), shut: unit(b.shut) })), fingers = spec.fingers.map((b) => ({ when: [0, 1], ...b, open: unit(b.open), shut: unit(b.shut) }));

    /** Its joints in the world: { line: shoulder to fingertip, digits: [[wrist .. tip]...], flank, front, up: the way over its back, out }. */
    function joints(at, side, { fold = 1, up = 0, sweep = 0, twist = 0, load = 0, time = 0 }) {
        const open = 1 - fold, way = (b, i) => {
            const t = smooth(b.when[0], b.when[1], open); let d = round(b.shut, b.open, t);
            // (Raised from its shoulder, its hand a little behind: it bends as a thing with weight does. Full of air, its tips are bent up.)
            const k = clamp(t); d = turnX(d, -twist * k * (i < ELBOW ? 0.4 : 1)); d = turnY(d, -Math.min(1, sweep) * k);
            // (Past 1 rad its shoulder goes no further: its forearm does, and its hand, round before its breast, and its fingers hang: a cloak.)
            const wrap = Math.max(0, sweep - 1) * Math.min(1, 3 * k); if (wrap) d = i === 0 ? turnY(d, 0.15 * wrap) : i === 1 ? turnY(d, -0.95 * wrap) : unit(lerp(d, i === 2 ? [0.04, -0.92, 0.05] : i === 3 ? [0.34, -0.1, -0.95] : b === fingers[0] ? [0.3, -0.6, -0.78] : [0.34, -0.3, -0.95], Math.min(0.97, wrap)));
            d = turnZ(d, (up * (i === 0 ? 1 : i === 1 ? 0.94 : 0.86) + load * 0.05 * i) * k);
            return turn(at, hung, [d[0] * side, d[1], d[2]]);
        };
        const line = [put(at, hung, spec.shoulder, side)]; arm.forEach((b, i) => line.push(add(line[i], way(b, i), b.long)));
        const wrist = line[ELBOW], digits = fingers.map((b, i) => { const d = way(b, 2.4), tip = add(wrist, d, b.long), bow = turn(at, hung, [0, load * 0.05 * open - 0.02, 0]); return [wrist, add(add(wrist, d, 0.5 * b.long), bow, -b.long), tip]; });
        return { root: put(at, hung, spec.root, side), line, digits, flank: own.map(([b, p]) => { const q = b.map((i) => put(at, i, p, side)); return q.length > 1 ? lerp(q[0], q[1], 0.5) : q[0]; }), front: put(at, front[0], front[1], side), up: turn(at, hung, [0, 1, 0]), out: turn(at, hung, [side, 0, 0]), back: turn(at, hung, [0, 0, -1]), open, load, time };
    }

    // --- its skin: sheets of rows, each place of them by how far it is from its arm (u) and across (v) ---
    const sheets = [], quads = [], uv = []; let count = 0;
    const sheet = (nu, nv, place) => { const first = count; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) uv.push([sheets.length, i / nu, j / nv]); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = first + i * (nv + 1) + j; quads.push([a, a + 1, a + nv + 1, a + nv + 2]); } count += (nu + 1) * (nv + 1); sheets.push({ first, nu, nv, place }); };
    /** Between two ribs of a hand: their own lines, its edge drawn in between their tips. */
    // (place(J, nu, nv, out, o) lays them all: what is the same along a row or down a column is worked out once.)
    const between = (A, B, scallop) => (J, nu, nv, out, o) => {
        const a = A(J), b = B(J);
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, o += 3) { const v = j / nv, w = i / nu * (1 - scallop * 4 * v * (1 - v)); onto(a, b, w, v, out, o); }
    };
    /** Its arm from wrist to shoulder, at each v. */
    const armed = (J, nv) => Array.from({ length: nv + 1 }, (_, j) => { const v = j / nv; return v < 0.58 ? lerp(J.line[2], J.line[1], v / 0.58) : lerp(J.line[1], J.line[0], (v - 0.58) / 0.42); });
    const first = (J) => J.hand ??= [J.line[2], lerp(J.line[2], J.line[3], 0.5), J.line[3], lerp(J.line[3], J.line[4], 0.5), J.line[4]];
    const LAST = spec.fingers.length - 1, FLANK = LAST + 1;   // (its last finger, and the sheet that runs from that to its flank)
    sheet(22, 12, between(first, (J) => J.digits[0], 0.2)); for (let d = 0; d < LAST; d++) sheet(20, 12, between((J) => J.digits[d], (J) => J.digits[d + 1], 0.22));
    // (From its last finger to its flank, under its arm.)
    sheet(22, 26, (J, nu, nv, out, o) => {
        const tip = J.digits[LAST][2], knee = J.flank[J.flank.length - 1], mid = lerp(J.line[0], J.line[2], 0.35), roots = armed(J, nv), hems = roots.map((_, j) => { const v = j / nv; return lerp(lerp(tip, knee, v), mid, 0.2 * 4 * v * (1 - v)); }), wrist = J.line[2], top = J.line[0];
        for (let i = 0; i <= nu; i++) {
            const u = i / nu, a = through(J.digits[LAST], u), b = through(J.flank, u);
            for (let j = 0; j <= nv; j++, o += 3) { const v = j / nv, root = roots[j], hem = hems[j]; for (let e = 0; e < 3; e++) out[o + e] = mix(a[e], b[e], v) + mix(root[e], hem[e], u) - mix(mix(wrist[e], top[e], v), mix(tip[e], knee[e], v), u); }
        }
    });
    // (Before its arm, from its neck to its wrist.)
    sheet(8, 22, (J, nu, nv, out, o) => {
        const roots = armed(J, nv), edges = roots.map((_, j) => { const v = j / nv; return lerp(lerp(J.line[2], J.front, v), J.line[1], 0.28 * 4 * v * (1 - v) * J.open); });
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, o += 3) for (let e = 0; e < 3; e++) out[o + e] = mix(roots[j][e], edges[j][e], i / nu);
    });
    const skins = count;

    // --- its limbs: tubes along its bones ---
    const tubes = [], tube = (line, radius, n, m, long, rounds = [0, 0], lobes = []) => { const first = count; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) uv.push([sheets.length + tubes.length, i / n, j / m]); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = (j + 1) % m, a = first + i * m; quads.push([a + j, a + k, a + m + j, a + m + k]); } count += (n + 1) * m; tubes.push({ first, n, m, ways: Float64Array.from({ length: 2 * m * (n + 1) }, (_, x) => {
        const i = Math.floor(x / (2 * m)), j = Math.floor(x / 2) % m, v = i / n, u = rounds[0] || rounds[1] ? mix(v, v * v * (3 - 2 * v), 0.8) : v, a = j / m * 2 * Math.PI, bulge = lobes.reduce((s, [u0, du, a0, da, h]) => { const w = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); return s + h * Math.exp(-(((u - u0) / du) ** 2) - (w / da) ** 2); }, 1);
        return bulge * (x % 2 ? 0.9 * Math.sin(a) : 1.12 * Math.cos(a));
    }), line, radius, long, rounds }); };
    const along = (P) => (u) => { const f = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i; return mix(P[i], P[i + 1], t * t * (3 - 2 * t)); };
    // Their muscles: [how far along, how long, which way round (rad, 0 over it), how wide, how high (of how thick it is there)].
    const UPPER = [[0.42, 0.2, 0.5, 0.75, 0.2], [0.5, 0.2, 2.9, 0.8, 0.24], [0.46, 0.22, -1.5, 0.6, 0.1], [0.8, 0.1, 0.4, 2.2, -0.2], [0.96, 0.07, 2.9, 0.7, 0.28]], FORE = [[0.26, 0.16, 0.7, 0.6, 0.28], [0.3, 0.2, -1.3, 0.6, 0.2], [0.22, 0.15, 2.7, 0.7, 0.16], [0.72, 0.16, 1.6, 3, -0.12], [0.72, 0.3, 0.5, 0.22, 0.2], [0.75, 0.3, -1.1, 0.2, 0.16], [0.97, 0.06, 0, 3, 0.16]];
    // (Its upper arm, its forearm and its long finger are each their own, with round ends that meet inside each other at a joint: so it folds right back on
    // itself as an elbow does, with no pinch. The first starts inside the body, where its end is never seen.)
    const { upper, fore, hand } = spec.thick, past = (a, b, r) => add(b, unit(sub(b, a)), r), el = upper.at(-1), wr = fore.at(-1), A = spec.arm;
    tube((J) => [J.root, J.line[0], lerp(J.line[0], J.line[1], 0.35), lerp(J.line[0], J.line[1], 0.7), past(J.line[0], J.line[1], el)], along(upper), 44, 24, A[0].long + 0.3, [0, el], UPPER);
    tube((J) => [past(J.line[2], J.line[1], el), lerp(J.line[1], J.line[2], 0.25), lerp(J.line[1], J.line[2], 0.6), past(J.line[1], J.line[2], wr)], along(fore), 48, 24, A[1].long, [el, wr], FORE);
    tube((J) => { const [, , w, k, e] = J.line; return [past(k, w, wr), lerp(w, k, 0.5), lerp(k, w, 0.1 / A[2].long), lerp(k, e, 0.1 / A[3].long), lerp(k, e, 0.6), e]; }, along(hand), 64, 14, A[2].long + A[3].long, [wr, 0]);
    spec.fingers.forEach((f, i) => tube((J) => J.digits[i], along(spec.thick.finger), 24, 10, f.long));
    // (Its thumb: free of the skin, hooked.)
    const T = spec.thick.thumb[0] / 0.026;
    tube((J) => J.thumb ??= (() => { const w = J.line[2], f = unit(add(add(J.back, J.up, 0.35), J.out, -0.2 - 0.6 * J.open)); return [w, add(w, f, -0.09 * T), add(add(w, f, -0.16 * T), J.up, -0.015 * T), add(add(w, f, -0.215 * T), J.up, -0.07 * T)]; })(), along(spec.thick.thumb), 18, 10, 0.22 * T);

    const indices = new Uint32Array(6 * quads.length); quads.forEach(([a, b, c, d], i) => indices.set([a, c, b, b, c, d], 6 * i));
    const N3 = 3 * count, P0 = new Float32Array(N3), many = sheets.map(({ nu, nv }) => new Float32Array(nu + 1));
    const flat = (J, out, o) => { for (const s of sheets) s.place(J, s.nu, s.nv, out, o + 3 * s.first); };
    const still = (() => { const at = new Float32Array(16 * bones.length); bones.forEach((b, i) => { at[16 * i] = at[16 * i + 5] = at[16 * i + 10] = at[16 * i + 15] = 1; at.set(b.at, 16 * i + 12); }); return at; })();
    flat(joints(still, 1, { fold: 0 }), P0, 0);
    const across = (P, o, s, i) => { let l = 0; for (let j = 0; j < s.nv; j++) { const a = o + 3 * (s.first + i * (s.nv + 1) + j); l += Math.hypot(P[a + 3] - P[a], P[a + 4] - P[a + 1], P[a + 5] - P[a + 2]); } return l; };
    sheets.forEach((s, k) => { for (let i = 0; i <= s.nu; i++) many[k][i] = across(P0, 0, s, i); });

    function hang(J, P, o) {
        for (const [k, s] of sheets.entries()) for (let i = 0; i <= s.nu; i++) {
            // (Fast along its arm, it hangs only from a way below it.)
            if (!i) continue;
            const u = i / s.nu, free = k >= FLANK ? smooth(0, 0.45, u) : 1, rest = many[k][i], c = across(P, o, s, i), l = c + (1 - spec.draws) * Math.max(0, rest - c), deep = free * Math.min(0.5 * Math.sqrt(Math.max(0, l * l - c * c)), k === FLANK + 1 ? 0.05 : spec.deep ?? 0.2), full = 0.085 * J.load * c * J.open * Math.sqrt(u), slack = free * clamp(1 - c / Math.max(rest, 1e-4));
            sag(P, o + 3 * (s.first + i * (s.nv + 1)), s.nv, u, k, slack * (0.35 + 0.65 * u), J.load * J.open * u ** 6 * 0.02, 31 * J.time, deep, deep * (1 - J.load * J.open), deep * 0.16 * (1 - J.open), full, J.up[0], J.up[1], J.up[2], J.out[0], J.out[1], J.out[2]);
        }
    }
    function round_(J, P, o) {
        for (const t of tubes) {
            const L = t.line(J); let e = null, was = null;
            for (let i = 0; i <= t.n; i++) {
                // (Its rings closer toward its ends, which are round where it is said: so far from the end, so thick.)
                const v = i / t.n, u = t.rounds[0] || t.rounds[1] ? mix(v, v * v * (3 - 2 * v), 0.8) : v, p = through(L, u), d = unit(sub(through(L, Math.min(1, u + 0.012)), through(L, Math.max(0, u - 0.012))));
                let r = t.radius(u); t.rounds.forEach((e, k) => { if (!e) return; const far = len(sub(p, k ? L.at(-1) : L[0])); if (far < e) r *= Math.sqrt(Math.max(0, 1 - (1 - far / e) ** 2)); });
                // (Its first way out carried along it, with no twist of its own.)
                e = unit(sub(e ?? J.up, d.map((v) => v * dot(e ?? J.up, d)))); const f = cross(d, e);
                ring(P, o + 3 * (t.first + i * t.m), t.m, t.ways, 2 * t.m * i, r, p[0], p[1], p[2], e[0], e[1], e[2], f[0], f[1], f[2]);
                was = d;
            }
        }
    }
    function faces(P, N, o) {
        for (let i = o; i < o + N3; i++) N[i] = 0;
        for (let t = 0; t < indices.length; t += 3) facet(P, N, o + 3 * indices[t], o + 3 * indices[t + 1], o + 3 * indices[t + 2]);
        for (let i = o; i < o + N3; i += 3) { const l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    }
    return {
        phases: { joints, flat, hang, round_, faces }, count, skins, indices, uv, rest: P0, joints, sheets, tubes,
        /** Its places and the ways it faces, from number `o` on. */
        draw(at, side, state, P, N, o = 0) { const J = joints(at, side, state); flat(J, P, o); hang(J, P, o); round_(J, P, o); faces(P, N, o); return J; },
    };
}
/** A row of skin let hang: down as the world has it, swelled the way its back faces, rippled where it is slack; full of air, its free edge shivers. */
function sag(P, q, nv, u, k, loose, shivers, time, deep, drops, folds, full, ux, uy, uz, ox, oy, oz) {
    for (let j = 0; j <= nv; j++, q += 3) {
        const v = j / nv, bow = 4 * v * (1 - v), ripple = loose * (0.022 * Math.sin(9 * u + 5 * k + 11 * v) + 0.012 * Math.sin(21 * u + 23 * v + k));
        const rise = bow * full + shivers * bow * Math.sin(time + 14 * v + 4 * k) + 0.15 * ripple, out = ripple + bow * folds;
        P[q] += ux * rise + ox * out; P[q + 1] += uy * rise + oy * out - bow * drops; P[q + 2] += uz * rise + oz * out;
    }
}
/** A ring of a limb round p, `e` and `f` the ways across it. */
function ring(P, q, m, ways, from, r, px, py, pz, ex, ey, ez, fx, fy, fz) {
    for (let j = 0; j < m; j++, q += 3) { const c = r * ways[from + 2 * j], s = r * ways[from + 2 * j + 1]; P[q] = px + c * ex + s * fx; P[q + 1] = py + c * ey + s * fy; P[q + 2] = pz + c * ez + s * fz; }
}
function facet(P, N, a, b, c) {
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z;
}

/** The glider's: half its span 3.1 m. Shut, its elbow lies back along its flank, its wrist by its shoulder, its fingers back past its rump. */
export const GLIDER_WING = {
    carries: 'chest', shoulder: [0.2, 1.17, 0.2], root: [0.07, 1.06, 0.36], draws: 0.62, deep: 0.17,
    arm: [
        { long: 0.64, open: [0.58, 0.1, -0.2], shut: [0.24, -0.24, -0.94], when: [0, 0.6] },
        { long: 0.9, open: [0.84, 0.02, 0.32], shut: [0.08, 0.06, 0.99], when: [0.08, 0.75] },
        { long: 0.86, open: [0.83, -0.02, -0.24], shut: [0.01, -0.12, -1], when: [0.25, 0.95] },
        { long: 0.76, open: [0.64, -0.05, -0.42], shut: [-0.08, -0.26, -0.96], when: [0.35, 1] },
    ],
    fingers: [{ long: 1.5, open: [1.0, -0.06, -1.12], shut: [0.0, -0.24, -0.97], when: [0.3, 0.97] }, { long: 1.34, open: [0.1, -0.08, -1.34], shut: [0.04, -0.36, -0.93], when: [0.28, 0.9] }],
    flank: [[['chest'], [0.22, 1.12, 0.14]], [['loin'], [0.25, 0.97, -0.14]], [['pelvis'], [0.22, 0.9, -0.4]], [['pelvis', 'leg0.0'], [0.24, 0.74, -0.5]], [['leg0.0'], [0.27, 0.56, -0.4]]],
    front: ['neck0', [0.17, 1.06, 0.5]],
    // (Dry arms, furred in its body's own blue-black, claw's w; its skin dusky, rosy where the light comes through.)
    look: { dark: [0.013, 0.013, 0.018, 0], pale: [0.045, 0.034, 0.037, 0], vein: [0.02, 0.007, 0.01, 0.6], edge: [0.09, 0.066, 0.058, 0.5], arm: [0.003, 0.0055, 0.0095, 0], limb: [0.0095, 0.016, 0.024, 0], claw: [0.16, 0.14, 0.12, 1], glow: [0.085, 0.045, 0.044, 0.4], see: [1, 1, 0, 0] },
    thick: { upper: [0.085, 0.1, 0.088, 0.06, 0.054], fore: [0.054, 0.062, 0.04, 0.036], hand: [0.036, 0.026, 0.028, 0.022, 0.014, 0.004], finger: [0.02, 0.013, 0.004], thumb: [0.024, 0.021, 0.014, 0.002] },
};
