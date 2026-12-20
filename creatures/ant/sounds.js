// The ant that sails on a leaf: its feet as any ant's; the leaf ruffling as it is caught; and the wind, which has it (asked of the world): heard to take it.
import { some } from "../../sound/kit.js";
export const SOUNDS = {
    ant_sails(time, { marks, goes, sound, weather }) {
        const ruffle = (at, long, often, hz, gain, seed) => ({ at, graph: { matter: 'ruffle', long, often, hz }, gain, seed });
        return marks ? [...goes.pattering(marks, sound.feet), ...[[9.4, 0.14], [39.5, 0.1], [40.9, 0.12]].map(([t, g], i) => ruffle(t, 0.35, 9, 2600, 0.5 * g, 1 + i)), weather.wind(27.3, 5.2, 0.16), weather.wind(38.8, 1.6, 0.08), weather.wind(40.4, 2.0, 0.1), weather.wind(43.8, 6.5, 0.2, 500, 1700), weather.wind(50, 9, 0.2, 500, 1500), ...Array.from({ length: 22 }, (_, i) => ruffle((i < 6 ? 28.3 + 0.55 * i : 44.9 + 0.62 * (i - 6)) + 0.2 * some(i), 0.25, 11, 2400, 0.02 + 0.03 * some(i, 0.41), 5 + i))] : [];
    },
};
