// The ant that sails on a petal: its feet as any ant's; and the wind, which has it. (So small a leaf is not heard at all.)
import { blowing } from "../../sound/things.js";
/** [when, x, z (m/s), over (s)]: when it is taken, each time (motion/sails.js). */
export const WIND = { ant_sails: blowing([[0, 1, 0, 0.1], [27.3, 5, 0, 1.5], [31.0, 1.5, 0, 1.5], [38.8, 3, 0, 0.6], [39.9, 1.5, 0, 0.5], [40.4, 4, 0, 0.6], [41.8, 1.5, 0, 0.8], [43.8, 6, 0, 1.6], [50, 7, 0, 2], [57, 4, 0, 2]]) };
export const SOUNDS = { ant_sails: (time, { marks, goes, sound }) => (marks ? goes.pattering(marks, sound.feet) : []) };
