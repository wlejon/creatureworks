// A crowd of small ones, each with its own mind, and not much in it. What one does is told to all; each hears it when it gets to it, and takes its own time: that is what makes them many, and not one drawn often.
//   const C = crowded(act) -> { time, rate, n, steps, S (Float32Array, WIDE a one a step; SAYS has what is where), seed (xyz a step, if the act has one), said }
// act: { time, n, late: how slow the first of them is (s), at: [[x, z, yaw]...], you: [x, y, z] where they think you are, seed: { keys: [[t, x, y, z]...], on: [[from, to, who]...] }, cues: [{ t, who, from: whose doing it was (they hear it as far as they are off), pace (m/s), sharp: no dawdling, ...what }] }
// what: set: { tall -1..1, crouch, puff, lid, wide, gape, shiver, up (its plume), nod, tilt }; look: 'seed' | 'you' | one of them | [x, y, z] | null (as it likes); face: the same, or { yaw };
//   go: [x, z] | { behind, gap } | 'seed' | null, speed; hop: { n, high, every }; jump: { to: [x, y, z] (y: what it stands on), high, misses }; thrown: [x, y, z] m/s, spin; put: [x, y, z], there all at once; peep: s; sway: how far all of them lean who stand on one another
export const WIDE = 24, SAYS = { x: 0, y: 1, z: 2, yaw: 3, pitch: 4, roll: 5, squash: 6, gyaw: 7, gpitch: 8, lid: 9, wide: 10, gape: 11, px: 12, pz: 13, feet: 14 /* 4 each: x, y, z, yaw */, puff: 22, up: 23 };
export const LEG = 0.085, TALL = 0.33, ROUND = 0.137;
const TAU = 2 * Math.PI, G = 9.81, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, near = (a) => a - TAU * Math.round(a / TAU);
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const CHANNELS = { tall: 12, crouch: 13, puff: 7, lid: 26, wide: 14, gape: 26, shiver: 9, up: 8, nod: 12, tilt: 9 };
/** Somewhere along its keys, evenly. */
function along(keys, t) { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], p = keys[i - 1] ?? a, n = keys[i + 2] ?? b, h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u; return [1, 2, 3].map((e) => { const m = (b[e] - p[e]) / (b[0] - p[0]), k = (n[e] - a[e]) / (n[0] - a[0]); return (2 * u3 - 3 * u2 + 1) * a[e] + (u3 - 2 * u2 + u) * h * m + (3 * u2 - 2 * u3) * b[e] + (u3 - u2) * h * k; }); }

const keyed = (keys = []) => (t) => { let v = 0; for (const [at, to, over = 0.5] of keys) { if (t <= at) break; const u = Math.min(1, (t - at) / over); v = mix(v, to, u * u * (3 - 2 * u)); } return v; };

