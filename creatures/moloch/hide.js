// What the thorny devil is covered in: thorns in rows, each on its own foot, and grains between them; and its colours, cold and warm.
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { covered } from '../../bodies/hide.js';
import { mottle as noise3 } from '../../bodies/noise.js';
import { LID, eyeballs, joined, lidAxis, lids } from '../../bodies/eyes.js';
import { BONES, EYE, LEG, NAMES, OF, TAIL, TAILS, skinOf, tailRound, toe } from './body.js';

const noise = (p, k, s = 0) => clamp(0.5 + 0.5 * noise3(p[0] * k + s, p[1] * k + 3.1 * s, p[2] * k + 7.7 * s)), chance = (p, s = 0) => { const q = Math.sin(p[0] * 9127.1 + p[1] * 3571.7 + p[2] * 6211.3 + s * 77.7) * 43758.5453; return q - Math.floor(q); };

/** Its thorns and grains. close: how thickly planted; coarse: how much larger the grains (a far one's). */
export function thorns(skin, { round = 10, rings, coarse = 1, grain = 1 } = {}) {
    const { P, N, B } = skin, n = P.length / 3, boneAt = (v) => NAMES[B[4 * v]], seeds = [], at3 = (A, v) => [A[3 * v], A[3 * v + 1], A[3 * v + 2]];
    // Where the skin is, out from `from` toward `way`, on the bones named.
    const out = (from, way, bones, wide = 0.010) => { let best = -1, much = -1e9; const w = V.unit(way); for (let v = 0; v < n; v++) { if (!bones.test(boneAt(v))) continue; const d = V.sub(at3(P, v), from), along = V.dot(d, w), off = V.len(V.sub(d, V.mul(w, along))); if (off > wide || along < 0) continue; const q = along - 2 * off; if (q > much) { much = q; best = v; } } return best < 0 ? null : { p: at3(P, best), n: at3(N, best) }; };
    const thorn = (q, r, high, more = {}) => { if (q) seeds.push({ p: q.p, n: q.n, r, high, point: 1, lean: 0.55, way: [0, -0.1, -1], kind: 'thorn', ...more }); };
    const jig = (k, much) => much * (2 * chance([k, 1.7 * k, 0.3]) - 1); let k = 0;
    for (const s of [1, -1]) { k = 0;
        // Down its trunk, in rows from its back to its flanks, the largest along its sides.
        for (let i = 0, z = -0.262; z < 0.150; i++, z += 0.0365) for (const [j, [deg, r, high]] of [[13, 0.0115, 2.7], [37, 0.0145, 3.1], [62, 0.0132, 2.9], [88, 0.0175, 3.3], [112, 0.0105, 2.4]].entries()) { k++; const a = (deg + jig(k, 4)) * Math.PI / 180, zz = z + (j & 1 ? 0.0182 : 0) + jig(k + 50, 0.004), ends = smooth(-0.31, -0.20, zz) * smooth(0.19, 0.08, zz); thorn(out([0, 0.172, zz], [s * Math.sin(a), Math.cos(a), 0], /^(pelvis|loin|chest|neck0)$/, 0.008), r * (0.72 + 0.28 * ends) * (1 + jig(k + 9, 0.10)), high * (0.75 + 0.25 * ends) * (1 + jig(k + 19, 0.14))); }
        // The two on the knob, and those about it; the two over its eyes, the longest it has; behind and before them.
        thorn(out([0, 0.250, 0.168], [0.62 * s, 0.75, 0.05], /neck0|chest/, 0.010), 0.0165, 3.7, { lean: 0.3, way: [s, 0.2, -0.3] }); thorn(out([0, 0.235, 0.172], [s, 0.05, 0], /neck0|chest/), 0.0105, 2.6, { way: [s, 0.2, -0.6] }); thorn(out([0, 0.190, 0.196], [s, -0.05, 0], /neck0|chest|head/), 0.0115, 2.9, { way: [s, 0.3, -0.7] });
        thorn(out([0.028 * s, 0.215, 0.283], [0.30 * s, 1, 0], /head/), 0.0150, 4.3, { lean: 0.9, way: [0.75 * s, 0, -0.65], kind: 'horn' }); thorn(out([0.02 * s, 0.200, 0.250], [0.75 * s, 0.75, 0], /head/), 0.0088, 2.6, { way: [s, 0, -0.8] }); thorn(out([0, 0.190, 0.262], [s, 0.0, 0], /head/), 0.0098, 2.8, { way: [s, 0.1, -0.8] });
        thorn(out([0.012 * s, 0.200, 0.318], [0.35 * s, 1, 0], /head/), 0.0058, 2.0); thorn(out([0.012 * s, 0.190, 0.342], [0.55 * s, 1, 0], /head/), 0.0048, 1.7); thorn(out([0, 0.170, 0.290], [s, -0.35, 0], /head/), 0.0062, 1.9, { way: [s, 0, -0.8] });
        // Its nostril; along its lips a row of plates; round its eye a ring of small ones.
        const nose = out([0.009 * s, 0.190, 0.340], [0.25 * s, 0.30, 1], /head/, 0.006); if (nose) seeds.push({ ...nose, r: 0.0030, high: 0.08, flat: 0.8, kind: 'nostril' });
        for (let q = 0; q < 17; q++) { const a = 0.10 + 1.50 * q / 16; for (const [dy, up] of [[0.0032, 1], [-0.0032, 0]]) { const l = out([0, 0.1795 + dy, 0.300], [s * Math.sin(a) * 0.72, 0, Math.cos(a)], /head/, 0.004); if (l) seeds.push({ ...l, r: 0.0031, high: 0.42, flat: 0.45, way: [s * Math.cos(a), 0, -Math.sin(a)], long: 1.1, kind: 'lip', lip: up }); } }
        const w = [EYE.way[0] * s, EYE.way[1], EYE.way[2]], side = V.unit(V.cross([0, 1, 0], w)), up = V.cross(w, side), eye = [EYE.at[0] * s, EYE.at[1], EYE.at[2]];
        for (const [rho, many, r, high] of [[1.00, 20, 0.0021, 1.0], [1.27, 22, 0.0026, 0.9]]) for (let q = 0; q < many; q++) { const g = (q + 0.5 * (rho > 1.1 ? 1 : 0)) / many * 2 * Math.PI, d = V.add(V.mul(side, Math.cos(g)), V.mul(up, Math.sin(g))), l = out(V.add(eye, V.add(V.mul(d, rho * EYE.r), V.mul(w, -0.012))), w, /head|lid/, 0.004); if (l) seeds.push({ ...l, r, high, way: d, kind: 'lid' }); }
        // Down each leg, on its outer side; a claw to each toe.
        for (const [end, l] of [['hind', s > 0 ? 0 : 2], ['fore', s > 0 ? 1 : 3]]) { const [h, m, f] = LEG[end].map(([x, y, z]) => [x * s, y, z]), on = new RegExp(`leg${l}`);
            for (const [a, b, us] of [[h, m, [0.42, 0.68, 0.95]], [m, f, [0.16, 0.36, 0.56, 0.76]]]) for (const [i, u] of us.entries()) for (const [j, turn] of [-0.95, 0.05, 1.0].entries()) { k++; const c = V.mix(a, b, u + (j & 1 ? 0.10 : 0)), t = V.unit(V.sub(b, a)), o = V.unit(V.sub([s * 0.75, 0.62, 0], V.mul(t, V.dot([s * 0.75, 0.62, 0], t)))), q = V.cross(t, o), r = (a === h ? 0.0125 : 0.0108 - 0.0011 * i) * (j === 1 ? 1.1 : 0.82); thorn(out(c, V.add(V.mul(o, Math.cos(turn)), V.mul(q, Math.sin(turn))), on, 0.008), r * (1 + jig(k, 0.1)), 3.0 * (1 + jig(k + 3, 0.15)), { way: t }); }
            for (let q = 0; q < 5; q++) { const e = toe(end, s, q, 1.0), b = toe(end, s, q, 0.6), t = V.unit(V.sub(e, b)); seeds.push({ p: e, n: t, r: 0.0048, high: 2.9, point: 1, lean: 0.8, way: [0, -1, 0], kind: 'claw' }); } }
        // Round its tail in rings.
        for (let i = 0, z = TAIL[0][2] - 0.024; z > TAIL[1][2] + 0.012; i++) { const wide = tailRound(z), r = 0.27 * wide + 0.0020; for (const deg of i & 1 ? [28, 84, 140] : [8, 56, 112]) { k++; const a = (deg + jig(k, 5)) * Math.PI / 180; thorn(out([0, 0.170, z], [s * Math.sin(a), Math.cos(a), 0], /tail|pelvis/, 0.006), r * (1.45 - 0.0034 * deg), 3.1 - 0.005 * deg); } z -= 3.0 * r + 0.004; }
    }
    const say = (p, m, v) => { const b = boneAt(v), low = smooth(0.13, 0.09, p[1]), big = noise(p, 70), g = { way: [0, -0.1, -1], kind: 'grain', high: 0.75, flat: 0.05 };
        const e = V.sub([Math.abs(p[0]), p[1], p[2]], EYE.at), h = V.dot(e, EYE.way); if (p[2] > 0.26 && h > -0.004 && V.len(V.sub(e, V.mul(EYE.way, h))) < 0.92 * EYE.r) return null;
        // (Most are small and low; here and there a patch of them stands up in points.)
        let r = 0.0023 + 0.0034 * smooth(0.40, 0.82, big), high = 0.70 + 1.3 * smooth(0.50, 0.8, big), point = 0.25 + 0.75 * smooth(0.46, 0.70, big);
        if (b === 'head') { r = 0.0021 + 0.0016 * smooth(0.40, 0.75, big); high = 0.60 + 0.6 * point; } else if (/\.2$/.test(b)) { r = 0.0026; high = 0.6; point *= 0.5; } else if (b.startsWith('tail')) r *= 0.88;
        if (!/^leg|^tail|head/.test(b)) { r += 0.0006 * low; high = high * (1 - 0.35 * low); point *= 1 - low; }
        return { ...g, r: r * coarse * grain, high, point }; };
    return covered(skin, { say, seeds, round, rings, rounds: 4, tight: 0.98, apart: (g, h) => g.kind === 'lip' && h.kind === 'lip' && g.lip !== h.lip });
}

