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
const CALL =[note(16.2, 1.5, 1.0, 5), note(18.0, 2.4, 1.5, 4.5, 0.9)];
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
            ears: [[-0.8, 0.1, 0.2], [12.8, -0.4, 0.8], [20.6, -0.6, 0.5], [26.8, 0.15, 1.2]], ears2: [[21.0, 0.7, 0.4], [22.2, 0, 0.3], [25.2, -0.5, 0.4], [26.6, 0, 0.8]],
            lid: [[-0.8, 0.55, 0.2], [3.2, 0.95, 0.5], [5.6, 0.45, 0.6], [10.4, 0.25, 0.6], [12.6, 0.05, 0.5], [21, 0, 0.4], [26.5, 0.25, 0.8], [33, 0.35, 1.2]], pupil: [[0, 1.1, 0.1], [22.4, 1.4, 0.5], [28, 1, 1.5]],
            roll: [[27.4, -0.04, 1.6], [30.6, 0, 1.2]], sink: [[14.4, -0.05, 1.6], [26.6, 0.04, 1.6], [31, 0, 1.2]], arch: [[14.2, -0.07, 1.6], [20.8, 0, 1.4], [26.8, 0.06, 1.6], [31.4, 0, 1.2]], tip: [[14.4, -0.05, 1.6], [20.9, 0, 1.4]],
            lift: [[-0.8, 0.1, 0.2], [14.6, 0.5, 1.2], [26.4, 0.15, 1.6]], lash: [[-0.8, 0.12, 0.2], [11, 0.3, 1], [33, 0.15, 1]], lashes: [[0, 0.35, 0.1]], shake: [[29.3, 0.35, 0.2], [30.0, 0, 0.4]],
        }, calls(CALL)),
    },
};