export function crowded(act) {
    const rate = 60, sub = 2, dt = 1 / (rate * sub), n = act.n, steps = Math.floor(act.time * rate), S = new Float32Array(WIDE * n * steps), seeds = act.seed ? new Float32Array(3 * steps) : null, r = seeded(act.number ?? 5), said = { fast: [0, 0, 0], close: [9, 0, 0, 0], slid: [0, 0, 0] };
    const all = act.at.map(([x, z, yaw], i) => ({
        i, p: [x, 0, z], v: [0, 0, 0], yaw, turn: 0, floor: 0, air: false, spin: 0, over: 0, perch: null, slow: i === 0 ? act.late ?? 1.2 : 0.04 + 0.22 * r() ** 2, quirk: r(), beat: TAU * r(),
        want: { tall: 0, crouch: 0, puff: 0, lid: 0, wide: 0, gape: 0, shiver: 0, up: 0.6, nod: 0, tilt: 0 }, now: { tall: 0, crouch: 0, puff: 0, lid: 0, wide: 0, gape: 0, shiver: 0, up: 0.6, nod: 0, tilt: 0 }, look: null, face: null, go: null, speed: 0.5, hop: null, jump: null, peep: 0, blink: 0.4 + 3 * r(), glance: r(), gy: 0, gp: 0, seeks: [0, 0],
        pitch: 0, pitchv: 0, roll: 0, rollv: 0, sq: 1, sqv: 0, px: 0, pz: 0, pxv: 0, pzv: 0, was: [0, 0, 0], foot: [-1, 1].map((s) => ({ s: -s, at: [0, 0, 0], yaw, from: null, to: null, u: 1, over: 0.1 })), todo: [], bumped: 0,
    }));
    const home = (a, f, lead = 0) => { const c = Math.cos(a.yaw), s = Math.sin(a.yaw), o = 0.05 * f.s; return [a.p[0] + c * o + a.v[0] * lead, a.p[2] - s * o + a.v[2] * lead]; };
    for (const a of all) for (const f of a.foot) { const [x, z] = home(a, f); f.at = [x, a.floor, z]; }
    const cues = [...act.cues].sort((a, b) => a.t - b.t); let next = 0, lean = 0, leanv = 0, leans = 0, t = 0, seed = [0, 9, 0], carried = 0, nose = [0, 9, 0], blows = 0;
    // (Somebody big among them: `nose`, the keys of where that is; `breathes`, [t, how hard (m/s2; above 0: in), over]; `solid`, [[keys, how wide]...] what of it they cannot go through.)
    const breath = keyed(act.breathes);
    const who = (w) => (w === undefined || w === 'all' ? all : w === 'rest' ? all.slice(1) : [w].flat().map((i) => all[i]));
    const top = (a) => [a.p[0], a.p[1] + LEG * (1 - 0.8 * a.now.crouch) + TALL * a.sq, a.p[2]], eye = (a) => [a.p[0], a.p[1] + LEG + 0.22, a.p[2]];
    const place = (w) => (w === 'seed' ? seed : w === 'you' ? act.you : w === 'nose' ? nose : typeof w === 'number' ? eye(all[w]) : w);
    for (const a of all) { const first = cues.filter((c) => c.t <= 0 && who(c.who).includes(a)); for (const c of first) { if (c.set) { Object.assign(a.want, c.set); Object.assign(a.now, c.set); } } }
    // (A function, and called: a loop that runs but once is never made quick.)
    const tick = (k) => {
        t = k * dt;
        for (; next < cues.length && cues[next].t <= t; next++) { const c = cues[next]; if (c.sway !== undefined) leans = c.sway;
            // (A ring to stand in: each takes the next place round it from where it is now, so none has to get by another.)
            if (c.ring) { const [X, Z] = c.about ?? [0, 0], round = (x, z) => { const a = Math.atan2(x - X, z - Z); return a < 0 ? a + TAU : a; }, sorted = c.ring.map((g) => ({ g, a: round(...g) })).sort((p, q) => p.a - q.a), them = who(c.who).map((a) => ({ a, at: round(a.p[0], a.p[2]) })).sort((p, q) => p.at - q.at); them.forEach(({ a }, j) => a.todo.push([c.t + a.slow * r(), { go: sorted[j % sorted.length].g, speed: c.speed }])); continue; }
who(c.who).forEach((a, j) => { const far = c.from === undefined ? 0 : Math.hypot(...(typeof c.from === 'number' ? all[c.from].p : c.from).map((v, e) => v - a.p[e])); a.todo.push([c.t + (c.sharp ? 0 : a.slow * (0.7 + 0.6 * r())) + far / (c.pace ?? 1.6) + (c.each ?? 0) * j, c]); }); }
        if (act.seed) { const q = along(act.seed.keys, t); const on = act.seed.on?.find(([a, b]) => t > a - 0.5 && t < b); carried = on ? clamp((t - on[0] + 0.5) / 0.5, 0, 1) : 0; if (on) { const h = top(all[on[2]]), e = carried * carried * (3 - 2 * carried); seed = q.map((v, i) => mix(v, h[i] + (i === 1 ? 0.015 : 0), e)); } else seed = q; }
        if (act.nose) { nose = along(act.nose, t); blows = breath(t); }
        leanv += (60 * (leans - lean) - 5 * leanv) * dt; lean += leanv * dt;
        for (const a of all) {
            // What has got to it by now, it does.
            for (let i = 0; i < a.todo.length; i++) if (a.todo[i][0] <= t) { const c = a.todo.splice(i--, 1)[0][1]; if (c.set) Object.assign(a.want, c.set); for (const w of ['look', 'face', 'go', 'speed']) if (c[w] !== undefined) a[w] = c[w]; if (c.hop) a.hop = { every: 0.34, ...c.hop, at: t }; if (c.jump) a.jump = { high: 0.1, ...c.jump, at: t }; if (c.peep) a.peep = t + c.peep; if (c.away) { const x = a.p[0] - c.away[0], z = a.p[2] - c.away[1], l = Math.hypot(x, z) || 1; a.perch = null; a.air = true; a.floor = 0; a.v = [c.away[2] * x / l, c.away[3] * (0.8 + 0.4 * r()), c.away[2] * z / l]; a.spin = (c.away[4] ?? 0) * (0.6 + 0.8 * r()); a.go = null; a.hop = null; a.jump = null; } if (c.put) { a.p = [...c.put]; a.perch = null; } /* (by whoever had it) */ if (c.thrown) { a.perch = null; a.air = true; a.floor = 0; a.v = c.thrown.map((v) => v * (0.75 + 0.5 * r())); a.spin = c.spin ?? 0; a.go = null; } }
            const w = { ...a.want }, N = a.now; if (a.peep > t) { w.gape = Math.max(w.gape, 0.75); w.tall += 0.35; }
            if (t > a.blink) { if (t > a.blink + 0.1) a.blink = t + 0.12 + (r() < 0.2 ? 0.1 : 1 + 4 * r()); w.lid = 1; }
            const still = !a.air && !a.perch;
            // It gathers itself before it leaves the ground.
            let gather = 0; const leaps = (up, v) => { a.air = true; a.v = [v[0], up, v[1]]; a.sqv += 5; };
            if (a.jump && (still || a.perch)) { gather = 1; if (t > a.jump.at + 0.15) { const { to, high, misses } = a.jump, rise = Math.max(0.03, to[1] - a.p[1] + high), up = Math.sqrt(2 * G * rise), T = up / G + Math.sqrt(2 * Math.max(0.005, rise - (to[1] - a.p[1])) / G), s = misses ?? 1; leaps(up * Math.sqrt(s), [s * (to[0] - a.p[0]) / T, s * (to[2] - a.p[2]) / T]); a.perch = null; a.floor = misses ? 0 : to[1]; a.seat = misses ? null : to; a.jump = null; a.go = null; } }
            else if (a.hop && still) { if (t > a.hop.at) { gather = 1; if (t > a.hop.at + 0.09) { leaps(Math.sqrt(2 * G * a.hop.high * (0.7 + 0.6 * r())), [a.v[0], a.v[2]]); a.hop.at += a.hop.every * (0.85 + 0.3 * r()); if (--a.hop.n <= 0) a.hop = null; } } }
            if (gather) w.crouch = Math.max(w.crouch, 0.8);
            for (const c in CHANNELS) N[c] += (w[c] - N[c]) * Math.min(1, (c === 'crouch' && gather ? 28 : CHANNELS[c]) * dt);
            // Where it goes.
            if (a.air) { a.v[1] -= G * dt; for (let e = 0; e < 3; e++) a.p[e] += a.v[e] * dt; a.over += a.spin * dt; if (a.v[1] < 0 && a.p[1] <= a.floor) { a.p[1] = a.floor; a.sqv += 1.6 * a.v[1]; if (a.spin && a.v[1] < -1.1) { a.v[1] *= -0.34; a.v[0] *= 0.6; a.v[2] *= 0.6; a.spin *= 0.6; } else { a.air = false; a.v[1] = 0; a.v[0] *= 0.35; a.v[2] *= 0.35; a.spin = 0; a.over = near(a.over); if (a.seat) { a.perch = a.seat; a.seat = null; a.v = [0, 0, 0]; } for (const f of a.foot) { const [x, z] = home(a, f); f.at = [x, a.floor, z]; f.u = 1; f.yaw = a.yaw; } } } }
            else {
                a.over += (0 - a.over) * Math.min(1, 7 * dt);
                if (a.perch) { const [x, y, z] = a.perch, q = lean * y * y; for (const [e, v] of [[0, x + (a.p[1] > 0 ? q : 0)], [1, y - 0.12 * Math.abs(q)], [2, z]]) { const p = a.p[e]; a.p[e] += (v - p) * Math.min(1, 20 * dt); a.v[e] = 0; } }
                else {
                    let vx = 0, vz = 0; if (a.go) { let g = a.go === 'seed' ? [seed[0], seed[2]] : a.go, gap = 0.015; if (g.behind !== undefined) { const b = all[g.behind], c = act.way ?? [1, 0]; g = [b.p[0] - c[0] * g.gap, b.p[2] - c[1] * g.gap]; } const dx = g[0] - a.p[0], dz = g[1] - a.p[2], d = Math.hypot(dx, dz); if (d > gap) { const s = Math.min(a.speed * (0.9 + 0.25 * a.quirk), 5 * d); vx = dx / d * s; vz = dz / d * s; } else if (Array.isArray(a.go)) a.go = null; }
                    const f = Math.min(1, 9 * dt); a.v[0] += (vx - a.v[0]) * f; a.v[2] += (vz - a.v[2]) * f; a.p[0] += a.v[0] * dt; a.p[2] += a.v[2] * dt; a.p[1] = a.floor;
                }
            }
            // Where it looks: at what it was told of, or at whatever there is; and it turns after its eyes when they go too far.
            if (t > a.glance) { a.glance = t + 0.5 + 2.2 * r(); if (a.look === null) { const b = r() < 0.6 ? all[Math.floor(r() * n)] : null; a.own = b && b !== a ? b.i : [a.p[0] + 2 * (r() - 0.5) + Math.sin(a.yaw), 0.5 * r(), a.p[2] + 2 * (r() - 0.5) + Math.cos(a.yaw)]; a.want.tilt = r() < 0.4 ? 0.5 * (r() - 0.5) : 0; } else a.seeks = [0.1 * (r() - 0.5), 0.08 * (r() - 0.5)]; }
            const see = place(a.look ?? a.own ?? [a.p[0] + Math.sin(a.yaw), 0.3, a.p[2] + Math.cos(a.yaw)]), E = eye(a), dx = see[0] - E[0], dy = see[1] - E[1], dz = see[2] - E[2], to = Math.atan2(dx, dz), high = Math.atan2(dy, Math.hypot(dx, dz) + 0.05), moving = Math.hypot(a.v[0], a.v[2]) > 0.12 && !a.perch && !a.air;
            let aim = a.yaw; if (a.face !== null) { if (a.face.yaw !== undefined) aim = a.face.yaw; else { const q = place(a.face); aim = Math.atan2(q[0] - a.p[0], q[2] - a.p[2]); } } else if (moving) aim = Math.atan2(a.v[0], a.v[2]) + clamp(0.5 * near(to - Math.atan2(a.v[0], a.v[2])), -0.5, 0.5); else if (N.lid < 0.8) { const o = near(to - a.yaw); a.off = Math.abs(o) > 0.45 ? true : Math.abs(o) < 0.1 ? false : a.off; if (a.off) aim = to; }
            a.turn += (190 * near(aim - a.yaw) - 26 * a.turn) * dt; a.turn = clamp(a.turn, -11, 11); a.yaw += a.turn * dt;
            const ey = clamp(near(to - a.yaw), -0.6, 0.6) + a.seeks[0], ep = clamp(high, -0.9, 1.1) * (N.lid < 0.9 ? 1 : 0); a.gy += (ey - a.gy) * Math.min(1, 38 * dt); a.gp += (0.45 * ep + a.seeks[1] - a.gp) * Math.min(1, 38 * dt);
            let wind = [0, 0]; if (blows) { const x = nose[0] - a.p[0], z = nose[2] - a.p[2], l = Math.hypot(x, z) || 1, k = blows * Math.exp(-l / 1.6); wind = [x / l * k, z / l * k]; if (!a.perch) { a.v[0] += wind[0] * dt; a.v[2] += wind[1] * dt; } }
            // How it hangs together: it leans into what it does, waddles, gives under itself and springs back; its plume comes after.
            const ax = (a.v[0] - a.was[0]) / dt, ay = (a.v[1] - a.was[1]) / dt, az = (a.v[2] - a.was[2]) / dt, c = Math.cos(a.yaw), s = Math.sin(a.yaw), fwd = a.v[0] * s + a.v[2] * c, af = clamp(ax * s + az * c, -14, 14), al = clamp(ax * c - az * s, -14, 14); a.was = [...a.v];
            const step = a.foot.map((f) => (f.u < 1 ? Math.sin(Math.PI * f.u) : 0)), shake = N.shiver * 0.05 * Math.sin(TAU * 13 * t + a.beat);
            a.pitchv += (230 * (-0.62 * ep + 0.22 * fwd + 0.02 * af + N.nod + 0.12 * N.crouch + (a.air && !a.spin ? -0.04 * a.v[1] : 0) - a.pitch) - 17 * a.pitchv) * dt; a.pitch += a.pitchv * dt; a.rollv += (260 * (0.16 * (step[0] - step[1]) * (a.foot[0].s > 0 ? 1 : -1) - 0.02 * al - 0.03 * a.turn * Math.min(1, fwd) + N.tilt - (a.perch ? 0.9 * lean * a.p[1] : 0) + shake - a.roll) - 18 * a.rollv) * dt; a.roll += a.rollv * dt;
            const wish = 1 + 0.17 * N.tall - 0.16 * N.crouch + 0.04 * Math.max(...step) + 0.018 * Math.sin((N.lid > 0.8 ? 1.6 : 4.2) * t + a.beat) * (N.lid > 0.8 ? 1.8 : 1); a.sqv += (520 * (wish - a.sq) - 15 * a.sqv) * dt; a.sq = clamp(a.sq + a.sqv * dt, 0.55, 1.45);
            a.pxv += 22 * (wind[0] * s + wind[1] * c) * dt; a.pzv += 22 * (wind[0] * c - wind[1] * s) * dt;
            const back = mix(-1.35, 0.12, N.up); a.pxv += (170 * (back - a.px) - 5.5 * a.pxv - 1.9 * clamp(af, -12, 12) - 14 * a.sqv * 0.25 - 9 * a.pitchv * 0.4) * dt; a.px = clamp(a.px + a.pxv * dt, -2, 1.6); a.pzv += (170 * (0 - a.pz) - 5.5 * a.pzv + 1.9 * clamp(al, -12, 12) + 5 * a.rollv * 0.5 + 2.2 * a.turn) * dt; a.pz = clamp(a.pz + a.pzv * dt, -1.6, 1.6);
        }
        // They have room for one each.
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = all[i], b = all[j]; if (a.perch || b.perch || a.seat || b.seat || Math.abs(a.p[1] - b.p[1]) > 0.3) continue; const dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2], d = Math.hypot(dx, dz) || 1e-4, R = 0.265; if (d < said.close[0]) said.close = [d, t, i, j]; if (d < R) { const x = dx / d, z = dz / d, push = Math.min(0.5 * (R - d), 0.012), hit = (a.v[0] - b.v[0]) * x + (a.v[2] - b.v[2]) * z; a.p[0] -= x * push; a.p[2] -= z * push; b.p[0] += x * push; b.p[2] += z * push; if (hit > 0.05) { const h = 0.75 * hit; a.v[0] -= x * h; a.v[2] -= z * h; b.v[0] += x * h; b.v[2] += z * h; } } }
        for (const [keys, wide] of act.solid ?? []) { const q = along(keys, t); if (q[1] < 0.75) for (const a of all) { const x = a.p[0] - q[0], z = a.p[2] - q[2], l = Math.hypot(x, z) || 1e-3, R = wide + 0.14; if (l < R && a.p[1] < 1) { const v = a.v[0] * x / l + a.v[2] * z / l; a.p[0] += x / l * Math.min(R - l, 0.02); a.p[2] += z / l * Math.min(R - l, 0.02); if (v < 0) { a.v[0] -= 1.5 * v * x / l; a.v[2] -= 1.5 * v * z / l; if (v < -0.6) a.sqv += 4 * v; } } } }
        // Their feet: down, until what is over them has gone too far on.
        for (const a of all) {
            const [f, g] = a.foot, fast = Math.hypot(a.v[0], a.v[2]), away = a.air || a.perch;
            for (const q of a.foot) {
                if (away) { const c = Math.cos(a.yaw), s = Math.sin(a.yaw), o = 0.05 * q.s, b = a.air && !a.perch ? -0.02 - 0.015 * clamp(a.v[1], -2, 2) * (q.s > 0 ? 1 : 0.6) : 0.035, u = a.perch ? 0.035 : clamp(0.02 * a.v[1], -0.03, 0.04) - 0.005; const to = [a.p[0] + c * o + s * b, a.p[1] + (a.perch ? 0.0 : -u + 0.01), a.p[2] - s * o + c * b]; for (let e = 0; e < 3; e++) q.at[e] += (to[e] - q.at[e]) * Math.min(1, 45 * dt); q.yaw = a.yaw; q.u = 1; continue; }
                if (q.u < 1) { q.u = Math.min(1, q.u + dt / q.over); const [x, z] = home(a, q, 0.6 * q.over + 0.02); q.to = [x, z]; const e = q.u * q.u * (3 - 2 * q.u); q.at = [mix(q.from[0], x, e), a.floor + (0.028 + 0.02 * fast) * Math.sin(Math.PI * q.u), mix(q.from[2], z, e)]; q.yaw += near(a.yaw - q.yaw) * Math.min(1, 20 * dt); if (q.u === 1) q.at[1] = a.floor; }
            }
            if (!away) { const off = (q) => { const [x, z] = home(a, q, 0.02); return Math.hypot(x - q.at[0], z - q.at[2]) + 0.05 * Math.abs(near(a.yaw - q.yaw)); }, over = clamp(0.13 - 0.045 * fast, 0.065, 0.13), [first, o] = off(f) > off(g) ? [f, off(f)] : [g, off(g)], other = first === f ? g : f; if (o > 0.022 + 0.03 * Math.min(1, fast) && first.u === 1 && other.u > (fast > 0.5 ? 0.75 : 0.999)) { first.u = 0; first.from = [...first.at]; first.over = over; } const l = Math.max(off(f), off(g)); if (l > said.slid[0]) said.slid = [l, t, a.i]; if (fast > said.fast[0]) said.fast = [fast, t, a.i]; }
        }
        if (k % sub === 0) { const s = k / sub; for (const a of all) S.set([...a.p, a.yaw, a.pitch + a.over, a.roll, a.sq, a.gy, a.gp, clamp(a.now.lid, 0, 1), a.now.wide, a.now.gape, a.px, a.pz, ...a.foot.flatMap((f) => [...f.at, f.yaw]), a.now.puff, 1 - 0.8 * a.now.crouch], WIDE * (s * n + a.i)); seeds?.set(seed, 3 * s); }
    };
    for (let k = 0; k < steps * sub; k++) tick(k);
    return { time: act.time, rate, n, steps, S, seed: seeds, said };
}
