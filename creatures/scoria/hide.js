// What Scoria is covered in: scales, keeled on her back and fine on her face and her feet; broad plates across her throat and belly; a crest of blades down her spine; and what colour each is, and
// how warm it runs. The fingers of her wings and the skin between them bear none.
//   scales(plain skin) -> as bodies/hide.js's covered();  painted(hide) -> eight numbers each: its colour, its own number (0..1); its heat (0..1), how far up her throat it is (0 her belly .. 1 her chin), how much ash lies on it, its kind
import { V, clamp, drawn, random, smooth } from '../../bodies/vec.js';
import { covered } from '../../bodies/hide.js';
import { aboutEye, rimAt } from './eyelid.js';
import { EYE, FORE, HIND, LARGE, LIPS, NAMES, NECK, hd, lipAt, tailAt } from './body.js';

const hash = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const noise = (p, k, s = 0) => { const q = p.map((v) => v * k + 100 + s), i = q.map(Math.floor), f = q.map((v, e) => { const u = v - i[e]; return u * u * (3 - 2 * u); }); let sum = 0; for (let c = 0; c < 8; c++) { const o = [c & 1, (c >> 1) & 1, c >> 2]; sum += hash(i[0] + o[0], i[1] + o[1], i[2] + o[2]) * o.reduce((w, b, e) => w * (b ? f[e] : 1 - f[e]), 1); } return sum; };
export const CORNER = LIPS[0][0] + 0.02;
/** Which lip's side of her mouth a place is on: 1 below, 0 above or none; and whether it is at the line itself, where they part. */
export const below = (p) => (p[2] > CORNER && p[1] < lipAt(p[2]) && p[1] > NECK.at(-1)[1] - 0.40 ? 1 : 0), atLip = (p) => p[2] > CORNER && Math.abs(p[1] - lipAt(p[2])) < 0.034;

/** Down the middle of her, chin to tail's end: places inside her, and which way is out below there ([y, z]). u: 0 .. 1, and how far that is (m). */
const LINE = (() => { const C = drawn([hd([0, 2.600, 1.960]), hd([0, 2.600, 1.720]), hd([0, 2.610, 1.520]), ...NECK.slice(1, -1).reverse(), [0, 1.480, 0.740], [0, 1.390, 0.420], [0, 1.360, 0.020], [0, 1.350, -0.420], [0, 1.340, -0.860], tailAt(0.02), ...[0.2, 0.4, 0.6, 0.8, 1].map(tailAt)], 400); let s = 0; return C.map((c, i) => { if (i) s += V.len(V.sub(c, C[i - 1])); const t = V.unit(V.sub(C[Math.min(400, i + 1)], C[Math.max(0, i - 1)])); return { c, t, out: [0, t[2], -t[1]], s }; }); })();
const lineAt = (s) => { let a = 0, b = LINE.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (LINE[m].s <= s) a = m; else b = m; } return LINE[a]; }, LONG = LINE.at(-1).s;
/** The nearest of it to a place: how far along (m), and how far round from below (-1 its back .. 1 its underside). */
export const along = (p) => { let best = null, d = 1e9; for (let i = 0; i < LINE.length; i += 4) { const e = V.len(V.sub(p, LINE[i].c)); if (e < d) { d = e; best = LINE[i]; } } const v = V.unit(V.sub(p, best.c)); return { s: best.s, under: V.dot(v, best.out), t: best.t, out: best.out }; };
const S = { chin: 0.10, root: LINE.reduce((a, l) => (Math.abs(l.c[2] - 0.60) < Math.abs(a.c[2] - 0.60) ? l : a)).s, hip: LINE.reduce((a, l) => (Math.abs(l.c[2] + 1.0) < Math.abs(a.c[2] + 1.0) ? l : a)).s };

