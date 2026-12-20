// One that is a sheet of paper. It has no face and no limbs: it can bend along itself, curl across itself, twist, and fold; and a fold is a crease, through every layer that lies there.
//   const S = sheeted(score) -> { time, rate, steps, tris, n, where (n x [across, along, side]), at(t, out: Float32Array 3n), channel(name)(t), mid(t), there(t), said }
// Its nose is the far end (along = LONG). Folded, in order: its corners to its middle (a), its edges to its middle (b), its wings down (d), itself in half (c): a dart.
// score: { time, place: [x, z, yaw], hops: [[t, high, air]], flights: [{ at, keys: [[s after, left, up, ahead]...] (from where it was, the way it faced), ends: 'lands' | 'goes', roll?: [[s, rad]] }], parts: { channel: keys } }
// channels: nose (its front third bent up, rad), tip (the last of it), tail, arch (its middle up, its ends down), look (twisted at its front), curl (across it, its edges up), flutter, hold (which of it is planted: 0 its tail .. 1 its nose), yaw, pitch, roll,
//   al ar (corners), bl br (edges), c, d: folds, 0..1; spread (its wings, past level), dent (its nose crumpled), shiver
import { acted } from "./cloth.js";
export const WIDE = 0.86, LONG = 1.2, KEEL = 0.085, E = 0.0016;
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const REST = { nose: 0, tip: 0, tail: 0, arch: 0, look: 0, curl: 0, flutter: 0.1, hold: 0, yaw_: 0, pitch: 0, roll: 0, al: 0, ar: 0, bl: 0, br: 0, c: 0, d: 0, spread: 0, dent: 0, shiver: 0 };
const QUICK = { al: 13, ar: 13, bl: 10, br: 10, c: 10, hold: 60, dent: 26, flutter: 8 }, T8 = Math.tan(Math.PI / 8);
// Its right half's folds, each [a point of its crease, the way that goes, which side of it moves] in the sheet as it lies when that fold is made. Its left half is the same the other way about.
const FOLDS = [{ key: 'a', p: [0, LONG], moves: (x, y) => x - (LONG - y), way: [1, -1] }, { key: 'b', p: [0, LONG], moves: (x, y) => x - (LONG - y) * T8, way: [T8, -1] }, { key: 'd', p: [KEEL, 0], moves: (x) => x - KEEL, way: [0, 1] }];
const cut = (poly, f) => { const A = [], B = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = f(p), b = f(q); if (a >= -1e-9) A.push(p); if (a <= 1e-9) B.push(p); if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) { const u = a / (a - b), m = p.map((v, e) => mix(v, q[e], u)); A.push(m); B.push(m); } }); const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2; return [A, B].map((P) => (P.length > 2 && area(P) > 1e-7 ? P : null)); };
/** The sheet cut up along all its creases, and fine enough to bend: { where: [x, y (of the right half), side]..., face, moved: which folds each of its pieces goes with }. */
const CUT = (() => {
    let faces = [{ poly: [[0, 0, 0, 0], [WIDE / 2, 0, WIDE / 2, 0], [WIDE / 2, LONG, WIDE / 2, LONG], [0, LONG, 0, LONG]], moved: [] }];   // (where it is in the sheet, and where that lies by now)
    for (const F of FOLDS) { const next = []; for (const { poly, moved } of faces) { const [A, B] = cut(poly, (p) => F.moves(p[2], p[3])); if (B) next.push({ poly: B, moved: [...moved, 0] }); if (A) { const l = Math.hypot(...F.way), [wx, wy] = F.way.map((v) => v / l), over = (p) => { const dx = p[2] - F.p[0], dy = p[3] - F.p[1], s = dx * wx + dy * wy; return [p[0], p[1], F.p[0] + 2 * s * wx - dx, F.p[1] + 2 * s * wy - dy]; }; next.push({ poly: F.key === 'd' ? A : A.map(over), moved: [...moved, 1] }); } } faces = next; }
    const where = [], moved = [], tris = [], weld = new Map();
    for (const side of [1, -1]) faces.forEach((f, fi) => { const put = (p) => { const k = `${side} ${fi} ${p[0].toFixed(5)} ${p[1].toFixed(5)}`; if (!weld.has(k)) { weld.set(k, where.length); where.push([p[0], p[1], side]); moved.push(f.moved); } return weld.get(k); };
        let bits = [f.poly]; for (const [e, size, far] of [[0, 0.043, WIDE / 2], [1, 0.04, LONG]]) for (let g = size; g < far - 1e-6; g += size) bits = bits.flatMap((b) => cut(b, (p) => p[e] - g).filter(Boolean));
        for (const b of bits) { const v = b.map(put); for (let i = 1; i + 1 < v.length; i++) { const [p, q, r] = [v[0], v[i], v[i + 1]], a = where[p], c = where[q], d = where[r], s = ((c[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (c[1] - a[1])) * side; if (Math.abs(s) < 1e-10) continue; tris.push(...(s > 0 ? [p, r, q] : [p, q, r])); } } });
    return { where, moved, tris };
})();
/** Something that changes: [[t, to, over]...]. */
export const held = (K) => (t) => { let v = K[0][1]; for (const [at, to, over] of K.slice(1)) { if (t <= at) break; v = mix(v, to, soft(at, at + over, t)); } return v; };
const BEND = 60;  // places along its spine
export function sheeted(score) {
    const rate = 60, n = CUT.where.length, parts = { ...(score.parts ?? {}) }, act = acted({ ...score, place: [[0, 0, 0, 0]], before: 1.5, parts }, rate, REST, QUICK), steps = Math.ceil(score.time * rate) + 1, root = new Float32Array(7 * steps), said = { fast: [0, 0], step: [0, 0], low: 0 };
    const now = (t) => { const f = clamp((t - act.from) * rate, 0, act.n - 1.001), i = Math.floor(f), u = f - i; return (k) => { const o = act.of[k]; return mix(act.A[i * act.wide + o], act.A[(i + 1) * act.wide + o], u); }; };
    const spine = new Float32Array(5 * (BEND + 1));   // (how far up, how far ahead, its slope there, its twist, -)
    /** Its spine as its channels say, from its tail at 0. */
    const bent = (c, t) => {
        let y = 0, z = 0; const nose = c('nose'), tip = c('tip'), tail = c('tail'), arch = c('arch'), fl = c('flutter'), dent = c('dent'), sh = c('shiver'), look = c('look');
        for (let i = 0; i <= BEND; i++) {
            const u = i / BEND; let a = -tail * (1 - soft(0, 0.4, u)) + nose * soft(0.48, 0.95, u) + tip * soft(0.82, 1, u) + arch * Math.cos(Math.PI * u) + 0.13 * fl * Math.sin(9 * u - 11 * t) * (0.3 + u) + 0.05 * fl * Math.sin(17 * u - 23 * t + 1) + 0.03 * sh * Math.sin(95 * t + 6 * u); a += dent * (1.5 * soft(0.86, 0.885, u) - 2.6 * soft(0.925, 0.945, u));
            spine[5 * i] = y; spine[5 * i + 1] = z; spine[5 * i + 2] = a; spine[5 * i + 3] = look * soft(0.35, 0.9, u) + 0.05 * fl * Math.sin(7 * u + 8 * t) + 0.5 * dent * soft(0.88, 0.95, u); y += Math.sin(a) * LONG / BEND; z += Math.cos(a) * LONG / BEND;
        }
    };
    /** A place of it, folded and bent, about its tail: [left, up, ahead]. */
    const G = {}, gather = (c) => { for (const k of ['a', 'b']) { G[k + 1] = Math.PI * clamp(c(`${k}l`), -0.05, 1); G[k + -1] = Math.PI * clamp(c(`${k}r`), -0.05, 1); } G.c = 1.42 * c('c'); G.d = -1.42 * c('d') + c('spread'); G.curl = c('curl'); }, P3 = [0, 0, 0];
    const place = (i) => {
        const [x0, y0, side] = CUT.where[i], m = CUT.moved[i]; let x = x0, y = y0, z = 0;
        for (let k = 0; k < 2; k++) if (m[k]) { const a = G[FOLDS[k].key + side]; if (Math.abs(a) < 1e-4) continue; const F = FOLDS[k], l = Math.hypot(...F.way), wx = F.way[0] / l, wy = F.way[1] / l, dx = x - F.p[0], dy = y - F.p[1], s = dx * wx + dy * wy, off = dx * -wy + dy * wx, h = z - (k ? 1.1 : 0.5) * E, C = Math.cos(a), S = Math.sin(a), o2 = off * C - h * S * Math.sign(off || 1), h2 = h * C + Math.abs(off) * S; x = F.p[0] + s * wx - o2 * wy; y = F.p[1] + s * wy + o2 * wx; z = h2 + (k ? 1.1 : 0.5) * E; }
        if (m[2]) { const C = Math.cos(G.d), S = Math.sin(G.d), d = x - KEEL; x = KEEL + d * C - z * S; z = d * S + z * C; }
        { const C = Math.cos(G.c), S = Math.sin(G.c), q = x; x = q * C - z * S; z = q * S + z * C; }
        if (Math.abs(G.curl) > 1e-3) { const K = G.curl / (WIDE / 2), a = K * x, r = 1 / K - z; x = r * Math.sin(a); z = 1 / K - r * Math.cos(a); }
        const f = clamp(y / LONG, 0, 0.99999) * BEND, j = 5 * Math.floor(f), u = f - Math.floor(f), sy = mix(spine[j], spine[j + 5], u), sz = mix(spine[j + 1], spine[j + 6], u), a = mix(spine[j + 2], spine[j + 7], u), w = mix(spine[j + 3], spine[j + 8], u), cw = Math.cos(w), sw = Math.sin(w), X = side * x * cw - z * sw, Z = side * x * sw + z * cw;
        P3[0] = X; P3[1] = sy + Z * Math.cos(a); P3[2] = sz - Z * Math.sin(a); return P3;
    };
    // How it stands: (where its middle is, how it is turned). On the ground it is as high as its lowest place lets it be, and the end of it that is planted stays where it is.
    const some = CUT.where.map((_, i) => i).filter((i) => i % 5 === 0 || CUT.where[i][1] < 1e-6 || CUT.where[i][1] > LONG - 1e-6), HALF = LONG / 2, flights = (score.flights ?? []).map((f) => ({ ...f, lasts: f.keys[f.keys.length - 1][0] }));
    const turned = (p, yaw, pitch, roll) => { const cr = Math.cos(roll), sr = Math.sin(roll), x = p[0] * cr - p[1] * sr, y = p[0] * sr + p[1] * cr, cp = Math.cos(pitch), sp = Math.sin(pitch), Y = y * cp + p[2] * sp, z = p[2] * cp - y * sp, c = Math.cos(yaw), s = Math.sin(yaw); return [x * c + z * s, Y, z * c - x * s]; };
    const along = (u) => { const f = clamp(u, 0, 0.99999) * BEND, j = 5 * Math.floor(f), v = f - Math.floor(f); return [0, mix(spine[j], spine[j + 5], v), mix(spine[j + 1], spine[j + 6], v)]; };
    /** How far below its middle the lowest of it is, turned so. */
    const lowest = (yaw, pitch, roll) => { let low = 1e9; const sp = along(0.5); for (const i of some) { const q = place(i), y = turned([q[0], q[1] - sp[1], q[2] - sp[2]], yaw, pitch, roll)[1]; if (y < low) low = y; } return low; };
    const curve = (K, s) => { let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], p = K[i - 1] ?? a, q = K[i + 2] ?? b, h = b[0] - a[0], u = clamp((s - a[0]) / h), tan = (l, r, e) => (r[e] - l[e]) / Math.max(1e-6, r[0] - l[0]); return [1, 2, 3].map((e) => { const ma = (i ? tan(p, b, e) : 0) * h, mb = tan(a, q, e) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[e] + (u3 - 2 * u2 + u) * ma + (3 * u2 - 2 * u3) * b[e] + (u3 - u2) * mb; }); };
    const level = held(score.rain?.level ?? [[0, 0]]);
    let [X, Z, yaw0] = score.place ?? [0, 0, 0], base = null, was = null, lastMid = null, lastV = null, air = null, tilt = [0, 0], landed = null;
    for (let s = 0; s < steps; s++) {
        const t = s / rate, c = now(t); gather(c); bent(c, t); const fl = flights.find((f) => t >= f.at && t < f.at + f.lasts) ?? (flights.find((f) => f.ends === 'goes' && t >= f.at + f.lasts)); let yaw = yaw0 + c('yaw_'), pitch = c('pitch'), roll = c('roll'), M;
        if (fl) {
            if (air !== fl) { air = fl; base = { m: lastMid ?? [X, 0.02, Z], yaw: yaw0, pitch: tilt[0] - pitch, roll: tilt[1] - roll }; }
            if (fl.floats) {   // (On water: as high as that has come, where it drifts to, turned as it is turned; never below the ground.)
                const u = t - fl.at, [l, , f] = curve(fl.keys, clamp(u, 0, fl.lasts)), C = Math.cos(base.yaw), S = Math.sin(base.yaw), k = soft(0, 2, u); yaw = base.yaw + curve(fl.turns.map(([q, v]) => [q, v, 0, 0]), clamp(u, 0, fl.lasts))[0] + c('yaw_'); pitch += k * 0.025 * Math.sin(1.9 * t); roll += k * 0.03 * Math.sin(1.43 * t + 1);
                M = [base.m[0] + l * C + f * S, Math.max(0.004, level(t) + 0.006 + k * 0.004 * Math.sin(2.3 * t)) - lowest(yaw, pitch, roll), base.m[2] + f * C - l * S]; tilt = [pitch, roll];
            } else {
            const at = (u) => { const [l, h, f] = curve(fl.keys, clamp(u, 0, fl.lasts)), C = Math.cos(base.yaw), S = Math.sin(base.yaw); return [base.m[0] + l * C + f * S, base.m[1] + h, base.m[2] + f * C - l * S]; }, u = t - fl.at, p = at(u), d = 0.05, a = at(u - d), b = at(u + d), va = p.map((v, i) => v - a[i]), vb = b.map((v, i) => v - p[i]), head = (v) => Math.atan2(v[0], v[2]);
            M = p; const V = b.map((v, i) => v - a[i]), flat = Math.hypot(V[0], V[2]); let turn = head(vb) - head(va); turn = Math.atan2(Math.sin(turn), Math.cos(turn)); const far = flat > 1e-4 && fl.heads !== false ? head(V) : base.yaw, speed = Math.hypot(...V) / (2 * d), on = soft(0, 0.3, u); let dy = far - base.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            yaw = base.yaw + dy * on + c('yaw_'); air.bank = mix(air.bank ?? 0, clamp(-turn / d * speed / 9.81, -1.2, 1.2), 0.12); air.lift = mix(air.lift ?? base.pitch, Math.atan2(V[1], Math.max(0.15, flat)), 0.2); pitch += air.lift; roll += mix(base.roll, 0, on) + air.bank + (fl.roll ? curve(fl.roll.map(([q, v]) => [q, v, 0, 0]), clamp(u, 0, fl.lasts))[0] : 0); tilt = [pitch, roll];
            if (M[1] < 1) M[1] = Math.max(M[1], 0.004 - lowest(yaw, pitch, roll));   // (not into the ground)
            if (fl.ends !== 'goes') landed = { t: fl.at + fl.lasts, yaw: yaw - c('yaw_'), pitch, roll, h: 0 }; }
        } else {
            if (air) { air = null; yaw0 = landed.yaw; was = null; X = lastMid[0]; Z = lastMid[2]; }
            if (landed && t - landed.t < 0.6) { const k = 1 - soft(0, 0.6, t - landed.t); pitch = mix(pitch, landed.pitch, k); roll = mix(roll, landed.roll, k); }
            const hold = clamp(c('hold')), foot = along(hold), mid = along(0.5), o = turned(foot.map((v, i) => v - mid[i]), yaw, pitch, roll);
            if (was && was.hold !== undefined) { const p = was.point(hold); X = p[0] - o[0]; Z = p[2] - o[2]; }
            const low = lowest(yaw, pitch, roll);
            let up = 0; for (const [at, high, lasts] of score.hops ?? []) { const u = (t - at) / lasts; if (u > 0 && u < 1) up = Math.max(up, 4 * high * u * (1 - u)); }
            M = [X, 0.004 - low + up, Z]; tilt = [pitch, roll];
            const keep = Float32Array.from(spine), Y = [yaw, pitch, roll], A = [X, Z]; was = { hold, point: (h) => { const f = clamp(h, 0, 0.99999) * BEND, j = 5 * Math.floor(f), v = f - Math.floor(f), get = (u) => { const f2 = clamp(u, 0, 0.99999) * BEND, q = 5 * Math.floor(f2), w = f2 - Math.floor(f2); return [0, mix(keep[q], keep[q + 5], w), mix(keep[q + 1], keep[q + 6], w)]; }, m = get(0.5), g = get(h), r = turned(g.map((e, i) => e - m[i]), ...Y); return [A[0] + r[0], 0, A[1] + r[2]]; } };
        }
        if (lastMid) { const d = Math.hypot(...M.map((v, i) => v - lastMid[i])) * rate; if (d > said.fast[0]) said.fast = [d, t]; const V = M.map((v, i) => (v - lastMid[i]) * rate); if (lastV) { const a = Math.hypot(...V.map((v, i) => v - lastV[i])); if (a > said.step[0]) said.step = [a, t]; } lastV = V; }
        lastMid = M; root.set([...M, yaw, pitch, roll, fl ? 1 : 0], 7 * s);
    }
    const there = (t) => { const f = clamp(t * rate, 0, steps - 1.001), i = 7 * Math.floor(f), u = f - Math.floor(f), o = []; for (let k = 0; k < 7; k++) { let a = root[i + k], b = root[i + 7 + k]; if (k > 2 && k < 6) b = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)); o.push(a + (b - a) * u); } return o; };
    return {
        time: score.time, rate, steps, n, tris: CUT.tris, where: CUT.where, said, there, channel: (k) => (t) => now(t)(k),
        at(t, out) { const c = now(t), r = there(t); gather(c); bent(c, t); const m = along(0.5); for (let i = 0; i < n; i++) { const q = place(i), p = turned([q[0], q[1] - m[1], q[2] - m[2]], r[3], r[4], r[5]); out[3 * i] = p[0] + r[0]; out[3 * i + 1] = p[1] + r[1]; out[3 * i + 2] = p[2] + r[2]; } return out; },
        mid: (t) => there(t).slice(0, 3),
    };
}
