// action/joints.js - whether a person's joints could be where they are, and hold what they are asked to: angles as a doctor says them, from places alone.
//   joints(track) -> { angles: { name: [degrees a moment] }, finds: [{ what: 'joint', t, bad, says }] }
//   The track's bones are to hold hips, spine, chest, neck, head and, for L and R: arm, fore, hand, f0a (forefinger's knuckle), f3a (little one's), leg, shin, foot, toe (the ball of the foot, on the ground).
// Two limits: REACH, past which it is hurt whatever the force; HOLD, past which it gives when the weapon meets something (from the hit to the end of its hold).
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, D = 57.2958, ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * D, off = (v, d) => unit(add(v, d, -dot(v, d)));
/** The least turn from a to b, put to v. */
const swing = (a, b, v) => { const x = cross(a, b), c = dot(a, b), k = 1 / Math.max(1e-3, 1 + c); return add(add(v.map((q) => q * c), cross(x, v)), x, dot(x, v) * k); };
/** [least, most], degrees. */
export const REACH = {
    'wrist bent': [-70, 75], 'wrist to a side': [-22, 38], 'forearm turned': [-88, 85], 'elbow bent': [0, 148], 'upper arm turned': [-95, 95], 'arm raised': [0, 172], 'arm behind': [-60, 180], 'arm across': [-180, 50],
    'thigh forward': [-22, 125], 'thigh out': [-28, 48], 'knee bent': [0, 145], 'foot against hips': [-40, 62], 'knee against foot': [-30, 30], 'ankle': [-52, 38], 'waist turned': [-48, 48], 'waist to a side': [-32, 32], 'back bent': [-28, 75], 'neck turned': [-78, 78],
};
export const HOLD = { 'wrist bent': [-38, 22], 'wrist to a side': [-14, 32], 'forearm turned': [-75, 75], 'elbow bent': [12, 115], 'upper arm turned': [-75, 85], 'knee bent': [4, 105], 'knee against foot': [-20, 20], 'foot against hips': [-25, 52], 'waist turned': [-40, 40], 'waist to a side': [-22, 22], 'back bent': [-10, 45] };
const SAY = {
    'wrist bent': ['back', 'toward the palm'], 'wrist to a side': ['to the thumb', 'to the little finger'], 'forearm turned': ['palm up', 'palm down'], 'elbow bent': ['', ''], 'upper arm turned': ['inward', 'outward'], 'arm raised': ['', ''], 'arm behind': ['back', 'ahead'], 'arm across': ['out', 'across'],
    'thigh forward': ['back', 'ahead'], 'thigh out': ['inward', 'outward'], 'knee bent': ['', ''], 'foot against hips': ['toes in', 'toes out'], 'knee against foot': ['knee inside its foot', 'knee outside its foot'], 'ankle': ['toes down', 'shin over the toes'], 'waist turned': ['right', 'left'], 'waist to a side': ['left', 'right'], 'back bent': ['backward', 'forward'], 'neck turned': ['right', 'left'],
};
/** Every angle at moment `f`: { 'elbow bent R': degrees }. */
export function anglesAt(P) {
    const o = {}, box = (l, r, low, high) => { const x = unit(sub(P(r), P(l))), y = off(sub(P(high), P(low)), x); return { x, y, z: cross(x, y) }; }, H = box('legL', 'legR', 'hips', 'spine'), C = box('armL', 'armR', 'chest', 'neck'), inn = (B, v) => [dot(B.x, v), dot(B.y, v), dot(B.z, v)];
    { const y = inn(H, C.y), z = inn(H, C.z); o['back bent'] = Math.atan2(-y[2], y[1]) * D; o['waist to a side'] = Math.atan2(y[0], y[1]) * D; const fwd = swing(unit(y), [0, 1, 0], z); o['waist turned'] = Math.atan2(fwd[0], fwd[2]) * D; }
    if (P('nose')) { const f = inn(C, sub(P('nose'), P('head'))); o['neck turned'] = Math.atan2(-f[0], -f[2]) * D; }
    for (const [N, s] of [['L', -1], ['R', 1]]) {
        const S = P('arm' + N), E = P('fore' + N), W = P('hand' + N), up = unit(sub(E, S)), fo = unit(sub(W, E)), bent = ang(up, fo), u = inn(C, up);
        o['elbow bent ' + N] = bent; o['arm raised ' + N] = ang(up, C.y.map((v) => -v)); if (Math.hypot(u[0], u[2]) > 0.35) { const a = Math.atan2(-u[2], u[0] * s) * D; /* 0 out to its side, 90 ahead */ o['arm across ' + N] = a > -120 ? a - 90 : -180; if (u[1] < 0.2) o['arm behind ' + N] = Math.atan2(-u[2], Math.max(0.05, Math.hypot(u[0], u[1]))) * D; }
        if (P('f0a' + N)) {
            const d = unit(sub(P('f0a' + N).map((v, k) => (v + P('f3a' + N)[k]) / 2), W)), rad = off(sub(P('f0a' + N), P('f3a' + N)), d), palm = cross(rad, d).map((v) => v * s);
            o['wrist bent ' + N] = Math.atan2(-dot(fo, palm), dot(fo, d)) * D; o['wrist to a side ' + N] = Math.atan2(dot(fo, rad), dot(fo, d)) * D;
            if (bent > 18) { const hl = unit(cross(up, fo)).map((v) => v * s), r = off(rad, fo), v = cross(hl, fo).map((q) => q * s); let a = Math.atan2(dot(r, v), dot(r, hl)) * D; if (a < -90) a += 360; o['forearm turned ' + N] = a - 90;
                const down = [0, -1, 0], ref = swing(down, u, [s, 0, 0]), q = inn(C, hl); o['upper arm turned ' + N] = -s * Math.atan2(dot(cross(ref, q), u), dot(ref, q)) * -D; }
        }
        const T = P('leg' + N), K = P('shin' + N), A = P('foot' + N), th = unit(sub(K, T)), sh = unit(sub(A, K)), t = inn(H, th), kb = ang(th, sh); o['knee bent ' + N] = kb; o['thigh forward ' + N] = Math.atan2(-t[2], -t[1]) * D; o['thigh out ' + N] = Math.asin(Math.max(-1, Math.min(1, t[0] * s))) * D;
        const toe = P('toe' + N); if (toe) {
            const ft = unit(sub(toe, A)), level = (v) => unit([v[0], 0, v[2]]), f = inn(H, level(ft)); o['foot against hips ' + N] = Math.atan2(f[0] * s, -f[2]) * D; o['ankle ' + N] = ang(ft, sh) - 63; /* (standing: the ball of the foot lies lower than its ankle) */
            if (kb > 20) { const k = level(off(sub(K, T), unit(sub(A, T)))), g = level(ft); o['knee against foot ' + N] = Math.atan2((k[0] * g[2] - k[2] * g[0]) * -s, dot(k, g)) * D; }
        }
    }
    return o;
}
export function joints(T) {
    const n = T.at.length, hz = T.hz, B = Object.fromEntries(T.bones.map((b, k) => [b, 3 * k])), all = Array.from({ length: n }, (_, f) => anglesAt((name) => { const k = B[name]; return k === undefined ? null : [T.at[f][k], T.at[f][k + 1], T.at[f][k + 2]]; })), angles = {}, finds = [], hit = T.events?.find((e) => e.what === 'hit')?.t;
    for (const f in all) for (const k in all[f]) (angles[k] ||= new Array(n).fill(null))[f] = all[f][k];
    for (const name in angles) {
        const base = name.replace(/ [LR]$/, ''), side = name.slice(base.length + 1), who = side && T.hold !== undefined && !/knee|foot|ankle|thigh/.test(base) && !(T.hand || '').endsWith(side);
        for (const [L, held] of [[REACH[base], false], [HOLD[base], true]]) {
            if (!L || (held && (hit === undefined || who))) continue; const p = held ? Math.max(0, Math.round((hit - 0.005) * hz)) : 0, q = held ? Math.min(n - 1, Math.round((hit + (T.hold || 0)) * hz)) : n - 1; let far = 0, at = 0, long = 0;
            for (let f = p; f <= q; f++) { const v = angles[name][f]; if (v === null) continue; const e = v < L[0] ? v - L[0] : v > L[1] ? v - L[1] : 0; if (Math.abs(e) > 2) long++; if (Math.abs(e) > Math.abs(far)) { far = e; at = f; } }
            if (Math.abs(far) > 4) finds.push({ what: held ? 'gives' : 'hurts', t: at / hz, bad: 1 + Math.abs(far) / 12, joint: name, says: `${side ? (side === 'L' ? 'left ' : 'right ') : ''}${base} ${Math.abs(angles[name][at]).toFixed(0)} degrees ${SAY[base][far < 0 ? 0 : 1]}`.trim() + `, ${Math.abs(far).toFixed(0)} past what it can ${held ? 'hold as it hits' : 'do'}${held ? '' : ` (${(long / hz * 1000).toFixed(0)} ms)`}` });
        }
    }
    finds.sort((a, b) => b.bad - a.bad); return { angles, finds };
}
