// A many-legged skeleton that goes: any number of sprawled legs, each bending in the upright plane through
// where it hangs and where its foot is. Feet that are down stay where they are put; bones keep their lengths.
//   make(body, spec) -> motion (check.js)      stand(legs) -> each leg's joints as it is built
//
// A leg: { base: [x, y, z], on: the bone it hangs from, foot: [x, z] (where it stands), long: [coxa, femur, tibia, tarsus],
//   coxa: its slope (radians, + up), tarsus: its slope standing }
// spec: { strides: how many steps the clip is long, time, speed, lift?, bob?, legs: [{ on, duty, ahead?, lift?, out? }],
//   path?: [side to side (m), waves a clip]: the way it takes, which a long body follows along itself,
//   turn: { bone: [[mean, [size, when it is most, waves a clip]...] about x, about y, about z] } }
import { app, mul, rx, ry, rz, wave } from "./gait.js";
const TAU = 2 * Math.PI, add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const frac = (x) => x - Math.floor(x), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
/** Columns: along a segment that slopes by `p` in the plane that looks toward `yaw` (0 ahead, + left); up across it; and sideways. */
const basis = (yaw, p) => { const s = Math.sin(yaw), c = Math.cos(yaw), P = Math.sin(p), C = Math.cos(p); return [s * C, -s * P, -c, P, C, 0, c * C, -c * P, s]; };

/** How its leg bends to put its foot at `to`: its plane, its segments' slopes, its joints. `short`: how far it falls short. */
function bend(leg, from, to, tarsus) {
    const [c, f, t, s] = leg.long, dx = to[0] - from[0], dz = to[2] - from[2], yaw = Math.atan2(dx, dz), R = Math.hypot(dx, dz), H = to[1] - from[1];
    const r0 = c * Math.cos(leg.coxa), h0 = c * Math.sin(leg.coxa);
    // (Its tarsus lies flatter or stands steeper if it must, to let the rest reach.)
    const at = (p) => { const r = R - s * Math.cos(p) - r0, h = H - s * Math.sin(p) - h0, d = Math.hypot(r, h); return { p, r, h, d, off: Math.max(0, d - 0.999 * (f + t), Math.abs(f - t) * 1.02 - d) }; };
    let best = at(tarsus);
    for (let k = 1; k <= 24 && best.off > 0; k++) for (const g of [1, -1]) {
        const p = tarsus + g * k * 0.05; if (p < -1.75 || p > -0.12) continue;
        const a = at(p); if (a.off < best.off - 1e-9) best = a;
        // (No further than it must, so that it goes smoothly.)
        if (a.off === 0) { let lo = p - g * 0.05, hi = p; for (let j = 0; j < 14; j++) { const m = (lo + hi) / 2; if (at(m).off === 0) hi = m; else lo = m; } best = at(hi); break; }
    }
    const { p, r, h, d, off } = best, D = Math.max(Math.abs(f - t) * 1.001, Math.min(f + t - 1e-6, d)), a = Math.atan2(h, r), k = Math.acos(Math.max(-1, Math.min(1, (f * f + D * D - t * t) / (2 * f * D)))), femur = a + k;
    const tibia = Math.atan2(h * D / d - f * Math.sin(femur), r * D / d - f * Math.cos(femur));
    return { yaw, slopes: [leg.coxa, femur, tibia, p], short: off };
}
function joints(leg, from, { yaw, slopes }) { const J = [from]; slopes.forEach((p, i) => J.push(add(J[i], [Math.sin(yaw) * Math.cos(p) * leg.long[i], Math.sin(p) * leg.long[i], Math.cos(yaw) * Math.cos(p) * leg.long[i]]))); return J; }
export { basis, bend, flip, joints };
/** Each leg as it stands:{ J: its joints (its foot's tip last), pose }. */
export const stand = (legs) => legs.map((l) => { const pose = bend(l, l.base, [l.foot[0], 0, l.foot[1]], l.tarsus); return { J: joints(l, l.base, pose), pose }; });

