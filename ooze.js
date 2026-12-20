// One with no bones: a drop of thick goo that holds together, has weight, splashes, and goes toward whatever shape it wishes itself.
//   const O = oozed(score, forms) -> { time, rate, N, steps, P (Float32Array, 3 a grain a step), E (14 a step: two eyes: place, way, lid, size), said }
// Its body is grains that press one another apart and cling (Clavet et al. 2005), each pulled to its own place in the wished shape as hard as it wills just then: not at all, and it is a puddle.
// A form: { parts: [{ a, b, ra, rb, flat, bone }], moves?: (bone, p, t) -> p, eyes: [[x, y, z], [x, y, z]] }: see formed(). What is played over any form: channels of score.parts:
//   will (how hard it holds its shape), tall (1: as it is; its breadth goes the other way), lean, sway (to its left), twist, breath, shake, out (how far its eyes stand out; below 0 they sink in), lid, wide (its pupils)
export const SPACE = 0.062, REACH = 0.135;   // how far its grains lie apart, how far they feel one another (m)
const mix = (a, b, t) => a + (b - a) * t, ease = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const dice = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** [time, value, over]s: from each time on, to its value, over so long. */
export const keyed = (keys = [], rest = 0) => (t) => { let v = rest; for (const [at, to, over = 0.5] of keys) { if (t <= at) break; v = mix(v, to, ease((t - at) / over)); } return v; };
/** Places to go by, [t, x, z, yaw, y]: smoothly, stopping at each. */
const going = (keys) => (t) => { let v = keys[0].slice(1); while (v.length < 4) v.push(0); for (let i = 1; i < keys.length; i++) { const [a, b] = [keys[i - 1], keys[i]]; if (t <= a[0]) break; const k = ease((t - a[0]) / Math.max(1e-6, b[0] - a[0])); v = [0, 1, 2, 3].map((e) => mix(a[e + 1] ?? 0, b[e + 1] ?? 0, k)); } return v; };

