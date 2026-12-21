// rig.js — what the engine's creature rig (bro.creature, bro/docs/creature-api.js) is told of
// one of ours on four legs: its skin's own bones and how they hang, its legs, its gaits, the
// poses it takes and goes through as it goes, its gaze, and what swings after it.
//   rigOf(bones, kind) -> { bones, legs, gaits, poses, look, twitches, springs, dip, ... }
// bones: the skin's own, [[name, [x, y, z]]...] as it was made (+z its way, +x its left, its feet on 0).
// kind: what its kind says of how it goes (kinds.js): stride, neck, run, swish, tail.
// Legs are leg0 left hind, leg1 left fore, leg2 right hind, leg3 right fore, each of four
// bones down to the foot (leg0.0 .. leg0.3).

const NECK = ['neck0', 'neck1', 'neck2', 'head'];
const ROCK_LATE = 0.37;

/** Which bone each hangs from, by its name: the spine from the pelvis, a leg from the hips or the chest, what is on the head from the head. */
export function hangOf(bones) {
    const of = Object.fromEntries(bones.map(([name], i) => [name, i])), at = (n) => bones[of[n]][1];
    const middle = of.pelvis !== undefined && of.chest !== undefined ? (at('pelvis')[2] + at('chest')[2]) / 2 : 0;
    return bones.map(([name]) => {
        let m;
        if (name === 'pelvis') return -1;
        if (name === 'loin') return of.pelvis;
        if (name === 'chest') return of.loin ?? of.pelvis;
        if ((m = /^neck(\d+)$/.exec(name))) return +m[1] ? of[`neck${m[1] - 1}`] : of.chest;
        if (name === 'head') return of[NECK.slice(0, 3).filter((n) => n in of).pop()] ?? of.chest;
        if (name === 'tail') return of.pelvis;
        if ((m = /^tail(\d+)$/.exec(name))) return of[+m[1] === 1 ? 'tail' : `tail${m[1] - 1}`];
        if ((m = /^leg(\d+)\.(\d+)$/.exec(name))) return +m[2] ? of[`leg${m[1]}.${m[2] - 1}`] : at(name)[2] < middle ? of.pelvis : of.chest;
        if (/^(ear|jaw|brow|lid|eye|horn|antler)/.test(name)) return of.head;
        throw new Error(`rig: no way known to hang the bone "${name}"`);
    });
}

/** The walking roll and swing of a four-legged trunk: a pose on the walk's cycle. */
function amble(walk, turn, k = 1, headSway = 0.1) {
    const d = walk.duty, p = walk.phases;
    const mid = (l) => Math.PI / 2 - 2 * Math.PI * (d / 2 - p[l]), down = (l) => Math.PI / 2 + 2 * Math.PI * p[l];
    // (Its hips roll some 4.5 degrees each way, as a horse's pelvis is measured to walking.)
    const roll = [0.08 * k, 0.055 * k], yaw = [0.055 * k, 0.04 * k];
    const hips = { swing: [0, -yaw[0], roll[0]], phase: [0, down(0), mid(0)] };
    const shoulders = { swing: [0, -yaw[1], roll[1]], phase: [0, down(1), mid(1)] };
    const less = (s, f) => ({ swing: s.swing.map((v) => -f * v), phase: s.phase });
    return { name: 'amble', follow: { gait: 'walk' }, ease: 4, clock: 'cycle', rate: 1, bones: [
        turn('pelvis', [0, 0, 0], hips),
        turn('chest', [0, 0, 0], shoulders), turn('chest', [0, 0, 0], less(hips, 1)),
        // (Its neck and head take back so much of its shoulders' turn: it looks steadily ahead.)
        turn('neck0', [0, 0, 0], less(shoulders, (2 / 3) * (1 - headSway))), turn('head', [0, 0, 0], less(shoulders, (1 / 3) * (1 - headSway))),
    ] };
}

