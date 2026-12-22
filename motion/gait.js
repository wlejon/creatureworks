// A skeleton that goes, from a few settings: when each foot is down and how long,
// where it lands, how high it is lifted, how its back bends and its neck is
// carried. The rest follows: its rise and fall and its rocking from how its
// feet bear its weight, each joint of a leg from where its foot must be.
// Bones keep their lengths, feet that are down stay where they are put.
//   make(body, spec) -> motion (check.js), with what could not be held in `.short`
//
// body: { bones: [{ name, at, parent }], legs: [{ bone, joints?, side, fore, tip: [x, y, z], bend: [of its 2nd joint, of its 3rd], ... }] }
// spec: { time, speed, ride?, crouch?, legs: [{ on, duty, ahead, lift, out, roll?, toe?, slide? }],
//   weight?: how much its rise and fall is its own weight's (1: run; 0: vaulted over its legs, by `vault` m),
//   rock?: share of the pitch its legs give it, gyration?: m,
//   sway?: its trunk carried to its side round the cycle (m, + to its left; a setting as `turn`'s): one on two legs goes over the foot it stands on,
//   gaze?: { neck: [its bones], level (0..1: how much of its tipping and turning its head is kept from), hold: [up and down, fore and aft]
//     (0..1: how much of its going about), stiff? } (its neck bends to keep its head steady, as far as it can),
//   still?: { bone: share } (how much of what it hangs from turning it takes back: a head held level, a tail off the ground),
//   turn: { bone: [[mean, [size, when it is most (0..1), waves a cycle]...] about x, about y, about z] } }
const TAU = 2 * Math.PI;
export const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
export const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
export const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
export const mul = (a, b) => { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return r; };
export const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
/** `share` of the turn `m` is. */
export const part = (m, share) => { const c = Math.max(-1, Math.min(1, (m[0] + m[4] + m[8] - 1) / 2)), a = Math.acos(c); if (a < 1e-6) return [1, 0, 0, 0, 1, 0, 0, 0, 1]; const k = 1 / (2 * Math.sin(a)), x = (m[7] - m[5]) * k, y = (m[2] - m[6]) * k, z = (m[3] - m[1]) * k, b = a * share, C = Math.cos(b), S = Math.sin(b), t = 1 - C; return [C + x * x * t, x * y * t - z * S, x * z * t + y * S, y * x * t + z * S, C + y * y * t, y * z * t - x * S, z * x * t - y * S, z * y * t + x * S, C + z * z * t]; };
const flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const frac = (x) => x - Math.floor(x), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** A setting round the cycle: a number, or [mean, [size, when most, waves]...]. */
export const wave = (w, u) => (w === undefined ? 0 : typeof w === 'number' ? w : w.slice(1).reduce((s, [a, at, k = 1]) => s + a * Math.cos(TAU * k * (u - at)), w[0]));
/** A smooth curve round the cycle through [when, value] (in order), never past its keys. */
export function through(keys) {
    const n = keys.length, h = keys.map(([t], i) => (keys[(i + 1) % n][0] - t + 1) % 1 || 1), d = keys.map(([, v], i) => (keys[(i + 1) % n][1] - v) / h[i]);
    const m = keys.map((_, i) => { const a = d[(i + n - 1) % n], b = d[i]; return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
    return (u) => { let i = n - 1; for (let j = 0; j < n; j++) if (keys[j][0] <= u) i = j; const t = frac(u - keys[i][0]) / h[i], j = (i + 1) % n, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * keys[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (3 * t2 - 2 * t3) * keys[j][1] + (t3 - t2) * h[i] * m[j]; };
}

/** What a push given round the cycle does to what it pushes: its place, from its push less its mean, gone over twice. */
function driven(push, time) {
    const S = push.length, out = new Float64Array(S);
    // (Wave by wave: each is turned over, and made less by the square of its pace. The sharpest are left out.)
    for (let k = 1; k <= 6; k++) {
        let a = 0, b = 0;
        for (let s = 0; s < S; s++) { a += push[s] * Math.cos(TAU * k * s / S); b += push[s] * Math.sin(TAU * k * s / S); }
        const g = -2 / S / (TAU * k / time) ** 2;
        for (let s = 0; s < S; s++) out[s] += g * (a * Math.cos(TAU * k * s / S) + b * Math.sin(TAU * k * s / S));
    }
    return out;
}

export function make(body, spec, S = 120) {
    const { bones, legs } = body, nb = bones.length, long = spec.speed * spec.time, of = Object.fromEntries(bones.map((b, i) => [b.name, i]));
    const trunk = body.trunk ?? [...new Set([0, ...legs.map((l) => bones[l.bone].parent)])], own = new Set(legs.flatMap((l) => [0, 1, 2, 3].slice(0, l.joints ?? 4).map((k) => l.bone + k)));
    const middle = [0, 1, 2].map((k) => trunk.reduce((s, b) => s + bones[b].at[k], 0) / trunk.length), L = legs.map((l, i) => ({ ...l, ...spec.legs[i] }));

    // --- what its feet bear: each its share of its weight, over the time it is down ---
    const bears = Array.from({ length: S }, () => new Array(L.length).fill(0));
    const rise = new Float64Array(S), tip = new Float64Array(S), share = L.map((l) => l.share ?? 1 / L.length);
    {
        const up = new Float64Array(S), over = new Float64Array(S), G = spec.gravity ?? 9.81, gy = spec.gyration ?? 0.4;
        for (const [i, l] of L.entries()) for (let s = 0; s < S; s++) {
            const u = frac(s / S - l.on) / l.duty;
            if (u >= 1) continue;
            const f = share[i] * Math.PI / (2 * l.duty) * Math.sin(Math.PI * u) * G, z = l.tip[2] + l.ahead - long * l.duty * u - middle[2];
            bears[s][i] = f / G;
            up[s] += f; over[s] -= f * z / (gy * gy);
        }
        const w = spec.weight ?? 1, y = driven(up, spec.time), p = driven(over, spec.time);
        // (Vaulting: highest as a leg that bears it stands under it.)
        // (Each end of it over its own legs: in a walk of four beats its withers are up as its croup is down, and its back seesaws between them. All its legs taken together, the one had undone the other, and it glided.)
        const ends = [L.filter((l) => !l.fore), L.filter((l) => l.fore)].filter((E) => E.length), V = ends.map((E) => Float64Array.from({ length: S }, (_, s) => E.reduce((a, l) => a + Math.cos(TAU * 2 * (s / S - l.on - l.duty / 2)) / E.length, 0)));
        const mid = ends.map((E) => E.reduce((a, l) => a + bones[l.bone].at[2] / E.length, 0)), span = ends.length > 1 ? mid[1] - mid[0] : 0, far = span ? Math.max(0, Math.min(1, (middle[2] - mid[0]) / span)) : 0;
        for (let s = 0; s < S; s++) { const a = (spec.vault ?? 0) * V[0][s], b = (spec.vault ?? 0) * (V[1] ?? V[0])[s]; rise[s] = w * y[s] + mix(a, b, far); tip[s] = (spec.rock ?? 1) * p[s] + (span ? Math.atan2(a - b, span) : 0); }
    }

    // --- where each foot's tip is: on the ground going back under it, then through the air to where it lands ---
    const path = L.map((l) => {
        const front = l.tip[2] + l.ahead, back = front - long * l.duty, side = l.tip[0] + (l.out ?? 0) * l.side, gone = 1 - l.duty, ground = l.tip[1];
        return (u) => {
            const t = frac(u - l.on);
            if (t <= l.duty) return [side, ground, front - long * t];
            // (It leaves, and comes down, going back as fast as the ground does, or a share of it.)
            const q = (t - l.duty) / gone, q2 = q * q, q3 = q2 * q, v = -long * gone * (l.follow ?? 0.8), e = -long * gone * (l.early ?? 0.7);
            const z = (2 * q3 - 3 * q2 + 1) * back + (q3 - 2 * q2 + q) * v + (3 * q2 - 2 * q3) * front + (q3 - q2) * e;
            // (Off the ground and onto it with no jolt: highest at `peak` of the way.)
            const p = q ** (Math.log(0.5) / Math.log(l.peak ?? 0.4)), y = ground + l.lift * (4 * p * (1 - p)) ** (l.round ?? 1.8);
            return [side + (l.swing ?? 0) * l.side * Math.sin(Math.PI * q) ** 2, y, z];
        };
    });
    // How its foot is turned (about its left; 0 as it stands): onto its tip as it leaves, trailing, then out before it lands.
    const foot = L.map((l) => { const [land, flat, leave, trail] = l.toe ?? [-0.15, 0.1, 0.75, 1.3], at = (k) => frac(l.on + k), keys = [[at(0), land], [at(0.45 * l.duty), flat], [at(l.duty), leave], [at(l.duty + 0.28 * (1 - l.duty)), trail], [at(l.duty + 0.85 * (1 - l.duty)), land]].sort((a, b) => a[0] - b[0]), f = through(keys), W = [1, 4, 6, 4, 1]; return (u) => W.reduce((s, w, k) => s + w * f(frac(u + (k - 2) * 0.02)), 0) / 16; });

    // --- how each leg folds: its 2nd and 3rd joints together, by `bend`, as one number ---
    const chain = L.map((l) => {
        const n = (l.joints ?? 4) - 1, d = Array.from({ length: n }, (_, k) => sub(bones[l.bone + k + 1].at, bones[l.bone + k].at)), bend = l.bend;
        const at = (q, w = bend) => { let y = d[0][1], z = d[0][2], a = 0; for (let k = 1; k < n; k++) { a += (w[k - 1] ?? 0) * q; y += Math.cos(a) * d[k][1] - Math.sin(a) * d[k][2]; z += Math.sin(a) * d[k][1] + Math.cos(a) * d[k][2]; } return [y, z]; };
        // (How it folds: bearing weight, by `hold`; in the air by `bend`; easing from one to the other just after it leaves and before it lands.)
        const hold = l.hold ?? bend, folds = new Map();
        const fold = (u) => { const t = frac(u - l.on), q = (t - l.duty) / (1 - l.duty), g = q < 0 ? 0 : smooth(q / 0.3) * smooth((1 - q) / 0.3), key = Math.round(g * 200); let f = folds.get(key); if (!f) { const w = bend.map((b, k) => mix(hold[k], b, key / 200)); let least = 0, full = 0; for (let q = -1.2; q <= 0.6; q += 0.005) { const v = Math.hypot(...at(q, w)); if (v > full) { full = v; least = q; } } let most = least, tight = full; for (let q = least; q <= 3; q += 0.01) { const v = Math.hypot(...at(q, w)); if (v < tight) { tight = v; most = q; } else if (v > tight + 0.02 * full) break; } folds.set(key, f = { w, least, full, most, air: key / 200 }); } return f; };
        let least = 0, full = 0;
        for (let q = -1.2; q <= 0.6; q += 0.005) { const v = Math.hypot(...at(q)); if (v > full) { full = v; least = q; } }
        return { n, d, at, least, full, fold, x: d.reduce((s, v) => s + v[0], 0) };
    });

    const turns = Object.entries(spec.turn ?? {}).map(([name, w]) => { if (!(name in of)) throw new Error(`no bone ${name}`); return [of[name], w]; });
    const eased = L.map(() => null);
    // --- its gaze: where its head is wanted, and how its neck bends to put it there ---
    const gaze = spec.gaze && { ...spec.gaze, neck: spec.gaze.neck.map((b) => of[b]), head: of[spec.gaze.head ?? 'head'], mean: null };
    const under = (root) => bones.map((b, i) => i).filter((i) => { for (let k = i; k > 0; k = bones[k].parent) if (k === root) return true; return false; });
    const necks = gaze ? under(gaze.neck[0]) : [];
    /** Turns its neck's bones (`extra`: each by so much more about x than what carries it) and sets its head level. */
    const steady = (M, at, local, s) => {
        const N = gaze.neck, n = N.length, joint = [...N, gaze.head], p0 = at[N[0]], seg = N.map((b, i) => sub(at[joint[i + 1]], at[b])), L = seg.reduce((v, d) => v + Math.hypot(d[1], d[2]), 0), { mean } = gaze;
        const want = [0, mix(at[gaze.head][1], mean.at[1], gaze.hold[0]), mix(at[gaze.head][2], mean.at[2], gaze.hold[1])], x = new Array(n).fill(0), soft = gaze.stiff ?? 0.04;
        for (let round = 0; round < 8; round++) {
            // (Least squares: its head's miss, against how far each joint turns and how unlike the next.)
            let y = p0[1], z = p0[2], a = 0; const r = [];
            for (let i = 0; i < n; i++) { a += x[i]; r.push([y, z]); const c = Math.cos(a), q = Math.sin(a); y += c * seg[i][1] - q * seg[i][2]; z += q * seg[i][1] + c * seg[i][2]; }
            const A = Array.from({ length: n }, () => new Array(n + 1).fill(0)), e = [want[1] - y, want[2] - z], J = r.map(([u, v]) => [-(z - v), y - u]);
            for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = (J[i][0] * J[j][0] + J[i][1] * J[j][1]) / (L * L); A[i][i] += soft; A[i][n] = (J[i][0] * e[0] + J[i][1] * e[1]) / (L * L) - soft * x[i]; }
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k]; }
            const d = new Array(n); for (let i = n - 1; i >= 0; i--) { d[i] = A[i][n]; for (let j = i + 1; j < n; j++) d[i] -= A[i][j] * d[j]; d[i] /= A[i][i]; }
            for (let i = 0; i < n; i++) x[i] += d[i];
        }
        for (const i of necks) {
            const q = bones[i].parent, k = N.indexOf(i);
            if (i !== N[0]) at[i] = add(at[q], app(M[q], sub(bones[i].at, bones[q].at)));
            const own = mul(M[q], local[i]);
            M[i] = k >= 0 ? mul(rx(x.slice(0, k + 1).reduce((a, b) => a + b, 0) - (k ? x.slice(0, k).reduce((a, b) => a + b, 0) : 0)), own) : i === gaze.head ? mul(mean.turn, part(mul(flip(mean.turn), gaze.was[s]), 1 - gaze.level)) : own;
        }
    };
    const step = (s, ride) => {
        const u = s / S, M = new Array(nb), at = new Array(nb), local = new Array(nb), set = new Map(turns);
        for (let i = 0; i < nb; i++) {
            if (own.has(i)) continue;
            const w = set.get(i), q = bones[i].parent;
            let m = w ? mul(ry(wave(w[1], u)), mul(rx(wave(w[0], u)), rz(wave(w[2], u)))) : [1, 0, 0, 0, 1, 0, 0, 0, 1];
            local[i] = m;
            if (q < 0 || i === 0) { M[i] = mul(rx(tip[s]), m); at[i] = [0, 0, 0]; } else { const s = spec.still?.[bones[i].name]; M[i] = mul(s ? part(M[q], 1 - s) : M[q], m); at[i] = add(at[q], app(M[q], sub(bones[i].at, bones[q].at))); }
        }
        // (Carried by its trunk's middle; `still` bones turn back some of what they are turned by: a head held level.)
        const mid = [0, 1, 2].map((k) => trunk.reduce((v, b) => v + at[b][k], 0) / trunk.length), go = [wave(spec.sway, u) - mid[0], middle[1] + ride + rise[s] - mid[1], middle[2] - mid[2]];
        for (let i = 0; i < nb; i++) if (at[i]) at[i] = add(at[i], go);
        if (gaze?.mean) steady(M, at, local, s);
        let short = 0, worst = -1;
        const tips = [], solved = [];
        for (const [i, l] of L.entries()) {
            const c = chain[i], bent = c.fold(u), p = bones[l.bone].parent, to = path[i](u), phi = foot[i](u), off = sub(l.tip, bones[l.bone + c.n].at);
            let from = add(at[p], app(M[p], sub(bones[l.bone].at, bones[p].at)));
            // (A shoulder blade slides: the joint goes with its leg, some.)
            from = add(from, [0, 0, (l.slide ?? 0) * Math.tanh((to[2] - from[2]) / c.full * 1.6)]);
            let roll = 0, T;
            for (let k = 0; k < 3; k++) {
                const end = sub(to, app(mul(rz(roll), rx(phi)), off));
                T = sub(end, from);
                // (Its plane leant out, so that it reaches its foot's side.)
                roll = Math.atan2(T[1], T[0]) - Math.atan2(-Math.sqrt(Math.max(1e-9, T[0] ** 2 + T[1] ** 2 - c.x ** 2)), c.x);
            }
            const local = app(rz(-roll), T);
            let far = Math.hypot(local[1], local[2]);
            // (In the air it comes to its full length softly.)
            { const e = far / bent.full; if (e > 0.9) far = mix(far, bent.full * (0.9 + 0.095 * Math.tanh((e - 0.9) / 0.095)), smooth(bent.air * (l.soft ?? 1.2))); }
            let q = bent.least;
            if (far < bent.full) { let a = bent.least, b = bent.most; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (Math.hypot(...c.at(m, bent.w)) > far) a = m; else b = m; } q = (a + b) / 2; } else if (far - bent.full > short) { short = far - bent.full; worst = i; }
            const v = c.at(q, bent.w), th = Math.atan2(local[2], local[1]) - Math.atan2(v[1], v[0]);
            let a = th;
            if (eased[i]) { a = eased[i].th[s]; q = eased[i].q[s]; }
            solved.push([a, q]);
            at[l.bone] = from; M[l.bone] = mul(rz(roll), rx(a));
            for (let k = 1; k <= c.n; k++) { at[l.bone + k] = add(at[l.bone + k - 1], app(M[l.bone + k - 1], c.d[k - 1])); a += (bent.w[k - 1] ?? 0) * q; M[l.bone + k] = k === c.n ? mul(rz(roll), rx(phi)) : mul(rz(roll), rx(a)); }
            tips.push(add(at[l.bone + c.n], app(M[l.bone + c.n], off)));
        }
        return { M, at, short, worst, tips, solved };
    };
    // --- how high it goes: as high as lets every foot that is down reach, less its crouch ---
    let ride = spec.ride;
    if (ride === undefined) {
        const high = bones[L[0].bone].at[1];
        let a = -0.5 * high, b = 0.3 * high;
        const holds = (r) => { for (let s = 0; s < S; s += 2) { for (const [i, l] of L.entries()) if (frac(s / S - l.on) <= l.duty) { const p = step(s, r); if (p.short > 1e-5 && frac(s / S - L[p.worst].on) <= L[p.worst].duty) return false; } } return true; };
        for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (holds(m)) a = m; else b = m; }
        ride = a - (spec.crouch ?? 0.02) * high;
    }
    if (gaze) {
        // Where its head is on the whole, and how it faces, were its neck left alone.
        const all = Array.from({ length: S }, (_, s) => step(s, ride)), h = gaze.head, even = (k) => all.reduce((v, p) => v + p.at[h][k], 0) / S;
        gaze.was = all.map((p) => p.M[h]);
        gaze.mean = { at: [0, even(1), even(2)], turn: rx(all.reduce((v, p) => v + Math.atan2(p.M[h][7], p.M[h][8]), 0) / S + (gaze.tip ?? 0)) };
    }
    // Its tendons give: what each leg does is evened over `give` of the cycle, so that no joint starts or stops at once.
    {
        const first = Array.from({ length: S }, (_, s) => step(s, ride).solved), w = (spec.give ?? 0.014) * S, R = Math.ceil(3 * w), K = Array.from({ length: 2 * R + 1 }, (_, k) => Math.exp(-((k - R) ** 2) / (2 * w * w))), sum = K.reduce((a, b) => a + b);
        const even = (a) => a.map((_, s) => K.reduce((v, g, k) => v + g * a[(s + k - R + 4 * S) % S], 0) / sum);
        for (const i of L.keys()) { const th = first.map((f) => f[i][0]); for (let s = 1; s < S; s++) th[s] -= TAU * Math.round((th[s] - th[s - 1]) / TAU); eased[i] = { th: even(th), q: even(first.map((f) => f[i][1])) }; }
    }
    let short = [0, 0, -1];
    const steps = [], tips = [];
    for (let s = 0; s < S; s++) {
        const p = step(s, ride);
        if (p.short > short[0]) short = [p.short, s / S, p.worst];
        steps.push({ at: p.M.flatMap((m, i) => [m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, p.at[i][0], p.at[i][1], p.at[i][2], 1].map((v) => Math.round(v * 1e6) / 1e6)) });
        tips.push(p.tips);
    }
    return { time: spec.time, long, ride, short, names: bones.map((b) => b.name), steps, tips, bears, gravity: spec.gravity, plan: spec.plan };
}
