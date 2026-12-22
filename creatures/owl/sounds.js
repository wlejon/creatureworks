// What is heard of the owl: next to nothing, and that is what it is. Its feathers as it shakes them, the snow that falls from it, its claws on dead wood, the bough let go of.
// Its wings are soft at their edges: a breath of low air where they push hardest, no more. What it listens for, small and dull under the snow; and its coming down on that.
import { LEAVE, OFTEN, SETTLE, SHAKE, SPEC, TOUCH } from './motion.js';
import { some, tread } from '../../sound/kit.js';
const [F] = SPEC.flights;

const hunts = (time, kit) => {
    const { air, struck, pipe } = kit, out = [];
    // The air in the tops of the pines.
    for (const [t, long, loud] of [[0.4, 6, 0.050], [6.2, 5.5, 0.040], [12.2, 4, 0.030], [TOUCH + 1.2, 5, 0.045]]) out.push(kit.weather.wind(t, long, loud, 300, 760));
    // Another of its kind, a long way behind it among the trees: low soft hoots, each a little lower than the last. It is what makes it look round; and it calls again when all is done.
    for (const [from, n, loud] of [[0.12, 3, 0.022], [TOUCH + 6.55, 4, 0.018]]) for (let i = 0; i < n; i++) out.push({ at: from + 0.42 * i + 0.03 * some(i, 0.37), graph: pipe({ long: 0.30, f: [[0, 196 - 5 * i], [0.08, 212 - 6 * i], [0.30, 188 - 6 * i]], a: [[0, 0], [0.07, 1], [0.17, 0.75], [0.30, 0]], second: 0.22, air: 0.03 }), gain: loud * (0.75 + 0.25 * some(i, 0.61)), pan: -0.35, far: 0.7, echo: 0.6, seed: 3 + i });
    /** Clots of snow coming down on snow. */
    const patter = (from, to, n, loud, seed) => { for (let i = 0; i < n; i++) out.push({ at: from + (to - from) * some(i + seed) ** 1.4, graph: air({ long: 0.07, f: [[0, 1500 + 900 * some(i, 0.37)], [0.07, 520]], a: [[0, 0], [0.004, 1], [0.02, 0.35], [0.07, 0]], q: 0.7 }), gain: loud * (0.25 + 0.75 * some(i, 0.73) ** 3), pan: 0.8 * (some(i, 0.41) - 0.5), seed: 1 + i % 17 }); };
    // It turns its head right round and back: feather over feather, hardly to be heard.
    for (const [t, long, loud] of [[1.0, 0.85, 0.012], [3.98, 0.70, 0.011], [7.52, 0.3, 0.006], [8.72, 0.3, 0.006]]) out.push({ at: t, graph: { matter: 'ruffle', long, often: 5, hz: 1500 }, gain: loud, seed: 2 + Math.round(t) });
    // It shakes: its head, its back, its tail, six times a second and more; what it throws off comes down.
    out.push({ at: SHAKE[0], graph: { matter: 'ruffle', long: SHAKE[1] - SHAKE[0], often: OFTEN, hz: 1900 }, gain: 0.085, seed: 4 }); patter(SHAKE[0] + 0.75, SHAKE[1] + 0.9, 46, 0.020, 3);
    // It is under there: it gnaws, stops, runs a little, stops. Each time the owl has moved its head to hear it from somewhere else.
    for (const [from, to, every] of [[7.55, 8.35, 0.085], [9.15, 9.55, 0.075], [9.98, 10.38, 0.070], [10.75, 11.25, 0.066], [LEAVE + 1.0, LEAVE + 1.6, 0.080], [TOUCH - 0.95, TOUCH - 0.45, 0.066]]) for (let t = from, i = 0; t < to; t += every * (0.7 + 0.6 * some(i++, 0.53))) out.push({ at: t, graph: air({ long: 0.035, f: [[0, 1250 + 500 * some(i, 0.31)], [0.035, 800]], a: [[0, 0], [0.004, 1], [0.035, 0]], q: 1.3 }), gain: 0.012 * (0.5 + 0.5 * some(i, 0.29)), pan: 0.12, far: 0.4, seed: 1 + i % 13 });
    // It goes: its claws let go of the wood, the bough springs up and swings, and its snow drops.
    for (const [i, t] of [LEAVE - 0.16, LEAVE - 0.11, LEAVE - 0.03].entries()) out.push({ at: t, graph: struck({ freq: 1500 + 420 * i, hard: 0.004, modes: [[1, 0.012, 1], [1.7, 0.008, 0.6]] }), gain: 0.022, seed: 3 + i });
    out.push({ at: LEAVE - 0.02, graph: struck({ freq: 132, hard: 0.006, modes: [[1, 0.13, 1], [2.63, 0.05, 0.45], [4.9, 0.02, 0.2]] }), gain: 0.060, seed: 6 }); patter(LEAVE + 0.55, LEAVE + 1.0, 22, 0.022, 9);
    // Its wings: two pushes as it goes, and the ones it stops itself with; between them nothing.
    for (const [t, hard] of [[LEAVE - 0.05, 0.7], [LEAVE + 0.32, 0.45], [TOUCH - 0.42, 0.6], [TOUCH - 0.12, 1.0]]) out.push({ at: t, graph: air({ long: 0.34, f: [[0, 170], [0.14, 330], [0.34, 190]], a: [[0, 0], [0.12, 1], [0.34, 0]], q: 0.6, color: 'brown' }), gain: 0.075 * hard, seed: 2 + Math.round(10 * t) % 9 });
    // (And as it comes at us, low: one long breath, more felt than heard, gone before it strikes.)
    out.push({ at: TOUCH - 1.75, graph: air({ long: 1.5, f: [[0, 190], [1.05, 430], [1.5, 260]], a: [[0, 0], [0.95, 1], [1.5, 0]], q: 0.5, color: 'brown' }), gain: 0.040, seed: 5 });
    // Feet first through the crust, its breast after them; what it threw up comes down about it.
    out.push({ at: TOUCH - 0.01, graph: tread(0.34, 'snow', { hard: 1.5, long: 0.20 }), gain: 0.10, seed: 5 }, { at: TOUCH + 0.09, graph: air({ long: 0.42, f: [[0, 900], [0.10, 1700], [0.42, 640]], a: [[0, 0], [0.05, 1], [0.18, 0.4], [0.42, 0]], q: 0.6 }), gain: 0.15, seed: 7 }); patter(TOUCH + 0.25, TOUCH + 1.05, 60, 0.024, 21);
    out.push({ at: TOUCH + 0.06, graph: pipe({ long: 0.075, f: [[0, 5200], [0.03, 6100], [0.075, 4700]], a: [[0, 0], [0.008, 1], [0.05, 0.6], [0.075, 0]], second: 0.10, air: 0.10 }), gain: 0.012, seed: 2 });
    // It shifts on what it holds; folds its wings; settles.
    for (const [t, hard, gain] of [[0.79, 0.6, 0.06], [2.47, 0.35, 0.022], [2.97, 0.35, 0.020]]) out.push({ at: TOUCH + t, graph: tread(0.16, 'snow', { hard, long: 0.25 }), gain, seed: 8 + Math.round(t) });
    // (Its wings let out over it, and stirred: the ends of its feathers draw over the snow.)
    for (const [t, long, gain] of [[1.70, 0.6, 0.016], [2.5, 0.35, 0.008], [3.78, 0.4, 0.009]]) out.push({ at: TOUCH + t, graph: { matter: 'ruffle', long, often: 3, hz: 1300 }, gain, seed: 14 + Math.round(t) });
    out.push({ at: TOUCH + F.fold[0], graph: { matter: 'ruffle', long: F.fold[1] * 0.8, often: 4, hz: 1700 }, gain: 0.035, seed: 9 }); for (const [i, t] of SETTLE.entries()) out.push({ at: t, graph: { matter: 'ruffle', long: i ? 0.26 : 0.42, often: 5, hz: 1600 }, gain: i ? 0.014 : 0.018, seed: 10 + i });
    // (A still morning: all of it is lifted together until it can be heard, what is soft as far over its place as what is loud.)
    return out.filter((e) => e.at < time).map((e) => ({ ...e, gain: 7.4 * e.gain }));
};
export const SOUNDS = { owl: hunts };
