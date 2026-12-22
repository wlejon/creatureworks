// crawl.js — what the engine's creature rig (bro.creature) is told of one of ours whose legs stand out to its sides, as a
// lizard's do: it goes by bending from side to side, its hips and its shoulders turned against each other, each foot carried
// forward by its girdle's turn as well as by its leg, its tail following the bend.
//   crawlOf(bones, kind) -> as rig.js's rigOf. Legs are leg0 left hind, leg1 left fore, leg2 right hind, leg3 right fore, each .0 hip, .1 knee, .2 foot.
// kind: stride (m, a slow walk's), bend (radians its hips turn each way), tail (radians each bone of it is carried up by), trails (how far its tail's root turns, and each bone after it, in parts of its hips' turn), and `gaits` as rig.js has them.
import { hangOf } from "./rig.js";

export const CRAWL_POSES = ['graze', 'sway', 'alert', 'bow'];
const TAU = 2 * Math.PI;

export function crawlOf(skinBones, kind) {
    const hangs = hangOf(skinBones), of = Object.fromEntries(skinBones.map(([n], i) => [n, i])), S = kind.stride, A = kind.bend ?? 0.2, tails = skinBones.filter(([n]) => /^tail\d*$/.test(n)).map(([n]) => n), up = kind.tail ?? [], trails = kind.trails ?? [1.35, 0.45];
    const turn = (bone, rot, more = {}) => ({ bone, rot, ...more }), rs = Math.sqrt(S / 0.24);
    const legs = [0, 1, 2, 3].map((l) => ({ bones: [0, 1, 2].map((k) => of[`leg${l}.${k}`]), fold: 0.55, footFold: 1, footLevel: 1, slide: 0.05 * S }));
    if (legs.some((g) => g.bones.includes(undefined))) throw new Error('crawl: a leg is not leg<n>.0 .. leg<n>.2');
    // Walking, a hind and then the fore of its side, three feet down at once; hurrying, crosswise pairs.
    const gaits = [
        { name: 'walk', speed: 0, duty: 0.72, phases: [0, 0.68, 0.5, 0.18], lift: 0.14, fold: 0.8, bob: 0.010, stride: [1, 0.35 / rs] },
        { name: 'trot', from: 0.34, speed: 0.52, duty: 0.55, phases: [0, 0.52, 0.5, 0.02], lift: 0.17, fold: 1, bob: 0.018, stride: [0.95, 0.45 / rs] },
    ].map((g) => { const own = kind.gaits?.[g.name] ?? {}; return { ...g, speed: g.speed * rs, ...(g.from ? { from: g.from * rs } : {}), lift: g.lift * S, bob: g.bob * S, stride: g.stride.map((v) => v * S), ...own }; });
    /** Its bends, in step with gait g. A foot is set down at cycle -phase: there its girdle is turned to carry it farthest forward. */
    const weave = (g, k) => {
        const p = g.phases, at = (l) => TAU * p[l] + Math.PI / 2, hip = A * k, shoulder = 0.75 * A * k, y = (a, ph) => ({ swing: [0, a, 0], phase: [0, ph, 0] });
        const mid = (l) => TAU * (p[l] - g.duty / 2) + Math.PI / 2;
        return { name: `weave ${g.name}`, follow: { gait: g.name, speed: 0.12 * rs }, ease: 5, clock: 'cycle', rate: 1, bones: [
            turn('pelvis', [0, 0, 0], y(-hip, at(0))), turn('pelvis', [0, 0, 0], { swing: [0, 0, 0.22 * A * k], phase: [0, 0, mid(0)] }),
            // (Half of what lies between its hips' turn and its shoulders' is its loin's, half its chest's.)
            turn('loin', [0, 0, 0], y(0.5 * hip, at(0))), turn('loin', [0, 0, 0], y(-0.5 * shoulder, at(1))),
            turn('chest', [0, 0, 0], y(0.5 * hip, at(0))), turn('chest', [0, 0, 0], y(-0.5 * shoulder, at(1))),
            // Its head goes on straight: its neck takes back most of its shoulders' turn.
            turn('neck0', [0, 0, 0], y(0.55 * shoulder, at(1))), turn('head', [0, 0, 0], y(0.30 * shoulder, at(1))),
            // The bend runs on down its tail, later and later (or its tail's root takes back its hips' turn, and the rest is held nearly stiff).
            ...tails.map((n, i) => turn(n, [0, 0, 0], y((i ? trails[1] : trails[0]) * hip, at(0) - (i ? 0.55 * i : 0)))),
        ] };
    };
    const poses = [
        { name: 'stand', weight: 1, ease: 0, bones: [turn('neck0', [-0.06, 0, 0]), turn('head', [0.02, 0, 0]), ...tails.map((n, i) => turn(n, [up[i] ?? 0, 0, 0]))] },
        // Its snout at the ground, taking ants one after another.
        { name: 'graze', ease: 2.2, rate: 1.15, bones: [turn('neck0', [0.42, 0, 0]), turn('head', [0.34, 0, 0], { swing: [0.10, 0, 0] }), turn('neck0', [0, 0, 0], { swing: [0.05, 0, 0], phase: [0.5, 0, 0] }), turn('chest', [0.07, 0, 0])] },
        // Still, it rocks to and fro on its feet, as a leaf does.
        { name: 'sway', ease: 1.6, rate: 0.8, bones: [turn('pelvis', [0, 0, 0], { swing: [0.035, 0.05, 0.03], phase: [0, 0.8, 1.4] }), turn('neck0', [0, 0, 0], { swing: [0, -0.05, 0], phase: [0, 0.8, 0] })] },
        { name: 'alert', ease: 5, bones: [turn('pelvis', [-0.05, 0, 0]), turn('chest', [-0.06, 0, 0]), turn('neck0', [-0.20, 0, 0]), turn('head', [-0.06, 0, 0])] },
        // Threatened, it puts its head down between its fore legs, and the knob on its neck stands where its head was.
        { name: 'bow', ease: 3.2, bones: [turn('pelvis', [0.05, 0, 0]), turn('chest', [0.08, 0, 0]), turn('neck0', [0.35, 0, 0]), turn('head', [0.58, 0, 0]), ...tails.map((n, i) => turn(n, [i < 3 ? 0.16 : 0.05, 0, 0]))] },
        weave(gaits[0], 1), weave(gaits[1], 1.25),
    ].map((p) => ({ ...p, bones: p.bones.filter((b) => b.bone in of) }));
    return {
        bones: skinBones.map(([name, p], i) => ({ name, at: p, parent: hangs[i] })), legs, gaits, poses, sink: 0.004 * S / 0.24, dip: 0.08 * S, pitchFollow: 1, rollFollow: 0.95, bodyEase: 9, accel: 2.5 * rs, headSteady: 0.5, headNod: 0,
        look: { bones: ['neck0', 'head'].filter((n) => n in of), share: [0.45, 0.55], maxYaw: 0.95, maxPitch: 0.5, ease: 4 },
        // (A tail that is held is held by stiff springs: soft ones, each on the last, take up a halting pace and whip its tip about.)
        springs: tails.slice(1).map((n) => ({ bone: n, ...(kind.trails ? { stiffness: 2200, damping: 60 } : { stiffness: 260, damping: 15 }) })), twitches: [],
    };
}
