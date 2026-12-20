// One that is nothing but stones. Each is a stone, with a stone's weight; what it is, is that each is drawn to its own place in a body as hard as it wills just then. Not at all, and they are stones again.
//   const C = heaped(score, world) -> { time, rate, n, steps, P (Float32Array, 7 a stone a step: place, turn), W (how hard each is held), hits: [{ t, at, hard }], said };  STONES: [{ name, half, seed, kind }]
// score: { time, before: s they lie settling, scatter: how far apart, place: [[t, x, z, yaw]], feet: [[t, 'l' | 'r', x, z, yaw, over]], holds: [[t, names, how hard 0..1, over]], throws: [[t, names, [x, y, z] m/s, spin]], parts: { channel: keys } }
import { acted, add, app, ease, keyed, mul, rx, ry, rz } from "./cloth.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
/** Its stones, half as wide, high and long as given (m). `kind`: 0 rough, 1 a river's pebble, 2 an eye. */
export const STONES = [
    { name: 'pelvis', half: [0.23, 0.12, 0.17] }, { name: 'belly', half: [0.27, 0.15, 0.21] }, { name: 'chest', half: [0.35, 0.2, 0.24] }, { name: 'chin', half: [0.15, 0.052, 0.14] }, { name: 'head', half: [0.22, 0.14, 0.19] }, { name: 'cap', half: [0.1, 0.05, 0.09], kind: 1 },
    ...['l', 'r'].flatMap((s) => [{ name: `${s}shoulder`, half: [0.15, 0.13, 0.14] }, { name: `${s}upper`, half: [0.085, 0.125, 0.085] }, { name: `${s}fore`, half: [0.1, 0.15, 0.1] }, { name: `${s}palm`, half: [0.095, 0.055, 0.09] }, ...[0, 1, 2].map((k) => ({ name: `${s}finger${k}`, half: [0.033, 0.055, 0.033], kind: 1 })),
        { name: `${s}thigh`, half: [0.125, 0.13, 0.13] }, { name: `${s}shin`, half: [0.1, 0.125, 0.1] }, { name: `${s}foot`, half: [0.12, 0.075, 0.175] }, { name: `${s}brow`, half: [0.066, 0.02, 0.026], kind: 1 }, { name: `${s}eye`, half: [0.043, 0.043, 0.043], kind: 2 }]),
].map((s, i) => ({ kind: 0, ...s, seed: 31 + 17 * i }));
export const OF = Object.fromEntries(STONES.map((s, i) => [s.name, i]));
const SETS = { legs: ['lthigh', 'lshin', 'lfoot', 'rthigh', 'rshin', 'rfoot'], feet: ['lfoot', 'rfoot'], shins: ['lshin', 'rshin'], thighs: ['lthigh', 'rthigh'], eyes: ['leye', 'reye'], brows: ['lbrow', 'rbrow'], face: ['leye', 'reye', 'lbrow', 'rbrow'], trunk: ['pelvis', 'belly', 'chest'], skull: ['head', 'chin', 'cap'], ...Object.fromEntries(['l', 'r'].map((s) => [`${s}arm`, [`${s}shoulder`, `${s}upper`, `${s}fore`, `${s}palm`, 0, 1, 2].map((v) => (typeof v === 'string' ? v : `${s}finger${v}`))])), all: STONES.map((s) => s.name) };
export const named = (what) => [what].flat().flatMap((w) => SETS[w] ?? [w]);
/** A stone's outside along a way from its middle: a ball pulled to its size, cut flat here and there, its edges worn. */
export function shaped({ half, seed, kind }) {
    const r = seeded(seed), cuts = []; if (kind !== 2) for (let i = 0; i < (kind ? 4 : 11); i++) { const a = TAU * r(), y = 2 * r() - 1, q = Math.sqrt(1 - y * y); cuts.push([q * Math.cos(a), y, q * Math.sin(a), mix(kind ? 0.8 : 0.66, 0.97, r())]); }
    const wave = [0, 1, 2].map(() => [4 * r() - 2, 4 * r() - 2, 4 * r() - 2, TAU * r()]), worn = kind ? 9 : 22;
    return (e) => { let s = 0.0, k = 1; for (const [a, b, c, d] of cuts) { const g = (e[0] * a + e[1] * b + e[2] * c) / d; if (g > 0) s += g ** worn; } k = (1 + s) ** (-1 / worn); if (kind !== 2) for (const [a, b, c, d] of wave) k *= 1 + 0.022 * Math.sin(2 * (a * e[0] + b * e[1] + c * e[2]) + d); return e.map((v, i) => v * k * half[i]); };
}
/** What it does. hips: how high over standing (m); look nod tilt, lean sway twist; hands as cloth.js's (from each shoulder: out, up, ahead); lcurl, rcurl: its fingers; jaw; brow: up (m), slant (above 0 sorry, below cross); ex, ey: where its eyes look (rad, to its left, down); lroll, rroll: an eye turned over (1: once round), which is how it blinks; carry: its head between its hands; about: its head turned round on its neck. */
const REST = { hips: 0, look: 0, nod: 0, tilt: 0, lean: 0, sway: 0, twist: 0, lx: 0.16, ly: -0.56, lz: 0.08, rx: 0.16, ry: -0.56, rz: 0.08, lcurl: 0.3, rcurl: 0.3, jaw: 0.05, brow: 0, slant: 0, ex: 0, ey: 0, lroll: 0, rroll: 0, carry: 0, about: 0, breath: 1, shiver: 0, stretch: 0, wheel: 0, lg: 0, lgx: 0, lgy: 0, lgz: 0, rg: 0, rgx: 0, rgy: 0, rgz: 0 };   // (lg, rg 1: that hand is at a place in the world, lgx lgy lgz, as near as it can reach)
const QUICK = { ...Object.fromEntries(['l', 'r'].flatMap((s) => ['g', 'gx', 'gy', 'gz'].map((e) => [s + e, 9]))),lroll: 60, rroll: 60, ex: 45, ey: 45, brow: 20, slant: 16, jaw: 18, about: 7 };
const HIPS = 0.83, ankle = 0.16, THIGH = 0.31, SHIN = 0.3;
/** Two bones from a to b, bent toward `pole`. -> the joint between. */
const bent = (a, b, A, B, pole) => { const d = sub(b, a), l = Math.max(0.06, Math.min(A + B - 0.004, len(d))), w = unit(d), g = pole.reduce((s, v, i) => s + v * w[i], 0), o = unit(pole.map((v, i) => v - g * w[i])), x = (A * A - B * B + l * l) / (2 * l), h = Math.sqrt(Math.max(0, A * A - x * x)); return a.map((v, i) => v + w[i] * x + o[i] * h); };
/** Turned so that its up goes along u, its front as near f as may be (rows). */
const stood = (u, f) => { const y = unit(u), g = f.reduce((s, v, i) => s + v * y[i], 0), z = unit(f.map((v, i) => v - g * y[i])), x = cross(y, z); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
const footing = (score) => { const [, x0, z0, a0] = score.place?.[0] ?? [0, 0, 0, 0], c = Math.cos(a0), s = Math.sin(a0); return Object.fromEntries(['l', 'r'].map((k) => { const o = (k === 'l' ? 1 : -1) * 0.17, first = [x0 + c * o, z0 - s * o, a0 + (k === 'l' ? 0.2 : -0.2)], mine = (score.feet ?? []).filter((f) => f[1] === k); return [k, (t) => { let p = first, up = 0, tip = 0; for (const [at, , x, z, yaw, over = 0.6] of mine) { const u = (t - at) / over; if (u <= 0) break; const e = ease(u); p = [mix(p[0], x, e), mix(p[1], z, e), mix(p[2], yaw, e)]; if (u < 1) { up = 0.11 * Math.sin(Math.PI * u) ** 1.3; tip = 0.35 * Math.sin(TAU * u); } } return { at: [p[0], up, p[1]], yaw: p[2], tip }; }]; })); };

/** Where each stone belongs: [place, turn (rows)] by name. */
function placed(c, feet, t) {
    const b = c('breath') * Math.sin(TAU * t / 5.2), sh = c('shiver'), jig = (k) => [0, 1, 2].map((i) => 0.008 * sh * Math.sin(TAU * (9 + 1.7 * k + i) * t + 2 * k + i)), Y = ry(c('yaw')), lean = c('lean'), sway = c('sway'), st = 1 + 0.25 * c('stretch'), out = {}, put = (n, p, R, k = 0) => { out[n] = [add(p, jig(k)), R]; };
    const hips = [c('x'), HIPS + c('hips'), c('z')], P = mul(Y, mul(rz(-0.4 * sway), rx(0.35 * lean))), B = mul(Y, mul(rz(-0.75 * sway), mul(rx(0.7 * lean), ry(0.4 * c('twist'))))), K = mul(Y, mul(rz(-sway), mul(rx(lean), ry(c('twist')))));
    put('pelvis', hips, P, 1); const belly = add(hips, app(B, [0, (0.228 + 0.004 * b) * st, 0.02])); put('belly', belly, B, 2); const chest = add(belly, app(K, [0, (0.3 + 0.012 * b) * st, 0.0])); put('chest', chest, K, 3);
    const neck = add(chest, app(K, [0, 0.175 * st + 0.006 * b, 0.05])), H0 = mul(K, mul(ry(c('look')), mul(rx(c('nod') + 0.02 * b), rz(c('tilt')))));
    const arms = {}; for (const s of ['l', 'r']) {
        const g = s === 'l' ? 1 : -1, y = c(`${s}y`), root = [0.44 * g, 0.05 + 0.1 * Math.max(0, y + 0.15) + 0.012 * b, 0.0], sh_ = add(chest, app(K, root)); put(`${s}shoulder`, sh_, mul(K, rz(-g * 0.5 * Math.max(0, y + 0.4))), 4 + g);
        const at_ = Math.max(0, Math.min(1, c(`${s}g`))), own = add(sh_, app(K, [g * c(`${s}x`), y, c(`${s}z`)])), hand = own.map((v, i) => mix(v, c(`${s}g${'xyz'[i]}`), at_)), el = bent(sh_, hand, 0.31, 0.34, app(K, [0.7 * g, -0.45, -0.6])), front = app(K, [0, 0, 1]); let h = hand; const far = sub(hand, sh_), l = len(far); if (l > 0.64) h = add(sh_, far.map((v) => v * 0.64 / l));
        put(`${s}upper`, sh_.map((v, i) => mix(v, el[i], 0.62)), stood(sub(sh_, el), front), 6 + g); put(`${s}fore`, el.map((v, i) => mix(v, h[i], 0.5)), stood(sub(el, h), front), 8 + g);
        const down = unit(sub(h, el)), curl = c(`${s}curl`), side = app(K, [g, 0, 0]), R = stood(down.map((v) => -v), front), palm = add(h, down.map((v) => v * 0.075)), A = [R[1], R[4], R[7]].map((v) => -v), Z = [R[2], R[5], R[8]], X = [R[0], R[3], R[6]]; put(`${s}palm`, palm, R, 10 + g); arms[s] = palm;
        for (let k = 0; k < 3; k++) { const thumb = k === 2, o = thumb ? -g * 0.1 : g * (0.055 - 0.1 * k), a = curl * 1.5 * (thumb ? 0.8 : 1), dir = add(A.map((v) => v * Math.cos(a)), (thumb ? X.map((v) => -g * v * 0.5) : Z).map((v, i) => Z[i] * Math.sin(a) * (thumb ? 0.6 : 1) + (thumb ? v * 0.8 : 0))), d = unit(dir), from = add(add(palm, X.map((v) => v * o)), A.map((v) => v * (thumb ? 0.0 : 0.07))); put(`${s}finger${k}`, add(from, d.map((v) => v * 0.06)), stood(d.map((v) => -v), Z), 12 + k); }
    }
    // Its head: on its neck, or between its hands.
    const held = Math.max(0, Math.min(1, c('carry'))), mid = [0, 1, 2].map((i) => 0.5 * (arms.l[i] + arms.r[i])), H = mul(held > 0.5 ? mul(Y, rx(c('nod'))) : H0, ry(c('about'))), jaw = c('jaw'), on = add(neck, app(H0, [0, 0.188, 0.03])), hd = on.map((v, i) => mix(v, mid[i] + (i === 1 ? 0.03 : 0), held)), at = (v) => add(hd, app(H, v));
    put('head', hd, H, 15); put('chin', at([0, -0.155 - 0.09 * jaw, 0.02 - 0.02 * jaw]), mul(H, rx(0.5 * jaw)), 16); put('cap', at([-0.03, 0.185, -0.03]), mul(H, rz(0.16)), 17);
    for (const s of ['l', 'r']) { const g = s === 'l' ? 1 : -1, sl = c('slant'), eye = [0.092 * g, 0.012, 0.185]; put(`${s}eye`, at(eye), mul(H, mul(ry(c('ex')), rx(c('ey') + TAU * c(`${s}roll`)))), 18); put(`${s}brow`, at([0.098 * g, 0.078 + c('brow') - 0.014 * Math.abs(sl), 0.195]), mul(H, rz(-g * 0.5 * sl)), 19); }
    for (const s of ['l', 'r']) { const g = s === 'l' ? 1 : -1, F = feet[s](t), Q = mul(ry(F.yaw), rx(F.tip)), foot = [F.at[0], F.at[1] + 0.078, F.at[2]], an = add(foot, app(Q, [0, ankle - 0.078, -0.03])), hip = add(hips, app(P, [0.15 * g, -0.1, 0.0])), knee = bent(hip, an, THIGH, SHIN, app(mul(Y, ry(0.25 * g)), [0, 0, 1])), front = app(Y, [0, 0, 1]); put(`${s}foot`, foot, Q, 20 + g); put(`${s}thigh`, hip.map((v, i) => mix(v, knee[i], 0.52)), stood(sub(hip, knee), front), 22 + g); put(`${s}shin`, knee.map((v, i) => mix(v, an[i], 0.52)), stood(sub(knee, an), front), 24 + g); }
    // Or a wheel: every stone along its rim with its long side to the ground, its head in the middle of it; as far round as it has gone along.
    const wheel = Math.max(0, Math.min(1, c('wheel'))); if (wheel > 0.001) {
        const go = (c('x') * Math.sin(c('yaw')) + c('z') * Math.cos(c('yaw'))) / RIM, hub = [c('x'), RIM + 0.1 + c('hips') * 0.3, c('z')], W_ = mul(Y, rz(-0.5 * sway));
        for (const { name, at: a, deep } of ROUND) { const u = a + go, p = add(hub, app(W_, [0, RIM * deep * Math.cos(u), RIM * deep * Math.sin(u)])), s = Math.sin(u), k = Math.cos(u), R = mul(W_, [0, 0, 1, -s, k, 0, k, s, 0]), [q, Q] = out[name]; out[name] = [q.map((v, i) => mix(v, p[i], wheel)), wheel > 0.5 ? R : Q]; }
        const H = mul(W_, mul(rx(go), ry(c('about')))), by = out.head[0], R0 = out.head[1]; for (const name of ['head', 'chin', 'cap', 'leye', 'reye', 'lbrow', 'rbrow']) { const [q, Q] = out[name], d = sub(q, by), own = [0, 1, 2].map((i) => R0[i] * d[0] + R0[3 + i] * d[1] + R0[6 + i] * d[2]), p = add(hub, app(H, own)), T = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => R0[3 * (i % 3) + Math.floor(i / 3)]); out[name] = [q.map((v, i) => mix(v, p[i], wheel)), wheel > 0.5 ? mul(H, mul(T, Q)) : Q]; }
    }
    return out;
}
const RIM = 0.86, ROUND = (() => { const ring = ['chest', 'lshoulder', 'lupper', 'lfore', 'lpalm', 'lthigh', 'lshin', 'lfoot', 'belly', 'pelvis', 'rfoot', 'rshin', 'rthigh', 'rpalm', 'rfore', 'rupper', 'rshoulder'], wide = (n) => (STONES[OF[n]].half[0] + 0.02), all = ring.reduce((s, n) => s + 2 * wide(n), 0), out = []; let a = 0; for (const name of ring) { a += wide(name) / all * TAU; out.push({ name, at: a, deep: 1 }); a += wide(name) / all * TAU; } ['l', 'r'].forEach((s, g) => [0, 1, 2].forEach((k) => out.push({ name: `${s}finger${k}`, at: TAU * (3 * g + k) / 6, deep: 0.56 }))); return out; })();
const quat = (m) => { const [a, b, c, d, e, f, g, h, i] = m, t = a + e + i; let q; if (t > 0) { const s = 2 * Math.sqrt(t + 1); q = [(h - f) / s, (c - g) / s, (d - b) / s, s / 4]; } else if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); q = [s / 4, (b + d) / s, (c + g) / s, (h - f) / s]; } else if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); q = [(b + d) / s, s / 4, (f + h) / s, (c - g) / s]; } else { const s = 2 * Math.sqrt(1 + i - a - e); q = [(c + g) / s, (f + h) / s, s / 4, (d - b) / s]; } const l = Math.hypot(...q); return q.map((v) => v / l); };
/** The turn from q to p, as a way to turn about by so much (rad). */
const between = (p, q) => { let x = p[3] * -q[0] + p[0] * q[3] + p[1] * -q[2] - p[2] * -q[1], y = p[3] * -q[1] - p[0] * -q[2] + p[1] * q[3] + p[2] * -q[0], z = p[3] * -q[2] + p[0] * -q[1] - p[1] * -q[0] + p[2] * q[3], w = p[3] * q[3] + p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const s = Math.hypot(x, y, z), a = 2 * Math.atan2(s, w); return s < 1e-9 ? [0, 0, 0] : [x * a / s, y * a / s, z * a / s]; };