export function rigOf(skinBones, kind) {
    const hangs = hangOf(skinBones), of = Object.fromEntries(skinBones.map(([n], i) => [n, i])), at = skinBones.map(([, p]) => p);
    const bones = skinBones.map(([name, p], i) => ({ name, at: p, parent: hangs[i] }));
    const S = kind.stride, run = { back: 3, ...kind.run }, { up, down, drop } = kind.neck;
    const turn = (bone, rot, more = {}) => ({ bone, rot, ...more });
    const legs = [0, 1, 2, 3].map((l) => {
        const fore = l % 2 === 1;
        return { bones: [0, 1, 2, 3].map((k) => of[`leg${l}.${k}`]), lean: fore ? 1 : 0.8, fold: fore ? 1 : -0.35, slide: (fore ? 0.07 : 0.04) * S, out: fore ? 0 : 0.03 * S };
    });
    if (legs.some((g) => g.bones.includes(undefined))) throw new Error('rig: a leg is not leg<n>.0 .. leg<n>.3');
    // Walking, a hind and then the fore of its side; trotting, crosswise pairs; galloping, hinds, fores, then its flight.
    const gaits = [
        { name: 'walk', speed: 0, duty: 0.66, phases: [0, 0.75, 0.5, 0.25], lift: 0.07, fold: 0.75, bob: 0.015, stride: [0.9, 0.25] },
        { name: 'trot', from: 1.6, speed: 2.4, duty: 0.34, phases: [0, 0.54, 0.5, 0.04], lift: 0.2, fold: 0.7, bob: 0.05, stride: [0.6, 0.32] },
        { name: 'gallop', from: 3.2, speed: 4.2, duty: 0.33, phases: [0, 0.65, 0.1, 0.8], lift: 0.2, fold: 0.8, bob: 0.045, stride: [0.6, 0.3] },
    // (Its size scales how far it reaches, how high it lifts its feet and how it bobs: a fox lifting a horse's 20 cm folded
    // its legs flat every step.)
    // (And the speeds it changes gait at, as the root of its size against the horse's these were set for (1.35): gaits
    // change at the same v^2 / (g h). At a horse's 1.6 m/s a fox still walked, its swings 0.13 s, and with weight fell.)
    ].map((g) => {
        const own = kind.gaits?.[g.name] ?? {}, rs = Math.sqrt(S / 1.35);
        return { ...g, speed: g.speed * rs, ...(g.from !== undefined ? { from: g.from * rs } : {}), bob: g.bob * S, lift: g.lift * S, stride: g.stride.map((v) => v * S), ...own, ...(own.stride ? { stride: own.stride.map((v) => v * S) } : {}) };
    });
    const walk = gaits[0];
    const neckBones = NECK.filter((n) => n in of);
    const P = at[of.pelvis], L = at[of.loin], C = at[of.chest];
    const bend = P && L && C ? Math.atan2(C[1] - L[1], C[2] - L[2]) - Math.atan2(L[1] - P[1], L[2] - P[2]) : 0, unbend = 0.8 * Math.min(0, bend);
    const poses = [
        // Its head up, and its breath.
        { name: 'stand', weight: 1, ease: 0, rate: 1.9 / (2 * Math.PI), bones: NECK.map((b, i) => turn(b, [up[i], 0, 0])) },
        // Its lips in the grass, its neck let down between its shoulders, its ears laid back; it crops.
        { name: 'graze', ease: 1.6, rate: 2.3 / (2 * Math.PI), bones: [
            ...NECK.map((b, i) => turn(b, [down[i] - up[i], 0, 0], !i && drop ? { offset: [0, drop[0], drop[1]] } : {})),
            turn('pelvis', [0.01, 0, 0], { offset: [0, -0.015, 0] }), turn('loin', [0.01, 0, 0]), turn('chest', [0.02, 0, 0]),
            turn('ear+', [0, -0.2, 0]), turn('ear-', [0, 0.2, 0]), turn('head', [0, 0, 0], { swing: [0.07, 0, 0] }),
        ] },
        { name: 'sway', ease: 1.6, rate: 0.05, bones: [turn('neck0', [0, 0, 0], { swing: [0, 0.12, 0] }), turn('neck1', [0, 0, 0], { swing: [0, 0.1, 0] }), turn('head', [0, 0, 0], { swing: [0, 0.15, 0], phase: [0, 1.3, 0] })] },
        // Head high and ears forward: it has heard something.
        { name: 'alert', ease: 5, bones: [turn('neck0', [-0.18, 0, 0]), turn('neck1', [-0.08, 0, 0]), turn('head', [0.12, 0, 0]), turn('ear+', [-0.25, 0.25, 0]), turn('ear-', [-0.25, -0.25, 0])] },
        // At a trot its neck goes out and its nose up; galloping, out and lower still, its nose reaching on.
        { name: 'trot', follow: { gait: 'trot' }, ease: 4, bones: [turn('neck0', [0.2, 0, 0]), turn('head', [-0.25, 0, 0])] },
        { name: 'reach', follow: { gait: 'gallop' }, ease: 3, bones: [turn('neck0', [0.3 * (run.reach ?? 1), 0, 0]), turn('neck1', [0.05 * (run.reach ?? 1), 0, 0]), turn('head', [-0.3 * (run.reach ?? 1) - (run.nose ?? 0), 0, 0])] },
        { name: 'jog', follow: { gait: 'trot' }, ease: 4, clock: 'cycle', rate: 2, bones: [turn('neck0', [0, 0, 0], { swing: [0.025, 0, 0], phase: [0.8, 0, 0] }), turn('head', [0, 0, 0], { swing: [-0.02, 0, 0], phase: [0.8, 0, 0] })] },
        // Walking, its head nods with its steps: down as each fore foot takes its weight.
        { name: 'nod', follow: { gait: 'walk' }, ease: 4, clock: 'cycle', rate: 2, bones: [turn('neck0', [0, 0, 0], { swing: [0.09, 0, 0], phase: [1, 0, 0] }), turn('neck2', [0, 0, 0], { swing: [0.03, 0, 0], phase: [1, 0, 0] }), turn('head', [0, 0, 0], { swing: [-0.1, 0, 0], phase: [1, 0, 0] })] },
        // Galloping, it rocks: nose down onto its fores, up as its hinds drive; its back bends with it and its neck pumps.
        { name: 'rock', follow: { gait: 'gallop', speed: 9 * Math.sqrt(S) }, ease: 4, clock: 'cycle', rate: 1, bones: [
            turn('pelvis', [0, 0, 0], { swing: [0.025 * run.back, 0, 0], phase: [-1.26 - ROCK_LATE, 0, 0] }),
            turn('loin', [0, 0, 0], { swing: [-0.05 * run.back, 0, 0], phase: [-1.26 - ROCK_LATE, 0, 0] }),
            turn('chest', [0, 0, 0], { swing: [-0.03 * run.back, 0, 0], phase: [-0.6 - ROCK_LATE, 0, 0] }),
            turn('neck0', [0, 0, 0], { swing: [0.025 * (run.back - 1), 0, 0], phase: [-1.26 - ROCK_LATE, 0, 0] }),
            turn('neck0', [0, 0, 0], { swing: [0.03 * (run.back - 1), 0, 0], phase: [-0.6 - ROCK_LATE, 0, 0] }),
            turn('neck0', [0, 0, 0], { swing: [run.pump ?? 0.2, 0, 0], phase: [0.97, 0, 0] }),
            turn('tail', [0, 0, 0], { swing: [-0.02 * run.back, 0, 0], phase: [-1.26 - ROCK_LATE, 0, 0] }),
            turn('loin', [unbend, 0, 0]), turn('neck0', [-unbend, 0, 0]),
        ] },
        { name: 'pump', follow: { gait: 'gallop' }, ease: 4, clock: 'cycle', rate: 1, bones: [
            turn('neck0', [0, 0, 0], { swing: [0.045, 0, 0], phase: [-1.7 - ROCK_LATE, 0, 0] }),
            turn('neck1', [0, 0, 0], { swing: [0.015, 0, 0], phase: [-1.7 - ROCK_LATE, 0, 0] }),
            turn('head', [0, 0, 0], { swing: [-0.06, 0, 0], phase: [-1.7 - ROCK_LATE, 0, 0] }),
        ] },
        ...(run.tail ? [{ name: 'carry', follow: { speed: 4 }, ease: 3, bones: run.tail.map((r, i) => turn(i ? `tail${i}` : 'tail', [r, 0, 0])) }] : []),
        amble(walk, turn, kind.amble ?? 1, kind.headSway ?? 0.1),
        // Calling, it stretches its neck out and lays its head back.
        { name: 'call', ease: 3.5, bones: [turn('neck0', [0.3, 0, 0]), turn('head', [-0.75, 0, 0])] },
    ].map((p) => ({ ...p, bones: p.bones.filter((b) => b.bone in of) }));
    const tails = skinBones.filter(([n]) => /^tail\d*$/.test(n)).map(([n]) => n), last = tails[tails.length - 1], T = kind.tail ?? {};
    return {
        bones, legs, gaits, poses,
        dip: 0.1 * S, pitchGyration: run.gyration ?? 0.7, foreLoad: run.fore ?? 0.58, headSteady: 0.8, headNod: kind.headNod ?? 0.2,
        look: { bones: neckBones, share: [0.25, 0.3, 0.25, 0.2].slice(0, neckBones.length), maxYaw: 1.3, ease: 3 },
        twitches: [
            { bone: 'ear+', amp: [0.2, 0.9, 0], seed: 0 },
            { bone: 'ear-', amp: [0.2, -0.9, 0], seed: 2 },
            { bone: 'tail', amp: kind.swish ?? [-0.6, 1.2, 0], seed: 4 },
        ].filter((t) => t.bone in of),
        springs: tails.map((n) => ({ bone: n, ...(n === last && T.tip ? { tip: T.tip } : {}), stiffness: T.stiffness ?? 70, damping: T.damping ?? 6, gravity: T.gravity ?? 0, drag: T.drag ?? 0 })),
    };
}
