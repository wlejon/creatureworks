// A stag: the hind's body (and her pictures), with a mouth that opens. His thick neck, his mane and his antlers come after (viewer/wear.js, antlers.js).
// Places of his mouth are millimetres: how far back of a line before his nose, and how high.
import { DEER, deerOpts, deerParts } from "/lib/nature/deer.js";
import { horn } from "./measured.js";
import { mouth } from "./jaw.js";
import { pinna } from "./pinna.js";
const at = ([x, y]) => [0, y / 1000, (1080 - x) / 1000], HINGE = [250, 1420], head = DEER.of.head, jaw = DEER.bones.length;
export const STAG = { ...DEER, bones: [...DEER.bones, ['jaw', at(HINGE), head]], at: [...DEER.at, at(HINGE)], of: { ...DEER.of, jaw } };
export const STAG_MOUTH = mouth({ at, K: 0.001, line: [[5, 1392], [40, 1387], [80, 1387], [110, 1389], [135, 1393]], hinge: HINGE, wide: 75, gap: 5.8, shut: 2.1 });
/** (His chin, and the bone of his jaw under his cheek: what the cut takes is given back below it.) */
export const stagParts = () => [...deerParts(false), { bone: jaw, a: at([42, 1369]), b: at([100, 1368]), ra: 0.014, rb: 0.016, flat: 1.7, melt: 0.012 }, ...STAG_MOUTH.cuts];
export const stagOpts = (real) => {
    const deer = deerOpts(false);
    return { ...deer, more(t) {
        deer.more({ ...t, ear: pinna(t, STAG) });
        STAG_MOUTH.tongue(t, horn, { of: STAG.of, from: 128, to: 40, r: 8, color: () => [0.16, 0.05, 0.05] });
        // (He has none above, before: a hard pad they bite on.)
        STAG_MOUTH.teeth(t, horn, { of: STAG.of, r: 3.4, color: () => [0.3, 0.27, 0.2], row: [], below: [[25, 3, 7], [27, 9, 7], [31, 15, 6], [36, 20, 5]] });
    } };
};
