// A stag in October (act.js's scores). He carries his neck low and out, and his breath smokes (marks.steam: steam.js).
/** A roar: his head put out and up along his neck, his mouth round, his belly drawn in as it goes out of him. -> keys to add to each part. */
export const roars = (t, long, hard = 1, up = 0) => ({
    bow: [[t - 0.75, 0.1, 0.6], [t - 0.1, 0.62 - up, 0.45], [t + long, 0.42, 0.9]], nod: [[t - 0.7, 0.18, 0.5], [t - 0.15, -0.72 * hard, 0.45], [t + long - 0.1, -0.1, 0.8]],
    jaw: [[t - 0.1, 0.4 * hard, 0.28], [t + 0.45 * long, 0.33 * hard, 0.4], [t + 0.75 * long, 0.4 * hard, 0.3], [t + long - 0.1, 0.05, 0.3], [t + long + 0.4, 0, 0.3]], throat: [[t - 0.5, 0.5 * hard, 0.5], [t, 1.1 * hard, 0.3], [t + long, 0, 0.6]],
    breath: [[t - 0.9, 1.5 * hard, 0.7], [t - 0.05, -1.3 * hard, 1.1 * long], [t + long + 0.2, 0.7, 0.7]], holds: [[t - 1, 1, 0.3], [t + long + 1.4, 0, 0.8]], ears: [[t - 0.4, 0.75, 0.3], [t + long + 0.2, -0.5, 0.3]], arch: [[t - 0.2, 0.09 * hard, 0.5], [t + long, 0, 0.8]],
    tip: [[t - 0.3, 0.05 * hard, 0.6], [t + long, 0, 0.9]], tremble: [[t, 0.5 * hard, 0.3], [t + long, 0, 0.4]], lid: [[t - 0.2, 0.55, 0.4], [t + long, 0.05, 0.3]],
});
/** A bark after it: one short breath each. */
export const barks = (...at) => ({ jaw: at.flatMap((t) => [[t, 0.26, 0.1], [t + 0.2, 0.04, 0.14]]), breath: at.flatMap((t) => [[t - 0.22, 0.7, 0.18], [t, -0.6, 0.2]]), nod: at.flatMap((t) => [[t - 0.1, -0.5, 0.14], [t + 0.2, -0.28, 0.2]]), throat: at.flatMap((t) => [[t - 0.05, 0.7, 0.1], [t + 0.22, 0.1, 0.16]]) });
/** Several sets of keys as one, in their order. */
const all = (...sets) => { const out = {}; for (const s of sets) for (const [k, keys] of Object.entries(s)) (out[k] ??= []).push(...keys); for (const k of Object.keys(out)) out[k].sort((a, b) => a[0] - b[0]); return out; };
export { all as together };
const ROARS =[[10.2, 3.4], [27.6, 4.4], [57.2, 5]], BARKS = [14.6, 15.4, 16.2, 33.0];
const THRASH = [45.2, 45.75, 46.3, 46.85, 47.4, 47.95, 48.5];
export const RUT = {
    // He comes up out of the mist with his neck held low, and stops, and has the wind. He says what he has to say to the whole fen, and three times more, shortly. He listens, first one ear and then the other. Nothing.
    // He says it again, harder. Nothing; he licks his nose. And then, behind that, a long way off: somebody. His head is up before he knows it. He does not move at all.
    // He turns himself to it, all his length. He rakes the ground; he puts his antlers down into the sedge and tears it up. He stands as tall as he is. And he answers, and goes on answering after his breath has gone.
    stag_roars: {
        creature: 'stag', time: 72, marks: { steam: [...ROARS.map(([t, l]) => ({ t, over: l, hard: 1 })), ...BARKS.map((t) => ({ t, over: 0.22, hard: 0.6 }))], casts: THRASH.map((t) => ({ t: t - 0.05, over: 0.3, n: 8, bone: 'head', speed: 0.8, size: 0.16, up: 0.5, above: 0.35, about: 0.3 })) },
        place: [[-0.8, 0, -5.2, 0], [0, 0, -4.5, 0], [4.6, 0, 0, 0], [37.5, 0, 0, 0], [43, -0.25, 0.15, 1.0], [64.6, -0.25, 0.15, 1.0], [69, 2.3, 1.3, 1.15], [72.8, 6, 2.8, 1.15]],
        stamps: [{ leg: 1, t: 43.8, lift: 0.22, scrapes: 0.5, takes: 0.5 }, { leg: 1, t: 44.5, lift: 0.22, scrapes: 0.5, takes: 0.5 }, { leg: 3, t: 50.6, lift: 0.22, scrapes: 0.5, takes: 0.5 }],
        parts: all({
            bow: [[-0.8, 0.5, 0.2], [5, 0.1, 0.9], [18, 0.15, 0.8], [36.2, -0.12, 0.3], [41, 0.25, 1], [44.8, 1.75, 0.6], [49.2, 0.1, 0.9], [51, -0.12, 0.8], [64, 0.35, 1.2]],
            nod: [[-0.8, 0, 0.2], [5.4, -0.3, 0.7], [7.6, -0.1, 0.6], [17.4, 0.05, 0.6], [34.4, 0.15, 0.4], [36.2, 0.05, 0.3], [44.8, 0.55, 0.6], [49.4, 0, 0.8], [52, -0.12, 0.8], [64, 0.05, 1]],
            // (Where he has heard it: well round to his left.)
            look: [[-0.8, 0, 0, 0.2], [3, -0.25, 0, 0.8], [5.6, 0.3, -0.1, 0.8], [7.8, -0.15, 0, 0.8], [9.4, 0.1, 0, 0.6], [18.4, -0.5, 0, 0.6], [20.6, 0.35, 0, 0.7], [23.2, -0.1, 0.05, 0.8], [25.8, 0.1, 0, 0.8], [36.15, 1.1, 0, 0.35], [38.6, 0.7, 0, 1.6], [41.4, 0.22, 0, 1], [44.6, 0, 0.1, 0.6], [49.6, 0.22, 0, 0.8], [53.4, 0.1, 0, 1], [64, 0.1, 0, 1]],
            tilt: [[18.6, 0.08, 0.5], [20.6, -0.06, 0.5], [23, 0, 0.6]],
            wring: [...THRASH.map((t, i) => [t, (i % 2 ? -1 : 1) * 0.5, 0.42]), [49, 0, 0.5], [35, 0, 0.2]], roll: [...THRASH.map((t, i) => [t, (i % 2 ? -1 : 1) * 0.04, 0.45]), [49, 0, 0.5]],
            ears: [[-0.8, 0, 0.2], [18, -0.7, 0.3], [34.2, 0.1, 0.4], [36.1, -1, 0.1], [44.6, 0.7, 0.3], [49.4, -0.8, 0.3]], ears2: [[6, 0.8, 0.2], [7.4, 0, 0.3], [19.2, 1, 0.2], [21, 0, 0.25], [22.6, 0.9, 0.2], [24.4, 0, 0.3], [66, 0.6, 0.3]],
            lid: [[-0.8, 0.1, 0.2], [23.4, 0.35, 0.8], [34.2, 0.45, 0.6], [36.05, 0, 0.08], [45, 0.6, 0.3], [49.4, 0, 0.3]], pupil: [[0, 1, 0.1], [36.1, 1.7, 0.3], [64, 1.2, 2]],
            holds: [[35.9, 1, 0.1], [40, 0, 1]], breath: [[35.95, 1.3, 0.3]], lift: [[0, 0.1, 0.2], [36.1, 0.8, 0.2], [44, 0.3, 1], [50, 0.8, 0.4], [66, 0.3, 1]], swing: [[8, 0.6, 0.14], [8.2, -0.6, 0.14], [8.4, 0, 0.2], [24.6, 0.6, 0.14], [24.8, -0.6, 0.14], [25, 0, 0.2]],
            jaw: [[34.6, 0.09, 0.2], [35, 0, 0.2], [35.2, 0.07, 0.15], [35.5, 0, 0.15]], sink: [[-0.8, 0.01, 0.2], [44.7, 0.07, 0.6], [49.4, 0, 0.8], [51, -0.012, 0.8]], lean: [[36.2, -0.04, 0.3], [40, 0, 1], [44.8, 0.05, 0.6], [49.3, 0, 0.8]], tip: [[44.8, 0.1, 0.6], [49.3, -0.04, 0.8]], arch: [[44.8, 0.06, 0.6], [49.3, 0, 0.7]],
            shake: [[49.8, 0.8, 0.12], [50.6, 0, 0.3]],
        }, ...ROARS.map(([t, l], i) => roars(t, l, [0.9, 1.05, 1.1][i], i === 2 ? 0.1 : 0)), barks(...BARKS)),
    },
    // The other, a long way off: nobody, till he puts his head up out of the sedge and says so.
    stag_answers: {
        creature: 'stag', time: 72, marks: { steam: [{ t: 36, over: 3.2, hard: 1 }, { t: 53, over: 2.6, hard: 1 }, { t: 63, over: 4, hard: 1 }] },
        place: [[-0.8, 28.5, 10.6, -2.75], [26.5, 28.5, 10.6, -2.75], [34.6, 24.9, 1.9, -2.75], [72.8, 24.9, 1.9, -2.75]],
        parts: all({
            bow: [[-0.8, 1.75, 0.2], [26, 0.5, 1.5], [41, 0.05, 1], [48, 0.1, 1], [68, 0.1, 1]], nod: [[-0.8, 0.1, 0.2], [41, 0, 0.6]], look: [[-0.8, 0.1, 0.2, 0.2], [8, -0.2, 0.2, 1], [26, 0, 0, 1], [41, 0.5, 0, 1]],
            ears: [[-0.8, 0.2, 0.2], [26, -0.6, 0.5]], lift: [[26, 0.5, 0.6]], lid: [[0, 0.1, 0.2]],
        }, roars(36, 3.2), roars(53, 2.6), roars(63, 4)),
    },
};
