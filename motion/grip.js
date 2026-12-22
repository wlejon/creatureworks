// A limb of two bones to where its foot has hold.
//   limb([root, joint, ankle] at rest, { from, to, held, pole }) -> { knee, ankle, upper, lower, short }
//     from, to      where its root is, and where its ankle is to be; held: the turn of what it is rooted in; pole: the way its knee points
//     upper, lower  the turns of its two bones; short: by how much `to` was out of its reach (it is then as near as it can be)
//   gripper(on, side, { lean, spread }) -> the turn of a foot that holds a bough which lies `on` (a turn), open by `spread`; fingers(foot, side, spread, by) -> [the outer half's turn, the inner's]
import { V, mul, rz, swing, turn } from '../bodies/vec.js';

export function limb(rest, { from, to: want, held, pole, slack = 0.07, soft = 1 }) {
    const l1 = V.len(V.sub(rest[1], rest[0])), l2 = V.len(V.sub(rest[2], rest[1])), most = 0.992 * (l1 + l2), least = Math.abs(l1 - l2) + slack; let ankle = want, to = V.sub(ankle, from), far = V.len(to), short = 0;
    // (soft: from what share of its length it gives, coming to its end slower and slower. Without, a joint that opens stops dead when it is straight, and is seen to.)
    if (soft < 1) { const s = soft * (l1 + l2); if (far > s) { const f = s + (most - s) * (1 - Math.exp(-(far - s) / (most - s))); short = far - f; ankle = V.add(from, V.mul(to, f / far)); to = V.sub(ankle, from); far = f; } }
    if (far > most) { short = far - most; ankle = V.add(from, V.mul(to, most / far)); to = V.sub(ankle, from); far = most; }
    if (far < least) { to = V.mul(to, least / far); ankle = V.add(from, to); far = least; }
    const e = V.mul(to, 1 / far), a = (l1 * l1 - l2 * l2 + far * far) / (2 * far), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), q = V.unit(V.sub(pole, V.mul(e, V.dot(pole, e)))), knee = V.add(from, V.add(V.mul(e, a), V.mul(q, h)));
    const bone = (a0, b0, a1, b1) => mul(swing(turn(held, V.unit(V.sub(b0, a0))), V.unit(V.sub(b1, a1))), held);
    return { knee, ankle, short, upper: bone(rest[0], rest[1], from, knee), lower: bone(rest[1], rest[2], knee, ankle) };
}
export const gripper = (on, side, { lean = 0.20, spread = 0 } = {}) => mul(on, rz(-side * (lean + 0.18 * spread)));
export const fingers = (foot, side, spread, by = 0.62) => [1, -1].map((s) => mul(foot, rz(s * side * by * spread)));
