// The act of a creature that stages itself, and its plain body, as the judges of worked-out acts take them (judge/through.js's skin()).
//   const A = await stagedAct('keen_rings')      -> { own, act, names, parents (bone name -> its parent's), count, rate, at(s) (its bones' matrices at step s), made }; null for one without a motion.js
//   const it = plainBody(A)                      -> { P, N, I, n, bone, names, held: { W, B }, rest(b) }: its bare skin, and what is hard on it
// Its act is kept as its show.js keeps it, so it is worked out once for all who ask.
import { whoActs } from '../acts/load.js'; import { kept } from '../bodies/kept.js'; import { HOME } from '../tools/home.js';

export async function stagedAct(name) {
    const own = whoActs(name); if (!require('fs').existsSync(`${HOME}/creatures/${own}/motion.js`)) return null;
    const motion = await import(`../creatures/${own}/${'motion'}.js`), body = await import(`../creatures/${own}/${'body'}.js`), { NAMES, AT, UP } = body;
    if (!motion.bake) throw new Error(`creatures/${own}/motion.js has no bake()`);
    if (motion.ACTS && !motion.ACTS[name]) throw new Error(`${own} has several acts, say which: ${Object.keys(motion.ACTS).join(', ')}`);
    const act = kept(name === own ? `${own}_act` : name, motion.FROM ?? [`creatures/${own}/motion.js`, `creatures/${own}/body.js`], () => motion.bake(name === own ? undefined : name)), nb = NAMES.length, M = act.all;
    // (Its bones' matrices carry a place from where it was made, or from the bone itself: whichever leaves its joints together.)
    const put = (o, p) => [0, 1, 2].map((e) => M[o + e] * p[0] + M[o + 4 + e] * p[1] + M[o + 8 + e] * p[2] + M[o + 12 + e]), less = (a, b) => a.map((v, e) => v - b[e]);
    const apart = (made) => { let d = 0; for (const s of [0, act.count >> 1, act.count - 1]) for (let b = 0; b < nb; b++) { const p = UP[b]; if (p < 0) continue; const q = put(16 * (s * nb + b), made ? AT[b] : [0, 0, 0]), r = put(16 * (s * nb + p), made ? AT[b] : less(AT[b], AT[p])); d += Math.hypot(...less(q, r)); } return d; };
    return { name, own, body, act, names: NAMES, parents: Object.fromEntries(NAMES.map((n, i) => [n, NAMES[UP[i]]])), count: act.count, rate: act.rate ?? motion.RATE ?? 60, at: (s) => M.subarray(16 * nb * s, 16 * nb * (s + 1)), made: apart(true) < apart(false) };
}

/** Its bare skin alone, { P, N, I, W, B }: kept, for a fox's takes a minute to make. */
export function plainSkin(own, body) {
    const files = [...['body', 'hide', 'groom', 'sizes'].map((f) => `creatures/${own}/${f}.js`).filter((f) => require('fs').existsSync(`${HOME}/${f}`)), 'bodies/plain.js', 'bodies/hide.js', 'bodies/vec.js', 'bodies/eyes.js'];
    return kept(`plain_${own}`, files, () => { const { P, N, I, W, B } = body.make ? body.make().raw : body.skinOf(), whole = (a) => (a instanceof Uint32Array ? a : Uint32Array.from(a)), real = (a) => (a instanceof Float32Array ? a : Float32Array.from(a)); return { P: real(P), N: real(N), I: whole(I), W: real(W), B: whole(B) }; });
}

export function plainBody({ own, body, names, made }) {
    const list = [plainSkin(own, body), body.armsOf?.(), body.hard?.()].filter(Boolean),n = list.reduce((s, g) => s + g.P.length / 3, 0);
    const P = new Float32Array(3 * n), N = new Float32Array(3 * n), W = new Float32Array(4 * n), B = new Uint32Array(4 * n), bone = new Uint32Array(n), I = new Uint32Array(list.reduce((s, g) => s + g.I.length, 0)); let at = 0, to = 0;
    for (const g of list) { P.set(g.P, 3 * at); N.set(g.N, 3 * at); W.set(g.W, 4 * at); B.set(g.B, 4 * at); for (const i of g.I) I[to++] = i + at; at += g.P.length / 3; }
    for (let i = 0; i < n; i++) { let k = 0; for (let e = 1; e < 4; e++) if (W[4 * i + e] > W[4 * i + k]) k = e; bone[i] = B[4 * i + k]; }
    return { P, N, I, n, bone, names, held: { W, B }, rest: (b) => (made ? [0, 0, 0] : body.AT[b]) };
}
