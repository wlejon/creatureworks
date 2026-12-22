// How a bird goes about on the ground, at any moment of a clip that comes round again: quick moves with stillness between them.
//   perch(body, spec) -> { time, at(t) -> 16 numbers a bone, fluff(t), gone(t), far, tips(t): its feet, down(t): which are on the ground }
// spec.holds(t) -> { at: [x, y, z] on its own way (z: gone() and on), share }: where its bill's tip is kept, and how much
//   judge(body, spec, say) -> what is wrong
//
// spec.moves: a name each, [[when (s), what it comes to, how long it takes]...]: it holds between them
//   yaw, pitch, roll: its head, in the world (degrees; + left, down, over to its left); lean: its body's pitch (+ down); heading; crouch (m); side: its weight over its left foot (m)
//   reach: how far its bill is down to the ground, at spec.peck ahead of it (m); open: its bill (degrees); fluff; fold (1 shut); droop, fan, cock: its wings' and its tail's
// spec.steps: [[when it lifts, its foot (1 left, -1 right), how far ahead (m)]...], swing: how long a foot is in the air (s): as it walks its head is held where it is, then thrown ahead
// spec.hops: [[when, how far ahead (m), turning (degrees)]...], air: how long one is in the air (s)
// spec.flicks: [[when, what, how much, how long]...]: out and back again: blink, cock, fold...
// spec.shakes: [[from, to, how far (degrees), how often (a second)]...]
import { app, mul, rx, ry, rz } from "./gait.js";
const RAD = Math.PI / 180, TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cols = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
/** From 0 to 1, starting and stopping as a quick muscle does. */
const snap = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * u * (10 - 15 * u + 6 * u * u); };
export const other = ([a, b, c, d, e, f, g, h, i]) => [a, -b, -c, -d, e, f, -g, h, i];   // the same turn, in a mirror
/** Part of the way from one turn to another: its axes between, squared up. */
const between = (A, B, t) => { const y = unit([0, 1, 2].map((r) => mix(A[3 * r + 1], B[3 * r + 1], t))), z0 = [0, 1, 2].map((r) => mix(A[3 * r + 2], B[3 * r + 2], t)), x = unit(cross(y, z0)); return cols(x, y, cross(x, y)); };

/** How far along a long feather its second bone is, which its outer part bends with. */
export const TIP = 0.4;
/** A wing's bones, as they lie in its shoulder's frame (left): `open` 0 shut to 1 spread; `flap`: how far up (radians); `twist`: its tip nose down.
 * wing: { arm: [upper, fore, hand] (m), shut, spread: the three's slopes (degrees), pads: what is over its arm (upper, arm, hand), lie: [roll, pitch, yaw] (degrees) it lies shut at,
 *   feathers: [{ on: 'hand' | 'fore' | 'cover' | 'upper', u (along it), shut, spread: its slope (degrees), up: how far out it lies (m), low, back: how far down and forward it lies, shut (m), bends: how much of `bend` it takes,
 *     joins: how much of what its hand is raised and twisted by one near its wrist takes, whichever side of that it is on (without it: the hand's all, the arm's none, a step between) }] }
 * In the air (o): { fore, hand: how far those are raised on what they hang from, twist, bend (degrees) }, and it folds flat, without lying down on its side.
 * Gives [{ name: [upper | arm | hand | f (feather) | g (its tip), which], at, M }]. */