/** Where N grains lie to fill a form evenly, as large as makes them lie as far apart as they like to. -> { at: [[x, y, z]...], bone: [...], size } */
export function formed({ parts, size: given }, N, seed = 1) {
    const r = dice(seed), vol = parts.map((p) => { const l = len(sub(p.b, p.a)), f = 0.5 * ((p.flat ?? 1) + (p.flatb ?? p.flat ?? 1)); return Math.PI * f * (l * (p.ra ** 2 + p.ra * p.rb + p.rb ** 2) / 3 + 2 / 3 * (p.ra ** 3 + p.rb ** 3)); }), all = vol.reduce((a, b) => a + b, 0), sums = []; let s = 0; for (const v of vol) sums.push(s += v);
    /** How deep in a part a place is (above 0: in it), as a share of its thickness there. */
    const within = (p, q) => { const d = sub(p.b, p.a), l2 = Math.max(1e-12, d[0] ** 2 + d[1] ** 2 + d[2] ** 2), e = sub(q, p.a), u = Math.max(0, Math.min(1, (e[0] * d[0] + e[1] * d[1] + e[2] * d[2]) / l2)), f = mix(p.flat ?? 1, p.flatb ?? p.flat ?? 1, u); return 1 - Math.hypot((e[0] - d[0] * u) / f, e[1] - d[1] * u, e[2] - d[2] * u) / mix(p.ra, p.rb, u); };
    const M = 9000, dots = [], own = []; let tried = 0;
    while (dots.length < M) {
        const w = r() * all; let i = sums.findIndex((v) => v >= w); if (i < 0) i = parts.length - 1; const p = parts[i], d = sub(p.b, p.a), l = len(d), w3 = l > 1e-9 ? d.map((v) => v / l) : [0, 1, 0];
        // (Anywhere in the box about it; kept if it is in it.)
        const R = Math.max(p.ra, p.rb), f = Math.max(p.flat ?? 1, p.flatb ?? 1), u = mix(-R, l + R, r()), n = unit(Math.abs(w3[0]) < 0.8 ? [0, -w3[2], w3[1]] : [w3[2], 0, -w3[0]]), m = [w3[1] * n[2] - w3[2] * n[1], w3[2] * n[0] - w3[0] * n[2], w3[0] * n[1] - w3[1] * n[0]], x = (2 * r() - 1) * R * Math.max(1, f), y = (2 * r() - 1) * R * Math.max(1, f), q = p.a.map((v, e) => v + w3[e] * u + n[e] * x + m[e] * y);
        if (within(p, q) < 0) continue; tried++; if (q[1] < 0) continue; /* (what would be in the ground is not there: it sits on a foot as broad as it is cut) */ let many = 0, best = i, deep = -1; for (const [k, o] of parts.entries()) { const h = within(o, q); if (h > 0) { many++; if (h > deep) { deep = h; best = k; } } }
        if (r() * many > 1) continue; dots.push(q); own.push(parts[best].bone ?? 0);
    }
    const volume = all * M / tried, size = given ?? Math.cbrt(N * SPACE ** 3 * 0.74 / volume);
    // Evenly: each grain to the middle of the dots nearest it, again and again.
    const X = new Float64Array(3 * N), D = Float64Array.from(dots.flat()); for (let i = 0; i < N; i++) { const k = Math.floor((i + r()) / N * M); for (let e = 0; e < 3; e++) X[3 * i + e] = D[3 * k + e]; }
    const near = new Int32Array(M); for (let k = 0; k < 9; k++) settle(X, D, near, N, M);
    nearest(X, D, near, N, M); const to = Array.from({ length: N }, () => [1e9, 0]); for (let j = 0; j < M; j++) { const i = near[j], d = (X[3 * i] - D[3 * j]) ** 2 + (X[3 * i + 1] - D[3 * j + 1]) ** 2 + (X[3 * i + 2] - D[3 * j + 2]) ** 2; if (d < to[i][0]) to[i] = [d, own[j]]; }
    return { at: Array.from({ length: N }, (_, i) => [X[3 * i], X[3 * i + 1], X[3 * i + 2]]), bone: to.map((v) => v[1]), size };
}
function nearest(X, D, near, N, M) { for (let j = 0; j < M; j++) { const x = D[3 * j], y = D[3 * j + 1], z = D[3 * j + 2]; let b = 0, l = 1e18; for (let i = 0; i < N; i++) { const p = X[3 * i] - x, q = X[3 * i + 1] - y, r = X[3 * i + 2] - z, d = p * p + q * q + r * r; if (d < l) { l = d; b = i; } } near[j] = b; } }
function settle(X, D, near, N, M) { nearest(X, D, near, N, M); const S = new Float64Array(4 * N); for (let j = 0; j < M; j++) { const i = 4 * near[j]; S[i] += D[3 * j]; S[i + 1] += D[3 * j + 1]; S[i + 2] += D[3 * j + 2]; S[i + 3]++; } for (let i = 0; i < N; i++) if (S[4 * i + 3]) for (let e = 0; e < 3; e++) X[3 * i + e] = S[4 * i + e] / S[4 * i + 3]; }
/** Which grain goes to which place, so that none goes far round: swapped two at a time while it helps. */
function matched(X, G, N, r) {
    const to = new Int32Array(N), d = (i, g) => (X[3 * i] - G[3 * g]) ** 2 + (X[3 * i + 1] - G[3 * g + 1]) ** 2 + (X[3 * i + 2] - G[3 * g + 2]) ** 2, up = (A) => Array.from({ length: N }, (_, i) => i).sort((a, b) => A[3 * a + 1] - A[3 * b + 1]), a = up(X), b = up(G); for (let i = 0; i < N; i++) to[a[i]] = b[i];
    for (let k = 0; k < 900 * N; k++) { const i = Math.floor(r() * N), j = Math.floor(r() * N); if (d(i, to[j]) + d(j, to[i]) < d(i, to[i]) + d(j, to[j])) { const t = to[i]; to[i] = to[j]; to[j] = t; } }
    return to;
}

// How its grains push one another: by how crowded each is, over what it likes.
const SUB = 2, STIFF = 70, NEAR = 420, THICK = 5, THICK2 = 2.2;
const crowd = (() => { let s = 0; const a = SPACE * Math.SQRT2; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (let k = -6; k <= 6; k++) if ((i + j + k) % 2 === 0 && (i || j || k)) { const q = Math.hypot(i, j, k) * a / 2 / REACH; if (q < 1) s += (1 - q) ** 2; } return s; })();
function pairs(X, N, I, J) { let n = 0; const far = (1.25 * REACH) ** 2; for (let i = 0; i < N; i++) { const x = X[3 * i], y = X[3 * i + 1], z = X[3 * i + 2]; for (let j = i + 1; j < N; j++) { const a = X[3 * j] - x, b = X[3 * j + 1] - y, c = X[3 * j + 2] - z; if (a * a + b * b + c * c < far && n < I.length) { I[n] = i; J[n++] = j; } } } return n; }
function thicken(X, V, I, J, n, dt) { for (let k = 0; k < n; k++) { const i = 3 * I[k], j = 3 * J[k], a = X[j] - X[i], b = X[j + 1] - X[i + 1], c = X[j + 2] - X[i + 2], l = Math.sqrt(a * a + b * b + c * c) + 1e-9, q = l / REACH; if (q >= 1) continue; const u = ((V[i] - V[j]) * a + (V[i + 1] - V[j + 1]) * b + (V[i + 2] - V[j + 2]) * c) / l, w = dt * (1 - q);
    // (Along them it stops their coming together; across, they drag on one another.)
    const s = u > 0 ? 0.5 * Math.min(u, w * (THICK * u + THICK2 * u * u)) / l : 0, m = 0.5 * Math.min(1, w * 3.2); for (let e = 0; e < 3; e++) { const d = e === 0 ? a : e === 1 ? b : c, g = s * d + m * (V[i + e] - V[j + e]); V[i + e] -= g; V[j + e] += g; } } }
