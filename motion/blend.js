// A limb between several ways of being held. Mixing where it points and where its upper side faces, each by itself, turns it inside out wherever the two mixed ways come to lie along
// each other; whole turns do not.
//   between([turn...]) -> of(weights) -> the turn that lies between those (3x3), as near to each as its weight. Every other is taken the short way round from the first `by` (which one
//   the rest are nearest to: the middle one, where there is one).
export const toQuat = (m) => {
    const t = m[0] + m[4] + m[8]; let q; if (t > 0) { const s = 2 * Math.sqrt(t + 1); q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; } else {
        const i = m[0] > m[4] && m[0] > m[8] ? 0 : m[4] > m[8] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, s = 2 * Math.sqrt(1 + m[4 * i] - m[4 * j] - m[4 * k]); q = [0, 0, 0, (m[3 * k + j] - m[3 * j + k]) / s]; q[i] = s / 4; q[j] = (m[3 * j + i] + m[3 * i + j]) / s; q[k] = (m[3 * k + i] + m[3 * i + k]) / s; }
    return q;
};
export const toTurn = ([x, y, z, w]) => { const l = 2 / (x * x + y * y + z * z + w * w || 1); return [1 - l * (y * y + z * z), l * (x * y - z * w), l * (x * z + y * w), l * (x * y + z * w), 1 - l * (x * x + z * z), l * (y * z - x * w), l * (x * z - y * w), l * (y * z + x * w), 1 - l * (x * x + y * y)]; };
export function between(turns, by = 0) {
    const Q = turns.map(toQuat), m = Q[by]; for (const q of Q) if (q[0] * m[0] + q[1] * m[1] + q[2] * m[2] + q[3] * m[3] < 0) for (let e = 0; e < 4; e++) q[e] = -q[e];
    return (w) => { const s = [0, 0, 0, 0]; for (let i = 0; i < Q.length; i++) for (let e = 0; e < 4; e++) s[e] += w[i] * Q[i][e]; return toTurn(s); };
}
