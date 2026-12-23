// What is heard of a body, and of the loose things it moves, meeting the ground: read off the finished motion (contacts.js), each touch the sound of what lies there (lib/sound/struck.js's grounds, found from recordings). Nobody writes when, or how loud.
//   touched(act) -> sounds (kit.js's), or null where act `act` is not worked out whole (its creature has no motion.js with a bake())
// What a motion.js may say of its scene, once, and all else follows:
//   GROUND(x, z)   how high the ground is          MADE(x, z, deep)   what it is of there, `deep` m down: one of FOUND's (leaf, dirt, grass, gravel, rock, wood, snow), ice, or water
//   HEAVY          what its creature weighs, kg, where it is not as heavy as water all through
//   GAP([x, y, z]) how far a place is from what is touched, where that is no ground but a bough or a wall (instead of GROUND)
//   REAL           how large it is in life against how large it is made (0.2: it is made five times as large)
//   ALSO           [{ who, size }...] who else goes in the same act, by the same bones: bake()'s [who], `size` times as large
//   DROPS          [{ t, at, r: m, from: how far it falls (m), on: 'water' or what else }...] what drips there, and when it lands
//   THINGS         [{ made, heavy: kg, corners: how many, at(t, i): where corner i of it is }...]
import { cloths, contactsOf } from './reading.js'; import { MATTER, groundOf } from '../lib/sound/matter.js'; import { GIVES } from '../lib/sound/struck.js'; import { CLOTH_LOUD, HOLDS, WORN } from '../lib/sound/known.js'; import { winged } from './winged.js'; import { FULL } from './scape.js'; import { pipe, some } from './kit.js'; import { HERE, LOUD, OF, SOFT, kilos, stepOf } from '../lib/sound/steps.js';
/** A great body is seen, and heard, from further off than HERE. */
const STANDS = 1.5;

//   WEARS          { of: 'plates' | 'thorns' | 'feathers' | 'fur' (known.js's WORN), size: m, soft: dB an octave less of what is high in the air it stirs }   PLACE, WIND: scape.js's
//   EAR            [x, y, z] where it is heard from, if that stands still (else it is gone along with)
// (An act that is worked out and kept, viewer/gone, says none of this: what its creature weighs and wears is its `sound` in creature.jsonc, `heavy` and `wears`, down its family's tree; its ground is the place's.)
/** Air told in Pa at 1 m, on the one scale, at HERE. */
const AIRS = 1 / (2e-5 * 10 ** (FULL / 20)) / HERE, airy = ({ p, hz }, HZ, soft, seed, of) => ({ at: 0, graph: { matter: 'swept', loud: Array.from(p, (v) => +(AIRS * v).toPrecision(3)), pitch: Array.from(hz, Math.round), hz: HZ, soft }, gain: 1, seed, of });
/** Its wings of skin in an act that is kept, as one sound; or none. metres: how far off it is heard from. */
export function flown(kept, creature, sound, metres = HERE) { const w = winged(kept, creature, sound.real ?? 1); return w ? [{ ...airy(w, w.HZ, 0, 78, `${creature}'s wings`), metres }] : []; }

// ── Water ────────────────────────────────────────────────────────────────────
/**
 * Something goes into water: found.js's splash, dying away the slower the harder it went in (a finger-tip in a twentieth of a second, a man in half of one), and so loud that all of it together is a hundred-thousandth part of the blow.
 * And as it is lifted out again, what runs off it and drops back: a film of 3 mm, from a hand's breadth up. (How much of a blow is heard is an estimate: some 1e-5, as is told of drops and of stones.)
 */
