// The one that dances for somebody drums on the ground and purrs; hers is told by what she does. Each lands where it hops.
import { STRUTS } from "../../motion/strut.js";
export const SOUNDS = Object.fromEntries(Object.entries(STRUTS).map(([name, S]) => [name, (time, { struck, tread, ground }) => [S.he, S.she].filter(Boolean).flatMap((w, j) => {
    const K = w.parts?.drum ?? [], all = []; for (let i = 0; i + 1 < K.length; i++) if (K[i][1] > 0.3) for (let t = K[i][0], k = 0; t < K[i + 1][0] && t < time - 0.3; t += 0.077, k++) all.push({ at: t, graph: struck({ freq: 190 + 25 * (k % 3), hard: 0.004, modes: [[1, 0.04, 1], [2.2, 0.02, 0.5]] }), gain: 0.08 * K[i][1] * (k % 4 ? 0.6 : 1), pan: j ? 0.3 : -0.1, seed: 1 + k % 5 });
    for (const [i, h] of (w.hops ?? []).entries()) all.push({ at: h.t + h.takes, graph: tread(0.04, ground), gain: 0.2, pan: j ? 0.3 : -0.1, seed: 1 + i % 9 }); return all; })]));
