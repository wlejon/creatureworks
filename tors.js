// What the tor does (act.js's scores). Mostly nothing, as hard as it can.
const DROP = 24.3, SNEEZE = 34.0;
const all = (...P) => { const out = {}; for (const p of P) for (const [k, keys] of Object.entries(p)) out[k] = [...(out[k] ?? []), ...keys]; for (const k of Object.values(out)) k.sort((a, b) => a[0] - b[0]); return out; };
/** A stone, from before it begins. */
const STONE = { draw: [[-1, 1, 0.1]], lid: [[-1, 1, 0.05]], ears: [[-1, 0.7, 0.1]], look: [[-1, 0, 0, 0.1]], bow: [[-1, -0.1, 0.1]], nod: [[-1, 0.05, 0.1]], holds: [[-1, 1, 0.1]], breath: [[-1, 0, 0.1]] };
/** In again, all at once, and its eyes shut tight. */
const slam = (t) => ({ draw: [[t, 1, 0.24, 0]], lid: [[t - 0.1, 0, 0.05], [t + 0.06, 1, 0.1]], ears: [[t - 0.08, 0.9, 0.12]], nod: [[t, 0.05, 0.2, 0]], bow: [[t, -0.1, 0.22, 0]], look: [[t + 0.02, 0, 0, 0.2]], breath: [[t - 0.1, 0.9, 0.15], [t + 1.5, 0.7, 1]], tremble: [[t + 0.4, 0.35, 0.2], [t + 1.8, 0, 0.8]], tilt: [[t, 0, 0.2]], jaw: [[t, 0, 0.1]] });
/** An eye open, and as much of its head put out as it dares: `far` 0..1. */
const peeks = (t, far, over = 1.1) => ({ lid: [[t, 0.5, 0.4], [t + 0.5, 0.15, 0.4]], draw: [[t + 0.3, 1 - far, over]], ears: [[t + 0.5, 0.1, 0.6]], look: [[t + 0.2, 0, -0.04, 0.4]], breath: [[t + 0.4, 0.3, 0.8]] });
/** A blink, at a good moment. */
const blinks = (...T) => ({ lid: T.flatMap((t) => [[t, 1, 0.08], [t + 0.15, 0.04, 0.1]]) });
/** Up on its feet, and nearer, its nose put out. */
const nears = (t) => ({ draw: [[t, 0, 1.1]], tip: [[t + 2.4, -0.03, 0.8]], roll: [[t + 3.2, 0.02, 0.6], [t + 4.2, -0.02, 0.7], [t + 5.2, 0, 0.7]], holds: [[t, 0, 0.6]], lift: [[t + 2.6, 0.5, 0.6]] });
const TOGETHER = 27.3, ACHOO = 29.6, FLAT = { quick: 0.55, folds: 0.45 };
export const TORS = {
    // Two stones on a moor, rather near each other. One has a look at the other: only a stone. The other has a look: only a stone, with a nose. They both know what they saw, and each is a better stone than ever. It is a long time before anybody is so bold as to be the first. Nose to nose. Then one of them sneezes.
    tor_meets: {
        creature: 'tor', time: 42, marks: {}, how: { supple: 0.7 }, lies: [[-9, 19.6], [ACHOO + 0.3, 80, FLAT]],
        place: [[-1, 0, -2.25, 0], [22.8, 0, -2.25, 0], [26.6, 0, -1.645, 0], [42, 0, -1.645, 0]],
        parts: all(STONE, peeks(7.4, 0.42), { pupil: [[-1, 1, 0.1], [8.6, 1.3, 0.3], [13.6, 0.7, 0.1], [17, 1.2, 1]] }, { lid: [[9.3, 1, 0.08], [9.45, 0.05, 0.1]], tilt: [[9.6, 0.14, 0.6]], draw: [[10.6, 0.9, 0.9]], look: [[9.2, 0, 0.04, 0.5]] }, peeks(12.2, 0.4, 0.9), slam(13.75),
            peeks(17.0, 0.55, 1.6), { draw: [[18.3, 0.12, 1.4]], lid: [[18.1, 0, 0.3]], tilt: [[18.6, -0.1, 0.8], [20.4, 0, 0.8]] }, nears(19.8), blinks(21.4, 25.6),
            { look: [[22, 0, 0.02, 0.6], [26.2, 0, 0.04, 0.5]], bow: [[22, 0.0, 1], [26.3, 0.02, 0.8]], nod: [[22, 0, 1], [26.4, -0.08, 0.7], [TOGETHER + 0.3, -0.02, 0.5]], sniff: [[25.4, 0.7, 0.2], [26.4, 0, 0.2], [TOGETHER, 0.9, 0.2], [TOGETHER + 1, 0, 0.2]], breath: [[25.4, 0.8, 0.4], [26.2, 0.2, 0.4], [TOGETHER, 0.8, 0.3]], ears: [[22, -0.2, 0.8], [27, -0.45, 0.5]], lid: [[27.2, 0.35, 0.5]] },
            // (It is this one that sneezes.)
            { draw: [[ACHOO - 1.0, 0.12, 0.8], [ACHOO - 0.06, 0, 0.1, 0]], nod: [[ACHOO - 1.1, -0.28, 0.9], [ACHOO - 0.06, 0.1, 0.09, 0]], jaw: [[ACHOO - 1.0, 0.2, 0.8], [ACHOO - 0.07, 0.4, 0.07, 0]], breath: [[ACHOO - 1.1, 1.5, 0.9], [ACHOO - 0.07, -1.4, 0.12, 0]], lid: [[ACHOO - 1, 0.75, 0.6], [ACHOO - 0.1, 1, 0.06]], throat: [[ACHOO - 0.9, 0.25, 0.7], [ACHOO - 0.06, 0.9, 0.05, 0], [ACHOO + 0.16, 0, 0.1, 0]], shake: [[ACHOO, 0.35, 0.06], [ACHOO + 0.4, 0, 0.4]], holds: [[ACHOO - 1.3, 1, 0.2]] }, slam(ACHOO + 0.55),
            // (And has to look whether anybody noticed.)
            peeks(35.6, 0.3), blinks(38.4), { draw: [[39.8, 1, 1.4]], lid: [[40.4, 1, 0.5]] }),
    },
    tor_met: {
        creature: 'tor', time: 42, marks: {}, how: { supple: 0.7 }, lies: [[-9, 20.6], [ACHOO + 0.12, 80, FLAT]],
        place: [[-1, 0, 0, 0], [23.6, 0, 0, 0], [27.0, 0, 0.62, 0], [42, 0, 0.62, 0]],
        parts: all(STONE, peeks(3.4, 0.5, 1.4), blinks(5.9), { look: [[5.2, 0.12, -0.04, 0.6], [6.4, 0, 0, 0.5]], sniff: [[5.0, 0.7, 0.2], [5.8, 0, 0.2]], pupil: [[-1, 1, 0.1], [8.2, 0.65, 0.1], [12, 1.2, 1], [13.6, 0.7, 0.1], [18, 1.2, 1]] }, slam(8.5),
            peeks(12.6, 0.36, 0.7), slam(13.95), peeks(17.9, 0.5, 1.5), { draw: [[19.6, 0.15, 1.3]], lid: [[19.2, 0, 0.3]], tilt: [[19.4, 0.12, 0.7], [21.2, 0, 0.8]] }, nears(20.9), blinks(20.5, 24.4, 28.2),
            { look: [[22.6, 0, 0.02, 0.6], [26.2, 0, 0.04, 0.5]], bow: [[22.6, 0.0, 1], [26.6, 0.02, 0.8]], nod: [[22.6, 0, 1], [26.8, -0.08, 0.6], [TOGETHER + 0.5, -0.02, 0.4]], sniff: [[26.2, 0.7, 0.2], [27, 0, 0.2]], breath: [[26.2, 0.8, 0.4], [27, 0.2, 0.4]], ears: [[22.6, -0.2, 0.8], [27.2, -0.45, 0.5]], lean: [[ACHOO - 0.6, -0.04, 0.5]] }, { draw: [[ACHOO - 0.5, 0.1, 0.4]], holds: [[ACHOO, 1, 0.1]] }, slam(ACHOO + 0.14),
            peeks(37.6, 0.28), { lid: [[39.0, 1, 0.08], [39.2, 0.05, 0.1], [41.0, 1, 0.5]], draw: [[40.6, 1, 1.2]] }),
    },
    // There are some stones on a moor. After a good while one of them opens an eye. Nobody. A nose comes out, and tries the air; the rest of the head; then all of it gets up, and sets off over the moss on the tips of its toes, very pleased to be out. Something calls. It is a stone. It has been a stone all along. (It was not a good place to put one's nose.) It has not sneezed. Stones do not.
    tor_stone: {
        creature: 'tor', time: 46, marks: {}, how: { supple: 0.7 },
        lies: [[-9, 12.2], [DROP, 60, { quick: 0.55, folds: 0.45 }]],
        place: [[-1, 0, -0.9, 0], [15.4, 0, -0.9, 0], [17.4, 0.03, -0.35, 0.05], [19.4, 0.07, 0.2, 0.08], [21.6, 0.1, 0.62, 0.08], [46, 0.1, 0.62, 0.08]],
        parts: {
            // (In; its nose out, and in again; out; and in, all at once.)
            draw: [[-1, 1, 0.1], [5.4, 0.72, 1.4], [7.4, 0.5, 1.0], [9.6, 0.1, 1.5], [12.6, 0, 1.2], [DROP + 0.12, 1, 0.26, 0], [30.2, 0.75, 0.9], [SNEEZE - 2.0, 0.6, 1.4], [SNEEZE - 0.06, 0.2, 0.1, 0], [SNEEZE + 0.35, 1, 0.3, 0], [40.6, 0.9, 1]],
            look: [[-1, 0, 0, 0.1], [4.6, 0.3, 0, 0.4], [5.9, -0.25, 0, 0.5], [7.2, 0, -0.05, 0.6], [8.6, 0.35, -0.1, 0.7], [10.1, -0.45, -0.12, 0.9], [11.6, 0, 0, 0.6], [16.4, 0.18, 0.08, 0.8], [18.2, -0.2, 0.05, 0.9], [20.0, 0.05, 0.12, 0.8], [22.6, 0.12, 0.2, 0.5], [23.75, -0.55, -0.2, 0.22], [DROP + 0.1, 0, 0, 0.2], [29.0, 0.4, 0, 0.4], [30.6, -0.2, 0.08, 0.5], [SNEEZE - 1.8, 0, -0.1, 0.8], [SNEEZE + 1.4, 0.4, 0, 0.3], [37.4, -0.35, 0, 0.5], [39.5, 0, 0, 0.5]],
            bow: [[-1, -0.1, 0.1], [9.6, -0.2, 1.4], [12.4, 0.05, 1.2], [14.9, -0.22, 0.7], [17, -0.05, 1], [22.2, 0.1, 0.8], [23.7, -0.3, 0.2], [DROP + 0.1, -0.1, 0.25, 0], [SNEEZE - 1.6, -0.22, 1.3], [SNEEZE - 0.06, 0.06, 0.1, 0], [SNEEZE + 0.4, -0.1, 0.4]],
            nod: [[-1, 0.05, 0.1], [7.4, -0.12, 0.8], [8.2, 0.02, 0.4], [9.0, -0.15, 0.5], [10, 0, 0.8], [14.8, -0.12, 0.6], [16.6, 0.05, 0.8], [22.4, 0.08, 0.7], [23.7, -0.15, 0.18], [DROP + 0.1, 0.05, 0.2, 0], [SNEEZE - 1.7, -0.2, 1.3], [SNEEZE - 0.06, 0.1, 0.08, 0], [SNEEZE + 0.5, 0.05, 0.4]],
            jaw: [[-1, 0, 0.1], [8.9, 0.05, 0.3], [10.4, 0, 0.4], [22.9, 0.12, 0.3], [23.3, 0, 0.15], [SNEEZE - 1.5, 0.16, 1.1], [SNEEZE - 0.08, 0.42, 0.07, 0], [SNEEZE + 0.2, 0, 0.15, 0]], throat: [[SNEEZE - 1.2, 0.25, 0.8], [SNEEZE - 0.06, 0.9, 0.05, 0], [SNEEZE + 0.16, 0, 0.1, 0]],
            // (It does not breathe while it is a stone, if it can help it.)
            holds: [[-1, 1, 0.1], [12, 0, 0.8], [23.7, 1, 0.1], [45.5, 0, 0.4]], breath: [[-1, 0, 0.1], [7.6, 0.6, 0.35], [8.1, 0, 0.3], [8.5, 0.7, 0.3], [9.0, 0.1, 0.4], [9.4, 0.9, 0.5], [10.6, -0.3, 1.2], [23.72, 0.9, 0.2], [DROP + 1.4, 0.75, 1], [29.6, -0.35, 1.6], [SNEEZE - 2, 0.9, 0.8], [SNEEZE - 1, 1.5, 0.8], [SNEEZE - 0.07, -1.4, 0.12, 0], [SNEEZE + 0.8, 0.5, 0.4], [40.0, -0.9, 2.0], [43, 0, 1]],
            lid: [[-1, 1, 0.05], [3.9, 0.55, 0.5], [5.3, 1, 0.1], [5.5, 0.4, 0.15], [7.0, 0.1, 0.4], [9.2, 1, 0.08], [9.36, 0.05, 0.1], [11.2, 1, 0.08], [11.36, 0.02, 0.1], [18.6, 1, 0.09], [18.8, 0.05, 0.1], [22.6, 0.4, 0.4], [23.68, 0, 0.06], [DROP + 0.05, 1, 0.12], [28.6, 0.62, 0.5], [30.1, 1, 0.1], [30.3, 0.35, 0.16], [SNEEZE - 1.6, 0.7, 0.9], [SNEEZE - 0.1, 1, 0.06], [SNEEZE + 1.1, 0.15, 0.1], [36.9, 0.45, 0.3], [40.4, 1, 0.7]],
            pupil: [[-1, 1, 0.1], [23.7, 0.7, 0.08], [28, 1.25, 0.5], [SNEEZE + 1, 0.75, 0.1], [38, 1.1, 1]], ears: [[-1, 0.7, 0.1], [6.6, 0.1, 0.5], [9.8, -0.4, 0.5], [17, 0, 0.8], [23.66, -0.7, 0.08], [DROP, 0.9, 0.15], [30.4, 0.3, 0.6], [SNEEZE - 0.08, 0.9, 0.06], [36, -0.1, 0.5], [40.4, 0.6, 0.6]],
            sniff: [[7.5, 0.9, 0.1], [9.2, 0, 0.2], [30.8, 0.6, 0.2], [31.6, 0, 0.2]],
            // (On tiptoe; down into the moss, its nose first; and lifted off the ground by what stones do not do.)
            tip: [[14.6, -0.05, 0.7], [16, -0.015, 0.8], [22.2, 0.05, 0.8], [23.7, -0.05, 0.2], [DROP + 0.2, 0, 0.3], [SNEEZE - 0.05, 0.02, 0.09, 0], [SNEEZE + 0.3, 0, 0.4, 0]], sink: [[14.7, -0.02, 0.6], [22.2, 0.0, 0.8], [23.68, -0.02, 0.15], [DROP, 0, 0.2], [SNEEZE - 0.12, -0.07, 0.08, 0], [SNEEZE + 0.16, -0.005, 0.2]],
            roll: [[15.6, 0.025, 0.6], [16.6, -0.025, 0.7], [17.8, 0.025, 0.8], [19, -0.025, 0.8], [20.2, 0.02, 0.8], [21.6, 0, 0.8]], shake: [[SNEEZE, 0.35, 0.06], [SNEEZE + 0.5, 0, 0.5]], tremble: [[DROP + 0.6, 0.4, 0.2], [27.4, 0, 1], [SNEEZE - 1.2, 0.3, 0.6], [SNEEZE, 0, 0.1]], lift: [[14.8, 0.5, 0.5], [22, 0.2, 0.6], [23.7, -0.3, 0.15]],
        },
    },
};
