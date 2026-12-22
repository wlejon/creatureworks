// What hangs loose on a creature (ears, feelers, a lip) follows by its own weight: worked out over a motion that is done, frame by frame.
//   dangle(body, frames, rate, chains, gravity) -> changes the frames: [{ at: 16 numbers a bone (which way it is turned, where it is), where: [x, y, z...] added to each place (or null) }...]
//   chains: [{ bones: [root .. tip], hz: how quickly it would go back by itself (or of t),damp (0.1 swings long .. 1 not at all), most: how far it can be from where it would be held (rad), in: how far it may go in toward its middle (rad), heavy: how much it feels being thrown about (1), slack: true for what only hangs, made straight down, and has nothing that holds it up (a tail from a bough; else its weight is taken as held, as it is in an ear),loose?(t): how free it is then, 0 held as it was posed .. 1 (a leg is held while it stands, and free in the air), gives?: [how free each of its bones is, 0..1] (a leg swings from its hip; its cords hold its joints), round?: { on: a bone, at, r: [x, y, z] }: what it does not go through but slides round, an egg about `at` (as it was made) that goes with that bone (a tail thrown up under its own body) }...]
// At rest, stood as it was made, it hangs as it was made: only what is other than that moves it.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// (Turns: three columns, as they are in a frame.)
const get = (m, o) => [m[o], m[o + 1], m[o + 2], m[o + 4], m[o + 5], m[o + 6], m[o + 8], m[o + 9], m[o + 10]], app = (r, v) => [r[0] * v[0] + r[3] * v[1] + r[6] * v[2], r[1] * v[0] + r[4] * v[1] + r[7] * v[2], r[2] * v[0] + r[5] * v[1] + r[8] * v[2]];
/** The least turn that takes way a to way b, done to a turn. */
function toward(a, b, r) {
    const x = cross(a, b), s = len(x), c = dot(a, b); if (s < 1e-7) return r; const k = unit(x), out = [];
    for (let e = 0; e < 9; e += 3) { const v = [r[e], r[e + 1], r[e + 2]], q = cross(k, v), d = dot(k, v) * (1 - c); out.push(v[0] * c + q[0] * s + k[0] * d, v[1] * c + q[1] * s + k[1] * d, v[2] * c + q[2] * s + k[2] * d); }
    return out;
}
export function dangle(body, frames, rate, chains, gravity = 9.81) {
    const of = new Map(body.bones.map((b, i) => [b.name, i])), n = frames.length, SUB = Math.max(1, Math.round(480 / rate)), dt = 1 / (rate * SUB);
    for (const chain of chains) {
        const ids = chain.bones.map((b) => { if (!of.has(b)) throw new Error(`no bone called ${b}`); return of.get(b); }), rest = ids.map((i) => body.bones[i].at), long = ids.map((_, k) => (k + 1 < ids.length ? sub(rest[k + 1], rest[k]) : sub(rest[k], rest[k - 1] ?? body.bones[body.bones[ids[0]].parent].at))), L = long.map(len), side = Math.sign(rest[0][0]);
        const { hz = 1.6, damp = 0.3, most = 1.1, in: inward = 0.25, heavy = 1 } = chain, M = frames.map((f) => ids.map((i) => ({ R: get(f.at, 16 * i), p: [f.at[16 * i + 12], f.at[16 * i + 13], f.at[16 * i + 14]] }))), up = body.bones[ids[0]].parent;
        // How its posed bones stood to the ones they are on: kept, so that what is meant with an ear goes on.
        const state = ids.map(() => ({ d: null, v: [0, 0, 0] }));
        const root = frames.map((f, s) => add(M[s][0].p, f.where ?? [0, 0, 0])), thrown = root.map((p, s) => { const a = root[Math.max(0, s - 1)], b = root[Math.min(n - 1, s + 1)]; return s > 0 && s < n - 1 ? p.map((v, e) => (a[e] - 2 * v + b[e]) * rate * rate) : [0, 0, 0]; });
        // (How far out of what it keeps round each bone's end was as it was made: one made inside goes no further in.)
        const { round } = chain, core = round && of.get(round.on), away = round && ids.map((_, k) => Math.min(1, len(sub(add(rest[k], long[k]), round.at).map((v, e) => v / round.r[e]))));
        const run = (s, settle) => {
            const w = 2 * Math.PI * (typeof hz === 'function' ? hz(s / rate) : hz), whole = chain.loose ? chain.loose(s / rate) : 1; let R = null, P = null, was = null;   // (the bone before it: how it is turned now, where, and how it was posed)
            for (const [k, i] of ids.entries()) {
                const free = whole * (chain.gives?.[k] ?? 1), posed = M[s][k], S = state[k], turned = was ? toward(app(was, unit(long[k - 1])), app(R, unit(long[k - 1])), posed.R) : posed.R, held = unit(app(turned, long[k]));
                S.d ??= held; const l = 0.75 * L[k] * (1 + 0.5 * (ids.length - 1 - k)), H = get(frames[s].at, 16 * up), still = chain.slack ? [0, 0, 0] : app(H, [0, -gravity, 0]);   // (what its weight was when it was made hanging)
                const from = k ? add(P, app(R, long[k - 1])) : posed.p, c0 = round && 16 * core, Q = round && get(frames[s].at, c0), mid = round && add([frames[s].at[c0 + 12], frames[s].at[c0 + 13], frames[s].at[c0 + 14]], app(Q, sub(round.at, body.bones[core].at)));
                for (let q = 0; q < SUB * (settle ?? 1); q++) {
                    let f = [0, 1, 2].map((e) => ((e === 1 ? -gravity : 0) - still[e] - heavy * Math.max(-9 * gravity, Math.min(9 * gravity, thrown[s][e]))) / l); f = add(f, S.d, -dot(f, S.d)); const pull = sub(held, S.d); f = add(f, pull, w * w); f = add(f, S.v, -2 * damp * Math.max(w, Math.sqrt(gravity / l)));
                    S.v = add(S.v, f, dt); S.v = add(S.v, S.d, -dot(S.v, S.d)); S.d = unit(add(S.d, S.v, dt));
                    // No further than it goes, and not into what it hangs on.
                    const c = dot(S.d, held), a = Math.acos(Math.max(-1, Math.min(1, c))); if (a > most) { const x = unit(add(S.d, held, -c)); S.d = unit(add(held.map((v) => v * Math.cos(most)), x, Math.sin(most))); const o = add(x.map((v) => v * Math.cos(most)), held, -Math.sin(most)), g = dot(S.v, o); if (g > 0) S.v = add(S.v, o, -1.2 * g); }
                    if (side) { const out = app(H, [side, 0, 0]), o = dot(S.d, out), least = dot(held, out) - inward; if (o < least) { S.d = unit(add(S.d, out, least - o)); const g = dot(S.v, out); if (g < 0) S.v = add(S.v, out, -1.1 * g); } }
                    // Nor through the body: it slides round it.
                    if (round) { const e = sub(add(from, S.d, L[k]), mid), x = [0, 1, 2].map((j) => (Q[3 * j] * e[0] + Q[3 * j + 1] * e[1] + Q[3 * j + 2] * e[2]) / round.r[j]), deep = len(x); if (deep < away[k]) { const n = unit(app(Q, x.map((v, j) => v / round.r[j]))); S.d = unit(sub(add(mid, app(Q, x.map((v, j) => v / deep * away[k] * round.r[j]))), from)); const g = dot(S.v, n); if (g < 0) S.v = add(S.v, n, -g); } }
                }
                if (free < 1) { const d = unit(add(held, sub(S.d, held), free)), k = 1 - free; S.d = unit(add(S.d, sub(d, S.d), k)); S.v = S.v.map((v) => v * (1 - 0.2 * k)); if (!free) { S.d = held; S.v = [0, 0, 0]; } }
                was = posed.R; const now = toward(held, S.d, turned); P = k ? add(P, app(R, long[k - 1])) : posed.p; R = now;
                const o = 16 * i, f = frames[s].at; for (let e = 0; e < 3; e++) { for (let c = 0; c < 3; c++) f[o + 4 * e + c] = R[3 * e + c]; f[o + 12 + e] = P[e]; }
            }
        };
        // (It has hung for a while as it begins.)
        const first = Float32Array.from(frames[0].at); run(0, rate * 2); for (const S of state) S.v = [0, 0, 0]; frames[0].at.set(first); for (let s = 0; s < n; s++) run(s);
    }
}
