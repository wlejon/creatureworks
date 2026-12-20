// A centipede that begins to think about its legs (crawl.js's legs, each bent afresh each moment; its feet worked out once, 240 a second).
//   hundred(body, name) -> { time, score, at(t) -> 16 numbers a bone, said }
// It lies along a way (its turns by how far along: `bends`), its head `gone` (m) along it. score.parts:
//   run 0..1 (its legs go by themselves, by how far it has gone; at 0 each foot stays until it is told, or left behind), hump (its middle up, rad), roll (over, to its left), rear (its fore part up), coil (its fore part round to its left),
//   jumble (how far from a line its plates are), sink, splay (its feet out), kick (how hard its legs go when they touch nothing), look, nod, cock, feel (its feelers up), spread, probe, trail
// score.steps: [{ t, leg, side, takes, lift, along, out }...]: one foot taken up and put down on purpose.
import { app, mul, rx, ry, rz } from "./gait.js"; import { basis, bend, flip, joints, stand } from "./crawl.js"; import { moved } from "./act.js";
const TAU = 2 * Math.PI, RATE = 240, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, frac = (x) => x - Math.floor(x), seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mid = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), back = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)), wave = (t, side, { from = 0, n = 20, every = 0.06, lift = 0.1, takes = 0.26 } = {}) => row(n, (i) => ({ t: t + every * i, leg: from + i, side, lift, takes }));
export const HUNDREDS = {
    // It has forty legs, and runs as water does. Then it happens to see one of them. Look at that! It goes up. It goes down. And the next: all the way along.
    // So: how does one walk? This one, and then that one; no; the other. It lies down flat. What if the last ones went first? (It comes up in the middle, and goes over.)
    // It lies on its back and thinks nothing at all. There is a smell of something. And it has run right round the toadstools before it thinks of its legs again; and it very nearly does.
    centipede_thinks: {
        time: 54,
        view: [[0, 1.0, -0.2, 0.2], [6.0, 0.55, -0.5, 0.2, 1.8, -0.1], [10.6, 0.85, -0.6, 0.12, 1.2], [14.2, 0.9, -0.4, 0.14, 1.5], [23.6, 0.95, -0.4, 0.2, 2], [30, 0.75, 0.0, 0.1, 2.4], [37.8, 1.1, 0.6, 0.05, 1.4, -0.8], [45.0, 0.62, 0.5, 0.2, 1.6, 0.0], [50.8, 1.15, 1.3, 0.14, 1.5]],
        start: [-4.9, -0.5], bends: (s) => (s < 6.3 ? 0.95 * Math.cos(TAU * s / 1.5) * ease((6.3 - s) / 0.8) : s > 7.9 && s < 7.9 + TAU * 0.75 ? 1 / 0.75 : s > 13.4 ? 0.7 * Math.sin(TAU * (s - 13.4) / 1.5) : 0),
        gone: [[-1, 2.3, 0.1], [0.1, 7.2, 5.6], [14.5, 7.25, 0.16], [15.4, 7.31, 0.16], [16.1, 7.28, 0.2], [16.7, 7.36, 0.16], [17.2, 7.43, 0.14], [17.6, 7.5, 0.14], [18.0, 7.44, 0.2], [18.5, 7.56, 0.16], [18.9, 7.64, 0.16], [19.3, 7.7, 0.3], [38.3, 13.0, 6.2], [50.4, 20.5, 4.6]],
        steps: [
            { t: 8.3, leg: 10, side: '-', takes: 1.9, lift: 0.2, out: 0.02 }, { t: 10.5, leg: 10, side: '-', takes: 0.3, lift: 0.08 }, { t: 10.95, leg: 11, side: '-', takes: 0.35, lift: 0.14 }, { t: 11.4, leg: 12, side: '-', takes: 0.35, lift: 0.14 }, ...wave(11.85, '-', { from: 13, n: 7, every: 0.09, lift: 0.12 }), ...wave(13.1, '-', { from: 0, every: 0.03, lift: 0.07, takes: 0.2 }),
            ...row(34, (i) => ({ t: 14.4 + 0.165 * i, leg: (i * 7) % 20, side: i % 3 ? '-' : '+', takes: 0.24, lift: 0.05 + 0.07 * ((i * 5) % 4) / 3, along: 0.11 * Math.sin(2.4 * i), out: 0.05 * Math.sin(4.1 * i) })),
            ...row(20, (i) => ({ t: 20.1 + 0.004 * ((i * 7) % 20), leg: i, side: '-', takes: 0.2, lift: 0.05, out: 0.05 })), ...row(20, (i) => ({ t: 20.1 + 0.004 * ((i * 3) % 20), leg: i, side: '+', takes: 0.2, lift: 0.05, out: 0.05 })),
            ...wave(22.4, '-', { every: 0.02, lift: 0.04, takes: 0.2 }), ...wave(22.4, '+', { every: 0.02, lift: 0.04, takes: 0.2 }), { t: 48.0, leg: 10, side: '-', takes: 1.6, lift: 0.2, out: 0.02 },
        ],
        parts: {
            run: [[-1, 1, 0.1], [5.7, 0, 0.1], [38.25, 1, 0.1], [44.6, 0, 0.1], [50.35, 1, 0.1]],
            rear: [[5.9, 0.12, 0.5], [7.4, 0.62, 0.8], [10.5, 0.2, 0.5], [13.9, 0.35, 0.4], [14.4, 0.08, 0.3], [20.15, 0, 0.1], [22.2, 0.1, 0.4], [23.2, 0.5, 0.5], [24.4, 0.08, 0.6], [38.2, 0, 0.2], [45.1, 0.1, 0.4], [47.0, 0.6, 0.7], [49.9, 0, 0.3]],
            coil: [[6.4, 0.35, 0.4], [7.2, -1.65, 0.8], [10.5, -1.0, 0.4], [11.4, -1.7, 1.6], [13.4, 0, 0.5], [15.0, -0.5, 0.3], [16, 0.5, 0.3], [17, -0.6, 0.3], [18.2, 0.2, 0.4], [19.2, 0, 0.3], [23.1, -1.5, 0.5], [24.3, 0, 0.5], [46.9, -1.6, 0.7], [49.8, 0, 0.35]],
            jumble: [[14.4, 0.6, 0.8], [17, 1.2, 1], [20.1, 0, 0.12], [24.6, 0.3, 1], [28, 0, 0.3]], sink: [[14, 0.015, 0.2], [20.1, -0.072, 0.13], [22.3, 0.0, 0.4], [33.8, -0.01, 0.6], [38, 0, 0.2]], splay: [[20.05, 0.35, 0.1], [22.2, 0, 0.2]],
            hump: [[24.5, 1.22, 3.2], [27.95, 0, 0.5]], roll: [[27.5, 0.35, 0.4], [27.95, Math.PI, 0.42], [30.2, Math.PI + 0.25, 0.3], [30.7, Math.PI - 0.25, 0.4], [31.3, Math.PI, 0.4], [37.3, TAU, 0.42]], kick: [[27.9, 1.3, 0.1], [31.6, 0.6, 1], [33, 0.12, 1.5], [36.9, 0.5, 0.2], [37.9, 1, 0.2]],
            look: [[6.2, 0.3, 0.2], [7.3, -0.5, 0.4], [10.5, -0.2, 0.3], [13.7, 0, 0.2], [15.0, -0.3, 0.2], [16, 0.4, 0.2], [17, -0.4, 0.2], [18.2, 0.4, 0.2], [19.4, 0, 0.2], [21, 0.4, 0.5], [21.7, -0.3, 0.5], [22.4, 0, 0.3], [23.3, -0.4, 0.3], [24.4, 0, 0.3], [34.2, 0.3, 1.5], [36.5, -0.3, 0.2], [37.6, 0, 0.2], [47.1, -0.5, 0.4], [49.7, 0.4, 0.1], [49.85, -0.4, 0.1], [50.0, 0.4, 0.1], [50.15, 0, 0.12]],
            nod: [[7.4, 0.7, 0.5], [10.5, 0.4, 0.3], [13.8, -0.2, 0.3], [14.6, 0.5, 0.3], [20.1, 0, 0.1], [23.2, 0.5, 0.4], [24.4, 0.3, 0.4], [28, 0, 0.2], [36.5, -0.3, 0.2], [38, 0, 0.2], [47, 0.7, 0.5], [49.6, 0, 0.1]], cock: [[8.7, 0.35, 0.2], [10.3, -0.25, 0.2], [13.6, 0, 0.2], [17.3, 0.4, 0.2], [18.4, -0.3, 0.2], [19.4, 0, 0.2], [23.5, 0.3, 0.2], [24.4, 0, 0.2], [48.2, 0.35, 0.2], [49.4, 0, 0.15]],
            feel: [[5.8, 0.4, 0.3], [7.2, 0, 0.4], [8.9, 0.5, 0.2], [10.4, 0.1, 0.2], [13.7, 0.9, 0.2], [14.5, 0.1, 0.3], [20.1, -0.35, 0.12], [22.3, 0.2, 0.4], [28, 0.6, 0.2], [33.0, -0.15, 1.5], [36.4, 0.8, 0.12], [38.2, 0, 0.3], [45, 0.5, 0.3], [47, 0.1, 0.4], [48.4, 0.7, 0.2], [49.6, 0, 0.1]], spread: [[8.8, 0.5, 0.3], [13.7, 0.8, 0.2], [14.6, 0.2, 0.3], [20.1, 0.9, 0.12], [22.4, 0.1, 0.4], [33, 0.7, 1.5], [36.4, -0.2, 0.12], [38.2, 0.1, 0.3], [48.4, 0.5, 0.2], [50, 0.1, 0.2]], probe: [[-1, 1, 0.1], [5.8, 0.5, 0.2], [8.8, 0.1, 0.2], [14.4, 1, 0.3], [20.1, 0, 0.1], [22.4, 0.6, 0.4], [28, 0.6, 0.2], [32.5, 0.05, 1], [36.4, 1.4, 0.1], [38.2, 1, 0.2], [45, 0.4, 0.3], [50.3, 1, 0.2]],
        },
    },
};
const NAMES = ['run', 'rear', 'coil', 'jumble', 'sink', 'splay', 'hump', 'roll', 'kick', 'look', 'nod', 'cock', 'feel', 'spread', 'probe'], STEP = 0.3, DUTY = 0.56, FORE = 8, SEGS = 21;
export function hundred(body, name) {
    const score = HUNDREDS[name], { time } = score, { bones, legs } = body, nb = bones.length, of = (n) => bones.findIndex((b) => b.name === n), seg = row(SEGS, (i) => of(`seg${i}`)), L = legs.map((l) => ({ ...l.plan, bone: l.bone, side: l.side, n: Number(l.name.match(/\d+/)[0]), k: l.name.slice(-1) })), rest = stand(L), own = new Set(L.flatMap((l) => [0, 1, 2, 3].map((k) => l.bone + k))), random = seeded(3);
    for (const l of L) l.on = (0.14 * (19 - l.n) + (l.side > 0 ? 0 : 0.5)) % 1;
    const ch = Object.fromEntries(NAMES.map((n) => [n, moved(score.parts[n] ?? [], { from: 0, to: time, loose: n === 'roll' || n === 'hump' ? 1 : 0.7 })])), gone = (t) => { let v = 2.3; for (const [a, to, over] of score.gone) { if (t <= a) break; const u = clamp((t - a) / over); v = mix(v, to, over > 2 ? (u < 0.08 ? 6.5 * u * u : u > 0.92 ? 1 - 6.5 * (1 - u) ** 2 : (u - 0.04) / 0.92) : ease(u)); } return v; };
    // (Its way, a hundred places to a metre.)
    const N = 2400, W = new Float32Array(3 * N); { let x = score.start[0] - 2.3, z = score.start[1], a = Math.PI / 2; for (let i = 0; i < N; i++) { W.set([x, z, a], 3 * i); a += 0.01 * score.bends(0.01 * i); x += 0.01 * Math.sin(a); z += 0.01 * Math.cos(a); } }
    const way = (s) => { const f = clamp(100 * s, 0, N - 1.01), i = Math.floor(f), u = f - i, o = 3 * i; return [mix(W[o], W[o + 3], u), mix(W[o + 1], W[o + 4], u), mix(W[o + 2], W[o + 5], u)]; };
    const Z = seg.map((b) => bones[b].at[2]), Y = bones[seg[0]].at[1], HEAD = Z[0];
    /** Its plates: where each is and which way; how far along the way each is. */
    const trunk = (t) => {
        const g = gone(t), v = Object.fromEntries(NAMES.map((n) => [n, ch[n](t)])), along = new Array(SEGS), up = new Array(SEGS), pitch = new Array(SEGS); let s = g, y = 0;
        for (let i = 0; i < SEGS; i++) { const u = clamp((i - 5) / 13), p = v.hump * Math.sin(TAU * u); if (i) { const l = Z[i - 1] - Z[i], q = (p + pitch[i - 1]) / 2; s -= l * Math.cos(q); y += l * Math.sin(q); } along[i] = s; up[i] = Math.max(0, y); pitch[i] = p; }
        // (It goes over from its middle outward.)
        const M = new Array(SEGS), P = new Array(SEGS), roll = row(SEGS, (i) => ch.roll(t - 0.012 * Math.abs(i - 11))), wob = row(SEGS, (i) => Math.sin(1.1 * i + 5 * t) * Math.sin(0.7 * i - 3.1 * t));
        for (let i = 0; i < SEGS; i++) { const [x, z, a] = way(along[i]), off = 0.055 * v.jumble * wob[i], h = Math.abs(Math.sin(roll[i])); M[i] = mul(ry(a + 0.35 * v.jumble * Math.cos(1.1 * i + 5 * t) * 0.6), mul(rx(pitch[i] + 0.12 * v.jumble * wob[i]), rz(roll[i]))); P[i] = [x + off * Math.cos(a), Y + v.sink + up[i] + 0.12 * h - 0.03 * (1 - Math.cos(roll[i])) / 2 + 0.018 * v.jumble * (1 + wob[(i + 5) % SEGS]), z - off * Math.sin(a)]; }
        // (Its fore part taken up off the ground and round.)
        let m = null; const from = [...P], as = [...M]; for (let i = FORE - 1; i >= 0; i--) { const w = Math.sin(Math.PI * (FORE - i) / (FORE + 1)) * 1.6 / FORE, bent = i < 3 ? -0.55 : 1; m = mul(ry(v.coil * w), rx(-v.rear * w * bent * 1.3)); const A = as[i + 1], local = mul(flip(A), as[i]), was = back(A, sub(from[i], from[i + 1])), R = M[i + 1]; P[i] = add(P[i + 1], app(R, app(m, was))); M[i] = mul(mul(R, m), local); if (P[i][1] < Y + Math.min(0, v.sink)) P[i][1] = Y + Math.min(0, v.sink); }
        return { v, M, P, along, roll, up };
    };
    const steps = Math.ceil(time * RATE) + 1, F = new Float32Array(3 * steps * L.length), feet = L.map(() => ({ p: null, from: null })), said = { steps: 0, short: [0, 0, ''] }, byLeg = L.map((l) => score.steps.filter((e) => e.leg === l.n && e.side === l.k).sort((a, b) => a.t - b.t));
    const home = (l, B, more = 0, aside = 0) => {
        // (Not running: where its own plate has it, wherever that has been taken.)
        if (B.v.run < 0.5) { const m = B.M[l.n], p = B.P[l.n], h = Math.hypot(m[2], m[8]) || 1, zx = m[2] / h, zz = m[8] / h, o = l.foot[0] * (1 + B.v.splay) + l.side * aside, f = l.foot[1] - Z[l.n] + more; return [p[0] + o * zz + f * zx, 0, p[2] - o * zx + f * zz]; }
        const s = B.along[l.n] + (l.foot[1] - Z[l.n]) + more, [x, z, a] = way(s), o = l.foot[0] * (1 + B.v.splay) + l.side * aside; return [x + o * Math.cos(a), 0, z - o * Math.sin(a)]; };
    for (let s = 0; s < steps; s++) {
        const t = s / RATE, B = trunk(t), g = gone(t), run = B.v.run > 0.5;
        L.forEach((l, i) => {
            const f = feet[i], seat = B.P[l.n], over = B.M[l.n][4], aloft = clamp(Math.max((seat[1] - Y - 0.045) / 0.07, (0.75 - over) / 0.4)); f.p ??= home(l, B);
            if (aloft > 0.98) { f.p = home(l, B); f.from = null; } else if (run) {
                // (By itself: down while it goes over it, then up, and to where it will be wanted.)
                const u = frac(g / STEP - l.on), since = u * STEP, lands = home(l, B, STEP * (1 - u) + STEP * DUTY / 2);
                if (u > DUTY && !f.runs && (u - DUTY) / (1 - DUTY) > 0.5) { f.from = null; f.p[1] = Math.max(0, f.p[1] - 1 / RATE); }
                else if (u > DUTY) { const a = (u - DUTY) / (1 - DUTY), h = a ** 0.88; if (!f.from || !f.runs) { f.from = [...f.p]; f.runs = true; f.a0 = a; } const e0 = clamp((a - f.a0) / Math.max(0.05, 1 - f.a0)), e = e0 - Math.sin(TAU * e0) / TAU; f.p = [mix(f.from[0], lands[0], e), 0.045 * (4 * h * (1 - h)) ** 1.8, mix(f.from[2], lands[2], e)]; }
                else { if (f.from) { if (f.runs) { f.p = home(l, B, STEP * DUTY / 2 - since); said.steps++; } f.from = null; f.runs = false; } const H = home(l, B);
                    // (Not where it should be as it sets off: one quick hop.)
                    if (!f.hop && Math.hypot(H[0] - f.p[0], H[2] - f.p[2]) > 0.115) f.hop = { t, from: [...f.p] };
                    if (f.hop) { const e = clamp((t - f.hop.t) / 0.07), G = home(l, B, 0.05); f.p = mid(f.hop.from, G, ease(e)); f.p[1] = mix(f.hop.from[1], 0, e) + 0.035 * Math.sin(Math.PI * e); if (e >= 1) f.hop = null; } else f.p[1] = Math.max(0, f.p[1] - 1 / RATE); }
                if (u > DUTY) f.hop = null;
            } else {
                if (f.runs) { f.runs = false; f.from = [...f.p]; f.t0 = t; f.takes = 0.16; f.lift = 0.01; f.y0 = f.p[1]; f.more = [0, 0]; }
                const e = byLeg[i].find((q) => q.t <= t && q.t > t - 1 / RATE); if (e) { f.from = [...f.p]; f.y0 = f.p[1]; f.t0 = t; f.takes = e.takes; f.lift = e.lift; f.more = [e.along ?? 0, e.out ?? 0]; f.slow = e.takes > 0.8; }
                if (!f.from) { const H = home(l, B), off = Math.hypot(H[0] - f.p[0], H[2] - f.p[2]); if (off > 0.095) { f.from = [...f.p]; f.y0 = 0; f.t0 = t; f.takes = 0.13 + 0.1 * random(); f.lift = 0.035 + 0.04 * random(); f.more = [(B.v.jumble > 0.2 ? 0.08 : 0.02) * (2 * random() - 1), 0.03 * B.v.jumble * (2 * random() - 1)]; f.slow = false; } }
                if (f.from) { const u = clamp((t - f.t0) / f.takes), e2 = ease(u), G = home(l, B, ...f.more), h = f.slow ? Math.min(1, 1.5 * Math.sin(Math.PI * u)) * (1 + 0.25 * Math.sin(16 * t)) : Math.sin(Math.PI * u) ** 1.2; f.p = [mix(f.from[0], G[0], e2), mix(f.y0 ?? 0, 0, e2) + f.lift * h, mix(f.from[2], G[2], e2)]; if (u >= 1) { f.p[1] = 0; f.from = null; said.steps++; } }
            }
            F.set(f.p, 3 * (s * L.length + i));
        });
    }
    const foot = (t, i) => { const f = clamp(t * RATE, 0, steps - 1.001), a = Math.floor(f), u = f - a, o = 3 * (a * L.length + i), p = o + 3 * L.length; return [0, 1, 2].map((e) => mix(F[o + e], F[p + e], u)); };
    const at = (t) => {
        t = clamp(t, 0, time - 1 / RATE); const B = trunk(t), { v } = B, M = new Array(nb), P = new Array(nb), out = new Float32Array(16 * nb); seg.forEach((b, i) => { M[b] = B.M[i]; P[b] = B.P[i]; });
        for (let i = 0; i < nb; i++) {
            if (own.has(i) || M[i]) continue; const { name: n, parent, at: r } = bones[i], s = n.includes('+') ? 1 : -1, k = Number(n.at(-1)); let m = null;
            if (n === 'head') m = mul(ry(v.look), mul(rx(v.nod), rz(v.cock))); else if (n.startsWith('fang')) m = ry(s * (0.03 + 0.05 * Math.sin(3.1 * t)));
            else if (n.startsWith('feel')) { const a = TAU * 2.6 * t + (s > 0 ? 0 : 2.2) - 0.7 * k, p = v.probe, idle = 0.03 * Math.sin(1.1 * t + s - 0.5 * k); m = mul(ry(s * (0.16 * v.spread + 0.05) + 0.12 * p * Math.sin(0.63 * a) + idle), rx(-0.24 * v.feel - 0.11 * p * Math.sin(a) + idle)); }
            else if (n.startsWith('trail')) m = mul(ry(0.09 * Math.sin(2.2 * t - 0.6 * k + s)), rx(0.04 * Math.sin(3.1 * t - 0.5 * k)));
            M[i] = m ? mul(M[parent], m) : M[parent]; P[i] = add(P[parent], app(M[parent], sub(r, bones[parent].at)));
            // (A feeler that would go into the ground lies along it.)
            if (n.startsWith('feel') || n.startsWith('trail')) {
                const kid = bones.findIndex((b) => b.parent === i), d = app(M[i], kid > 0 ? sub(bones[kid].at, r) : sub(r, bones[parent].at)), y = 0.014 - P[i][1], l = Math.hypot(...d), w = Math.hypot(d[0], d[2]);
                if (d[1] < y && w > 1e-4) { const a = Math.asin(clamp(y / l, -1, 1)) - Math.atan2(d[1], w), [ax, az] = [-d[2] / w, d[0] / w], c = Math.cos(a), q = Math.sin(a), e = 1 - c; M[i] = mul([c + ax * ax * e, -az * q, ax * az * e, az * q, c, -ax * q, ax * az * e, ax * q, c + az * az * e], M[i]); }
            }
        }
        L.forEach((l, i) => {
            // (Bent in its plate's own frame, so that it bends as well upside down.)
            const R = B.M[l.n], O = B.P[l.n], sb = bones[seg[l.n]].at, from = sub(bones[l.bone].at, sb), aloft = ease(Math.max((O[1] - Y - 0.045) / 0.07, (0.75 - R[4]) / 0.4)), a = TAU * 2.1 * t - 0.55 * l.n + (l.side > 0 ? 0 : 2.6), kick = v.kick, idle = 0.35 + 0.65 * Math.min(1, kick);
            let to = back(R, sub(foot(t, i), O)); if (aloft > 0) { const r = [l.foot[0], -sb[1], l.foot[1] - sb[2]], hung = [r[0] * (0.8 + 0.14 * kick * Math.sin(a + 1)), r[1] * (0.82 - 0.25 * kick * Math.cos(a)) + 0.012 * Math.sin(1.3 * t + i), r[2] + 0.075 * kick * Math.sin(a) + 0.012 * idle * Math.sin(0.9 * t + 2.2 * i)]; to = mid(to, hung, aloft); const w = add(O, app(R, to)); if (w[1] < 0) { w[1] = 0; to = back(R, sub(w, O)); } }
            const g = bend(l, from, to, l.tarsus); if (g.short > said.short[0] && aloft < 0.5) said.short = [g.short, t, `leg${l.n}${l.k}`]; const J = joints(l, from, g);
            for (let k = 0; k < 4; k++) { P[l.bone + k] = add(O, app(R, J[k])); M[l.bone + k] = mul(R, mul(basis(g.yaw, g.slopes[k]), flip(basis(rest[i].pose.yaw, rest[i].pose.slopes[k])))); }
        });
        for (let i = 0; i < nb; i++) { const m = M[i]; out.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, ...P[i], 1], 16 * i); } return out;
    };
    return { time, score, at, trunk, gone, way, said, HEAD, foot, legs: L, RATE };
}