function relax(X, I, J, n, N, R, dt) {
    R.fill(0); for (let k = 0; k < n; k++) { const i = I[k], j = J[k], a = X[3 * j] - X[3 * i], b = X[3 * j + 1] - X[3 * i + 1], c = X[3 * j + 2] - X[3 * i + 2], q = 1 - Math.sqrt(a * a + b * b + c * c) / REACH; if (q > 0) { const s = q * q; R[2 * i] += s; R[2 * j] += s; R[2 * i + 1] += s * q; R[2 * j + 1] += s * q; } }
    for (let k = 0; k < n; k++) { const i = I[k], j = J[k], a = X[3 * j] - X[3 * i], b = X[3 * j + 1] - X[3 * i + 1], c = X[3 * j + 2] - X[3 * i + 2], l = Math.sqrt(a * a + b * b + c * c) + 1e-9, q = 1 - l / REACH; if (q <= 0) continue;
        const p = STIFF * Math.max(-1.1, 0.5 * (R[2 * i] + R[2 * j]) - crowd), o = NEAR * 0.5 * (R[2 * i + 1] + R[2 * j + 1]) * 0.25, d = Math.max(-0.004, Math.min(0.006, 0.5 * dt * dt * (p * q + o * q * q))) / l; X[3 * i] -= d * a; X[3 * i + 1] -= d * b; X[3 * i + 2] -= d * c; X[3 * j] += d * a; X[3 * j + 1] += d * b; X[3 * j + 2] += d * c; }
}

/** How far outside its skin a place is (m; below 0: in it), from the grains about it. */
export const REST = 0.046, WIDE = 2.1 * SPACE;
export function skinned(X, N, x, y, z) { let w = 0, a = 0, b = 0, c = 0; for (let i = 0; i < N; i++) { const p = X[3 * i] - x, q = X[3 * i + 1] - y, r = X[3 * i + 2] - z, d = (p * p + q * q + r * r) / (WIDE * WIDE); if (d < 1) { const k = (1 - d) ** 3; w += k; a += k * p; b += k * q; c += k * r; } } return w > 1e-6 ? Math.hypot(a, b, c) / w - REST : WIDE; }

