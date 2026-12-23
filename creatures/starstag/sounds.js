// The stag of stars: its feet are stars, and ring where they come down, a note of a scale each.
import { struck } from "../../sound/kit.js";
const SCALE = [1, 1.125, 1.25, 1.5, 1.6667, 2, 2.25, 2.5];
export const stepped = (act, e, i) => (act === 'stag_stars' ? { ...e, graph: struck({ freq: 523.25 * SCALE[(5 * i + (i >> 2)) % 8], hard: 0.0012, modes: [[1, 1.6, 1], [2.76, 0.7, 0.4], [5.4, 0.3, 0.2], [8.9, 0.12, 0.1]] }), gain: 0.05 * Math.min(1.5, e.graph.how?.speed ?? 1) } : e);
