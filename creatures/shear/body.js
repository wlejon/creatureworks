// The shear: an invented high-altitude flier (~72 kg) living on narrow bare rock pillars above the clouds. Life size.
// Lean, narrow-tracked and deep-keeled for both strong wing-beats and effortless soaring: a sculpted aerodynamic wedge-helm head
// with a swept ivory-edged cranial wind-crest flowing seamlessly from its nasal bridge and overhanging sun-visor brows, large
// glacier-gold eyes with thin sculpted lids, a blunt chiselled wind-snout with sculpted nasal channels, sleek swept acoustic
// ear-flanges, an articulated jaw with a clean tucked pleated signal throat-keel beneath it; a graceful proud S-arched neck;
// a deep aerodynamic V-keeled chest and tight alpine waist; four athletic, sinewy narrow-set rock-climbing legs ending in compact
// 3-toed padded crampon paws; long high-aspect soaring wings (SHEAR_WING, lib/look/wing.js) that fold sleekly high along its upper
// flanks; and a long slender counterbalancing tail ending in an aerodynamic vertical rudder vane.
import { frameOf } from "/lib/nature/beast.js";
import { drawn, horn } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";

const tail = [[0, 0.94, -0.66], [0, 0.85, -0.88], [0, 0.76, -1.10], [0, 0.68, -1.32], [0, 0.61, -1.54]], END = [0, 0.56, -1.80];

export const SHEAR = frameOf({
    spine: [
        ['pelvis', [0, 0.95, -0.44], -1], ['loin', [0, 1.03, -0.14], 0], ['chest', [0, 1.06, 0.18], 1],
        ['neck0', [0, 1.09, 0.44], 2], ['neck1', [0, 1.25, 0.57], 3], ['neck2', [0, 1.40, 0.65], 4], ['head', [0, 1.48, 0.74], 5],
        ['jaw', [0, 1.415, 0.77], 6],
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 7 + i : 0]),
        ['ear+', [0.062, 1.485, 0.705], 6], ['ear-', [-0.062, 1.485, 0.705], 6],
    ],
    // Narrow alpine stance (~0.32 m track) for ledges hardly wider than itself; athletic load-bearing limb proportions.
    fore: [[0.15, 0.96, 0.31], [0.168, 0.65, 0.185], [0.16, 0.33, 0.255], [0.16, 0.06, 0.29], [0.16, 0, 0.425]],
    hind: [[0.14, 0.93, -0.44], [0.18, 0.61, -0.27], [0.16, 0.31, -0.505], [0.16, 0.06, -0.455], [0.16, 0, -0.32]],
    neck: {},
});

const AT = ([z, y]) => [0, y, z];
export const SHEAR_MOUTH = mouth({
    at: AT, K: 1,
    line: [[1.015, 1.408], [0.950, 1.407], [0.875, 1.412], [0.815, 1.420]],
    hinge: [0.77, 1.415], wide: 0.12, gap: 0.0058, meets: true,   // (the cut is still deeper than a cell of its clay where it comes out of its cheeks, or strands are left across its mouth)
});