/** How wide her plates are to each side of her middle, and how long, s along her. */
const plate = (s) => { const u = smooth(S.chin, S.root, s), v = smooth(S.hip - 0.2, S.hip + 1.6, s), chin = smooth(S.chin - 0.02, S.chin + 0.25, s); return { wide: (0.052 + 0.078 * u + 0.030 * smooth(S.root - 0.3, S.root + 0.3, s)) * (1 - 0.70 * v) * (0.45 + 0.55 * chin), long: (0.036 + 0.040 * u) * (1 - 0.40 * v) }; };
const LAST = S.hip + 1.6;
/** Her plates: each right across her, laid on her skin, its hinder edge standing over the front of the next. A mesh of the shape covered() gives, its uv: which, and how near its edge. */
function lapped({ P, N, W, B }) {
    const o = { P: [], N: [], U: [], W: [], B: [], I: [], pieces: [] }, n = P.length / 3, own = []; for (let v = 0; v < n; v++) if (Math.abs(P[3 * v]) < 0.22 && !/^([FH][LR]|toe|upper|arm|hand|f[LR])/.test(NAMES[B[4 * v]])) own.push(v);
    const K = 16, M = 6;
    for (let s = S.chin; s < LAST;) {
        const { wide, long } = plate(s), l = lineAt(s), L = lineAt(s + long), here = []; for (const v of own) { const d = V.dot(V.sub([P[3 * v], P[3 * v + 1], P[3 * v + 2]], l.c), l.t); if (d > -0.035 && d < long + 0.075) here.push(v); }
        // (Where her skin is, and how it faces, x across and d on from its front edge.)
        const lay = (x, d) => { const c = V.add(V.mix(l.c, L.c, d / long), [x, 0, 0]); let sum = 0, h = 0, m = [0, 0, 0], who = -1, best = 1e9; for (let ring = 0.016; ring < 0.08 && who < 0; ring *= 1.6) for (const v of here) { const q = V.sub([P[3 * v], P[3 * v + 1], P[3 * v + 2]], c), along2 = V.dot(q, l.t), f = q[0] * q[0] + along2 * along2; if (f > ring * ring) continue; const nn = [N[3 * v], N[3 * v + 1], N[3 * v + 2]]; if (V.dot(nn, l.out) < 0.05) continue; const w = Math.exp(-f / (0.35 * ring * ring)); sum += w; h += w * V.dot(q, l.out); m = V.add(m, V.mul(nn, w)); if (f < best) { best = f; who = v; } } return who < 0 ? null : { p: V.add(c, V.mul(l.out, h / sum)), n: V.unit(m), v: who }; };
        // (Longer where she is round there, over her breast: her skin goes a longer way than her middle does, and they would not reach each other.)
        const over = 1.28 + 0.75 * smooth(0.02, 0.30, Math.acos(Math.min(1, V.dot(l.t, L.t)))), rows = []; let whole = true; for (let i = 0; i <= M && whole; i++) for (let j = 0; j <= K; j++) { const x = 2 * j / K - 1, u = i / M, q = lay(x * wide * (1 - 0.10 * u * u), long * (over * u - 0.06) - 0.30 * long * x * x * 0.6); if (!q) { whole = false; break; } rows.push([q, x, u]); }
        if (whole) { const from = o.P.length / 3, which = o.pieces.length, mid = rows[Math.floor(M / 2) * (K + 1) + K / 2][0], S1 = K + 1;
            // (How high it stands: nothing at its front, which lies under the last one; most at its hinder edge, which turns down again; and down at both its ends.)
            const up = (x, u) => (0.004 + 0.15 * long * smooth(0, 0.80, u)) * (1 - 0.98 * Math.abs(x) ** 7) - (u > 0.99 ? 0.13 * long : 0) - (Math.abs(x) > 0.999 ? 0.012 : 0), at = rows.map(([q, x, u]) => V.add(q.p, V.mul(q.n, up(x, u))));
            rows.forEach(([q, x, u], k) => { const i = Math.floor(k / S1), j = k % S1, a = at[k - (j ? 1 : 0)], b = at[k + (j < K ? 1 : 0)], c = at[k - (i ? S1 : 0)], d = at[k + (i < M ? S1 : 0)]; let m = V.unit(V.cross(V.sub(b, a), V.sub(d, c))); if (V.dot(m, q.n) < 0) m = V.mul(m, -1); o.P.push(...at[k]); o.N.push(...m); o.U.push(which, Math.min(1, Math.max(u > 0.99 ? 1 : 0.80 * u ** 3, Math.abs(x) ** 9))); /* (Held row by row where the skin under it is, not all by its middle: so it is drawn out and pressed together with her skin as her neck bends, and lies over the next one however far.) */ const hold = rows[i * S1 + K / 2][0].v; for (let e = 0; e < 4; e++) { o.W.push(W[4 * hold + e]); o.B.push(B[4 * hold + e]); } if (i < M && j < K) { const g = from + k; o.I.push(g, g + S1, g + 1, g + 1, g + S1, g + S1 + 1); } });
            o.pieces.push({ p: mid.p, n: mid.n, r: long / 2, kind: 'scute' }); }
        s += long;
    }
    return o;
}
/** The scales of her face tilted, each low at its front and standing at its hinder edge, which is drawn out over the front of the next. */
function slanted(hide) {
    const { P, N, pieces, each } = hide;
    pieces.forEach((g, i) => { if (g.kind !== 'head') return; const long = g.r * (g.long ?? 1), T = 0.34;
        for (let k = i * each; k < (i + 1) * each; k++) { const at = 3 * k, u = clamp(V.dot(V.sub([P[at], P[at + 1], P[at + 2]], g.p), g.t) / long, -1.2, 1.2), back = Math.max(0, u), up = T * g.r * (u > 0 ? u : 0.45 * u), on = 0.30 * g.r * back * back, m = V.unit(V.sub([N[at], N[at + 1], N[at + 2]], V.mul(g.t, T * (u > 0 ? 1 : 0.45) / (g.long ?? 1)))); for (let e = 0; e < 3; e++) { P[at + e] += g.n[e] * up + g.t[e] * on; N[at + e] = m[e]; } } });
    return hide;
}
/** What was made two ways, as one:the plates' numbers after the scales'. */
const together = (a, b) => { const n = a.P.length / 3, put = (k, T, more = () => 0) => { const o = new T(a[k].length + b[k].length); o.set(a[k]); b[k].forEach((v, i) => { o[a[k].length + i] = v + more(i); }); return o; }; return { count: a.count + b.pieces.length, pieces: [...a.pieces, ...b.pieces], P: put('P', Float32Array), N: put('N', Float32Array), U: put('U', Float32Array, (i) => (i % 2 ? 0 : a.count)), W: put('W', Float32Array), B: put('B', Uint32Array), I: put('I', Uint32Array, () => n) }; };

