// What a body, and the loose things it moves, do in an act, read off the finished motion once and kept (maps/contacts_<act>): what touches (contacts.js), how it goes through the air (moved.js), and where its mouth is all along.
// How loud any of it is, or what it sounds like, is not said here (touched.js), so that may change and nothing has to be read again.
//   contactsOf(act, own, sound, time) -> { read: [{ who, long: m, made, hits, drags, HZ, cloths, moved, mouth: [x, y, z...], moved.HZ of them a second }...], motion: what its motion.js says }, or null where the act is not worked out whole
//     (own: whose it is; sound: how its creature is heard, lib/sound/heard.js's, for an act that is kept in viewer/gone; time: how long, for a walk kept as one stride)
import { whoActs } from '../acts/load.js'; import { HOME } from '../tools/home.js'; import { kept } from '../bodies/kept.js'; import { carrier, surfaceOf } from '../bodies/surface.js'; import { keptAct, strode } from './keptact.js';
import { contacts } from './contacts.js'; import { moved } from './moved.js';
const fs = require('fs'), READERS = ['sound/contacts.js', 'sound/moved.js', 'sound/reading.js', 'bodies/surface.js'];

/** Each veil of an act (chains.js's: its film, R threads of K places a moment): how fast what lies side by side in it goes past itself, over all of it; and how big it is (m2, root of), which is how loud. */
export function cloths(a, rate) {
    return (a.veils ?? []).filter((v) => !v.ribbon && v.R > 1).map(({ name, R, K, film: F }) => {
        const wide = 3 * R * K, n = Math.floor(F.length / wide), speed = new Float32Array(n), at = (f, r, k, e) => F[wide * f + 3 * (r * K + k) + e]; let big = 0;
        for (let r = 0; r + 1 < R; r++) for (let k = 0; k + 1 < K; k++) { const p = [0, 1, 2].map((e) => at(n >> 1, r + 1, k, e) - at(n >> 1, r, k, e)), q = [0, 1, 2].map((e) => at(n >> 1, r, k + 1, e) - at(n >> 1, r, k, e)); big += Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]); }
        // (How it changes its shape, not how it is carried: each place against the middle of those about it.)
        for (let f = 1; f < n; f++) { let s = 0, m = 0; for (let r = 1; r + 1 < R; r++) for (let k = 1; k + 1 < K; k++) { let d = 0; for (let e = 0; e < 3; e++) { const bent = (g) => at(g, r, k, e) - (at(g, r - 1, k, e) + at(g, r + 1, k, e) + at(g, r, k - 1, e) + at(g, r, k + 1, e)) / 4; d += (bent(f) - bent(f - 1)) ** 2; } s += d; m++; } speed[f] = rate * Math.sqrt(s / Math.max(1, m)); }
        return { name, hz: rate, big: Math.sqrt(big), speed };
    });
}
/** How long a body is that has these places (m). */
const longOf = (P) => Math.max(...[0, 1, 2].map((e) => { let lo = 1e9, hi = -1e9; for (const p of P) { lo = Math.min(lo, p[e]); hi = Math.max(hi, p[e]); } return hi - lo; }));
/** Where its voice comes out, all along: at its jaw, or its head, whichever it has; none if it has neither. As often as moved.js tells where all of it is. */
function mouthOf(body, NAMES) {
    const b = [/^jaw/i, /^(beak|bill|muzzle|mouth)/i, /^head/i, /^(skull|face)/i].map((r) => NAMES.findIndex((n) => r.test(n))).find((i) => i >= 0); if (b === undefined) return null;
    const every = Math.max(1, Math.round(body.rate / 60)), n = Math.floor((body.count - 1) / every) + 1, { on } = carrier({ ...body, every, n }), out = new Float32Array(3 * n); for (let s = 0; s < n; s++) out.set(on(s, b, body.AT[b]), 3 * s); return out;
}
/** A body and its motion at the size it is in life, `R` of what it is made; and what was read off it (back) told as it is made again: where, not how fast. */
const less = (p, R) => p.map((v) => v * R), smaller = (S, R) => (R === 1 ? S : { ...S, pts: S.pts.map((l) => l.map((p) => less(p, R))), W: S.W.map((w) => [...w.slice(0, 3).map((v) => v * R ** 4), w[3] * R ** 3]) });
const going = (all, R) => { if (R === 1) return all; const o = Float32Array.from(all); for (let i = 0; i < o.length; i += 16) for (let e = 12; e < 15; e++) o[i + e] *= R; return o; };
const back = (r, R) => { if (R !== 1) { for (const h of [...r.hits, ...r.drags]) h.at = h.at.map((v) => v / R); if (r.moved) r.moved.path = r.moved.path.map((v) => v / R); if (r.mouth) r.mouth = r.mouth.map((v) => v / R); } return r; };