/** High-aspect soaring wing (~2.42 m half-span -> ~4.84 m full span). Shut, upper arm hugs upper flank smoothly (no high elbow pipes), wrist tucks beside shoulder, long hand/fingers sweep sleekly back clear of hips. */
export const SHEAR_WING = {
    carries: 'chest', shoulder: [0.140, 1.13, 0.22], root: [0.05, 1.05, 0.32], draws: 0.68, deep: 0.10,
    arm: [
        { long: 0.54, open: [0.86, 0.16, -0.18], shut: [0.15, -0.06, -0.98], when: [0, 0.6] },
        { long: 0.76, open: [0.93, 0.05, 0.27], shut: [0.04, 0.09, 0.99], when: [0.08, 0.75] },
        { long: 0.70, open: [0.97, -0.02, -0.08], shut: [0.05, -0.06, -0.99], when: [0.25, 0.95] },
        { long: 0.64, open: [0.89, -0.05, -0.36], shut: [0.03, -0.17, -0.98], when: [0.35, 1] },
    ],
    fingers: [
        { long: 1.18, open: [0.82, -0.05, -0.57], shut: [0.03, -0.11, -0.99], when: [0.3, 0.97] },
        { long: 0.96, open: [0.46, -0.07, -0.88], shut: [0.02, -0.16, -0.98], when: [0.29, 0.93] },
        { long: 0.72, open: [0.08, -0.08, -0.99], shut: [0.00, -0.21, -0.97], when: [0.28, 0.9] },
    ],
    flank: [
        [['chest'], [0.152, 1.08, 0.14]],
        [['loin'], [0.132, 1.01, -0.14]],
        [['pelvis'], [0.132, 0.95, -0.38]],
        [['pelvis'], [0.138, 0.88, -0.50]],
    ],
    front: ['neck0', [0.112, 1.10, 0.40]],
    // Storm-slate furred arms (claw.w: 1), dark basalt wing-base opening into translucent glacier-ivory & sunlit amber-gold soaring sails with fine dark veins and ivory edge.
    look: {
        dark: [0.022, 0.026, 0.036, 0], pale: [0.22, 0.16, 0.095, 0],
        vein: [0.014, 0.015, 0.022, 0.65], edge: [0.56, 0.49, 0.36, 0.78],
        arm: [0.014, 0.017, 0.025, 0], limb: [0.036, 0.041, 0.052, 0],
        claw: [0.34, 0.30, 0.23, 1],
        glow: [0.54, 0.37, 0.16, 0.84],
        see: [1.45, 1.15, 0, 0],
    },
    thick: {
        upper: [0.048, 0.058, 0.048, 0.036, 0.030],
        fore: [0.030, 0.036, 0.024, 0.020],
        hand: [0.020, 0.016, 0.017, 0.013, 0.009, 0.003],
        finger: [0.012, 0.008, 0.003],
        thumb: [0.009, 0.008, 0.0055, 0.001],
    },
};

/** Where its eyes are: large pale glacier-gold eyes set forward-and-outward under crisp overhanging brow visors. */
export const EYE = { at: [0.0505, 1.472, 0.822], r: 0.0235, way: [0.68, 0.02, 0.73] };

/** Compact 3-toed alpine crampon paws: two strong forward pincer toes + outer stabilizing toe. */
const TOES = [[-0.46, 0.84], [0.0, 1.04], [0.46, 0.84]];
const toeAt = (leg, [ang, len], u, y) => {
    const A = leg.at[3], s = leg.side, a = ang + 0.05 * s, r = (leg.fore ? 0.125 : 0.118) * len;
    return [A[0] + u * r * Math.sin(a), y, A[2] + u * r * Math.cos(a)];
};

