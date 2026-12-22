// The acts of the birds of bodies/birds.js, as the judges and viewer/moments.js take them: worked out as the viewer does it, for no file of them is kept.
//   birdActs(who) -> ['eagle_trip', 'eagle_trip_snatch', 'eagle_soar'...]        an act's name: whose, how it goes (its motion/<how>.js), and which of those if it is not simply the bird's own
//   birdAct(name, made?) -> { who, how, spec, made (its body), names, parents, rest(b), time, F (what its motion gives), at(t) -> 16 numbers a bone, each carrying from its own bone }     (made: that body, if it is there already)
//   birdBody(act) -> { P, N, I, n, bone, names, held, rest }                   its bare skin, as judge/through.js's skin() takes it: without its feathers, and without its wings, which lie drawn in on its sides as they are shut and not where their bones have them
//   birdOn(scene, act, piece) -> what viewer/gone.js gives of a kept act, as far as viewer/moments.js asks
import { BIRD } from '../bodies/birds.js'; import { facing } from '../bodies/skin.js'; import { KIND } from '../bodies/bugs.js';
import { TRIP } from '../acts/tripspecs.js'; import { PERCH, SOAR } from '../acts/birdspecs.js';
import { trip } from '../motion/trip.js'; import { perch } from '../motion/perch.js'; import { soar } from '../motion/soar.js';
/** What judge/through.js is to take as one part, by the names it goes by: a foot with its toes and its shank; a head with its lids; its breast, which hangs on the lower half of its neck, with its body: its thighs come out of it. */
const joined = (n, i) => (/^neck[0-7]$/.test(n) ? `body${i}` :/^(toe|shank|foot|claw|nail)/.test(n) ? `foot${n.includes('-') ? 'r' : 'l'}${i}` : /^(lid|under|eye)/.test(n) ? `head${i}` : n);
const WAYS = { trip: [TRIP, trip], perch: [PERCH, perch], soar: [SOAR, soar] };
export const birdActs = (who) => (!BIRD[who] ? [] : Object.entries(WAYS).flatMap(([how, [all]]) => Object.keys(all).filter((k) => k === who || k.startsWith(`${who}_`)).map((k) => `${who}_${how}${k.slice(who.length)}`)));
export function birdAct(name, made) {
    const [who, how, ...rest] = name.split('_'), spec = [who, ...rest].join('_'), [all, move] = WAYS[how] ?? []; if (!all?.[spec]) throw new Error(`${name}: no act of a bird (${birdActs(who).join(', ')})`);
    made ??= BIRD[who](); const { bones } = made, F = move(made, all[spec]);
    return { name, who, how, spec, made, names: bones.map((b) => b.name), joined: bones.map((b, i) => joined(b.name, i)), parents: Object.fromEntries(bones.map((b) => [b.name, bones[b.parent]?.name])), rest: (b) => bones[b].at, time: F.time, F, at: (t) => F.at(t) };
}
export function birdBody({ made, joined: names, rest }) {
    const { positions, indices, bone, bone2, blend, kind, drape, worn } = made, all = worn?.from ?? positions.length / 3, shell = KIND.indexOf('shell'), to = new Int32Array(all).fill(-1), from = [], I = [];
    const own = (v) => v < all && kind[v] === shell && !(drape && drape.lies[v] > -0.5);
    for (let t = 0; t < indices.length; t += 3) { const c = [indices[t], indices[t + 1], indices[t + 2]]; if (c.every(own)) for (const v of c) { if (to[v] < 0) { to[v] = from.length; from.push(v); } I.push(to[v]); } }
    const n = from.length, P = new Float32Array(3 * n), W = new Float32Array(4 * n), B = new Uint32Array(4 * n), whose = new Uint32Array(n);
    from.forEach((v, i) => { for (let e = 0; e < 3; e++) P[3 * i + e] = positions[3 * v + e]; const w = blend?.[v] ?? 0; W[4 * i] = 1 - w; W[4 * i + 1] = w; B[4 * i] = bone[v]; B[4 * i + 1] = bone2?.[v] ?? bone[v]; whose[i] = w > 0.5 ? bone2[v] : bone[v]; });
    return { P, N: facing(P, Uint32Array.from(I)), I: Uint32Array.from(I), n, bone: whose, names, held: { W, B }, rest };
}
export function birdOn(scene, name, piece, pieces, worn) {
    const A = birdAct(name, worn?.made), d = worn?.d ?? pieces(scene, A.made, piece), { F } = A, y = A.names.map((_, b) => A.rest(b)[1]);
    return { time: A.time, names: A.names, rest: (n) => A.rest(A.names.indexOf(n)), long: 1.5 * (Math.max(...y) - Math.min(...y)), where: () => [0, 0, 0, 0], worn: { made: A.made, d, destroy: () => d.destroy() }, leave: () => {},
        carried: (n) => { const b = A.names.indexOf(n), r = A.rest(b); return (t, p) => { const M = A.at(t), o = 16 * b; return { at: [0, 1, 2].map((e) => M[o + e] * (p[0] - r[0]) + M[o + 4 + e] * (p[1] - r[1]) + M[o + 8 + e] * (p[2] - r[2]) + M[o + 12 + e]) }; }; },
        draw: (t) => d.pose(A.at(t), { fluff: F.fluff?.(t) ?? 0, shut: F.shut?.(t) ?? [0, 0], ghosts: [] }) };
}
