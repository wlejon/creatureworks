// What is heard of a body, and of the loose things it moves, meeting the ground: read off the finished motion (contacts.js), each touch the sound of what lies there (lib/sound/struck.js's grounds, found from recordings). Nobody writes when, or how loud.
//   touched(act) -> sounds (kit.js's), or null where act `act` is not worked out whole (its creature has no motion.js with a bake())
// What a motion.js may say of its scene, once, and all else follows:
//   GROUND(x, z)   how high the ground is          MADE(x, z, deep)   what it is of there, `deep` m down: one of FOUND's (leaf, dirt, grass, gravel, rock, snow)
//   HEAVY          what its creature weighs, kg, where it is not as heavy as water all through
//   THINGS         [{ made, heavy: kg, corners: how many, at(t, i): where corner i of it is }...]
import { whoActs } from '../acts/load.js'; import { HOME } from '../tools/home.js'; import { kept } from '../bodies/kept.js'; import { surfaceOf } from '../bodies/surface.js';
import { contacts } from './contacts.js'; import { FOUND } from '../lib/sound/found.js'; import { GIVES } from '../lib/sound/struck.js';
const fs = require('fs');
/** What each of matter.js's grounds is of, for a place that says no more. */
const OF = { litter: 'leaf', soil: 'dirt', earth: 'dirt', mud: 'dirt', sedge: 'grass', snow: 'snow', stone: 'rock', ash: 'dirt' };
/** One is as loud as this: a drumstick's blow, as the grounds were found by it. The same for all that is heard anywhere, so that a mouse is quiet and a stone is not. */
const LOUD = 0.06;
/** How long each kind of sole takes to give (s). */
const SOFT = { pad: 0.009, hoof: 0.0012, claw: 0.0008, skin: 0.012, rock: 0.0003 };

export async function contactsOf(act, own = whoActs(act)) {
    if (!fs.existsSync(`${HOME}/creatures/${own}/motion.js`)) return null; const motion = await import(`../creatures/${own}/${'motion'}.js`); if (!motion.bake) return null;
    const { NAMES, AT, UP } = await import(`../creatures/${own}/${'body'}.js`), from = motion.FROM ?? [`creatures/${own}/motion.js`, `creatures/${own}/body.js`], sure = [...from, 'sound/contacts.js', 'bodies/surface.js'];
    const read = await (async () => { const none = Symbol(); try { return kept(`contacts_${act}`, sure, () => { throw none; }); } catch (e) { if (e !== none) throw e; }
        const a = kept(act === own ? `${own}_act` : act, from, () => motion.bake(act === own ? undefined : act)), S = await surfaceOf(own), P = S.pts.flat(), long = Math.max(...[0, 1, 2].map((e) => { let lo = 1e9, hi = -1e9; for (const p of P) { lo = Math.min(lo, p[e]); hi = Math.max(hi, p[e]); } return hi - lo; })), rate = a.rate ?? motion.RATE ?? 60, heavy = motion.HEAVY ?? 1000 * S.W.reduce((s, w) => s + Math.max(0, w[3]), 0);
        const of = [{ who: own, ...contacts({ all: a.all, count: a.count, rate, nb: NAMES.length, AT, UP }, S, { ground: motion.GROUND, heavy, long }) }];
        // (A loose thing is a body too, each of its corners a part of it: one may stand while another comes down.)
        for (const [k, T] of (motion.THINGS ?? []).entries()) {
            const nb = T.corners, n = Math.floor((a.count - 1) / rate * 500) + 1, all = new Float32Array(16 * n * nb), spread = []; for (let s = 0; s < n; s++) for (let i = 0; i < nb; i++) { const p = T.at(s / 500, i); all.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1], 16 * (s * nb + i)); if (!s) spread.push(p); }
            const size = Math.max(...spread.map((p) => Math.hypot(p[0] - spread[0][0], p[1] - spread[0][1], p[2] - spread[0][2]))), zero = spread.map(() => [0, 0, 0]);
            of.push({ who: `thing ${k}`, made: T.made, ...contacts({ all, count: n, rate: 500, nb, AT: zero, UP: spread.map(() => -1) }, { pts: zero.map((p) => [p]), hard: zero.map(() => [1]), W: zero.map(() => [0, 0, 0, 1]) }, { ground: motion.GROUND, heavy: T.heavy, long: size, near: 0.005, most: 1000 }) });   // (hard and quick: it is down and up again within a hundredth of a second)
            for (const h of of.at(-1).hits) h.wide = Math.max(h.wide, 0.25 * size);
        }
        return kept(`contacts_${act}`, sure, () => of);
    })();
    return { read, motion };
}

export async function touched(act, { ground = 'earth', foot = 'pad', own } = {}) {
    const got = await contactsOf(act, own); if (!got) return null; const { read, motion } = got, made = motion.MADE ?? (() => OF[ground] ?? 'dirt'), out = [];
    for (const [k, { who, made: stuff, hits, drags, HZ }] of read.entries()) {
        const side = (p) => Math.max(-1, Math.min(1, p[0] / 1.5));
        for (const [i, h] of hits.entries()) { const on = made(h.at[0], h.at[2], 0); if (!FOUND[on]) throw new Error(`${act}: nothing is known of how ${on} sounds`); out.push({ at: Math.max(0, h.t - 0.02), graph: { matter: 'met', on, how: { mass: h.mass, speed: h.speed, soft: SOFT[stuff ?? (h.hard ? 'claw' : foot)] ?? SOFT.skin, wide: h.wide, weight: h.weight, stand: Math.min(1.2, h.stand), gives: GIVES[on] } }, gain: LOUD, pan: side(h.at), seed: 1000 * k + i + 1, of: who }); }
        for (const [i, d] of drags.entries()) { const on = made(d.at[0], d.at[2], d.deep), drag = FOUND[on].drag ?? FOUND.dirt.drag; if (!drag) continue;
            // (A stick is drawn with some 3 N, over 12 mm: what is pressed harder does more work on the ground, and is louder by the root of that. How wide it is only shares the same work out.)
            // (And what goes on down in the ground is heard through it: some 2 dB less for each centimetre.)
            const more = Math.min(4, Math.sqrt(d.press / 3)) * 10 ** (-10 * Math.min(0.15, Math.max(0, d.deep))); out.push({ at: d.t, graph: { matter: 'drawn', on, speed: d.speed.map((v) => +v.toFixed(3)), hz: HZ }, gain: LOUD * more, pan: side(d.at), seed: 1000 * k + 500 + i, of: who }); }
    }
    return out.sort((p, q) => p.at - q.at);
}