export function winged(wing, open, flap = 0, twist = 0, o) {
    const [r, p, y] = wing.lie, shut = o ? o.lie ?? 0 : Math.max(0, 1 - open), lie = shut /* (o.lie: how far one in the air is laid on its side, as it is shut or opened) */, F = mul(ry(y * RAD * lie), mul(rx(-p * RAD * lie), rz(-r * RAD * lie + flap))), D = (a) => [Math.cos(a * RAD), 0, Math.sin(a * RAD)], g = (a, b) => mix(a, b, open), gh = (a, b) => mix(a, b, o?.wrist ?? open) /* (o.wrist: how far its hand is open, where that is not as far as the rest) */, n = [0, 1, 0], bones = [];
    const A = (wing.shut ?? [-104, 80, -98]).map((a, i) => (i === 2 ? gh : g)(a, (wing.spread ?? [-22, 28, 2])[i])), F1 = o ? mul(F, rz(o.fore * RAD)) : F, F2 = o ? mul(F1, mul(rz(o.hand * RAD), rx(o.twist * RAD))) : F, [a0, a1, a2] = A.map(D).map((d, i) => app([F, F1, F2][i], d).map((v) => v * wing.arm[i])), E = a0, W = add(E, a1);
    const on = { upper: [F, E, a0.map((v) => -v)], fore: [F1, W, a1.map((v) => -v)], cover: [F1, W, a1.map((v) => -v)], hand: [F2, W, a2] }, pads = { upper: [F, a0.map((v) => v / 2), A[0]], arm: [F1, add(E, a1, 0.5), A[1]], hand: [F2, add(W, a2, 0.5), A[2]] };
    for (const k of wing.pads ?? ['arm']) { const [G, at, a] = pads[k], d = D(a); bones.push({ name: [k, ''], at, M: mul(G, cols(d, n, [-d[2], 0, d[0]])) }); }
    wing.feathers.forEach((f, i) => {
        const [G0, from, way] = on[f.on], G = o && f.joins !== undefined ? mul(F1, mul(rz(o.hand * f.joins * RAD), rx(o.twist * f.joins * RAD))) : G0, d = D((f.on === 'hand' ? gh : g)(f.shut, f.spread)), z = d.map((v) => -v), x = cross(n, z), tip = f.on === 'hand' ? twist * f.u : 0;
        // (Its length runs along -z as it is built; its leading side is +x.)
        const at = add(add(from, way, f.u), app(G, [(f.low ?? 0) * shut, f.up * mix(1, 0.35, open), (f.back ?? 0) * shut])), M = mul(G, mul(cols(x, n, z), mul(rz(tip + (f.roll ?? 9) * RAD), rx((f.lift ?? 0) * open * RAD))));
        bones.push({ name: ['f', i], at, M }); if (f.bends) bones.push({ name: ['g', i], at: add(at, app(M, [0, 0, -TIP * f.long])), M: o ? mul(M, rx(o.bend * f.bends * RAD)) : M });
    });
    return bones;
}
/** What a spec's moves and flicks come to: `val(name, t)`. */
export function timeline(spec) {
    const T = spec.time, base = spec.base ?? {}, lap = (t) => ((t % T) + T) % T;
    const held = (name, t) => { const ev = spec.moves?.[name], zero = base[name] ?? 0; if (!ev?.length) return zero; t = lap(t); let v = ev.at(-1)[1]; for (const [when, to, long] of ev) { if (t < when) break; v = t >= when + long ? to : mix(v, to, snap((t - when) / long)); } return v; };
    const flick = (name, t) => { let v = 0; t = lap(t); for (const [when, what, much, long] of spec.flicks ?? []) if (what === name) for (const i of [-T, 0, T]) { const u = (t + i - when) / long; if (u > 0 && u < 1) v += much * (u < 0.4 ? snap(u / 0.4) : 1 - snap((u - 0.4) / 0.6)); } return v; };
    return { lap, held, val: (name, t) => held(name, t) + flick(name, t) };
}
/** Its neck: every bone of it between where its breast (turned `m`) would have it and where its head (turned `H`, at `h`) would, going over from the one to the other along its whole length, so that no one place takes the bend. */
export function spineTo({ set, put, rest, B, m, H, h }) {
    const n = Object.keys(B).filter((k) => /^neck\d+$/.test(k)).length, head = rest('head');
    for (let i = 0; i < n; i++) { const u = (i + 1) / (n + 1), w = u * u * (3 - 2 * u), at = rest(`neck${i}`), a = put(at), b = add(h, app(H, sub(at, head))); set(`neck${i}`, between(m, H, w), a.map((v, e) => v + (b[e] - v) * w)); }
}
/** Its bones' turns and places, as 16 numbers each. */
export const flatten = ({ M, at }) => { const o = new Float32Array(16 * M.length); for (let i = 0; i < M.length; i++) { const m = M[i], p = at[i]; o.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, p[0], p[1], p[2], 1], 16 * i); } return o; };

