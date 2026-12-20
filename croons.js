// The croon's acts (act.js's scores), and its voice. It sings as a toad does: its mouth shut, its ribs driving the same breath into the bag under its chin and back.
//   CROONS: the scores; sung(score, { throat }) -> its song as sounds (sounds.js's), from the notes its act is made of
/** A note: when (s), how long, how high (1 as it speaks), how fast it throbs (a second), how full its bag (0..1). */
const note = (t, long, high = 1, throb = 15, full = 1) => ({ t, long, high, throb, full });
/** What its body does for its notes: breath drawn before the first, then driven from its ribs to its bag with each, and most of it taken back between them. */
const sings = (notes) => {
    const out = { throat: [], breath: [], nod: [], lid: [] };
    for (const [i, n] of notes.entries()) {
        const next = notes[i + 1], joined = next && next.t - n.t - n.long < 0.9, over = Math.min(0.4, 0.45 * n.long + 0.06);
        out.throat.push([n.t - 0.08, n.full, over]); out.throat.push([n.t + n.long - 0.05, joined ? 0.42 * n.full : 0.02, joined ? 0.3 : 0.7]);
        out.breath.push([n.t - 0.05, 1.2 - 1.9 * n.full, Math.max(0.3, 0.8 * n.long)]); if (joined) out.breath.push([n.t + n.long, 0.9, Math.max(0.2, 0.8 * (next.t - n.t - n.long))]);
        out.nod.push([n.t - 0.05, -0.1 - 0.12 * n.full, over]); if (!joined) out.nod.push([n.t + n.long, 0.04, 0.6]); else out.nod.push([n.t + n.long, -0.06, 0.25]);
        out.lid.push([n.t - 0.02, 0.45 + 0.4 * n.full, 0.25]); if (!joined) out.lid.push([n.t + n.long + 0.1, 0.12, 0.4]);
    }
    return out;
};
const together = (...all) => { const out = {}; for (const p of all) for (const [k, keys] of Object.entries(p)) out[k] = [...(out[k] ?? []), ...keys]; for (const k of Object.keys(out)) out[k].sort((a, b) => a[0] - b[0]); return out; };
const FIRST = [note(3.4, 0.28, 1.5, 22, 0.4)], SONG = [note(9.0, 1.7), note(11.3, 1.7, 0.96), note(13.7, 0.34, 1.12, 20, 0.75), note(14.35, 0.34, 1.18, 20, 0.8), note(15.0, 0.34, 1.25, 20, 0.85), note(15.75, 2.7, 0.9, 11, 1.12)], LAST = [note(27.6, 0.3, 1.2, 20, 0.6), note(28.25, 0.3, 1.2, 20, 0.6), note(28.95, 1.5, 1.0, 13, 0.95)];
/** Somebody else, over the water: the same two notes it ended on, and one more. */
const AFAR = [note(21.2, 1.5, 1.22, 14), note(23.2, 0.32, 1.45, 20), note(23.85, 1.3, 1.3, 14)];
export const CROONS = {
    // Dusk, and nobody about. It tries its voice: a squeak. It looks to see who heard. Then it stands up on its arms, fills itself to the knobs, and sings with all of it. It listens. Over the water somebody answers. It had not thought of that; it answers, small, and is very pleased.
    croon_sings: {
        creature: 'croon', time: 33, marks: {}, notes: [...FIRST, ...SONG, ...LAST], afar: AFAR, how: { supple: 1.2 },
        place: [[0, 0, 0, 0], [33, 0, 0, 0]],
        parts: together({
            look: [[0, 0.1, 0.05, 0.1], [1.2, -0.15, 0.08, 0.8], [2.8, 0, 0, 0.5], [4.3, 0.5, 0.06, 0.25], [5.7, -0.55, 0.08, 0.3], [7.1, 0, 0, 0.6], [19.4, 0.3, -0.05, 0.6], [21.35, 0.55, -0.06, 0.3], [25.6, 0.35, 0.1, 0.8], [27.2, 0.5, -0.02, 0.5], [31.2, 0.2, 0.12, 0.9]],
            breath: [[2.5, 0.8, 0.7], [4.2, -0.2, 0.6], [5.6, 0.3, 0.8], [7.0, -0.7, 0.7], [7.9, 1.5, 1.0], [19.0, 0.3, 0.8], [20.6, 0.6, 1.0], [21.5, 0.75, 0.3], [25.4, -0.8, 1.2], [26.7, 1.3, 0.8], [31.2, -0.4, 1.3]], holds: [[2.2, 1, 0.3], [32.2, 0, 0.6]],
            jaw: [[0, 0, 0.1], [19.1, 0.05, 0.4], [20.2, 0, 0.3], [25.5, 0.09, 0.5], [26.5, 0, 0.4]],
            lid: [[0, 0.3, 0.1], [2.4, 0.15, 0.3], [4.25, 0, 0.12], [7.9, 0.4, 0.7], [20.4, 0.2, 0.5], [21.3, 0, 0.1], [24.9, 1, 0.12], [25.1, 0, 0.12], [25.5, 0.35, 0.6], [31.4, 0.8, 0.9]], pupil: [[0, 1, 0.1], [3.8, 0.7, 0.2], [7, 1, 0.6], [21.3, 1.35, 0.3], [27, 1.15, 0.5]],
            tilt: [[4.4, 0.06, 0.3], [7, 0, 0.5], [19.6, 0.16, 0.7], [21.4, 0.22, 0.4], [24.4, -0.14, 0.6], [26.4, 0, 0.6], [31, 0.1, 0.9]],
            // (Up on its arms to sing, and let down again after; its heels stay where they are.)
            tip: [[2.6, -0.04, 0.6], [4.2, 0.03, 0.2], [7.8, -0.125, 1.1], [15.6, -0.13, 0.4], [18.8, -0.04, 0.9], [21.4, -0.09, 0.4], [25.5, 0, 0.9], [26.8, -0.1, 0.7], [31, 0.02, 1.1]],
            sink: [[2.6, -0.015, 0.6], [4.15, 0.015, 0.2], [7.7, -0.07, 1], [15.6, -0.1, 0.4], [18.8, -0.02, 0.9], [21.4, -0.045, 0.35], [25.5, 0.0, 0.9], [26.8, -0.035, 0.6], [31, 0.015, 1.2]],
            arch: [[4.15, 0.06, 0.2], [7.8, -0.07, 1], [18.8, 0.04, 0.9], [26.8, -0.05, 0.7], [31, 0.05, 1.1]], lean: [[21.4, 0.05, 0.5], [25.6, 0.0, 0.9]], bow: [[4.2, 0.12, 0.2], [7.8, -0.1, 1], [19, 0.08, 0.9], [21.4, -0.08, 0.4], [31, 0.14, 1.2]],
            tremble: [[16.2, 0.55, 0.5], [18.3, 0, 0.3]], swing: [[4.4, 0.3, 0.3], [7, 0, 0.6], [25.4, -0.3, 0.6]], lash: [[0, 0, 0.1], [28.2, 0.45, 0.5], [31.6, 0.2, 0.8]], lashes: [[0, 1.6, 0.1]], lift: [[7.8, 0.35, 0.9], [18.8, 0, 0.9], [27.6, 0.4, 0.5], [31.5, 0.1, 0.8]],
        }, sings(FIRST), sings(SONG), sings(LAST)),
    },
};
/** One note as a sound: a deep throat that throbs, its pitch rising as its bag fills and let go at the end; and the bag itself, an octave up, ringing round. */
function voiced(n, { throat }, far) {
    const f0 = 88 * n.high, long = n.long + 0.16, a = [[0, 0]], beat = 1 / n.throb, swell = (u) => Math.min(1, u / 0.18) * Math.min(1, (1 - u) / 0.12 + 0.02);
    for (let t = 0; t < n.long - 0.3 * beat; t += beat) { const v = swell((t + 0.4 * beat) / n.long); a.push([t + 0.16 * beat, v], [t + 0.5 * beat, 0.62 * v], [t + 0.92 * beat, 0.16 * v]); } a.push([n.long, 0.04], [long, 0]);
    const line = (k) => [[0, 0.84 * k], [0.2 * n.long, k], [0.75 * n.long, 1.03 * k], [long, 0.82 * k]], of = { f: line(f0), a, vowel: 'o', breath: 0.12, jitter: 0.012, shimmer: 0.06 };
    return [{ graph: throat({ ...of, long, tract: 0.5, f1: [[0, 250], [long, 300]], sub: 0.22, open: 0.62 }), gain: 0.85 * Math.min(1, 0.35 + 0.65 * n.full) }, { graph: throat({ ...of, f: line(2 * f0), long, tract: 0.62, f1: [[0, 420], [long, 460]], sub: 0, open: 0.5 }), gain: 0.3 * n.full }].map((s) => ({ ...s, at: n.t, pan: far ? -0.5 : 0, echo: far ? 0.6 : 0.35, far: far ? 0.5 : 0, gain: s.gain * (far ? 0.34 : 1), seed: 1 + Math.round(7 * n.t) % 13 }));
}
export const sung = (score, how) => [...(score.notes ?? []).flatMap((n) => voiced(n, how, false)), ...(score.afar ?? []).flatMap((n) => voiced(n, how, true))];