export function shearParts() {
    const p = [], of = SHEAR.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone] ?? 0, a, b, ra, rb, melt: 0.018, ...more });

    // --- Trunk and proud S-arched neck: [z, top, bottom, half width].
    // Streamlined deep chest tapering smoothly to a tucked alpine waist; neck curves upright and proud into a crisp occipital nape.
    const S = drawn([
        [-0.68, 0.99, 0.84, 0.068], [-0.56, 1.08, 0.80, 0.122], [-0.40, 1.13, 0.80, 0.140],
        [-0.22, 1.14, 0.83, 0.120], [-0.04, 1.16, 0.80, 0.132], [0.16, 1.21, 0.73, 0.162],
        [0.34, 1.21, 0.74, 0.152], [0.46, 1.21, 0.86, 0.115], [0.55, 1.30, 1.07, 0.086],
        [0.62, 1.41, 1.25, 0.072], [0.68, 1.49, 1.36, 0.064], [0.75, 1.52, 1.41, 0.062],
    ], 90);
    for (let i = 0; i + 1 < S.length; i++) {
        const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2;
        add(z < -0.26 ? 'pelvis' : z < 0.02 ? 'loin' : z < 0.42 ? 'chest' : z < 0.54 ? 'neck0' : z < 0.65 ? 'neck1' : 'neck2',
            at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]),
            { flat: S[i][3] / r(S[i]), flatb: S[i + 1][3] / r(S[i + 1]), square: 0.14, run: 1, melt: 0.022 });
    }
    const hide = (z, round, out = 0) => {
        const i = Math.max(0, Math.min(S.length - 2, S.findIndex((s) => s[0] > z) - 1)), t = (z - S[i][0]) / (S[i + 1][0] - S[i][0]);
        const [, a, b, w] = S[i].map((v, j) => v + t * (S[i + 1][j] - v));
        return [(w + out) * Math.sin(round), (a + b) / 2 + ((a - b) / 2 + out) * Math.cos(round), z];
    };

    // Smoothly integrated aerodynamic breastbone V-keel (broad enough to blend into chest pectorals, no pendulum drop).
    add('chest', [0, 0.88, 0.42], [0, 0.74, 0.24], 0.068, 0.062, { flat: 1.05, flatb: 0.92, mid: 0.07, melt: 0.034 });
    add('chest', [0, 0.74, 0.24], [0, 0.79, 0.02], 0.060, 0.038, { flat: 0.92, flatb: 0.85, melt: 0.03 });

    // --- HEAD (half the work): sleek, fierce, wind-cutting wedge-helm skull — low streamlined forehead running
    // continuously from the chiselled snout tip up into the swept cranial wind-crest and sharp sun-visor brows.
    // Cranium & occipital vault (sleeker, lower, less baby-domed).
    add('head', [0, 1.472, 0.71], [0, 1.474, 0.825], 0.056, 0.054, { flat: 1.14, flatb: 1.16, melt: 0.022 });
    // Chiselled aerodynamic wedge-snout (sleek straight upper profile flowing into the brow).
    add('head', [0, 1.456, 0.825], [0, 1.434, 0.955], 0.046, 0.028, { flat: 0.96, flatb: 0.90, square: 0.24, run: 5, melt: 0.014 });
    add('head', [0, 1.434, 0.955], [0, 1.422, 1.015], 0.027, 0.015, { flat: 0.88, flatb: 0.78, square: 0.26, melt: 0.007 });
    // Crisp continuous nasal bridge flowing cleanly from snout tip up into the swept wind-crest (no forehead hump).
    add('head', [0, 1.434, 1.000], [0, 1.496, 0.855], 0.014, 0.024, { flat: 0.85, flatb: 1.18, melt: 0.012 });
    // Swept sculptural cranial wind-crest: sleek aerodynamic blade rising from the brow-bridge and sweeping back past the occiput.
    const CREST = drawn([
        [0.895, 1.498, 0.018, 0.028], [0.825, 1.524, 0.024, 0.036], [0.745, 1.552, 0.026, 0.028],
        [0.655, 1.580, 0.022, 0.018], [0.565, 1.602, 0.014, 0.010], [0.495, 1.612, 0.006, 0.004],
    ], 22);
    for (let i = 0; i + 1 < CREST.length; i++) {
        const [a, b] = [CREST[i], CREST[i + 1]];
        add('head', [0, a[1], a[0]], [0, b[1], b[0]], a[2], b[2], { flat: a[3] / a[2], flatb: b[3] / b[2], square: 0.18, melt: i < 8 ? 0.016 : 0.007 });
    }
    // Lower jaw: full up to the lip line so the mouth shuts in a crisp closed seam without a dark mid-jaw gap.
    add('jaw', [0, 1.403, 0.775], [0, 1.392, 0.900], 0.036, 0.028, { flat: 1.5, flatb: 1.32, square: 0.20, melt: 0.009 });
    add('jaw', [0, 1.392, 0.900], [0, 1.395, 1.000], 0.028, 0.016, { flat: 1.06, flatb: 0.86, square: 0.22, melt: 0.006 });
    // Sleek tucked pleated gular resonance keel running cleanly from beneath the mid-jaw into the upper throat.
    add('jaw', [0, 1.388, 0.905], [0, 1.368, 0.815], 0.017, 0.028, { flat: 0.68, melt: 0.015 });
    add('head', [0, 1.368, 0.815], [0, 1.350, 0.720], 0.028, 0.034, { flat: 0.65, melt: 0.018 });
    add('neck2', [0, 1.348, 0.720], [0, 1.275, 0.635], 0.034, 0.028, { flat: 0.72, melt: 0.020 });
    // Mouth cut (articulates lower jaw via SHEAR_MOUTH.hang).
    p.push(...SHEAR_MOUTH.cuts);

    // --- Tail: long slender whip-supple counterbalance ending in an asymmetric swept vertical rudder vane.
    const T = drawn([
        [-0.60, 0.96, 0.084, 0.066], [-0.74, 0.90, 0.060, 0.048], [-0.92, 0.82, 0.042, 0.034],
        [-1.12, 0.75, 0.031, 0.025], [-1.32, 0.68, 0.025, 0.020], [-1.46, 0.64, 0.038, 0.013],
        [-1.60, 0.61, 0.066, 0.010], [-1.72, 0.58, 0.046, 0.007], [END[2], END[1], 0.010, 0.004],
    ], 36);
    for (let i = 0; i + 1 < T.length; i++) {
        const [a, b] = [T[i], T[i + 1]], z = (a[0] + b[0]) / 2, k = Math.max(0, tail.findLastIndex((v) => v[2] >= z));
        add(`tail${k || ''}`, [0, a[1], a[0]], [0, b[1], b[0]], a[2], b[2], { flat: a[3] / a[2], flatb: b[3] / b[2], run: 2, melt: i < 5 ? 0.028 : 0.006 });
    }

    // --- Bilateral anatomy: head sculpture, smooth neck/shoulder transition, ribs, athletic limbs & crampon paws.
    for (const [s, l] of [[1, 0], [-1, 2]]) {
        const m = (x, y, z) => [s * x, y, z], F = SHEAR.legs[l + 1].at, H = SHEAR.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;

        // Head: prominent sweeping sun-visor brow arches (casting crisp shade over the eye!), sculpted zygomatic cheekbone,
        // clean masseter muscle, flared upper nostril cowl (crisp dark slit painted in shear.bk).
        add('head', m(0.024, 1.498, 0.875), m(0.072, 1.500, 0.808), 0.016, 0.017, { flat: 1.45, melt: 0.010 });        // sharp overhanging sun-visor brow
        add('head', m(0.072, 1.500, 0.808), m(0.056, 1.510, 0.720), 0.016, 0.014, { flat: 1.30, melt: 0.012 });        // brow sweeping back into crest flank
        add('head', m(0.064, 1.446, 0.785), m(0.044, 1.440, 0.862), 0.017, 0.013, { melt: 0.011 });                    // zygomatic cheek arch under eye
        add('head', m(0.048, 1.428, 0.745), m(0.050, 1.416, 0.805), 0.030, 0.022, { melt: 0.013 });                    // masseter jaw muscle
        add('head', m(0.016, 1.444, 0.955), m(0.025, 1.455, 0.905), 0.011, 0.013, { melt: 0.009 });                    // sculpted flared nostril cowl/ridge
        add('head', m(0.046, 1.472, 0.712), m(0.058, 1.474, 0.698), 0.014, 0.012, { melt: 0.011 });                    // sleek ear-flange base
        // Hollow orbital socket for the large glacier-gold eye (thin lids laid on cleanly below).
        const E = (out, along, up) => m(EYE.at[0] + EYE.way[0] * out - EYE.way[2] * along, EYE.at[1] + up, EYE.at[2] + EYE.way[2] * out + EYE.way[0] * along);
        add('head', E(0.025, 0, 0), E(0.035, 0, 0), 0.015, 0.019, { cut: true, melt: 0.010 });

        // Neck: sleek, smoothly blended strap muscles (no lumpy ridges on the upper shoulder!).
        add('neck1', m(0.042, 1.40, 0.65), m(0.095, 1.15, 0.34), 0.036, 0.044, { melt: 0.028 });
        add('neck0', m(0.052, 1.24, 0.56), m(0.105, 0.94, 0.38), 0.034, 0.046, { melt: 0.024 });

        // Back & flanks: epaxial dorsal muscles, subtle lean athletic ribs, flank skin fold to stifle.
        for (const [bone, z0, z1, r0, r1] of [['pelvis', -0.58, -0.36, 0.016, 0.028], ['loin', -0.36, -0.06, 0.028, 0.032], ['chest', -0.06, 0.22, 0.032, 0.020]])
            add(bone, m(...hide(z0, 0.44, -0.55 * r0)), m(...hide(z1, 0.44, -0.55 * r1)), r0, r1, { run: s > 0 ? 3 : 4, melt: 0.022 });
        for (let i = 0; i < 6; i++) {
            const A = [0.78, 1.14, 1.5, 1.88, 2.22].map((a, k) => m(...hide(0.10 - 0.055 * i - 0.034 * Math.sin(k / 4 * Math.PI) + 0.008 * k, a, -0.008)));
            for (let k = 0; k < 4; k++) add(i < 3 ? 'chest' : 'loin', A[k], A[k + 1], [0.005, 0.0095, 0.010, 0.008][k], [0.0095, 0.010, 0.008, 0.004][k], { melt: 0.022, run: 10 + i + (s > 0 ? 0 : 10) });
        }

        // Foreleg: smooth sloping shoulder blade, pectoral sweep, athletic deltoid & triceps, sinewy forearm & cannon.
        add('chest', m(0.095, 1.16, 0.14), m(0.145, 0.96, 0.31), 0.056, 0.068, { flat: 0.68, melt: 0.030 });
        add('chest', m(0.055, 0.85, 0.40), m(0.140, 0.84, 0.29), 0.060, 0.050, { mid: 0.064, melt: 0.026 });
        add(f(0), F[0], F[1], 0.065, 0.044, { melt: 0.024 });
        add(f(0), m(0.148, 0.98, 0.32), m(0.180, 0.76, 0.245), 0.055, 0.034, { mid: 0.060, melt: 0.016 });            // deltoid
        add(f(0), m(0.138, 0.97, 0.18), m(0.174, 0.67, 0.155), 0.058, 0.032, { mid: 0.070, flat: 0.76, melt: 0.018 }); // triceps to elbow
        add(f(0), m(0.172, 0.655, 0.152), m(0.170, 0.625, 0.162), 0.024, 0.023, { melt: 0.012 });                     // olecranon elbow
        add(f(1), F[1], F[2], 0.040, 0.025, { melt: 0.016 });
        add(f(1), m(0.178, 0.66, 0.220), m(0.165, 0.39, 0.265), 0.036, 0.018, { mid: 0.043, melt: 0.011 });           // forearm extensor
        add(f(1), m(0.160, 0.63, 0.175), m(0.156, 0.39, 0.225), 0.034, 0.017, { mid: 0.040, melt: 0.011 });           // forearm flexor
        add(f(1), m(0.176, 0.34, 0.258), m(0.144, 0.34, 0.258), 0.022, 0.022, { melt: 0.012 });                       // crisp carpus/wrist
        add(f(2), F[2], F[3], 0.025, 0.023, { flat: 0.95, melt: 0.012 });                                             // athletic fore cannon
        add(f(2), m(0.160, 0.30, 0.228), m(0.160, 0.09, 0.262), 0.013, 0.011, { melt: 0.008 });                       // flexor tendon

        // Hindleg: sculpted hip point, springy alpine haunch & thigh, patella, lean gaskin, Achilles tendon to sharp hock, sinewy cannon.
        add('pelvis', m(0.095, 1.07, -0.32), m(0.125, 1.02, -0.38), 0.034, 0.034, { melt: 0.028 });
        add('pelvis', m(0.075, 1.04, -0.44), m(0.140, 0.88, -0.52), 0.074, 0.078, { mid: 0.088, melt: 0.022 });
        add(h(0), H[0], H[1], 0.074, 0.046, { melt: 0.024 });
        add(h(0), m(0.142, 0.95, -0.37), m(0.186, 0.65, -0.25), 0.072, 0.040, { mid: 0.084, flat: 0.76, melt: 0.015 }); // quadriceps
        add(h(0), m(0.130, 0.92, -0.56), m(0.178, 0.60, -0.37), 0.066, 0.035, { mid: 0.074, flat: 0.74, melt: 0.014 }); // biceps femoris
        add(h(0), m(0.184, 0.625, -0.238), m(0.184, 0.595, -0.246), 0.027, 0.025, { melt: 0.012 });                     // patella
        add(h(0), m(0.100, 0.84, -0.20), m(0.166, 0.67, -0.27), 0.032, 0.028, { flat: 0.52, melt: 0.028 });             // flank skin fold
        add(h(1), H[1], H[2], 0.042, 0.024, { melt: 0.015 });
        add(h(1), m(0.180, 0.61, -0.335), m(0.164, 0.42, -0.46), 0.038, 0.018, { mid: 0.050, melt: 0.011 });            // gastrocnemius calf
        add(h(1), m(0.164, 0.45, -0.455), m(0.160, 0.33, -0.545), 0.015, 0.019, { melt: 0.008 });                       // Achilles tendon & calcaneus
        add(h(2), H[2], H[3], 0.025, 0.023, { flat: 0.95, melt: 0.012 });                                               // athletic hind cannon
        add(h(2), m(0.160, 0.28, -0.525), m(0.160, 0.09, -0.48), 0.012, 0.011, { melt: 0.008 });                        // rear tendon

        // Compact 3-toed alpine rock-gripping paws (thick rubbery sole heel pad + 3 knuckled toes for curved crampon claws).
        for (const leg of [SHEAR.legs[l + 1], SHEAR.legs[l]]) {
            const n = leg.fore ? f(3) : h(3), A = leg.at[3];
            add(n, [A[0], 0.058, A[2]], [A[0], 0.030, A[2] + 0.024], 0.025, 0.023, { flat: 1.18, melt: 0.01 });
            add(n, [A[0], 0.024, A[2] - 0.008], [A[0], 0.018, A[2] - 0.045], 0.021, 0.015, { flat: 1.25, melt: 0.008 }); // rear rock-grip heel pad
            for (const t of TOES) {
                add(n, toeAt(leg, t, 0.05, 0.040), toeAt(leg, t, 0.56, 0.036), 0.017, 0.014, { melt: 0.007 });
                add(n, toeAt(leg, t, 0.56, 0.036), toeAt(leg, t, 0.95, 0.020), 0.014, 0.012, { melt: 0.005 });
                add(n, toeAt(leg, t, 0.30, 0.018), toeAt(leg, t, 0.68, 0.015), 0.014, 0.011, { melt: 0.006 });          // toe grip pad
            }
        }
    }
    return p;
}

