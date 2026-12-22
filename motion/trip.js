// A bird going from one place to stand to another through the air: it looks, sinks, leaps, climbs, flies, brakes, takes hold, sways, folds its wings.
//   trip(body, spec) -> { time, at(t) -> 16 numbers a bone, pose(t), shut(t), fluff(t), middle(t), dip(k, t) }      judge(body, spec, say) -> what is wrong
// Its way through the air is given by where it leaves and arrives and how fast; what its wings must push with follows from that (what speeds and slows it, and its weight),
// and from that how its body is tipped, which way its wings beat and how hard. Nothing of its flight is posed.
//
// spec.perches: [{ at: [y, z], round: a branch's radius (0: the ground), lean: its body's slope as it stands there (degrees, - up), sag: how far it bends the branch, standing (m), hz: how fast that swings, soft: its tail may go into it (snow) }...]
// spec.flights: [{ go, sink, push, air, catch: how long each lasts (s); dip: its slope as it sinks; leap: [how fast (m/s), how far ahead of straight up (degrees)], land: [vy, vz], reach: how far ahead its feet are as they touch (degrees),
//   lift: [ay, az], brake: [ay, az]: what it is sped up by as it leaves and as it touches (of its weight); glides: [[from, to]...] after it leaves; after: how long it beats on once it has hold; fold: [from, long] after it touches }...], one fewer than its perches
// spec.fly: { cruise (m/s), rate: [cruising, hard] (beats a second), amp: [cruising, hard], mid: [..], fold: [..], wrist: [..], pitch: [down, up], bend, down, hold: { flap, hand, fore, bend }, soft: how quickly its body tips (s), tuck: how soon its legs are up (s) }
//   and, where they are said: wrist (in a flight): what part of `fold` its hands take to shut, before its arms do; trim: how far it rocks as it trims itself in a glide (degrees)
// spec.moves, spec.flicks: perch.js's: yaw, pitch, roll (its head, in the world), crouch, side, fluff, stretch, fold, cock, fan, blink, open; and flap, tips (its wings raised, their hands, degrees), twist (its body turned, degrees),
//   shrug (its shoulders drawn up, m); fold+, fold-, shrug+, shrug-: of one wing
import { app, mul, rx, ry, rz } from "./gait.js";
import { winged, timeline, spineTo, flatten, other } from "./perch.js";
const RAD = Math.PI / 180, TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cols = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], held = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (a, b, t) => { t = held((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const turnTo = (A, B, t) => { if (t <= 0) return A; if (t >= 1) return B; const y = unit([1, 4, 7].map((i) => mix(A[i], B[i], t))), z = [2, 5, 8].map((i) => mix(A[i], B[i], t)), x = unit(cross(y, z)); return cols(x, y, cross(x, y)); };
/** From one place, speed and push to another, in `T`: the one smooth way. */
const way = (T, p0, v0, a0, p1, v1, a1) => { const h = p1 - p0 - v0 * T - a0 * T * T / 2, v = v1 - v0 - a0 * T, a = a1 - a0, c3 = (10 * h - 4 * v * T + a * T * T / 2) / T ** 3, c4 = (-15 * h + 7 * v * T - a * T * T) / T ** 4, c5 = (6 * h - 3 * v * T + a * T * T / 2) / T ** 5; return (t) => p0 + t * (v0 + t * (a0 / 2 + t * (c3 + t * (c4 + t * c5)))); };

export function trip(body, spec) {
    const { bones, rig } = body, T = spec.time, G = spec.gravity, Y = spec.fly, B = Object.fromEntries(bones.map((b, i) => [b.name, i])), rest = (n) => bones[B[n]].at, { val } = timeline(spec), HZ = 480, OUT = 0.9 /* (how far out its legs are as they leave) */, N = Math.ceil(T * HZ) + 1, LEG = rig.leg[0] + rig.leg[1], LEVEL = rig.level ?? 0;
    const off = sub([0, rig.hip[1], rig.hip[2]], rig.middle), sole = rig.foot[1], tips = (w) => rx((w + LEVEL) * RAD), P = spec.perches, flights = spec.flights.map((f, k) => { const leave = f.go + f.sink + f.push, touch = leave + f.air; return { ...f, k, sunk: f.go + f.sink, leave, touch, still: touch + f.catch }; });
    const blank = () => new Float64Array(N), y = blank(), z = blank(), nose = blank(), slow = blank().fill(1), fy = blank().fill(1), fz = blank(), phase = blank(), dips = P.map((p) => blank().fill(p.sag ?? 0));
    /** Which flight it is in or after, and where it stands then. */
    const now = (t) => { let f = null; for (const g of flights) if (t >= g.go) f = g; return f; }, read = (A, t) => { const u = held(t * HZ, 0, N - 1.001), i = Math.floor(u); return mix(A[i], A[i + 1], u - i); };
    const surface = (k, t) => P[k].at[0] + (P[k].round ?? 0) + (P[k].sag ?? 0) - read(dips[k], t), foot0 = (k, t) => [surface(k, t) + sole - (P[k].sunk ?? 0), P[k].at[1]]; // (sunk: how far its feet go into what is soft, m)
    const span = rig.wing.arm.reduce((a, b) => a + b, 0) + Math.max(...rig.wing.feathers.filter((f) => f.on === 'hand').map((f) => f.long)) * 0.9;
    /** How high its heel is as it goes up on its toes to leave. */
    const toe = rig.toes[0].long * 0.42, heel = (f, t) => toe * held((t - f.sunk - 0.3 * f.push) / (0.7 * f.push), 0, 1) ** 2;
    /** The steepest its body can be, over what is flat, with its tail clear of it (degrees). */
    const tailed = len(sub(rest('tail'), rig.middle)) + 0.97 * Math.max(...rig.tail.feathers.map((f) => f.long)), steep = (t, i) => { const f = now(t); let most = 90; if (f) for (const k of [f.k, f.k + 1]) if (!P[k].round && !P[k].soft) most = Math.min(most, Math.asin(held((y[i] - P[k].at[0] + 0.5 * Math.max(0, Math.abs(z[i] - P[k].at[1]) - 0.3 * span)) / tailed, 0.05, 1)) / RAD); if (f?.via) most = Math.min(most, Math.asin(held((y[i] - f.via.take[0] - 0.04) / tailed, 0.05, 1)) / RAD); return most; };
    // --- its way: standing over its feet, pushed off them, through the air, caught on them again; gone over until it agrees with how its body is tipped ---
    const blur = (A, s) => { const r = Math.max(1, Math.round(s * HZ)), o = A.slice(); for (let pass = 0; pass < 3; pass++) { const c = new Float64Array(N + 1); for (let i = 0; i < N; i++) c[i + 1] = c[i] + o[i]; for (let i = 0; i < N; i++) { const a = Math.max(0, i - r), b = Math.min(N, i + r + 1); A[i] = (c[b] - c[a]) / (b - a); } o.set(A); } };
    for (let i = 0; i < N; i++) nose[i] = P[0].lean;
    for (let turn = 0; turn < 8; turn++) {
        const over = (i) => app(tips(nose[i]), off), hipY = blank(), hipZ = blank(), fromHip = (i) => { const o = over(i); y[i] = hipY[i] - o[1]; z[i] = hipZ[i] - o[2]; };
        const stood = (k, i) => { const t = i / HZ, F = foot0(k, t); return [F[0] + (P[k].stand ?? rig.stand) - val('crouch', t), F[1] + over(i)[2] + (rig.ahead ?? 0)]; };
        for (let i = 0; i < N; i++) { const t = i / HZ, f = now(t), k = f ? f.k + (t >= f.touch ? 1 : 0) : 0; [hipY[i], hipZ[i]] = stood(k, i); fromHip(i); }
        for (const f of flights) {
            const at = (t) => held(Math.round(t * HZ), 0, N - 1), [a, b, c, d, e] = [f.go, f.sunk, f.leave, f.touch, f.still].map(at), A = foot0(f.k, f.leave), Z = foot0(f.k + 1, f.touch), low = stood(f.k, b), ahead = f.leap[1] * RAD, deep = f.deep ?? 0.45;
            const crouch = [mix(A[0], low[0], 1 - deep), low[1] + 0.12 * LEG], gone = [A[0] + toe + OUT * LEG * Math.cos(ahead), A[1] + OUT * LEG * Math.sin(ahead)], up = [f.leap[0] * Math.cos(ahead), f.leap[0] * Math.sin(ahead)];
            for (let i = a; i < b; i++) { const u = ease(0, 1, (i - a) / (b - a)), s = stood(f.k, i); hipY[i] = mix(s[0], crouch[0], u); hipZ[i] = mix(s[1], crouch[1], u); fromHip(i); }
            // (Pushed off: its hips go over its feet as on a leg, by how long it is and how it slopes, not straight across, which would fold it up under them.)
            // (Its feet are borne up as it does: by its heels, and by a branch that springs back.)
            const footY = (i) => foot0(f.k, i / HZ)[0] + heel(f, i / HZ), lifts = (footY(c) - footY(c - 2)) * HZ / 2, from = [crouch[0] - footY(b), crouch[1] - A[1]], to = [gone[0] - footY(c), gone[1] - A[1]], r0 = Math.hypot(...from), r1 = Math.hypot(...to), away = up[0] - lifts, out = (away * to[0] + up[1] * to[1]) / r1, long = held(2.4 * (r1 - r0) / Math.max(0.01, out), 0.05, (c - b) / HZ) /* (it straightens no sooner than it has to: it would draw in first, to get the speed) */, wait = (c - b) / HZ - long, R_ = way(long, r0, 0, 0, r1, out, 0), R = (u) => (u < wait ? r0 : R_(u - wait)), S = way((c - b) / HZ, Math.atan2(from[1], from[0]), 0, 0, Math.atan2(to[1], to[0]), (up[1] * to[0] - away * to[1]) / r1 / r1, 0);
            for (let i = b; i <= c; i++) { const u = (i - b) / HZ, r = R(u), s = S(u); hipY[i] = footY(i) + r * Math.cos(s); hipZ[i] = A[1] + r * Math.sin(s); fromHip(i); }
            const touch = [Z[0] + OUT * LEG * Math.cos(f.reach * RAD), Z[1] - OUT * LEG * Math.sin(f.reach * RAD)], o = over(d), Tair = (d - c) / HZ, vy = (y[c] - y[c - 2]) * HZ / 2, vz = (z[c] - z[c - 2]) * HZ / 2;
            let WY, WZ; const V = f.via;
            if (!V) { WY = way(Tair, y[c], vy, f.lift[0] * G, touch[0] - o[1], f.land[0], f.brake[0] * G); WZ = way(Tair, z[c], vz, f.lift[1] * G, touch[1] - o[2], f.land[1], f.brake[1] * G); } else {
                // (Past what it snatches: its hips where its feet, held out, have it as it goes by.)
                const g = at(f.leave + V.at), q = over(g), p = [V.take[0] + sole + OUT * LEG * Math.cos(V.reach * RAD) - q[1], V.take[1] - OUT * LEG * Math.sin(V.reach * RAD) - q[2]], T1 = (g - c) / HZ, T2 = Tair - T1, a = V.pull.map((v) => v * G);
                const one = [way(T1, y[c], vy, f.lift[0] * G, p[0], V.going[0], a[0]), way(T1, z[c], vz, f.lift[1] * G, p[1], V.going[1], a[1])], two = [way(T2, p[0], V.going[0], a[0], touch[0] - o[1], f.land[0], f.brake[0] * G), way(T2, p[1], V.going[1], a[1], touch[1] - o[2], f.land[1], f.brake[1] * G)];
                [WY, WZ] = [0, 1].map((e) => (u) => (u < T1 ? one[e](u) : two[e](u - T1)));
            }
            for (let i = c + 1; i <= d; i++) { y[i] = WY((i - c) / HZ); z[i] = WZ((i - c) / HZ); const q = over(i); hipY[i] = y[i] + q[1]; hipZ[i] = z[i] + q[2]; }
            // (Caught: its legs give, and its way on is taken up over them.)
            const s = stood(f.k + 1, e), hv = [(hipY[d] - hipY[d - 2]) * HZ / 2, (hipZ[d] - hipZ[d - 2]) * HZ / 2], C = [0, 1].map((e_) => way((e - d) / HZ, [hipY, hipZ][e_][d] - (e_ ? 0 : Z[0]), hv[e_], 0, s[e_] - (e_ ? 0 : foot0(f.k + 1, e / HZ)[0]), 0, 0));
            for (let i = d + 1; i <= e; i++) { const u = (i - d) / HZ; hipY[i] = C[0](u) + foot0(f.k + 1, i / HZ)[0] - (f.give ?? 0.12) * LEG * Math.sin(Math.PI * ease(0, 1, (i - d) / (e - d))) ** 2; hipZ[i] = C[1](u); fromHip(i); }
            // --- what its wings must push with, and what that asks of its body ---
            for (let i = c; i <= d; i++) { const j = held(i, c + 2, d - 2), ay = (y[j + 2] - 2 * y[j] + y[j - 2]) * HZ * HZ / 4, az = (z[j + 2] - 2 * z[j] + z[j - 2]) * HZ * HZ / 4; const bears = 1 + (V ? V.load * ease(f.leave + V.at - 0.02, f.leave + V.at + 0.12, i / HZ) : 0); fy[i] = bears * (1 + ay / G); fz[i] = bears * az / G; slow[i] = 1 - ease(0.15, 1, Math.hypot(y[j + 1] - y[j - 1], z[j + 1] - z[j - 1]) * HZ / 2 / Y.cruise); }
        }
        const next = blank();
        for (let i = 0; i < N; i++) { const t = i / HZ, f = now(t); if (!f) next[i] = P[0].lean + val('lean', t); else if (t < f.leave) next[i] = mix(f.dip, f.dip - 14, ease(f.sunk, f.leave, t)); else if (t < f.touch + 0.25 * f.catch) { const j = Math.min(i, Math.round(f.touch * HZ)), way_ = Math.atan2(fz[j], Math.max(0.3, fy[j])) / RAD; next[i] = held(-(6 + 38 * slow[j]) + 0.55 * way_, -(f.most ?? 74), 4); } else next[i] = P[f.k + 1].lean + val('lean', t); }
        if (turn > 1) for (let i = 0; i < N; i++) { const t = i / HZ, f = now(t); if (f && t > f.leave && t < f.still) next[i] = Math.max(next[i], -steep(t, i)); }
        blur(next, Y.soft / 3); for (let i = 0; i < N; i++) nose[i] = turn < 2 ? next[i] : mix(nose[i], next[i], 0.7);
        // (A branch under its weight: it springs up as it is left, goes down and swings as it is landed on.)
        P.forEach((p, k) => { if (!p.sag) return; let x = k ? 0 : p.sag, v = 0; const w = TAU * p.hz, D = dips[k]; for (let i = 0; i < N; i++) { const t = i / HZ, f = flights[k - 1], g = flights[k], on = (!f || t >= f.touch) && (!g || t <= g.leave), j = held(i, 4, N - 5), load = on ? held(1 + (y[j + 4] - 2 * y[j] + y[j - 4]) * HZ * HZ / 16 / G, 0, 2.6) : 0; v += (w * w * (p.sag * load - x) - 2 * 0.16 * w * v) / HZ; x += v / HZ; D[i] = turn < 2 ? x : mix(D[i], x, 0.5); } });
    }
    for (const A of [fy, fz, slow]) blur(A, 0.02);
    const strong = (t) => Math.hypot(read(fy, t), read(fz, t)), hard = (t) => held(0.75 * read(slow, t) + 0.5 * (strong(t) - 1), 0, 1);
    for (const f of flights) { let p = -0.06; for (let i = Math.round(f.go * HZ); i < Math.min(N, (f.still + 1) * HZ); i++) { phase[i] = p; p += ease(f.leave - 0.3 / Y.rate[1], f.leave + 0.3 / Y.rate[1], i / HZ) * mix(...Y.rate, hard(i / HZ)) / HZ; } }
    // --- its wings: shut, up and open as it leaps, beating, held, shut again ---
    // (part: 0 its arm, 1 its hand, which shuts first where `wrist` says so. side: '+' or '-', where either has moves of its own.)
    const loosed = (t, side) => -Math.min(0, val('fold', t) + (side ? val(`fold${side}`, t) : 0)), opened = (t, side, part = 0) => { let o = loosed(t, side); for (const f of flights) if (t >= f.go) { const [from, long] = f.fold, w = f.wrist, a = f.touch + from + (w && !part ? 0.55 * w * long : 0), b = f.touch + from + (w && part ? w : 1) * long; o = Math.max(t < f.touch ? ease(f.sunk - (f.early ?? 0.8) * f.push, f.leave + (f.late ?? 0.1) * f.push, t) : 1 - ease(a, b, t), loosed(t, side)); } return o; };
    const beats = (t) => { const f = now(t); if (!f) return 0; let e = ease(f.leave - 0.5 / Y.rate[1], f.leave + 0.1 / Y.rate[1], t) * (1 - ease(f.touch + f.after, f.touch + f.after + 1 / Y.rate[1], t)); for (const [a, b] of f.glides ?? []) e *= 1 - ease(f.leave + a, f.leave + a + 0.35, t) * (1 - ease(f.leave + b - 0.3, f.leave + b, t)); return e; };
    const turned = (u, d = Y.down ?? 0.5) => { u -= Math.floor(u); return u < d ? Math.PI * u / d : Math.PI * (1 + (u - d) / (1 - d)); };
    /** How it trims itself in a glide: a slow uneven rocking, none of it while it beats. (0 where spec.trim does not say how much, in degrees.) */
    const trims = (t, k = 0) => { const f = spec.trim && now(t); return f && t < f.touch ? spec.trim * ease(f.leave + 0.35, f.leave + 0.75, t) * (1 - ease(f.touch - 0.5, f.touch - 0.15, t)) * (1 - beats(t)) * (0.62 * Math.sin(TAU * 0.83 * t + 1.1 + 2.1 * k) + 0.38 * Math.sin(TAU * 1.9 * t + 0.4 + 1.3 * k)) : 0; };
    const wingAt = (t, side) => {
        const O = opened(t, side), OH = opened(t, side, 1), lie = 1 - ease(0, 0.5, O), E = beats(t), h = hard(t), m = (a) => mix(a[0], a[1], h), u = read(phase, t), th = turned(u), H = Y.hold, f = now(t), up = Math.max(0, -Math.sin(turned(u - 0.02))), down = Math.max(0, Math.sin(turned(u + 0.02)));
        // (No lower than what it stands on, or is just leaving, lets them.)
        let top = m(Y.mid) + m(Y.amp), low = m(Y.mid) - m(Y.amp); if (f) { const near = (k) => { const d = Math.abs(read(z, t) - P[k].at[1]); return read(y, t) - surface(k, t) + 3 * Math.max(0, d - 0.45 * span); }, room = Math.min(near(f.k), near(f.k + 1), f.via ? read(y, t) : Infinity) - (spec.clear ?? 0.1) * span, free = -Math.asin(held(room / span, -0.3, 0.98)) / RAD; low = Math.max(low, free); }
        const W = read(nose, t), push = Math.atan2(read(fz, t), Math.max(0.3, read(fy, t))) / RAD, s = read(slow, t), plane = -mix(4, 60, s) + 0.6 * push, on = E * (f ? 1 - ease(f.touch, f.touch + f.after + 0.1, t) : 0), tilt = mix(0, held(plane - W, -38, 14), on);
        const flap = mix(H.flap + (f && t > f.leave + 0.5 * f.air ? (f.raise ?? 14) * ease(f.touch - 0.1, f.touch + f.after + 0.1, t) : 0) + (f?.via ? 26 * ease(f.leave + f.via.at - 0.45, f.leave + f.via.at - 0.05, t) * (1 - ease(f.leave + f.via.at + 0.4, f.leave + f.via.at + 1, t)) : 0), (top + low) / 2 + (top - low) / 2 * Math.cos(th), E) + val('flap', t);
        // (Stooping, its wings are drawn in: [from, until, how much] after it leaves.)
        const stoop = f?.stoop ? f.stoop[2] * ease(f.leave + f.stoop[0], f.leave + f.stoop[0] + 0.35, t) * (1 - ease(f.leave + f.stoop[1] - 0.45, f.leave + f.stoop[1], t)) : 0;
        const open = (1 - stoop) * ease(0.12, 1, O) * mix(1, 1 - m(Y.fold) * up * up * (3 - 2 * up), E), w = m(Y.wrist);
        // (Trimming: it leans, its wings a little further than its body, one hand and then the other, their tips giving.)
        const q = side === '-' ? -1 : 1, own = side ? 0.7 * q * trims(t) : 0, tip = side ? trims(t - 0.10, q) : 0;
        return { lie, O, F: mul(rx(tilt * RAD * (1 - lie)), rz((flap + own) * RAD * (1 - lie))), o: { open, lie, ...(OH === O ? {} : { wrist: ease(0.05, 1, OH) }), fore: (1 - lie) * (mix(H.fore ?? 0, -0.35 * w * Math.sin(turned(u - 0.05)), E) + val('tips', t) * 0.4), hand: (1 - lie) * (mix(H.hand ?? 0, w * Math.sin(turned(u - 0.09)), E) + 0.9 * tip + val('tips', t)), twist: (1 - lie) * mix(0, mix(Y.pitch[1], Y.pitch[0] * (1 + 0.8 * s), ease(0, 1, 0.5 + 0.8 * Math.sin(turned(u - 0.03)))), E), bend: (1 - lie) * (mix(H.bend * Math.min(1.4, strong(t)), Y.bend * held(strong(t), 0.6, 1.5) * (down - 0.35 * up), E) + 1.8 * tip) } };
    };
    // --- its tail hangs on a spring behind what its body does ---
    const wag = blank(); { let x = 0, v = 0; const w = TAU * (spec.tailHz ?? 4); for (let i = 2; i < N - 2; i++) { const a = held((nose[i + 2] - 2 * nose[i] + nose[i - 2]) * RAD * HZ * HZ / 4, -150, 150); v += (-w * w * x - 2 * 0.22 * w * v + (spec.tailGive ?? 0.5) * a) / HZ; x += v / HZ; wag[i] = held(x, -0.6, 0.6); } }
    const calmY = y.slice(), calmZ = z.slice(), calmN = nose.slice(); blur(calmY, 0.015); blur(calmZ, 0.015); blur(calmN, 0.02);
    /** Shaking itself out: spec.shakes: [[from, to, how far (degrees), how often (a second), runs]...]. (runs: how much later its back goes than its head, and its tail than its back, s; 0: all at once. part: 0 its head, 1 its back, 2 its tail.) */
    const shaking = (t, part) => { for (const [a, b, much, often, runs = 0] of spec.shakes ?? []) { const from = a + part * runs, to = b - (2 - part) * runs; if (t > from && t < to) return much * RAD * Math.sin(Math.PI * (t - from) / (to - from)) ** (runs ? 1.4 : 0.8) * Math.sin(TAU * often * (t - from)); } return 0; };
    const pose = (t) => {
        const M = new Array(bones.length).fill(null), at = new Array(bones.length), set = (n, m, p) => { const i = typeof n === 'number' ? n : B[n]; if (i === undefined) throw new Error(`no bone ${n}`); M[i] = m; at[i] = p; };
        const f = now(t), aloft = f ? ease(f.leave, f.leave + 0.05, t) * (1 - ease(f.touch - 0.05, f.touch, t)) : 0, breath = Math.sin(TAU * t * (spec.breath ?? 1)), rate = mix(...Y.rate, hard(t)), E = beats(t), bob = -0.8 * G * strong(t) / (TAU * rate) ** 2 * E * aloft * Math.cos(turned(read(phase, t) - 0.2));
        const side = val('side', t) * (1 - aloft), W = read(nose, t) - 1.6 * E * aloft * Math.sin(turned(read(phase, t) - 0.05)), roll = trims(t), stands = mul(rz(-1.2 * side), mul(tips(W), rz(shaking(t, 1) + roll * RAD))), twist = val('twist', t), m = twist ? mul(ry(twist * RAD), stands) : stands /* (its body turned a little after its head, its feet where they are) */, C = [side, read(y, t) + bob + 0.002 * breath * (1 - aloft) * (spec.heave ?? 1), read(z, t)], put = (p) => add(C, app(m, sub(p, rig.middle)));
        set('body', m, put(rest('body')));
        const calm = add([0.5 * side, read(calmY, t), read(calmZ, t)], app(tips(read(calmN, t)), sub(rest('head'), rig.middle))), H = mul(ry(val('yaw', t) * RAD), mul(rx(val('pitch', t) * RAD), rz(-val('roll', t) * RAD - 1.5 * shaking(t - 0.03, 0)))), h = add(put(rest('head')).map((v, i) => mix(v, calm[i], 0.85)), [0, val('stretch', t), val('poke', t)]);
        set('head', H, h); spineTo({ set, put, rest, B, m, H, h }); set('jaw', mul(H, rx(val('open', t) * RAD)), add(h, app(H, sub(rest('jaw'), rest('head')))));
        for (const [k, s] of [['+', 1], ['-', -1]]) { const shut = Math.min(1, val('blink', t)); for (const [n, q] of [['lid', 1], ['under', -1]]) set(`${n}${k}`, mul(H, rz(s * q * mix(rig.lids[0], rig.lids[1], shut))), add(h, app(H, sub(rest(`${n}${k}`), rest('head'))))); }
        for (const [k, s] of [['+', 1], ['-', -1]]) { const w = wingAt(t, k), up_ = val('shrug', t) + val(`shrug${k}`, t) /* (its shoulders drawn up, m) */, S = rig.wing.at.map((v, i) => mix(v, rig.wing.shutAt[i], w.lie) + [0, 0.4, 1][i] * up_); for (const b of winged(rig.wing, w.o.open, 0, 0, w.o)) { const a = app(w.F, b.at), V = mul(w.F, b.M); set(`${b.name[0]}${k}${b.name[1]}`, mul(m, s > 0 ? V : other(V)), put(add([S[0] * s, S[1], S[2]], s > 0 ? a : [-a[0], a[1], a[2]]))); } }
        // --- its tail: spread and down as it goes slowly in the air, most as it brakes ---
        const s = read(slow, t) * aloft, brakes = held(-read(fz, t), 0, 1) * aloft, R = rest('tail'), tailLong = Math.max(...rig.tail.feathers.map((g) => g.long)), least = -Math.asin(held((put(R)[1] - 0.06 * tailLong) / tailLong, -0.5, 1)) /* (no lower than the ground lets it) */, hangs = (W + LEVEL + val('cock', t) - 10 * s - 22 * brakes + breath * (1 - aloft)) * RAD + rig.tail.slope - read(wag, t), over = least - hangs, soft = 0.08, up = mul(mul(ry(1.1 * shaking(t - 0.06, 2) + 0.5 * twist * RAD), rz(-1.3 * trims(t - 0.12) * RAD)), rx(hangs + (over > soft ? over : over < -soft ? 0 : (over + soft) ** 2 / (4 * soft)))), fan = val('fan', t) + (spec.fans ?? 5) * Math.max(0.8 * s, brakes) + 0.6 * aloft;
        set('tail', up, put(R)); rig.tail.feathers.forEach((g, i) => set(`t${i}`, mul(up, ry(-(g.side * (2.2 + fan)) * RAD)), add(put(R), app(up, [g.side * 0.006, g.up, 0]))));
        // --- its legs: on what it stands on; trailing as it leaves it, drawn up, let down and held out to what it comes to ---
        let short = 0; const feet = {};
        for (const [k, q] of [['+', 1], ['-', -1]]) {
            const hip = put([rig.hip[0] * q, rig.hip[1], rig.hip[2]]), X = app(m, [1, 0, 0]), [a, b, c] = rig.tuck, lag = q * 0.012, plant = (n) => { const F = foot0(n, t); return [rig.foot[0] * q, F[0], F[1]]; };
            const air = (angle, far) => add(hip, [0.15 * rig.foot[0] * q, -Math.cos(angle * RAD) * far * LEG, -Math.sin(angle * RAD) * far * LEG]), tucked = add(hip, app(m, add([0, -rig.leg[0] * Math.cos(a * RAD), -rig.leg[0] * Math.sin(a * RAD)], [0, -rig.leg[1] * Math.cos(b * RAD), -rig.leg[1] * Math.sin(b * RAD)])));
            let to = plant(0), Z = ry(0.1 * q), curl = 0, grip = 1, which = 0;
            if (f) {
                const g1 = t - lag; which = t >= f.touch ? f.k + 1 : f.k; to = plant(which);
                const off_ = ease(f.sunk + 0.4 * f.push, f.leave, t) * (t < f.touch ? 1 : 0), pushes = mul(ry(0.1 * q), rx(0.95 * off_));
                if (t < f.leave) { Z = pushes; to[1] += heel(f, t); grip = 1 - off_; curl = -0.35 * off_; }
                else if (t < f.touch) {
                    // (What it comes to next: what it snatches on its way, then where it lands.)
                    const V = f.via, seize = V ? f.leave + V.at : 0, first = V && t < seize, until = first ? seize : f.touch, held_ = first ? V.down : f.down, reach = first ? V.reach : f.reach, takes = [rig.foot[0] * 0.35 * q, V ? V.take[0] + sole : 0, V ? V.take[1] + 0.05 * q : 0];
                    const d = Math.min(0.1, 0.2 * f.air), trail = add(air(f.leap[1] + 22 * ease(f.leave, f.leave + 0.15, t), 0.97), [0, 0, 0]), goes = ease(f.leave + 0.04, f.leave + 0.04 + Y.tuck, g1), outs = ease(until - held_, until - 0.25 * held_, g1), near = first ? 0 /* (it goes through what it snatches, it does not stop on it) */ : ease(until - d, until, t), leaving = ease(f.leave, f.leave + held(0.22 * Y.tuck, 0.05, 0.12), t);
                    // (Each leg swung about its hip, as long as it is at the time, not its foot drawn straight across.)
                    const pol = (p) => { const v = sub(p, hip); return [v[0], Math.hypot(v[1], v[2]), Math.atan2(-v[2], -v[1])]; }, car = ([x, r, a_]) => add(hip, [x, -Math.cos(a_) * r, -Math.sin(a_) * r]), lerp = (A, C_, u) => A.map((v, i) => mix(v, C_[i], u));
                    // (They trail along the way it goes, but no higher than they are when they are up: it leaves tilted, and they would go through it.)
                    const behind = pol(trail), up_ = pol(tucked), past = behind[2] - up_[2] + 0.12; behind[2] -= past > 0.12 ? past : past < -0.12 ? 0 : (past + 0.12) ** 2 / 0.48;
                    let v = lerp(behind, up_, goes); v[1] *= 1 - 0.12 * Math.sin(Math.PI * goes);
                    // (With its load: swept back under it as it is torn up, then hanging, a little behind.)
                    const bears = V && !first ? ease(seize, seize + 0.3, t) : 0, a0 = V && pol(add(hip, [takes[0], -Math.cos(V.reach * RAD) * OUT * LEG, Math.sin(V.reach * RAD) * OUT * LEG + 0.02 * q])); if (V && !first) { const a1 = pol(add(air(V.carry ?? 16, 0.93), [0.2 * rig.foot[0] * q, 0, 0.03 * q])); v = lerp(a0, a1, bears); v[1] *= 1 - 0.24 * Math.sin(Math.PI * bears) /* (drawn up as it heaves) */; }
                    v = lerp(v, first ? a0 : pol(air(-reach, 0.92)), outs); if (!V || first) v[1] *= 1 - 0.3 * Math.sin(Math.PI * outs); const onto = (n) => { const p = pol(first && n !== f.k ? takes : add(plant(n), [0, n === f.k ? toe : 0, 0])); const r = p[1] / LEG; if (r > OUT) p[1] = LEG * (OUT + (0.985 - OUT) * (1 - Math.exp((OUT - r) / (0.985 - OUT)))); return p; }; /* (straightening ever more slowly, never quite straight) */ to = car(lerp(lerp(onto(f.k), v, leaving), onto(f.k + 1), near));
                    Z = turnTo(turnTo(mul(ry(0.1 * q), rx(1.1)), mul(m, rx(c * RAD)), goes), mul(ry(0.1 * q), rx(-0.45 * (1 - near))), outs); curl = mix(mix(-0.35, 0.9, goes), -0.3 * (1 - near), outs); grip = 0;
                    if (V && !first) { Z = mul(ry(0.1 * q), rx(0.5 * bears)); curl = mix(-0.1, 0.75, ease(seize, seize + 0.07, t)); }
                } else grip = ease(f.touch, f.touch + 0.06, t);
            }
            const d = sub(to, hip), L = len(d), D = Math.min(L, LEG * 0.998), n = unit(d), bk = unit(cross(X, n)), [l0, l1] = rig.leg, e = (l0 * l0 + D * D - l1 * l1) / (2 * l0 * D), ankle = add(add(hip, n, l0 * e), bk, l0 * Math.sqrt(Math.max(0, 1 - e * e))), end = L > D ? add(hip, n, D) : to, seg = (p, o) => { const v = unit(sub(p, o)), zz = unit(cross(X, v)); return cols(cross(v, zz), v, zz); };
            short = Math.max(short, L - LEG); feet[k] = { at: end, on: !f || t < f.leave || t >= f.touch };
            set(`shin${k}`, seg(hip, ankle), hip); set(`shank${k}`, seg(ankle, end), ankle); set(`foot${k}`, Z, end);
            const r = P[which].round ?? 0; rig.toes.forEach((g, i) => { const v = g.back ? -1 : 1, half = g.long * 0.5, beta = r ? 2 * Math.asin(Math.min(0.95, half / (2 * (r + sole)))) * grip : 0, V = mul(Z, mul(ry(g.turn * mix(1, 0.4, held(curl, 0, 1)) * RAD * q), rx(v * (curl + beta * 0.5)))), O = mul(V, rx(v * (1.2 * curl + beta))); set(`toe${k}${i}`, V, end); set(`nail${k}${i}`, O, add(end, app(V, [0, 0, v * half]))); });
        }
        for (let i = 0; i < bones.length; i++) if (!M[i]) throw new Error(`${bones[i].name} is not placed`);
        return { M, at, short, feet };
    };
    // --- what it carries: lying until it is seized, then hung from its feet, swinging by how it is pulled about ---
    const load = flights.find((f) => f.via), swings = blank();
    if (load) { let x = 0, v = 0; const V = load.via, g = Math.round((load.leave + V.at) * HZ), l = V.swing ?? 0.45; for (let i = g; i < N - 4; i++) { const up = 1 + (y[i + 4] - 2 * y[i] + y[i - 4]) * HZ * HZ / 16 / G, on = (z[i + 4] - 2 * z[i] + z[i - 4]) * HZ * HZ / 16, hangs = (V.hangs ?? 0.35) * ease(0.25, 1, (i - g) / HZ); v += ease(0, 0.4, (i - g) / HZ) * (-(G / l) * Math.max(0.2, up) * (x - hangs) + on / l * 0.5 - 2.2 * v) / HZ; x += v / HZ; swings[i] = x; } }
    const carried = load?.via.load > 0 && ((t) => { const V = load.via, s = load.leave + V.at; if (t < s) return { at: [0, V.take[0], V.take[1]], tip: 0 }; const { feet } = pose(t), m = [0, 1, 2].map((e) => (feet['+'].at[e] + feet['-'].at[e]) / 2); return { at: [m[0], m[1] - sole, m[2]], tip: read(swings, t) }; });
    return { carried, time: spec.show ?? T, pose, at: (t) => flatten(pose(t)), fluff: (t) => Math.max(0, val('fluff', t)), shut: (t) => ['+', '-'].map((k) => Math.max(0, 1 - 2.2 * opened(t, k))), middle: (t) => [0, read(calmY, t), read(calmZ, t)], surface, dip: (k, t) => (P[k].sag ?? 0) - read(dips[k], t), flights, index: B, opened, beats, read: { nose: (t) => read(nose, t), fy: (t) => read(fy, t), fz: (t) => read(fz, t), slow: (t) => read(slow, t), phase: (t) => read(phase, t), y: (t) => read(y, t), z: (t) => read(z, t) }, span };
}

/** Its way measured: whether its legs reach, its feet hold, its wings clear the ground, itself and each other, what its wings must push with, and that nothing of it snaps. */
export function judge(body, spec, say) {
    const F = trip(body, spec), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, { rig, bones } = body, ix = F.index, n = Math.round(F.time * 240), dt = F.time / n, J = Array.from({ length: n }, (_, i) => F.pose(i * dt)), G = spec.gravity;
    const tipsOf = (p, k) => rig.wing.feathers.map((f, i) => { const g = ix[`g${k}${i}`], b = g ?? ix[`f${k}${i}`]; return add(p.at[b], app(p.M[b], [0, 0, -(g === undefined ? f.long : f.long * 0.6)])); });
    for (const f of F.flights) {
        let most = [0], fast = 0, low = [9], into = [0], met = [0], tall = [-9, 9], least = [9]; const a = Math.round(f.leave / dt), b = Math.round(f.touch / dt);
        for (let i = a; i < b; i++) { const t = i * dt, q = Math.hypot(F.read.fy(t), F.read.fz(t)); if (q > most[0]) most = [q, t - f.leave]; if (F.read.fy(t) < least[0]) least = [F.read.fy(t), t - f.leave]; fast = Math.max(fast, Math.hypot(F.read.y(t + dt) - F.read.y(t), F.read.z(t + dt) - F.read.z(t)) / dt); tall = [Math.max(tall[0], F.read.nose(t)), Math.min(tall[1], F.read.nose(t))]; }
        for (let i = Math.round(f.sunk / dt); i < Math.min(n, Math.round((f.touch + f.fold[0] + f.fold[1]) / dt)); i++) {
            const t = i * dt, p = J[i], m = p.M[ix.body], back = [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]], C = rig.round, ab = sub(C[1], C[0]), shut = F.shut(t)[0];
            for (const [e, q] of tipsOf(p, '+').entries()) { for (const k of [f.k, f.k + 1]) if (!spec.perches[k].round || (Math.abs(q[2] - spec.perches[k].at[1]) < spec.perches[k].round + 0.02)) { const room = q[1] - (spec.perches[k].round ? F.surface(k, t) : 0); if (spec.perches[k].round && room < -2.5 * spec.perches[k].round) continue; if (room < low[0]) low = [room, t - f.leave, e, p.at[ix.body][1], F.read.nose(t)]; } if (f.via && q[1] < low[0]) low = [q[1], t - f.leave, e]; if (shut > 0) continue; const v = add(app(back, sub(q, p.at[ix.body])), bones[ix.body].at); if (-v[0] > met[0]) met = [-v[0], t - f.leave, e]; const u = held(dot(sub(v, C[0]), ab) / dot(ab, ab), 0, 1), deep = C[2] - len(sub(v, add(C[0], ab, u))); if (deep > into[0] && rig.wing.feathers[e].on !== 'upper' /* (those lie along its flank) */) into = [deep, t - f.leave, e]; }
        }
        say(`flight ${f.k + 1}: up to ${fast.toFixed(1)} m/s, ${(F.read.phase(f.touch) - F.read.phase(f.leave)).toFixed(1)} beats; its wings push with ${most[0].toFixed(1)} times its weight at most (${most[1].toFixed(2)} s on), up with ${least[0].toFixed(2)} at least (${least[1].toFixed(2)} s); its body slopes from ${tall[0].toFixed(0)} to ${tall[1].toFixed(0)} degrees; its feathers come to ${(100 * low[0]).toFixed(0)} cm of what is under them (${low[1]?.toFixed(2)} s)`);
        if (most[0] > 3.2) fail(`flight ${f.k + 1} asks too much of its wings`); if (low[0] < -0.02) fail(`its wings go ${(-100 * low[0]).toFixed(0)} cm into what is under them, ${low[1].toFixed(2)} s after it leaves, ${low[3]?.toFixed(2)} m up and sloping ${low[4]?.toFixed(0)} (feather ${low[2]},${rig.wing.feathers[low[2]].on})`); if (into[0] > 0.02) fail(`its wing goes ${(100 * into[0]).toFixed(0)} cm into its body, ${into[1].toFixed(2)} s after it leaves (feather ${into[2]}, ${rig.wing.feathers[into[2]].on})`); if (met[0] > 0.03) fail(`its wings pass ${(100 * met[0]).toFixed(0)} cm through each other, ${met[1].toFixed(2)} s after it leaves`);
    }
    let drag = [9]; J.forEach((p, i) => { const t = i * dt; rig.tail.feathers.forEach((f, e) => { const q = add(p.at[ix[`t${e}`]], app(p.M[ix[`t${e}`]], [0, 0, -f.long]))[1]; if (q < drag[0]) drag = [q, t]; }); }); say(`its tail comes to ${(100 * drag[0]).toFixed(0)} cm of the ground at ${drag[1].toFixed(2)} s`); if (drag[0] < -0.005) fail('its tail goes into the ground');
    let short = [0]; J.forEach((p, i) => { if (p.short > short[0]) short = [p.short, i * dt]; }); if (short[0] > 0.004) fail(`its legs fall ${(100 * short[0]).toFixed(1)} cm short at ${short[1].toFixed(2)} s`);
    // (How hard each bone is pulled, against its weight or its own beat; and how fast its head turns.)
    const lim = (TAU * spec.fly.rate[1]) ** 2 * F.span * 2.2, hardest = (names, what, most) => { let w = [0]; for (let i = 1; i < n - 1; i++) for (const b of names) { const j = len(J[i].at[b].map((v, e) => J[i + 1].at[b][e] - 2 * v + J[i - 1].at[b][e])) / (dt * dt); if (j > w[0]) w = [j, bones[b].name, i * dt]; } say(`${what} pulled hardest: ${w[1]} at ${w[2].toFixed(2)} s, ${(100 * w[0] / most).toFixed(0)}% of what it may be`); if (w[0] > most) fail(`${w[1]} snaps at ${w[2].toFixed(2)} s`); };
    const some = (re) => bones.map((b, i) => (re.test(b.name) ? i : -1)).filter((i) => i >= 0);
    hardest(some(/^[fg][+-]|^(upper|arm|hand)/), 'its wings', lim); hardest([ix.body], 'its body', 14 * G); hardest([ix.head], 'its head', 14 * G); hardest(some(/^(shin|shank|foot)/), 'its legs', 70 * G); // (a foot goes from standing to its body's speed within the roll of a toe)
    const turns = (b, i) => { const A = J[i].M[b], Z = J[i + 1].M[b]; let tr = 0; for (let e = 0; e < 9; e++) tr += A[e] * Z[e]; return Math.acos(held((tr - 1) / 2, -1, 1)) / RAD / dt; }; let spin = [0]; for (let i = 0; i < n - 1; i++) { const v = turns(ix.body, i); if (v > spin[0]) spin = [v, i * dt]; } say(`its body tips at up to ${spin[0].toFixed(0)} degrees a second, at ${spin[1].toFixed(2)} s`);
    return fails;
}