export function scales(skin,{ close = 0.8, round = 9, rings } = {}) {
    const { P, N, B } = skin, n = P.length / 3, boneAt = (v) => NAMES[B[4 * v]], mid = []; for (let v = 0; v < n; v++) if (Math.abs(P[3 * v]) < 0.022 && !/^([FH][LR]|toe|upper|arm|hand|f[LR])/.test(boneAt(v))) mid.push(v);
    // (Her outermost at a place along her, below or above.)
    const edge = (l, side) => { let best = -1, h = 0; const out = V.mul(l.out, side); for (const v of mid) { const d = V.sub([P[3 * v], P[3 * v + 1], P[3 * v + 2]], l.c); if (Math.abs(V.dot(d, l.t)) > 0.012) continue; const q = V.dot(d, out); if (q > h && V.dot([N[3 * v], N[3 * v + 1], N[3 * v + 2]], out) > 0.3) { h = q; best = v; } } return best < 0 ? null : { p: [0, P[3 * best + 1], P[3 * best + 2]], n: V.unit([0, N[3 * best + 1], N[3 * best + 2]]) }; };
    const seeds = [];
    // Her throat and belly: plates right across her, long as they are far from her chin, to a third of the way down her tail.
    const plates = lapped(skin), under = (p) => { const a = along(p); return a.s > S.chin - 0.02 && a.s < LAST && a.under > 0.2 && Math.abs(p[0]) < 0.90 * plate(a.s).wide; };
    // Her crest: blades from between her horns to her tail's end, high on her neck, low over her shoulders where her wings meet, high again at her tail's root.
    for (let s = 0.86, k = 0; s < LONG - 0.03; k++) { const neck = smooth(0.80, 1.15, s) * smooth(S.root + 0.05, S.root - 0.55, s), tail = smooth(S.hip - 0.5, S.hip + 0.3, s) * smooth(LONG, LONG - 2.6, s), r = 0.0100 + 0.0125 * neck + 0.0125 * tail + 0.0040 * smooth(LONG, LONG - 1, s), q = edge(lineAt(s), -1); if (q) seeds.push({ ...q, r, long: 1.85, high: 1.4 + 3.2 * neck + 2.6 * tail + 0.5 * hash(k, 3, 1), point: 0.85, lean: 0.95, way: lineAt(s).t, kind: 'crest' }); s += 1.75 * r * 1.55; }
    // Her lips: a row along each.
    const outer = (y, z, s) => { let best = -1, x = -1; for (let v = 0; v < n; v++) if (Math.abs(P[3 * v + 1] - y) < 0.010 && Math.abs(P[3 * v + 2] - z) < 0.010 && P[3 * v] * s > x && /^(head|jaw)/.test(boneAt(v))) { x = P[3 * v] * s; best = v; } return best < 0 ? null : { p: [P[3 * best], y, z], n: [N[3 * best], N[3 * best + 1], N[3 * best + 2]] }; };
    for (const s of [1, -1]) for (const up of [1, -1]) for (let z = CORNER + 0.012, k = 0; z < LIPS.at(-1)[0] - 0.006; k++) { const r = 0.0125 - 0.003 * smooth(LIPS[2][0], LIPS.at(-1)[0], z), q = outer(lipAt(z) + up * 0.0125, z, s); if (q && Math.abs(q.p[0]) > 0.012) seeds.push({ ...q, r, high: 0.42, flat: 0.35, way: [0, 0, -1], long: 1.15, group: up > 0 ? 0 : 1, kind: 'lip' }); z += 2.1 * r; }
    // Round the skin of each eye, along its almond, three rows of small ones.
    for (const s of [1, -1]) { const way = [EYE.way[0] * s, EYE.way[1], EYE.way[2]], at =[EYE.at[0] * s, EYE.at[1], EYE.at[2]];
        for (const [far, r, first] of [[1.05, 0.0042, 0], [1.29, 0.0050, 0.13], [1.56, 0.0060, 0]]) for (let a = first; a < 2 * Math.PI + first - 0.05;) { const flat = aboutEye(s, a, far), next = aboutEye(s, a + 0.02, far), d = V.unit(V.sub(flat, at)), c = V.add(flat, V.mul(way, 0.25 * EYE.r)); a += 2.05 * r * 0.02 / V.len(V.sub(next, flat)); let best = -1, h = 0.03; for (let v = 0; v < n; v++) { const l = Math.hypot(P[3 * v] - c[0], P[3 * v + 1] - c[1], P[3 * v + 2] - c[2]); if (l < h && V.dot([N[3 * v], N[3 * v + 1], N[3 * v + 2]], way) > 0.1) { h = l; best = v; } } if (best >= 0) seeds.push({ p: [P[3 * best], P[3 * best + 1], P[3 * best + 2]], n: [N[3 * best], N[3 * best + 1], N[3 * best + 2]], r, high: 0.6, flat: 0.2, long: 1.15, way: d, kind: 'head' }); } }
    // Her brows: a ridge of large ones, jutting over each eye and running on down to her nose.
    for (const s of [1, -1]) for (const [a, b, many, r0, r1] of [[[0.088, 2.766, 1.495], [0.077, 2.750, 1.672], 7, 0.0150, 0.0125], [[0.074, 2.746, 1.690], [0.030, 2.672, 1.890], 10, 0.0115, 0.0075]]) for (let k = 0; k <= many; k++) { const c = V.mix(hd(a), hd(b), k / many); let best = -1, h = -1e9; for (let v = 0; v < n; v++) { const d = [P[3 * v] * s - c[0], P[3 * v + 1] - c[1], P[3 * v + 2] - c[2]]; if (Math.abs(d[2]) > 0.012 || V.len(d) > 0.06) continue; const q = 0.72 * d[0] + 0.70 * d[1]; if (q > h) { h = q; best = v; } } if (best >= 0) seeds.push({ p: [P[3 * best], P[3 * best + 1], P[3 * best + 2]], n: V.unit([N[3 * best] + 0.4 * s, N[3 * best + 1], N[3 * best + 2]]), r: LARGE * (r0 + (r1 - r0) * k / many) * 0.8, high: many === 7 ? 0.95 : 0.65, flat: 0.1, point: 0.35, lean: 0.8, long: 1.3, way: [0.35 * s, 0.1, -1], kind: 'brow' }); }
    const NOSE = hd([0.0330, 2.654, 1.988]), nose = (p) => V.len(V.sub([Math.abs(p[0]), p[1], p[2]], NOSE)), eye = (p) => V.len(V.sub([Math.abs(p[0]), p[1], p[2]], EYE.at));
    const say = (p, m, v) => {
        const k = boneAt(v), big = noise(p, 9), g = { way: [0, -0.10, -1], kind: 'body', group: below(p), high: 0.44, flat: 0.10, point: 0.12, lean: 0.35, long: 1.25 };
        if (/^(f[LR]|hand)/.test(k)) return null;
        if (/^arm/.test(k) && Math.abs(p[0]) < 0.958) return null; // (the round end of it, that lies inside her upper arm)
        if (/^arm/.test(k)) return { ...g, r: 0.0125, way: [Math.sign(p[0]), 0, 0], kind: 'wing' };
        if (/^upper/.test(k)) return { ...g, r: 0.0150, way: [Math.sign(p[0]), 0, -0.3], kind: 'wing' };
        if (/^toe/.test(k)) return { ...g, r: 0.0125, high: 0.5, flat: 0.3, point: 0, lean: 0.2, way: [0, -0.4, 1], long: 1, kind: 'foot' };
        if (/^[FH][LR]/.test(k)) { const h = p[1]; return { ...g, r: 0.0105 + 0.0125 * smooth(0.30, 1.05, h) * (0.75 + 0.5 * big), way: [0, -1, k[0] === 'H' && h < 0.9 && h > 0.44 ? -0.8 : 0.1], kind: 'leg' }; }
        if (/^(head|jaw)/.test(k)) { const e = eye(p); if (e < 1.02 * EYE.r || rimAt(p) < 0.99 || nose(p) < 0.025) return null; if (under(p)) return null; const r = Math.min(0.0044 + 0.16 * Math.max(0, e - 1.5 * EYE.r),0.0060 + 0.22 * Math.max(0, nose(p) - 0.025), 0.0105 + 0.0085 * smooth(LIPS[4][0], LIPS[0][0], p[2]) * (0.6 + 0.8 * big)); return { ...g, r, /* (low before, high behind: each stands over the front of the next) */ high: 0.34, flat: 0.50, point: 0.22, lean: 0.80, long: 1.38, way: [0, 0.15, -1], kind: 'head' }; }
        if (under(p)) return null; const a = along(p), low =smooth(-0.1, 0.75, a.under), neck = smooth(S.root + 0.2, S.root - 0.3, a.s), tail = smooth(S.hip, LONG, a.s);
        return { ...g, r: (0.0215 - 0.0060 * neck - 0.0130 * tail) * (0.80 + 0.45 * big) * (1 - 0.22 * low), way: V.add(a.t, V.mul(a.out, 0.18)), high: 0.44 + 0.22 * (1 - low), long: 1.25 + 0.25 * (1 - low), lean: 0.35 + 0.65 * (1 - low), point: 0.40 * (1 - low), kind: 'body' };
    };
    return together(slanted(covered(skin, { say, seeds, close, round, rings, rounds: 6, sharp: 10, tight: 1.06/* (they meet; only a seam is left between them) */, apart: (g, h) => (g.group ?? 0) !== (h.group ?? 0) && atLip(g.p) && atLip(h.p) })), plates);
}

