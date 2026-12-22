// What is on its body and is not skin: its eyes and their lids, ears, nose, claws, teeth, tongue, whiskers. Each is told
// apart by its uv (u over 1.5; look.js reads it): 0..1 an eye, 20 the nose, 30 horn, 40 what is wet in its mouth.
import { V, clamp, smooth, random, about } from '../../bodies/vec.js';
import { AT, EYE, OF, TOES, agape, drawnOut, OPEN } from './body.js';

export class Build {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.w = []; this.b = []; }
    get count() { return this.p.length / 3; }
    /** A sheet of rows x cols from at(i, j) -> [place, way, colour, uv]; its faces turned to where its ways point. */
    sheet(rows, cols, at, bone) {
        const from = this.count; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const [p, n, c, u = [9, 9]] = at(i / rows, j / cols); this.p.push(...drawnOut(p)); this.n.push(...n); this.c.push(c[0], c[1], c[2], 1); this.u.push(...u); this.b.push(bone, 0, 0, 0); this.w.push(1, 0, 0, 0); }
        const P = (k) => this.p.slice(3 * k, 3 * k + 3), N = (k) => this.n.slice(3 * k, 3 * k + 3);
        for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = from + i * (cols + 1) + j, b = a + 1, c = a + cols + 1, d = c + 1; for (const [x, y, z] of [[a, b, c], [b, d, c]]) { const q = P(x), f = V.cross(V.sub(P(y), q), V.sub(P(z), q)); if (V.dot(f, V.add(N(x), V.add(N(y), N(z)))) >= 0) this.i.push(x, y, z); else this.i.push(x, z, y); } }
    }
    done() { return { P: new Float32Array(this.p), N: new Float32Array(this.n), C: new Float32Array(this.c), U: new Float32Array(this.u), I: new Uint32Array(this.i), W: new Float32Array(this.w), B: new Uint32Array(this.b) }; }
}
const across = (f, u, v, e = 0.01) => V.unit(V.cross(V.sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), V.sub(f(u, Math.min(1, v + e)), f(u, Math.max(-1, v - e)))));

// ── Eyes ─────────────────────────────────────────────────────────────────────
/** An eye's own frame: where it is, which way it looks, its side (outward) and its top. */
export const eyeOf = (s) => { const at = [EYE.at[0] * s, EYE.at[1], EYE.at[2]], way = [EYE.way[0] * s, EYE.way[1], EYE.way[2]], side = V.mul(V.unit(V.cross([0, 1, 0], way)), s), top = V.unit(V.cross(V.mul(way, 1), V.mul(side, s))); return { at, way, side, top: top[1] < 0 ? V.mul(top, -1) : top }; };
/** The axis its lids shut about; a lid goes down by LID[0], the lower up by LID[1]. */
export const lidAxis = (s) => eyeOf(s).side, LID = [0.74, 0.30];
/** A place of a lid: f along its rim from its inner corner (-1) to its outer (1), t back from the rim (0..1). */
export const lidAt = (s, up, f, t) => {
    const { at, way, side, top } = eyeOf(s), wide = 0.90, x = f * wide, h = (up ? 0.56 : 0.44) * Math.pow(Math.max(0, 1 - f * f), 0.75) * (up ? 1 : -1) + 0.10 * f, z = Math.sqrt(Math.max(0.02, 1 - x * x - h * h)), R = EYE.r * (1.03 + 0.10 * smooth(0, 0.12, t) - 0.02 * t);
    // (Swept back from its rim about the axis its corners lie on.)
    const a = (up ? 1 : -1) * t * 1.15, c = Math.cos(a), k = Math.sin(a), y1 = h * c + z * k, z1 = z * c - h * k; return V.add(at, V.mul(V.add(V.add(V.mul(side, x), V.mul(top, y1)), V.mul(way, z1)), R));
};

// ── Ears ─────────────────────────────────────────────────────────────────────
/** An ear: small, round, thick with hair, a shallow cup turned out and ahead. u 0 at its foot .. 1 its top, v -1..1 across. */
export const earAt = (s) => { const up = V.unit([0.50 * s, 0.84, -0.20]), F0 = V.unit([0.62 * s, 0.05, 0.78]), F = V.unit(V.sub(F0, V.mul(up, V.dot(F0, up)))), o = V.cross(up, F), out = o[0] * s > 0 ? o : V.mul(o, -1), base = V.add(AT[s > 0 ? OF.earL : OF.earR], V.mul(up, -0.007));
    return (u, v) => { const half = 0.0165 * (0.72 + 0.28 * smooth(0, 0.35, u)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.6))), cup = 0.0090 * (1 - 0.75 * u); return V.add(base, V.add(V.add(V.mul(up, 0.0380 * u * (1 - 0.06 * v * v)), V.mul(out, half * v)), V.mul(F, cup * v * v - 0.003 * u * u))); }; };