const SHARE = 1e-5, AT_ONE = { splash: 0.3, stream: 0.3, bubble: 0.707 } /* (how loud each is, over time, where it is 1: matter.js's goes brings all to 0.3; a pure tone) */;
/** How loud to have it, for `W` watts of what is done to the water: a 1e-5th of it goes out over the half of all round that is air. */
const loudFor = (W, of) => 10 ** ((10 * Math.log10(Math.max(1e-16, W * SHARE) / 1e-12) - 8 - 20 * Math.log10(HERE) - FULL) / 20) / AT_ONE[of];
const dies = (E, gone, at, seed) => { const long = 5 * gone; return { at, graph: { matter: 'goes', of: 'splash', long: +long.toFixed(3), keys: [[0, 0], [0.012, 1], ...[0.5, 1, 1.5, 2, 3, 4].map((k) => [0.012 + k * gone, Math.exp(-k)]), [long, 0]] }, gain: loudFor(2 * E / gone, 'splash'), seed }; }, goneFor = (E) => Math.min(0.6, Math.max(0.04, 0.25 * E ** 0.25));
function splashed({ t, at, mass, speed, wide, stand }, last, seed, who, pan) {
    const E = 0.5 * mass * speed * speed, up = t + stand; return [dies(E, goneFor(E), t, seed), ...(up < last - 0.1 ? [dies(3 * wide ** 2 * 9.81 * 0.1, 0.35, up, seed + 7)] : [])].map((e) => ({ ...e, pan, of: who, where: at }));
}
/**
 * A drop lands. On water it takes a bubble down with it, and that rings, at 3.26 m/s over how large it is (Minnaert 1933), for some thirty turns: it is what is heard of dripping. (How large: a quarter of the drop, more or less.)
 * On anything else it only breaks.
 */
function dripped({ t, at, r, from, on }, seed) {
    const E = 1000 * 4.19 * r ** 3 * 9.81 * from, more = { pan: Math.max(-1, Math.min(1, at[0] / 1.5)), of: 'a drop', where: at }; if (on !== 'water') return [{ ...dies(E, 0.04, t, seed), ...more }];
    const hz = Math.min(9000, 3.26 / (0.26 * r * 2 ** (some(seed, 0.37) - 0.5))), s = 30 / (Math.PI * hz), long = 7 * s; return [{ ...dies(0.3 * E, 0.04, t, seed), ...more }, { at: t + 0.004 + 0.02 * some(seed, 0.53), graph: pipe({ long, f: [[0, hz], [s, 1.04 * hz]], a: [[0, 0], [0.0006, 1], ...[1, 2, 3, 4, 5].map((k) => [k * s, Math.exp(-k)]), [long, 0]], second: 0 }), gain: loudFor(2 * E / s, 'bubble'), seed, ...more }];
}
/** Drawn through water: a stream about it, by what it takes to push that aside (as wide and as deep as it is in it: what goes over it is not heard; and toes let most of it through between them: a third). */
function waded({ t, at, wide, deep, speed, long }, seed, who, pan) {
    const top = Math.max(...speed), n = Math.min(24, speed.length), keys = [[0, 0], ...Array.from({ length: n }, (_, i) => [0.02 + (i + 0.5) / n * long, (speed[Math.floor((i + 0.5) / n * speed.length)] / top) ** 1.5]), [long + 0.1, 0]];
    return { at: t, graph: { matter: 'goes', of: 'stream', long: +(long + 0.1).toFixed(3), keys }, gain: loudFor(500 * 0.3 * wide * Math.min(deep, wide) * top ** 3, 'stream'), pan, seed, of: who, where: at };
}

