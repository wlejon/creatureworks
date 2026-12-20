// What is all arms and no bones. It stands on its arms: each holds the ground somewhere along it and what is past there lies and curls; as it goes they let go one by one and reach on. Any of them may be told to do something else.
//   reached(body, score) -> { time, rate, frame(t) -> { at, where, life, M, J, held, pts }, said, of }
// score: { creature, time, place: [[t, x, z, yaw]...], parts: { channel: [[t, value, over, wind]...] } (act.js's `moved`),
//   arms: { i: [{ t, over, at: [x, y, z], in: 'body' | 'head' | 'world', by, rise: [x, y, z], tip: [x, y, z], curl: [aside, up], wave }  |  { t, over, down: true }...] } }
// An arm's key: by `t` (starting `over` before) the place `by` (0..1) of its length along it is at `at` ('head': as it was made; 'body': from the ground under its middle, as it faces, no higher for its rising);
// rise: the way it sets out from its root (`body`'s frame); tip: the way it goes on from `at`; curl: how far what is past there rolls up (rad), to its left and upward; wave: how far that swings by itself (rad), `hz`; down: it goes back to holding the ground.
// Arms go round from straight ahead to its left: 0 1 2 3 its left side, 4 5 6 7 its right, 0 and 7 foremost.
// channels: sink (m)  wide (how far out its arms hold, times)  tip roll (its whole body, rad)  look [yaw, down]  tilt nod  slump (its crown let down, 0..1)  puff (its crown filled, -1..1)  ears (up +, down -)
//   curl (how far its arms' ends roll up by themselves, times)  restless (how much they move by themselves, times)  jaw throat breath holds lid pupil   flush (pale -1 .. dark 1)  bands  stone (0..1)  dream (0..1: colours that go over it by themselves; no bands while they do)
import { moved } from "./act.js";
import { keyed } from "./course.js";
import { FLORA, flora } from "../bodies/flora.js";
import { limp } from "./limp.js";
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, soft = (u) => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); }, mix = (a, b, t) => a + (b - a) * t, mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// (Turns as rows.)
const mul = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]; return o; }, app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const about = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], SAME = [1, 0, 0, 0, 1, 0, 0, 0, 1], euler = (yaw, down, left) => mul(about(Y, yaw), mul(about(X, down), about(Z, -left)));
/** The turn whose first way is `a` and whose second, as near as may be, `b`. */
const basis = (a, b) => { const u = unit(a), w = unit(cross(u, b)), v = cross(w, u); return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; };
/** `v` turned as the way `a` is turned into the way `b`. */
const along = (v, a, b) => { const c = cross(a, b), d = dot(a, b); if (d < -0.9999) return v; const k = 1 / (1 + d), cv = cross(c, v), ccv = cross(c, cv); return [0, 1, 2].map((i) => v[i] + cv[i] + k * ccv[i]); };
const drift = (t, k) => Math.sin(0.83 * t + 1.7 * k) * 0.5 + Math.sin(1.37 * t + 2.9 * k + 1) * 0.32 + Math.sin(0.41 * t + 4.1 * k) * 0.4;
export const REACHES = { reef: { arms: 8, links: 12, loose: 0.5, quick: 1, rate: 60, by: 0.55, far: 0.76,step: 0.15, takes: 0.52, lift: 0.1, most: 4, thick: [0.075, 0.078, 0.07, 0.061, 0.054, 0.048, 0.042, 0.036, 0.03, 0.024, 0.019, 0.014, 0.009], egg: [[0, 0.72, 0.0], [0.235, 0.27, 0.27]] },
    // (What it is above its roots is flora.js's.)
    bloom: { arms: 6, links: 10, loose: 0.45, quick: 1.4, rate: 60, by: 0.6, far: 0.43, step: 0.1, takes: 0.3, lift: 0.075, most: 2, thick: [0.03, 0.03, 0.0275, 0.0245, 0.021, 0.0175, 0.014, 0.011, 0.0085, 0.0065, 0.005], egg: [[0, 0.3, 0.0], [0.115, 0.15, 0.115]], holds: 'pelvis', upper: flora, also: FLORA, limp: { follow: [30, 14] } } };
