// What the stilts do (act.js's scores). Everything slowly: a leg that long is three seconds going there and coming back.
const all = (...P) => { const out = {}; for (const p of P) for (const [k, keys] of Object.entries(p)) out[k] = [...(out[k] ?? []), ...keys]; for (const k of Object.values(out)) k.sort((a, b) => a[0] - b[0]); return out; };
/** A note: when (s), how long, how high (1 as it speaks), how fast it throbs (a second), how loud (0..1). */
const note = (t, long, high = 1, throb = 5, full = 1) => ({ t, long, high, throb, full });
/** What its body does for its notes: a long breath first, its head put up and out, its lips a little open, and all of its ribs let go. */
const calls = (notes) => {
    const out = { breath: [], holds: [], jaw: [], throat: [], nod: [], ears: [], lid: [] };
    for (const [i, n] of notes.entries()) {
        const before = notes[i - 1], after = notes[i + 1], first = !before || n.t - before.t - before.long > 2, last = !after || after.t - n.t - n.long > 2;
        if (first) { out.breath.push([n.t - 1.9, 1.35, 1.6]); out.holds.push([n.t - 2, 1, 0.4]); out.nod.push([n.t - 0.5, -0.42, 0.9]); out.ears.push([n.t - 0.4, 0.5, 0.7]); out.lid.push([n.t + 0.1, 0.5, 0.6]); }
        out.breath.push([n.t, last ? -0.8 : 0.1, n.long]); out.throat.push([n.t - 0.03, 0.9 * n.full, 0.25], [n.t + n.long - 0.15, 0, 0.3]); out.jaw.push([n.t - 0.1, 0.06 + 0.08 * n.full, 0.35], [n.t + n.long - 0.2, last ? 0 : 0.04, 0.4]);
        if (last) { out.breath.push([n.t + n.long + 0.6, 0.4, 1.4]); out.holds.push([n.t + n.long + 2, 0, 1]); out.nod.push([n.t + n.long, 0, 1.1]); out.lid.push([n.t + n.long + 0.2, 0, 0.5]); }
    }
    return out;
};
/** How it walks: its body is short for its legs, so a hind foot would come down on the fore one before it. The two on a side go nearly together, the fore one first out of the way. */
const AMBLE = { beat: 2.45, on: [0, 0.14, 0.5, 0.64], down: [0.63, 0.58], lift: 0.42, ahead: [-0.05, -0.02], follow: 0.45 };
/** How the young one goes: at a trot, its feet flung up; and as it walks by its mother. It is worked out as large as her, and set down this small: `by` is where it is beside her (m). */
export const SMALL = 0.42;
const TROT = { beat: 1.02, on: [0, 0.5, 0.5, 0], down: [0.5, 0.48], lift: 0.6, ahead: [-0.04, 0], follow: 0.5 }, by = (...K) => K.map(([t, x, z, yaw]) => [t, x / SMALL, z / SMALL, yaw]);
const COME = [note(10.6, 1.9, 1.15, 5, 0.8)], HERE = [note(12.9, 0.35, 1.0, 8), note(13.5, 0.6, 1.35, 9)], WARM = [note(27.6, 1.5, 0.85, 4, 0.5)], MINE = [note(26.2, 0.5, 1.1, 8, 0.6)];
/** Where on the flats those two are, so far to the left (m): there is water there under both of them. */
const POOL = 6.3;
/** The same, the other way round: what it did to its left it does to its right. (`size`: how large it is set down.) */
const turned = (S, size = 1) => ({ ...S, place: S.place.map(([t, x, z, yaw]) => [t, POOL / size - x, z, -yaw]), stamps: S.stamps?.map((s) => ({ ...s, leg: (s.leg + 2) % 4 })), parts: Object.fromEntries(Object.entries(S.parts).map(([k, keys]) => [k, ['look', 'tilt', 'roll'].includes(k) ? keys.map(([t, v, ...r]) => [t, -v, ...r]) : keys])) });
const CALL =[note(16.2, 1.5, 1.0, 5), note(18.0, 2.4, 1.5, 4.5, 0.9)];
// The file: how fast it goes (m/s), when one of them walks into the next; one of it goes until `stops`, then from `goes` on (it stands at 0 between). And how it goes, half asleep: `k`, so that no two nod together.
const PACE = 1.32, BUMP = 16.0, HAIL = [note(17.6 + 1.6, 1.4, 1.0, 5, 0.9), note(17.6 + 3.2, 1.9, 1.4, 4.5, 0.8)], PIPE = [note(21.8, 0.5, 1.3, 9, 0.5)];
const files = (stops, goes, back = 0) => ({ place: [[-0.8, 0, -PACE * stops - 1.1, 0], [0, 0, -PACE * stops, 0], [stops, 0, 0, 0], ...(back ? [[stops + 0.6, 0, 0, 0], [stops + 3.7, 0, -back, 0]] : []), [goes, 0, -back, 0], [goes + 2.2, 0, 1.4 - back, 0], [goes + 13, 0, 1.4 - back + PACE * 10.8, 0]], runs: [{ from: -0.8, to: stops - 1, ...AMBLE }, { from: goes + 0.4, to: goes + 12, ...AMBLE }] });
const HALF = (k) => ({
    bow: [[-0.8, 0.2 + 0.04 * Math.sin(k), 0.2], [4 + k, 0.28, 2]], crook: [[-0.8, 0.1, 0.2]], nod: [[-0.8, 0.45, 0.2], [2.5 + k, 0.55, 1.6], [6 + k, 0.42, 1.6]], look: [[-0.8, 0.05 * Math.cos(2 * k), 0.06, 0.2], [3 + k, 0.12 * Math.sin(3 * k), 0.07, 1.8]], ears: [[-0.8, 0.1, 0.2]],
    lid: [[-0.8, 0.5, 0.2], [2.4 + k, 0.9, 0.6], [5.0 + k, 0.45, 0.5]], lift: [[-0.8, 0.1, 0.2]], lash: [[-0.8, 0.12, 0.2], [33, 0.15, 1]], lashes: [[0, 0.33 + 0.02 * k, 0.1]], roll: [[14.6, 0.03 * Math.sin(4 * k), 1.6], [29, 0, 1.4]],
});
export const STILTS = {
    // It comes over the flats before anybody is up, its head hanging, half asleep. It stops. It puts its head up, and calls; and listens, one ear and then the other. Far off somebody has heard. It shakes one wet foot, as if that had been why it stopped, and goes on.
    stilt_crosses: {
        creature: 'stilt', time: 41, marks: {}, notes: CALL, afar: [note(22.4, 1.4, 1.25, 5), note(24.0, 2.6, 1.0, 4.5)],
        place: [[-0.8, 0, -15.3, 0], [0, 0, -14.1, 0], [10.4, 0, 0, 0], [31.9, 0, 0, 0], [34.0, 0.15, 1.4, 0.15], [42, 2.6, 11.6, 0.2]],
        runs: [{ from: -0.8, to: 9.2, ...AMBLE }, { from: 32.3, to: 41.4, ...AMBLE }],
        stamps: [{ leg: 3, t: 30.2, lift: 0.9, takes: 2.6 }],
        parts: all({
            bow: [[-0.8, 0.22, 0.2], [9.2, 0.3, 1.2], [12.4, 0.02, 1.8], [14.6, -0.42, 1.6], [21.4, -0.3, 1.4], [27.0, 0.12, 1.8], [32.4, 0.2, 1.6]],
            crook: [[-0.8, 0.1, 0.2], [14.6, -0.15, 1.6], [21.4, 0.1, 1.4], [32, 0.1, 1.2]],
            nod: [[-0.8, 0.5, 0.2], [12.2, 0.2, 1.4], [20.8, 0.15, 1.2], [26.8, 0.55, 1.6], [31, 0.4, 1.4]],
            look: [[-0.8, 0, 0.06, 0.2], [4.5, -0.12, 0.08, 1.8], [10.8, 0.1, 0.12, 1.4], [13.0, 0.5, 0, 1.6], [20.8, 0.5, 0, 1], [22.3, 0.8, -0.02, 0.9], [26.4, 0.15, 0.3, 1.5], [31, 0.1, 0.05, 1.3], [35.5, 0.25, 0, 1.6]],
            tilt: [[20.9, 0.14, 1.0], [23.6, -0.1, 1.2], [26.4, 0, 1], [28, -0.12, 1], [30.6, 0, 0.8]],
            ears: [[-0.8, 0.1, 0.2], [12.8, -0.4, 0.8], [20.6, -0.6, 0.5], [22.0, -0.2, 0.6], [26.8, 0.15, 1.2]] /* (pricked as its head is turned, an ear goes into its neck) */, ears2: [[21.0, 0.7, 0.4], [22.2, 0, 0.3], [25.2, 0.4, 0.4], [26.6, 0, 0.8]],
            lid: [[-0.8, 0.55, 0.2], [3.2, 0.95, 0.5], [5.6, 0.45, 0.6], [10.4, 0.25, 0.6], [12.6, 0.05, 0.5], [21, 0, 0.4], [26.5, 0.25, 0.8], [33, 0.35, 1.2]], pupil: [[0, 1.1, 0.1], [22.4, 1.4, 0.5], [28, 1, 1.5]],
            roll: [[27.4, -0.04, 1.6], [30.6, 0, 1.2]], sink: [[14.4, -0.05, 1.6], [26.6, 0.04, 1.6], [31, 0, 1.2]], arch: [[14.2, -0.07, 1.6], [20.8, 0, 1.4], [26.8, 0.06, 1.6], [31.4, 0, 1.2]], tip: [[14.4, -0.05, 1.6], [20.9, 0, 1.4]],
            lift: [[-0.8, 0.1, 0.2], [14.6, 0.5, 1.2], [26.4, 0.15, 1.6]], lash: [[-0.8, 0.12, 0.2], [11, 0.3, 1], [33, 0.15, 1]], lashes: [[0, 0.35, 0.1]], shake: [[29.3, 0.35, 0.2], [30.0, 0, 0.4]],
        }, calls(CALL)),
    },
    // It walks on, and does not hear for a while that nobody is splashing behind it. It stops; it looks round; it calls. It stands quite still while its young one comes, and lets it in under itself, and puts its long face round to see that all of it is there.
    stilt_waits: turned({
        creature: 'stilt', time: 41.5, marks: {}, notes: [...COME, ...WARM],
        place: [[-0.8, 0, -10.6, 0], [0, 0, -9.5, 0], [8.2, 0, 0, 0], [32.4, 0, 0, 0], [34.6, 0, 1.4, 0], [44, 0, 11.6, 0]],
        runs: [{ from: -0.8, to: 7.2, ...AMBLE }, { from: 32.9, to: 43.4, ...AMBLE }],
        parts: all({
            bow: [[-0.8, 0.2, 0.2], [7.6, 0.1, 1.4], [10.0, -0.25, 1.2], [14.5, -0.05, 1.8], [20.4, 0.3, 1.8], [23.4, 0.62, 2.2], [30.4, 0.25, 2], [33, 0.2, 1.4]],
            crook: [[-0.8, 0.1, 0.2], [10, -0.1, 1.2], [21.4, 0.22, 2], [30.4, 0.1, 1.6]],
            nod: [[-0.8, 0.45, 0.2], [7.8, 0.2, 1.2], [14.6, 0.25, 1.4], [21.6, 0.55, 1.8], [30.4, 0.4, 1.6]],
            look: [[-0.8, 0, 0.06, 0.2], [8.6, 0.55, 0.08, 1.2], [10.1, 1.0, 0.05, 1.0], [17.0, 0.95, 0.04, 1.5], [19.6, 0.7, 0.04, 1.2], [21.4, -0.3, 0.05, 1.8], [23.2, -1.05, 0.06, 1.8], [30.2, -0.1, 0.05, 2], [36, -0.3, 0.06, 1.4], [39, 0, 0, 1.4]],
            tilt: [[13.4, 0.14, 0.9], [17, 0, 1.2], [24.2, -0.2, 1.2], [27, -0.05, 1], [30, 0, 1]],
            ears: [[-0.8, 0.1, 0.2], [7.4, 0.5, 0.5], [9.8, -0.5, 0.5], [14.2, -0.3, 0.8], [22.5, 0.25, 1], [32, 0.1, 1]], ears2: [[6.4, 0.6, 0.3], [7.5, 0, 0.5], [12.9, -0.4, 0.25], [14.4, 0, 0.8], [26.2, 0.4, 0.3], [27.4, 0, 0.8]],
            lid: [[-0.8, 0.5, 0.2], [7, 0.1, 0.5], [22.6, 0.3, 1], [28.5, 0.7, 1.4], [31.4, 0.3, 0.8]],
            roll: [[21.6, 0.035, 1.8], [30.6, 0, 1.6]], sink: [[10, -0.04, 1.4], [20, 0, 1.6], [23, -0.05, 1.8], [30.6, 0, 1.6]], arch: [[9.8, -0.05, 1.4], [20, 0, 1.4], [21.8, 0.09, 1.8], [30.6, 0, 1.6]],
            lift: [[-0.8, 0.1, 0.2], [10, 0.4, 1.2], [20, 0.15, 1.6]], lash: [[-0.8, 0.12, 0.2], [9, 0.3, 1], [22, 0.12, 1]], lashes: [[0, 0.35, 0.1]],
        }, calls([...COME, ...WARM])),
    }),
    // It has found that the water goes out in rings when it puts a foot in it. It does it again. It does it with the other foot. Somebody calls, a long way off: it is all alone out here. It runs, its ears flying, and does not stop until it is in under her; and from there looks out, and has not been anywhere.
    stiltling_follows: turned({
        creature: 'stiltling', time: 41.5, marks: {}, notes: [...HERE, ...MINE],
        place: by([-0.8, 2.3, -7.1, 0.35], [5.1, 2.3, -7.1, 0.35], [7.2, 2.3, -6.85, 0.2], [13.9, 2.3, -6.85, 0.2], [15.0, 2.36, -6.1, 0.0], [19.0, 2.1, -1.5, -0.1], [20.6, 1.35, -0.2, -0.95], [22.4, 0.05, -0.04, -1.5], [31.1, 0.05, -0.04, -1.5], [33.0, -1.15, 0.3, -1.0], [35.3, -1.75, 1.9, -0.1], [44, -1.8, 11.1, 0]),
        runs: [{ from: 14.1, to: 21.8, ...TROT }, { from: 31.7, to: 43.4, ...TROT, beat: 1.06, lift: 0.4 }],
        // (Its head goes up as each foot does, out of the way of its knee, and down after it to see.)
        stamps: [{ leg: 1, t: 1.6, lift: 0.7, takes: 0.9 }, { leg: 1, t: 4.0, lift: 0.85, takes: 0.9 }, { leg: 3, t: 8.0, lift: 0.85, takes: 0.85 }, { leg: 1, t: 9.6, lift: 0.7, takes: 0.8 }],
        parts: all({
            bow: [[-0.8, 0.6, 0.2], [0.3, 0.0, 0.5], [1.5, 0.75, 0.6], [2.6, -0.05, 0.6], [3.9, 0.75, 0.6], [5.0, -0.1, 0.8], [7.9, 0.6, 0.5], [8.45, 0.0, 0.4], [9.5, 0.7, 0.5], [11.3, -0.45, 0.5], [14.0, 0.1, 0.5], [21.8, 0.1, 0.8], [23.6, -0.5, 1.2], [29.6, 0.15, 1.2], [32, 0, 0.8]],
            crook: [[-0.8, 0.25, 0.2], [11.3, -0.2, 0.5], [14, 0, 0.5], [23.6, -0.25, 1.2], [29.6, 0.1, 1.2]],
            nod: [[-0.8, 0.5, 0.2], [2.6, 0.7, 0.35], [3.8, 0.4, 0.4], [5.0, 0.7, 0.35], [11.2, 0.0, 0.4], [14.2, -0.1, 0.5], [22.2, 0.1, 0.7], [23.8, -0.4, 1.0], [29.6, 0.25, 1.1], [32, 0.1, 0.8]],
            look: [[-0.8, 0.15, 0.04, 0.2], [2.8, 0.3, 0.04, 0.4], [5.6, -0.2, 0.05, 0.6], [8.9, -0.35, 0.04, 0.4], [11.2, -0.35, 0, 0.35], [12.2, 0.4, 0, 0.6], [12.75, -0.2, 0, 0.4], [14.2, 0, 0.03, 0.5], [23.0, 0.55, 0.05, 0.8], [25.6, 0.85, 0.04, 0.9], [29.4, 0.1, 0.06, 1.1], [34.5, 0.45, 0.05, 0.9], [38, 0.1, 0.08, 1]],
            tilt: [[2.8, 0.28, 0.4], [4.0, 0, 0.4], [5.2, -0.3, 0.4], [7.6, 0, 0.5], [9.1, 0.25, 0.4], [10.8, 0, 0.4], [24.4, 0.25, 0.7], [27, 0, 0.8]],
            ears: [[-0.8, -0.4, 0.2], [11.1, -0.8, 0.25], [14.1, 0.5, 0.4], [21.8, -0.3, 0.5], [29, 0.15, 1]], ears2: [[6.2, 0.6, 0.25], [7.2, 0, 0.3], [12, 0.8, 0.2], [12.6, 0, 0.3], [30.4, -0.6, 0.25], [31.2, 0, 0.4]],
            lid: [[0, 0, 0.1], [23.6, 0.2, 0.8], [27.4, 0.75, 1.0], [30.4, 0.1, 0.5]], pupil: [[0, 1.2, 0.1], [11.1, 1.6, 0.3], [22, 1.2, 1]],
            arch: [[1.4, 0.08, 0.5], [2.6, 0, 0.5], [11.2, -0.08, 0.4], [14, 0, 0.6]], sink: [[11.2, -0.05, 0.4], [13.8, 0.08, 0.4], [14.6, 0, 0.5], [22.4, 0.03, 0.9], [31.6, 0, 0.8]], roll: [[7.2, 0.05, 0.5], [9.2, -0.04, 0.5], [10.6, 0, 0.5]],
            lift: [[-0.8, 0.5, 0.2], [11.1, 1.0, 0.3], [14, 1.3, 0.4], [22, 0.5, 0.8], [29, 0.2, 1]], lash: [[-0.8, 0.5, 0.2], [11.2, 0, 0.3], [23, 0.7, 0.6], [29.5, 0.25, 1]], lashes: [[0, 1.1, 0.1]], shake: [[30.6, 0.5, 0.2], [31.3, 0, 0.3]],
        }, calls([...HERE, ...MINE])),
    }, SMALL),
    // A file of them, one behind another, in the mist. The first has heard something. It stops, and puts its head up, and the next stops behind it, as they have always done.
    stilt_leads: {
        creature: 'stilt', time: 41.5, marks: {}, notes: HAIL, afar: [note(24.4, 1.3, 1.25, 5), note(25.9, 2.4, 1.0, 4.5)],
        ...files(11, 30.2),
        parts: all(HALF(0.3), {
            bow: [[10.6, 0.05, 1.5], [13.0, -0.42, 1.6], [27.4, 0.05, 1.8], [31, 0.2, 1.6]], crook: [[13, -0.15, 1.6], [27.4, 0.1, 1.4]], nod: [[11.6, 0.1, 1.2], [23, 0.1, 1.2], [28, 0.5, 1.6]],
            look: [[11.2, 0.12, 0.05, 1.2], [13.2, -0.35, 0.02, 1.4], [16.4, 0.45, 0.02, 1.4], [24.6, 0.7, 0, 0.9], [28.4, 0, 0.06, 1.5], [35, 0.3, 0.05, 1.6]], tilt: [[14, -0.12, 1], [23, 0.12, 1], [27, 0, 1.2]],
            ears: [[10.8, -0.5, 0.5], [28, 0.1, 1]], ears2: [[12.6, 0.6, 0.35], [14.2, -0.5, 0.35], [15.8, 0, 0.5], [24.5, -0.5, 0.35], [26.6, 0, 0.7]], lid: [[10.6, 0.05, 0.4], [28.2, 0.35, 1]],
            arch: [[12.6, -0.06, 1.6], [27.6, 0, 1.6]], sink: [[12.8, -0.05, 1.6], [27.8, 0, 1.6]], lift: [[12.8, 0.45, 1.2], [28, 0.12, 1.4]],
        }, calls(HAIL)),
    },
    // The second stops where it always stops. Then something walks into it. It does not jump: there is too much of it for that; but all of it goes up a little. It looks round, a long way round, and goes on looking.
    stilt_second: {
        creature: 'stilt', time: 41.5, marks: {},
        ...files(12.3, 31.6),
        parts: all(HALF(1.7), {
            bow: [[12, 0.0, 1.5], [BUMP + 0.12, -0.5, 0.35], [BUMP + 1.2, -0.12, 1.2], [27.6, 0.1, 1.6], [32.4, 0.2, 1.4]], crook: [[BUMP + 1.4, 0.1, 1.2]], nod: [[12.6, 0.25, 1.3], [BUMP + 0.14, -0.2, 0.35], [BUMP + 1.5, 0.3, 1.1], [28, 0.45, 1.4]],
            look: [[12.4, -0.15, 0.04, 1.2], [BUMP + 0.16, 0.3, 0, 0.35], [BUMP + 1.0, 1.15, 0.02, 1.1], [23.0, 1.0, 0, 0.8], [25.0, 1.2, 0, 0.7], [27.2, 0, 0.05, 1.6], [36.5, 0.75, 0.02, 1.2], [39.0, 0, 0.05, 1.2]], tilt: [[BUMP + 1.8, 0.2, 1], [24.6, -0.1, 1], [27.4, 0, 1]],
            ears: [[12.4, -0.2, 0.6], [BUMP + 0.08, 0.95, 0.22], [BUMP + 1.4, 0.4, 0.8], [27.6, 0.1, 1]], ears2: [[21, 0.5, 0.3], [22, 0, 0.4]], lid: [[12.2, 0.4, 0.6], [BUMP + 0.06, -0.1, 0.12], [19.6, 0.45, 0.6], [28, 0.4, 1]], pupil: [[0, 1, 0.1], [BUMP + 0.1, 1.5, 0.2], [20, 1, 1]],
            sink: [[BUMP + 0.12, -0.07, 0.4], [BUMP + 1.4, 0.02, 1], [26, 0, 1]], arch: [[BUMP + 0.12, -0.12, 0.35], [BUMP + 1.4, 0.04, 1.1], [27, 0, 1.2]], tip: [[BUMP + 0.1, 0.05, 0.35], [BUMP + 1.3, 0, 1]],
            // (Its tail hangs well to one side of it as it dozes, and is kept there: there is a head where it would hang.)
            lift: [[BUMP + 0.1, 0.9, 0.25], [BUMP + 1.6, 0.2, 1]], swing: [[12.6, -1.7, 1.8], [BUMP + 0.3, -2.4, 0.5], [21.5, -0.7, 1.6], [31.4, 0, 1.6]], lash: [[12.4, 0, 1], [BUMP + 0.4, 0.25, 0.4], [21.8, 0.9, 1], [26, 0.4, 1], [31, 0.12, 1]], breath: [[BUMP + 0.1, 1.2, 0.35], [BUMP + 1.0, -0.6, 1.8], [BUMP + 3, 0, 1]],
        }),
    },
    // The third has been asleep since some time before it was light. It is the last to hear of it. It comes back to itself with its nose in somebody; and looks at the water, at the sky: at anything else.
    stilt_dozes: {
        creature: 'stilt', time: 41.5, marks: {},
        ...files(BUMP - 0.4, 33.9, 1.15),
        parts: all(HALF(2.9), {
            bow: [[0, 0.16, 1], [BUMP + 0.04, 0.22, 0.3], [BUMP + 3.0, -0.22, 1.3], [22, -0.08, 1.4], [30, 0.12, 1.6], [34, 0.22, 1.4]], crook: [[BUMP + 0.04, 0.3, 0.3], [BUMP + 3.0, -0.2, 1.3], [22, 0, 1.4]], nod: [[0, 0.3, 1], [BUMP, 0.25, 0.14, 0], [BUMP + 0.25, 0.5, 0.3], [BUMP + 2.6, -0.05, 1.2], [22, 0.2, 1.2], [30, 0.5, 1.6]],
            look: [[BUMP + 0.3, 0.04, 0, 0.4], [BUMP + 3.2, 0.75, 0, 0.8], [20.8, -0.55, -0.02, 0.8], [23.2, 0.35, 0.08, 0.9], [24.4, 0.8, -0.04, 0.7], [27.5, 0.1, 0.05, 1.4]], tilt: [[BUMP + 0.6, 0.18, 0.5], [BUMP + 2.2, 0, 0.6], [23.6, -0.14, 0.8], [27, 0, 1]],
            ears: [[0, 0.3, 0.8], [BUMP + 0.04, 0.9, 0.16], [BUMP + 0.7, -0.6, 0.4], [18.8, 0, 0.5], [21, 0.35, 0.8], [30, 0.2, 1]], ears2: [[19.4, 0.5, 0.3], [20.4, 0, 0.4]], lid: [[0, 0.95, 0.5], [BUMP + 0.22, -0.15, 0.1], [BUMP + 1.4, 0.1, 0.3], [29.5, 0.45, 1], [35.5, 0.9, 1.4], [37.6, 0.3, 0.3], [39.4, 0.85, 1]], pupil: [[0, 0.8, 0.1], [BUMP + 0.3, 1.7, 0.2], [24, 1, 2]],
            sink: [[BUMP + 0.4, 0.03, 0.5], [30, 0, 1.2]], arch: [[BUMP + 0.4, -0.1, 0.5], [22, 0.04, 1.2], [30, 0, 1.2]], tip: [[BUMP + 0.3, -0.05, 0.5], [BUMP + 2, 0, 1]],
            lift: [[BUMP + 0.3, 1.0, 0.3], [BUMP + 3, 0.2, 1.2]], breath: [[BUMP + 0.3, 1.3, 0.4], [BUMP + 2.4, -0.7, 2], [BUMP + 4.6, 0, 1]],
        }),
    },
    // The smallest goes beside the first, two steps to its one. It stops when that does, and stretches up to hear what there is; and is the only one to have seen what happened behind.
    stiltling_along: {
        creature: 'stiltling', time: 41.5, marks: {}, notes: PIPE,
        place: by([-0.8, 0, -PACE * 11.2 - 1.1, 0], [0, 0, -PACE * 11.2, 0], [11.2, 0, 0, 0], [31.4, 0, 0, 0], [33.2, 0, 1.2, 0], [44, 0, 1.2 + PACE * 10.6, 0]),
        runs: [{ from: -0.8, to: 10.6, ...TROT, beat: 0.83, lift: 0.4 }, { from: 31.6, to: 43.6, ...TROT, beat: 0.88, lift: 0.4 }], stamps: [{ leg: 1, t: 28.2, lift: 0.5, takes: 0.8 }],
        parts: all({
            bow: [[-0.8, 0, 0.2], [12.2, -0.5, 1], [15.2, -0.35, 0.8], [27, 0.3, 1], [30.6, 0, 1]], crook: [[12.2, -0.2, 1], [15.2, -0.1, 0.8], [27, 0, 1]], nod: [[-0.8, 0.15, 0.2], [12.2, -0.2, 0.9], [15.4, 0.05, 0.6], [27, 0.4, 0.8], [30.6, 0.1, 1]],
            look: [[-0.8, 0.1, 0.06, 0.2], [5, -0.4, 0.06, 0.8], [8, 0.2, 0.06, 0.8], [12.2, -0.5, 0.03, 0.9], [BUMP + 0.3, 0.85, 0, 0.35], [19.8, -0.6, 0, 0.6], [21.2, 1.0, 0.02, 0.6], [24.6, 0.3, 0, 0.6], [27, 0.2, 0.06, 0.9], [31, 0, 0.06, 0.8], [36, 0.6, 0.04, 0.8], [38.4, 0, 0.06, 0.9]],
            tilt: [[12.6, 0.2, 0.6], [BUMP + 0.4, -0.1, 0.4], [BUMP + 1.6, 0.3, 0.6], [20, 0, 0.6], [21.6, -0.25, 0.6], [25, 0, 0.6]], ears: [[-0.8, 0.1, 0.2], [11.6, -0.6, 0.35], [BUMP + 0.3, -0.1, 0.35], [26, 0, 0.8]], ears2: [[BUMP + 0.5, 0.6, 0.2], [BUMP + 1.6, 0.2, 0.25], [BUMP + 2.6, 0, 0.4]],
            lid: [[0, 0.05, 0.1]], pupil: [[0, 1.2, 0.1], [BUMP + 0.2, 1.6, 0.2], [24, 1.2, 1]], lift: [[-0.8, 0.5, 0.2], [BUMP + 0.3, 1.2, 0.3], [23, 0.5, 1]], lash: [[-0.8, 0.5, 0.2], [BUMP + 1.4, 1.1, 0.4], [24, 0.4, 1]], lashes: [[0, 1.1, 0.1]],
            sink: [[12.2, -0.05, 0.8], [15, 0, 0.8], [27, 0.04, 0.8], [30.4, 0, 0.8]], arch: [[12.2, -0.06, 0.8], [15, 0, 0.8]], roll: [[27.4, -0.04, 0.6], [29.6, 0, 0.6]],
        }, calls(PIPE)),
    },
};
