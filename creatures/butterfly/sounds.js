// A butterfly hatching: its case shivering, splitting and gripped; its wings opened with a whisper, and when it lets go, its first beats.
import { HATCH } from "../../motion/hatch.js";
export const SOUNDS = {
    hatch_first(time, { goes, tread }) {
        const S = HATCH.hatch_first, P = S.parts, out = []; for (const [i, [t, v]] of P.shiver.entries()) if (v > 0.5 && t < 60) out.push({ at: t, graph: { matter: 'ruffle', long: 0.3, often: 16, hz: 3600 }, gain: 0.007, seed: 1 + i }); for (const [i, [t, to, over]] of P.split.entries()) if (to > 0.1 && t < 22) for (let k = 0; k < 5; k++) out.push({ at: t + over * ((0.37 + 0.618 * (k + 3 * i)) % 1), graph: tread(0.004, 'litter', { hard: 1 }), gain: 0.012 + 0.012 * to, seed: 2 + k + 5 * i });
        for (const [i, holds] of Object.values(S.grips).entries()) for (const [k, [t, , , over]] of holds.entries()) out.push({ at: t + over, graph: tread(0.002, 'litter', { hard: 0.6 }), gain: 0.008, seed: 1 + i + 4 * k });
        for (const [i, [t, to, over]] of P.open.entries()) if (i && over < 1.2) out.push({ at: t, graph: { matter: 'whisper' }, gain: 0.005 + 0.002 * Math.abs(to - P.open[i - 1][1]) / over, seed: 3 + i }); out.push({ at: 66.9, graph: { matter: 'ruffle', long: 1.6, often: 17, hz: 3400 }, gain: 0.008, seed: 7 });
        const beats = []; for (let t = S.lets + 0.1; t < time - 0.3; t += 1 / S.rate) beats.push([t, Math.exp(-Math.max(0, t - S.lets - 3) / 3)]); return [...out, ...goes.whispered(beats, 0.008)].filter((e) => e.at >= 0);
    },
};