export const earWay = (s, u, v) => { const n = across(earAt(s), u, v); return V.dot(n, [0.62 * s, 0.05, 0.78]) > 0 ? n : V.mul(n, -1); };
const AS_WRITTEN = [0, 0.1955, 0.4110];
export const NOSE = drawnOut(AS_WRITTEN);

export function hardAndWet() {
    const hard = new Build(), wet = new Build(), whisk = new Build(), rnd = random(5);
    for (const s of [1, -1]) {
        const f = earAt(s), bone = s > 0 ? OF.earL : OF.earR; for (const back of [0, 1]) hard.sheet(16, 14, (u, k) => { const v = 2 * k - 1, n = earWay(s, u, v), m = back ? V.mul(n, -1) : n; return [V.add(f(u, v), V.mul(m, 0.0011 * (1 - Math.abs(v) ** 6))), m, back ? [0.03, 0.026, 0.024] : V.mix([0.075, 0.046, 0.040], [0.022, 0.016, 0.014], smooth(0.6, 0, u))]; }, bone);
        const { at, way, side, top } = eyeOf(s), E = s > 0 ? 'L' : 'R';
        wet.sheet(32, 36, (i, j) => { const a = i * 0.62 * Math.PI, g = j * 2 * Math.PI, d = V.add(V.mul(way, Math.cos(a)), V.mul(V.add(V.mul(side, Math.cos(g)), V.mul(top, Math.sin(g))), Math.sin(a))); return [V.add(at, V.mul(d, EYE.r)), d, [1, 1, 1], a < Math.PI / 2 ? [Math.sin(a) * Math.cos(g), Math.sin(a) * Math.sin(g)] : [1.2, 0]]; }, OF[`eye${E}`]);
        for (const up of [true, false]) hard.sheet(14, 30, (i, j) => { const F = 2 * j - 1, p = lidAt(s, up, F, i), q = V.unit(V.sub(p, at)); return [p, i === 0 ? V.unit(V.add(q, V.mul(top, up ? -0.8 : 0.8))) : q, V.mix([0.030, 0.021, 0.019], [0.018, 0.015, 0.014], smooth(0, 0.2, i)), i < 0.10 ? [41, 0] : [9, 9]]; }, OF[`lid${E}${up ? 'U' : 'D'}`]);
    }
    // Its nose: a broad damp pad, a nostril each side that runs out into a slit, a groove down to its lip.
    wet.sheet(48, 64, (i, j) => { const el = (i - 0.5) * Math.PI, az = (j - 0.5) * 2 * Math.PI, d = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)], X = Math.abs(d[0]), ahead = clamp(d[2] * 3);
        const hole = Math.exp(-(((X - 0.43) / 0.20) ** 2 + ((d[1] + 0.08 - 0.3 * (X - 0.43)) / 0.25) ** 2)) * ahead, slit = Math.exp(-(((X - 0.80) / 0.18) ** 2 + ((d[1] + 0.26 + 0.3 * (X - 0.8)) / 0.10) ** 2)) * clamp(d[2] * 3 + 0.8), split = Math.exp(-((d[0] / 0.05) ** 2)) * smooth(0.35, -0.1, d[1]) * ahead, r = 1 - 0.55 * hole - 0.22 * slit - 0.13 * split;
        const box = 1 / Math.pow(X ** 2.9 + Math.abs(d[1]) ** 2.9 + Math.abs(d[2]) ** 2.9, 1 / 2.9), q = [d[0] * box * 0.0128 * (1 - 0.30 * clamp(-d[1])), d[1] * box * 0.0092, d[2] * box * 0.0098 + 0.0026 * d[1]];
        return [V.add(AS_WRITTEN, V.mul(q, r)), V.unit([d[0] - Math.sign(d[0]) * 0.5 * hole * (0.43 - X) / 0.17, d[1], d[2]]), V.mul([0.034, 0.029, 0.029], 1 - 0.98 * Math.max(Math.min(1, 1.5 * hole), 0.9 * slit, 0.7 * split)), [20, 20]]; }, OF.head);
    // Its claws: those of its fore feet long as a finger's end, curved, worn pale.
    const horn = (bone, at, way, down, long, r) => hard.sheet(12, 10, (i, j) => { const a = j * 2 * Math.PI, bend = 0.55 * i * i * long, c = V.add(V.add(at, V.mul(way, long * i)), V.mul(down, bend)), t = V.unit(V.add(way, V.mul(down, 1.1 * i))), e = V.unit(V.cross(t, down)), f = V.cross(e, t), k = r * Math.pow(1 - i, 0.55) * (1 + 0.1), q = V.add(V.mul(e, 0.72 * Math.cos(a)), V.mul(f, 1.15 * Math.sin(a))); return [V.add(c, V.mul(q, k)), V.unit(V.add(q, V.mul(t, 0.35))), V.mix([0.10, 0.075, 0.052], [0.40, 0.33, 0.24], smooth(0.1, 0.9, i)), [30, i]]; }, bone);
    for (const [leg, L, long] of [['leg1.4', TOES.fore, 0.024], ['leg3.4', TOES.fore, 0.024], ['leg0.3', TOES.hind, 0.012], ['leg2.3', TOES.hind, 0.012]]) { const a = AT[OF[leg]], s = Math.sign(a[0]); for (const [dx, dz] of L) horn(OF[leg], [a[0] + s * dx, 0.0118, a[2] + dz + 0.002], V.unit([s * dx * 7, -0.06, 1]), [0, -0.62, 0], long * (1 - 6 * Math.abs(dx)), 0.0030); }
    // Four eye teeth, a row of small ones between; its tongue.
    const tooth = (bone, at, to, r) => wet.sheet(8, 8, (i, j) => { const a = j * 2 * Math.PI, w = V.unit(V.sub(to, at)), e = V.unit(V.cross(w, [0.1, 0, 1])), f = V.cross(e, w), q = V.add(V.mul(e, Math.cos(a)), V.mul(f, Math.sin(a))); return [V.add(V.mix(at, to, i), V.mul(q, r * Math.sqrt(1 - 0.96 * i))), q, [0.80, 0.74, 0.60], [50, 0]]; }, bone);
    for (const s of [1, -1]) { tooth(OF.head, [0.0085 * s, 0.1810, 0.3900], [0.0088 * s, 0.1715, 0.3905], 0.0019); tooth(OF.jaw, agape([0.0066 * s, 0.1720, 0.3850]), agape([0.0072 * s, 0.1810, 0.3835]), 0.0017); for (let k = 0; k < 3; k++) { tooth(OF.head, [0.0016 * s + 0.0021 * s * k, 0.1800, 0.3990 - 0.0010 * k * k], [0.0016 * s + 0.0021 * s * k, 0.1756, 0.3990 - 0.0010 * k * k], 0.0010); tooth(OF.jaw, agape([0.0014 * s + 0.0018 * s * k, 0.1735, 0.3900 - 0.0008 * k * k]), agape([0.0014 * s + 0.0018 * s * k, 0.1772, 0.3900 - 0.0008 * k * k]), 0.0009); } }
    wet.sheet(24, 20, (i, j) => { const a = j * 2 * Math.PI, z = 0.322 + 0.056 * i, w = 0.0088 * Math.pow(Math.max(0, 1 - ((i - 0.35) / 0.66) ** 2), 0.45), y = 0.1765 - 0.0016 * i, X = Math.cos(a), Y = Math.sin(a); return [agape([w * X, y + 0.0030 * Y * Math.min(1, w / 0.004) - 0.0016 * Math.exp(-((X / 0.25) ** 2)) * clamp(Y), z]), V.unit([X * 0.6, Y, 0.2 * i]), [0.42, 0.135, 0.120], [40, 0]]; }, OF.tongue);
    // Whiskers: stiff and dark on its lips, a few over its eyes.
    for (const s of [1, -1]) { const hair = (a, d, long, w0) => whisk.sheet(8, 3, (i, j) => { const az = j * 2 * Math.PI, w = w0 * (1 - 0.85 * i), c = V.add(a, V.add(V.mul(d, long * i), [0, -0.20 * long * i * i, -0.24 * long * i * i])), e = V.unit(V.cross(d, [0, 1, 0])), f = V.cross(e, d), q = V.add(V.mul(e, Math.cos(az)), V.mul(f, Math.sin(az))); return [V.add(c, V.mul(q, w)), q, [0.045, 0.038, 0.034]]; }, OF.head);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) hair([s * (0.0148 + 0.0016 * k - 0.0008 * r), 0.1920 - 0.0030 * r + 0.0006 * k, 0.4000 - 0.0066 * k], V.unit([s * (0.8 + 0.4 * rnd()), 0.16 - 0.20 * r + 0.24 * (rnd() - 0.5), 0.18 - 0.22 * k + 0.3 * (rnd() - 0.5)]), (0.020 + 0.034 * (k / 4)) * (0.6 + 0.6 * rnd()), 0.00019); for (let k = 0; k < 4; k++) hair([s * (0.0205 + 0.0018 * k), 0.2325 - 0.0006 * k, 0.3420], V.unit([s * (0.6 + 0.2 * k), 0.75, 0.25 - 0.3 * rnd()]), 0.026 + 0.012 * rnd(), 0.00014); }
    return { hard: hard.done(), wet: wet.done(), whisk: whisk.done() };
}
/** The turns that shut its lids and its mouth, for a picture of it at rest: { bone: 3x3 }. */
export const shut = ({ lid = 0, jaw = 0 }) => { const o = { jaw: about([1, 0, 0], -OPEN * (1 - jaw)) }; for (const s of [1, -1]) { const E = s > 0 ? 'L' : 'R', a = V.mul(lidAxis(s), 1), t = Math.sign(V.dot(V.cross(a, eyeOf(s).top), eyeOf(s).way)) /* (about its axis the top goes over to the front) */; o[`lid${E}U`] = about(a, t * LID[0] * lid); o[`lid${E}D`] = about(a, -t * LID[1] * lid); } return o; };
