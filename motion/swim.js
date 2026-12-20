// Swimming through the air: one with no legs goes along a way, its whole body following where its head has been, a beat running down it from head to tail.
//   swum(body, score) -> { time, rate, frame(t) -> { at: each bone's 4x4 (about where it is, across), pulls, where: [x, y, z, yaw], life }, said }
// score: { creature, time, way: [[t, x, y, z]...] (m; its middle goes through these), parts: { channel: [[t, value, how long, wind]...] }, marks }
// channels (act.js's `moved`: each goes to its values as a thing with weight does; rad unless said):
//   beat   how hard its tail beats (1 as it cruises)        beats  how often (Hz)                     roll   over onto its left side (its turns lean it besides)
//   stroke how hard its long fins row, with its tail        raise  its fins held up                   reach  swept back                  twist  their front edges up
//   left, right: one fin alone, raised                      bend   its body bowed to its left         arch   its back hollowed, head and tail up
//   look   [yaw, down]   tilt   nod   its head              feel   its feelers forward                jaw, throat, breath, holds, lid, pupil, glow: as act.js's
// Its parts come late: each stretch of its body rolls as the one ahead did a moment before, each fin's tip follows its root, its tail's blade trails what swings it.
import { moved } from "./act.js";
/** The smoothest curve through [when, value]s: it neither slows at them nor turns sharply; straight on beyond its ends. */
function through(K) {
    const n = K.length, h = K.slice(1).map((k, i) => k[0] - K[i][0]), m = new Array(n).fill(0), c = new Array(n).fill(0), d = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) { const r = 6 * ((K[i + 1][1] - K[i][1]) / h[i] - (K[i][1] - K[i - 1][1]) / h[i - 1]), b = 2 * (h[i - 1] + h[i]) - h[i - 1] * c[i - 1]; c[i] = h[i] / b; d[i] = (r - h[i - 1] * d[i - 1]) / b; } for (let i = n - 2; i > 0; i--) m[i] = d[i] - c[i] * m[i + 1];
    const slope = (i, e) => (K[i + 1][1] - K[i][1]) / h[i] + (e ? 1 : -1) * h[i] / 6 * (e ? 2 * m[i + 1] + m[i] : 2 * m[i] + m[i + 1]);
    return (t) => { if (t <= K[0][0]) return K[0][1] + slope(0, 0) * (t - K[0][0]); if (t >= K[n - 1][0]) return K[n - 1][1] + slope(n - 2, 1) * (t - K[n - 1][0]); let i = 0; while (K[i + 1][0] < t) i++; const a = (K[i + 1][0] - t) / h[i], b = 1 - a; return a * K[i][1] + b * K[i + 1][1] + ((a ** 3 - a) * m[i] + (b ** 3 - b) * m[i + 1]) * h[i] * h[i] / 6; };
}
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
// (Turns as rows.)
const mul = (a, b) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c])), app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]), back = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const about = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const drift = (t, k) => (Math.sin(0.83 * t + 2.1 * k) + 0.6 * Math.sin(1.31 * t + 4.7 * k + 1) + 0.4 * Math.sin(2.17 * t + 1.3 * k + 2)) / 2;
export const SWIMS = { drifter: { loose: 0.55, quick: 0.8, rate: 60, lean: 1.5, sway: 0.34, fins: 0.5 } };
export function swum(body, score) {
    const how = { ...SWIMS[score.creature], ...score.how }, { time, parts = {} } = score, from = -0.5, to = time + 0.5, names = body.bones.map((b) => b.name), of = Object.fromEntries(names.map((n, i) => [n, i])), rest = body.bones.map((b) => b.at), nb = names.length;
    const known = 'beat beats roll stroke raise reach twist left right bend arch tilt nod feel jaw throat breath holds lid pupil glow wave'.split(' '), ch = {}, opts = { from: from - 6, to: to + 3, quick: how.quick, loose: how.loose };
    for (const k of Object.keys(parts)) if (k !== 'look' && !known.includes(k)) throw new Error(`no part called ${k}: ${known.join(', ')}, look`);
    for (const k of known) ch[k] = moved(parts[k] ?? (k === 'beat' ? [[-9, 1]] : k === 'beats' ? [[-9, 0.2]] : k === 'pupil' ? [[-9, 1]] : []), opts);
    const look = [0, 1].map((e) => moved((parts.look ?? []).map(([t, y, p, o, w]) => [t, e ? p : y, o, w]), opts));
    // Its way, and how far along it it is at each moment; so what of it lies `d` behind its middle is where the middle was that far back.
    const W = [1, 2, 3].map((k) => through(score.way.map((p) => [p[0], p[k]]))), STEP = 1 / 120, A = Math.min(from - 12, score.way[0][0]), B = Math.max(to + 8, score.way.at(-1)[0]), N = Math.ceil((B - A) / STEP), P = Array.from({ length: N + 1 }, (_, i) => W.map((f) => f(A + i * STEP))), L = new Float64Array(N + 1); for (let i = 1; i <= N; i++) L[i] = L[i - 1] + Math.hypot(...sub(P[i], P[i - 1]));
    const when = (s) => { if (s <= 0) return 0; if (s >= L[N]) return N; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } return a + (s - L[a]) / Math.max(1e-9, L[b] - L[a]); };
    const gone = (t) => { const f = clamp((t - A) / STEP, 0, N - 1e-6), i = Math.floor(f); return L[i] + (L[i + 1] - L[i]) * (f - i); };
    const at = (s) => { if (s < 0) { const d = unit(sub(P[1], P[0])); return add(P[0], d, s); } if (s > L[N]) { const d = unit(sub(P[N], P[N - 1])); return add(P[N], d, s - L[N]); } const f = when(s), i = Math.min(N - 1, Math.floor(f)), u = f - i; return P[i].map((v, k) => v + (P[i + 1][k] - v) * u); };
    const phase = (() => { const n = Math.ceil((to + 4 - from + 8) * 120), a = new Float64Array(n + 1); for (let i = 1; i <= n; i++) a[i] = a[i - 1] + ch.beats(from - 8 + i / 120) / 120; return (t) => { const f = clamp((t - from + 8) * 120, 0, n - 1e-6), i = Math.floor(f); return TAU * (a[i] + (a[i + 1] - a[i]) * (f - i)); }; })();
    // Its spine, nose to tail: each bone, and how far behind its middle.
    const spine = ['head', 'neck2', 'neck1', 'neck0', 'chest', 'loin', 'pelvis', ...names.filter((n) => /^tail\d*$/.test(n))].filter((n) => n in of), mid = spine.indexOf('loin'), far = new Array(spine.length).fill(0);
    for (let i = mid - 1; i >= 0; i--) far[i] = far[i + 1] - Math.hypot(...sub(rest[of[spine[i]]], rest[of[spine[i + 1]]])); for (let i = mid + 1; i < spine.length; i++) far[i] = far[i - 1] + Math.hypot(...sub(rest[of[spine[i]]], rest[of[spine[i - 1]]]));
    const nose = far[0] - 0.27, tail = far.at(-1) + 0.42, long = tail - nose, share = (d) => (d - nose) / long;
    /** How fast it goes (m/s), and how hard its way turns it over: 1/m, to its left. */
    const E = 0.06, speed = (t) => (gone(t + E) - gone(t - E)) / (2 * E);
    const turning = (t) => { const s = gone(t), h = 0.35, a = at(s - h), b = at(s), c = at(s + h), p = unit(sub(b, a)), q = unit(sub(c, b)); return cross(p, q)[1] / h; };
    const leans = (() => { const n = Math.ceil((to + 2 - from + 8) * 30), a = new Float64Array(n + 1); let x = 0, v = 0; for (let i = 0; i <= n; i++) { const t = from - 8 + i / 30, w = 2.4, g = clamp(-how.lean * turning(t + 0.5) * Math.min(1, speed(t)), -1.0, 1.0); v += (w * w * (g - x) - 1.7 * w * v) / 30; x += v / 30; a[i] = x; } return (t) => { const f = clamp((t - from + 8) * 30, 0, n - 1e-6), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); }; })();
    const sways = (t, u) => { const hard = ch.beat(t - 1.4 * u); return how.sway * hard * (0.1 + 0.9 * u ** 2.1) * Math.sin(phase(t) - TAU * 0.78 * u) + how.sway * ch.wave(t) * 0.5 * Math.sin(phase(t) * 2 - TAU * 1.6 * u); };
    function frame(t) {
        const s = gone(t), v = speed(t), rolls = (u) => leans(t - 0.9 * u) + ch.roll(t - 1.1 * u), M = new Array(nb), J = new Array(nb);
        /** Where its middle line is, so far behind its middle, and which way is up there. */
        const line = (d) => {
            const p = at(s - d), w = unit(sub(at(s - d + 0.2), at(s - d - 0.2))), l = unit(cross(Y, w)), up = cross(w, l), r = rolls(share(d)), c = Math.cos(r), q = Math.sin(r), u = [0, 1, 2].map((k) => c * up[k] + q * l[k]), side = [0, 1, 2].map((k) => c * l[k] - q * up[k]);   // (to its left side down)
            const e = share(d) - 0.45, long2 = long * long; return { p: add(add(add(p, u, sways(t, share(d))), u, ch.arch(t) * 0.5 * e * e * long), side, ch.bend(t) * 0.5 * e * e * long), u, side };
        };
        const Q = spine.map((_, i) => line(far[i])), end = line(tail);
        // From its middle out, each joint a bone's length from the last the way the line goes: no bone is ever longer or shorter.
        const place = new Array(spine.length), ways = new Array(spine.length); place[mid] = Q[mid].p;
        for (let i = mid - 1; i >= 0; i--) { const d = unit(sub(Q[i].p, Q[i + 1].p)); place[i] = add(place[i + 1], d, far[i + 1] - far[i]); } for (let i = mid + 1; i < spine.length; i++) { const d = unit(sub(Q[i].p, Q[i - 1].p)); place[i] = add(place[i - 1], d, far[i] - far[i - 1]); }
        for (const [i, n] of spine.entries()) {
            const b = of[n], ahead = i ? spine[i - 1] : null, forward = /^tail|pelvis/.test(n) ? (i + 1 < spine.length ? unit(sub(place[i], place[i + 1])) : unit(sub(Q[i].p, end.p))) : i ? unit(sub(place[i - 1], place[i])) : unit(sub(line(far[0] - 0.25).p, Q[0].p));
            const as = /^tail|pelvis/.test(n) ? (i + 1 < spine.length ? unit(sub(rest[b], rest[of[spine[i + 1]]])) : unit(sub(rest[of[spine[i - 1]]], rest[b]))) : i ? unit(sub(rest[of[ahead]], rest[b])) : Z;
            const basis = (f, up) => { const l = unit(cross(up, f)), u = cross(f, l); return [l[0], u[0], f[0], l[1], u[1], f[1], l[2], u[2], f[2]]; };
            ways[i] = mul(basis(forward, Q[i].u), back(basis(as, Y)));
        }
        // Its gaze: its head first and most, its neck after it.
        const k0 = spine.indexOf('neck0'); let turn = [1, 0, 0, 0, 1, 0, 0, 0, 1]; for (let i = k0; i >= 0; i--) {
            const head = i === 0, late = 0.18 * i, w = head ? 0.46 : 0.54 / k0, R = ways[i], l = [R[0], R[3], R[6]], u = [R[1], R[4], R[7]], f = [R[2], R[5], R[8]], own = mul(about(u, w * look[0](t - late)), about(l, w * look[1](t - late) + (head ? ch.nod(t) + 0.02 * drift(t, 3) : 0)));
            turn = mul(turn, head ? mul(own, about(f, -ch.tilt(t))) : own); ways[i] = mul(turn, R);
        }
        // (The joints ahead of a turned bone go with it.)
        for (let i = k0 - 1; i >= 0; i--) place[i] = add(place[i + 1], app(ways[i + 1], sub(rest[of[spine[i]]], rest[of[spine[i + 1]]])));
        for (const [i, n] of spine.entries()) { M[of[n]] = ways[i]; J[of[n]] = place[i]; }
        const child = (b, own) => { const q = body.bones[b].parent; M[b] = mul(M[q], own); J[b] = add(J[q], app(M[q], sub(rest[b], rest[q]))); };
        // Its tail's blade: turned into the way it is swung, its tips late.
        const last = spine.length - 1, swing = (e) => (sways(t - e + 0.04, 0.93) - sways(t - e - 0.04, 0.93)) / 0.08, w5 = of[spine[last]], feather = 0.5 * Math.tanh(1.8 * swing(0.1) / Math.max(0.35, v)); M[w5] = mul(M[w5], about(X, 0.5 * feather));
        for (const [n, sgn] of [['fluke+', 1], ['fluke-', -1]]) if (n in of) child(of[n], mul(about(Z, sgn * 0.55 * Math.tanh(-0.75 * swing(0.2) / 0.55)), about(X, 0.45 * feather)));
        if ('jaw' in of) child(of.jaw, about(X, ch.jaw(t)));
        if ('gum' in of) { child(of.gum, [1, 0, 0, 0, 1, 0, 0, 0, 1]); J[of.gum] = add(J[of.gum], app(M[of.gum], [0, 1, 0]), Math.max(0, 0.085 - 0.22 * Math.max(0, ch.jaw(t)))); } /* (its fringe comes down as its mouth opens) */
        for (const [k, name] of ['ear', 'barb', 'wisp'].entries()) for (const [n, sgn] of [[`${name}+`, 1], [`${name}-`, -1]]) if (n in of) { const late = [0, 0.14, 0.07][k], u = t - late; child(of[n], mul(about(Y, sgn * (0.1 * drift(u, 4 + sgn + 9 * k))), about(X, clamp(0.35 * Math.min(1.6, speed(u - 0.3)) + 0.12 * Math.sin(phase(u) - 1.1) * ch.beat(u) - ch.feel(u - 0.06 * sgn) + 0.08 * drift(u, 8 + sgn + 9 * k), -0.9, 0.75) - 0.85 * ch.jaw(u - 0.1)))); } /* (they hang from its jaw, and down as it opens) */
        // Its fins: rowed down and back, tipped to bite; each joint later than the one before it.
        for (const leg of body.legs) {
            const g = leg.side, mine = leg.fore ? (g > 0 ? ch.left : ch.right) : () => 0, size = leg.fore ? 1 : 0.6, late = leg.fore ? 0 : 1.5, quiet = leg.fore ? 0.12 : 0.16;
            for (let k = 0; k < 4; k++) {
                const lag = 0.42 * k + late, p = phase(t) - lag + 0.9, hard = ch.stroke(t - 0.2 * k), row = Math.sin(p) + 0.22 * Math.sin(2 * p + 0.6), w = [0.4, 0.24, 0.2, 0.16][k], tl = t - 0.16 * k, steer = leg.fore ? 0.5 * (leans(tl) + 0.4 * ch.roll(tl)) : 0.2 * leans(tl);
                const up = w * (1.25 * ch.raise(tl) * size + 1.25 * mine(tl) - g * steer) + how.fins * (quiet + hard) * size * [0.34, 0.22, 0.22, 0.2][k] * row + 0.012 * drift(t - 0.2 * k, 12 + g + (leg.fore ? 0 : 5));
                const swept = w * ch.reach(tl) * size + (quiet + hard) * 0.16 * w * Math.cos(p) * size + 0.1 * w * Math.min(1, 0.6 * v), twist = k < 3 ? 0.34 * (ch.twist(tl) * size - (quiet + hard) * 0.75 * size * Math.cos(p)) : 0;
                child(leg.bone + k, mul(mul(about(Z, g * up), about(Y, g * swept)), about(X, -twist)));
            }
        }
        for (let b = 0; b < nb; b++) if (!M[b]) child(b, [1, 0, 0, 0, 1, 0, 0, 0, 1]);
        const c = J[of.loin], f = [M[of.loin][2], M[of.loin][5], M[of.loin][8]], out = new Float32Array(16 * nb); for (let b = 0; b < nb; b++) { const m = M[b], o = 16 * b, p = J[b]; out.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, p[0] - c[0], p[1], p[2] - c[2], 1], o); }
        const ahead = 0.25, hard = 0.2 + 0.5 * Math.abs(Math.sin(phase(t))) * ch.stroke(t), y = look[0](t + ahead) - look[0](t), d = look[1](t + ahead) - look[1](t);
        return { at: out, pulls: body.legs.map(() => clamp(hard)), where: [...c, Math.atan2(f[0], f[2])], life: [clamp(ch.holds(t)), ch.breath(t), clamp(ch.throat(t), 0, 1.3), clamp(ch.lid(t)), clamp(1.2 * y, -0.5, 0.5), clamp(-1.2 * d, -0.35, 0.35), Math.max(0.2, ch.pupil(t)), 0, Math.max(0, ch.glow(t))], M, J, v };
    }
    return { time, rate: how.rate, frame, spine: spine.map((n) => of[n]), speed, of, at: (t) => at(gone(t)) };
}
