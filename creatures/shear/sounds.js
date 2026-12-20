// The shear: smooth wind-rush over its outstretched wings during a silent glide (marks.glide). In its act of a high cross-gust (marks.gust) it asks the world for a gale.
export function also(act, { kept, air, weather, pan = 0, quieter = 1 }) {
    const marks = kept?.about.marks, time = kept?.about.time, out = []; if (!marks) return out;
    if (marks.glide) { const [a, b] = marks.glide, long = Math.max(1, b - a); out.push({ at: a, graph: air({ long, f: [[0, 380], [0.35 * long, 820], [0.7 * long, 640], [long, 360]], a: [[0, 0], [0.2 * long, 0.85], [0.75 * long, 0.7], [long, 0]], q: 0.55 }), gain: 0.24 * quieter, pan, seed: 7 }); }
    if (marks.gust) { const [a, b] = marks.gust; out.push(...weather.gale(a, Math.max(2, b - a), quieter)); }
    return out.filter((e) => e.at < time - 0.2);
}
