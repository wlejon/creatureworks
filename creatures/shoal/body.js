// The shoal: an invented solitary four-legged wader of wide open tidal mudflats, as heavy as a small horse (~380 kg). Life size.
// Four long lean wading legs ending in broad flat four-toed webbed
// mud-shoes so it never sinks in soft silt; a deep chest and broad arched back armoured with smooth overlapping shell-grey dorsal
// shingles against predators from the sky; a long supple cantilevered neck; a wide flat slightly upturned crescent skimmer snout
// with an articulated jaw and pleated coral throat pouch beneath it; high-set hooded sky-watching eyes; and a laterally flattened
// balancing oar-tail.
import { frameOf } from "/lib/nature/beast.js";
import { drawn, horn } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { skinned, GREY } from "../../bodies/body.js";

const tail = [[0, 0.98, -0.84], [0, 0.88, -1.06], [0, 0.79, -1.28], [0, 0.72, -1.50], [0, 0.67, -1.70]], END = [0, 0.64, -1.86];
export const SHOAL = frameOf({
    spine: [
        ['pelvis', [0, 1.06, -0.58], -1], ['loin', [0, 1.15, -0.22], 0], ['chest', [0, 1.14, 0.18], 1],
        ['neck0', [0, 1.04, 0.54], 2], ['neck1', [0, 1.06, 0.80], 3], ['neck2', [0, 1.22, 1.02], 4], ['head', [0, 1.36, 1.16], 5],
        ['jaw', [0, 1.29, 1.22], 6],
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 7 + i : 0]),
    ],
    fore: [[0.20, 1.04, 0.34], [0.22, 0.72, 0.23], [0.20, 0.36, 0.28], [0.20, 0.055, 0.29], [0.20, 0.0, 0.45]],
    hind: [[0.18, 1.00, -0.56], [0.23, 0.68, -0.37], [0.20, 0.38, -0.62], [0.20, 0.055, -0.56], [0.20, 0.0, -0.40]],
    neck: {},
});

const AT = ([z, y]) => [0, y, z];
export const SHOAL_MOUTH = mouth({
    at: AT, K: 1,
    line: [[1.71, 1.226], [1.59, 1.216], [1.46, 1.230], [1.34, 1.262], [1.26, 1.286]],
    hinge: [1.22, 1.29], wide: 0.155, gap: 0.008, shut: 1.35,
});

/** Four splayed toes on each mud-shoe foot: [angle rad, length factor], plus a short rear heel prop. */
const TOES = [[-0.86, 0.85], [-0.27, 1.04], [0.27, 1.04], [0.86, 0.85]];
const toeAt = (leg, [ang, len], u, y) => {
    const A = leg.at[3], s = leg.side, a = ang + 0.05 * s, r = (leg.fore ? 0.185 : 0.18) * len;
    return [A[0] + u * r * Math.sin(a), y, A[2] + u * r * Math.cos(a)];
};

