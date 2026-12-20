// The shoal skimming shallow tidal water with its broad bill (marks.skims), and draining silt and water back onto the flat (marks.drains).
export function also(act, { kept, pan = 0, quieter = 1 }) {
    const marks = kept?.about.marks, time = kept?.about.time, out = []; if (!marks) return out;
    for (const [i, [a, b]] of (marks.skims ?? []).entries()) out.push({ at: a, graph: { matter: 'skim', long: Math.max(0.4, b - a), sweeps: Math.max(2, Math.round((b - a) / 1.15)) }, gain: 0.36 * quieter, pan, seed: 3 + i });
    for (const [i, t] of (marks.drains ?? []).entries()) out.push({ at: t, graph: { matter: 'drain', long: 1.35 }, gain: 0.26 * quieter, pan, seed: 11 + i });
    return out.filter((e) => e.at < time - 0.2);
}
