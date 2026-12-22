// A legged body going about: not a cycle but a course of footfalls, each where and when it is put. What it does between
// them is worked out from what those feet can push: in the air it only falls; it brakes, turns and leaps by its feet alone,
// and it tips as their pushes turn it. Its back, neck and legs follow from where its feet are.
//   const c = course(body, plan) -> { time, step, pose(t) -> { at, pulls }, where(t) -> [x, y, z, yaw], said: what could not be held }
//
// body: as gait.js has it, its legs' `bend` and `hold` set. plan:
//   { time, from?, to? (more of it worked out, before and after), yaw(t), speed(t), pitch?(t), high?(t) (m, over its standing height),
//     stances: [{ leg, on, off, at?: [x, z] | ahead?, aside?, slides?: [ahead as it lands, as it leaves], y?, lift?, follow?, early?, peak?, round?, out?, toe? }], push?(t) -> [x, y, z] (m/s2, from outside it),
//     path?(t) -> [x, z] (instead of speed and course), headTo?(t) -> { at: [x, y, z] of its head's joint, yaw, nose, roll, share: how much it is held there },
//     tilt?(t): how the ground it goes on lies, going up (less than 0, rad: -pi/2 up a wall); it stands, lifts its feet and holds its head by that. A stance on such ground has
//       at: [x, y, z] on it, up: the way it faces, lies: its own tilt, cling?: how hard it can be pulled at before its claws give (m/s2); pitch is still from level ground,
//     air?(t) -> { share, feet: [hind, fore] each [out, up, ahead] from its hip, toe: [hind, fore], palm?: { f, n, share } }: how it carries its legs off the ground,
//       (kneel?: { up, ahead }: how high its wrists are then, and how far before its shoulders as it was made: on the ground, lying or on its knees)
//       (palm: its fore paws used as hands: the way the toes point and the way the palm faces, each [out, up, ahead], and how much so)
//     legs: [{ heel?, ... }]: how far a hind leg's long foot may be turned up on its toes while that leg is folded (rad; more as it straightens): a mouse crouches with its heels near the ground,
//     splay?(t): how far the knees of its hind legs are turned out (rad), its feet staying where they are,
//     tipping?(t): what its wings turn it by (rad/s2, as pitch goes), wings?(t) -> [fold, up, sweep, twist, load] (kept for the viewer),
//     roll?(t): how far it is turned about its long axis besides (rad; its left side going up): over on its back; what bears it then is `push`,
//     bob?: [walking, running]: how far its hips and its shoulders go up and down over their own feet, of its height (none: it is carried level, and looks drawn along),
//     crouch?, gyration?, spine?, back: { bone: [x turn as it gathers] }, neck: [bones], level, hold, nose?(t), look?(t), over?: [{ at: [x, y, z], along: [x, z], r }], also?(t, state) -> { bone: [x, y, z turns] } }
import { rx, ry, rz, mul, app, part } from "./gait.js";
import { Moments, Squares, along, gives, runs } from "./squares.js";
import { deep, solid } from "./solid.js";
const turned = app;
/** How near its hip a foot in the air is let, of all the way from its leg folded to its end to it straight. */
const NEAR = 0.18;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
/** A smooth curve through [when, value]s, never past them; level beyond its ends. */
export function keyed(keys) {
    const n = keys.length, d = keys.slice(1).map(([t, v], i) => (v - keys[i][1]) / (t - keys[i][0])), m = keys.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
    return (t) => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] < t) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1]; };
}
/** Evened over time, `w` steps wide. */
function evened(a, w) {
    const R = Math.ceil(3 * w), K = Array.from({ length: 2 * R + 1 }, (_, k) => Math.exp(-((k - R) ** 2) / (2 * w * w))), s = K.reduce((x, y) => x + y), n = a.length, out = new Float64Array(n);
    for (let i = 0; i < n; i++) { let v = 0; for (let k = 0; k <= 2 * R; k++) v += K[k] * a[clamp(i + k - R, 0, n - 1)]; out[i] = v / s; }
    return out;
}
/** Each step's push (and what it was off by before), brought to the nearest a foot could make: up, and gripping no more than `g` of that. */
function coned({ r, z, u, up: n, cling }, g) {
    const [X, Y, Z] = r, [p, q, w] = z, [a, b, c] = u;
    // (On ground that faces another way, or held by its claws.)
    if (n) for (let s = 0; s < X.length; s++) {
        const x = X[s] + a[s], y = Y[s] + b[s], d = Z[s] + c[s], out = x * n[0] + y * n[1] + d * n[2], i = x - out * n[0], j = y - out * n[1], l = d - out * n[2], h = Math.sqrt(i * i + j * j + l * l); let e = out + cling, k = 1;
        if (h > g * e) { e = Math.max(0, (e + g * h) / (1 + g * g)); k = g * e / h; } e -= cling;
        p[s] = i * k + e * n[0]; q[s] = j * k + e * n[1]; w[s] = l * k + e * n[2]; a[s] = x - p[s]; b[s] = y - q[s]; c[s] = d - w[s];
    }
    if (n) return;
    for (let s = 0; s < X.length; s++) {
        const x = X[s] + a[s], y = Y[s] + b[s], d = Z[s] + c[s], h = Math.sqrt(x * x + d * d); let up = y, k = 1;
        if (h > g * y) { up = Math.max(0, (y + g * h) / (1 + g * g)); k = g * up / h; }
        p[s] = x * k; q[s] = up; w[s] = d * k; a[s] = x - p[s]; b[s] = y - up; c[s] = d - w[s];
    }
}

/** Footfalls for a body that goes as `place(t)` -> [x, z, yaw] says, any way and at any pace: a foot is lifted when its body has left it behind,
 * never both of a pair at once, and put where it will be wanted. ways: { from, to, limit: [hind, fore] (m), swing (s), lift, ahead: [hind, fore], aside: [..], restless (s: none stands longer) } */
export function stepping(body, place, { from, to, limit = [0.16, 0.16], swing = 0.24, lift = 0.1, ahead = [0, 0], aside = [0.02, 0], restless = 1.6 }) {
    const trunk = [...new Set([0, ...body.legs.map((l) => body.bones[l.bone].parent)])], mz = trunk.reduce((s, b) => s + body.bones[b].at[2], 0) / trunk.length, pick = (v, t) => (typeof v === 'function' ? v(t) : v), out = [], brisk = Math.min(1, swing / 0.15) /* (one so small that its steps are quicker than 0.15 s is as much quicker in all of it: else its feet would be left behind) */, dt = 0.01 * brisk;
    const under = (i, t) => { const l = body.legs[i], k = l.fore ? 1 : 0, [x, z, a] = place(t), u = l.tip[0] + pick(aside, t)[k] * l.side, w = l.tip[2] - mz + pick(ahead, t)[k], c = Math.cos(a), q = Math.sin(a); return [x + c * u + q * w, z - q * u + c * w]; };
    const legs = body.legs.map((l, i) => ({ on: from - 0.1 * (i + 1), at: under(i, from + 0.1), up: -Infinity, pair: body.legs.findIndex((m, j) => j !== i && m.fore === l.fore) }));
    for (let t = from; t < to; t += dt) {
        const want = legs.map((l, i) => { if (t < l.up || t < l.on + 0.1 * brisk) return 0; const p = under(i, t + 0.08 * brisk), q = legs[l.pair]; if (t < q.up + 0.05 * brisk) return 0; return Math.max(Math.hypot(p[0] - l.at[0], p[1] - l.at[1]) / pick(limit, t)[body.legs[i].fore ? 1 : 0], (t - l.on) / pick(restless, t)); });
        const i = want.indexOf(Math.max(...want)), busy = legs.filter((l) => t < l.up).length; if (want[i] < 1 || busy > 1 || (busy === 1 && want[i] < 1.25)) continue;
        const l = legs[i], S = Math.max(0.15 * brisk, swing / Math.max(1, want[i] ** 0.5)), next = under(i, t + S + 0.13 * brisk), far = Math.hypot(next[0] - l.at[0], next[1] - l.at[1]);
        out.push({ leg: i, on: l.on, off: t, at: l.at, after: { lift: lift * (0.5 + Math.min(1.4, 2 * far)), round: 1.5 } }); l.on = l.up = t + S; l.at = next;
    }
    for (const [i, l] of legs.entries()) out.push({ leg: i, on: l.on, off: to + 0.4, at: l.at });
    return out;
}