// ── Its colours ──────────────────────────────────────────────────────────────
const CREAM = [0.560, 0.430, 0.265], OCHRE = [0.430, 0.225, 0.085], RUST = [0.225, 0.052, 0.016], UMBER = [0.028, 0.012, 0.008], HORN = [0.560, 0.440, 0.290], DRAB = [0.105, 0.092, 0.050], ASH = [0.250, 0.215, 0.135];
/** What one place of it is: [cold, warm], the same on both its sides. r: the piece's own number. */
export function tones(p, r) {
    const q = [Math.abs(p[0]), p[1], p[2]], z = p[2], wob = noise(q, 11, 2) - 0.5, fine = noise(q, 34, 5) - 0.5, leg = q[0] > 0.150 || (q[0] > 0.1 && q[1] < 0.07), tail = z < -0.30;
    // Broad patches of rust edged in umber, with lanes of cream between; bars on its legs and its tail.
    const w = 0.5 + 0.5 * Math.sin(leg ? 2 * Math.PI * (q[1] / 0.074 + 0.4 * wob) : tail ? 2 * Math.PI * (z / 0.090 + 0.35 * wob) : 2 * Math.PI * (z / 0.132 + 0.12) + 4.2 * wob + 13 * q[0]) + 0.16 * fine + 0.10 * (r - 0.5), patch = smooth(0.42, 0.60, w), edge = Math.exp(-(((w - 0.45) / 0.135) ** 2));
    const lane = tail || leg || z > 0.215 ? 0 : smooth(0.0150, 0.0095, q[0] + 0.007 * fine + 0.004 * (r - 0.5)) * smooth(0.21, 0.23, q[1]);
    let warm = V.mix(V.mix(CREAM, OCHRE, clamp(0.45 + 1.1 * wob + 0.5 * fine)), V.mix(RUST, OCHRE, 0.18 + 0.5 * Math.max(0, fine)), patch); warm = V.mix(warm, UMBER, 0.86 * edge); warm = V.mix(warm, CREAM, 0.92 * lane);
    // From each eye a dark line down to its lip.
    if (z > 0.27) warm = V.mix(warm, UMBER, 0.8 * smooth(0.0085, 0.0045, Math.abs(z - 0.302 - 0.25 * (EYE.at[1] - q[1])) + 0.002 * r) * smooth(0.215, 0.205, q[1]) * smooth(0.020, 0.030, q[0]));
    const low = smooth(0.125, 0.095, q[1]) * (leg ? 0 : 1); warm = V.mix(warm, V.mix(CREAM, UMBER, 0.8 * smooth(0.60, 0.68, noise(q, 22, 9))), 0.85 * low);
    const lit = 0.78 + 0.44 * r, cold = V.mix(V.mul(warm, 0.42), V.mix(DRAB, ASH, clamp(warm[1] * 2)), 0.68); return [V.mul(cold, lit), V.mul(warm, lit)];
}

