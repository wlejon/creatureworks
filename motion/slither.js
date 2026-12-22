// Going without limbs along the ground: a long body passes, all of it, through the track its head has made; its front stands up off it.
//   slid(body, score) -> as swim.js's swum: { time, rate, frame(t) -> { at, pulls, where, life, M, J }, spine, of }
// score: { creature, time, way: [[x, z]...] (the way it goes), wind: [how far it winds to each side (m), how long a wind is (m)], go: [[t, how far along its track its nose is (m)]...], parts: { channel: [[t, value, how long, wind]...] }, marks }
//   shocks?: [[t, how much (1: a great one)]...], each running from its head down it to its tail
// channels (act.js's `moved`; rad unless said):
//   rear   how steep its front stands, at its steepest: past 1.57 it is drawn back in an S; let go quickly, it strikes       long   how much of it stands up (m)
//   look   [yaw, down]   lean   its raised front over to its left     sway  how far that goes from side to side by itself; `sways` (Hz)
//   apart  1: its front goes where it looks though it lies low (else, low, it keeps to its track)
//   nod, tilt  its head  frill  its frill open (0..1)   shiver  its frill's trembling (0..1)   jaw, throat, breath, holds, lid, pupil, glow: as act.js's
import { moved } from "./act.js";
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
// (Turns as rows.)
const mul = (a, b) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c])), app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]);
const about = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], SAME = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** A curve through places, evenly walked. */
function walked(points, step) {
    const n = points.length, out = []; for (let i = 0; i + 1 < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((e) => points[clamp(i + e, 0, n - 1)]); for (let k = 0; k < 60; k++) { const t = k / 60; out.push(b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j]))))); } } out.push(points[n - 1]);
    const even = [out[0]]; let left = step, at = out[0]; for (let i = 1; i < out.length;) { const d = Math.hypot(out[i][0] - at[0], out[i][1] - at[1]); if (d < left) { left -= d; at = out[i]; i++; } else { const f = left / d; at = [at[0] + f * (out[i][0] - at[0]), at[1] + f * (out[i][1] - at[1])]; even.push(at); left = step; } } return even;
}
/** Through [when, value]s that only ever go up, without going past any of them. */
function rising(K) {
    const n = K.length, d = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0])), m = K.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
    return (t) => { if (t <= K[0][0]) return K[0][1] + m[0] * (t - K[0][0]); if (t >= K[n - 1][0]) return K[n - 1][1] + m[n - 1] * (t - K[n - 1][0]); let i = 0; while (K[i + 1][0] < t) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h; return K[i][1] * (1 + 2 * u) * (1 - u) ** 2 + m[i] * h * u * (1 - u) ** 2 + K[i + 1][1] * u * u * (3 - 2 * u) + m[i + 1] * h * u * u * (u - 1); };
}
export const SLIDES = { coil: { loose: 0.6, quick: 0.8, rate: 60, thick: [[0, 0.08], [0.6, 0.085], [1.7, 0.13], [3.2, 0.163], [4.4, 0.155], [5.6, 0.125], [6.8, 0.08], [7.8, 0.045], [9, 0.015]] } };
export function slid(body, score) {
    const how = { ...SLIDES[score.creature], ...score.how }, { time, parts = {}, wind = [0.5, 3] } = score, from = -0.5, to = time + 0.5, names = body.bones.map((b) => b.name), of = Object.fromEntries(names.map((n, i) => [n, i])), rest = body.bones.map((b) => b.at), nb = names.length;
    const known = 'rear long lean sway sways apart nod tilt frill shiver jaw throat breath holds lid pupil glow'.split(' '), ch = {}, opts = { from: from - 3, to: to + 3, quick: how.quick, loose: how.loose };
    for (const k of Object.keys(parts)) if (k !== 'look' && !known.includes(k)) throw new Error(`no part called ${k}: ${known.join(', ')}, look`);
    for (const k of known) ch[k] = moved(parts[k] ?? (k === 'long' ? [[-9, 2.8]] : k === 'sways' ? [[-9, 0.25]] : k === 'pupil' ? [[-9, 1]] : []), opts);
    const look = [0, 1].map((e) => moved((parts.look ?? []).map(([t, y, p, o, w]) => [t, e ? p : y, o, w]), opts));
    const swings = (() => { const n = Math.ceil((to + 2 - from + 3) * 120), a = new Float64Array(n + 1); for (let i = 1; i <= n; i++) a[i] = a[i - 1] + ch.sways(from - 3 + i / 120) / 120; return (t) => { const f = clamp((t - from + 3) * 120, 0, n - 1e-6), i = Math.floor(f); return TAU * (a[i] + (a[i + 1] - a[i]) * (f - i)); }; })();
    // Its track: its way, wound from side to side; then how it heads at each place along it.
    const STEP = 0.02, way = walked(score.way, STEP), wound = way.map((p, i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = i * STEP, w = (typeof wind[0] === 'number' ? wind[0] : wind[0].reduce((v, [from, x], k, all) => (k + 1 < all.length && s >= from ? mix(x, all[k + 1][1], smooth(from, all[k + 1][0], s)) : s >= from ? x : v), wind[0][0][1])) * Math.sin(TAU * s / wind[1]); return [p[0] + w * (b[1] - a[1]) / l, p[1] - w * (b[0] - a[0]) / l]; });
    const track = walked(wound.filter((_, i) => i % 5 === 0), STEP), N = track.length, yaw = new Float64Array(N); for (let i = 0; i < N; i++) { const a = track[Math.max(0, i - 4)], b = track[Math.min(N - 1, i + 4)]; yaw[i] = Math.atan2(b[0] - a[0], b[1] - a[1]); if (i) while (yaw[i] - yaw[i - 1] > Math.PI) yaw[i] -= TAU; if (i) while (yaw[i] - yaw[i - 1] < -Math.PI) yaw[i] += TAU; }
    const read = (A, s) => { const f = clamp(s / STEP, 0, N - 1.001), i = Math.floor(f); return A[i] + (A[i + 1] - A[i]) * (f - i); }, on = (s) => { const f = clamp(s / STEP, 0, N - 1.001), i = Math.floor(f), u = f - i; return [track[i][0] + (track[i + 1][0] - track[i][0]) * u, track[i][1] + (track[i + 1][1] - track[i][1]) * u]; };
    // (`back`: its score's places are measured back from its track's end.)
    const gone = rising(score.back ? score.go.map(([t, v]) => [t, (N - 2) * STEP - v]) : score.go), most = gone(to); if (most > (N - 2) * STEP) throw new Error(`its track is ${(N * STEP).toFixed(1)} m; it goes ${most.toFixed(1)}`);
    const order = ['head', ...names.filter((n) => /^neck/.test(n)).reverse(), 'chest', 'loin', 'pelvis', ...names.filter((n) => /^tail/.test(n))], spine = order.map((n) => of[n]), far = [0]; for (let i = 1; i < spine.length; i++) far[i] = far[i - 1] + Math.hypot(...sub(rest[spine[i]], rest[spine[i - 1]]));
    const all = far.at(-1), NOSE = 0.5, thick = (d) => { const T = how.thick; if (d <= 0) return T[0][1]; for (let i = 1; i < T.length; i++) if (d <= T[i][0]) return mix(T[i - 1][1], T[i][1], (d - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
    // (What throws its front runs down it: each bit of it swings a little after the one ahead of it, and less; what lies on the ground, to its side.)
    const shock = (t, d) => (score.shocks ?? []).reduce((v, [at, much]) => { const x = t - at - Math.max(0, d) / 5; return x > 0 ? v + much * smooth(0, 0.12, x) * Math.exp(-x / 0.4 - Math.max(0, d) / 5) * Math.sin(TAU * 1.5 * x) : v; }, 0);
    function frame(t) {
        const bed = (d) => { const q = on(s - d), v = 0.09 * shock(t, d) * smooth(up, up + 0.7, d), y = v && read(yaw, s - d); return v ? [q[0] + v * Math.cos(y), q[1] - v * Math.sin(y)] : q; };
        const s = gone(t) - NOSE, rear = ch.rear(t), up = Math.max(0.6, ch.long(t)), much = smooth(0.05, 0.75, rear), root = s - up, M = new Array(nb), J = new Array(nb), y0 = read(yaw, root), n = Math.ceil(up / STEP), line = [], S = swings(t);
        // What of it lies on the ground, for its raised front to lie on: the height that a bit `r` thick at (x, z) is kept to.
        const laid = []; for (let d = up + 0.9; d < all; d += 0.08) { const q = bed(d); laid.push([q[0], q[1], thick(d)]); }
        const upon = (x, z, r) => { let y = r; for (const [a, b, e] of laid) { const k = (r + e) ** 2 - (x - a) ** 2 - (z - b) ** 2; if (k > 0) y = Math.max(y, e + Math.sqrt(k)); } return y; };
        // Its front, from where it leaves the ground to its head: each bit of it as steep, and turned as far, as its share of the rearing.
        let p = [...on(root)], h = [p[0], thick(up), p[1]];
        for (let i = 0; i <= n; i++) {
            const u = i / n, late = t - 0.28 * (1 - u), d = up * (1 - u), steep = rear * Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.02) ** 1.15)) ** 0.85 - much * u ** 5 * look[1](t) + 0.2 * shock(t, d) * smooth(0.1, 0.8, u), turn = mix(read(yaw, root + up * u), y0 + look[0](late) * smooth(0.1, 1, u), Math.max(much, clamp(ch.apart(t)))), over = much * smooth(0, 0.7, u) * (ch.lean(late) + ch.sway(late) * Math.sin(S - 1.5 * (1 - u)) + 0.34 * shock(t, d));
            const f = [Math.sin(turn), 0, Math.cos(turn)], l = cross(Y, f), q = [0, 1, 2].map((k) => Math.cos(over) * Y[k] + Math.sin(over) * l[k]), w = [0, 1, 2].map((k) => Math.cos(steep) * f[k] + Math.sin(steep) * q[k]), top = [0, 1, 2].map((k) => Math.cos(steep) * q[k] - Math.sin(steep) * f[k]);
            line.push({ d, p: h, w, u: top }); h = add(h, w, up / n); const floor = upon(h[0], h[2], thick(d)); if (h[1] < floor) h = [h[0], floor, h[2]];
        }
        const place = (d) => { if (d < up) { const f = clamp((1 - d / up) * n, 0, n - 1e-6), i = Math.floor(f), a = line[i], b = line[i + 1], k = f - i; return { p: a.p.map((v, e) => mix(v, b.p[e], k)), u: unit(a.u.map((v, e) => mix(v, b.u[e], k))), w: unit(a.w.map((v, e) => mix(v, b.w[e], k))) }; } const q = bed(d), y = read(yaw, s - d); return { p: [q[0], thick(d), q[1]], u: Y, w: [Math.sin(y), 0, Math.cos(y)] }; };
        // Each bone a bone's length from the one ahead of it.
        const A = [place(0)]; let d = 0; for (let i = 1; i < spine.length; i++) { const want = far[i] - far[i - 1]; d += want; let q = place(d); for (let k = 0; k < 3; k++) { d += want - Math.hypot(...sub(q.p, A[i - 1].p)); q = place(d); } A.push({ ...q, p: add(A[i - 1].p, unit(sub(q.p, A[i - 1].p)), want) }); }
        const basis = (f, u0) => { const l = unit(cross(u0, f)), u = cross(f, l); return [l[0], u[0], f[0], l[1], u[1], f[1], l[2], u[2], f[2]]; };
        for (const [i, b] of spine.entries()) { const w = i === 0 ? A[0].w : unit(sub(A[i - 1].p, i + 1 < spine.length && i > 1 ? A[i].p : A[i].p)); M[b] = basis(w, A[i].u); J[b] = A[i].p; }
        M[of.head] = mul(mul(M[of.head], about(X, ch.nod(t))), mul(about(Y, 0.25 * look[0](t + 0.12) * much), about(Z, -ch.tilt(t))));
        const child = (b, own) => { const q = body.bones[b].parent; M[b] = mul(M[q], own); J[b] = add(J[q], app(M[q], sub(rest[b], rest[q]))); };
        child(of.jaw, about(X, ch.jaw(t))); if (of.fang !== undefined) { const u = Math.max(0, Math.min(1, ch.jaw(t) / 0.75)); child(of.fang, about(X, 1.5 * (1 - Math.sin(0.5 * Math.PI * u)))); } /* (folded back while it is shut) */
        for (const g of [1, -1]) { const o = ch.frill(t - (g > 0 ? 0.02 : 0)) + 0.03 * ch.shiver(t) * Math.sin(t * TAU * 11 + g); child(of[g > 0 ? 'ear+' : 'ear-'], mul(about(Y, -g * 1.28 * o), about(X, -0.12 * o))); }
        for (let b = 0; b < nb; b++) if (!M[b]) child(b, SAME);
        // (Where it is said to be: the middle of it all.)
        // (Its frill shut is folded up like a fan: narrow, along its neck.)
        const fan = 0.16 + 0.84 * clamp(ch.frill(t), 0, 1.1), shown = M; for (const n of ['ear+', 'ear-']) { const m = M[of[n]]; shown[of[n]] = Object.assign(m.map((v, k) => (k % 3 === 1 ? v * fan : v)), { turn: m }); }
        // (Where its front leaves the ground, evened over a wind of its way, so that who follows it does not swing.)
        const c = [0, 0, 0]; for (let i = -8; i <= 8; i++) { const q = on(s - up + i * wind[1] / 17); c[0] += q[0] / 17; c[2] += q[1] / 17; }
        const out = new Float32Array(16 * nb); for (let b = 0; b < nb; b++) { const m = M[b], o = 16 * b, q = J[b]; out.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, q[0] - c[0], q[1], q[2] - c[2], 1], o); }
        const y = look[0](t + 0.25) - look[0](t), e = look[1](t + 0.25) - look[1](t);
        return { at: out, pulls: [0.3, 0.3, 0.3, 0.3], where: [...c, Math.atan2(M[of.loin][2], M[of.loin][8])], life: [clamp(ch.holds(t)), ch.breath(t), clamp(ch.throat(t), 0, 1.3), clamp(ch.lid(t)), clamp(1.2 * y, -0.4, 0.4), clamp(-1.2 * e, -0.3, 0.3), Math.max(0.2, ch.pupil(t)), 0, Math.max(0, ch.glow(t))], M, J, v: 0 };
    }
    return { time, rate: how.rate, frame, spine, of, thick, far, all };
}