const SHAPES = 3;
// (A small quick one: `rate`, steps a second; `gravity`, in its model's metres; `quick`, how long what is evened over time is evened for, against a deer's.)
export function course(body, plan, RATE = plan.rate ?? 120) {
    const G = plan.gravity ?? 9.81, QUICK = plan.quick ?? 1;
    const { bones, legs } = body, nb = bones.length, of = Object.fromEntries(bones.map((b, i) => [b.name, i])), from = plan.from ?? -0.8, till = plan.to ?? plan.time + 0.8, dt = 1 / RATE, S = Math.round((till - from) * RATE) + 1, time = (s) => from + s * dt, index = (t) => clamp((t - from) * RATE, 0, S - 1);
    const at = (a, t) => { const f = index(t), i = Math.min(S - 2, Math.floor(f)); return mix(a[i], a[i + 1], f - i); };
    const trunk = [...new Set([0, ...legs.map((l) => bones[l.bone].parent)])], middle = [0, 1, 2].map((k) => trunk.reduce((s, b) => s + bones[b].at[k], 0) / trunk.length), own = new Set(legs.flatMap((l) => Array.from({ length: l.joints ?? 4 }, (_, k) => l.bone + k)));
    const L = legs.map((l, i) => ({ lift: 0.3, follow: 0.7, early: 0.7, peak: 0.4, round: 1.8, ...l, ...(plan.legs?.[i] ?? {}) })), said = [];

    // --- where it would go ---
    const yaw = Float64Array.from({ length: S }, (_, s) => plan.yaw(time(s))), want = [new Float64Array(S), new Float64Array(S), new Float64Array(S)], zero = Math.round(index(0)); if (plan.start) [want[0][zero], want[2][zero]] = plan.start;
    if (!plan.path) for (const way of [1, -1]) for (let s = zero + way; s >= 0 && s < S; s += way) { const m = time(s) - way * dt / 2, v = plan.speed(m) * way * dt, a = plan.yaw(m), k = plan.course ? plan.course(m) : a; want[0][s] = want[0][s - way] + v * Math.sin(k); want[2][s] = want[2][s - way] + v * Math.cos(k); }
    if (plan.path) for (let s = 0; s < S; s++) [want[0][s], want[2][s]] = plan.path(time(s));
    /** How fast it goes the way it heads (back: less than 0). */
    const pace = (t) => { if (!plan.path) return plan.speed(t); const a = plan.path(t - 0.02), b = plan.path(t + 0.02), h = plan.yaw(t); return ((b[0] - a[0]) * Math.sin(h) + (b[1] - a[1]) * Math.cos(h)) / 0.04; };
    for (let s = 0; s < S; s++) want[1][s] = middle[1] - (plan.crouch ?? 0.03) + (plan.high?.(time(s)) ?? 0);
    const tip = Float64Array.from({ length: S }, (_, s) => plan.pitch?.(time(s)) ?? 0);
    /** How the ground lies where it is, and which way is out of it. */
    const tilt = Float64Array.from({ length: S }, (_, s) => plan.tilt?.(time(s)) ?? 0), out3 = [0, 1, 2].map((k) => Float64Array.from({ length: S }, (_, s) => (k === 1 ? Math.cos(tilt[s]) : Math.sin(tilt[s]) * (k ? Math.cos(yaw[s]) : Math.sin(yaw[s])))));

    // --- its footfalls: each where it stands under its own hip as it is half way through, unless it is told where ---
    const F = plan.stances.filter((f) => f.off > from && f.on < till).sort((a, b) => a.on - b.on).map((f) => {
        const l = L[f.leg], t = (f.on + f.off) / 2, a = at(yaw, t), x = l.tip[0] - middle[0] + ((f.aside ?? l.out ?? 0) * l.side), z = l.tip[2] - middle[2] + (f.ahead ?? l.ahead ?? 0), c = Math.cos(a), q = Math.sin(a);
        const p = f.at ?? [at(want[0], t) + c * x + q * z, at(want[2], t) - q * x + c * z], ground = (f.y ?? 0) + l.tip[1];
        if (f.up) { const on = f.at.map((v, k) => v + l.tip[1] * f.up[k]); return { ...f, go: () => on }; }
        if (!f.slides) return { ...f, go: () => [p[0], ground, p[1]] };
        // (It slides, stopping as it goes: from so far ahead of its hip as it lands to so far as it leaves.)
        const ends = [f.on, f.off].map((t, k) => { const a = at(yaw, t), c = Math.cos(a), q = Math.sin(a), z = l.tip[2] - middle[2] + f.slides[k]; return [at(want[0], t) + c * x + q * z, at(want[2], t) - q * x + c * z]; });
        return { ...f, go: (t) => { const u = clamp((t - f.on) / (f.off - f.on), 0, 1), g = 1 - (1 - u) ** 2.4; return [mix(ends[0][0], ends[1][0], g), ground, mix(ends[0][1], ends[1][1], g)]; } };
    });
    const byLeg = L.map((_, i) => F.filter((f) => f.leg === i));
    // --- its hips and its shoulders, each over their own feet: walking they go up over the foot that stands, and down as the next takes over; running they sink onto it, and are thrown up between. (plan.bob: how far, of its height, [walking, running]) ---
    const rocks = new Float64Array(S);
    if (plan.bob && !plan.tilt) {
        const tall = middle[1] - Math.min(...L.map((l) => l.tip[1])), ends = [false, true].map((fore) => {
            const feet = L.map((l, i) => i).filter((i) => !!L[i].fore === fore), b = new Float64Array(S); if (!feet.length) return null;
            const steps = feet.flatMap((i) => byLeg[i].map((f, k) => { const next = byLeg[i][k + 1], long = f.off - f.on, share = next ? long / (next.on - f.on) : 1, far = Math.hypot(at(want[0], f.off) - at(want[0], f.on), at(want[2], f.off) - at(want[2], f.on)) / tall, runs = 1 - smooth((share - 0.4) / 0.12); /* (Up from where it is carried, hardly down from it: what hangs low, a tail, would go into the ground.) */ return { level: mix(0.5, 0.85, runs), on: f.on, off: f.off, long, much: tall * smooth((far - 0.12) / 0.25) * mix(plan.bob[0], -plan.bob[1], runs), hop: runs > 0.5 }; })).sort((p, q) => p.on - q.on);
            for (let s = 0; s < S; s++) {
                const t = time(s); let on = null, most = 0; for (const f of steps) if (f.on <= t && t <= f.off) { const v = Math.sin(Math.PI * (t - f.on) / f.long); if (!on || v > most) { most = v; on = f; } }
                // (Off the ground for no longer than it stood: it is between two steps of a run, as high as it goes. Longer, it leapt, and goes as it is told.)
                if (!on) { const was = steps.findLast((f) => f.off < t), next = steps.find((f) => f.on > t); if (was?.hop && next && next.on - was.off < 1.5 * was.long) on = was; }
                if (on) b[s] = on.much * (most - on.level);
            }
            return evened(b, 0.02 * QUICK * RATE);
        }), long = Math.abs(L.find((l) => l.fore)?.tip[2] - L.find((l) => !l.fore)?.tip[2]) || Infinity, [h, f] = ends;
        for (let s = 0; s < S; s++) { want[1][s] += ((h?.[s] ?? f[s]) + (f?.[s] ?? h[s])) / 2; if (h && f) tip[s] += rocks[s] = (h[s] - f[s]) / long; }
    }
    // (Its tail and its neck do not rock with it: the one hangs, the other holds its head still.)
    const calm = [bones.findIndex((b) => /^tail/.test(b.name)), of[plan.neck?.[0]] ?? of.neck0 ?? of.head ?? -1];
    for (const [i, list] of byLeg.entries()) for (let k = 1; k < list.length; k++) if (list[k].on < list[k - 1].off + 0.04) said.push(`leg ${i} is put down again ${(list[k].on - list[k - 1].off).toFixed(2)} s after it leaves, at ${list[k].on.toFixed(2)}`);

    // --- what each foot pushes, so that it goes there: least squares over the shapes its push may have ---
    // (A short one swells and dies away; one that stands long may push anew at any time, quickest as it has landed and as it goes.)
    const shapes = [], place = [], first = [], over = [] /* (the last step it pushes at) */, footOf = [], kind = [], mine = [];
    for (const [i, f] of F.entries()) {
        const a = Math.max(0, Math.ceil((f.on - from) * RATE)), long = f.off - f.on, waves = []; mine.push([]);
        // (`short`: how long a stance may be and still be one swell. One that hops again at once presses hard twice, as it lands and as it goes, and hardly between: that wants less.)
        if (long < (plan.short ?? 1.5) * QUICK) for (let k = 1; k <= SHAPES; k++) waves.push([k - 1, (t) => Math.sin(Math.PI * k * (t - f.on) / long), long]);
        else { const half = [0]; for (let h = 0.06 * QUICK; half.at(-1) + h < long / 2; h = Math.min(0.5 * Math.sqrt(QUICK), h * 1.5)) half.push(half.at(-1) + h); const knots = [...half.map((t) => f.on + t), ...half.reverse().map((t) => f.off - t)]; for (let k = 1; k + 1 < knots.length; k++) { const [p, q, r] = [knots[k - 1], knots[k], knots[k + 1]]; if (r > from && p < till) waves.push([0, (t) => Math.max(0, t < q ? (t - p) / (q - p) : (r - t) / (r - q)), r - p]); } }
        for (const [k, wave, lasts] of waves) {
            const y = new Float64Array(S), p = new Float64Array(S); let v = 0, x = 0, begins = -1, ends = S;
            for (let s = a; s < S; s++) { const t = time(s); if (t >= f.off) break; y[s] = t > f.on ? G / 9.81 * wave(t) : 0; if (!y[s]) continue; if (begins < 0) begins = s; ends = s; }
            for (let s = Math.max(0, begins); s <= ends && s < S; s++) { v += y[s] * dt; x += v * dt; p[s] = x; } if (begins >= 0) runs(p, ends + 1, S, x + v * dt, v * dt);
            mine[i].push(shapes.length); shapes.push(y); place.push(p); over.push(ends); first.push(begins < 0 ? S : begins); footOf.push(i); kind.push([k, lasts]);
        }
    }
    const N = shapes.length, size = 3 * N + 8;
    const gy2 = (plan.gyration ?? 0.42) ** 2, every = plan.every ?? 3, C = want.map((w) => Float64Array.from(w)), accel = [0, 1, 2].map(() => new Float64Array(S)), pitch = Float64Array.from(tip), lowered = new Float64Array(S), pushes = F.map(() => [0, 1, 2].map(() => new Float64Array(S)));
    const out = [0, 1, 2].map((k) => { const a = new Float64Array(S), p = new Float64Array(S); let v = 0, x = 0; for (let s = 0; s < S; s++) { a[s] = (plan.push?.(time(s))[k] ?? 0) - (k === 1 ? G : 0); v += a[s] * dt; x += v * dt; p[s] = x; } return { a, p }; });
    // (What turns it that its feet do not: its wings. `tipping`: rad/s2.)
    const tipped = new Float64Array(S); if (plan.tipping) { let v = 0, x = 0; for (let s = 0; s < S; s++) { v += plan.tipping(time(s)) * dt; x += v * dt; tipped[s] = x; } }
    const GRIP = plan.grip ?? 1.1, about = C.map((v) => Float64Array.from(v));
    const held = F.map((f) => { const a = Math.max(0, Math.ceil(index(f.on))), b = Math.min(S, Math.max(a + 1, Math.ceil(index(f.off)))), of3 = () => [0, 1, 2].map(() => new Float64Array(b - a)); return { a, b, r: of3(), z: of3(), u: of3(), up: f.up, cling: f.cling ?? 0 }; });
    // (How many steps on its way is looked at next: six times at least in the shortest push about then, seldom where it stands.)
    const gap = new Int32Array(S).fill(every); if (plan.seldom) { gap.fill(plan.seldom); for (const f of F) for (const e of [f.on, f.off]) for (let s = Math.max(0, Math.floor(index(e) - 0.6 * QUICK * RATE)); s <= Math.min(S - 1, index(e) + 0.6 * QUICK * RATE); s++) gap[s] = Math.min(gap[s], Math.abs(time(s) - e) < 0.2 * QUICK ? 2 : every); for (const f of F) if (f.off - f.on < 0.4) for (let s = Math.max(0, Math.floor(index(f.on) - plan.seldom)); s <= Math.min(S - 1, index(f.off) + plan.seldom); s++) gap[s] = Math.min(gap[s], every, Math.max(1, Math.floor((f.off - f.on) * RATE / 6))); }
    const weigh = { path: plan.keep ?? 6, high: 60, tip: 4, push: 0.004, shape: 0.012, aside: 0.01, hold: 0.001 * (9.81 / G) ** 2, ...plan.weigh };
    function solve(sweeps, stiffer) {
        // (Never down at all, there is nothing to work out: it goes the way it is told, on its wings.)
        // (Nor of one so small that its weight hardly rules it, plan.light.)
        if (!F.length || plan.light) {
            for (let k = 0; k < 3; k++) { for (let s = 0; s < S; s++) C[k][s] = about[k][s] = want[k][s] - lowered[s] * out3[k][s]; const a = evened(Float64Array.from({ length: S }, (_, s) => { const i = Math.max(1, Math.min(S - 2, s)); return (C[k][i - 1] - 2 * C[k][i] + C[k][i + 1]) / (dt * dt); }), 0.03 * QUICK * RATE); accel[k].set(a); }
            pitch.set(tip); return [0, 0, 0];
        }
        // (Loosely kept to at first, so that it finds its way; then more and more.)
        if (stiffer !== 1) { weigh.hold *= stiffer; for (const h of held) for (const u of h.u) for (let s = 0; s < u.length; s++) u[s] /= stiffer; }
        const Q = new Squares(size), start = (k) => 3 * N + 2 * k, each = (k) => [...Array.from({ length: N }, (_, j) => N * k + j), start(k), start(k) + 1];
        // (How its feet's pushes turn it: those shapes times how far each foot is from its middle, gone over twice.)
        const turn = Array.from({ length: 3 * N }, () => new Float64Array(S));
        for (let j = 0; j < N; j++) {
            const f = F[footOf[j]], y = shapes[j], vel = [0, 0, 0], pos = [0, 0, 0], end = Math.min(S, over[j] + 1);
            for (let s = first[j]; s < end; s++) {
                if (y[s]) { const p = f.go(time(s)), c = Math.cos(yaw[s]), q = Math.sin(yaw[s]), ahead = (p[0] - about[0][s]) * q + (p[2] - about[2][s]) * c, under = p[1] - about[1][s]; vel[0] += y[s] * under * q / gy2 * dt; vel[1] -= y[s] * ahead / gy2 * dt; vel[2] += y[s] * under * c / gy2 * dt; }
                for (let k = 0; k < 3; k++) { pos[k] += vel[k] * dt; turn[N * k + j][s] = pos[k]; }
            }
            for (let k = 0; k < 3; k++) runs(turn[N * k + j], end, S, pos[k] + vel[k] * dt, vel[k] * dt);
        }
        const at = [], weighs = { path: [], high: [], tip: [] };
        for (let s = 0; s < S; s += gap[s]) {
            const much = gap[s] / every, any = F.some((f) => f.on <= time(s) && f.off >= time(s));
            // (Long in the air it is kept to its way only loosely: its wings put right there what would otherwise be asked of its feet as it left.)
            const aloft = plan.airy === false || any || F.some((f) => f.on <= time(s) + 1.2 && f.off >= time(s) - 1.2) ? 1 : 0.05;
            at.push(s); weighs.path.push(much * aloft * weigh.path); weighs.high.push(much * aloft * (any ? weigh.high : weigh.fall ?? 0.2)); weighs.tip.push(much * weigh.tip * (plan.firm?.(time(s)) ?? 1));
        }
        const seen = new Moments(at, at.map((s) => time(s) - from)), goes = [...place.map((y, j) => seen.shape(y, first[j], over[j])), ...seen.line()], wanted = (k) => at.map((s) => want[k][s] - lowered[s] * out3[k][s] - out[k].p[s]), level = seen.common(goes, weighs.path);
        for (const k of [0, 2]) Q.add(each(k), level, seen.against(goes, weighs.path, wanted(k))); Q.add(each(1), seen.common(goes, weighs.high), seen.against(goes, weighs.high, wanted(1)));
        const turns = [...turn.map((y, i) => seen.shape(y, first[i % N], over[i % N])), ...seen.line()]; Q.add([...Array.from({ length: 3 * N }, (_, i) => i), start(3), start(3) + 1], seen.common(turns, weighs.tip), seen.against(turns, weighs.tip, at.map((s) => tip[s] - tipped[s])));
        for (let j = 0; j < N; j++) { const [k, lasts] = kind[j], long = lasts * RATE / every; for (const a of [0, 1, 2]) Q.small(N * a + j, long * (a === 1 ? (k ? weigh.shape : weigh.push) : weigh.aside * (k ? 2 : 1)) / 4); }
        for (let k = 0; k < 8; k++) Q.small(3 * N + k, 1e-9);
        // (A foot only pushes, and grips no more than it is pressed: each step's push is kept within that cone. Two answers are drawn together, the one
        // that goes best and the nearest one that keeps to its cones, over and over (ADMM); what is costly, the factoring, is done once.)
        for (const [i, h] of held.entries()) for (const j of mine[i]) for (const k of mine[i]) if (k <= j) { const v = weigh.hold * along(shapes[j], shapes[k], 0, Math.max(h.a, first[j], first[k]), Math.min(h.b, over[j] + 1, over[k] + 1)); for (let a = 0; a < 3; a++) Q.A[size * (N * a + j) + N * a + k] += v; }
        Q.factor(); let x;
        for (let sweep = 0; sweep < sweeps; sweep++) {
            const b = Float64Array.from(Q.b);
            for (const [i, h] of held.entries()) for (let a = 0; a < 3; a++) { const r = h.r[a], z = h.z[a], u = h.u[a]; for (let s = 0; s < r.length; s++) r[s] = z[s] - u[s]; for (const j of mine[i]) b[N * a + j] += weigh.hold * along(shapes[j], r, h.a, Math.max(h.a, first[j]), Math.min(h.b, over[j] + 1)); }
            x = Q.solve(b);
            for (const [i, h] of held.entries()) { for (let a = 0; a < 3; a++) { h.r[a].fill(0); for (const j of mine[i]) gives(h.r[a], h.a, shapes[j], x[N * a + j], Math.max(h.a, first[j]), Math.min(h.b, over[j] + 1)); } coned(h, GRIP); }
        }
        for (const [i, h] of held.entries()) for (let a = 0; a < 3; a++) pushes[i][a].set(h.r[a], h.a);
        for (let k = 0; k < 3; k++) {
            const c = C[k], a = accel[k]; runs(c, 0, S, x[start(k)], x[start(k) + 1] * dt); gives(c, 0, out[k].p, 1, 0, S); a.set(out[k].a);
            for (let j = 0; j < N; j++) { const v = x[N * k + j]; gives(c, 0, place[j], v, first[j], S); gives(a, 0, shapes[j], v, first[j], Math.min(S, over[j] + 1)); }
        }
        runs(pitch, 0, S, x[start(3)], x[start(3) + 1] * dt); gives(pitch, 0, tipped, 1, 0, S); for (const [i, y] of turn.entries()) gives(pitch, 0, y, x[i], first[i % N], S);
        for (let k = 0; k < 3; k++) for (let s = 0; s < S; s++) about[k][s] += 0.75 * (C[k][s] - about[k][s]);
        return gripped();
    }
    function gripped() { let worst = [0, 0, 0]; for (const [i, h] of held.entries()) for (let s = 0; s < h.r[0].length; s++) { const n = h.up, e = n ? h.r[0][s] * n[0] + h.r[1][s] * n[1] + h.r[2][s] * n[2] : 0, over = n ? Math.hypot(...n.map((v, k) => h.r[k][s] - e * v)) - GRIP * Math.max(0, e + h.cling) : Math.hypot(h.r[0][s], h.r[2][s]) - GRIP * Math.max(0, h.r[1][s]); if (over > worst[0]) worst = [over, time(h.a + s), F[i].leg]; } return worst; }

    // --- how each leg folds (gait.js's way): its 2nd and 3rd joints together, as one number ---
    const chain = L.map((l) => {
        const n = (l.joints ?? 4) - 1, d = Array.from({ length: n }, (_, k) => sub(bones[l.bone + k + 1].at, bones[l.bone + k].at)), bend = l.bend, hold = l.hold ?? bend, folds = new Map();
        const reach = (q, w) => { let y = d[0][1], z = d[0][2], a = 0; for (let k = 1; k < n; k++) { a += (w[k - 1] ?? 0) * q; y += Math.cos(a) * d[k][1] - Math.sin(a) * d[k][2]; z += Math.sin(a) * d[k][1] + Math.cos(a) * d[k][2]; } return [y, z]; };
        const fold = (air) => { const key = Math.round(200 * air); let f = folds.get(key); if (!f) { const w = bend.map((b, k) => mix(hold[k], b, key / 200)); let least = 0, full = 0; for (let q = -1.2; q <= 0.6; q += 0.005) { const v = Math.hypot(...reach(q, w)); if (v > full) { full = v; least = q; } } let most = least, tight = full; for (let q = least; q <= 3; q += 0.01) { const v = Math.hypot(...reach(q, w)); if (v < tight) { tight = v; most = q; } else if (v > tight + 0.02 * full) break; } folds.set(key, f = { w, least, full, most, tight }); } return f; };
        return { n, d, reach, fold, x: d.reduce((s, v) => s + v[0], 0) };
    });

    // --- where each foot is, and how it is turned, all along: local (about its middle, as it heads) ---
    const local = (p, s) => { const c = Math.cos(yaw[s]), q = Math.sin(yaw[s]), x = p[0] - C[0][s], z = p[2] - C[2][s], g = q * x + c * z; if (!tilt[s]) return [c * x - q * z, p[1], g]; const y = p[1] - C[1][s], e = Math.cos(tilt[s]), f = Math.sin(tilt[s]); return [c * x - q * z, e * y + f * g + C[1][s], e * g - f * y]; };
    let lean = null;
    /** Where a leg is carried in the air; and how fast a foot that stands is left behind, as the body has it. */
    /** (It goes over with its trunk as that leans: in a steep turn its feet would else be carried through its breast. How it leans is known from the round before.) */
    const carried = (l, s) => { const at = bones[l.bone].at, f = plan.air(time(s)).feet[l.fore ? 1 : 0], o = typeof f === 'function' ? f(l.side) : f /* (each side may go its own way) */, x = at[0] - middle[0] + o[0] * l.side, y = at[1] - middle[1] + o[1], a = lean?.[s] ?? 0, c = Math.cos(a), q = Math.sin(a); const low = plan.roll ? Math.max(0, l.tip[1] - q * x - c * y - C[1][s]) : 0;
        // (The leg it turns over on comes to lie on the ground: moved out of it along its own side to side, and so as far from its hip as it was. Straight up, it would go into its belly; and past its own middle, through to its other side.)
        return [c * x - q * y + (low ? c * smooth((Math.abs(q) - 0.15) / 0.35) * Math.sign(q) * Math.min(low / (Math.abs(q) || 1), Math.max(0, -x * Math.sign(q))) : 0), q * x + c * y + C[1][s] + low, at[2] - middle[2] + o[2]]; };
    const left = (f, t, s) => { const a = Math.max(0, s - 1), b = Math.min(S - 1, s + 1); return -(local(f.go(t), b)[2] - local(f.go(t), a)[2]) / ((b - a) * dt); };
    const foot = L.map(() => []);
    function feet() {
        for (const [i, l] of L.entries()) {
            const list = byLeg[i], toe = l.toe ?? [-0.15, 0.1, 0.75, 1.3], rows = [], phi = new Float64Array(S);
            for (let s = 0; s < S; s++) {
                const t = time(s); let k = list.findIndex((f) => f.off >= t); if (k < 0) k = list.length;
                const f = list[k], b = list[k - 1];
                // (A foot that stays down a long while comes down, lies flat, and is rolled off at the last, as quickly as in a stride: it does not go up on its toes all the while it is stood on.)
                if (f && f.on <= t) { const long = Math.min(f.off - f.on, (plan.short ?? 1.5) * QUICK), u = Math.max(Math.min(0.45, (t - f.on) / long), 1 - (f.off - t) / long), e = f.toe ?? toe, flat = f.toe ? 1 : 1 - smooth(clamp(2 * Math.min((t - f.on) / long - 0.45, (f.off - t) / long - 0.55), 0, 1)); phi[s] = flat * (u < 0.45 ? mix(e[0], e[1], smooth(u / 0.45)) : mix(e[1], e[2], smooth((u - 0.45) / 0.55))) + (f.lies ?? 0) - tilt[s]; rows.push({ p: local(f.go(t), s), air: 0, down: f, u }); continue; }
                if (!f && !b && plan.air) { const fly = plan.air(t); rows.push({ p: carried(l, s), palm: l.fore && fly.palm ? fly.palm : null, hung: fly.hangs ? [fly.hangs, fly.nose] : null, kneel: l.fore && fly.kneel ? { ...fly.kneel, share: 1 } : null, air: 1, down: null, q: 0.5 }); phi[s] = fly.toe[l.fore ? 1 : 0]; continue; }   // (Never down at all.)
                if ((!f || !b) && (!plan.air || !(f || b))) { rows.push(null); continue; }
                if (!f || !b) {
                    // (Off its last footing, or toward its first: from there, or to it, as it is carried.)
                    const e = b ?? f, at = b ? b.off : f.on, se = Math.round(index(at)), g = smooth(Math.abs(t - at) / (plan.air(t).over ?? (b ? 0.45 : 0.6))), p = local(e.go(at), se), to = carried(l, s), tz = e.toe ?? toe; p[1] += C[1][s] - C[1][se];
                    const fly = plan.air(t); rows.push({ p: p.map((v, k) => mix(v, to[k], g)), palm: l.fore && fly.palm ? { ...fly.palm, share: g * fly.palm.share } : null, hung: fly.hangs ? [g * fly.hangs, fly.nose] : null, kneel: l.fore && fly.kneel ? { ...fly.kneel, share: g } : null, air: g, down: null, q: 0.5 }); phi[s] = mix((b ? tz[2] : tz[0]) + (e.lies ?? 0) - tilt[s], fly.toe[l.fore ? 1 : 0], g); continue;
                }
                const q = (t - b.off) / (f.on - b.off), q2 = q * q, q3 = q2 * q, long = f.on - b.off, sa = Math.round(index(b.off)), sb = Math.round(index(f.on)), A = local(b.go(b.off), sa), B = local(f.go(f.on), sb), e = { ...l, ...(b.after ?? {}) }, va = plan.tilt ? left(b, b.off, sa) : pace(b.off), vb = plan.tilt ? left(f, f.on, sb) : pace(f.on), steep = Math.sin(tilt[s]) ** 2;
                const z = (2 * q3 - 3 * q2 + 1) * A[2] - (q3 - 2 * q2 + q) * long * va * e.follow + (3 * q2 - 2 * q3) * B[2] - (q3 - q2) * long * vb * e.early, x = mix(A[0], B[0], smooth(q)) + (e.swing ?? 0) * l.side * Math.sin(Math.PI * q) ** 2;
                const p = q ** (Math.log(0.5) / Math.log(e.peak)), rise = C[1][s] - mix(C[1][sa], C[1][sb], q), y = mix(A[1], B[1], smooth(q)) + e.lift * (4 * p * (1 - p)) ** e.round + (e.with ?? 1) * rise * smooth(4 * q) * smooth(4 * (1 - q));
                const T = b.toe ?? toe, U = f.toe ?? toe; phi[s] = q < 0.28 ? mix(T[2], T[3], smooth(q / 0.28)) : mix(T[3], U[0], smooth((q - 0.28) / 0.57));
                // (Up a wall it is how far it is out from that, not how high, that goes evenly.)
                let p3 = [x, plan.tilt ? y + steep * rise * (1 - (e.with ?? 1) * smooth(4 * q) * smooth(4 * (1 - q))) : Math.max(y, l.tip[1]), z]; phi[s] += mix(b.lies ?? 0, f.lies ?? 0, smooth(q)) - tilt[s];
                let palm = null, hung = null, kneel = null; const fly = plan.air?.(t); if (fly?.share) { const W = fly.over ?? 0.45, g = fly.share * smooth((t - b.off) / W) * smooth((f.on - t) / W), to = carried(l, s); p3 = p3.map((v, k) => mix(v, to[k], g)); phi[s] = mix(phi[s], fly.toe[l.fore ? 1 : 0], g); if (l.fore && fly.palm) palm = { ...fly.palm, share: g * fly.palm.share }; if (fly.hangs) hung = [g * fly.hangs, fly.nose]; if (l.fore && fly.kneel) kneel = { ...fly.kneel, share: g }; }
                // (How far it is folded as one that is carried: it goes there and back over `folds` of its step, and in a hop too short for that, only as far as it has time to.)
                const over = e.folds ?? 0.3; rows.push({ p: p3, palm, hung, kneel, air: smooth(q / over) * smooth((1 - q) / over) * Math.min(1, long / (0.15 * QUICK)) ** 2, down: null, q });
            }
            // (Before its first footfall and after its last: as it was nearest to it.)
            let near = rows.find(Boolean); for (let s = 0; s < S; s++) { if (rows[s]) near = rows[s]; else rows[s] = near; }
            // Lifted over what it goes over.
            for (const o of plan.over ?? []) {
                const need = new Float64Array(S);
                for (let s = 0; s < S; s++) if (!rows[s].down) { const c = Math.cos(yaw[s]), q = Math.sin(yaw[s]), p = rows[s].p, x = C[0][s] + c * p[0] + q * p[2] - o.at[0], z = C[2][s] - q * p[0] + c * p[2] - o.at[2], far = Math.abs(x * o.along[1] - z * o.along[0]), clear = o.r + 0.1; if (far < clear) need[s] = Math.max(0, o.at[1] + Math.sqrt(clear * clear - far * far) - p[1]); }
                const most = Math.max(...need); if (most <= 0) continue;
                const lifted = new Float64Array(S); for (let s = 0; s < S; s++) if (need[s]) for (let d = -30; d <= 30; d++) if (rows[s + d] && !rows[s + d].down) lifted[s + d] = Math.max(lifted[s + d], need[s] * Math.cos(Math.PI * d / 62) ** 2);
                const soft = evened(lifted, 3); for (let s = 0; s < S; s++) if (!rows[s].down) { const g = smooth(8 * Math.min(rows[s].q ?? 0, 1 - (rows[s].q ?? 0))); rows[s].p[1] += g * soft[s]; }
            }
            foot[i] = { rows, phi: evened(phi, 0.008 * QUICK * RATE) };
        }
    }

    // --- its pose at each step ---
    const spine = plan.spine ?? 1, back = plan.back ?? {}, neck = (plan.neck ?? []).map((b) => of[b]), head = of.head, under = (root) => bones.map((_, i) => i).filter((i) => { for (let k = i; k > 0; k = bones[k].parent) if (k === root) return true; return false; }), necks = neck.length ? under(neck[0]) : [];
    let gather, curl, headAt = null, eased = null, aside = null;
    /** What its feet's places ask of its back, and its turn of its lean. */
    function trunkWays() {
        const hind = L.map((l, i) => i).filter((i) => !L[i].fore), fore = L.map((l, i) => i).filter((i) => L[i].fore), off = (set, s) => set.reduce((v, i) => v + foot[i].rows[s].p[2] - (L[i].tip[2] - middle[2]), 0) / set.length;
        gather = evened(Float64Array.from({ length: S }, (_, s) => Math.tanh((off(hind, s) - off(fore, s)) / 0.75)), 0.025 * QUICK * RATE);
        const side = evened(Float64Array.from({ length: S }, (_, s) => Math.cos(yaw[s]) * accel[0][s] - Math.sin(yaw[s]) * accel[2][s]), 0.09 * QUICK * RATE), up = evened(accel[1].map((a) => a + G), 0.12 * QUICK * RATE);
        lean = side.map((a, s) => -Math.atan2(a * (plan.lean ?? 0.8), Math.max(0.5 * G, up[s])));
        lean = evened(lean, 0.05 * QUICK * RATE); if (plan.roll) lean = lean.map((a, s) => a + plan.roll(time(s)));
        curl = (s, ahead) => at(yaw, time(s) + ahead) - yaw[s];
    }
    let folds = null;
    function pose(s, last = false) {
        const t = time(s), M = new Array(nb), P = new Array(nb), e = gather[s] * spine, also = plan.also?.(t, { gather: e, pitch: pitch[s], s }) ?? {}, raw = new Array(nb), LAG = plan.lag ?? 0.09;
        // (Round a bend its haunches are still where it was heading, its chest and neck where it will.)
        const turnOf = { pelvis: curl(s, -LAG), loin: -curl(s, -LAG) * 0.5, chest: -curl(s, -LAG) * 0.5 + curl(s, LAG) };
        for (const [k, b] of neck.entries()) turnOf[bones[b].name] = (curl(s, LAG + (k + 1) * (plan.ahead ?? 0.06)) - curl(s, LAG + k * (plan.ahead ?? 0.06)));
        // (Its head put to a place in the world, by as much as `share`: its neck turned to it, then bent.)
        const aim = plan.headTo?.(t), to = aim && local(aim.at, s); if (aim) { const z0 = bones[neck[0]].at[2] - middle[2], side = aim.share * Math.atan2(to[0], Math.max(0.3, to[2] - z0)) / neck.length; for (const b of neck) turnOf[bones[b].name] = turnOf[bones[b].name] * (1 - aim.share) + side; }
        for (let i = 0; i < nb; i++) {
            if (own.has(i)) continue;
            const n = bones[i].name, b = back[n] ?? [0, 0], v = also[n] ?? [0, 0, 0], q = bones[i].parent, m = mul(ry((turnOf[n] ?? 0) + v[1]), mul(rx(b[0] + b[1] * e + v[0] - (i === calm[0] || i === calm[1] ? rocks[s] : 0)), rz(v[2])));
            if (i === 0) { M[i] = mul(rz(lean[s]), mul(rx(pitch[s] - tilt[s]), m)); P[i] = [0, 0, 0]; } else { M[i] = mul(M[q], m); P[i] = add(P[q], app(M[q], sub(bones[i].at, bones[q].at))); }
        }
        const mid = [0, 1, 2].map((k) => trunk.reduce((v, b) => v + P[b][k], 0) / trunk.length), go = [-mid[0], C[1][s] - mid[1], -mid[2]];
        for (let i = 0; i < nb; i++) if (P[i]) P[i] = add(P[i], go);
        if (head !== undefined && neck.length) raw[0] = { p: P[head], x: Math.atan2(M[head][7], M[head][8]), m: M[head] };
        if (headAt) {
            // Its neck bends (least squares) to put its head where it would be steady, and its head is kept level.
            const joint = [...neck, head], p0 = P[neck[0]], n = neck.length, seg = neck.map((b, i) => sub(P[joint[i + 1]], P[b])), long = seg.reduce((v, d) => v + Math.hypot(d[1], d[2]), 0), go = [mix(P[head][1], headAt.y[s], plan.hold[0]), mix(P[head][2], headAt.z[s], plan.hold[1])], there = aim ? [mix(go[0], to[1], aim.share), mix(go[1], to[2], aim.share)] : go, x = new Array(n).fill(0), soft = plan.stiff ?? 0.04, meant = there.slice(), full = long * 0.985, away = Math.hypot(meant[0] - p0[1], meant[1] - p0[2]);
            if (aim && away > full) for (const e of [0, 1]) meant[e] = p0[e + 1] + (meant[e] - p0[e + 1]) * full / away;
            // (Held to a place: what its softness leaves over is asked for again, till it is there.)
            for (let round = 0; round < (aim ? 16 : 6); round++) {
                if (aim && round && round % 4 === 0) { let y = p0[1], z = p0[2], a = 0; for (let i = 0; i < n; i++) { a += x[i]; const c = Math.cos(a), q = Math.sin(a); y += c * seg[i][1] - q * seg[i][2]; z += q * seg[i][1] + c * seg[i][2]; } there[0] += 0.8 * aim.share * (meant[0] - y); there[1] += 0.8 * aim.share * (meant[1] - z); }
                let y = p0[1], z = p0[2], a = 0; const r = [];
                for (let i = 0; i < n; i++) { a += x[i]; r.push([y, z]); const c = Math.cos(a), q = Math.sin(a); y += c * seg[i][1] - q * seg[i][2]; z += q * seg[i][1] + c * seg[i][2]; }
                const J = r.map(([u, v]) => [-(z - v), y - u]), E = [there[0] - y, there[1] - z], A = J.map((a, i) => [...J.map((b, j) => (a[0] * b[0] + a[1] * b[1]) / (long * long) + (i === j ? soft : 0)), (a[0] * E[0] + a[1] * E[1]) / (long * long) - soft * x[i]]);
                for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k]; }
                for (let i = n - 1; i >= 0; i--) { let d = A[i][n]; for (let j = i + 1; j < n; j++) d -= A[i][j] * A[j][n]; A[i][n] = d / A[i][i]; } for (let i = 0; i < n; i++) x[i] += A[i][n];
            }
            const was = M.slice(), far = P.slice();
            // (The last of it, sideways too, is spread along its neck.)
            const rest = () => { const e = sub(to, P[head]), l = Math.hypot(...e), k = aim.share * Math.min(1, 0.06 / (l || 1)); return e.map((v) => v * k); };
            const spreadOut = () => { const e = rest(); for (const i of necks) { const k = neck.indexOf(i), g = k >= 0 ? k / n : 1; P[i] = P[i].map((v, a) => v + g * e[a]); } };
            for (const i of necks) {
                const q = bones[i].parent, k = neck.indexOf(i), mine = mul(flip(was[q]), was[i]);
                if (i !== neck[0]) P[i] = add(P[q], app(mul(M[q], flip(was[q])), sub(far[i], far[q])));
                if (i === head) { const k = aim?.share ?? 0, level = mix(headAt.x[s] + (plan.nose?.(t) ?? 0), aim?.nose ?? 0, k), y = mix(curl(s, LAG + (plan.look ?? 0.2)) + (also.gaze?.[1] ?? 0), (aim?.yaw ?? 0) - yaw[s], k); M[i] = part2(mul(M[q], mine), mul(mul(ry(y), rz(k * (aim?.wring ?? 0))), mul(rx(level), rz(mix(0.4 * lean[s], aim?.roll ?? 0, k)))), mix(plan.level, 1, k)); } else M[i] = k >= 0 ? mul(rx(x[k]), mul(M[q], mine)) : mul(M[q], mine);
            }
            if (aim) spreadOut();
            // (Drawn in, as a tortoise's: each of its neck's bones back toward the first one's root, the head by all of it.)
            const drawn = plan.draws?.(t); if (drawn) { const root = M[bones[neck[0]].parent]; for (const i of necks) { const k = neck.indexOf(i), g = k >= 0 ? (k + 1) / (n + 1) : 1; P[i] = add(P[i], app(root, drawn.slice(0, 3).map((v) => g * v))); if (k >= 0 && drawn[3]) { const thin = 1 - drawn[3]; M[i] = M[i].map((v, e) => (e % 3 < 2 ? thin * v : v)); } } } // (Its fourth: how much thinner its neck is then. Its skin goes in under itself, and as thick as it was it would lie in itself.)
        }
        let short = 0, leg = -1; const solved = [], tips = [];
        for (const [i, l] of L.entries()) {
            const c = chain[i], { rows, phi: turned } = foot[i], r = rows[s], bent = c.fold(r.air), p = bones[l.bone].parent, bows = r.kneel?.share ?? 0, phi = turned[s] + 4.4 * bows * (1 - bows) /* (its hoof folded back as its shank swings through under it, to its knees or off them) */, off = sub(l.tip, bones[l.bone + c.n].at);
            let to = aside && r.palm ? add(r.p, aside[i][s]) : r.p, hip = add(P[p], app(M[p], sub(bones[l.bone].at, bones[p].at))), roll = 0, T;
            // (In the air it hangs from its hip, and goes where that goes: each beat of its wings heaves its hips, and a folded leg whose foot was held where it is under its middle would make up for that with all its joints.)
            if (r.hung) { const [g, p] = r.hung, at = bones[l.bone].at, y0 = at[1] - middle[1], z0 = at[2] - middle[2], x = at[0] - middle[0], y = Math.cos(p) * y0 - Math.sin(p) * z0, z = Math.sin(p) * y0 + Math.cos(p) * z0, c = Math.cos(lean[s]), q = Math.sin(lean[s]); to = add(to, sub(hip, [c * x - q * y, q * x + c * y + C[1][s], z]).map((v) => v * g)); }
            hip = add(hip, [0, 0, (l.slide ?? 0) * Math.tanh((to[2] - hip[2]) / bent.full * 1.6)]);
            // (A paw that is used as a hand: its toes and its palm the ways they are told, as much as they are.)
            const paw = r.palm?.share > 1e-3 ? r.palm : null, told = paw && framed([paw.f[0] * l.side, paw.f[1], paw.f[2]], [paw.n[0] * l.side, paw.n[1], paw.n[2]]), footed = (R) => (paw ? part2(mul(R, rx(phi)), told, paw.share) : mul(R, rx(phi)));
            for (let k = 0; k < 3; k++) { T = sub(sub(to, app(footed(rz(roll)), off)), hip); roll = Math.atan2(T[1], T[0]) - Math.atan2(-Math.sqrt(Math.max(1e-9, T[0] ** 2 + T[1] ** 2 - c.x ** 2)), c.x); }
            // (One that reaches with its fores, plan.arms, up past its shoulders too: the limb's plane goes round to where it must by the shortest way. Rolled, as one that hangs, it would go half round as the paw passes the shoulder.)
            let R = rz(roll); if (plan.arms && l.fore) for (let k = 0; k < 4; k++) { T = sub(sub(to, app(footed(R), off)), hip); const flat = Math.hypot(T[1], T[2]) || 1e-6, g = Math.sqrt(Math.max(1e-9, T[0] ** 2 + flat ** 2 - c.x ** 2)) / flat; R = swung([c.x, g * T[1], g * T[2]], T); }
            const v = app(flip(R), T); let far = Math.hypot(v[1], v[2]);
            { const e = far / bent.full; if (e > 0.9) far = mix(far, bent.full * (0.9 + 0.095 * Math.tanh((e - 0.9) / 0.095)), smooth(1.2 * r.air)); }
            // (Nor is it folded to its end in the air: flesh lies on flesh before that. It comes up softly against how near it goes; but not so that its foot, let out, would be in the ground.)
            { const near = (plan.near ?? NEAR) * (bent.full - bent.tight), d = far - bent.tight; if (d < 2 * near) { const by = mix(far, bent.tight + near + Math.max(0, d) ** 2 / (4 * near), smooth(1.2 * r.air)) - far, room = Math.max(0, to[1] - l.tip[1]) * far / Math.max(0.2 * far, -v[1]); far += by > 0 && room < 1 ? room * (1 - Math.exp(-by / Math.max(1e-6, room))) : by; } }
            let q = bent.least;
            if (far < bent.full) { let a = bent.least, b = bent.most; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (Math.hypot(...c.reach(m, bent.w)) > far) a = m; else b = m; } q = (a + b) / 2; } else if (r.down && far - bent.full > short) { short = far - bent.full; leg = i; }
            const u = c.reach(q, bent.w); let a = Math.atan2(v[2], v[1]) - Math.atan2(u[1], u[0]);
            if (eased) { a = eased[i].a[s]; q = eased[i].q[s]; }
            // (On its knees: its elbow and its wrist each bent as they must be for its wrist to be on the ground, which its joints folding all together cannot do.)
            const kneels = r.kneel?.share > 1e-3 && c.n === 3 ? knelt(c.d, r.kneel, hip, bones[l.bone].at[2] - middle[2], v) : null, bends = (a, k) => {
                // (From the one to the other by the way beneath and behind, never round before it: no part of a foreleg points up and forward.)
                if (!kneels) return a; const made = Math.atan2(c.d[k][2], c.d[k][1]) - 0.8, way = (q) => { const w = (q + made) / (2 * Math.PI); return 2 * Math.PI * (w - Math.floor(w)); }; a = mix(way(a), way(kneels[k]), k < 2 ? r.kneel.share : smooth(2.2 * r.kneel.share) /* (its shank first back, while it is high enough, and last down again) */) - made; if (k < 2) return a;
                // (Half way there, its shank and its hoof would go through the ground: they swing back over it.)
                const [, y, z] = c.d[2], long = Math.hypot(y, z), room = clamp((P[l.bone + 2][1] - 0.25 * r.kneel.up + Math.min(0, app(footed(R), off)[1])) / long, -1, 1), w = a + Math.atan2(z, y); return Math.cos(w) < -room ? mix(a, 2 * Math.PI - Math.acos(-room) - Math.atan2(z, y) + 2 * Math.PI * Math.floor(w / (2 * Math.PI)), smooth(4 * r.kneel.share)) : a;
            };
            // (Its knee out from its belly, its foot where it was: the whole leg turned about the line between its hip and its fetlock.)
            const splay = l.fore ? 0 : plan.splay?.(t) ?? 0, Q = splay > 1e-3 ? mul(turnAbout(T.map((v) => v / Math.hypot(...T)), -splay * l.side), R) : R;
            solved.push([a, q]); P[l.bone] = hip; const sole = l.heel !== undefined && c.n === 3 && !kneels ? heeled(c.d, v, a + (bent.w[0] + bent.w[1]) * q, l.heel + 1.6 * smooth(clamp((far / bent.full - 0.7) / 0.28, 0, 1))) : null; M[l.bone] = mul(Q, rx(sole ? sole[0] : bends(a, 0)));
            for (let k = 1; k <= c.n; k++) { P[l.bone + k] = add(P[l.bone + k - 1], app(M[l.bone + k - 1], c.d[k - 1])); a += (bent.w[k - 1] ?? 0) * q; M[l.bone + k] = k === c.n ? footed(R) : mul(Q, rx(sole ? sole[k] : bends(a, k))); }
            // (And its forearm turns over with it, as much the more the nearer its paw.)
            if (paw) for (const [k, much] of [[c.n - 1, 0.65], [c.n - 2, 0.35]]) { const b = l.bone + k, u = c.d[k].map((v) => v / Math.hypot(...c.d[k])); M[b] = mul(M[b], turnAbout(u, much * twistOf(mul(flip(M[b]), M[l.bone + c.n]), u))); }
            tips.push(add(P[l.bone + c.n], app(M[l.bone + c.n], off)));
        }
        // (A trunk: its end goes to a place as much as it is told to, every joint of it giving a little, and never into the ground. plan.reaches: { bones, tip (as it was made), floor, to?(t) -> [x, y, z, share] }.)
        if (last && plan.reaches) {
            const { bones: list, tip, floor, to } = plan.reaches, ids = list.map((n) => of[n]), end = ids.at(-1); let e = add(P[end], app(M[end], sub(tip, bones[end].at))); const goal = e.slice(), g = to?.(time(s));
            if (g && g[3] > 1e-3) { const w = local(g, s); for (let k = 0; k < 3; k++) goal[k] += (w[k] - goal[k]) * g[3]; } { const d = goal[1] - floor, r = 0.03; goal[1] = floor + (d > 2 * r ? d : d < -2 * r ? 0 : (d + 2 * r) ** 2 / (8 * r)); }   // (it comes to the floor softly)
            // (Its folds as they were found, evened over time: one that is nearly where it goes already can fold in many ways, and would change its mind at every step.)
            if (folds) { ids.forEach((i, k) => { const p = bones[i].parent; P[i] = add(P[p], app(M[p], sub(bones[i].at, bones[p].at))); M[i] = mul(M[p], folds[s][k]); }); e = add(P[end], app(M[end], sub(tip, bones[end].at))); }
            for (let round = 0; round < (folds ? 3 : 14) && Math.hypot(...sub(goal, e)) > 5e-4; round++) for (let k = ids.length - 1; k >= 0; k--) {
                const R0 = swung(sub(e, P[ids[k]]), sub(goal, P[ids[k]])), R = part(R0, 0.45); for (let j = k; j < ids.length; j++) { if (j > k) P[ids[j]] = add(P[ids[k]], app(R, sub(P[ids[j]], P[ids[k]]))); M[ids[j]] = mul(R, M[ids[j]]); } e = add(P[ids[k]], app(R, sub(e, P[ids[k]])));
            }
        }
        return { M, P, short, leg, solved, raw: raw[0], tips };
    }

    // --- round and round: its path, its feet, and how low it must go for them to reach ---
    let worst = [0, 0, 0], short = [0, 0, -1]; const spent = [0, 0];
    for (let round = 0; round < (plan.rounds ?? 8); round++) {
        const t0 = Date.now(); worst = solve(round < (plan.rounds ?? 8) - 1 ? plan.sweeps?.[0] ?? 60 : plan.sweeps?.[1] ?? 150, round ? plan.stiffer ?? 2 : 1); const t1 = Date.now(); feet(); trunkWays(); short = [0, 0, -1]; spent[0] += t1 - t0; spent[1] += Date.now() - t1;
        const low = new Float64Array(S); for (let s = 0; s < S; s += 2) { const p = pose(s); low[s] = low[Math.min(S - 1, s + 1)] = p.short; if (p.short > short[0] && time(s) > 0 && time(s) < plan.time && /* (not as it has only just come down, or is just going: it touches so much later, or leaves so much sooner) */ byLeg[p.leg].some((f) => f.on < time(s) - 0.02 && f.off > time(s) + 0.02)) short = [p.short, time(s), p.leg]; }
        if (round < (plan.rounds ?? 8) - 1) for (let s = 0; s < S; s++) { let m = 0; for (let d = -6; d <= 6; d++) m = Math.max(m, low[clamp(s + d, 0, S - 1)] ?? 0); lowered[s] += Math.min(plan.lower ?? 0.06, 1.3 * m); }
    }
    if (short[0] > 0.004) said.push(`a foot (leg ${short[2]}) is ${(100 * short[0]).toFixed(1)} cm out of reach at ${short[1].toFixed(2)}`);
    if (worst[0] > 2) said.push(`leg ${worst[2]} grips ${worst[0].toFixed(1)} m/s2 more than it is pressed at ${worst[1].toFixed(2)}`);
    if (head !== undefined && neck.length) { const raw = Array.from({ length: S }, (_, s) => pose(s).raw), w = (plan.steady ?? 0.16) * RATE; headAt = { y: evened(raw.map((r) => r.p[1]), w), z: evened(raw.map((r) => r.p[2]), w), x: evened(raw.map((r) => r.x), w) }; }
    // (A paw that is used as a hand goes along its head, not through it: put out of what it is in, a little before it is and a little after, and all looked at again until it is out. body.solid: maps/<creature>_solid.json.)
    if (body.solid && L.some((l, i) => l.fore && foot[i].rows.some((r) => r.palm?.share > 0.01))) {
        const it = solid(body.solid), face = it.of((b) => /^(head|jaw|snout|nose)/.test(b)), breast = plan.arms ? it.of((b) => /^(chest|neck)/.test(b)) : [] /* (nor in its breast, where they are let hang: its wrists, that is, and what is beyond them) */, tall = middle[1], hands = L.map((l, i) => (l.fore ? it.parts.filter((p) => p.bone > l.bone && p.bone <= l.bone + chain[i].n).map((p) => [p, p.bone === l.bone + chain[i].n ? 1 : 0.7]) : null));
        aside = L.map(() => Array.from({ length: S }, () => [0, 0, 0]));
        for (let round = 0; round < 6; round++) {
            const need = L.map(() => Array.from({ length: S }, () => [0, 0, 0]));
            for (let s = 0; s < S; s++) {
                if (!L.some((_, i) => hands[i] && foot[i].rows[s].palm?.share > 0.01)) continue; const { M, P } = pose(s), head = face.map((p) => it.put(p, M, P)), front = breast.map((p) => it.put(p, M, P));
                for (const [i, mine] of hands.entries()) { if (!mine || !(foot[i].rows[s].palm?.share > 0.01)) continue; const out = need[i][s], hits = [];
                    for (const [p, f] of mine) for (const b of it.balls(p, M, P)) for (const o of p.bone > L[i].bone + 1 ? [...head, ...front] : head) { const h = deep(o, b[0], b[1], b[2], b[3] + (front.includes(o) ? 0.04 * tall : 0) /* (its coat is thick there) */); if (h) hits.push([h[0] / f, h[1], h[2], h[3]]); }
                    hits.sort((a, b) => b[0] - a[0]); for (let k = 0; k < 3; k++) for (const [d, x, y, z] of hits) { const more = d - (out[0] * x + out[1] * y + out[2] * z); if (more > 0) { out[0] += 0.7 * more * x; out[1] += 0.7 * more * y; out[2] += 0.7 * more * z; } } }
            }
            const R = Math.round(0.03 * RATE), w = 0.025 * RATE;
            for (const [i, list] of need.entries()) { const size = list.map((v) => Math.hypot(...v)), most = list.map((v, s) => { let k = s; for (let j = Math.max(0, s - R); j <= Math.min(S - 1, s + R); j++) if (size[j] > size[k]) k = j; return list[k]; }); for (const e of [0, 1, 2]) evened(Float64Array.from(most, (v) => v[e]), w).forEach((v, s) => { aside[i][s][e] = clamp(aside[i][s][e] + v, -0.4 * tall, 0.4 * tall); }); }
        }
    }
    { const all = Array.from({ length: S }, (_, s) => pose(s).solved), w = (plan.give ?? 0.0075) * RATE, e = L.map((_, i) => { const a = all.map((r) => r[i][0]); for (let s = 1; s < S; s++) a[s] -= 2 * Math.PI * Math.round((a[s] - a[s - 1]) / (2 * Math.PI)); return { a: evened(a, w), q: evened(all.map((r) => r[i][1]), w) }; }); eased = e; }
    if (plan.reaches) {
        // (Each moment begins from how it was folded just before, let go a little toward how it would hang.)
        const ids = plan.reaches.bones.map((n) => of[n]), folded = (M) => ids.map((i) => mul(flip(M[bones[i].parent]), M[i])), w = 0.05 * QUICK * RATE, kept = Math.exp(-1 / (0.5 * RATE)), found = []; let was = null, hung = null; folds = [];
        for (let s = 0; s < S; s++) { const free = folded(pose(s).M); folds[s] = was ? free.map((m, k) => squared(mul(part(squared(mul(was[k], flip(hung[k]))), kept), m))) : free; was = folded(pose(s, true).M); hung = free; found.push(was); }
        const soft = ids.map((_, k) => Array.from({ length: 9 }, (_, c) => evened(Float64Array.from({ length: S }, (_, s) => found[s][k][c]), w)));
        folds = found.map((_, s) => soft.map((m) => squared(m.map((q) => q[s]))));
    }
    const steps = Array.from({ length: S }, (_, s) => { const { M, P, tips } = pose(s, true), Y = tilt[s] ? mul(ry(yaw[s]), rx(tilt[s])) : ry(yaw[s]), h = C[1][s]; if (tilt[s]) for (const p of [...P, ...tips]) { const y = p[1] - h; p[1] = y; } const app = (m, v) => { const r = turned(m, v); if (tilt[s]) r[1] += h; return r; }, o = new Float32Array(16 * nb); for (let i = 0; i < nb; i++) { const m = mul(Y, M[i]), p = app(Y, P[i]); o.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, p[0], p[1], p[2], 1], 16 * i); } return { at: o, tips: tips.map((v) => add(app(Y, v), [C[0][s], 0, C[2][s]])) }; });
    const press = L.map((_, i) => { const a = new Float64Array(S); for (const [k, f] of F.entries()) if (f.leg === i) for (let s = 0; s < S; s++) a[s] += Math.hypot(pushes[k][0][s], pushes[k][1][s], pushes[k][2][s]) / G; return evened(a, 0.02 * QUICK * RATE).map((v) => 0.04 + 0.96 * Math.min(1, v / 2.3)); });
    const now = new Float32Array(16 * nb);
    return {
        time: plan.time, said, spent, S, rate: RATE, from, steps, C, accel, pitch, yaw, tilt, lean, gather, pushes, F, foot, want, lowered,
        pose(t) { const f = index(t), i = Math.min(S - 2, Math.floor(f)), u = f - i, a = steps[i].at, b = steps[i + 1].at; for (let k = 0; k < now.length; k++) now[k] = a[k] + (b[k] - a[k]) * u; return { at: now, pulls: press.map((p) => mix(p[i], p[i + 1], u)) }; },
        where: (t) => [at(C[0], t), at(C[1], t), at(C[2], t), at(yaw, t)],
    };
}
/** What is nearly a turn, made one again. */
function squared(m) { const a = [m[0], m[3], m[6]], b = [m[1], m[4], m[7]], la = Math.hypot(...a) || 1, x = a.map((v) => v / la), d = x[0] * b[0] + x[1] * b[1] + x[2] * b[2], r = b.map((v, i) => v - d * x[i]), lb = Math.hypot(...r) || 1, y = r.map((v) => v / lb); return [x[0], y[0], x[1] * y[2] - x[2] * y[1], x[1], y[1], x[2] * y[0] - x[0] * y[2], x[2], y[2], x[0] * y[1] - x[1] * y[0]]; }
/** How a foreleg folds with its wrist at a place (`up` from the ground, `ahead` of where its shoulder, at `z`, was made) and its fetlock at v from its shoulder: how far its upper arm, its forearm and its shank are each turned (rad). Its elbow goes behind. */
function knelt(d, { up, ahead, share }, hip, z, v) {
    // (On its way there and back its wrist is lifted, and forward: its shank has to swing through beneath it.)
    { const k = Math.min(1, 1.6 * (1 - share)), high = Math.hypot(d[2][1], d[2][2]), most = hip[1] - 0.4 * (Math.hypot(d[0][1], d[0][2]) + Math.hypot(d[1][1], d[1][2])) /* (never up beside its shoulder) */; up = Math.max(up, Math.min(up + k * high, most)); ahead += 0.3 * k * high; }
    const long = d.map((q) => Math.hypot(q[1], q[2])), turned = (q, y, z) => Math.atan2(z, y) - Math.atan2(q[2], q[1]); let y = up - hip[1], w = z + ahead - hip[2]; const D = Math.hypot(y, w), far = clamp(D, 1.03 * Math.abs(long[1] - long[0]), 0.985 * (long[0] + long[1])); y *= far / D; w *= far / D;
    const c = (long[0] ** 2 + far * far - long[1] ** 2) / (2 * far), h = Math.sqrt(Math.max(0, long[0] ** 2 - c * c)), e = [c * y / far + h * w / far, c * w / far - h * y / far], f = [c * y / far - h * w / far, c * w / far + h * y / far], elbow = e[1] < f[1] ? e : f;
    return [turned(d[0], ...elbow), turned(d[1], y - elbow[0], w - elbow[1]), turned(d[2], v[1] - y, v[2] - w)];
}
/** How a hind leg with a long foot folds, the ball of it at v from its hip, if its joints folding together would lift its heel by `up` (rad) and that is more than `most`: how far its thigh, its shank and its foot are each turned. The heel is let down to `most`, or as near that as the two others reach, and they fold for it, its knee ahead. Null: its heel is low enough as it is. */
function heeled(d, v, up, most) {
    if (up <= most) return null; const long = d.map((q) => Math.hypot(q[1], q[2])), way = (q) => Math.atan2(q[2], q[1]), hock = (a) => { const c = Math.cos(a), s = Math.sin(a); return [0, v[1] - c * d[2][1] + s * d[2][2], v[2] - s * d[2][1] - c * d[2][2]]; }, reach = 0.985 * (long[0] + long[1]), size = (h) => Math.hypot(h[1], h[2]);
    let a = most; if (size(hock(a)) > reach) { let hi = up; if (size(hock(hi)) > reach) return null; for (let k = 0; k < 24; k++) { const m = (a + hi) / 2; if (size(hock(m)) > reach) a = m; else hi = m; } a = hi; }
    const h = hock(a), D = Math.max(size(h), 1.03 * Math.abs(long[0] - long[1])), at = way(h), open = Math.acos(clamp((long[0] ** 2 + D * D - long[1] ** 2) / (2 * long[0] * D), -1, 1)), near = (x) => x - 2 * Math.PI * Math.round(x / (2 * Math.PI)), thigh = (at < 0 ? at + 2 * Math.PI : at) - open, knee = [0, long[0] * Math.cos(thigh), long[0] * Math.sin(thigh)];
    return [near(thigh - way(d[0])), near(way([0, h[1] - knee[1], h[2] - knee[2]]) - way(d[1])), a];
}
/** The least turn that takes the way of a to the way of b. */
function swung(a, b) { const la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1, [x, y, z] = a.map((v) => v / la), [p, q, r] = b.map((v) => v / lb), u = y * r - z * q, v = z * p - x * r, w = x * q - y * p, c = x * p + y * q + z * r, k = 1 / Math.max(1e-6, 1 + c); return [c + k * u * u, k * u * v - w, k * u * w + v, k * u * v + w, c + k * v * v, k * v * w - u, k * u * w - v, k * v * w + u, c + k * w * w]; }
/** How a foot is turned whose toes point along f, and its sole along n (made: ahead, and down). */
function framed(f, n) { const one = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, z = one(f), d = n[0] * z[0] + n[1] * z[1] + n[2] * z[2], y = one(n.map((v, i) => d * z[i] - v)), x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]]; return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }
/** A turn about an axis; and how far one goes round an axis. */
const turnAbout = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [c + x * x * t, x * y * t - z * s, x * z * t + y * s, y * x * t + z * s, c + y * y * t, y * z * t - x * s, z * x * t - y * s, z * y * t + x * s, c + z * z * t]; };
const twistOf = (m, u) => { const w = Math.sqrt(Math.max(0, 1 + m[0] + m[4] + m[8])) / 2; return w < 1e-4 ? 0 : 2 * Math.atan2(((m[7] - m[5]) * u[0] + (m[2] - m[6]) * u[1] + (m[3] - m[1]) * u[2]) / (4 * w), w); };
/** The turn `share` of the way from a to b. */
function part2(a, b, share) { return mul(part(mul(b, flip(a)), share), a); }
