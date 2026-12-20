// Heads on long necks, as many as it has, on a body that is already moving (a file judgecourse.js kept). Each is a creature of its own: its neck stands in its seat on the body, its head is held where it
// means it to be, steady over a body that heaves, and the neck bends as it must to reach it.
//   yoked({ body: its file { about, all }, head: the head's body (maps/<head>_body.json), seats: [{ at, way }...], on: the bone they are on }, score) -> { time, rate, heads: [(t) => frame...] }
// score: { heads: [parts...] }: each a { channel: [[t, value, how long it takes (s), wind]...] } (act.js's `moved`). Toward the other head is +, for each of them:
//   high  its head over its shoulders (m; its seat is 0.14 under them)     out    away from the other (m)            fore    before its seat (m)
//   look  [toward the other, down] rad; to look the other in the eye is about 1.5 toward            tilt   its crown toward the other (rad)
//   nod   its head down (quick, over `look`)   shake  from side to side, as no is said (rad)        tremble fine and quick (0..1)      sway  how much it drifts by itself (1)
//   jaw   its mouth open (rad)     chew   its jaw going round as one that chews (0..1)     talk   its jaw going as one that speaks (0..1), `prate`: how quick (Hz)
//   brow  up (+) or drawn down (-) (rad)       frown  their inner ends down (+), or up as one that is sorry (-)        ears  laid back (+), pricked (-)      droop  its ears down
//   lid   pupil   side (its eyes toward the other)   up   breath   holds   throat   cross
import { moved } from "./act.js";
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.sqrt(dot(a, a)), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// (Turns are rows.)
const app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]), mul = (a, b) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]));
const about = (w, a) => { const [x, y, z] = w, c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
/** The least turn that takes way `a` to way `b`. */
const onto = (a, b) => { const w = cross(a, b), s = len(w), c = dot(a, b); return s < 1e-9 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : about(w.map((v) => v / s), Math.atan2(s, c)); };
const drift = (t, k) => (Math.sin(0.83 * t + 2.1 * k) + 0.6 * Math.sin(1.31 * t + 4.7 * k + 1) + 0.4 * Math.sin(2.17 * t + 1.3 * k + 2)) / 2;
const KNOWN = 'high out fore tilt nod shake tremble sway jaw chew talk prate brow frown ears droop lid pupil side up breath holds throat cross'.split(' '), FIRST = { high: 0.62, out: 0.16, fore: 0.16, pupil: 1, sway: 1, prate: 3 };
export function yoked({ body, head, seats, on }, score) {
    const { about: B, all } = body, { wide, steps, rate, names } = B, nb = names.length, way = { from: -1.3, to: B.time + 1.3, quick: score.quick ?? 1, loose: score.loose ?? 0.6 }, base = names.indexOf(on), root = score.rest;
    const bones = head.bones, of = Object.fromEntries(bones.map((b, i) => [b.name, i])), rest = bones.map((b) => b.at), chain = bones.map((b) => b.name).filter((n) => /^neck\d/.test(n)), nk = chain.length, tops = [...chain.map((n) => rest[of[n]]), rest[of.head]], L = chain.map((_, k) => len(sub(tops[k + 1], tops[k]))), long = L.reduce((a, b) => a + b, 0);
    const file = (s) => { const o = wide * clamp(Math.round(s), 0, steps - 1), m = all.subarray(o + 16 * base, o + 16 * base + 16), w = all.subarray(o + 16 * nb + B.legs, o + 16 * nb + B.legs + 4); return { M: [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]], J: [m[12] + w[0], m[13], m[14] + w[2]], yaw: w[3], where: w }; };
    const heads = score.heads.map((parts, i) => {
        const side = i ? -1 : 1, seat = seats[i], ch = {}; for (const k of Object.keys(parts)) if (k !== 'look' && !KNOWN.includes(k)) throw new Error(`no part called ${k}: ${KNOWN.join(', ')}, look`);
        for (const k of KNOWN) ch[k] = parts[k] ? moved(parts[k][0][0] <= way.from ? parts[k] : [[-9, FIRST[k] ?? 0], ...parts[k]], way) : () => FIRST[k] ?? 0;
        const look = [1, 2].map((e) => moved((parts.look ?? [[-9, 0.15, 0]]).map(([t, y, d, over, wind]) => [t, e === 1 ? y : d ?? 0, over, wind]), { ...way, loose: 0.72 }));
        /** Where its seat is, evened out over a while: what its head is held by. */
        const even = (s) => { let w = 0, p = [0, 0, 0], yaw = 0; for (let k = -8; k <= 8; k++) { const f = file(s + k * 0.035 * rate), g = Math.exp(-((k / 4.5) ** 2)), q = add(f.J, app(f.M, sub(seat.at, root))); p = add(p, q, g); yaw += g * f.yaw; w += g; } return { p: p.map((v) => v / w), yaw: yaw / w }; };
        /** Which way its neck's links go at step `n` (kept: each is asked for by those round it). */
        const kept = new Map(), goes = (n) => { if (!kept.has(n)) { if (kept.size > 60) kept.delete(kept.keys().next().value); kept.set(n, posed(n / rate, true)); } return kept.get(n); };
        const posed = (t, only = false) => {
            const s = t * rate, f = file(s), E = even(s), A = add(f.J, app(f.M, sub(seat.at, root))), sway = ch.sway(t), Y = about([0, 1, 0], E.yaw), k = 17 * i + 3;
            const talk = clamp(ch.talk(t)), hz = ch.prate(t), beat = Math.sin(TAU * 3 * t + 1.3 * Math.sin(TAU * 1.1 * t) + 0.4 * hz), word = talk * (0.5 + 0.5 * beat) * (0.65 + 0.35 * Math.sin(TAU * 0.61 * t + i));
            const chew = clamp(ch.chew(t)), round = TAU * 1.15 * t, shake = ch.shake(t) * Math.sin(TAU * 2.1 * t), fine = clamp(ch.tremble(t)) * 0.02 * Math.sin(TAU * 11 * t + i);
            const at = add(E.p, app(Y, [side * ch.out(t) + 0.012 * sway * drift(0.9 * t, k) + 0.5 * fine, 0.14 + ch.high(t) + 0.01 * sway * drift(0.8 * t, k + 5) + 0.012 * talk * Math.sin(TAU * 0.9 * t), ch.fore(t) + 0.012 * sway * drift(0.7 * t, k + 9)]));
            const yaw = -side * look[0](t) + shake + 0.05 * sway * drift(0.8 * t, k + 2) + 2 * fine, down = look[1](t) + ch.nod(t) + 0.04 * sway * drift(0.9 * t, k + 4) + 0.06 * talk * Math.sin(TAU * 0.8 * t + 1), tilt = side * ch.tilt(t) + 0.03 * sway * drift(0.6 * t, k + 7);
            const H = mul(mul(Y, about([0, 1, 0], yaw)), mul(about([1, 0, 0], down), about([0, 0, 1], tilt)));
            // Its neck: out of its seat the way that faces, into its head from under it, as long as it is; what is too long for the way goes into how far it holds to either way.
            const reach = sub(at, A), far = len(reach), seatWay = unit(add(app(f.M, seat.way), unit(reach), 0.55)), slack = clamp((0.88 - far / long) / 0.35), under = unit(add(add(app(H, [0, 1, 0]), app(H, [0, 0, 1]), 0.22 + 1.5 * slack + 2.6 * Math.max(0, dot(unit(reach), app(H, [0, 0, 1])) - 0.25)), unit(reach), 0.5 + 0.5 * slack)); // (A head let hang low, or held out before it, is come into more from behind.)
            // (Forward and a little out from its shoulders low down, back behind its face high up: as a swan's goes.)
            const top = far > 0.985 * long ? add(A, unit(reach), 0.985 * long) : at, h = 0.32 * Math.min(far, long), b1 = add(A, seatWay, h), c1 = add(top, under, -h), lies = clamp((dot(unit(reach), app(Y, [0, 0, 1])) - 0.3) / 0.35), low = add(app(Y, [0.45 * side * (1 - lies), 0, 1 - lies]), [0, 0.8, 0], lies), back = add(app(H, [0, 0, lies - 1]), [0, 0.8, 0], lies); // (Out before it, it is one arch, up over and down to its head.)
            const curve = (bow) => { const P = []; for (let n = 0; n <= 36; n++) { const u = n / 36, v = 1 - u, w = Math.sin(Math.PI * u) ** 2 * bow, p = 1.5 * v * w, q = 1.15 * u * w; P.push([0, 1, 2].map((e) => v * v * v * A[e] + 3 * v * v * u * b1[e] + 3 * v * u * u * c1[e] + u * u * u * top[e] + p * low[e] + q * back[e])); } return P; }, size = (P) => { let l = 0; for (let n = 1; n < P.length; n++) l += len(sub(P[n], P[n - 1])); return l; };
            let a = 0, b = 0.9 * long; for (let n = 0; n < 18; n++) { const m = (a + b) / 2; if (size(curve(m)) < long) a = m; else b = m; } const P = curve(a), S = [0]; for (let n = 1; n < P.length; n++) S.push(S[n - 1] + len(sub(P[n], P[n - 1])));
            const J = [A]; let gone = 0, n = 1; for (let j = 0; j < nk; j++) { gone += L[j] * S.at(-1) / long; while (n < P.length - 1 && S[n] < gone) n++; const u = clamp((gone - S[n - 1]) / (S[n] - S[n - 1] || 1), 0, 1); J.push(P[n - 1].map((v, e) => mix(v, P[n][e], u))); }
            // (Then let go between its ends, as something springy is: its bend spreads along it, every link as long as it is.)
            let D = L.map((_, j) => unit(sub(J[j + 1], J[j])));
            for (let r = 0; r < 24; r++) {
                if (r < 9) D = D.map((d, j) => { const p = j ? D[j - 1] : seatWay, q = j < nk - 1 ? D[j + 1] : under; return unit([0, 1, 2].map((e) => 0.5 * d[e] + (j ? 0.25 : 0.12) * p[e] + (j < nk - 1 ? 0.25 : 0.12) * q[e])); });
                const left = sub(top, A); for (let j = 0; j < nk; j++) for (let e = 0; e < 3; e++) left[e] -= L[j] * D[j][e];
                D = D.map((d) => unit(add(d, left, 1.8 / long)));
            }
            if (only) return D;
            // (Its shape over the tenth of a second round now, then shut on its head: an arch that goes over from one side to the other is seen to go.)
            const step = Math.round(s), W = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((e) => Math.exp(-((e / 5) ** 2))); D = D.map((_, j) => { let d = [0, 0, 0]; for (let e = -10; e <= 10; e++) d = add(d, goes(step + e)[j], W[Math.abs(e)]); return unit(d); });
            for (let r = 0; r < 14; r++) { const left = sub(top, A); for (let j = 0; j < nk; j++) for (let e = 0; e < 3; e++) left[e] -= L[j] * D[j][e]; D = D.map((d) => unit(add(d, left, 1.8 / long))); }
            for (let j = 0; j < nk; j++) J[j + 1] = add(J[j], D[j], L[j]);
            // Its bones: each turned no more than it must be from the one under it; what is then left of its head's turn is shared all along, more toward its head.
            const M = bones.map(() => null), X = bones.map(() => null), turns = []; let T = f.M; for (let j = 0; j < nk; j++) { const w = unit(sub(J[j + 1], J[j])); T = mul(onto(app(T, [0, 1, 0]), w), T); turns.push([T, w]); }
            const end = mul(onto(app(T, [0, 1, 0]), app(H, [0, 1, 0])), T), l = app(end, [0, 0, 1]), g = app(H, [0, 0, 1]), twist = Math.atan2(dot(cross(l, g), app(H, [0, 1, 0])), dot(l, g));
            for (const [j, name] of chain.entries()) { const u = (j + 1) / (nk + 1); M[of[name]] = mul(about(turns[j][1], twist * u * u * (3 - 2 * u)), turns[j][0]); X[of[name]] = J[j]; }
            M[of.pelvis] = M[of[chain[0]]]; X[of.pelvis] = add(J[0], app(M[of.pelvis], sub(rest[of.pelvis], rest[of[chain[0]]]))); M[of.head] = H; X[of.head] = J[nk];
            const hang = (name, turn) => { const c = of[name]; if (c === undefined) return; M[c] = mul(H, turn); X[c] = add(X[of.head], app(H, sub(rest[c], rest[of.head]))); };
            const open = clamp(ch.jaw(t) + 0.26 * word + chew * 0.06 * (1 + Math.sin(round)), 0, 0.8); hang('jaw', mul(about([0, 1, 0], 0.075 * chew * Math.cos(round)), about([1, 0, 0], open)));
            const ears = ch.ears(t), droop = ch.droop(t), flick = Math.max(0, Math.sin(0.71 * t + 2.3 * i) - 0.965) * 18;
            for (const e of [1, -1]) { const n_ = e > 0 ? '+' : '-'; hang(`ear${n_}`, mul(about([0, 1, 0], e * (0.75 * ears + (e > 0 ? 0.5 * flick * Math.sin(TAU * 5 * t) : 0)) + e * 0.06 * drift(1.3 * t, k + e)), about([0, 0, 1], -e * (droop + 0.1 * drift(t, k + 2 * e)))));
                hang(`brow${n_}`, mul(about([0, 0, 1], e * 0.9 * ch.frown(t)), about([1, 0, 0], -ch.brow(t)))); }
            const out = new Float32Array(16 * bones.length), [gx, , gz] = f.where; for (let c = 0; c < bones.length; c++) { const m = M[c], q = X[c]; out.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, q[0] - gx, q[1], q[2] - gz, 1], 16 * c); }
            const ahead = look[0](t + 0.1) - look[0](t), sink = look[1](t + 0.1) - look[1](t);
            return { at: out, where: [gx, 0, gz, f.yaw], J, H, twist, short: Math.max(0, far - 0.985 * long), life: [clamp(ch.holds(t)), ch.breath(t), clamp(ch.throat(t), 0, 1.3), clamp(ch.lid(t)), clamp(-side * (ch.side(t) + 1.2 * ahead), -0.75, 0.75), clamp(ch.up(t) - 1.2 * sink, -0.4, 0.4), Math.max(0.3, ch.pupil(t)), clamp(ch.cross(t))] };
        };
        return (t) => posed(t);
    });
    return { time: B.time, rate, heads, bones };
}