export function make(body, spec, S = 240) {
    const { bones, legs } = body, nb = bones.length, strides = spec.strides ?? 4, time = spec.time * strides, long = spec.speed * time, step = long / strides, L = legs.map((l, i) => ({ ...l.plan, bone: l.bone, side: l.side, ...spec.legs[i] }));
    const rest = stand(L), own = new Set(legs.flatMap((l) => [0, 1, 2, 3].map((k) => l.bone + k))), turns = new Map(Object.entries(spec.turn ?? {}).map(([n, w]) => { const i = bones.findIndex((b) => b.name === n); if (i < 0) throw new Error(`no bone ${n}`); return [i, w]; }));
    // (The way it takes: x where it is z on, and how it turns there.)
    const [wide, waves] = spec.path ?? [0, 1], way = (z) => wide * Math.sin(TAU * waves * z / long), bearing = (z) => Math.atan(wide * TAU * waves / long * Math.cos(TAU * waves * z / long));
    const steps = [], tips = [], bears = []; let short = [0, 0, -1];
    for (let s = 0; s < S; s++) {
        const u = s / S, gone = long * u, M = new Array(nb), at = new Array(nb), bob = (spec.bob ?? 0) * Math.cos(TAU * 2 * strides * u) + (spec.ride ?? 0), here = way(gone);
        for (let i = 0; i < nb; i++) {
            if (own.has(i)) continue;
            const b = bones[i], w = turns.get(i), m = w ? mul(ry(wave(w[1], u)), mul(rx(wave(w[0], u)), rz(wave(w[2], u)))) : null;
            const led = b.parent < 0 || /^seg\d+$/.test(b.name);
            // (A bone of its trunk is where the way goes under it; the rest hang from what carries them.)
            if (led) { const y = ry(bearing(gone + b.at[2])); M[i] = m ? mul(y, m) : y; at[i] = [way(gone + b.at[2]) - (spec.follow === false ? here : 0) + (spec.sway ? wave(spec.sway, u) : 0), b.at[1] + bob, b.at[2]]; } else { M[i] = m ? mul(M[b.parent], m) : M[b.parent]; at[i] = add(at[b.parent], app(M[b.parent], sub(b.at, bones[b.parent].at))); }
        }
        const tip = [], bear = [];
        for (const [i, l] of L.entries()) {
            const p = bones[l.bone].parent, from = add(at[p], app(M[p], sub(bones[l.bone].at, bones[p].at))), t = frac(u * strides - l.on), side = l.side;
            // Where it is set down: by the way, as it will be under its root.
            const set = (n) => { const z = l.foot[1] + (l.ahead ?? 0) + step * l.duty / 2 + n, a = bearing(z), x = l.foot[0] + (l.out ?? 0) * side; return [way(z) + x * Math.cos(a), z - x * Math.sin(a)]; };
            // (n: how far on it was when it was set down.)
            const since = gone - step * t, air = (t - l.duty) / (1 - l.duty), A = set(since); let to, tarsus = l.tarsus;
            if (t <= l.duty) { to = [A[0], 0, A[1] - gone]; bear.push(Math.sin(Math.PI * t / l.duty)); } else {
                const B = set(since + step), q = air, e = q - Math.sin(TAU * q) / TAU, h = q ** 0.88;
                // (Lifted quick, carried on, let down; drawn in a little toward it as it goes by.)
                const lift = (l.lift ?? spec.lift ?? 0.1) * (4 * h * (1 - h)) ** 1.8, x = mix(A[0], B[0], e), inn = (l.tuck ?? 0.06) * Math.sin(Math.PI * q) ** 2 * side;
                to = [x - inn, lift, mix(A[1], B[1], e) - gone]; bear.push(0);
                tarsus = l.tarsus - 0.35 * Math.sin(Math.PI * q) ** 2;
            }
            const b = bend(l, from, to, tarsus), J = joints(l, from, b);
            if (b.short > short[0]) short = [b.short, u, i];
            for (let k = 0; k < 4; k++) { at[l.bone + k] = J[k]; M[l.bone + k] = mul(basis(b.yaw, b.slopes[k]), flip(basis(rest[i].pose.yaw, rest[i].pose.slopes[k]))); }
            tip.push(J[4]);
        }
        steps.push({ at: M.flatMap((m, i) => [m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, ...at[i], 1].map((v) => Math.round(v * 1e6) / 1e6)) });
        tips.push(tip); bears.push(bear);
    }
    return { time, long, strides, ride: spec.ride ?? 0, short, names: bones.map((b) => b.name), steps, tips, bears, plan: spec.plan };
}
