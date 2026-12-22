// What stands up on two feet and has hands. Its feet are put down where it goes, its weight is over them (and goes there before it lifts the other), its hands go to places and follow through.
//   stood(body, score) -> { time, rate, frame(t) -> { at, pulls, where, life, M, J }, said: [what could not be held], falls: [{ side, on, off, at }] }
// score: { creature, time, place: [[t, x, z, yaw]...], how?, marks,
//   feet?: { l, r: [[t, out, ahead, yaw (out)]...] } (where each stands other than under it: it steps there),
//   parts: { channel: [[t, value, over, wind]...] } (act.js's `moved`),
//   hands: { l, r: [{ t, over, in: 'hang' | 'chest' | 'head' | 'pelvis' | 'world' | 'other', at: [x, y, z], f: [x, y, z], n: [x, y, z], out, arc }...] } }
// A hand's `at` is its wrist's place as if the body stood as it was made (m; x out to that hand's own side), and goes with what it is `in`; f: the way its fingers point, n: the way its palm faces
// (both likewise; without them it hangs on as its arm does); out: its elbow out (1) or in (-1); arc: how far out of the straight way it goes there (m).
// channels (rad unless said): sink (m) back (its hips behind its feet, m) tip roll twist (its hips) arch (its back bowed forward) bend (to its left) turn (its shoulders to its left)
//   look [yaw, down] nod tilt shift (its weight to its left foot, -1..1) shrug (m) fist.l fist.r (0..1) point.l point.r (its first finger out of its fist, 0..1) spread.l spread.r
//   swing (its arms as it goes, times) jaw throat breath holds lid pupil glow ears
//   brow (raised 1, drawn down and together -1)  sorry (their inner ends up 1; cross -1)  smile (the corners of its mouth up 1, down -1)
import { moved } from "./act.js";
import { keyed } from "./course.js";
import { dangle } from "./dangle.js";
import { deep, solid } from "./solid.js";
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, mixed = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
// (Turns as rows.)
const mul = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]; return o; }, app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const about = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], SAME = [1, 0, 0, 0, 1, 0, 0, 0, 1], euler = (yaw, down, left) => mul(about(Y, yaw), mul(about(X, down), about(Z, -left)));
/** The turn that has `a` for its first way and `b`, as near as may be, for its second. */
const basis = (a, b) => { const u = unit(a), w = unit(cross(u, b)), v = cross(w, u); return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; }, from = (a, b, a0, b0) => mul(basis(a, b), flip(basis(a0, b0)));
/** How far a turn goes round an axis. */
const twistOf = (m, u) => { const w = Math.sqrt(Math.max(0, 1 + m[0] + m[4] + m[8])) / 2; if (w < 1e-4) return Math.PI; const q = [(m[7] - m[5]) / (4 * w), (m[2] - m[6]) / (4 * w), (m[3] - m[1]) / (4 * w)]; return 2 * Math.atan2(dot(q, u), w); };
export const STANDS = {
    giant: {
        loose: 0.5, quick: 0.8, rate: 60, beat: 1.0, takes: 0.62, lift: 0.12, gives: 0.05, rolls: 0.8, hz: 1.9, lids: 0.3 /* (how far shut its eyes are when it thinks nothing of it) */, broad: 0.5, palm: [-0.8, 0, -0.6],
        mass: { pelvis: 0.24, loin: 0.2, chest: 0.26, head: 0.08, 'arm+': 0.04, 'arm-': 0.04, 'fore+': 0.035, 'fore-': 0.035, 'hand+': 0.02, 'hand-': 0.02, 'leg0.1': 0.05, 'leg1.1': 0.05 },
        // (For its judge: what its sole covers, about its middle (m: out, ahead); how thick it is: [bone, a place, how far round it].)
        sole: [[0.17, -0.14], [0.4, -0.12], [0.18, 0.38], [0.44, 0.3]], round: [['belly', [0, 1.16, 0.19], 0.35], ['chest', [0, 1.7, 0.06], 0.34], ['head', [0, 2.08, 0.26], 0.17], ['head', [0, 1.94, 0.38], 0.13], ['pelvis', [0, 0.95, 0], 0.32]],
        chains: [{ bones: ['nose', 'nose1'], hz: 5, damp: 0.7, most: 0.07, in: 0.05 }, { bones: ['ear+'], hz: 3, damp: 0.5, most: 0.35, in: 0.15 }, { bones: ['ear-'], hz: 3, damp: 0.5, most: 0.35, in: 0.15 }, { bones: ['belly'], hz: 4, damp: 0.6, most: 0.07, in: 0.05 }], /* (heavy as it is, it is firm: its nose is gristle, its belly muscle) */
    },
};
const CHANNELS = 'sink back tip roll twist arch bend turn nod tilt shift shrug fist.l fist.r point.l point.r spread.l spread.r swing jaw throat breath holds lid pupil glow ears brow sorry smile'.split(' ');
export function stood(body, score) {
    const how = { ...STANDS[score.creature], ...score.how }, { time, parts = {} } = score, rate = how.rate, t0 = -1.5, t1 = time + 1.5, n = Math.ceil((t1 - t0) * rate) + 1, names = body.bones.map((b) => b.name), of = Object.fromEntries(names.map((b, i) => [b, i])), rest = body.bones.map((b) => b.at), nb = names.length, said = [];
    const opts = { from: t0 - 1, to: t1 + 1, quick: how.quick, loose: how.loose }, ch = {}; for (const k of Object.keys(parts)) if (k !== 'look' && !CHANNELS.includes(k)) throw new Error(`no part called ${k}: ${CHANNELS.join(', ')}, look`);
    for (const k of CHANNELS) ch[k] = moved(parts[k] ?? (k === 'pupil' || k === 'swing' ? [[-9, 1]] : /^fist/.test(k) ? [[-9, 0.25]] : []), opts);
    const look = [0, 1].map((e) => moved((parts.look ?? []).map(([t, y, p, o, w]) => [t, e ? p : y, o, w]), opts));
    // Where it goes; where each foot would stand for that.
    const go = [1, 2, 3].map((e) => keyed((score.place ?? [[0, 0, 0, 0], [1, 0, 0, 0]]).map((k) => [k[0], k[e]]))), SIDES = { l: { g: 1, s: '+' }, r: { g: -1, s: '-' } };
    for (const [k, q] of Object.entries(SIDES)) {
        const leg = body.legs.find((l) => l.side === q.g && !l.fore), b = leg.bone; Object.assign(q, { hip: b, knee: b + 1, ankle: b + 2, ball: b + 3, L1: len(sub(rest[b + 1], rest[b])), L2: len(sub(rest[b + 2], rest[b + 1])), own: [1, 2, 3].map((e) => keyed([[-99, 0], [-98, 0], ...(score.feet?.[k] ?? []).map((f) => [f[0], f[e]])])) });
        Object.assign(q, { arm: of[`arm${q.s}`], fore: of[`fore${q.s}`], hand: of[`hand${q.s}`] }); q.A1 = len(sub(rest[q.fore], rest[q.arm])); q.A2 = len(sub(rest[q.hand], rest[q.fore]));
    }
    const pelvis = rest[of.pelvis], tall = pelvis[1], yawed = (a, x, z) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
    const home = (q, t) => { const a = go[2](t), [x, z] = yawed(a, rest[q.ankle][0] + q.g * q.own[0](t), rest[q.ankle][2] - pelvis[2] + q.own[1](t)); return [go[0](t) + x, go[1](t) + z, a + q.g * q.own[2](t)]; };
    // Its steps: whichever foot is furthest from where it should be, when the other has been down a while.
    const beat = how.beat, takes = how.takes * beat, falls = []; { const at = {}, last = { l: -9, r: -9 }; for (const k of 'lr') at[k] = home(SIDES[k], t0); let busy = t0;
        for (let t = t0; t < t1; t += 1 / 120) { if (t < busy) continue; let best = null; for (const k of 'lr') { const to = home(SIDES[k], t + takes + 0.42 * beat), soon = home(SIDES[k], t + takes), d = Math.hypot(to[0] - at[k][0], to[1] - at[k][1]) + 0.35 * tall * Math.abs(to[2] - at[k][2]); if (d > 0.05 * tall && (!best || d * (last[k] < last[best.k] ? 1.6 : 1) > best.d)) best = { k, d: d * (best && last[k] < last[best.k] ? 1.6 : 1), to, soon }; }
            if (best) { const far = Math.hypot(best.to[0] - at[best.k][0], best.to[1] - at[best.k][1]); falls.push({ side: best.k, off: t, on: t + takes, was: at[best.k], at: best.to, far }); at[best.k] = best.to; last[best.k] = t; busy = t + takes + (1 - how.takes) * 0.5 * beat; } } }
    for (const k of 'lr') SIDES[k].falls = falls.filter((f) => f.side === k), SIDES[k].first = home(SIDES[k], t0);
    /** A foot: where its ankle would be flat on the ground there, how high it is, how far its heel is up, how much of its way it has gone. */
    const foot = (q, t) => {
        let p = q.first, up = 0, heel = 0, air = 0; const big = (f) => clamp(f.far / (0.5 * tall));
        for (const f of q.falls) {
            if (t >= f.on) { p = f.at; continue; }
            if (t > f.off) { const u = (t - f.off) / (f.on - f.off), s = u * u * u * (10 - 15 * u + 6 * u * u); p = [mix(f.was[0], f.at[0], s), mix(f.was[1], f.at[1], s), mix(f.was[2], f.at[2], s)]; const even = 16 * (s * (1 - s)) ** 2, slow = how.gives ? smooth(0.42, 0.6, f.on - f.off) : 0; up = how.lift * (0.6 + 0.6 * big(f)) * (slow ? mix(even, smooth(0, 0.5, u) * (1 - (0.12 * clamp((u - 0.55) / 0.45) ** 2 + 0.88 * smooth(0.55, 1, u))), slow) /* (heaved up, held, and let fall: it is still going down when it meets the ground; a quick step, in a dance, has no time for that) */ : even); heel = 0.5 * big(f) * (1 - smooth(0, 0.55, u)) - 0.16 * big(f) * smooth(0.45, 0.75, u) * (1 - smooth(0.75, 1, u)); air = 1; return { p, up, heel, air }; }
            heel = 0.5 * big(f) * smooth(f.off - 0.3 * beat, f.off, t); break;
        }
        return { p, up, heel, air };
    };
    /** How far it goes down into its knees as each foot takes its weight (m): quickly, and up again slowly (`how.gives`: how far for a long step). */
    const gives = (t) => { let s = 0; if (how.gives) for (const f of falls) { const x = (t - f.on) / (0.19 * beat); if (x > 0 && x < 12) s += how.gives * (0.35 + 0.65 * clamp(f.far / (0.5 * tall))) * x * x * Math.exp(2 - 2 * x); } return s; };
    // Its weight: where its feet press, and from that the way its middle goes (the one way that neither topples nor runs away: what stands on a point falls from it as cosh).
    const F = { l: [], r: [] }, raw = new Float64Array(n); for (let i = 0; i < n; i++) { const t = t0 + i / rate; for (const k of 'lr') F[k].push(foot(SIDES[k], t)); raw[i] = F.l[i].air ? 0.06 : F.r[i].air ? 0.94 : clamp(0.5 + 0.5 * ch.shift(t), 0.06, 0.94); }
    const evened = (a, w) => { const R = Math.ceil(3 * w), K = []; let s = 0; for (let k = -R; k <= R; k++) { K.push(Math.exp(-(k * k) / (2 * w * w))); s += K.at(-1); } return Float64Array.from(a, (_, i) => { let v = 0; for (let k = -R; k <= R; k++) v += K[k + R] * a[clamp(i + k, 0, n - 1)]; return v / s; }); };
    // (Where its foot presses, from its ankle (0) to its ball (1): at its heel as a long step comes down, off its toes as the next begins (`how.rolls`: how far to each side of its middle); so it is carried on over the foot, and does not slow on it and fall off it to the next.)
    const rolls = (q, t) => { let r = 0; if (how.rolls) for (const f of q.falls) { const b = clamp(((f.at[0] - f.was[0]) * Math.sin(f.at[2]) + (f.at[1] - f.was[1]) * Math.cos(f.at[2])) / (0.35 * tall), -1, 1), u = clamp((t - f.off) / (f.on - f.off)); r += b * (t < f.off ? smooth(f.off - 0.55 * beat, f.off, t) : t < f.on ? 1 - 2 * smooth(0, 1, u) : smooth(f.on, f.on + 0.55 * beat, t) - 1); } return 0.42 + (how.rolls ?? 0) * (r > 0 ? r : 0.55 * r) /* (its heel is near its ankle) */; };
    const on = evened(raw, 0.07 * beat * rate), press = [0, 1].map((e) => evened(Float64Array.from({ length: n }, (_, i) => { const one = (k) => { const q = SIDES[k], ahead = rolls(q, t0 + i / rate), { p } = F[k][i], [x, z] = yawed(p[2], rest[q.ball][0] - rest[q.ankle][0], rest[q.ball][2] - rest[q.ankle][2]); return p[e] + ahead * (e ? z : x); }; return on[i] * one('l') + (1 - on[i]) * one('r'); }), 0.05 * rate));
    const w0 = Math.sqrt(9.81 / (1.15 * tall)), decay = Math.exp(-w0 / rate), middle = press.map((p) => { const a = new Float64Array(n), b = new Float64Array(n); a[0] = p[0]; for (let i = 1; i < n; i++) a[i] = decay * a[i - 1] + (1 - decay) * p[i]; b[n - 1] = p[n - 1]; for (let i = n - 2; i >= 0; i--) b[i] = decay * b[i + 1] + (1 - decay) * p[i]; return Float64Array.from(a, (v, i) => (v + b[i]) / 2); });
    const face = evened(Float64Array.from({ length: n }, (_, i) => on[i] * F.l[i].p[2] + (1 - on[i]) * F.r[i].p[2]), 0.16 * beat * rate), gap = evened(Float64Array.from({ length: n }, (_, i) => { const a = face[i], d = [F.l[i].p[0] - F.r[i].p[0], F.l[i].p[1] - F.r[i].p[1]]; return (d[0] * Math.sin(a) + d[1] * Math.cos(a)) / tall; }), 0.06 * rate), pace = evened(Float64Array.from({ length: n }, (_, i) => { const a = middle.map((m) => m[Math.min(n - 1, i + 1)] - m[Math.max(0, i - 1)]); return Math.hypot(...a) * rate / 2; }), 0.2 * rate);
    const limbs = { l: limb('l'), r: limb('r') };
    function limb(k) {
        const q = SIDES[k], keys = [{ t: -99, in: 'hang' }, ...(score.hands?.[k] ?? [])], roots = ['a', 'b', 'c'].map((f) => of[f + q.s]).filter((v) => v !== undefined), ends = ['a1', 'b1', 'c1'].map((f) => of[f + q.s]), palm = unit([how.palm[0] * q.g, how.palm[1], how.palm[2]]);
        const f0 = unit(sub(roots.reduce((s, b) => add(s, rest[b], 1 / roots.length), [0, 0, 0]), rest[q.hand])), n0 = unit(add(palm, f0, -dot(palm, f0))), line = unit(sub(rest[q.hand], rest[q.arm])), pole0 = [0, 0, -1], hinge0 = unit(cross(add(pole0, line, -dot(pole0, line)), line));
        const thumb = of[`thumb${q.s}`], d0 = unit(sub(rest[of[`thumb1${q.s}`]], rest[thumb]));
        return { q, keys, roots, ends, f0, n0, hinge0, u0: unit(sub(rest[q.fore], rest[q.arm])), v0: unit(sub(rest[q.hand], rest[q.fore])), curl: unit(cross(f0, n0)), thumb, thumb1: of[`thumb1${q.s}`], over: unit(cross(d0, add(n0, f0, 0.55))), fist: ch[`fist.${k}`], point: ch[`point.${k}`], spread: ch[`spread.${k}`], state: null, out: null };
    }
    // --- every moment of it, one after another (its hands follow through) ---
    // (What it sits on: score.seat: { at: [x, z], high (its hips', m), on: [[t, 0..1]...] (how much of it is sat down) }.)
    const seat = score.seat, sits = seat ? keyed([[-99, 0], [-98, 0], ...seat.on]) : () => 0; let down = false;
    const steps = []; let drop = new Float64Array(n);
    const trunk = (i, t, y, shift) => {
        const M = new Array(nb), J = new Array(nb), a = face[i], lean = on[i] - 0.5, going = smooth(0.1, 0.6, pace[i]);
        const child = (b, own, off) => { const p = body.bones[b].parent; M[b] = own ? mul(M[p], own) : M[p]; J[b] = add(J[p], app(M[p], sub(rest[b], rest[p]))); if (off) J[b] = add(J[b], app(M[p], off)); };
        const behind = yawed(a, 0, -ch.back(t)); M[of.pelvis] = euler(a + ch.twist(t) + 0.16 * gap[i] * going, ch.tip(t), ch.roll(t) + 0.07 * lean * 2 * (0.4 + 0.6 * going)); J[of.pelvis] = [middle[0][i] - shift[0] + behind[0], y, middle[1][i] - shift[1] + behind[1]];
        if (seat && down) { const k = clamp(sits(t)); J[of.pelvis] = mixed(J[of.pelvis], [seat.at[0], seat.high - 0.3 * ch.sink(t), seat.at[1]], k); }
        const gaze = (late) => [look[0](t - late), look[1](t - late)], g1 = gaze(0.04), g2 = gaze(0.1), g3 = gaze(0.2), arch = ch.arch(t), bend = ch.bend(t), turn = ch.turn(t) - 0.42 * gap[i] * going, b = ch.breath(t);
        child(of.loin, euler(0.4 * turn, 0.45 * arch - 0.35 * ch.tip(t), 0.45 * bend - 0.5 * ch.roll(t) - 0.05 * lean * 2)); child(of.chest, euler(0.6 * turn + 0.14 * g3[0], 0.55 * arch - 0.35 * ch.tip(t) + 0.08 * g3[1] - 0.02 * b, 0.55 * bend - 0.5 * ch.roll(t) - 0.02 * lean * 2)); if (of.belly !== undefined) child(of.belly);
        child(of.neck0, euler(0.3 * g2[0] + 0.12 * gap[i] * going, 0.32 * g2[1] - 0.3 * arch, 0.3 * ch.tilt(t - 0.05))); child(of.head, euler(0.56 * g1[0] + 0.14 * gap[i] * going, 0.6 * g1[1] + ch.nod(t) - 0.35 * arch, 0.7 * ch.tilt(t) - 0.4 * bend));
        child(of.jaw, about(X, ch.jaw(t))); if (of.gum !== undefined) { const hid = Math.max(0, 0.029 - 0.45 * 0.16 * Math.max(0, ch.jaw(t))); child(of.gum, null, [0, hid, 0]); child(of.gumj, null, [0, -hid, 0]); } /* (its teeth come out of its gums as it opens, each no further than there is room for) */ for (const s of ['+', '-']) child(of[`ear${s}`], about(Y, (s === '+' ? 1 : -1) * -0.6 * ch.ears(t))); for (const c of ['nose', 'nose1']) if (of[c] !== undefined) child(of[c]);
        // (Its brows go up with its eyes, whatever else they do; a cocked head cocks one of them.)
        if (of['brow+'] !== undefined) for (const s of [1, -1]) { const g = s > 0 ? '+' : '-', up = clamp(ch.brow(t) + 0.5 * Math.max(0, -look[1](t)) + 0.8 * s * ch.tilt(t), -1.2, 1.4), glad = ch.smile(t); child(of[`brow${g}`], about(Z, -s * 0.34 * ch.sorry(t)), [-0.007 * s * Math.max(0, -up), 0.021 * up, 0]); child(of[`smile${g}`], null, [0.005 * s * glad, 0.019 * glad, -0.006 * Math.abs(glad)]); }
        return { M, J, child, a };
    };
    const reach = (i, t, q, M, J, y) => { // how much too far its hip is from its ankle (m), were its hips as high as y
        const A = ankle(i, q), h = J[q.hip], d = Math.hypot(h[0] - A.at[0], h[2] - A.at[2]), L = 0.972 * (q.L1 + q.L2) /* (never quite straight: a knee that is snaps) */, top = A.at[1] + Math.sqrt(Math.max(0.01, L * L - d * d)); return Math.max(0, h[1] - top);
    };
    const ankle = (i, q) => { const f = F[q.g > 0 ? 'l' : 'r'][i], R = mul(about(Y, f.p[2]), about(X, f.heel)), flat = about(Y, f.p[2]), b0 = sub(rest[q.ball], rest[q.ankle]), ball = add([f.p[0], rest[q.ankle][1] + f.up, f.p[1]], app(flat, b0)); return { at: f.heel > 0 || f.air ? add(ball, app(R, b0), -1) : [f.p[0], rest[q.ankle][1] + f.up, f.p[1]], R, flat }; };
    // Where its middle is in it, as it is bent: its hips go the other way, so that its weight is where it is said to be.
    const off = []; for (let i = 0; i < n; i++) { const t = t0 + i / rate, { M, J } = trunk(i, t, tall, [0, 0]); let w = 0; const c = [0, 0, 0]; for (const [b, m] of Object.entries(how.mass)) { if (/^(arm|fore|hand)/.test(b)) { const q = SIDES[b.at(-1) === '+' ? 'l' : 'r']; const p = add(J[of.chest], app(M[of.chest], sub(rest[of[b]], rest[of.chest]))); w += m; for (let e = 0; e < 3; e++) c[e] += m * p[e]; continue; } if (!J[of[b]]) continue; w += m; const up = b === 'chest' ? [0, 0.12 * tall, 0] : [0, 0, 0], p = add(J[of[b]], app(M[of[b]], up)); for (let e = 0; e < 3; e++) c[e] += m * p[e]; } off.push([c[0] / w - middle[0][i], c[2] / w - middle[1][i]]); }
    const offs = [0, 1].map((e) => evened(off.map((o) => o[e]), 0.08 * rate)), stand = new Float64Array(n);
    down = true;
    for (let i = 0; i < n; i++) { const t = t0 + i / rate, y = tall - ch.sink(t) - gives(t), { M, J } = trunk(i, t, y, [offs[0][i], offs[1][i]]); let far = 0; for (const k of 'lr') { const q = SIDES[k]; J[q.hip] = add(J[of.pelvis], app(M[of.pelvis], sub(rest[q.hip], rest[of.pelvis]))); far = Math.max(far, reach(i, t, q, M, J, y)); } stand[i] = far; }
    { const R = Math.round(0.1 * rate), most = Float64Array.from(stand, (_, i) => { let v = 0; for (let k = -R; k <= R; k++) v = Math.max(v, stand[clamp(i + k, 0, n - 1)]); return v; }); drop = evened(most, 0.05 * rate); }
    let worst = { leg: 0, arm: 0, legT: 0, armT: 0 };
    // --- nothing of it goes through it: each arm is put out of what it is in (solid.js), and it is all gone through again until it is ---
    // (Where a hand is told to go is where it would go if nothing were there. What it meets it lies on: its wrist is moved, sooner and later than it has to be, so that it goes round and does not jump.)
    // (So big a chest fills slowly: what shakes it, a laugh or a sob, is in its shoulders and its back, and does not blow its belly up and down.)
    const lungs = evened(Float64Array.from({ length: n }, (_, i) => ch.breath(t0 + i / rate)), 0.22 * rate);
    const solids = body.solid && solid(body.solid), push = { l: [], r: [] }, pressed = { l: [], r: [] }, TOUCH = how.touch ?? 0.012, DEEP = 0.05 /* (its forearm against its trunk: a hand's breadth of hair lies on both) */; for (const k of 'lr') for (let i = 0; i < n; i++) push[k].push([0, 0, 0]);
    const trunkOf = solids?.of((b) => /^(chest|belly|loin|pelvis|neck0|head|nose1?|brow[+-]|smile[+-]|jaw|leg\d\.0)$/.test(b)), armOf = {}; if (solids) for (const [k, s] of [['l', '+'], ['r', '-']]) { const own = solids.of((b) => b.endsWith(s) && !/^(ear|brow|smile)/.test(b)), elbow = rest[SIDES[k].fore], long = SIDES[k].A2; armOf[k] = { all: own.filter((p) => !/^arm/.test(p.name)), free: own.filter((p) => !/^arm/.test(p.name)).map((p) => [p, /^fore/.test(p.name) ? len(p.mid) / long : 1]).filter(([, f]) => f > 0.4) }; }
    const inWay = (M, J, k) => (solids ? [...trunkOf, ...(k === 'r' ? armOf.l.all : [])].filter((p) => M[p.bone]).map((p) => solids.put(p, M, J)) : []);
    const crowded = (near, elbow, wrist) => { let s = 0; for (const [f, r] of [[0.05, 0.13], [0.5, 0.14]]) { const x = mix(elbow[0], wrist[0], f), y = mix(elbow[1], wrist[1], f), z = mix(elbow[2], wrist[2], f); let d = 0; for (const p of near) { const h = deep(p, x, y, z, r); if (h && h[0] > d) d = h[0]; } s += (d / 0.05) ** 2; } return s; };
    const wayOut = (M, J, k, shown) => {
        const back = app(M[SIDES[k].hand], limbs[k].n0.map((v) => -v)), near = inWay(M, J, k), out = [0, 0, 0], hits = [], g = SIDES[k].g, C = M[of.chest], L = SIDES.l, R = SIDES.r;
        // (Where it is deep in, the nearest way out may be out of its back: it goes out by its own side, and forward. What meets its other hand lies over it, on the side of it away from its body; what crosses its other forearm goes before it.)
        const clear = app(C, unit([g, 0, 0.7])), before = app(C, Z); let over = null; if (k === 'r') { const N = app(M[L.hand], limbs.l.n0), off = app(C, [-0.6, 0.7, 1]); over = dot(N, off) > 0 ? N : N.map((v) => -v); }
        for (const [p, f] of armOf[k].free) for (const b of solids.balls(p, M, J)) for (const o of near) {
            const h = deep(o, b[0], b[1], b[2], b[3] - (f < 1 && !o.p.name.endsWith('+') ? DEEP : TOUCH)); if (!h) continue; let d = h[0], w = [h[1], h[2], h[3]]; const name = o.p.name;
            if (k === 'r' && name.endsWith('+')) { const a = /^fore/.test(p.name), b2 = /^fore/.test(name), way = a && b2 ? before : a || b2 ? unit(add(w, before, 0.5)) : d < 0.06 ? w /* (edge to edge, they lie side by side) */ : over; d /= Math.max(0.5, Math.abs(dot(w, way))); w = way; } else if (f === 1 && shown && dot(w, back) > -0.3) { const way = unit(add(w, back, 2)); d /= Math.max(0.4, dot(w, way)); w = way; } /* (a hand that is laid on something is as far off it as it is thick: it goes out the way its back faces, and does not slide off) */ else if (d > 0.08) w = unit(add(w, clear, (d - 0.08) / 0.08));
            hits.push([Math.min(0.2, d / f), ...w]);
        }
        hits.sort((a, b) => b[0] - a[0]); for (let turn = 0; turn < 3; turn++) for (const [d, x, y, z] of hits) { const more = d - (out[0] * x + out[1] * y + out[2] * z); if (more > 0) { out[0] += 0.7 * more * x; out[1] += 0.7 * more * y; out[2] += 0.7 * more * z; } } return out;
    };
    const eased = (P, D) => { const R = Math.round(0.12 * rate), big = D.map((_, i) => { let v = D[i], l = len(v); for (let j = Math.max(0, i - R); j <= Math.min(n - 1, i + R); j++) { const e = len(D[j]); if (e > l) { l = e; v = D[j]; } } return v; }); for (const e of [0, 1, 2]) evened(Float64Array.from(big, (v) => v[e]), 0.1 * rate).forEach((v, i) => { P[i][e] += v; }); for (const p of P) { const l = len(p); if (l > 0.3) for (const e of [0, 1, 2]) p[e] *= 0.3 / l; } };
    const play = () => { steps.length = 0; said.length = 0; worst = { leg: 0, arm: 0, legT: 0, armT: 0 }; for (const k of "lr") Object.assign(limbs[k], { state: null, blade: undefined }); for (let i = 0; i < n; i++) {
        const t = t0 + i / rate, T = trunk(i, t, tall - ch.sink(t) - gives(t) - drop[i], [offs[0][i], offs[1][i]]), { M, J, child, a } = T;
        for (const k of 'lr') { // its legs
            const q = SIDES[k], A = ankle(i, q), h = add(J[of.pelvis], app(M[of.pelvis], sub(rest[q.hip], rest[of.pelvis]))), away = sub(A.at, h), L = len(away), d = Math.min(L, 0.999 * (q.L1 + q.L2)); if (L - d > worst.leg) worst = { ...worst, leg: L - d, legT: t };
            const u = unit(away), fwd = app(mul(about(Y, 0.5 * (a + F[k][i].p[2]) + q.g * 0.12), SAME), Z), pole = unit(add(fwd, u, -dot(fwd, u))), c = clamp((q.L1 ** 2 + d * d - q.L2 ** 2) / (2 * q.L1 * d), -1, 1), knee = add(add(h, u, q.L1 * c), pole, q.L1 * Math.sqrt(1 - c * c)), foot = add(h, u, d), hinge = unit(cross(pole, u));
            const r1 = unit(sub(rest[q.knee], rest[q.hip])), r2 = unit(sub(rest[q.ankle], rest[q.knee])), rl = unit(sub(rest[q.ankle], rest[q.hip])), hr = unit(cross(add(Z, rl, -dot(Z, rl)), rl));
            J[q.hip] = h; M[q.hip] = from(sub(knee, h), hinge, r1, hr); J[q.knee] = knee; M[q.knee] = from(sub(foot, knee), hinge, r2, hr); J[q.ankle] = foot; M[q.ankle] = A.R; J[q.ball] = add(foot, app(A.R, sub(rest[q.ball], rest[q.ankle]))); M[q.ball] = F[k][i].heel > 0 ? A.flat : A.R;
        }
        for (const k of 'lr') { // its arms
            const m = limbs[k], { q } = m, g = q.g, other = SIDES[k === 'l' ? 'r' : 'l'], C = M[of.chest], mirror = (v) => [v[0] * g, v[1], v[2]];
            // (Its shoulder blade goes after its arm: forward and in when it reaches before it, up when it reaches up.)
            J[q.arm] = add(add(J[of.chest], app(C, sub(rest[q.arm], rest[of.chest]))), app(C, add([0, ch.shrug(t), 0], m.blade ?? [0, 0, 0])));
            const stride = -g * gap[i] * ch.swing(t) * smooth(0.05, 0.5, pace[i]), up = app(C, Y), hang = () => { const r = sub(rest[q.hand], rest[q.arm]), v = app(about(Y, a + 0.5 * ch.turn(t)), [r[0] * 0.92, r[1], r[2]]), fwd = app(about(Y, a), Z); return add(add(add(J[q.arm], v), fwd, 0.5 * stride * tall + 0.25 * Math.max(0, up[0] * Math.sin(a) + up[2] * Math.cos(a)) * (q.A1 + q.A2)), Y, 0.18 * Math.abs(stride) * tall); };
            const frame = { chest: of.chest, head: of.head, pelvis: of.pelvis }, placed = (key) => { const w = key.in ?? 'chest'; if (w === 'hang') return { p: hang(), f: null }; const b = frame[w]; if (b !== undefined) return { p: add(J[b], app(M[b], sub(mirror(key.at), rest[b]))), f: key.f && app(M[b], mirror(key.f)), n: key.n && app(M[b], mirror(key.n)), firm: w === 'head' ? 1 : 0 };
                if (w === 'other') { if (!J[other.hand]) throw new Error('only its right hand goes to its other'); const H = M[other.hand]; return { p: add(J[other.hand], app(H, sub(key.at, rest[other.hand]))), f: key.f && app(H, key.f), n: key.n && app(H, key.n), firm: 1 }; } return { p: key.at, f: key.f, n: key.n, firm: 1 }; };
            let j = 0; while (j + 1 < m.keys.length && m.keys[j + 1].t <= t) j++; const gone = (i) => (i ? smooth(m.keys[i].t, m.keys[i].t + (m.keys[i].over ?? 0.7), t) : 1);
            // (From wherever it has got to, on to the next: one that is called away before it is there goes from where it is.)
            let j0 = j; while (gone(j0) < 1) j0--; const K0 = placed(m.keys[j0]); let want = K0.p, firm = K0.firm ?? 0, out = m.keys[j0].out ?? 0, shown = K0.f ? 1 : 0; const ways = [[K0, 1]];
            for (let i = j0 + 1; i <= j; i++) { const s = gone(i), key = m.keys[i], A = placed(key); want = mixed(want, A.p, s); if (key.arc) want = add(want, app(C, unit([g, 0.2, 0.9])), key.arc * 4 * s * (1 - s)); firm = mix(firm, A.firm ?? 0, s); out = mix(out, key.out ?? 0, s); shown = mix(shown, A.f ? 1 : 0, s); ways.push([A, s]); }
            // (It follows: in its chest's own ways, as a weight on a spring.)
            const rel = app(flip(C), sub(want, J[q.arm])); if (!m.state) m.state = { x: rel, v: [0, 0, 0], f: null, n: null }; const S = m.state, w = TAU * how.hz * (1 + 0.6 * firm), SUB = 8, dt = 1 / (rate * SUB); for (let e = 0; e < SUB; e++) for (let c = 0; c < 3; c++) { S.v[c] += dt * (w * w * (rel[c] - S.x[c]) - 2 * 0.72 * w * S.v[c]); S.x[c] += dt * S.v[c]; }
            let wrist = add(J[q.arm], app(C, add(mixed(S.x, rel, firm), push[k][i]))); const line = sub(wrist, J[q.arm]), L = len(line), top = 0.996 * (q.A1 + q.A2); if (L > top) { if (shown > 0.5 && L - top > worst.arm) worst = { ...worst, arm: L - top, armT: t }; wrist = add(J[q.arm], line, top / L); }
            const d = Math.max(Math.abs(q.A1 - q.A2) + 0.02, Math.min(L, top)), u = unit(line), p0 = app(C, unit([g * (0.35 + 0.9 * out), -0.5 + 0.35 * Math.abs(out), -0.8 + 0.5 * Math.max(0, out)])), pole = unit(add(p0, u, -dot(p0, u))), c = clamp((q.A1 ** 2 + d * d - q.A2 ** 2) / (2 * q.A1 * d), -1, 1), bentAt = (swing) => { const side = app(about(u, swing), pole), elbow = add(add(J[q.arm], u, q.A1 * c), side, q.A1 * Math.sqrt(1 - c * c)), hinge = unit(cross(side, u)); return { elbow, hinge, V: from(sub(wrist, elbow), hinge, m.v0, m.hinge0) }; };
            J[q.hand] = wrist; let { V } = bentAt(0), H = V;
            { const w = app(flip(C), unit(sub(bentAt(S.swing ?? 0).elbow, J[q.arm]))), to = [-g * 0.05 * tall * Math.max(0, w[2]), 0.05 * tall * smooth(-0.6, 0.8, w[1]), 0.1 * tall * Math.max(-0.2, w[2])], k = 1 - Math.exp(-1 / (rate * 0.09)); m.blade = m.blade ? mixed(m.blade, to, k) : to; }
            // (Its hand: as it is turned, or on from its arm; half of its turning is its forearm's.)
            const easy = { f: app(V, m.f0), n: app(V, m.n0) }, one = (o) => ({ f: o.f ?? easy.f, n: o.n ?? easy.n }), o0 = one(ways[0][0]); let f = o0.f, nn = o0.n;
            // (A palm that is turned over goes by way of facing in, as a forearm turns; not straight through.)
            for (const [A, s] of ways.slice(1)) { const o = one(A), against = smooth(0.25, -0.6, dot(unit(o.n), unit(nn))); f = unit(mixed(f, o.f, s)); nn = mixed(nn, o.n, s); if (against > 0) nn = add(nn, app(C, [-g, 0, 0]), against * Math.sin(Math.PI * s)); } const rl = flip(C), lag = 1 - Math.exp(-1 / (rate * 0.07)), fr = app(rl, f), nr = app(rl, nn); S.f = S.f ? mixed(S.f, fr, lag) : fr; S.n = S.n ? mixed(S.n, nr, lag) : nr; f = app(C, S.f); nn = app(C, S.n);
            // (A forearm turns only so far: past that its elbow goes round, up or in, as a shoulder lets it.)
            H = from(f, nn, m.f0, m.n0); const turned = (W) => { let v = twistOf(mul(flip(W), H), m.v0); if (S.tw !== undefined && shown > 0.02) { while (v - S.tw > Math.PI) v -= TAU; while (v - S.tw < -Math.PI) v += TAU; } return v; };
            const side0 = app(C, X), near = shown > 0.02 ? inWay(M, J, k) : []; let best = [1e9, 0]; if (shown > 0.02) for (let e = -12; e <= 12; e++) { const swing = e * 0.14, E = bentAt(swing), v = turned(E.V), off = sub(E.elbow, J[of.chest]), within = Math.max(0, how.broad - g * dot(off, side0)) /* (and its elbow stays out of its ribs) */, cost = (v / 1.1) ** 4 + (swing / 1.1) ** 2 + (within / 0.05) ** 2 * smooth(1.1, 0.7, dot(off, app(C, Z)) / (0.5 * tall)) + 5 * (swing - (S.swing ?? 0)) ** 2 + Math.min(30, crowded(near, E.elbow, wrist)); if (cost < best[0]) best = [cost, swing]; }
            S.swing ??= 0; S.going ??= 0; { const w = 14, dt = 1 / rate; S.going += dt * (w * w * (best[1] * smooth(0, 0.5, shown) - S.swing) - 2 * w * S.going); S.swing += dt * S.going; } const B2 = bentAt(S.swing); V = B2.V; J[q.fore] = B2.elbow; M[q.arm] = from(sub(B2.elbow, J[q.arm]), B2.hinge, m.u0, m.hinge0);
            const tw = turned(V); S.tw = Math.abs(tw) > 2.8 ? tw - Math.sign(tw) * 0.2 : tw; V = mul(V, about(m.v0, 0.5 * clamp(tw, -2.2, 2.2))); M[q.fore] = V; M[q.hand] = H; if (Math.abs(tw) > 2.45) said.push(['its wrist is wrung', t, k, tw]);
            const fist = (late) => clamp(m.fist(t - late), -0.45, 1.1); for (const [e, b] of m.roots.entries()) { const c = fist(0.035 * e) * (e === 0 ? 1 - m.point(t) : 1), sp = (e - 1) * -g * (0.16 * m.spread(t)) ; child(b, mul(about(m.n0, sp), about(m.curl, 1.25 * c))); child(m.ends[e], about(m.curl, 1.35 * c)); }
            child(m.thumb, about(m.over, 0.85 * fist(0.05) - 0.35 * m.spread(t))); child(m.thumb1, about(m.over, 0.7 * fist(0.08)));
            if (solids) pressed[k][i] = app(flip(C), wayOut(M, J, k, shown > 0.5));
        }
        for (let b = 0; b < nb; b++) if (!M[b]) child(b);
        const c = [middle[0][i], 0, middle[1][i]], at = new Float32Array(16 * nb); for (let b = 0; b < nb; b++) { const m = M[b], o = 16 * b, p = J[b]; at.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, p[0] - c[0], p[1], p[2] - c[2], 1], o); }
        const y = look[0](t + 0.2) - look[0](t), e = look[1](t + 0.2) - look[1](t);
        steps.push({ at, pulls: [0.2 + 0.6 * on[i], 0.2 + 0.6 * (1 - on[i]), 0.3, 0.3], where: [...c, a], life: [clamp(ch.holds(t)), lungs[i], clamp(ch.throat(t), 0, 1.3), clamp((how.lids ?? 0) + (1 - (how.lids ?? 0)) * ch.lid(t)), clamp(1.3 * y, -0.4, 0.4), clamp(-1.3 * e, -0.3, 0.3), Math.max(0.2, ch.pupil(t)), 0, Math.max(0, ch.glow(t))], M, J, sat: sits(t), on: on[i], press: [press[0][i], press[1][i]], feet: { l: F.l[i], r: F.r[i] } });
    } };
    for (let turn = solids ? 5 : 0; turn >= 0; turn--) { play(); if (turn) for (const k of "lr") eased(push[k], pressed[k]); }
    const chains = how.chains.filter((c) => c.bones.every((b) => of[b] !== undefined)); if (chains.length) { dangle(body, steps, rate, chains); for (const s of steps) for (const c of chains) for (const name of c.bones) { const b = of[name], o = 16 * b, m = s.at; s.M[b] = [m[o], m[o + 4], m[o + 8], m[o + 1], m[o + 5], m[o + 9], m[o + 2], m[o + 6], m[o + 10]]; s.J[b] = [m[o + 12] + s.where[0], m[o + 13], m[o + 14] + s.where[2]]; } }
    if (worst.leg > 0.004) said.push(['a leg is too short', worst.legT, '', worst.leg]); if (worst.arm > 0.01) said.push(['an arm is too short', worst.armT, '', worst.arm]);
    return { time, rate, frame: (t) => steps[clamp(Math.round((t - t0) * rate), 0, n - 1)], said, falls, stands: true, sides: SIDES, of, tall };
}