async function contactsKept(act, { wears, heavy: told, real: R = 1 } = {}, time = 24) {
    const K = keptAct(act) ?? strode(act, time); if (!K) return null; const motion = { WEARS: wears, REAL: R };
    const read = kept(`contacts_${act}`, [K.from ?? `viewer/gone/${act}.json`, `viewer/worn/${K.whose}.json`, 'sound/keptact.js', ...READERS], await (async () => { const S = smaller(await surfaceOf(K.whose, K.NAMES), R); return () => {
        const { count, rate, NAMES, UP, falls, whose } = K, AT = K.AT.map((p) => less(p, R)), body = { all: going(K.all, R), count, rate, nb: NAMES.length, AT, UP }, long = longOf(S.pts.flat()), volume = S.W.reduce((s, w) => s + Math.max(0, w[3]), 0), heavy = told ?? 1000 * volume, c = contacts(body, S, { heavy, long });
        // (Where a foot came down on what is no level ground, it is known from the act: as heavy as its leg, and most of what that hangs from.)
        const { on } = carrier(body), missed = falls.filter((f) => !c.hits.some((h) => Math.abs(h.t - f.t) < 0.12)).map(({ t, bone, speed, stand }) => { let m = 0, k = 1; for (let i = bone, j = 0; i >= 0 && j < 6; i = UP[i], j++) { m += k * heavy * Math.max(0, S.W[i][3]) / volume; k *= 0.7; } return { t, at: on(Math.min(count - 1, Math.round(t * rate)), bone, AT[bone]), bone, speed: speed * R, mass: Math.min(m, 0.3 * heavy), wide: 0.05 * long, weight: heavy * 9.81 / 2, stand, hard: false, told: 1 }; });
        return [back({ who: whose, long, moved: moved(body, S), mouth: mouthOf(body, NAMES), ...c, hits: [...c.hits, ...missed].sort((p, q) => p.t - q.t) }, R)];
    }; })(), `${told} ${R}${K.from ? ` ${time}` : ''}`);
    return { read, motion };
}

export async function contactsOf(act, own = whoActs(act), sound, time) {
    if (!fs.existsSync(`${HOME}/creatures/${own}/motion.js`)) return contactsKept(act, sound, time); const motion = await import(`../creatures/${own}/${'motion'}.js`); if (!motion.bake) return contactsKept(act, sound, time);
    const { NAMES, AT, UP } = await import(`../creatures/${own}/${'body'}.js`), from = motion.FROM ?? [`creatures/${own}/motion.js`, `creatures/${own}/body.js`], sure = [...from, ...READERS];
    const read = await (async () => { const none = Symbol(); try { return kept(`contacts_${act}`, sure, () => { throw none; }); } catch (e) { if (e !== none) throw e; }
        // (All of it is read at the size it is in life, where it is made larger; where things are is told as it is made.)
        const a = kept(act === own ? `${own}_act` : act, from, () => motion.bake(act === own ? undefined : act)), R = motion.REAL ?? 1, S = smaller(await surfaceOf(own), R);
        const long = longOf(S.pts.flat()), rate = a.rate ?? motion.RATE ?? 60, heavy = motion.HEAVY ?? 1000 * S.W.reduce((s, w) => s + Math.max(0, w[3]), 0);
        const { GROUND, GAP } = motion, on = { ...(GAP ? { gap: (p) => R * GAP([p[0] / R, p[1] / R, p[2] / R]) } : GROUND ? { ground: R === 1 ? GROUND : (x, z) => R * GROUND(x / R, z / R) } : {}) };
        const of = [{ who: own, all: a.all, size: 1 }, ...(motion.ALSO ?? []).map(({ who, size = 1 }) => ({ who, all: a[who], size }))].map(({ who, all, size }, i) => { const body = { all: going(all, R), count: a.count, rate, nb: NAMES.length, AT: AT.map((p) => less(p, R)), UP }; return back({ who, long: long * size, cloths: i ? [] : cloths(a, rate).map((c) => ({ ...c, big: c.big * R, speed: c.speed.map((v) => v * R) })), moved: moved(body, S), mouth: mouthOf(body, NAMES), ...contacts(body, S, { ...on, heavy: heavy * size ** 3, long: long * size }) }, R); });
        // (A loose thing is a body too, each of its corners a part of it: one may stand while another comes down.)
        for (const [k, T] of (motion.THINGS ?? []).entries()) {
            const nb = T.corners, n = Math.floor((a.count - 1) / rate * 500) + 1, all = new Float32Array(16 * n * nb), spread = []; for (let s = 0; s < n; s++) for (let i = 0; i < nb; i++) { const p = T.at(s / 500, i); all.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1], 16 * (s * nb + i)); if (!s) spread.push(p); }
            const size = Math.max(...spread.map((p) => Math.hypot(p[0] - spread[0][0], p[1] - spread[0][1], p[2] - spread[0][2]))), zero = spread.map(() => [0, 0, 0]);
            of.push({ who: `thing ${k}`, made: T.made, ...contacts({ all, count: n, rate: 500, nb, AT: zero, UP: spread.map(() => -1) }, { pts: zero.map((p) => [p]), hard: zero.map(() => [1]), W: zero.map(() => [0, 0, 0, 1]) }, { ground: motion.GROUND, heavy: T.heavy, long: size, near: 0.005, most: 1000 }) });   // (hard and quick: it is down and up again within a hundredth of a second)
            for (const h of of.at(-1).hits) { h.wide = Math.max(h.wide, 0.25 * size); h.mass = 0.3 * T.heavy; }   // (a stiff thing that comes down on a corner has a third of itself behind that)
        }
        return kept(`contacts_${act}`, sure, () => of);
    })();
    return { read, motion };
}