export function oozed(score, FORMS, N = 620) {
    const { time, rate = 60, wishes, place = [[0, 0, 0, 0]], hops = [], parts = {}, look = [], start = {} } = score, r = dice(score.seed ?? 5), ch = Object.fromEntries(Object.entries({ will: 1, tall: 1, lean: 0, sway: 0, twist: 0, breath: 1, shake: 0, out: 0.4, lid: 0, lid2: 0, wide: 1 }).map(([k, rest]) => [k, keyed(parts[k], rest)])), way = going(place);
    const eyed = (k) => (t) => { let v = look[0]?.[k + 1] ?? 0; for (const [at, yaw, nod, over = 0.14] of look) { if (t <= at) break; v = mix(v, k ? nod : yaw, ease((t - at) / over)); } return v; }, yaws = eyed(0), nods = eyed(1);
    // Each hop: gathered low before it, drawn out as it goes, round at its top, flat when it lands, and once more up.
    const hop = (t) => { let up = 0, tall = 1, air = 0, along = null; for (const h of hops) { const u = (t - h.t) / h.air; if (u > 0 && u < 1) { up += 4 * h.up * u * (1 - u); air = 1; } const low = h.low ?? 0.6; tall *= 1 - (1 - low) * ease((t - h.t + 0.42) / 0.34) * (1 - ease((t - h.t + 0.06) / 0.1)); tall *= 1 + 0.3 * ease((t - h.t + 0.04) / 0.1) * (1 - ease(u / 0.5)); const a = t - h.t - h.air; if (a > -0.04) tall *= 1 - (1 - low) * 1.15 * Math.exp(-5.5 * Math.max(0, a)) * Math.cos(13 * Math.max(0, a)) * ease((a + 0.04) / 0.08); if (h.by && u > 0) { along ??= [0, 0]; const k = Math.min(1, u); along = along.map((v, e) => v + h.by[e] * k); } } return { up, tall, air, along: along ?? [0, 0] }; };
    const made = wishes.map((w, k) => { const F = FORMS[w.form]; if (!F) throw new Error(`no form called ${w.form}`); const D = formed(F, N, 11 + k), G = new Float64Array(3 * N); return { ...w, F, D, G, ids: null }; });
    /** Where the places of a wish are at a time, in the world. */
    const placed = (w, t, p) => {
        const { F, D } = w, s = D.size * (w.size ?? 1), own = (t - w.t) * (w.pace ?? 1) + (w.from ?? 0), [x, z, yaw, y] = way(t), h = hop(t), tall = ch.tall(t) * h.tall * (1 + 0.018 * ch.breath(t) * Math.sin(2.1 * t)), broad = 1 / Math.sqrt(tall), lean = ch.lean(t), sway = ch.sway(t), twist = ch.twist(t), sh = ch.shake(t) * Math.sin(2 * Math.PI * 9 * t), c = Math.cos(yaw), n = Math.sin(yaw);
        const go = (q, bone) => { let v = F.moves ? F.moves(bone, q, own) : q; v = [v[0] * s * broad, v[1] * s * tall, v[2] * s * broad]; const a = twist * v[1], ca = Math.cos(a), sa = Math.sin(a); v = [v[0] * ca + v[2] * sa + sway * v[1] + sh * 0.05 * (v[1] + 0.2), v[1], v[2] * ca - v[0] * sa + lean * v[1]]; return [v[0] * c + v[2] * n + x + h.along[0], Math.max(0.03, v[1]) + y + h.up, v[2] * c - v[0] * n + z + h.along[1]]; };
        if (p) return go(p.at, p.bone); const G = w.G; for (let i = 0; i < N; i++) { const g = go(D.at[i], D.bone[i]); G[3 * i] = g[0]; G[3 * i + 1] = g[1]; G[3 * i + 2] = g[2]; } return G;
    };
    const X = new Float64Array(3 * N), V = new Float64Array(3 * N), O = new Float64Array(3 * N), G = new Float64Array(3 * N), G0 = new Float64Array(3 * N), R = new Float64Array(2 * N), I = new Int32Array(60000), J = new Int32Array(60000), steps = Math.ceil(time * rate), P = new Float32Array(3 * N * steps), E = new Float32Array(16 * steps), slow = new Float64Array(N).map(() => r());
    { const g = placed(made[0], 0); X.set(g); made[0].ids = Int32Array.from({ length: N }, (_, i) => i); if (start.up) for (let i = 0; i < N; i++) X[3 * i + 1] += start.up; }
    const dt = 1 / (rate * SUB), eyes = [0, 1].map(() => ({ p: null, v: [0, 0, 0] })), say = { fastest: 0, deepest: 0, loose: 0 }; let at = 0, n = 0, first = true;
    const wished = (t, out) => {
        while (at + 1 < made.length && t >= made[at + 1].t) { at++; made[at].ids = matched(X, placed(made[at], t), N, r); }
        const W = made[at], g = placed(W, t), gone = (t - W.t) / (W.over ?? 1), back = at && gone < 1.6 ? placed(made[at - 1], t) : null;
        for (let i = 0; i < N; i++) { const a = 3 * W.ids[i]; let k = 1; if (back) k = ease(gone * 1.6 - 0.6 * slow[i]); const b = back ? 3 * made[at - 1].ids[i] : 0; for (let e = 0; e < 3; e++) out[3 * i + e] = back ? mix(back[b + e], g[a + e], k) : g[a + e]; } return W;
    };
    for (let s = 0; s < steps; s++) {
        for (let u = 0; u < SUB; u++) {
            const t = (s + u / SUB) / rate; if (!first) G0.set(G); const W = wished(t, G); if (first) { G0.set(G); first = false; }
            const will = ch.will(t) * (W.will ?? 1), K = 190 * will, C = 17 * Math.sqrt(Math.max(0, will)), air = hop(t).air, hold = Math.min(1, will) * (1 - 0);
            pull(X, V, G, G0, N, K, C, dt, 9.81 * (1 - 0.92 * hold)); if (u === 0 && s % 2 === 0) n = pairs(X, N, I, J); thicken(X, V, I, J, n, dt); O.set(X); for (let i = 0; i < 3 * N; i++) X[i] += dt * V[i]; relax(X, I, J, n, N, R, dt); floored(X, O, N, will); for (let i = 0; i < 3 * N; i++) V[i] = (X[i] - O[i]) / dt;
        }
        P.set(X, 3 * N * s); let m = 0; for (let i = 0; i < 3 * N; i++) m = Math.max(m, Math.abs(V[i])); say.fastest = Math.max(say.fastest, m); if (!(m < 1e3)) throw new Error(`it has burst at ${(s / rate).toFixed(2)} s`);
        sees(s);
    }
    /** Its eyes: carried where the form has them, each on the skin there. */
    function sees(s) {
        const t = s / rate, W = made[at], was = made[at - 1], [, , yaw] = way(t), wiggle = [0.05 * Math.sin(1.7 * t) * Math.sin(0.61 * t), 0.035 * Math.sin(1.3 * t + 2)];
        for (const k of [0, 1]) {
            const e = eyes[k], of = (w) => { const q = w.eyes?.[k] ?? w.F.eyes[k]; return placed(w, t, { at: q, bone: w.F.eyeBone?.[k] ?? w.F.eyeBone ?? 0 }); }; let goal = of(W); if (was) { const m = ease((t - W.t) / (W.over ?? 1)); goal = of(was).map((v, i) => mix(v, goal[i], m)); }
            if (!e.p) e.p = [...goal]; for (let i = 0; i < 3; i++) { const a = 210 * (goal[i] - e.p[i]) - 22 * e.v[i]; e.v[i] += a / rate; e.p[i] += e.v[i] / rate; }
            // On the skin: out or in along which way the skin there faces, till it stands out as far as it should.
            const big = (score.eye ?? 0.075) * (k ? 0.86 : 1), want = big * ch.out(t), q = [...e.p]; let N3 = [0, 1, 0]; for (let j = 0; j < 14; j++) { const h = 0.012, f = skinned(X, N, ...q), g = [0, 1, 2].map((i) => { const a = [...q], b = [...q]; a[i] += h; b[i] -= h; return skinned(X, N, ...a) - skinned(X, N, ...b); }); if (len(g) < 1e-6) { let best = 1e9, c = null; for (let i = 0; i < N; i++) { const d = Math.hypot(X[3 * i] - q[0], X[3 * i + 1] - q[1], X[3 * i + 2] - q[2]); if (d < best) { best = d; c = [X[3 * i], X[3 * i + 1], X[3 * i + 2]]; } } for (let i = 0; i < 3; i++) q[i] = mix(q[i], c[i], 0.4); continue; } N3 = unit(g); const go = Math.max(-0.05, Math.min(0.05, want - big * 0.45 - f)); for (let i = 0; i < 3; i++) q[i] += N3[i] * go * 0.7; }
            // (Carried by what it sits in, and only then eased to its place.)
            let w = 1e-9; const flow = [0, 0, 0]; if (e.q) for (let i = 0; i < N; i++) { const d = Math.exp(-(((X[3 * i] - q[0]) ** 2 + (X[3 * i + 1] - q[1]) ** 2 + (X[3 * i + 2] - q[2]) ** 2) / 0.012)); w += d; for (let a = 0; a < 3; a++) flow[a] += d * V[3 * i + a]; }
            e.q = e.q ? e.q.map((v, i) => mix(v + flow[i] / w / rate, q[i], 0.3)) : q; const a = yaw + yaws(t) + wiggle[0], b = nods(t) + wiggle[1], gaze = [Math.sin(a) * Math.cos(b), -Math.sin(b), Math.cos(a) * Math.cos(b)], blink = t % 4.3 > 4.14 && !score.stare ? 1 : 0;
            E.set([...e.q, big, ...gaze, Math.max(blink, ch.lid(t), k ? ch.lid2(t) : 0), ], 8 * k + 16 * s);
        }
    }
    const wide = keyed(parts.wide, 1); return { time, rate, N, steps, P, E, say, wide };
}
function pull(X, V, G, G0, N, K, C, dt, g) { for (let i = 0; i < N; i++) for (let e = 0; e < 3; e++) { const k = 3 * i + e; let a = K * (G[k] - X[k]) + C * ((G[k] - G0[k]) / dt - V[k]); if (a > 95) a = 95; if (a < -95) a = -95; if (e === 1) a -= g; V[k] += dt * a; } }
function floored(X, O, N, will) { const s = 0.06 + 0.1 * (1 - Math.min(1, will)); for (let i = 0; i < N; i++) if (X[3 * i + 1] < 0.03) { X[3 * i + 1] = 0.03; X[3 * i] -= s * (X[3 * i] - O[3 * i]); X[3 * i + 2] -= s * (X[3 * i + 2] - O[3 * i + 2]); } }