export function shoalParts() {
    const p = [], of = SHOAL.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra, rb, melt: 0.026, ...more });
    // Trunk and graceful low-sweeping cantilevered neck: [z, top, bottom, half width].
    const S = drawn([
        [-0.86, 1.09, 0.87, 0.105], [-0.72, 1.26, 0.85, 0.21], [-0.54, 1.38, 0.84, 0.275],
        [-0.30, 1.44, 0.82, 0.30], [-0.04, 1.47, 0.79, 0.315], [0.20, 1.46, 0.78, 0.295],
        [0.40, 1.35, 0.81, 0.235], [0.56, 1.20, 0.88, 0.165], [0.74, 1.15, 0.94, 0.125],
        [0.92, 1.22, 1.03, 0.102], [1.06, 1.34, 1.17, 0.092], [1.18, 1.42, 1.27, 0.092],
    ], 48);
    for (let i = 0; i + 1 < S.length; i++) {
        const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2;
        add(z < -0.34 ? 'pelvis' : z < 0.02 ? 'loin' : z < 0.44 ? 'chest' : z < 0.68 ? 'neck0' : z < 0.92 ? 'neck1' : 'neck2',
            at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: (S[i][3] / r(S[i]) + S[i + 1][3] / r(S[i + 1])) / 2, melt: 0.012 });
    }
    // Deep narrow breast keel for wading through shallow tidal water.
    add('chest', [0, 0.84, 0.46], [0, 0.80, 0.16], 0.08, 0.07, { flat: 0.85, melt: 0.03 });
    // Smooth streamlined arched dorsal carapace-crown over shoulders and back (no lumpy seams).
    const D = drawn([
        [0.42, 1.38, 0.032, 0.11], [0.24, 1.47, 0.044, 0.17], [0.02, 1.495, 0.046, 0.19],
        [-0.22, 1.47, 0.044, 0.18], [-0.46, 1.41, 0.038, 0.145], [-0.64, 1.31, 0.026, 0.09],
    ], 24);
    for (let i = 0; i + 1 < D.length; i++) {
        const [a, b] = [D[i], D[i + 1]], z = (a[0] + b[0]) / 2;
        add(z < -0.34 ? 'pelvis' : z < 0.02 ? 'loin' : 'chest', [0, a[1], a[0]], [0, b[1], b[0]], a[2], b[2], { flat: (a[3] / a[2] + b[3] / b[2]) / 2, melt: 0.014 });
    }
    // Laterally flattened oar/rudder tail: [z, y, half height, half width].
    const T = drawn([
        [-0.78, 1.00, 0.102, 0.072], [-0.94, 0.93, 0.085, 0.052], [-1.12, 0.86, 0.075, 0.040],
        [-1.30, 0.79, 0.074, 0.032], [-1.48, 0.73, 0.080, 0.026], [-1.66, 0.68, 0.072, 0.020],
        [-1.78, 0.66, 0.044, 0.014], [END[2], END[1], 0.015, 0.007],
    ], 32);
    for (let i = 0; i + 1 < T.length; i++) {
        const [a, b] = [T[i], T[i + 1]], z = (a[0] + b[0]) / 2, k = Math.max(0, tail.findLastIndex((v) => v[2] >= z));
        add(`tail${k || ''}`, [0, a[1], a[0]], [0, b[1], b[0]], a[2], b[2], { flat: (a[3] / a[2] + b[3] / b[2]) / 2, melt: i < 3 ? 0.024 : 0.006 });
    }
    // Head: neat compact rear skull sloping cleanly down into a wide, flat, gently upturned crescent skimmer scoop.
    add('head', [0, 1.36, 1.15], [0, 1.35, 1.30], 0.084, 0.080, { flat: 1.08, melt: 0.018 });
    add('head', [0, 1.345, 1.30], [0, 1.285, 1.45], 0.068, 0.042, { flat: 1.4, melt: 0.014 });
    add('head', [0, 1.28, 1.45], [0, 1.242, 1.58], 0.038, 0.024, { flat: 2.6, melt: 0.01 });
    add('head', [0, 1.242, 1.58], [0, 1.246, 1.69], 0.024, 0.018, { flat: 3.8, up: 0.9, melt: 0.007 });
    // Lower jaw: the same wide flat crescent, hung under the line of its lips: what the cut leaves of it is two fingers thick to its end.
    add('jaw', [0, 1.262, 1.22], [0, 1.206, 1.44], 0.046, 0.034, { flat: 1.7, melt: 0.014 });
    add('jaw', [0, 1.206, 1.44], [0, 1.189, 1.60], 0.032, 0.026, { flat: 3.0, melt: 0.01 });
    add('jaw', [0, 1.189, 1.60], [0, 1.199, 1.69], 0.026, 0.020, { flat: 3.4, melt: 0.01 });
    // Sleek vertical pleated dusty-coral gular / throat dewlap tucked cleanly beneath the rear jaw & throat (solid overlap, no gap).
    add('jaw', [0, 1.215, 1.42], [0, 1.175, 1.30], 0.036, 0.064, { flat: 0.56, melt: 0.02 });
    add('head', [0, 1.175, 1.30], [0, 1.182, 1.18], 0.064, 0.060, { flat: 0.56, melt: 0.022 });
    add('neck2', [0, 1.185, 1.16], [0, 1.170, 1.03], 0.056, 0.040, { flat: 0.68, melt: 0.022 });
    // Side flanges of the broad crescent skimmer rim + high sky-watching orbital hoods.
    for (const s of [1, -1]) {
        const m = (x, y, z) => [s * x, y, z];
        add('head', m(0.056, 1.258, 1.48), m(0.118, 1.244, 1.615), 0.022, 0.018, { flat: 1.8, melt: 0.009 });
        add('head', m(0.118, 1.244, 1.615), m(0.058, 1.248, 1.692), 0.018, 0.015, { flat: 1.9, melt: 0.007 });
        add('jaw', m(0.050, 1.205, 1.46), m(0.106, 1.190, 1.61), 0.024, 0.021, { flat: 1.6, melt: 0.01 });
        add('jaw', m(0.106, 1.190, 1.61), m(0.054, 1.199, 1.69), 0.021, 0.018, { flat: 1.7, melt: 0.01 });
        // High raised orbital turret/hood shading the sky-watching eye.
        add('head', m(0.055, 1.425, 1.26), m(0.068, 1.438, 1.325), 0.030, 0.025, { flat: 0.95, melt: 0.014 });
        add('head', m(0.060, 1.35, 1.24), m(0.066, 1.32, 1.31), 0.042, 0.032, { flat: 0.85, melt: 0.016 });
        // (It runs back into the skull: no crease behind it.)
        add('head', m(0.040, 1.395, 1.17), m(0.060, 1.418, 1.27), 0.040, 0.034, { melt: 0.024 });
    }
    // Four sturdy wading legs and broad flat four-toed webbed mud-shoe feet.
    for (const [s, l] of [[1, 0], [-1, 2]]) {
        const m = (x, y, z) => [s * x, y, z], F = SHOAL.legs[l + 1].at, H = SHOAL.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        // Foreleg: strong sloping shoulder blade, muscular upper arm, lean dry forearm and slim cannon.
        add('chest', m(0.14, 1.28, 0.22), F[0], 0.13, 0.135, { flat: 0.72, melt: 0.04 });
        add(f(0), F[0], F[1], 0.132, 0.078, { flat: 0.78 });
        add(f(0), m(0.20, 1.00, 0.21), m(0.215, 0.76, 0.19), 0.09, 0.056, { flat: 0.72 });
        add(f(1), F[1], F[2], 0.072, 0.036, { mid: 0.056, flat: 0.85, melt: 0.018 });
        add(f(2), F[2], F[3], 0.038, 0.030, { mid: 0.028, flat: 0.9, melt: 0.012 });
        // Hindleg: full rounded haunch/thigh, strong gaskin, sharp clean hock, long lean dry lower cannon.
        add('pelvis', m(0.11, 1.16, -0.58), H[0], 0.145, 0.155, { flat: 0.76, melt: 0.04 });
        add(h(0), H[0], H[1], 0.155, 0.086, { flat: 0.74 });
        add(h(0), m(0.17, 0.96, -0.66), m(0.21, 0.66, -0.51), 0.108, 0.062, { flat: 0.72 });
        add(h(1), H[1], H[2], 0.082, 0.035, { mid: 0.062, flat: 0.82, melt: 0.018 });
        add(h(1), m(0.205, 0.56, -0.49), m(0.20, 0.39, -0.645), 0.024, 0.022, { melt: 0.014 });
        add(h(2), H[2], H[3], 0.038, 0.030, { mid: 0.028, flat: 0.9, melt: 0.012 });
        // Broad flat four-toed webbed mud-shoe feet (both fore and hind).
        for (const leg of [SHOAL.legs[l + 1], SHOAL.legs[l]]) {
            const n = leg.fore ? f(3) : h(3), A = leg.at[3];
            add(n, [A[0], 0.052, A[2]], [A[0], 0.026, A[2] + 0.03], 0.033, 0.031, { flat: 1.4, melt: 0.012 });
            add(n, [A[0], 0.024, A[2]], [A[0], 0.016, A[2] - 0.075], 0.024, 0.016, { flat: 1.65, melt: 0.008 });
            for (const t of TOES) {
                add(n, toeAt(leg, t, 0.05, 0.028), toeAt(leg, t, 0.56, 0.021), 0.020, 0.016, { flat: 1.38, melt: 0.01 });
                add(n, toeAt(leg, t, 0.56, 0.021), toeAt(leg, t, 0.98, 0.014), 0.016, 0.012, { flat: 1.42, melt: 0.006 });
            }
            for (let k = 0; k + 1 < TOES.length; k++) {
                add(n, toeAt(leg, TOES[k], 0.42, 0.017), toeAt(leg, TOES[k + 1], 0.42, 0.017), 0.012, 0.012, { flat: 2.0, melt: 0.012 });
                add(n, toeAt(leg, TOES[k], 0.72, 0.014), toeAt(leg, TOES[k + 1], 0.72, 0.014), 0.010, 0.010, { flat: 2.2, melt: 0.01 });
            }
        }
    }
    p.push(...SHOAL_MOUTH.cuts);
    return p;
}