/** For what is no body with bones (things.js, handled.js), and for what goes into water and is only told of. */
export { AIRS, HERE, LOUD, OF, SOFT, airy, cloths, contactsOf, dripped, kilos, loudFor, waded };
/** How loud wings are that do all they can, by the work they do: some 30 W for each kg that flies, of which a millionth is heard. An estimate, and near what is measured: 32 dB at 3 m for a hummingbird of 3 g, whose hum is down to 20 dB some 10 m off (Costa's, J. Exp. Biol. jeb.214965), so 30 at 3 m. */
const winging = (m) => 10 ** ((10 * Math.log10(30 * m * 1e-6 / 1e-12) - 8 - 20 * Math.log10(HERE) - FULL) / 20);
const EVEN = new Map();
/** Wings too fast to be told apart, and those that are hardly there (matter.js's wings, films, whisper), as loud as winging() has it, whatever gain they were given. m: kg. */
export function hummed(e, who, m) {
    const g = e.graph, key = JSON.stringify({ ...g, long: 0, loud: 0 }), even = EVEN.get(key) ?? EVEN.set(key, (() => { const x = MATTER[g.matter](48000, g.matter === 'whisper' ? g : { ...g, long: 2, loud: [[0, 1], [2, 1]] }, 1).filter((v) => Math.abs(v) > 1e-5); return Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length); })()).get(key);
    return { ...e, of: `${who}'s wings`, metres: HERE, gain: (g.matter === 'whisper' ? Math.min(1, e.gain) : 1) * winging(m) / even };
}
/**
 * Feathered wings that are only told of (beats: [[s, how hard 0..1]...]), as the wings of recordings are (found.js's), as loud as winging() has it. A wing beats 3.9 / m^0.33 times a second. m: kg.
 */
export function beaten(e, who, m) {
    const T = Math.min(0.5, m ** 0.33 / 3.9), B = e.graph.beats, top = Math.max(0.05, ...B.map(([, v]) => v)), keys = [[0, 0]], put = (t, v) => { if (t > keys.at(-1)[0] + 1e-4) keys.push([+t.toFixed(4), v]); };
    // (Down hard, up hardly; the next may begin before it is over.)
    for (const [i, [t, v]] of B.entries()) { const next = B[i + 1]?.[0] ?? Infinity; put(t + 0.004, 0.1 * v / top); put(Math.min(next, t + 0.3 * T), v / top); put(Math.min(next, t + 0.65 * T), 0.2 * v / top); put(Math.min(next, t + T), 0); }
    return { at: e.at, pan: e.pan ?? 0, seed: e.seed ?? 1, metres: Math.max(HERE, STANDS * 0.4 * m ** (1 / 3)), of: `${who}'s wings`, gain: top * winging(m) / 0.3, graph: { matter: 'goes', of: 'wings', long: +(keys.at(-1)[0] + 0.05).toFixed(3), keys } };
}
/** A step that is only told of (kit.js's tread: when, how heavy, how hard), by one whose bones are not kept: put on the ground that lies there as a touch that is read is (lib/sound/steps.js), whatever gain it was given. */
export function footed(e, who) {
    const { weight, ...how } = e.graph, kg = kilos(weight); return { at: e.at, pan: e.pan ?? 0, seed: e.seed ?? 1, gain: LOUD, metres: Math.max(HERE, STANDS * 0.4 * kg ** (1 / 3)), of: who, graph: stepOf({ ...how, kg }) };
}