const LOOSE = 1, HELD = 2, GROUND = 4;
export function heaped(score) {
    const rate = 60, n = STONES.length, act = acted(score, rate, REST, QUICK), feet = footing(score), w = bro.dynamics.createWorld(), before = score.before ?? 1.5, steps = Math.floor(score.time * rate), P = new Float32Array(7 * n * steps), W = new Float32Array(n * steps), r = seeded(score.seed ?? 9), hits = [];
    w.setGravity([0, -9.81, 0]); w.addBox({ position: [0, -1, 0], half: [60, 1, 60], mass: 0, friction: 0.9, layers: GROUND, mask: LOOSE | HELD });
    const A = act.A, at = (s) => { const i = Math.max(0, Math.min(act.n - 1, s)); return (k) => A[i * act.wide + act.of[k]]; }, hold = STONES.map(({ name }) => keyed((score.holds ?? [[0, 'all', 1, 0.01]]).filter(([, who]) => named(who).includes(name)).map(([t, , v, over]) => [t, v, over ?? 0.6]), 0)), begun = score.begins === 'stands', home = placed(at(0), feet, -before);
    const bodies = STONES.map((s, i) => {
        const f = shaped(s), pts = []; for (let k = 0; k < 44; k++) { const y = 1 - 2 * (k + 0.5) / 44, a = 2.39996 * k, q = Math.sqrt(1 - y * y); pts.push(...f([q * Math.cos(a), y, q * Math.sin(a)])); }
        // (`lies`: where some of them lie, by name.)
        const far = score.scatter ?? 1.5, a = TAU * r(), d = far * Math.sqrt(r()), lies = score.lies?.[s.name], [p, R] = lies ? [[lies[0], s.half[1] + 0.03, lies[1]], ry(0.6 * r())] : begun ? home[s.name] : [[(score.place?.[0]?.[1] ?? 0) + d * Math.cos(a), 0.25 + 0.06 * i, (score.place?.[0]?.[2] ?? 0) + d * Math.sin(a) + 0.2], mul(ry(TAU * r()), rx(TAU * r()))];
        return w.addHull({ points: new Float32Array(pts), position: p, rotation: quat(R), mass: 2600 * 4.1 * s.half[0] * s.half[1] * s.half[2], friction: 0.7, restitution: 0.12, linearDamping: 0.05, angularDamping: s.kind ? 4 : 1.2, layers: LOOSE, mask: LOOSE | HELD | GROUND });
    });
    const state = new Int32Array(n), was = bodies.map(() => [0, 0, 0]), said = { off: [0, 0], fast: [0, 0] }, from = -before, all = Math.ceil((score.time + before) * rate), dt = 1 / rate, thrown = [...(score.throws ?? [])].sort((a, b) => a[0] - b[0]); let next = 0;
    for (let s = 0; s < all; s++) {
        const t = from + s * dt, i0 = Math.round((t - act.from) * rate), to = placed(at(i0), feet, t), then = placed(at(i0 + 1), feet, t + dt), k0 = Math.round(t * rate);
        for (let i = 0; i < n; i++) {
            const name = STONES[i].name, h = t < 0 ? (begun ? 1 : 0) : hold[i](t), p = w.pose(bodies[i]), v = w.velocity(bodies[i]); if (k0 >= 0 && k0 < steps) { P.set(p, 7 * (k0 * n + i)); W[k0 * n + i] = h; }
            // (Carried by another: [[from, to, names, (t, name) => where it is then]].)
            const by = t > 0 && score.carried?.find((k) => t >= k[0] && t < k[1] && k[2].includes(name));
            if (by) { const g = by[3](t, name), u = ease((t - by[0]) / 0.5), turn = between(quat(to[name][1]), [p[3], p[4], p[5], p[6]]); state[i] = 0; w.setFilter(bodies[i], HELD, GROUND); w.setVelocity(bodies[i], [0, 1, 2].map((e) => mix(v[e], (g[e] - p[e]) * mix(4, 40, u), mix(0.2, 1, u))), turn.map((q) => 4 * q)); } else if (h > 0.002) {
                const [g, R] = to[name], [g2, R2] = then[name], d = [0, 1, 2].map((e) => g[e] - p[e]), off = len(d), turn = between(quat(R), [p[3], p[4], p[5], p[6]]), spin = between(quat(R2), quat(R)), top = mix(0.8, 5.5, h), pull = mix(2, 14, h), go = Math.min(top / (off * pull + 1e-9), 1), a = Math.min(1, 0.02 + 0.6 * h * h);
                // (On its way to its place each goes over what lies between, a little.)
                const rise = off > 0.35 ? 0.5 * Math.min(1, off) : 0, want = d.map((x, e) => x * pull * go + (g2[e] - g[e]) / dt * Math.min(1, 0.4 / (off + 0.01)) + (e === 1 ? rise : 0)), round = turn.map((x, e) => x * pull * 0.8 + spin[e] / dt);
                w.setVelocity(bodies[i], [0, 1, 2].map((e) => mix(v[e], want[e], a) + (e === 1 ? 9.81 * dt * Math.min(1, 1.4 * h) : 0)), [0, 1, 2].map((e) => mix(v[3 + e], round[e], a)));
                const home = off < 0.09 && h > 0.6 ? 1 : off > 0.25 || h < 0.4 ? 0 : state[i]; if (home !== state[i]) { state[i] = home; w.setFilter(bodies[i], home ? HELD : LOOSE, home ? GROUND : LOOSE | HELD | GROUND); if (home && t > 0) hits.push({ t, at: [p[0], p[1], p[2]], hard: 0.5, who: i }); }
                if (h > 0.98 && state[i] && t > 0 && off > said.off[0]) said.off = [off, t, name];
            } else if (state[i]) { state[i] = 0; w.setFilter(bodies[i], LOOSE, LOOSE | HELD | GROUND); }
            const a = [0, 1, 2].map((e) => v[e] - was[i][e]); if (t > 0 && a[1] > 1.0 && p[1] < 0.45 && STONES[i].kind === 0) hits.push({ t, at: [p[0], Math.max(0.04, p[1] - 0.1), p[2]], hard: Math.min(1.5, 0.35 * a[1]), who: i, falls: true }); was[i] = [v[0], v[1], v[2]]; const f = Math.hypot(v[0], v[1], v[2]); if (t > 0 && f > said.fast[0]) said.fast = [f, t, name];
        }
        for (; next < thrown.length && thrown[next][0] <= t; next++) { const [, who, v, spin = 4] = thrown[next]; for (const name of named(who)) { const b = bodies[OF[name]], k = 0.75 + 0.5 * r(); w.setVelocity(b, [0.7 * v[0] * k + 0.9 * (r() - 0.5), v[1] * k + 0.5 * r(), 0.55 * v[2] * k + 0.6 * (r() - 0.5)], [spin * (r() - 0.5), spin * (r() - 0.5), spin * (r() - 0.5)]); } }
        w.step(dt, 6);
    }
    w.destroy(); return { time: score.time, rate, n, steps, P, W, hits, said };
}
