// A plant that goes about: only what is in its middle is heard, when it is shaken. (Its petals, its leaves and its roots are soft, and go slowly:
// rustled as they went, they were heard as something else scrabbling about near by, for nothing is seen to shake.) From its score's `flutter`.
export function also(act, { score, time, pan }) {
    const P = score?.parts ?? {}, out = [], put = (at, long, often, hz, gain, seed) => { if (at >= 0 && long > 0.05 && at + 0.1 < time) out.push({ at, graph: { matter: 'ruffle', long: Math.round(50 * Math.min(long, time - at)) / 50, often, hz }, gain: Math.min(0.2, gain), pan, seed }); };
    for (const [i, k] of (P.flutter ?? []).entries()) { const next = P.flutter[i + 1]; if (k[1] > 0.2) put(k[0], (next ? next[0] + next[2] : time) - k[0], 13, 2800, 0.05 * k[1], 11 + i); }
    return out;
}
