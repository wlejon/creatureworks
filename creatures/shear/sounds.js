// The shear: in its act of a high cross-gust (marks.gust) it asks the world for a gale.
export function also(act, { kept, weather, quieter = 1 }) {
    const marks = kept?.about.marks, time = kept?.about.time, out = []; if (!marks) return out;
    if (marks.gust) { const [a, b] = marks.gust; out.push(...weather.gale(a, Math.max(2, b - a), quieter)); }
    return out.filter((e) => e.at < time - 0.2);
}