const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Sculpted thin eyelids sunk neatly under the brow visor: almond aperture, heavier shaded upper lid, dark dull slate skin. */
function lids({ sheet, vertex }, s) {
    const L = unit([EYE.way[0] * s, 0.05, EYE.way[2]]), tilt = 0.14;
    const f = unit(cross([0, 1, 0], L)).map((v) => v * s), u = unit(cross(L, f)).map((v) => v * s);
    const R = f.map((v, k) => v * Math.cos(tilt) - u[k] * Math.sin(tilt)), U = u.map((v, k) => v * Math.cos(tilt) + f[k] * Math.sin(tilt));
    const N = 36, V = 12, C = [EYE.at[0] * s, EYE.at[1], EYE.at[2]];
    for (const up of [1, -1]) sheet(Array.from({ length: V + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => {
        const a = (2 * i / N - 1) * 1.9;
        const edge = (up > 0 ? 0.34 : 0.48) * (Math.abs(a) < 1.15 ? Math.cos(a / 1.15 * Math.PI / 2) ** 0.85 : 0);
        const t = Math.max(0, j - 1) / (V - 1), e = up * (edge + (1.5 - edge) * t);
        const r = EYE.r * (j === 0 ? 0.985 : 1.05 + 0.045 * Math.sin(Math.PI * Math.min(1, 2 * t)) - 0.1 * Math.max(0, t - 0.5));
        const n = L.map((v, k) => v * Math.cos(a) * Math.cos(e) + R[k] * Math.sin(a) * Math.cos(e) + U[k] * Math.sin(e));
        return vertex(n.map((v, k) => C[k] + v * r), j ? n : n.map((v, k) => v * 0.4 - up * U[k] * 0.9), j < 2 ? [0.008, 0.009, 0.011] : [0.014, 0.017, 0.022], 0, SHEAR.of.head);
    })), (s > 0) !== (up > 0));
}

