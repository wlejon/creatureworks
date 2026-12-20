// What is heard of any bird that goes about on the ground, from its timeline (perch.js): its hops and its steps, its bill at the ground, its wings, its feathers shaken out.
//   perching({ ground, tread }) -> perched(S, time, { weight (matter.js's), on(t): what it stands on }) -> sounds (sounds.js's). S.once: it does not come round again.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const perching = ({ ground, tread }) => (S, time, { weight = 0.03, on = () => ground } = {}) => {
    const out = [], AIR = S.air ?? 0.13, loud = 0.75 + 4 * weight, M = S.moves ?? {}, put = (at, graph, gain, seed, pan = 0) => { for (let t = at, n = 0; t < time - 0.3; t += S.once ? time : S.time, n++) if (t >= 0) out.push({ at: t, graph, gain, pan, seed: seed + 3 * n }); };
    // (Two feet, one a little after the other; they push off with less than they land with.)
    for (const [i, [t, far]] of (S.hops ?? []).entries()) { put(t, tread(0.4 * weight, on(t), { hard: 0.4 }), 0.05 * loud, 20 + i); for (const k of [0, 1]) put(t + AIR + 0.009 * k, tread(weight, on(t + AIR), { hard: 0.5 + Math.abs(far) }), 0.16 * loud * (0.6 + 0.8 * Math.abs(far)), 1 + 2 * i + k, k ? 0.06 : -0.06); }
    for (const [i, [t, side]] of (S.steps ?? []).entries()) put(t + (S.swing ?? 0.2), tread(weight, on(t), { hard: 0.6 }), 0.13 * loud, 1 + i, -0.06 * side);
    for (const [i, [t, to, over]] of (M.reach ?? []).entries()) if (to >= 1) { const up = M.reach[i + 1]; put(t + 0.75 * over, { matter: 'stab', long: up ? clamp(up[0] + 0.3 * up[2] - t - 0.75 * over, 0.05, 0.4) : 0.1, ground: on(t) }, 0.2 * loud, 1 + i); }
    for (const [i, [from, to, far, often]] of (S.shakes ?? []).entries()) put(from, { matter: 'ruffle', long: to - from, often }, 0.013 * far * loud, 1 + i);
    for (const [i, [t, what, far, long]] of (S.flicks ?? []).entries()) if (what === 'fold' && far < -0.09) put(t, { matter: 'ruffle', long: 0.8 * long, often: 11, hz: 3200 }, 0.03 * loud, 9 + i);
    for (const [i, [t, to]] of (M.flap ?? []).entries()) { const was = i ? M.flap[i - 1][1] : 0, far = Math.abs(to - was); if (far > 5) put(t, { matter: 'flutter', size: clamp(2 * weight), beats: [[0, clamp(far / 25, 0.3, 1) * (to > was ? 0.35 : 1) /* (up, it is hardly heard) */]] }, 0.17 * loud * clamp(far / 20, 0.4, 1) * (to > was ? 0.4 : 1), 1 + i); }
    return out;
};
