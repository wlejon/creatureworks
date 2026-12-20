// The hummingbird at a bud: its hum, a little quieter than as it flies; its chips; its bill tapping the bud; and the bud: five petals let go at once, and their edges after.
import { SIPS } from "../../motion/sips.js";
export const ACTS = { hummingbird_sips: { hum: { gain: 0.03 } } };
export const SOUNDS = {
    hummingbird_sips(time, { marks, goes, sound, tread, name }) {
        const S = SIPS[name];
        return marks ? [...goes.humming(name, sound.hum, marks, time), ...S.chips.map(([t, n], i) => ({ at: t, graph: { matter: 'bird', who: 'hummer', says: 'chip', of: 1 + i, count: n }, gain: 0.045, seed: 1 + i, pan: 0.2 })), ...S.taps.map(([t, v], i) => ({ at: t, graph: tread(0.003, 'litter', { hard: 0.8 }), gain: 0.035 * v, seed: 2 + i })), { at: S.springs, graph: { matter: 'flutter', size: 0.04, beats: [[0, 1], [0.06, 0.5], [0.11, 0.3]] }, gain: 0.16, seed: 3 }, { at: S.springs + 0.05, graph: { matter: 'ruffle', long: 0.7, often: 9, hz: 2600 }, gain: 0.03, seed: 4 }].filter((e) => e.at >= 0) : [];
    },
};