export const shearOpts = {
    melt: 0.014, share: 0.05,
    more: (tools) => {
        const { ball } = tools, ear = pinna(tools, SHEAR);
        for (const s of [-1, 1]) {
            ball([EYE.at[0] * s, EYE.at[1], EYE.at[2]], [EYE.r, EYE.r, EYE.r], [0, 0, 0]);
            lids(tools, s);
            // Sleek swept-back aerodynamic acoustic ear-flanges tucked closely along the skull, tipped pale frost-ivory to echo the cranial crest.
            ear({
                side: s, way: [0.22 * s, 0.30, -0.93], wide: [0.28 * s, 0.92, 0.25],
                long: 0.115, half: 0.026, cup: 0.016, point: 0.65,
                inner: (u) => [0.035 + 0.32 * u * u, 0.032 + 0.30 * u * u, 0.034 + 0.26 * u * u],
                outer: (t) => [0.016 + 0.34 * t * t, 0.020 + 0.32 * t * t, 0.028 + 0.27 * t * t],
            });
        }
        // Curved dark alpine crampon claws with pale worn rock-tips on all 3 toes of every foot.
        for (const leg of SHEAR.legs) {
            const bone = leg.bone + 3;
            for (const t of TOES) {
                const p0 = toeAt(leg, t, 0.86, 0.020), p1 = toeAt(leg, t, 1.12, 0.022), p2 = toeAt(leg, t, 1.32, 0.003);
                horn(tools, [p0, p1, p2], 0.0092, {
                    bone, flat: 0.72, sharp: 0.75, U: 10, V: 8,
                    color: (u) => [0.018 + 0.14 * u * u, 0.017 + 0.13 * u * u, 0.020 + 0.11 * u * u],
                });
            }
        }
    },
};
export const make = (cell =0.0125, real = false) => ({ ...SHEAR_MOUTH.hang({ frame: SHEAR, ...skinned(SHEAR, shearParts(), { ...shearOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SHEAR_MOUTH, mid: -0.06, tips: {}, look: [0.85, -0.06] });