// ── Its colours ──────────────────────────────────────────────────────────────
const CHAR = [0.026, 0.024, 0.027], COKE = [0.050, 0.040, 0.040], RUST = [0.145, 0.034, 0.016], WINE = [0.080, 0.014, 0.016], BONE = [0.185, 0.112, 0.070], HORNY = [0.090, 0.060, 0.045];
/** Whether her plates lie over a place. */
export const plated = (p) => { if (Math.abs(p[0]) > 0.20) return false; const a = along(p); return a.s > S.chin - 0.02 && a.s < LAST && a.under > 0.2 && Math.abs(p[0]) < 0.95 * plate(a.s).wide; };
/** [colour, its heat, how far up her throat] of a place. */
export function tones(p, kind, r) {
    const a = along(p), wide = noise(p, 2.6, 5), fine = noise(p, 13, 9), low = smooth(-0.35, 0.65, a.under), leg = /leg|foot/.test(kind);
    let c = V.mix(CHAR, COKE, smooth(0.3, 0.8, fine)); c = V.mix(c, RUST, (leg ? 0.25 : 0.62 * low) * smooth(0.42, 0.72, wide + 0.55 * (r - 0.5))); c = V.mix(c, WINE, 0.55 * smooth(0.45, 0.7, noise(p, 4.1, 31)) * (0.4 + 0.6 * low));
    if (kind === 'scute') c = V.mix(BONE, V.mix(RUST, HORNY, 0.5), 0.25 + 0.5 * r); if (kind === 'crest') c = V.mix(CHAR, WINE, 0.6); if (kind === 'lip') c = V.mix(COKE, HORNY, 0.5); if (kind === 'head') c = V.mix(c, CHAR, 0.35); if (kind === 'brow') c = V.mix(HORNY, CHAR, 0.55); if (kind === 'foot') c = V.mix(c, CHAR, 0.6);
    const up = 1 - clamp(a.s / (S.root + 0.75)), heat = leg || kind === 'wing' ? 0 : (kind === 'scute' ? 1 : 0.85 * smooth(0.42, 1.0, a.under) ** 1.5) * smooth(S.root + 0.95, S.root + 0.25, a.s) * smooth(0.05, 0.40, a.s);
    return [V.mul(c, 0.78 + 0.44 * hash(Math.floor(r * 1e6), 7, 1)), heat, up];
}
export const KINDS = ['body', 'scute', 'crest', 'lip', 'head', 'leg', 'foot', 'wing', 'brow'];
export function painted(hide) {
    const rnd = random(31), D = new Float32Array(8 * hide.count);
    hide.pieces.forEach((g, i) => { const r = rnd(), [c, heat, up] = tones(g.p, g.kind, r); D.set([...c, r, heat, up, smooth(0.05, 0.75, g.n[1] + 0.35 * (noise(g.p, 5, 2) - 0.5)), KINDS.indexOf(g.kind)], 8 * i); });
    return D;
}
void FORE; void HIND; void LARGE;