export function perch(body, spec) {
    const { bones, rig } = body, T = spec.time, of = (n) => { const i = bones.findIndex((b) => b.name === n); if (i < 0) throw new Error(`no bone ${n}`); return i; }, B = Object.fromEntries(bones.map((b, i) => [b.name, i])), rest = (n) => bones[B[n]].at;
    const { lap, held, val } = timeline(spec), base = spec.base ?? {};
    const shaking = (t) => { t = lap(t); let a = 0, e = 0; for (const [from, to, much, often] of spec.shakes ?? []) if (t > from && t < to) { const u = (t - from) / (to - from); e = Math.sin(Math.PI * u) ** 1.2; a = much * RAD * e * Math.sin(TAU * often * (t - from)); } return [a, e]; };
    // --- its hops: down, up and off, through the air, down again ---
    const G = spec.gravity, AIR = spec.air, deep = spec.deep ?? 0.09, tall = spec.tall ?? 0.04, v0 = G * AIR / 2, push = 2 * (deep + tall) / v0, sink = 0.11, catch_ = 2 * (deep + tall) / v0, back = 0.16;
    const hops = (spec.hops ?? []).map(([when, far, turn = 0]) => ({ when, far, turn }));
    /** Its body's height over standing, at `s` from when it leaves the ground. */
    const bounce = (s) => { if (s < -push - sink || s > AIR + catch_ + back) return 0; if (s < -push) return -deep * snap((s + push + sink) / sink); if (s < 0) return -deep + 0.5 * v0 / push * (s + push) ** 2; if (s < AIR) return tall + v0 * s - G / 2 * s * s; const q = s - AIR; if (q < catch_) return tall - v0 * q + 0.5 * v0 / catch_ * q * q; return -deep * (1 - snap((q - catch_) / back)); };
    // --- its walk: each foot's way, its body even between them, its head in throws ---
    const steps = spec.steps ?? [], SWING = spec.swing ?? 0.2, K = Math.round(T * 240), walked = new Float64Array(K + 1), thrown = new Float64Array(K + 1), walkSum = steps.reduce((v, [, , far]) => v + far, 0) / 2;
    const footWalk = (side, u) => { let z = 0, air = 0, n = 0; for (const [when, s, far] of steps) if (s === side) { const p = (u - when) / SWING; if (p > 0 && p < 1) { air = p; n = far; } z += far * snap(p * 1.0); } return [z, air, n]; };
    if (steps.length) {
        const wide = spec.even ?? 0.17, mean = (u) => { const n = Math.floor(u / T), v = u - n * T; return n * walkSum + (footWalk(1, v)[0] + footWalk(-1, v)[0]) / 2; };
        let off = 0; for (let k = 0; k <= K; k++) { const t = k * T / K; let a = 0, b = 0; for (let i = -14; i <= 14; i++) { const w = 1 + Math.cos(Math.PI * i / 15); a += w * mean(t + i / 15 * wide); b += w; } walked[k] = a / b; let z = 0; for (const [when, , far] of steps) for (const i of [-T, 0, T]) { const u = (t - when - (spec.throwAt ?? 0) - i) / (spec.throwLong ?? 0.12); z += (far / 2) * (i < 0 ? snap(u) - 1 : i > 0 ? snap(u) : snap(u)); } thrown[k] = z; if (k) off += (thrown[k] - walked[k]) / K; }
        for (let k = 0; k <= K; k++) thrown[k] -= off;
    }
    const table = (A, t) => { const n = Math.floor(t / T), f = (t / T - n) * K, i = Math.min(K - 1, Math.floor(f)); return n * walkSum + mix(A[i], A[i + 1], f - i); };
    let sumZ = 0, sumYaw = 0; for (const h of hops) { h.z = sumZ; h.yaw = sumYaw; sumZ += h.far; sumYaw += h.turn; }
    const went = (t, early, late) => { const n = Math.floor(t / T), u = t - n * T; let z = n * sumZ + table(walked, t), yaw = 0; for (const h of hops) { const p = (u - h.when + early) / (AIR + early + late), q = Math.max(0, Math.min(1, p)); const s = early ? q * q * (3 - 2 * q) : snap(q); z += h.far * s; yaw += h.turn * s; } return [z, yaw]; };
    const slow = (t) => { let s = 0; for (let i = -12; i <= 12; i++) s += went(t + i * 0.05, 0.05, 0.05)[0]; return s / 25; };   // the camera
    const aloft = (t) => { let y = 0, in_ = 0; const u = lap(t); for (const h of hops) for (const i of [-T, 0, T]) { const s = u + i - h.when; y += bounce(s); if (s > 0 && s < AIR) in_ = s / AIR; } return [y, in_]; };
    /** A foot: where, which way it looks, how far off the ground. */
    const foot = (side, t) => { const lead = side > 0 ? 0.006 : -0.006, n = Math.floor(t / T), u = t - n * T, [step, lift, long] = footWalk(side, u); let z = n * (sumZ + walkSum) + step, yaw = 0, air = 0; for (const h of hops) { const p = (u - h.when - lead) / (AIR - 0.012), q = Math.max(0, Math.min(1, p)); z += h.far * snap(q); yaw += h.turn * snap(q); if (p > 0 && p < 1) air = p; }
        const F = rig.foot, a = yaw * RAD, x = F[0] * side, zz = F[2] + (steps.length ? 0 : side > 0 ? 0.02 : -0.02), rise = air ? Math.max(0, (v0 * air * AIR - G / 2 * (air * AIR) ** 2)) * 0.92 + 0.07 * Math.sin(Math.PI * air) ** 2 : 0; if (lift) { const l = Math.sin(Math.PI * lift ** 0.85); return { at: [x * Math.cos(a) + zz * Math.sin(a), F[1] + (spec.lift ?? 0.09) * l * Math.min(1, long / 0.3), z - x * Math.sin(a) + zz * Math.cos(a)], yaw: a, air: lift, walks: true }; }
        return { at: [x * Math.cos(a) + zz * Math.sin(a), F[1] + rise, z - x * Math.sin(a) + zz * Math.cos(a)], yaw: a, air }; };
    // --- what hangs on springs: its tail, behind what its body does ---
    const N = Math.round(T * 480), dt = T / N, tail = new Float64Array(N + 1); { let x = 0, v = 0; const w = TAU * (spec.tailHz ?? 5); for (let k = 0; k < 2 * N; k++) { const t = (k % N) * dt, a = (aloft(t + dt)[0] - 2 * aloft(t)[0] + aloft(t - dt)[0]) / (dt * dt); v += dt * (-w * w * x - 2 * 0.35 * w * v + Math.max(-260, Math.min(260, a)) * (spec.tailGive ?? 1.2)); x += dt * v; if (k >= N) tail[k - N] = x; } tail[N] = tail[0]; }
    const wag = (t) => { const f = lap(t) / dt, i = Math.min(N - 1, Math.floor(f)); return mix(tail[i], tail[i + 1], f - i); };
    const hip = rig.hip, headAt = rest('head'), neckAt = rest('neck0');
    let settling = false, pecks = null;
    /** How much its head keeps its place as its body moves: not at all as that tips far over, let go a little before and held again a little after. */
    const loose = (t) => { let s = 0; for (let i = -6; i <= 6; i++) s += 1 - snap((Math.abs(held('lean', t + i * 0.025)) - 10) / 14); return Math.max(0, s / 13 * 2 - 1); };
    // (Holding something, its body leans to or from it as far as its neck would have to be stretched or squeezed to reach it: worked out below.)
    let heave = null, trying = null; const heaved = (t) => { if (trying !== null) return trying; if (!heave) return 0; const f = lap(t) * 60, i = Math.floor(f); return mix(heave[i] ?? 0, heave[i + 1] ?? 0, f - i); };
    const pose = (t) => {
        const M = new Array(bones.length).fill(null), at = new Array(bones.length), set = (n, m, p) => { const i = typeof n === 'number' ? n : of(n); M[i] = m; at[i] = p; };
        const gone = slow(t), [z, turn] = went(t, 0.05, 0.05), [y, air] = aloft(t), [shake, shook] = shaking(t), breath = Math.sin(TAU * t * Math.round((spec.breath ?? 1.6) * T) / T);
        const over = steps.length ? (table(walked, t + 0.02) - table(walked, t - 0.02)) / 0.04 : 0, sideways = steps.length ? (() => { const a = foot(1, t), b = foot(-1, t); return (b.air ? Math.sin(Math.PI * b.air) : 0) - (a.air ? Math.sin(Math.PI * a.air) : 0); })() : 0;
        const heading = (turn + held('heading', t)) * RAD, stand = [val('side', t) + (spec.rolls ?? 0.02) * sideways, y - val('crouch', t) + (spec.bobs ?? 0.012) * Math.abs(sideways) + 0.0025 * breath, z - gone], lean = (val('lean', t) + heaved(t)) * RAD - 0.35 * Math.max(-0.1, Math.min(0.15, y)) * (air ? 0.4 : 1), Y = ry(heading);
        const m = mul(Y, mul(rx(lean), rz(-val('side', t) * 0.8 + shake * 0.8 + (spec.tips ?? 0.03) * sideways))), about = add(app(Y, [hip[0] * 0, hip[1], hip[2]]), stand), put = (p) => add(about, app(m, sub(p, [0, hip[1], hip[2]])));
        set('body', m, put(rest('body')));
        // --- its head: where it looks is in the world, and where it is hardly moves as its body does ---
        const H = mul(ry(val('yaw', t) * RAD + (turn * RAD)), mul(rx(val('pitch', t) * RAD), rz(-val('roll', t) * RAD - 1.3 * shaking(t - 0.02)[0]))), own = put(headAt), calm = add(app(Y, sub(headAt, [0, 0, 0])), [stand[0] * 0.3, y * (air ? 1 : 0.45) - val('crouch', t) * 0.5, stand[2]]), still = spec.still ?? 0.7, down = val('reach', t);
        let h = own.map((v, i) => mix(v, calm[i], still * loose(t))); h = add(h, app(Y, [0, val('stretch', t), val('poke', t) + (steps.length ? table(thrown, t) - table(walked, t) : 0)]));
        if (steps.length) h[0] -= 0.8 * (spec.rolls ?? 0.02) * sideways, h[1] -= 0.8 * (spec.bobs ?? 0.012) * Math.abs(sideways);
        // (Down to the ground: from how its neck is to how it is as its bill is there, its length and its bend each going over once, as its body has them. Straight from place to place, with its body swinging under it, it telescoped and bent back on the way.)
        const root = put(neckAt), N0 = sub(headAt, neckAt), laid = Math.atan2(N0[2], N0[1]), seen = (p) => { const v = sub(p, root), d = [0, 1, 2].map((i) => m[i] * v[0] + m[3 + i] * v[1] + m[6 + i] * v[2]); return [d[0], Math.hypot(d[1], d[2]), Math.atan2(d[2], d[1]) - laid]; }, placed = ([x, l, a]) => add(root, app(m, [x, l * Math.cos(laid + a), l * Math.sin(laid + a)]));
        const held_ = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v)), long = Math.hypot(N0[1], N0[2]); let way = seen(h); way = [way[0], held_(way[1], [0.9 * long, 1.25 * long]), held_(way[2], [-16 * RAD, 22 * RAD])];
        if (down > 0) { const there = seen(sub(add(app(Y, [0, 0.004, spec.peck]), [0, 0, z - gone]), app(H, rig.bill))); if (settling) return { there, down, lean: val('lean', t) }; way = way.map((v, i) => mix(v, i ? held_(there[i], pecks[i]) : there[i], down)); }
        else if (settling) return null;
        // (Its bill's tip kept at something, wherever that is: what it holds, tugs at, or lets go of.)
        const hold = spec.holds?.(t);
        if (hold?.share > 0) { const there = seen(sub(add(hold.at, [0, 0, -gone]), app(H, rig.bill))); if (trying !== null) return { asked: there[1] / long, turn: there[2] / RAD }; way = way.map((v, i) => mix(v, i === 1 ? held_(there[1], [0.72 * long, 1.4 * long]) : there[i], hold.share)); }
        h = placed(way); set('head', H, h); spineTo({ set, put, rest, B, m, H, h });
        set('jaw', mul(H, rx(val('open', t) * RAD)), add(h, app(H, sub(rest('jaw'), headAt))));
        for (const [k, s] of [['+', 1], ['-', -1]]) { const shut = Math.min(1, val('blink', t)); for (const [n, way] of [['lid', 1], ['under', -1]]) set(`${n}${k}`, mul(H, rz(s * way * mix(rig.lids[0], rig.lids[1], shut))), add(h, app(H, sub(rest(`${n}${k}`), headAt)))); }
        // --- its wings and its tail ---
        for (const [k, s] of [['+', 1], ['-', -1]]) {
            const open = Math.max(0, 1 - (1 + (val('fold', t) + (spec.moves[`fold${k}`] ? held(`fold${k}`, t) : 0)) - 1 + (base.fold === undefined ? 1 : 0)) * 1), o = Math.min(1, Math.max(0, open) + 0.05 * shook), W = winged(rig.wing, o, val('flap', t) * RAD + 0.12 * shook * Math.sin(TAU * 13 * t + s), 0), droop = rz(s * 0), S = rig.wing.at.map((v, j) => mix(rig.wing.shutAt[j], v, o));
            W.forEach((w) => { const own2 = s > 0 ? w : { at: [-w.at[0], w.at[1], w.at[2]], M: other(w.M) }, p = add([S[0] * s, S[1] - val('droop', t), S[2]], own2.at); set(`${w.name[0]}${k}${w.name[1]}`, mul(m, mul(droop, own2.M)), put(p)); });
        }
        const R = rest('tail'), up = mul(m, mul(ry(shaking(t - 0.05)[0] * 0.9), rx(rig.tail.slope + (val('cock', t) + 1.0 * breath) * RAD - Math.max(-0.5, Math.min(0.5, wag(t)))))), fan = val('fan', t);
        set('tail', up, put(R));
        // (A train goes up from its middle outward, the outer ones after it, and shivers: `rattle`.)
        const late = (n, f, k) => val(n, t - k * Math.abs(f.side)), train = rig.tail.train, rattle = train ? val('rattle', t) : 0;
        rig.tail.feathers.forEach((f, i) => set(`t${i}`, mul(up, mul(ry(-(f.side * (2.2 + (train ? late('fan', f, 0.022) : fan)) + rattle * 0.9 * Math.sin(TAU * 11 * t + 2.4 * i)) * RAD), rx(train ? (late('cock', f, 0.028) - val('cock', t) + rattle * 1.6 * Math.sin(TAU * 13 * t + 1.9 * i) - 0.9 * Math.sin(1.3 * t + 0.35 * f.side)) * RAD : 0))), add(put(R), app(up, [f.side * 0.006, f.up, 0]))));
        // (Its crest: laid back on its crown, or up and spread; every feather of it a little after its head.)
        if (rig.crest) { const c = val('crest', t) + 0.12 * Math.max(-1, Math.min(1, 0.1 * (val('pitch', t - 0.05) - val('pitch', t)))); rig.crest.feathers.forEach((f, i) => { const k = Math.max(0, c) ** 1.1; set(`crest${i}`, mul(H, mul(rz(-f.side * 30 * k * RAD), mul(ry(-f.side * mix(3, 16, k) * RAD), rx((f.lies + 72 * k + 2 * k * Math.sin(5.1 * t + 1.7 * i)) * RAD)))), add(h, app(H, sub(rest(`crest${i}`), headAt)))); }); }
        // --- its legs ---
        for (const [k, s] of [['+', 1], ['-', -1]]) {
            const F = foot(s, t), to = [F.at[0], F.at[1], F.at[2] - gone], K = put([hip[0] * s, hip[1], hip[2]]), [a, b] = rig.leg, d = sub(to, K), L = len(d), D = Math.min(L, (a + b) * 0.998), w = unit(d), fore = app(ry(F.yaw), [0, 0, 1]), bk = unit(sub(fore.map((v) => -v), w.map((v) => v * dot(fore.map((q) => -q), w))));
            const c = (a * a + D * D - b * b) / (2 * a * D), ankle = add(add(K, w, a * c), bk, a * Math.sqrt(Math.max(0, 1 - c * c))), seg = (p, q) => { const y2 = unit(sub(p, q)), x = unit(cross(y2, fore)); return cols(x, y2, cross(x, y2)); };
            set(`shin${k}`, seg(K, ankle), K); set(`shank${k}`, seg(ankle, to), ankle);
            const limp = F.walks ? Math.sin(Math.PI * Math.min(1, F.air * 1.12)) * (F.air < 0.893 ? 1 : 0) : Math.sin(Math.PI * F.air), ft = mul(ry(F.yaw + s * (rig.toesIn ?? 0.16)), rx(F.walks ? 1.0 * limp * (1 - F.air) - 0.22 * Math.sin(Math.PI * Math.max(0, 2 * F.air - 1)) : 0.75 * limp)); set(`foot${k}`, ft, to);
            for (const [i, g] of rig.toes.entries()) { const tm = mul(ft, ry(g.turn * RAD * s)); set(`toe${k}${i}`, mul(tm, rx((g.back ? -1 : 1) * 0.7 * limp)), add(to, app(tm, [0, 0, 0]))); const tip = M[of(`toe${k}${i}`)]; set(`nail${k}${i}`, mul(tip, rx((g.back ? -1 : 1) * 0.6 * limp)), add(to, app(tip, [0, 0, (g.back ? -1 : 1) * g.long * 0.5]))); }
            F.short = L - (a + b); M[`short${k}`] = F.short;
        }
        for (let i = 0; i < bones.length; i++) if (!M[i]) throw new Error(`${bones[i].name} is not placed`);
        return { M, at, short: Math.max(M['short+'], M['short-']), neck: len(sub(h, root)) };
    };
    // (How its neck is while its bill is at the ground and its body is at rest over it: no further than that on its way there and back.)
    if (spec.moves?.reach) {
        settling = true; const all = []; for (let t = 0; t < T; t += 0.01) { const a = pose(t), b = pose(t + 0.01); if (a && b && a.down > 0.6 && Math.abs(a.lean - b.lean) < 0.02) all.push(a.there); } settling = false;
        if (!all.length) throw new Error('its bill is never at the ground with its body at rest: hold its lean while it reaches');
        pecks = [null, 1, 2].map((i) => i && [Math.min(...all.map((v) => v[i])), Math.max(...all.map((v) => v[i]))]);
    }
    if (spec.holds) {
        const n = Math.round(T * 60), a = new Float64Array(n + 1), tries = Array.from({ length: 41 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.5);
        for (let i = 0; i <= n; i++) { const t = i / 60; if (!(spec.holds(t)?.share > 0)) continue; let best = [Infinity, 0]; for (const d of tries) { trying = d; const { asked } = pose(t), miss = Math.max(0, 0.84 - asked, asked - 1.26) * 100 + 0.03 * Math.abs(d); if (miss < best[0]) best = [miss, d]; } a[i] = best[1]; }
        trying = null; heave = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { let v = 0, w = 0; for (let k = -9; k <= 9; k++) { const g = Math.exp(-((k / 4) ** 2)); w += g; v += g * (a[i + k] ?? 0); } heave[i] = v / w; }
    }
    return { time: T, at: (t) => flatten(pose(t)), pose, fluff: (t) => Math.max(0, val('fluff', t)) + 0.05 * (0.5 + 0.5 * Math.sin(TAU * t * Math.round((spec.breath ?? 1.6) * T) / T)), gone: slow, far: sumZ + walkSum, shut: (t) => ['+', '-'].map((k) => { const o = 1 - (val('fold', t) + (spec.moves[`fold${k}`] ? held(`fold${k}`, t) : 0) + (base.fold === undefined ? 1 : 0)); return Math.max(0, 1 - 2.2 * Math.max(0, o)); }), foot, hops, steps, index: B };
}

