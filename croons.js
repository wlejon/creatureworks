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
/** What gets out of it asleep: low, short, half full. */
const DREAMT = [note(19.0, 0.42, 0.82, 11, 0.5)];
/** Somebody else, over the water: the same two notes it ended on, and one more. */
const AFAR = [note(21.2, 1.5, 1.22, 14), note(23.2, 0.32, 1.45, 20), note(23.85, 1.3, 1.3, 14)];
/** A light over the fen: how it comes, is swallowed, and goes about again after; and where its eyes go to keep it in sight, from `a` to `b` s. */
const GULP = 13.05, OUT = 31.25, LIGHT = [[0, -3.4, 1.15, 4.8], [3, -1.7, 1.55, 3.7], [5.6, 0.95, 1.0, 3.2], [8.2, 1.15, 1.6, 2.5], [10.2, 0.15, 1.35, 2.15], [11.8, -0.16, 1.24, 1.95], [GULP, 0.0, 1.22, 1.62], [OUT, 0, 1.3, 1.5], [32.2, 0.12, 1.75, 1.75], [33.8, 0.6, 2.25, 1.6], [35.6, -0.45, 2.15, 1.25], [37.4, 0.0, 1.75, 0.95]];
const follows = (way, a, b, every = 0.45) => { const at = (t) => { let i = 0; while (i + 2 < way.length && t > way[i + 1][0]) i++; const [p, q] = [way[i], way[i + 1]], u = Math.max(0, Math.min(1, (t - p[0]) / (q[0] - p[0]))); return [1, 2, 3].map((k) => p[k] + (q[k] - p[k]) * u); }, out = []; for (let t = a; t <= b; t += every) { const [x, y, z] = at(t + 0.12), d = Math.hypot(x, z - 0.6); out.push([t, Math.atan2(x, Math.max(0.2, z - 0.6)), -Math.atan2(y - 1.3, d), every + 0.1, 0]); } return out; };
const HICS = [note(17.0, 0.13, 1.7, 30, 0.45), note(18.8, 0.13, 1.85, 30, 0.55)], LAMP = [note(21.2, 1.9, 1.0, 14), note(23.7, 1.9, 1.07, 14, 1.05), note(26.1, 0.34, 1.25, 20, 0.8), note(26.75, 0.34, 1.32, 20, 0.85), note(27.4, 2.5, 0.9, 11, 1.15)];
/** How its bag shines: a little all the time it has the light in it, and with each note. */
const shines = (notes) => [[GULP, 0], [GULP + 0.5, 0.35], ...notes.flatMap((n) => [[n.t - 0.1, 0.3], [n.t + 0.12, 0.35 + 0.95 * n.full], [n.t + n.long, 0.3 + 0.8 * n.full], [n.t + n.long + 0.25, 0.4]]), [OUT - 0.5, 0.5], [OUT, 0.9]];
export const CROONS = {
    // A light comes over the fen, and will not keep still. It watches, as a toad watches: with nothing moving but its eyes. Then it has it. It is very pleased; until it sees its own chin. It hiccups, and lights the grass. It tries a note. It had no idea. It sings like a lamp, all of it, and opens its mouth for one more, and there it goes. It comes back, though, and sits down on its nose.
    croon_wisp: {
        creature: 'croon', time: 43, notes: [...HICS, ...LAMP], how: { supple: 1 }, place: [[0, 0, 0, 0], [43, 0, 0, 0]],
        marks: { wisp: { way: LIGHT, within: [{ from: GULP, to: OUT, bone: 'sac', at: [0, 1.0, 0.93] }], sits: [{ from: 37.6, to: 50, bone: 'head', at: [0, 1.405, 1.06], over: 1.4 }], lit: shines([...HICS, ...LAMP]) } },
        parts: together({
            look: [[0, 0.1, 0.12, 0.1], ...follows(LIGHT, 2.6, 12.4), [13.3, 0, 0, 0.4], [15.4, 0, 0.5, 0.5], [17.3, 0.2, 0.15, 0.3], [18.1, 0, 0.45, 0.4], [19.0, -0.2, 0.1, 0.2], [20.2, 0, 0, 0.5], [29.6, 0, 0.05, 0.5], ...follows(LIGHT, 31.4, 36.6), [37.5, 0, 0.12, 1.1], [39.2, 0, 0.3, 0.8], [41.4, 0, 0.2, 0.8]],
            nod: [[12.3, 0.1, 0.4], [12.82, -0.28, 0.16, 0], [13.1, 0.12, 0.12, 0], [13.9, -0.05, 0.4], [15.4, 0.22, 0.5], [17.02, -0.3, 0.07, 0], [17.2, 0.15, 0.2, 0], [18.82, -0.34, 0.07, 0], [19.0, 0.1, 0.25, 0], [30.2, -0.2, 0.5], [32.2, -0.1, 0.5], [37.2, 0.16, 1.0], [37.9, 0.24, 0.25], [39.0, 0.17, 0.5]],
            // (Still, and lower, and nearer; then all of it at once.)
            lean: [[8.4, 0.04, 1.4], [11.2, -0.03, 0.9], [12.78, 0.24, 0.2, 0], [13.5, 0.02, 0.7, 0], [32, 0.04, 0.8], [36.5, 0, 0.9]], tip: [[8.4, 0.03, 1.4], [11.2, 0.06, 0.9], [12.78, 0.0, 0.22, 0], [13.5, -0.05, 0.6], [17.0, -0.09, 0.08, 0], [17.4, -0.02, 0.4], [18.8, -0.1, 0.08, 0], [19.2, -0.02, 0.4], [20.4, -0.12, 0.8], [30.2, -0.13, 0.6], [32.6, -0.06, 0.8], [38, -0.01, 0.8]],
            sink: [[8.4, 0.0, 1.4], [11.2, 0.02, 0.9], [12.78, -0.06, 0.2, 0], [13.6, -0.01, 0.5], [14.4, -0.03, 0.4], [17.0, -0.06, 0.08, 0], [17.4, -0.01, 0.4], [18.8, -0.07, 0.08, 0], [19.2, -0.01, 0.4], [20.4, -0.07, 0.8], [30.2, -0.075, 0.6], [32.6, -0.03, 0.8], [38, 0.0, 0.8]],
            jaw: [[0, 0, 0.1], [12.78, 0.66, 0.14, 0], [13.04, 0.0, 0.07, 0], [15.6, 0.07, 0.4], [16.6, 0, 0.2], [17.02, 0.1, 0.06, 0], [17.25, 0, 0.1], [18.82, 0.12, 0.06, 0], [19.1, 0, 0.1], [30.55, 0.5, 0.5], [31.6, 0.36, 0.5], [34.2, 0.12, 1.2], [37.7, 0, 0.3]],
            breath: [[2.6, 0.5, 1], [6, 0, 1.4], [11, 0.35, 1.2], [12.8, 0.9, 0.2], [13.5, -0.2, 0.5], [15.2, 0.5, 0.8], [16.6, 0.9, 0.3], [18.4, 0.9, 0.3], [20.3, 1.5, 0.8], [30.1, 1.3, 0.7], [31.1, -0.3, 0.6], [33, 0.4, 1.2], [37.5, 0.8, 0.5], [39.5, -0.7, 1.5], [41.5, 0.4, 1.2]], holds: [[2.4, 1, 0.4], [42, 0, 0.6]],
            // (It swallows with its eyes: a toad presses them down on what it has in its mouth.)
            lid: [[0, 0.7, 0.1], [2.5, 0.25, 0.3], [2.9, 0.75, 0.1], [3.1, 0.05, 0.15], [12.76, 0.8, 0.1], [13.3, 1, 0.1], [13.75, 0.3, 0.2], [14.1, 1, 0.12], [14.6, 0.35, 0.25], [15.5, 0, 0.15], [17.0, 1, 0.05], [17.25, 0, 0.12], [18.8, 1, 0.05], [19.05, 0, 0.12], [20.2, 0.3, 0.4], [30.3, 0.35, 0.4], [31.3, 0, 0.08], [37.6, 0.5, 0.15], [38.2, 0.1, 0.4], [40.6, 0.55, 0.9]], pupil: [[0, 0.9, 0.1], [3, 1.3, 0.4], [11, 1.45, 1], [13.3, 1, 0.3], [15.5, 0.6, 0.15], [20, 1, 0.6], [31.3, 0.65, 0.12], [34, 1.2, 1]],
            cross: [[15.5, 0.35, 0.3], [16.7, 0, 0.2], [18.0, 0.35, 0.3], [18.7, 0, 0.1], [38.3, 0.6, 0.6], [40.9, 0.15, 0.6]], tilt: [[6.5, 0.07, 1], [9, -0.05, 1], [11.2, 0, 0.8], [15.6, 0.14, 0.4], [16.8, 0, 0.2], [32.8, 0.12, 0.8], [35, -0.12, 0.9], [37.6, 0, 0.4], [40.6, 0.05, 0.9]],
            arch: [[11.2, 0.08, 0.9], [12.78, -0.06, 0.2, 0], [13.7, 0.03, 0.6], [20.4, -0.05, 0.8], [33, 0, 1], [39.5, 0.05, 1.4]], bow: [[8.4, 0.08, 1.4], [11.2, 0.12, 0.9], [12.78, -0.06, 0.18, 0], [13.6, 0, 0.5], [20.4, -0.1, 0.8], [32.6, -0.12, 0.8], [38, 0.04, 0.8]],
            lash: [[11.6, 0.5, 0.4], [12.7, 0, 0.1], [24, 0.4, 0.6], [30, 0, 0.5], [39, 0.35, 0.8]], lashes: [[0, 1.7, 0.1]], lift: [[14.2, 0.5, 0.5], [16, 0, 0.5], [21, 0.4, 0.6], [31, 0, 0.5]], tremble: [[27.8, 0.5, 0.5], [29.8, 0, 0.3]],
        }, sings(LAMP), { throat: HICS.flatMap((n) => [[n.t - 0.03, n.full, 0.06, 0], [n.t + 0.14, 0.02, 0.3, 0]]) }),
    },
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
            tip: [[2.6, -0.04, 0.6], [4.2, 0.03, 0.2], [7.8, -0.125, 1.1], [15.6, -0.112, 0.4], [18.8, -0.04, 0.9], [21.4, -0.09, 0.4], [25.5, 0, 0.9], [26.8, -0.1, 0.7], [31, 0.02, 1.1]],
            sink: [[2.6, -0.015, 0.6], [4.15, 0.015, 0.2], [7.7, -0.07, 1], [15.6, -0.088, 0.4], [18.8, -0.02, 0.9], [21.4, -0.045, 0.35], [25.5, 0.0, 0.9], [26.8, -0.035, 0.6], [31, 0.015, 1.2]],
            arch: [[4.15, 0.06, 0.2], [7.8, -0.07, 1], [18.8, 0.04, 0.9], [26.8, -0.05, 0.7], [31, 0.05, 1.1]], lean: [[21.4, 0.05, 0.5], [25.6, 0.0, 0.9]], bow: [[4.2, 0.12, 0.2], [7.8, -0.1, 1], [19, 0.08, 0.9], [21.4, -0.08, 0.4], [31, 0.14, 1.2]],
            tremble: [[16.2, 0.55, 0.5], [18.3, 0, 0.3]], swing: [[4.4, 0.3, 0.3], [7, 0, 0.6], [25.4, -0.3, 0.6]], lash: [[0, 0, 0.1], [28.2, 0.45, 0.5], [31.6, 0.2, 0.8]], lashes: [[0, 1.6, 0.1]], lift: [[7.8, 0.35, 0.9], [18.8, 0, 0.9], [27.6, 0.4, 0.5], [31.5, 0.1, 0.8]],
        }, sings(FIRST), sings(SONG), sings(LAST)),
    },
    // After the rain. It settles, its chin to the moss; its eyes go, come back, and go. Asleep, it breathes slow and deep, and a note gets out of it.
    // That wakes it. Who was that? Nobody. It has another look, to be sure; and settles again, slower than before.
    croon_dozes: {
        creature: 'croon', time: 32, marks: {}, notes: DREAMT, how: { supple: 1.2 },
        place: [[0, 0, 0, 0], [32, 0, 0, 0]],
        parts: together({
            sink: [[0, 0, 0.1], [1.6, 0.008, 1.6, 0], [6.4, 0.014, 2.4, 0], [19.55, -0.016, 0.22], [21.4, -0.004, 0.9, 0], [24.6, 0.014, 3, 0]],
            tip: [[0, 0, 0.1], [2.2, 0.035, 1.8, 0], [7.2, 0.065, 2.6, 0], [19.55, -0.03, 0.22], [21.4, 0, 0.9, 0], [25, 0.07, 3.2, 0]],
            nod: [[2.4, 0.08, 1.6, 0], [7.6, 0.17, 2.8, 0], [19.55, -0.06, 0.2], [20.6, 0, 0.6], [25.2, 0.18, 3.4, 0]],
            lid: [[0, 0.25, 0.1], [3, 0.55, 1.6, 0], [5.1, 0.15, 0.3], [7.4, 0.72, 2, 0], [9.6, 0.35, 0.4], [11.2, 0.88, 2, 0], [13.2, 1, 1.4, 0], [19.5, 0, 0.08], [21.9, 0.1, 0.5], [24.4, 0.6, 2.2, 0], [26.4, 0.3, 0.4], [28.4, 1, 2.6, 0]],
            pupil: [[0, 1, 0.1], [19.5, 1.45, 0.12], [23, 1, 1.4]],
            look: [[0, 0, 0.1, 0.1], [19.7, 0.5, -0.04, 0.22], [20.7, -0.55, -0.02, 0.3], [21.8, 0.25, 0.04, 0.4], [23, 0, 0.1, 0.8]],
            tilt: [[20.0, 0.14, 0.25], [21, -0.12, 0.3], [22.4, 0, 0.6]],
            // (Asleep it does not breathe as it does awake: slow, and all the way.)
            holds: [[12.6, 1, 1.2], [19.5, 0, 0.25], [27.6, 1, 1.6]],
            breath: [[12.8, 0.7, 1.6], [14.6, -0.5, 1.8], [16.4, 0.8, 1.6], [18.2, -0.4, 0.8], [27.8, 0.7, 1.8], [29.8, -0.5, 1.8], [31.6, 0.7, 1.6]],
            tremble: [[19.5, 0.4, 0.15], [20.4, 0, 0.6]], lash: [[19.6, 0.25, 0.3], [21.5, 0, 1.2]],
        }, sings(DREAMT)),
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
