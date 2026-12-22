// A long neck from where it is rooted to where its head is to be: bent more or less as it was made, as long as it is.
//   necked(places as made, root first)(root, to, face, { look, lead }) -> { at: [place of each joint, the head's last], turns: [each link's turn] }
//     face   the turn of what it stands on, taken without its tilt (the way it faces): the plane it bends in goes with that
//     look   how far its head is turned against that (rad, left +): the turn is shared along the neck, more toward the head (lead: 0.25, from how far along; 0.85, how much of it)
import { V, about, mul, smooth, swing, turn } from '../bodies/vec.js';

export function necked(made) {
    const d0 = V.sub(made.at(-1), made[0]), l0 = V.len(d0), e0 = V.mul(d0, 1 / l0), links = made.slice(1).map((p, i) => V.len(V.sub(p, made[i]))), long = links.reduce((a, b) => a + b, 0), parts = made.map((p) => { const v = V.sub(p, made[0]), a = V.dot(v, e0); return [a / l0, V.sub(v, V.mul(e0, a))]; });
    const size = (l) => { let s = 0; for (let i = 1; i < l.length; i++) s += V.len(V.sub(l[i], l[i - 1])); return s; };
    return (root, to, face, { look = 0, lead = 0.25, share = 0.85 } = {}) => {
        let way = V.sub(to, root), far = V.len(way); if (far > 0.985 * long) { way = V.mul(way, 0.985 * long / far); far = 0.985 * long; }
        const e = V.mul(way, 1 / far), base = mul(swing(turn(face, e0), e), face), line = (bow) => parts.map(([a, q]) => V.add(root, V.add(V.mul(e, a * far), turn(base, V.mul(q, bow)))));
        // (The nearer its head, the deeper its bend: as deep as keeps it its own length.)
        let lo = 0, hi = 14; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (size(line(m)) < long) lo = m; else hi = m; } const shape = line(lo), at = [root]; let i = 1, p = root;
        for (const l of links) { let need = l; while (i < shape.length) { const v = V.sub(shape[i], p), q = V.len(v); if (q >= need || i === shape.length - 1) { p = V.add(p, V.mul(v, need / (q || 1))); break; } need -= q; p = shape[i++]; } at.push(p); }
        return { at, turns: links.map((_, k) => { const d = V.unit(V.sub(made[k + 1], made[k])), w = V.unit(V.sub(at[k + 1], at[k])); return mul(about(w, look * share * smooth(lead, 1, k / links.length)), mul(swing(turn(face, d), w), face)); }) };
    };
}