/** Its motion measured: its feet, its legs' reach, its bill at the ground, and whether it moves as a bird does: in snaps, its head still between them. */
export function judge(body, spec, say) {
    const F = perch(body, spec), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, T = F.time, S = Math.round(T * 240), dt = T / S, head = F.index.head, trunk = F.index.body, bill = body.rig.bill, n = F.index.neck0;
    let short = [0, 0], low = [9, 0], near = 9, slid = 0, neck = [9, 0], tight = 0; const P = [];
    for (let s = 0; s < S; s++) { const t = s * dt, p = F.pose(t), g = F.gone(t), tip = add(p.at[head], app(p.M[head], bill)); if (p.short > short[0]) short = [p.short, t]; if (tip[1] < low[0]) low = [tip[1], t]; if (p.neck < neck[0]) tight = t; neck = [Math.min(neck[0], p.neck), Math.max(neck[1], p.neck)]; P.push({ t, H: p.M[head], h: add(p.at[head], [0, 0, g]), b: add(p.at[trunk], [0, 0, g]), m: p.M[trunk], feet: ['+', '-'].map((k) => add(p.at[F.index[`foot${k}`]], [0, 0, g])) }); }
    const next = (i) => P[(i + 1) % S], turnOf = (A, B) => { let tr = 0; for (let i = 0; i < 9; i++) tr += A[i] * B[i]; return Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) / RAD / dt; };
    const fast = P.map((p, i) => turnOf(p.H, next(i).H)), body_ = P.map((p, i) => turnOf(p.m, next(i).m)), still = fast.filter((v) => v < 15).length / S, snaps = []; for (let i = 0; i < S; i++) if (fast[i] > 60) { let j = i, top = 0; while (j < S && fast[j] > 60) top = Math.max(top, fast[j++]); snaps.push([i * dt, (j - i) * dt, top]); i = j; }
    say(`its head is still ${(100 * still).toFixed(0)}% of the time; ${snaps.length} turns of it, ${Math.round(Math.min(...snaps.map((s) => s[2])))} to ${Math.round(Math.max(...snaps.map((s) => s[2])))} degrees a second at their quickest`);
    if (still < 0.5) fail('its head is never still: a bird holds it between its turns');
    const lazy = snaps.filter((s) => s[2] < 180); if (lazy.length > snaps.length / 4) fail(`its head turns slowly, at ${lazy.map((s) => s[0].toFixed(1)).join(', ')} s`);
    let rock = 0, rockBody = 0; for (let i = 0; i < S; i++) if (fast[i] < 15) { rock = Math.max(rock, fast[i]); rockBody = Math.max(rockBody, body_[i]); }
    for (let i = 0; i < S; i++) for (const k of [0, 1]) { const a = P[i].feet[k], b = next(i).feet[k], floor = body.rig.foot[1]; if (i < S - 1 && a[1] < floor + 1e-6 && b[1] < floor + 1e-6 && F.foot(k ? -1 : 1, P[i].t).air === 0 && F.foot(k ? -1 : 1, P[i].t + dt).air === 0) slid = Math.max(slid, Math.hypot(b[0] - a[0], b[2] - a[2])); }
    say(`its feet slide ${(1000 * slid).toFixed(1)} mm; its neck goes from ${(100 * neck[0]).toFixed(0)} to ${(100 * neck[1]).toFixed(0)} cm long; its bill comes down to ${(100 * low[0]).toFixed(1)} cm at ${low[1].toFixed(2)} s`);
    if (slid > 0.004) fail('its feet slide'); if (short[0] > 0.002) fail(`its legs fall ${(100 * short[0]).toFixed(1)} cm short at ${short[1].toFixed(2)} s`);
    if (low[0] < -0.01) fail('its bill goes into the ground'); if (spec.moves.reach && low[0] > 0.02) fail('its bill does not reach the ground'); const full = len(sub(body.bones[head].at, body.bones[n].at)); if (neck[0] < 0.6 * full) fail(`its neck is squeezed to ${(100 * neck[0]).toFixed(0)} cm of ${(100 * full).toFixed(0)} at ${tight.toFixed(2)} s`); if (neck[1] > (spec.neck ?? 0.55)) fail(`its neck is stretched to ${(100 * neck[1]).toFixed(0)} cm`);
    // (Its neck drawn in and out again, or out and in, within a tenth of a second: it telescopes. Not as it is thrown ahead in a walk.)
    { const W = Math.round(0.1 / dt), L = P.map((p) => len(sub(sub(p.h, p.b), app(p.m, sub(body.bones[n].at, body.bones[trunk].at)))) / full); let worst = [0, 0]; for (let i = W; i < S - W; i++) { if (F.steps.some(([w, , far]) => Math.abs(P[i].t - w) < 0.35)) continue; const a = L.slice(i - W, i), b = L.slice(i, i + W), v = Math.max(Math.min(Math.max(...a), Math.max(...b)) - L[i], L[i] - Math.max(Math.min(...a), Math.min(...b))); if (v > worst[0]) worst = [v, P[i].t]; }
        say(`its neck is drawn in and out by ${(100 * worst[0]).toFixed(0)}% of its length at most, at ${worst[1].toFixed(2)} s`); if (worst[0] > 0.2) fail(`its neck telescopes by ${(100 * worst[0]).toFixed(0)}% at ${worst[1].toFixed(2)} s`); }
    // (Its throat and its nape: from a place on its head to one on its breast or back. Crushed, its neck folds in on itself, however long its bones are.)
    for (const [what, [a, b]] of Object.entries(body.rig.folds ?? {})) {
        const long = len(sub(a, b)), A = sub(a, body.bones[head].at), C = sub(b, body.bones[trunk].at); let least = [9, 0], most = [0, 0];
        for (let s = 0; s < S; s += 2) { const p = F.pose(s * dt), d = len(sub(add(p.at[head], app(p.M[head], A)), add(p.at[trunk], app(p.M[trunk], C)))) / long; if (d < least[0]) least = [d, s * dt]; if (d > most[0]) most = [d, s * dt]; }
        say(`its ${what} goes from ${(100 * least[0]).toFixed(0)}% (${least[1].toFixed(2)} s) to ${(100 * most[0]).toFixed(0)}% (${most[1].toFixed(2)} s) of its length`); if (least[0] < 0.6) fail(`its ${what} is crushed to ${(100 * least[0]).toFixed(0)}% at ${least[1].toFixed(2)} s`);
    }
    if (F.steps.length) { const pace = P.map((p, i) => (i < S - 1 ? Math.hypot(next(i).h[0] - p.h[0], next(i).h[1] - p.h[1], next(i).h[2] - p.h[2]) / dt : 0)), walks = P.map((p, i) => (i < S - 1 && !F.hops.some((h) => Math.abs(p.t - h.when) < 0.5) && spec.steps.some(([s]) => p.t > s - 0.25 && p.t < s + 0.5) /* (a peck swings its body too) */ ? Math.abs(next(i).b[2] - p.b[2]) / dt : 0)), top = Math.max(...walks), on = walks.map((v, i) => (v > 0.5 * top ? i : -1)).filter((i) => i >= 0), /* (held: not going ahead; it rocks a little from side to side with each step) */ hold = on.filter((i) => Math.abs(next(i).h[2] - P[i].h[2]) / dt < 0.25 * top).length / on.length; say(`as it walks (${top.toFixed(2)} m/s) its head is held where it is ${(100 * hold).toFixed(0)}% of the time, thrown ahead at up to ${Math.max(...pace).toFixed(1)} m/s`); if (hold < 0.35) fail('its head is carried along with its body: a walking bird holds it, then throws it ahead'); }
    const jump = (f) => { const a = P.map((p, i) => len(sub(sub(f(next(i)), f(p)), sub(f(p), f(P[(i + S - 1) % S]))))).slice(1, -1), m = Math.max(...a); return [m / (dt * dt), (a.indexOf(m) + 1) * dt]; }, [hard, when] = jump((p) => p.b);
    say(`its body is pushed ${(hard / spec.gravity).toFixed(1)} times its weight at most, at ${when.toFixed(2)} s`); if (hard / spec.gravity > 9) fail(`its body jerks at ${when.toFixed(2)} s`);
    const A = F.pose(0), Z = F.pose(T - 1e-9); let gap = 0; for (let i = 0; i < A.at.length; i++) gap = Math.max(gap, len(sub(A.at[i], Z.at[i]))); if (gap > 2e-3 && !spec.once) fail(`its clip does not come round: ${gap.toFixed(3)} off`);
    return fails;
}
