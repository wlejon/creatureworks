// The surface and the weight of a body that stages itself, by its bones: for whatever asks what of it touches, and how hard (judge/borne.js, sound/contacts.js).
//   surfaceOf(own) -> { pts: of each bone, the places of its part furthest out each way, as it was made; hard: which of them are horn, W: of each bone [x, y, z, 1] times its volume }   (kept: to make a whole skin is most of the time it takes)
//   carrier({ all, nb, AT, UP, every, n }) -> { on(s, b, p): where place p of bone b is at step s, o(s, b): where that bone's matrix begins }
import { HOME } from '../tools/home.js'; import { kept } from './kept.js'; import { stood } from '../viewer/standing.js'; import { plainSkin } from '../judge/stagedact.js';
const WAYS = []; for (let i = 0; i < 40; i++) { const y = 1 - 2 * (i + 0.5) / 40, r = Math.sqrt(1 - y * y), a = 2.399963 * i; WAYS.push([r * Math.cos(a), y, r * Math.sin(a)]); }

// (Its bones' matrices carry a place from where it was made, or from the bone itself: whichever leaves its joints together.)
export function carrier({ all: A, nb, AT, UP, every = 1, n }) {
    const o = (s, b) => 16 * (s * every * nb + b), put = (i, x, y, z) => [A[i] * x + A[i + 4] * y + A[i + 8] * z + A[i + 12], A[i + 1] * x + A[i + 5] * y + A[i + 9] * z + A[i + 13], A[i + 2] * x + A[i + 6] * y + A[i + 10] * z + A[i + 14]];
    const apart = (made) => { let d = 0; for (let b = 0; b < nb; b++) if (UP[b] >= 0) for (const s of [0, n >> 1, n - 1]) { const p = UP[b], q = made ? put(o(s, b), ...AT[b]) : put(o(s, b), 0, 0, 0), r = made ? put(o(s, p), ...AT[b]) : put(o(s, p), ...AT[b].map((v, e) => v - AT[p][e])); d += Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]); } return d; };
    const made = apart(true) < apart(false), base = (b) => (made ? [0, 0, 0] : AT[b]);
    return { o, base, on: (s, b, p) => { const c = base(b); return put(o(s, b), p[0] - c[0], p[1] - c[1], p[2] - c[2]); } };
}

/** names: its bones', where its body.js does not say them (one whose acts are kept, viewer/gone). */
export async function surfaceOf(own, names) {
    const body = names ? { NAMES: names } : await import(`../creatures/${own}/${'body'}.js`), nb = body.NAMES.length, files = ['body', 'look', 'hide', 'groom', 'sizes'].map((f) => `creatures/${own}/${f}.js`).filter((f) => require('fs').existsSync(`${HOME}/${f}`));
    // (Plates and the like may each have a bone of its own, after the body's: they are left out, the skin under them is judged.)
    // (Its bare skin where its body.js gives it, and its horn, `hard()`, if it has such: what is laid over it, scale by scale, takes a minute to make and bears nothing. Else all that it gives to be drawn.)
    const bare = () => {
        const l = [['skin', body.skinOf && body.skinOf.length < 2 ? body.skinOf() : plainSkin(own, body)], ...(body.hard ? [['hard', body.hard()]] : [])], n = l.reduce((s, [, g]) => s + g.P.length / 3, 0), P = new Float32Array(3 * n), bone = new Uint32Array(n), I = [], ends = []; let at = 0;
        for (const [k, g] of l) { const m = g.P.length / 3; P.set(g.P, 3 * at); for (let i = 0; i < m; i++) { let w = -1; for (let e = 0; e < 4; e++) if (g.W[4 * i + e] > w) { w = g.W[4 * i + e]; bone[at + i] = g.B[4 * i + e]; } } for (const i of g.I) I.push(i + at); at += m; ends.push([k, at]); }
        return { n, P, I, bone, kind: (i) => ends.find(([, e]) => i < e)[0] };
    };
    const laid = (it) => {
        const best = Array.from({ length: nb }, () => WAYS.map(() => [-1e9, -1])); for (let i = 0; i < it.n; i++) { const b = it.bone[i]; if (b >= nb) continue; const x = it.P[3 * i], y = it.P[3 * i + 1], z = it.P[3 * i + 2]; for (const [k, w] of WAYS.entries()) { const v = w[0] * x + w[1] * y + w[2] * z; if (v > best[b][k][0]) best[b][k] = [v, i]; } }
        const which = best.map((l) => [...new Set(l.map(([, i]) => i).filter((i) => i >= 0))]), pts = which.map((l) => l.map((i) => [it.P[3 * i], it.P[3 * i + 1], it.P[3 * i + 2]])), hard = which.map((l) => l.map((i) => (it.kind(i) === 'hard' ? 1 : 0)));
        const flesh = [...Array(it.n).keys()].some((i) => it.kind(i) === 'skin') ? 'skin' : null, W = Array.from({ length: nb }, () => [0, 0, 0, 0]);
        for (let t = 0; t < it.I.length; t += 3) { const [i, j, k] = [it.I[t], it.I[t + 1], it.I[t + 2]]; if ((flesh && it.kind(i) !== flesh) || it.bone[i] >= nb) continue; const p = [i, j, k].map((q) => [it.P[3 * q], it.P[3 * q + 1], it.P[3 * q + 2]]), [a, b, c] = p, v = (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, w = W[it.bone[i]]; w[3] += v; for (let e = 0; e < 3; e++) w[e] += v * (a[e] + b[e] + c[e]) / 4; }
        return { pts, hard, W };
    };
    const [none, sure] = [Symbol(), [...files, 'viewer/standing.js', 'bodies/surface.js', 'bodies/hide.js', 'bodies/vec.js', 'bodies/eyes.js']]; try { return kept(`surface_${own}`, sure, () => { throw none; }); } catch (e) { if (e !== none) throw e; }
    const l = laid(body.skinOf && (body.skinOf.length < 2 || body.make) ? bare() : await stood(null, HOME, own)); return kept(`surface_${own}`, sure, () => l);
}
