// The spider counting its brood: its feet as any spider's; its eggs ticking as they are turned (13 s, 57 s), and the litter as the young scatter (33 s).
export const SOUNDS = {
    spider_counts(time, { marks, goes, sound, tread }) {
        return marks ? [...goes.pattering(marks, sound.feet, undefined, 0.5), ...[[13.1, 5], [57.6, 4]].flatMap(([t, n]) => Array.from({ length: n }, (_, i) => ({ at: t + 0.34 * i + 0.2, graph: tread(0.002, 'litter', { hard: 0.6 }), gain: 0.012, seed: 3 + i }))), ...Array.from({ length: 12 }, (_, i) => ({ at: 33 + 0.07 * i, graph: tread(0.002, 'litter', { hard: 1 }), gain: 0.012, seed: 1 + i }))] : [];
    },
};