const CHANNELS = 'sink wide tip roll tilt nod slump puff ears curl restless jaw throat breath holds lid pupil flush bands stone dream'.split(' ');
export function reached(body, score) {
    const how = { ...REACHES[score.creature], ...score.how }, { time, parts = {} } = score, rate = how.rate, t0 = -1, t1 = time + 1, names = body.bones.map((b) => b.name), of = Object.fromEntries(names.map((b, i) => [b, i])), rest = body.bones.map((b) => b.at), nb = names.length, said = [], NA = how.arms, NL = how.links;
    const opts = { from: t0 - 1, to: t1 + 1, quick: how.quick, loose: how.loose }, ch = {}; const also = how.also, own = [...CHANNELS, ...(also?.one ?? []), ...Object.keys(also?.many ?? {})]; for (const k of Object.keys(parts)) if (k !== 'look' && !own.includes(k)) throw new Error(`no part called ${k}: ${own.join(', ')}, look`);
    // (Parts that are its kind's alone: some one number, some several at once: [t, each..., over, wind].)
    for (const k of also?.one ?? []) ch[k] = moved(parts[k] ? (parts[k][0][0] <= -2 ? parts[k] : [[-9, also.first[k] ?? 0], ...parts[k]]) : [[-9, also.first[k] ?? 0]], opts);
    for (const [k, n] of Object.entries(also?.many ?? {})) { const first = also.first[k] ?? new Array(n).fill(0), keys = parts[k] ?? (k === 'right' ? parts.left : null) ?? []; ch[k] = Array.from({ length: n }, (_, e) => moved([...(keys[0]?.[0] <= -2 ? [] : [[-9, (k === 'right' ? also.first.left : first)?.[e] ?? 0]]), ...keys.map((v) => [v[0], v[1 + e], v[1 + n], v[2 + n]])], opts)); }
    // (What is 1 at rest starts so unless told.)
    for (const k of CHANNELS) ch[k] = moved(/^(wide|curl|restless|pupil)$/.test(k) && !(parts[k]?.[0]?.[0] <= -2) ? [[-9, 1], ...(parts[k] ?? [])] : parts[k] ?? [], opts);
    const look = [0, 1].map((e) => moved((parts.look ?? []).map(([t, y, p, o, w]) => [t, e ? p : y, o, w]), opts)), go = [1, 2, 3].map((e) => keyed((score.place ?? [[0, 0, 0, 0], [1, 0, 0, 0]]).map((k) => [k[0], k[e]])));
    const turned = (a, [x, z]) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)], hold = Math.round(how.by * NL);
    // Each arm as it was made: its joints, its lengths, the way each lies and the way its back is.
    const arms = Array.from({ length: NA }, (_, i) => {
        const b = Array.from({ length: NL }, (_, k) => of[`arm${i}.${k}`]), way = (i + 0.5) * TAU / NA, P = b.map((n) => rest[n]); P.push(add(P[NL - 1], sub(P[NL - 1], P[NL - 2])));
        const D = P.slice(1).map((p, k) => unit(sub(p, P[k]))), L = P.slice(1).map((p, k) => len(sub(p, P[k]))), side = [Math.cos(way), 0, -Math.sin(way)], U = D.map((d) => unit(cross(d, side))), made = D.map((d, k) => basis(d, U[k]));
        return { i, b, way, P, D, L, U, made: made.map(flip), keys: (score.arms?.[i] ?? []).slice().sort((a, b) => a.t - b.t), all: L.reduce((s, v) => s + v, 0), bend: i % 2 ? 1 : -1 };
    });
    // Where each holds the ground, and when it lets go: whichever is furthest from where it should, never two side by side, nor more than `most` at once.
    const home = (A, t) => { const a = go[2](t), r = how.far * ch.wide(t), [x, z] = turned(a, [r * Math.sin(A.way), r * Math.cos(A.way)]); return [go[0](t) + x, go[1](t) + z, a + A.way]; };
    for (const A of arms) { A.falls = []; A.first = home(A, t0); A.now = A.first; A.free = t0; }
    for (let t = t0; t < t1; t += 1 / 60) {
        if (arms.filter((A) => A.free > t).length >= how.most) continue; let best = null;
        for (const A of arms) { if (A.free + 0.15 > t || arms[(A.i + 1) % NA].free > t || arms[(A.i + NA - 1) % NA].free > t) continue; const off = (s) => { const to = home(A, t + s); return Math.hypot(to[0] - A.now[0], to[1] - A.now[1]) + 0.4 * Math.abs(to[2] - A.now[2]); }, d = off(0.15); if (d > how.step && off(0.5) > d - 0.002 && (!best || d > best.d)) best = { A, d }; }
        if (best) { const { A, d } = best, to = home(A, t + how.takes + 0.55); A.falls.push({ off: t, on: t + how.takes, was: A.now, at: to, far: d }); A.now = to; A.free = t + how.takes; }
    }
    const grip = (A, t) => { let p = A.first, up = 0; for (const f of A.falls) { if (t >= f.on) { p = f.at; continue; } if (t > f.off) { const u = (t - f.off) / (f.on - f.off), s = soft(u); p = mixed(f.was, f.at, s); up = how.lift * Math.sin(Math.PI * s) * (0.7 + f.far); } break; } return { p, up, air: up > 1e-3 }; };
    /** A line from `A` by way of `B` on: leaving A as `out` says, coming to B as `on` goes, `l` long between them; then `n` more lengths rolled up. -> its joints. */
    function line(A, from, out, B, on, at, curl, t, bowed, told = false) {
        const l = A.L.slice(0, at).reduce((s, v) => s + v, 0), d = len(sub(B, from)), chord = unit(sub(B, from)), over = add(add(add(bowed, chord, -dot(bowed, chord)), on, -0.15), Y, 0.35), arch = unit(add(over, chord, -dot(over, chord))), aside = cross(chord, arch), h = 0.33 * d, high = clamp(1 - 3.6 * (ch.sink(t) - 0.04), 0.1, 1) /* (sat low, its arms lie on the ground and wind) */, p1 = add(from, out, h), p2 = add(B, on, -h);
        // (What is too long for the way it goes is taken up in an arch, the way it sets out, and a little from side to side.)
        const curve = (bow) => { const pts = []; for (let i = 0; i <= 32; i++) { const u = i / 32, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, e = u * u * u, m = bow * (told ? 1 : 0.15 + 0.8 * high) * Math.sin(Math.PI * u) ** 2, n = (told ? 0.3 : 0.35 + 0.75 * (1 - high)) * bow * Math.sin(TAU * Math.max(0, (u - 0.28) / 0.72)) * Math.sin(Math.PI * u); pts.push([0, 1, 2].map((k) => a * from[k] + b * p1[k] + c * p2[k] + e * B[k] + m * arch[k] + n * aside[k])); } return pts; }, long = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += len(sub(p[i], p[i - 1])); return s; };
        let h0 = 0, h1 = 0.7; if (d < l) for (let i = 0; i < 14; i++) { const q = (h0 + h1) / 2; if (long(curve(q)) < l) h0 = q; else h1 = q; }
        const c = curve(h0), S = [0]; for (let i = 1; i < c.length; i++) S[i] = S[i - 1] + len(sub(c[i], c[i - 1])); const all = S.at(-1), J = [from]; let s = 0, i = 1;
        for (let k = 0; k < at; k++) { s += A.L[k] * Math.max(1, all / l); while (i < c.length - 1 && S[i] < s) i++; const u = clamp((s - S[i - 1]) / (S[i] - S[i - 1] || 1), 0, 1.5); J.push(mixed(c[i - 1], c[i], u)); }
        // What is past there: rolled up more and more to its end.
        let w = unit(on); const left = unit(cross(Math.abs(w[1]) > 0.95 ? Z : Y, w)), top = cross(w, left), n = NL - at; let sum = 0; for (let k = 0; k < n; k++) sum += (0.3 + k) ** 1.1;
        for (let k = 0; k < n; k++) { const share = (0.3 + k) ** 1.1 / sum, a = share * curl[0], u = share * curl[1]; w = app(about(top, a), w); const side = unit(cross(top, w)); w = unit(app(about(side, -u), w)); J.push(add(J[at + k], w, A.L[at + k])); }
        return { J, short: d - l };
    }
    /** A line as the way it sets out and how it bends at each joint (two ways, in a frame carried along it); and back. So one shape goes into another and never folds. */
    const bends = (J, d0, e0) => { let w = unit(sub(J[1], J[0])), e = along(e0, d0, w); const of_ = { first: w, k: [] }; for (let k = 1; k < NL; k++) { const v = unit(sub(J[k + 1], J[k])), c = cross(w, v), s = len(c), a = Math.atan2(s, dot(w, v)), f = cross(w, e), m = s > 1e-9 ? a / s : 0; of_.k.push([m * dot(c, e), m * dot(c, f)]); e = along(e, w, v); w = v; } return of_; };
    const shaped = (root, B, L, d0, e0) => { let w = B.first, e = along(e0, d0, w); const R = [root, add(root, w, L[0])]; for (let k = 1; k < NL; k++) { const f = cross(w, e), [a, b] = B.k[k - 1], x = add([e[0] * a, e[1] * a, e[2] * a], f, b), l = len(x); if (l > 1e-9) { const r = about(unit(x), l); w = unit(app(r, w)); e = app(r, e); } R.push(add(R[k], w, L[k])); } return R; };
    const between = (A, B, g) => { const c = cross(A.first, B.first), s = len(c), a = Math.atan2(s, dot(A.first, B.first)); return { first: s > 1e-9 ? unit(app(about(unit(c), a * g(0)), A.first)) : B.first, k: A.k.map((v, i) => mixed(v, B.k[i], g(i + 1))) }; };
    /** Its joint `at` drawn to `to`, its root held, every length kept; what is past there goes with it. */
    const drawnTo = (R, L, at, to) => { const root = R[0], end = R[at]; for (let n = 0; n < 8; n++) { R[at] = to; for (let k = at - 1; k > 0; k--) R[k] = add(R[k + 1], unit(sub(R[k], R[k + 1])), L[k]); R[0] = root; for (let k = 1; k <= at; k++) R[k] = add(R[k - 1], unit(sub(R[k], R[k - 1])), L[k - 1]); if (len(sub(R[at], to)) < 2e-4) break; } const by = sub(R[at], end); for (let k = at + 1; k <= NL; k++) R[k] = add(R[k], by); return R; };
    const rope = limp({ arms: NA, links: NL, lengths: arms.map((A) => A.L), thick: how.thick, ...how.limp }); const PTS = 3 * NA * (NL + 1); let kept = null;
    /** (What its arms do hangs on what they did: all of it is worked out at once, then made even from one moment to the next, before and after alike, so that nothing is late for it.) */
    function frame(t) {
        if (!kept) {
            const raw = []; for (let s = -Math.round(0.8 * rate); s <= Math.ceil(time * rate) + 4; s++) { const held = one(s / rate); raw.push({ at: rope.at.slice(), held }); }
            const W = [0.06, 0.12, 0.2, 0.24, 0.2, 0.12, 0.06]; kept = { from: Math.round(0.8 * rate), all: raw.map(({ held }, s) => { const at = new Float64Array(PTS); for (const [i, w] of W.entries()) { const q = raw[clamp(s + i - 3, 0, raw.length - 1)].at; for (let c = 0; c < PTS; c++) at[c] += w * q[c]; } return { at, held }; }) };
        }
        return one(t, kept.all[kept.from + Math.round(t * rate)]);
    }
    function one(t, done) {
        const gx = go[0](t), gz = go[1](t), yaw = go[2](t), still = ch.restless(t), M = new Array(nb), J = new Array(nb), E = 0.12, ax = (go[0](t + E) - 2 * gx + go[0](t - E)) / E / E, az = (go[1](t + E) - 2 * gz + go[1](t - E)) / E / E, [lx, lz] = turned(-yaw, [ax, az]);
        const br = ch.breath(t), puff = ch.puff(t), slump = ch.slump(t), gaze = (late) => [look[0](t - late), look[1](t - late)], g1 = gaze(0.03), g2 = gaze(0.12), g3 = gaze(0.24);
        M[of.pelvis] = mul(about(Y, yaw + 0.15 * g3[0] + 0.02 * still * drift(t, 1)), euler(0, ch.tip(t) + 0.02 * lz + 0.015 * still * drift(t, 2), ch.roll(t) - 0.02 * lx + 0.02 * still * drift(t, 3)));
        const push = [0, 0.01 * still * drift(0.8 * t, 5), 0]; J[of.pelvis] = [gx + 0.02 * still * drift(0.7 * t, 6), rest[of.pelvis][1] - ch.sink(t) + push[1], gz + 0.02 * still * drift(0.7 * t, 7)];
        const child = (b, own) => { const q = body.bones[b].parent; M[b] = mul(M[q], own); J[b] = add(J[q], app(M[q], sub(rest[b], rest[q]))); };
        const over_ = how.upper?.({ t, ch, M, J, of, child, yaw, lx, lz, mul, app, about, euler, drift, flip }); if (!over_) {
        child(of.loin, euler(0.15 * g3[0], 0.15 * g3[1], 0.2 * ch.tilt(t - 0.1))); child(of.chest, euler(0.25 * g2[0], 0.25 * g2[1], 0.3 * ch.tilt(t - 0.06))); child(of.head, euler(0.5 * g1[0], 0.6 * g1[1] + ch.nod(t), 0.5 * ch.tilt(t)));
        // Its crown comes after the rest of it, and fills and empties.
        const lag = (f, d) => f(t - d) - f(t), soften = [1.1 * lag(look[1], 0.22) + 0.8 * lag(ch.nod, 0.2) + 0.8 * lag(ch.tip, 0.25) - 0.03 * lz, 0.9 * lag(ch.tilt, 0.22) + 0.7 * lag(ch.roll, 0.25) - 0.35 * lag(look[0], 0.2) + 0.03 * lx], size = (k, b) => b.map((v, i) => v * [k, 1, k][i % 3]), tall = (k, b) => b.map((v, i) => (i % 3 === 1 ? v * k : v));
        const bob = 0.5 * lag(ch.sink, 0.16), w0 = 1 + 0.035 * br + 0.12 * puff + 0.1 * slump - 0.6 * bob, h0 = 1 + 0.05 * br + 0.14 * puff - 0.42 * slump + 1.3 * bob;
        child(of.crown, euler(0, clamp(soften[0] + 0.1 * slump, -0.5, 0.5), clamp(soften[1], -0.5, 0.5))); const round = M[of.crown]; M[of.crown] = tall(h0, size(w0, round)); child(of.crown1, euler(0, clamp(0.9 * soften[0] - 0.35 * slump, -0.5, 0.5), clamp(0.9 * soften[1], -0.5, 0.5)));
        for (const s of [1, -1]) { const e = of[s > 0 ? 'ear+' : 'ear-'], q = body.bones[e].parent; J[e] = add(J[q], app(M[q], sub(rest[e], rest[q]))); const up = ch.ears(t - (s > 0 ? 0 : 0.05)) + 0.06 * still * drift(1.3 * t, 11 + s); M[e] = mul(round, euler(0, -0.25 * up + 0.8 * soften[0], -s * (up > 0 ? -0.35 : 1.15) * Math.abs(up) + 0.8 * soften[1])); }
        child(of.siphon, euler(0.2 * br + 0.15 * still * drift(t, 14), 0.15 * still * drift(t, 15), 0));
        }
        const held = of[how.holds ?? 'head'], heart = add(J[held], app(M[held], sub(how.egg[0], rest[held]))), egg = how.egg[1], placeOf = (key) => (key.in === 'head' ? add(J[of.head], app(M[of.head], sub(key.at, rest[of.head]))) : key.in === 'world' ? key.at : (([x, z]) => [gx + x, key.at[1], gz + z])(turned(yaw, [key.at[0], key.at[2]]))), facing = (key, v) => (key.in === 'head' ? app(M[of.head], v) : key.in === 'world' ? v : (([x, z]) => [x, v[1], z])(turned(yaw, [v[0], v[2]])));
        const pts = [], wants = [];
        if (!done) for (const A of arms) {
            const root = add(J[of.pelvis], app(M[of.pelvis], sub(A.P[0], rest[of.pelvis]))), out = [Math.sin(yaw + A.way), 0, Math.cos(yaw + A.way)], G = grip(A, t), on = [Math.sin(G.p[2]), 0, Math.cos(G.p[2])], thick = how.thick;
            // Holding the ground.
            const roll = ch.curl(t), a = A.bend * (1.5 * roll + 0.5 * still * drift(t, 20 + A.i)) + (A.i % 3 === 0 ? -0.6 : 0.5) * roll, u = 0.25 * roll * (1 + drift(0.7 * t, 30 + A.i)) + 1.2 * G.up;
            const d0 = app(M[of.pelvis], A.D[0]), e0 = app(M[of.pelvis], A.U[0]), L = line(A, root, unit(add(d0, Y, 3.2 * Math.max(0, ch.sink(t)))), [G.p[0], thick[hold] + G.up, G.p[1]], unit(add(on, Y, -0.6 * G.up)), hold, [a, u], t, Y), lying = bends(L.J, d0, e0), goals = [{ at: hold, to: [G.p[0], thick[hold] + G.up, G.p[1]], k: 1 }]; let P = lying, ground = 1; if (L.short > 0.02 && t > 0 && t < time) A.over = Math.max(A.over ?? 0, L.short), A.when = A.over === L.short ? t : A.when;
            // Told to do something else: it begins at its root, and its end comes last.
            let last = -1; for (const [j, key] of A.keys.entries()) if (t > key.t + 0.5) last = j;
            for (const [j, key] of A.keys.entries()) {
                const start = key.t - key.over; if (t <= start || j < last) continue; const gone = (k) => soft((t - start - 0.22 * key.over * k / NL) / (0.78 * key.over));
                if (key.down) { P = between(P, lying, gone); for (const g of goals) g.k *= 1 - gone(g.at); goals.push({ at: hold, to: [G.p[0], thick[hold] + G.up, G.p[1]], k: gone(hold) }); ground = mix(ground, 1, gone(NL)); continue; }
                const wave = (key.wave ?? 0) * Math.sin(TAU * (key.hz ?? 0.7) * (t - key.t) + (key.off ?? 0)), B = placeOf(key), by = Math.max(2, Math.min(NL - 1, Math.round((key.by ?? 0.6) * NL))), Q = line(A, root, unit(facing({ in: 'body' }, key.rise ?? [0.7 * Math.sin(A.way), 0.7, 0.7 * Math.cos(A.way)])), B, unit(facing(key, key.tip ?? [0, 0, 1])), by, [(key.curl?.[0] ?? 0) + wave, (key.curl?.[1] ?? 0) + 0.15 * still * drift(1.3 * t, 40 + A.i)], t, unit(facing({ in: 'body' }, [1.2 * Math.sign(Math.sin(A.way)) + (key.rise?.[0] ?? 0), 0.5 * (key.rise?.[1] ?? 1), 0.25 * (key.rise?.[2] ?? 0)])), true);
                if (Q.short > 0.03 && gone(NL) > 0.9 && t > 0 && t < time) A.far = Math.max(A.far ?? 0, Q.short), A.whenFar = t;
                P = between(P, bends(Q.J, d0, e0), gone); for (const g of goals) g.k *= 1 - gone(g.at); goals.push({ at: by, to: Q.short > 0 ? add(root, unit(sub(B, root)), len(sub(B, root)) - Q.short) : B, k: gone(by) }); ground = mix(ground, 0, gone(NL));
            }
            // (Drawn the rest of the way to where it is told to be; as far as it is on its way there.)
            // (No joint bends more than it can: what is too sharp is shared with the joints by it.)
            const eased = P.k.map((v, i) => { const a = P.k[i - 1] ?? v, b = P.k[i + 1] ?? v; return [0.25 * a[0] + 0.5 * v[0] + 0.25 * b[0], 0.25 * a[1] + 0.5 * v[1] + 0.25 * b[1]]; }).map((v) => { const m = Math.hypot(v[0], v[1]), s = 1 / (1 + (m / 0.75) ** 4) ** 0.25; return [v[0] * s, v[1] * s]; });
            const way = shaped(root, { first: P.first, k: eased }, A.L, d0, e0); for (const g of goals) if (g.k > 1e-4) drawnTo(way, A.L, g.at, mixed(way[g.at], g.to, g.k));
            wants.push({ line: way, pins: goals.map((g) => ({ at: g.at, to: way[g.at], k: g.k })), ground });
        }
        // Its arms go after that as arms do (limp.js), out of its head.
        const back = flip(M[held]), full = M[held]; if (!done) rope.step(1 / rate, wants, (x, y, z, r) => { const v = [x - heart[0], y - heart[1], z - heart[2]]; if (Math.abs(v[0]) + Math.abs(v[2]) > 0.9) return null; const d = app(back, v), e = Math.sqrt((d[0] / (egg[0] + r)) ** 2 + (d[1] / (egg[1] + r)) ** 2 + (d[2] / (egg[2] + r)) ** 2); return e < 1 ? add(heart, app(full, d), 1 / Math.max(e, 0.2)) : null; });
        if (!done) { globalThis.REACH_SAYS?.(t, wants, rope.at, heart); return wants.map((w) => w.ground); }
        for (const A of arms) {
            const R = Array.from({ length: NL + 1 }, (_, k) => { const o = 3 * (A.i * (NL + 1) + k); return [done.at[o], done.at[o + 1], done.at[o + 2]]; }), ground = done.held[A.i], thick = how.thick;
            R[0] = add(J[of.pelvis], app(M[of.pelvis], sub(A.P[0], rest[of.pelvis]))); for (let k = 1; k <= NL; k++) { const q = add(R[k - 1], unit(sub(R[k], R[k - 1])), A.L[k - 1]); if (k !== hold || ground < 0.99) R[k] = q; }
            // Its back kept up where it lies on the ground, outward where it lies on its head.
            let up = app(M[of.pelvis], A.U[0]), was = app(M[of.pelvis], A.D[0]);
            for (let k = 0; k < NL; k++) {
                const w = unit(sub(R[k + 1], R[k])); up = along(up, was, w); up = unit(add(up, w, -dot(up, w))); const p = R[k], far = sub(p, heart), close = smooth(1.5, 1.15, Math.hypot(far[0] / egg[0], far[1] / egg[1], far[2] / egg[2])) * (k > 3 ? 1 : 0), want = k < 2 ? null : close > 0.01 ? [far, close] : ground > 0.05 ? [Y, ground * smooth(0.14, 0.05, p[1] - thick[k])] : null;
                if (want && want[1] > 0) { const q = add(want[0], w, -dot(want[0], w)), l = len(q) / len(want[0]); if (l > 0.2) { const v = unit(q); let turn = Math.atan2(dot(cross(up, v), w), dot(up, v)); turn = clamp(turn, -0.5, 0.5) * want[1] * smooth(0.2, 0.5, l); up = app(about(w, turn), up); } }
                was = w; M[A.b[k]] = mul(basis(w, up), A.made[k]); J[A.b[k]] = R[k];
            }
            pts.push(R);
        }
        const at = new Float32Array(16 * nb); for (let b = 0; b < nb; b++) { const m = M[b], o = 16 * b, q = J[b]; at.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, q[0] - gx, q[1], q[2] - gz, 1], o); }
        const y = look[0](t + 0.14) - look[0](t), e = look[1](t + 0.14) - look[1](t);
        return { at, where: [gx, 0, gz, yaw], life: [clamp(ch.holds(t)), br, clamp(ch.throat(t), 0, 1.3), clamp(ch.lid(t)), clamp(1.4 * y, -0.5, 0.5), clamp(-1.4 * e, -0.35, 0.35), Math.max(0.3, ch.pupil(t)), 0, ...(over_?.life ?? [clamp(ch.flush(t), -1, 1), ch.dream(t) > 1e-3 ? 1 + clamp(ch.dream(t)) : clamp(ch.bands(t)), clamp(ch.stone(t))])], M, J, pts, heart, egg };
    }
    return { time, rate, frame, of, links: NL, held: of[how.holds ?? 'head'], arms, said, thick: how.thick, hold, grip };
}
