// The shoal skimming shallow tidal water with its broad bill (marks.skims), and draining silt and water back onto the flat (marks.drains).
import { loudFor, waded } from "../../sound/touched.js";
export function also(act, { kept, pan = 0 }) {
    const marks = kept?.about.marks, time = kept?.about.time, out = []; if (!marks) return out;
    // (A bill 4 cm wide, as deep as that, swept from side to side at half a metre a second or so.)
    for (const [i, [a, b]] of (marks.skims ?? []).entries()) { const long = Math.max(0.4, b - a), n = Math.ceil(24 * long / 2); out.push(waded({ t: a, at: [0, 0, 0], wide: 0.04, deep: 0.04, long, speed: Array.from({ length: n }, (_, k) => 0.1 + 0.6 * Math.abs(Math.sin(Math.PI * k / n * long / 1.15))) }, 3 + i, 'its bill', pan)); }
    // (A cupful of water that falls a hand's breadth, over a second and more.)
    for (const [i, t] of (marks.drains ?? []).entries()) out.push({ at: t, graph: { matter: 'goes', of: 'stream', long: 1.35, keys: [[0, 0], [0.12, 1], [0.6, 0.6], [1.35, 0]] }, gain: loudFor(0.25 * 9.81 * 0.15 / 1.35, 'stream'), pan, seed: 11 + i, of: 'what drains', metres: 3 });
    return out.filter((e) => e.at < time - 0.2);
}