/** Everything of it, as lib/look/covered.js draws it. level: 0 near, 1 far. */
export function make(level = 0) {
    const far = level > 0, plain = skinOf(far ? 0.0085 : 0.0050), hide = thorns(plain, far ? { round: 6, rings: [0.55, 1.03], coarse: 1.75 } : { round: 8, rings: [0.34, 0.76, 1.05] }), rnd = random(31), T = new Float32Array(12 * hide.count), n = plain.P.length / 3, C = new Float32Array(4 * n);
    hide.pieces.forEach((g, i) => { const r = rnd(); let [cold, warm] = tones(g.p, r), point = g.point ?? 0, tip = V.mix(warm, HORN, 0.72); if (g.kind === 'claw') { cold = warm = [0.09, 0.055, 0.03]; tip = [0.03, 0.018, 0.012]; } if (g.kind === 'nostril') { cold = warm = tip = [0.004, 0.003, 0.002]; } if (g.kind === 'lip') point = 0; T.set([...cold, r, ...warm, point, ...tip, 0], 12 * i); });
    for (let v = 0; v < n; v++) C.set([...V.mul(tones([plain.P[3 * v], plain.P[3 * v + 1], plain.P[3 * v + 2]], 0.5)[1], 0.16), 1], 4 * v);
    const E = [1, -1].map((s) => ({ at: [EYE.at[0] * s, EYE.at[1], EYE.at[2]], way: [EYE.way[0] * s, EYE.way[1], EYE.way[2]], r: EYE.r })), ball = eyeballs(E.map((e) => ({ ...e, bone: OF.head })), far ? 12 : 36), cap = lids(E.map((e, i) => ({ ...e, bone: OF[i ? 'lid-' : 'lid+'] })), far ? 8 : 20), eyes = joined(ball, cap), many = ball.P.length / 3, EC = new Float32Array(4 * eyes.P.length / 3);
    for (let v = 0; v < EC.length / 4; v++) EC.set(v < many ? [0.44, 0.19, 0.035, 1] : [0.20, 0.10, 0.045, 1], 4 * v);
    return { bones: BONES, skin: { ...plain, C }, hide, tones: T, eyes: { ...eyes, C: EC }, about: { lid: { turn: LID, axes: { 'lid+': lidAxis(E[0].way), 'lid-': lidAxis(E[1].way) } }, breath: { bones: ['loin', 'chest'], much: 0.012, rate: 0.55 } } };
}
