// Hoppers that dance (bodies/strutter.js): in jerks, as they do: it is here, and then it is there, and between it is quite still and all eyes.
//   strutting(body, score) -> { time, at(t) -> 16 numbers a bone, where it is in the world; said: what judging wants }
// score: { time, place: [[t, x, z, yaw, over]...], hops: [{ t, takes, high }] (over the same moments `place` takes it there),
//   parts: { channel: [[t, value, over]...] } }: up (m), tip (nose down, rad), roll (to its left), side (m, its feet where they were), fore,
//   tail (its abdomen up), wag (to its left), quiver, fan (0..1), fan+ / fan- (added: one flap alone), drum (its palps), palps (up over its face 0..1),
//   w1+ w1- w3+ w3- (a front or a third leg up, 0..1), s1+.. (how it is swung while up, rad: + higher), o1+.. (outward), pat (its w1- laid forward and down) }
// (+ is its left side, which is on the side of its +x.)
import { app, mul, rx, ry, rz } from "./gait.js";
import { basis, bend, flip, joints, stand } from "./crawl.js";
import { moved } from "./act.js";
const TAU = 2 * Math.PI, RATE = 240, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, turn = (a) => a - TAU * Math.round(a / TAU);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
// One with feelers (bugs.js's ant) has besides: look (its head to its left, rad), nod (down), cock (its left side down), jaw (open, rad), feel (its feelers up, -: down), spread (apart), probe (how hard they tap, 0..1),
//   high (m: how far something has it off the ground; its legs hang, and `row`, 0..1: go as if there were something to walk on).
const RANK = { fore: '1', mid: '2', hind: '3' }, rank = (name) => RANK[name.slice(0, -1)] ?? name[3];
// A bee has besides: waggle (how hard she swings from side to side, nine times a second, her tail most), wings (0 laid back .. 1 out), buzz (how hard they are shaken). `score.path(t)` -> [x, z, yaw] instead of `place`.
const NAMES = ['waggle', 'wings', 'buzz', 'look', 'nod', 'cock', 'jaw', 'feel', 'spread', 'probe', 'high', 'row', 'up', 'tip', 'roll', 'side', 'fore', 'tail', 'wag', 'quiver', 'fan', 'fan+', 'fan-', 'drum', 'palps', 'pat', ...['1', '3'].flatMap((n) => ['+', '-'].flatMap((k) => [`w${n}${k}`, `s${n}${k}`, `o${n}${k}`]))];
const FOLDED = [0.72, 0.62, 0.5];
export function strutting(body, score) {
    const { bones, legs } = body, time = score.time, nb = bones.length, L = legs.map((l) => ({ ...l.plan, bone: l.bone, side: l.side, name: l.name })), rest = stand(L), K = L[0].long[0] / 0.07, of = (n) => bones.findIndex((b) => b.name === n), own = new Set(L.flatMap((l) => [0, 1, 2, 3].map((k) => l.bone + k)));
    const ch = Object.fromEntries(NAMES.map((n) => [n, moved(score.parts[n], { from: 0, to: time, quick: n.startsWith('fan') ? 0.8 : 1, loose: n === 'tip' || n === 'up' ? 0.62 : n.startsWith('fan') ? 0.36 : 0.5 })]));
    // (A turn takes as long as its feet need: 5 rad/s at most, off the ground aside.)
    const ways = (score.place ?? [[0, ...score.path?.(0) ?? [0, 0, 0]]]).map(([at, x, z, yaw, over = 0.3], i, A) => [at, x, z, yaw, i && !(score.hops ?? []).some((h) => h.t === at) ? Math.max(over, Math.abs(yaw - A[i - 1][3]) * 1.5 / 5, Math.hypot(x - A[i - 1][1], z - A[i - 1][2]) * 1.5 / 2.3) : over]);
    const swing = (t, late = 0) => ch.waggle(t - late) * Math.sin(TAU * 9 * (t - late)), wingOf = new Map((body.wings ?? []).filter((w) => w.set === 'fore').map((w) => [w.bones[0], w.side]));
    const place = score.path ?? ((t) => { let p = ways[0].slice(1, 4); for (const [at, x, z, yaw, over] of ways.slice(1)) { if (t <= at) break; const u = ease((t - at) / over); p = [mix(p[0], x, u), mix(p[1], z, u), mix(p[2], yaw, u)]; } return p; });
    const hop = (t) => { for (const h of score.hops ?? []) if (t > h.t && t < h.t + h.takes) { const u = (t - h.t) / h.takes; return { u, y: 4 * h.high * u * (1 - u), h }; } return null; };
    /** Its trunk: where it is and which way. */
    const trunk = (t) => { const [x, z, yaw] = place(t), j = hop(t), M = mul(ry(yaw + 0.2 * swing(t)), mul(rx(ch.tip(t) + (j ? -0.5 * (1 - 2 * j.u) * Math.min(1, j.h.high * 2.5) * (score.level ?? 1) : 0)), rz(ch.roll(t) + 0.1 * swing(t)))), c = bones[0].at, o = app(ry(yaw), [ch.side(t) - 0.07 * swing(t), 0, c[2] + ch.fore(t)]); return { x, z, yaw, M, j, at: [x + o[0], c[1] + ch.up(t) + (j?.y ?? 0) + Math.max(0, ch.high(t)), z + o[2]] }; };
    const home = (l, [x, z, yaw], out = 1, on = 0) => { const s = Math.sin(yaw), c = Math.cos(yaw), a = l.foot[0] * out, b = l.foot[1] + on; return [x + a * c + b * s, 0, z - a * s + b * c]; }, raised = (l, t) => { const n = rank(l.name), k = l.side > 0 ? '+' : '-'; return n === '1' || n === '3' ? clamp(ch[`w${n}${k}`](t)) : 0; };
    // Its feet, from moment to moment: put down, left there, taken up again when its body has gone from over them, never two together on a side.
    const steps = Math.ceil(time * RATE) + 1, F = new Float32Array(steps * L.length * 3), feet = L.map((l) => ({ p: home(l, place(0)), from: null, to: null, t0: 0, takes: 0 })), near = L.map((l, i) => L.flatMap((m, j) => (i !== j && ((m.side === l.side && Math.abs(Number(rank(m.name)) - Number(rank(l.name))) === 1) || (m.side !== l.side && rank(m.name) === rank(l.name))) ? [j] : []))), said = { steps: 0, short: [0, 0, ''] };
    for (let s = 0; s < steps; s++) {
        const t = s / RATE, here = place(t), next = place(t + 0.06), fast = (Math.hypot(next[0] - here[0], next[1] - here[1]) + 0.55 * K * Math.abs(next[2] - here[2])) / 0.06, j = hop(t);
        L.forEach((l, i) => {
            const f = feet[i], H = home(l, here), high = ch.high(t);
            if (high > 0.01) {
                // (Carried off: they hang, or row; and take the ground again where it is put down.)
                const b = trunk(t), a = TAU * (3.2 * t + (i % 2 ? 0.5 : 0) + 0.23 * i), row = ch.row(t), w = ease(high / (0.16 * K)), q = add(b.at, app(b.M, sub([l.foot[0] * (0.92 + 0.08 * Math.sin(1.7 * t + i)), (-0.03 + 0.1 * row * Math.max(0, Math.sin(a))) * K, l.foot[1] * 0.95 + (0.13 * row * Math.cos(a) - 0.05 * Math.sin(0.9 * t + i)) * K], bones[0].at)));
                if (!f.hung) { f.hung = true; f.off = [...f.p]; } if (w > 0.9 || ch.high(t + 0.02) < high) f.off = H; f.p = f.off.map((v, e) => mix(v, q[e], w)); if (f.p[1] < 0) f.p[1] = 0; f.from = null;
            } else if (j) {
                // (Off the ground: they trail, and then they reach.)
                const b = trunk(t), q = add(add(b.at, app(b.M, sub([l.foot[0] * 0.86, 0.1 * K, l.foot[1] + 0.2 * K * (l.foot[1] > 0.2 * K ? -0.4 + 1.1 * j.u : -1 + 1.4 * j.u)], bones[0].at))), [0, 0, 0]), land = home(l, place(j.h.t + j.h.takes));
                if (!f.air) { f.air = j.h; f.off = [...f.p]; } const a = ease(j.u / 0.22), z = ease((j.u - 0.72) / 0.28); f.p = [0, 1, 2].map((e) => mix(mix(f.off[e], q[e], a), land[e], z)); if (f.p[1] < 0) f.p[1] = 0; f.from = null;
            } else {
                if (f.hung) { f.hung = false; f.p = [f.p[0], 0, f.p[2]]; }
                if (f.air) { f.p =home(l, place(f.air.t + f.air.takes)); f.air = null; }
                // (One held up comes down where its body is by then.)
                if (raised(l, t) > 0.9) { f.p = H; f.from = null; }
                if (f.from) {
                    const u = (t - f.t0) / f.takes, e = ease(u), G = home(l, place(Math.min(time, f.t0 + f.takes + 0.02))); f.p = [mix(f.from[0], G[0], e), l.high * Math.sin(Math.PI * clamp(u)) ** 1.2, mix(f.from[2], G[2], e)]; if (u >= 1) { f.p[1] = 0; f.from = null; f.last = t; said.steps++; }
                } else {
                    const off = Math.hypot(H[0] - f.p[0], H[2] - f.p[2]), far = (fast > 0.2 ? 0.1 : t - (f.last ?? -1) > 0.35 + 0.11 * i ? 0.035 : 0.12) * K;
                    if (off > far && (off > 0.17 * K || !near[i].some((k) => feet[k].from)) && raised(l, t) < 0.3) { f.from = [...f.p]; f.t0 = t; f.takes = fast > 0.8 ? 0.042 : fast > 0.2 ? 0.07 : 0.11; l.high = (fast > 0.2 ? 0.07 : 0.045) * K; }
                }
            }
            F.set(f.p, 3 * (s * L.length + i));
        });
    }
    const foot = (t, i) => { const f = clamp(t * RATE, 0, steps - 1.001), a = Math.floor(f), u = f - a, o = 3 * (a * L.length + i), p = o + 3 * L.length; return [0, 1, 2].map((e) => mix(F[o + e], F[p + e], u)); };
    const FLAP = new Map(['+', '-'].flatMap((k) => [0, 1, 2].map((n) => [of(`flap${k}${n}`), [k, n]])).filter(([i]) => i >= 0)), drumming = (t, s) => ch.drum(t) * (0.5 + 0.5 * Math.sin(TAU * 6.5 * t + (s > 0 ? 0 : Math.PI)));
    /** A leg held up: which way from its body, and how each part of it slopes. */
    const held = (l, t) => {
        const n = rank(l.name), k = l.side > 0 ? '+' : '-', s = ch[`s${n}${k}`](t), o = ch[`o${n}${k}`](t), pat = n === '1' && k === '-' ? clamp(ch.pat(t), 0, 1.2) : 0;
        const up = n === '1' ? [0.5, 1.15 + 0.5 * s, 0.85 + 0.9 * s, 0.7 + 1.2 * s] : [0.5, 1.12 + 0.35 * s, 1.3 + 0.7 * s, 1.35 + 1.0 * s], laid = [0.5, 0.62 + 0.2 * s, 0.1 + 0.3 * s, -0.55 + 0.6 * s];
        return { yaw: l.side * (n === '1' ? mix(0.42, 0.02, pat) : 1.25) + l.side * o, slopes: up.map((v, i) => mix(v, laid[i], pat)) };
    };
    const at = (t) => {
        t = clamp(t, 0, time - 1 / RATE); const M = new Array(nb), P = new Array(nb), b = trunk(t), out = new Float32Array(16 * nb), v = Object.fromEntries(['tail', 'wag', 'fan', 'fan+', 'fan-', 'palps'].map((n) => [n, ch[n](t)])), shiver = ch.quiver(t) * Math.sin(TAU * 17 * t);
        for (let i = 0; i < nb; i++) {
            if (own.has(i)) continue; const { name, parent, at: r } = bones[i]; if (parent < 0) { M[i] = b.M; P[i] = b.at; continue; }
            let m = null; const s = name.includes('+') ? 1 : -1;
            if (name === 'abdomen') m = mul(ry(-v.wag + 0.02 * shiver), mul(rx(v.tail + 0.05 * shiver), rz(0.35 * v.wag)));
            else if (name === 'ab0') m = mul(ry(-0.4 * v.wag + 0.26 * swing(t, 0.012)), rx(0.4 * v.tail)); else if (name === 'ab1') m = mul(ry(-0.5 * v.wag + 0.2 * swing(t, 0.024)), rx(0.5 * v.tail + 0.03 * shiver));
            else if (wingOf.has(i)) { const q = wingOf.get(i), out = clamp(ch.wings(t)), z = ch.buzz(t); m = mul(ry(q * mix(1.2, 0.15, out)), mul(rz(q * (0.1 + 0.14 * z * Math.sin(TAU * 26.3 * t) + 0.2 * out)), rx(0.1 + (q > 0 ? 0.05 : 0)))); }
            else if (FLAP.has(i)) { const [k, n] = FLAP.get(i), open = clamp(v.fan + v[`fan${k}`], -0.05, 1.18); m = rz(-s * (1 - open) * FOLDED[n] + s * 0.03 * shiver * (n + 1)); }
            else if (name.startsWith('palp')) { const d = drumming(t, s); m = name.endsWith('0') ? mul(rx(0.12 - 0.5 * d - 0.55 * v.palps), ry(-s * 0.25 * v.palps)) : rx(0.35 * d - 1.0 * v.palps); }
            else if (name === 'head') m = mul(ry(ch.look(t)), mul(rx(ch.nod(t)), rz(ch.cock(t))));
            else if (name === 'node') m = mul(ry(-0.4 * v.wag), rx(0.35 * v.tail)); else if (name === 'gaster') m = mul(ry(-0.6 * v.wag), rx(0.65 * v.tail + 0.03 * shiver));
            else if (name.startsWith('feel')) {
                // (They tap by turns, each a little its own way, and the lash after the rod.)
                const n = Number(name[5]), a = TAU * 4.3 * t + (s > 0 ? 0 : 2.4) - 0.8 * n, p = ch.probe(t), still = 0.05 * Math.sin(1.3 * t + 2 * s - 0.6 * n);
                m = n === 0 ? mul(ry(s * (0.55 * ch.spread(t) + 0.16 * p * Math.sin(0.61 * a) + still)), rx(-0.7 * ch.feel(t) - 0.2 * p * Math.sin(a) + still)) : rx(-0.35 * ch.feel(t) - (0.22 - 0.04 * n) * p * Math.sin(a) + 0.6 * still);
            } else if (name.startsWith('jaw') && bones.some((b) => b.name === 'head')) m = ry(s * ch.jaw(t));
            else if (name.startsWith('jaw')) m = rz(s * 0.05 * drumming(t, s));
            M[i] = m ? mul(M[parent], m) : M[parent]; P[i] = add(P[parent], app(M[parent], sub(r, bones[parent].at)));
        }
        L.forEach((l, i) => {
            const from = add(P[0], app(M[0], sub(bones[l.bone].at, bones[0].at))), w = raised(l, t), f = foot(t, i); let g = bend(l, from, f, l.tarsus); if (g.short > said.short[0] && w < 0.2) said.short = [g.short, t, l.name];
            if (w > 0) { const h = held(l, t), a = b.yaw + h.yaw; g = { yaw: g.yaw + w * turn(a - g.yaw), slopes: g.slopes.map((v, e) => mix(v, h.slopes[e] - 0.5 * ch.tip(t) * (rank(l.name) === '1' ? 1 : 0) + l.side * 0.6 * ch.roll(t), w)) }; }
            const J = joints(l, from, g); for (let k = 0; k < 4; k++) { P[l.bone + k] = J[k]; M[l.bone + k] = mul(basis(g.yaw, g.slopes[k]), flip(basis(rest[i].pose.yaw, rest[i].pose.slopes[k]))); }
        });
        for (let i = 0; i < nb; i++) { const m = M[i]; out.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, P[i][0], P[i][1], P[i][2], 1], 16 * i); } return out;
    };
    /** Where a place on one of its bones is (as made -> in the world). */
    const where = (A, name, p) => { const i = of(name), o = 16 * i, r = sub(p, bones[i].at); return [0, 1, 2].map((e) => A[o + 12 + e] + A[o + e] * r[0] + A[o + 4 + e] * r[1] + A[o + 8 + e] * r[2]); };
    return { time, at, where, ch, foot, trunk, place, hop, raised: (t, i) => raised(L[i], t), legs: L, said, steps, RATE };
}
const many = (from, n, every, f) => Array.from({ length: n }, (_, i) => f(from + every * i, i)).flat();
/** One leg waved: up at `t`, over and back `n` times, down at the end (if `down`). */
const waved = (leg, t, n, { every = 0.42, down = true, wide = 0.5 } = {}) => ({ [`w${leg}`]: [[t, 1, 0.16], ...(down ? [[t + 0.3 + n * every, 0, 0.3]] : [])], [`s${leg}`]: many(t + 0.25, n, every, (a) => [[a, wide, 0.5 * every], [a + 0.5 * every, -wide, 0.5 * every]]).concat([[t + 0.25 + n * every, 0, 0.15]]), [`o${leg}`]: many(t + 0.25, n, every, (a) => [[a, 0.28, 0.5 * every], [a + 0.5 * every, -0.12, 0.5 * every]]).concat([[t + 0.25 + n * every, 0, 0.2]]) });
const merged = (...all) => { const out = {}; for (const a of all) for (const [k, v] of Object.entries(a)) out[k] = [...(out[k] ?? []), ...v]; for (const v of Object.values(out)) v.sort((a, b) => a[0] - b[0]); return out; };
/** The third legs, up and swung by turns, `n` beats. */
const semaphore = (t, n, beat, k = 0.45) => ({ 's3+': many(t, n, beat, (a, i) => [[a, i % 2 ? k : -k, 0.45 * beat]]), 's3-': many(t, n, beat, (a, i) => [[a, i % 2 ? -k : k, 0.45 * beat]]), roll: many(t, n, beat, (a, i) => [[a, i % 2 ? 0.1 : -0.1, 0.5 * beat]]), wag: many(t, n, beat, (a, i) => [[a, i % 2 ? -0.3 : 0.3, 0.6 * beat]]) });
/** Side to side in quick runs with stops between: its place by steps of `d` along its own left. */
const sidled = ([x, z, yaw], t, way) => { let a = 0; return way.map(([dt, d, over]) => { t += dt; a += d; return [t, x + a * Math.cos(yaw), z - a * Math.sin(yaw), yaw, over ?? 0.22]; }); };
const H = [-0.92, -0.12, 0.72], S = [0.98, 0.04, -0.82], N = [0.36, -0.02, -0.95];
export const STRUTS = {
    // He has seen her. In darts, then: here; and here; and what if he waves. She looks at him. (Everyone knows what may happen next.) He dances what one ought to dance. She has seen it before.
    // So. There is the other thing. Up it goes. She does look round, now; she looks with her head on one side; she comes nearer, even. And he gets carried away.
    // Then she gets up, all of her, and he makes himself very small indeed. And she waves.
    strut_courts: {
        time: 64,
        view: [[0, 1.08, 0.04, 0.36, 1], [8, 0.92, -0.06, 0.36, 3], [17, 0.98, -0.1, 0.44, 2.5], [33, 0.86, -0.2, 0.36, 2], [37, 1.0, 0, 0.42, 0.8], [45.5, 0.95, 0.0, 0.42, 2], [57.2, 0.9, -0.16, 0.42, 3]],
        he: {
            time: 64,
            place: [[0, -3.4, -1.0, 1.35], [0.5, -2.45, -0.75, 1.3, 0.34], [1.6, -1.7, -0.4, 1.2, 0.3], [2.5, -1.7, -0.4, 0.5, 0.09], [2.95, -1.7, -0.4, 1.55, 0.1], [3.7, ...H, 0.28],
                ...sidled(H, 8.2, [[0.6, 0.26], [0.9, -0.4], [0.85, 0.36], [0.6, -0.22]]), [14.9, H[0], H[1], 1.3, 0.1], [15.8, H[0], H[1], 0.6, 0.12], [16.6, ...H, 0.12],
                ...sidled(H, 19.6, [[0.6, 0.3], [1.2, -0.5], [1.2, 0.5], [1.0, -0.6], [1.0, 0.6], [0.8, -0.5], [0.8, 0.5], [0.8, -0.5], [0.7, 0.2]]), [30.6, H[0], H[1], H[2] + TAU, 0.42], [32.0, H[0] + 0.05, H[1], H[2] + TAU + 0.1, 0.42], [37.12, -1.5, -0.42, H[2] + TAU + 0.1, 0.26], [42.6, -1.3, -0.3, H[2] + TAU + 0.1, 0.2], [44.2, H[0], H[1], H[2] + TAU, 0.22],
                ...sidled([H[0], H[1], H[2] + TAU], 47.4, [[0.5, 0.22], [1.0, -0.4], [1.0, 0.4], [1.0, -0.4], [1.0, 0.18]]), [60.9, H[0], H[1], TAU + 0.15, 0.12]],
            hops: [{ t: 30.6, takes: 0.42, high: 0.36 }, { t: 32.0, takes: 0.44, high: 0.52 }, { t: 37.12, takes: 0.26, high: 0.12 }, ...many(53.0, 3, 0.75, (t) => [{ t, takes: 0.34, high: 0.22 }])],
            parts: merged(waved('1-', 5.0, 3, { down: false }), waved('1-', 43.1, 2), waved('1-', 45.4, 2), semaphore(19.4, 22, 0.5), semaphore(26.9, 1, 0.3), semaphore(47.2, 11, 0.5), semaphore(55.4, 4, 0.4), {
                up: [[0.45, -0.03, 0.06], [0.85, 0.02, 0.1], [1.55, -0.03, 0.06], [1.95, 0.02, 0.1], [2.95, 0.06, 0.12], [4.1, 0.1, 0.15], [6.9, 0.0, 0.4], [8.4, 0.07, 0.2], [13.6, -0.02, 0.5], [16.9, 0.1, 0.2], [18.0, 0.05, 0.3], [30.4, -0.07, 0.1], [30.58, 0.05, 0.06], [31.05, -0.07, 0.07], [31.4, 0.03, 0.2], [31.75, -0.09, 0.14], [31.98, 0.05, 0.06], [32.46, -0.11, 0.06], [33.0, -0.03, 0.4], [35.4, 0.05, 0.2], [37.0, -0.06, 0.06], [37.4, -0.115, 0.07], [42.0, -0.06, 0.8], [43.0, 0.02, 0.3], [47, 0.06, 0.3], ...many(52.86, 3, 0.75, (t) => [[t, -0.06, 0.1], [t + 0.14, 0.05, 0.05], [t + 0.5, -0.07, 0.05], [t + 0.58, 0.02, 0.1]]), [57.9, -0.02, 0.3], [61.0, 0.04, 0.2]],
                tip: [[2.95, -0.1, 0.12], [4.1, -0.16, 0.15], [7.1, 0.02, 0.4], [8.4, -0.16, 0.2], [13.6, 0.2, 0.5], [15.0, 0.0, 0.1], [16.9, -0.14, 0.2], [18, -0.06, 0.3], [32.46, 0.12, 0.06], [33.1, 0.0, 0.4], [33.9, -0.05, 0.1], [35.4, -0.14, 0.2], [37.0, -0.2, 0.05], [37.45, 0.1, 0.1], [42, -0.02, 0.6], [43, -0.12, 0.2], [57.9, 0.06, 0.4], [61.0, -0.12, 0.12]],
                roll: [[7.4, 0.14, 0.1], [8.2, 0, 0.1], [14.9, 0.18, 0.1], [15.8, -0.18, 0.1], [16.6, 0, 0.1], [30.5, 0, 0.1], [33.8, -0.24, 0.1], [35.1, 0, 0.1], [42.3, 0.14, 0.12], [43, 0, 0.1], [57.2, 0, 0.2], [59.2, 0.1, 0.2], [60.9, -0.1, 0.12], [62.2, 0.12, 0.14]],
                tail: [[8.4, 0.25, 0.3], [13.6, 0, 0.5], [17.1, 0.35, 0.1], [17.35, 0.15, 0.1], [17.7, 1.32, 0.35], [30.5, 1.1, 0.15], [31.3, 1.32, 0.2], [32.46, 0.8, 0.07], [33.0, 1.1, 0.3], [35.2, 1.35, 0.2], [37.02, 0.0, 0.1], [46.6, 1.32, 0.3]],
                wag: [[8.8, 0.15, 0.2], [9.7, -0.15, 0.2], [10.6, 0.15, 0.2], [13, 0, 0.3], [30.5, 0, 0.15], [34.5, 0.4, 0.08], [34.62, -0.4, 0.08], [34.74, 0.4, 0.08], [34.86, -0.4, 0.08], [34.98, 0.3, 0.08], [35.1, 0, 0.1], [37.02, 0, 0.1], [57.3, 0, 0.3]],
                fan: [[18.0, 1, 0.3], [37.02, 0, 0.1], [46.9, 1, 0.3]], 'fan-': [[32.5, -0.95, 0.12], [34.95, 0, 0.1]], quiver: [[18.1, 1, 0.1], [19.2, 0.2, 0.3], [22.2, 0.8, 0.1], [22.7, 0.2, 0.2], [29.6, 1, 0.3], [30.5, 0.2, 0.2], [32.5, 0, 0.1], [35.1, 1, 0.1], [36, 0.1, 0.4], [37.4, 0.6, 0.1], [42, 0, 1], [47, 0.6, 0.2], [52.6, 0.2, 0.3], [58.3, 1.1, 0.15], [60.6, 0, 0.3]],
                drum: [[1.0, 0.5, 0.1], [1.5, 0, 0.1], [2.1, 0.5, 0.1], [2.5, 0, 0.1], [8.5, 0.9, 0.2], [13.4, 0, 0.3], [19.4, 0.9, 0.2], [30.4, 0, 0.2], [47.3, 0.9, 0.2], [57, 0.2, 0.3], [58.2, 0, 0.1]], palps: [[37.3, 1, 0.08], [40.6, 0.5, 0.4], [42.5, 0, 0.4]],
                'w1-': [[7.0, 0, 0.5], [8.5, 1, 0.2], [13.5, 0, 0.6]], 'w1+': [[8.5, 1, 0.2], [13.5, 0, 0.6]], 's1-': many(8.8, 10, 0.45, (t, i) => [[t, i % 2 ? 0.4 : -0.5, 0.2]]).concat([[13.4, 0, 0.3]]), 's1+': many(8.8, 10, 0.45, (t, i) => [[t, i % 2 ? -0.5 : 0.4, 0.2]]).concat([[13.4, 0, 0.3]]),
                'w3+': [[18.5, 1, 0.2], [30.4, 0, 0.1], [47.0, 1, 0.2], [52.7, 0, 0.12], [55.2, 1, 0.15], [57.4, 0, 0.3]], 'w3-': [[18.5, 1, 0.2], [30.4, 0, 0.1], [47.0, 1, 0.2], [52.7, 0, 0.12], [55.2, 1, 0.15], [57.4, 0, 0.3]],
            }),
        },
        she: {
            time: 64,
            place: [[0, S[0], S[1], 0.5], [2.2, S[0], S[1], 0.9, 0.1], [5.9, ...S, 0.1], [6.6, S[0], S[1], S[2] - 0.2, 0.08], [12.4, S[0], S[1], -0.4, 0.12], [13.4, S[0], S[1], 0.55, 0.14], [19.0, S[0], S[1], -0.5, 0.09], [19.5, S[0], S[1], S[2] - 0.15, 0.09], [23.8, 0.86, 0.04, S[2] - 0.1, 0.2], [27.6, 0.74, 0.05, S[2] - 0.1, 0.2], [32.2, 0.74, 0.05, S[2] - 0.25, 0.08], [36.0, 0.6, 0.0, S[2] - 0.25, 0.16], [37.0, 0.28, -0.1, S[2] - 0.25, 0.14],
                ...sidled([0.74, 0.0, S[2]], 47.5, [[0.5, 0.22], [1.0, -0.4], [1.0, 0.4], [1.0, -0.4], [1.0, 0.18]]), [56.9, ...N, 0.24], [61.6, N[0], N[1], -0.2, 0.12]],
            hops: [...many(53.0, 3, 0.75, (t) => [{ t, takes: 0.34, high: 0.2 }]), { t: 56.9, takes: 0.24, high: 0.08 }],
            parts: merged(waved('1-', 40.2, 1, { down: false }), waved('1-', 41.3, 3), waved('1-', 44.3, 2), waved('1-', 46.2, 1), {
                up: [[0, -0.04, 0.1], [5.9, 0.03, 0.1], [12.4, -0.03, 0.3], [19.0, 0.0, 0.1], [19.5, 0.08, 0.12], [23.8, 0.03, 0.2], [32.2, 0.08, 0.08], [35.6, -0.04, 0.3], [36.6, 0.0, 0.2], [37.06, 0.08, 0.16], [39.6, 0.04, 0.6], [47.5, 0.04, 0.2], ...many(52.86, 3, 0.75, (t) => [[t, -0.06, 0.1], [t + 0.14, 0.05, 0.05], [t + 0.5, -0.07, 0.05], [t + 0.58, 0.02, 0.1]]), [57.6, 0.05, 0.2], [61.6, 0.03, 0.2]],
                tip: [[0, 0.08, 0.1], [5.9, -0.06, 0.1], [12.4, 0.06, 0.3], [19.5, -0.1, 0.1], [23.8, 0, 0.2], [32.2, -0.14, 0.08], [35.6, 0.08, 0.3], [36.9, -0.42, 0.12], [39.6, -0.08, 0.6], [57.6, -0.06, 0.2], [61.6, -0.12, 0.15]],
                roll: [[6.6, 0.12, 0.08], [8.2, -0.1, 0.1], [10.2, 0.05, 0.1], [12.4, 0, 0.1], [20.9, 0.26, 0.11], [23.6, -0.05, 0.1], [25.4, -0.26, 0.11], [27.5, 0, 0.1], [29.2, 0.2, 0.1], [32.2, 0, 0.08], [33.6, 0.22, 0.12], [35.6, 0, 0.1], [40.0, 0.14, 0.15], [43.6, -0.12, 0.12], [45.4, 0.1, 0.12], [46.9, 0, 0.1], ...many(47.6, 11, 0.5, (t, i) => [[t, i % 2 ? -0.12 : 0.12, 0.24]]), [53, 0, 0.1], [58.4, 0.12, 0.2], [61.6, 0.16, 0.14]],
                tail: [[47.5, 0.4, 0.3], [56, 0.1, 0.3]], wag: [...many(47.6, 11, 0.5, (t, i) => [[t, i % 2 ? 0.25 : -0.25, 0.26]]), [53.1, 0, 0.2]],
                drum: [[0.3, 0.9, 0.2], [2.1, 0, 0.1], [3.0, 0.9, 0.2], [5.8, 0, 0.08], [13.7, 0.9, 0.2], [18.8, 0, 0.1], [47.5, 0.7, 0.2], [57, 0, 0.2]], palps: [[0.3, 0.35, 0.2], [2.1, 0, 0.1], [3.0, 0.4, 0.2], [5.8, 0, 0.08], [13.7, 0.5, 0.3], [18.8, 0, 0.1]],
                'w1+': [[36.9, 1, 0.1], [39.5, 0, 0.5], [47.6, 1, 0.2], [52.6, 0, 0.15]], 'w1-': [[36.9, 1, 0.1], [39.5, 0.0, 0.5], [47.9, 1, 0.2], [52.6, 0, 0.15], [57.8, 1, 0.25], [60.6, 0, 0.3]], 's1+': [[36.9, 0.35, 0.1], [39.5, 0, 0.4], ...many(48, 9, 0.5, (t, i) => [[t, i % 2 ? 0.45 : -0.45, 0.24]])], 's1-': [[36.9, 0.35, 0.1], [39.5, 0, 0.4], ...many(48, 9, 0.5, (t, i) => [[t, i % 2 ? -0.45 : 0.45, 0.24]]), [57.8, 0.5, 0.2], [58.5, -0.1, 0.16], [58.8, 0.35, 0.16], [59.1, -0.1, 0.16], [59.4, 0.35, 0.16], [59.7, -0.1, 0.16], [60.5, 0.2, 0.3]], pat: [[57.6, 1, 0.2], [61, 0, 0.3]],
            }),
        },
    },
};