/** High-set sky-watching eyes on top of the rear skull. */
export const SHOAL_EYE = { at: [0.079, 1.416, 1.312], r: 0.0225 };
export const shoalOpts = {
    melt: 0.014, share: 0.048,
    more: (tools) => {
        const { ball, sheet, vertex } = tools, unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const lids = (s) => {
            const L = unit([s * 0.92, 0.24, 0.34]), tilt = 0.08, f = unit(cross([0, 1, 0], L)).map((v) => v * s), u = unit(cross(L, f)).map((v) => v * s);
            const R = f.map((v, k) => v * Math.cos(tilt) - u[k] * Math.sin(tilt)), U = u.map((v, k) => v * Math.cos(tilt) + f[k] * Math.sin(tilt)), N = 32, V = 10, C = [SHOAL_EYE.at[0] * s, SHOAL_EYE.at[1], SHOAL_EYE.at[2]];
            for (const up of [1, -1]) sheet(Array.from({ length: V + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => {
                const a = (2 * i / N - 1) * 1.9, edge = (up > 0 ? 0.42 : 0.48) * (Math.abs(a) < 1.25 ? Math.cos(a / 1.25 * Math.PI / 2) : 0), t = Math.max(0, j - 1) / (V - 1), e = up * (edge + (1.5 - edge) * t), r = SHOAL_EYE.r * (j === 0 ? 0.985 : 1.09 + 0.08 * Math.sin(Math.PI * Math.min(1, 2 * t)));
                const n = L.map((v, k) => v * Math.cos(a) * Math.cos(e) + R[k] * Math.sin(a) * Math.cos(e) + U[k] * Math.sin(e));
                return vertex(n.map((v, k) => C[k] + v * r), j ? n : n.map((v, k) => v * 0.4 - up * U[k] * 0.9), j < 2 ? [0.025, 0.027, 0.032] : [0.095, 0.105, 0.12], 0, SHOAL.of.head);
            })), (s > 0) !== (up > 0));
        };
        for (const s of [-1, 1]) {
            ball([SHOAL_EYE.at[0] * s, SHOAL_EYE.at[1], SHOAL_EYE.at[2]], [SHOAL_EYE.r, SHOAL_EYE.r, SHOAL_EYE.r], [0, 0, 0]);
            lids(s);
        }
        // Broad flat pale-rose tongue lying inside the skimmer jaw.
        SHOAL_MOUTH.tongue(tools, horn, { of: SHOAL.of, from: 1.30, to: 1.56, r: 0.018, color: () => [0.24, 0.07, 0.068] });
        // Blunt pale-horn mud-nails tipping each of the four splayed toes on all four feet.
        const HORN = [0.08, 0.078, 0.072], TIP = [0.24, 0.225, 0.195];
        for (const leg of SHOAL.legs) for (const t of TOES) {
            const p0 = toeAt(leg, t, 0.92, 0.016), p1 = toeAt(leg, t, 1.05, 0.013), p2 = toeAt(leg, t, 1.16, 0.004);
            horn(tools, [p0, p1, p2], 0.0108, { bone: leg.bone + 3, color: (u) => HORN.map((v, k) => v + (TIP[k] - v) * u), flat: 1.45, across: [0, 1, 0], sharp: 0.6, U: 8, V: 8 });
        }
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...SHOAL_MOUTH.hang({ frame: SHOAL, ...skinned(SHOAL, shoalParts(), { ...shoalOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SHOAL_MOUTH, mid: -0.05, tips: {}, look: [0.9, -0.05] });
