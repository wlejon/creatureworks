// What is heard of a body, and of the loose things it moves, meeting the ground: read off the finished motion (contacts.js), each touch the sound of what lies there (lib/sound/struck.js's grounds, found from recordings). Nobody writes when, or how loud.
//   touched(act) -> sounds (kit.js's), or null where act `act` is not worked out whole (its creature has no motion.js with a bake())
// What a motion.js may say of its scene, once, and all else follows:
//   GROUND(x, z)   how high the ground is          MADE(x, z, deep)   what it is of there, `deep` m down: one of FOUND's (leaf, dirt, grass, gravel, rock, snow)
//   HEAVY          what its creature weighs, kg, where it is not as heavy as water all through
//   THINGS         [{ made, heavy: kg, corners: how many, at(t, i): where corner i of it is }...]
import { whoActs } from '../acts/load.js'; import { HOME } from '../tools/home.js'; import { kept } from '../bodies/kept.js'; import { surfaceOf } from '../bodies/surface.js';
import { contacts } from './contacts.js'; import { groundOf } from '../lib/sound/matter.js'; import { GIVES } from '../lib/sound/struck.js'; import { CLOTH_LOUD, HOLDS, WORN } from '../lib/sound/known.js'; import { moved } from './moved.js'; import { FULL } from './scape.js';
const fs = require('fs');
/** What each of matter.js's grounds is of, for a place that says no more. */
const OF = { litter: 'leaf', soil: 'dirt', earth: 'dirt', mud: 'dirt', sedge: 'grass', snow: 'snow', stone: 'rock', ash: 'dirt' };
/** One is as loud as this: a drumstick's blow, as the grounds were found by it. The same for all that is heard anywhere, so that a mouse is quiet and a stone is not. */
const LOUD = 0.06;
/** How far off one stands from what is heard, if nothing is said (m): all that is written elsewhere is written as it is there. A great body is seen, and heard, from further. */
export const HERE = 3; const STANDS = 1.5;
/** How long each kind of sole takes to give (s). */
const SOFT = { pad: 0.009, hoof: 0.0012, claw: 0.0008, skin: 0.012, rock: 0.0003 };

/** Each veil of an act (chains.js's: its film, R threads of K places a moment): how fast what lies side by side in it goes past itself, over all of it; and how big it is (m2, root of), which is how loud. */
function cloths(a, rate) {
    return (a.veils ?? []).filter((v) => !v.ribbon && v.R > 1).map(({ name, R, K, film: F }) => {
        const wide = 3 * R * K, n = Math.floor(F.length / wide), speed = new Float32Array(n), at = (f, r, k, e) => F[wide * f + 3 * (r * K + k) + e]; let big = 0;
        for (let r = 0; r + 1 < R; r++) for (let k = 0; k + 1 < K; k++) { const p = [0, 1, 2].map((e) => at(n >> 1, r + 1, k, e) - at(n >> 1, r, k, e)), q = [0, 1, 2].map((e) => at(n >> 1, r, k + 1, e) - at(n >> 1, r, k, e)); big += Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]); }
        // (How it changes its shape, not how it is carried: each place against the middle of those about it.)
        for (let f = 1; f < n; f++) { let s = 0, m = 0; for (let r = 1; r + 1 < R; r++) for (let k = 1; k + 1 < K; k++) { let d = 0; for (let e = 0; e < 3; e++) { const bent = (g) => at(g, r, k, e) - (at(g, r - 1, k, e) + at(g, r + 1, k, e) + at(g, r, k - 1, e) + at(g, r, k + 1, e)) / 4; d += (bent(f) - bent(f - 1)) ** 2; } s += d; m++; } speed[f] = rate * Math.sqrt(s / Math.max(1, m)); }
        return { name, hz: rate, big: Math.sqrt(big), speed };
    });
}