export async function touched(act, { ground = 'earth', foot = 'pad', own, sound, time } = {}) {
    const got = await contactsOf(act, own, sound, time); if (!got) return null; const { read, motion } = got, made = motion.MADE ?? (() => OF[ground] ?? 'dirt'), out = [];
    for (const [k, { who, made: stuff, hits, drags, HZ }] of read.entries()) {
        const side = (p) => Math.max(-1, Math.min(1, p[0] / 1.5));
        for (const [i, h] of hits.entries()) { const on = made(h.at[0], h.at[2], 0); if (on === 'water') { out.push(...splashed(h, read[0].moved.path.length / 3 / read[0].moved.HZ, 1000 * k + i + 1, who, side(h.at))); continue; } if (!groundOf(on)) throw new Error(`${act}: nothing is known of how ${on} sounds`); out.push({ at: Math.max(0, h.t - 0.02), graph: { matter: 'met', on, how: { mass: h.mass, speed: h.speed, soft: SOFT[stuff ?? (h.hard ? 'claw' : foot)] ?? SOFT.skin, wide: h.wide, weight: h.weight, stand: Math.min(1.2, h.stand), gives: GIVES[on] } }, gain: LOUD, pan: side(h.at), seed: 1000 * k + i + 1, of: who, where: h.at }); }
        for (const [i, d] of drags.entries()) { const on = made(d.at[0], d.at[2], d.deep); if (on === 'water') { if (d.deep > 0.0005) out.push(waded(d, 1000 * k + 500 + i, who, side(d.at))); continue; } const thing = stuff ?? (d.hard ? 'claw' : foot);
            // (A stick is drawn with some 3 N, over 12 mm: what is pressed harder does more work on the ground, and is louder by the root of that. How wide it is only shares the same work out.)
            // (And what goes on down in the ground is heard through it: some 2 dB less for each centimetre.)
            const more = Math.min(4, Math.sqrt(d.press / 3)) * Math.sqrt((groundOf(on).holds ?? HOLDS) / HOLDS) * 10 ** (-10 * Math.min(0.15, Math.max(0, d.deep))); out.push({ at: d.t, graph: { matter: 'drawn', on, speed: d.speed.map((v) => +v.toFixed(3)), hz: HZ }, gain: LOUD * more, pan: side(d.at), seed: 1000 * k + 500 + i, of: who, with: thing, where: d.at, works: (d.hard && d.deep > 0.005) || d.long > 0.4 }); }   // (works: a claw that digs, a belly that is gone along on: no scratch)
    }
    // What of it is a skin that moves by itself (a sail, a web, a cape: chains.js worked it out): how fast its parts go past one another.
    for (const [i, c] of (read[0].cloths ?? []).entries()) out.push({ at: 0, graph: { matter: 'cloth', speed: Array.from(c.speed, (v) => +v.toFixed(3)), hz: c.hz }, gain: 10 ** ((CLOTH_LOUD - FULL) / 20) * c.big, seed: 90 + i, of: `${read[0].who}'s ${c.name}` });
    // The air each goes through, and what it wears. (Told in Pa and dB at 1 m: here at HERE, on the one scale.)
    const m = read[0].moved, W = motion.WEARS; for (const [k, { who, long, moved: v }] of read.filter((b) => b.moved).entries()) {
        out.push(airy(v.air, v.HZ, W?.soft ?? 0, 80 + 2 * k, `air about ${who}`));
        if (W) out.push({ at: 0, graph: { matter: 'worn', turns: Array.from(v.turns, (t) => +t.toFixed(3)), hz: v.HZ, of: W.of, size: W.size }, gain: 10 ** ((WORN[W.of].loud - FULL) / 20) / HERE * Math.sqrt(long), seed: 81 + 2 * k, of: `${who}'s ${W.of}` });
    }
    for (const [i, d] of (motion.DROPS ?? []).entries()) out.push(...dripped(d, 700 + i));
    // (How far off, for one who does not say where the ear is (world.js's soundtrack): it is gone along with, unless the scene says where the ear stands. What goes on all through grows and fades as it comes and goes: `fades`, one a second-th of HZ, for the world to lay over it. `where` is where in the scene each is, for whoever knows where the ear is.)
    const metres = Math.max(HERE, STANDS * read[0].long), E = motion.EAR; if (!E) return out.sort((p, q) => p.at - q.at).map((e) => ({ ...e, metres }));
    const off = (p) => Math.max(HERE, (motion.REAL ?? 1) * Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2])), P = m.path, fades = { hz: m.HZ, by: Array.from({ length: P.length / 3 }, (_, s) => metres / off(P.subarray(3 * s, 3 * s + 3))) };
    return out.sort((p, q) => p.at - q.at).map((e) => (e.where ? { ...e, metres: off(e.where) } : { ...e, metres, fades }));
}