//   WEARS          { of: 'plates' | 'thorns' | 'feathers' | 'fur' (known.js's WORN), size: m, soft: dB an octave less of what is high in the air it stirs }   PLACE, WIND: scape.js's
//   EAR            [x, y, z] where it is heard from, if that stands still (else it is gone along with)
export async function contactsOf(act, own = whoActs(act)) {
    if (!fs.existsSync(`${HOME}/creatures/${own}/motion.js`)) return null; const motion = await import(`../creatures/${own}/${'motion'}.js`); if (!motion.bake) return null;
    const { NAMES, AT, UP } = await import(`../creatures/${own}/${'body'}.js`), from = motion.FROM ?? [`creatures/${own}/motion.js`, `creatures/${own}/body.js`], sure = [...from, 'sound/contacts.js', 'sound/moved.js', 'sound/touched.js', 'bodies/surface.js'];
    const read = await (async () => { const none = Symbol(); try { return kept(`contacts_${act}`, sure, () => { throw none; }); } catch (e) { if (e !== none) throw e; }
        const a = kept(act === own ? `${own}_act` : act, from, () => motion.bake(act === own ? undefined : act)), S = await surfaceOf(own), P = S.pts.flat(), long = Math.max(...[0, 1, 2].map((e) => { let lo = 1e9, hi = -1e9; for (const p of P) { lo = Math.min(lo, p[e]); hi = Math.max(hi, p[e]); } return hi - lo; })), rate = a.rate ?? motion.RATE ?? 60, heavy = motion.HEAVY ?? 1000 * S.W.reduce((s, w) => s + Math.max(0, w[3]), 0);
        const body = { all: a.all, count: a.count, rate, nb: NAMES.length, AT, UP }, of = [{ who: own, long, cloths: cloths(a, rate), moved: moved(body, S), ...contacts(body, S, { ground: motion.GROUND, heavy, long }) }];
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

export async function touched(act, { ground = 'earth', foot = 'pad', own } = {}) {
    const got = await contactsOf(act, own); if (!got) return null; const { read, motion } = got, made = motion.MADE ?? (() => OF[ground] ?? 'dirt'), out = [];
    for (const [k, { who, made: stuff, hits, drags, HZ }] of read.entries()) {
        const side = (p) => Math.max(-1, Math.min(1, p[0] / 1.5));
        for (const [i, h] of hits.entries()) { const on = made(h.at[0], h.at[2], 0); if (!groundOf(on)) throw new Error(`${act}: nothing is known of how ${on} sounds`); out.push({ at: Math.max(0, h.t - 0.02), graph: { matter: 'met', on, how: { mass: h.mass, speed: h.speed, soft: SOFT[stuff ?? (h.hard ? 'claw' : foot)] ?? SOFT.skin, wide: h.wide, weight: h.weight, stand: Math.min(1.2, h.stand), gives: GIVES[on] } }, gain: LOUD, pan: side(h.at), seed: 1000 * k + i + 1, of: who, where: h.at }); }
        for (const [i, d] of drags.entries()) { const on = made(d.at[0], d.at[2], d.deep), thing = stuff ?? (d.hard ? 'claw' : foot);
            // (A stick is drawn with some 3 N, over 12 mm: what is pressed harder does more work on the ground, and is louder by the root of that. How wide it is only shares the same work out.)
            // (And what goes on down in the ground is heard through it: some 2 dB less for each centimetre.)
            const more = Math.min(4, Math.sqrt(d.press / 3)) * Math.sqrt((groundOf(on).holds ?? HOLDS) / HOLDS) * 10 ** (-10 * Math.min(0.15, Math.max(0, d.deep))); out.push({ at: d.t, graph: { matter: 'drawn', on, speed: d.speed.map((v) => +v.toFixed(3)), hz: HZ }, gain: LOUD * more, pan: side(d.at), seed: 1000 * k + 500 + i, of: who, with: thing, where: d.at }); }
    }
    // What of it is a skin that moves by itself (a sail, a web, a cape: chains.js worked it out): how fast its parts go past one another.
    for (const [i, c] of (read[0].cloths ?? []).entries()) out.push({ at: 0, graph: { matter: 'cloth', speed: Array.from(c.speed, (v) => +v.toFixed(3)), hz: c.hz }, gain: 10 ** ((CLOTH_LOUD - FULL) / 20) * c.big, seed: 90 + i, of: `${read[0].who}'s ${c.name}` });
    // The air it goes through, and what it wears. (Told in Pa and dB at 1 m: here at HERE, on the one scale.)
    const m = read[0].moved, scale = 1 / (2e-5 * 10 ** (FULL / 20)) / HERE, W = motion.WEARS; out.push({ at: 0, graph: { matter: 'swept', loud: Array.from(m.air.p, (v) => +(scale * v).toPrecision(3)), pitch: Array.from(m.air.hz, Math.round), hz: m.HZ, soft: W?.soft ?? 0 }, gain: 1, seed: 80, of: `air about ${read[0].who}` });
    if (W) out.push({ at: 0, graph: { matter: 'worn', turns: Array.from(m.turns, (v) => +v.toFixed(3)), hz: m.HZ, of: W.of, size: W.size }, gain: 10 ** ((WORN[W.of].loud - FULL) / 20) / HERE * Math.sqrt(read[0].long), seed: 81, of: `${read[0].who}'s ${W.of}` });
    // (How far off: it is gone along with, unless the scene says where the ear stands. What goes on all through grows and fades as it comes and goes: `fades`, one a second-th of HZ, for the world to lay over it.)
    const metres = Math.max(HERE, STANDS * read[0].long), E = motion.EAR; if (!E) return out.sort((p, q) => p.at - q.at).map((e) => ({ ...e, metres }));
    const off = (p) => Math.max(HERE, Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2])), P = m.path, fades = { hz: m.HZ, by: Array.from({ length: P.length / 3 }, (_, s) => metres / off(P.subarray(3 * s, 3 * s + 3))) };
    return out.sort((p, q) => p.at - q.at).map(({ where, ...e }) => (where ? { ...e, metres: off(where) } : { ...e, metres, fades }));
}
