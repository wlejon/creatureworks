// The inside of Scoria's mouth: one lining, a roof and a floor that part along her lips and are one behind their corner, where they go on into her gullet; a cheek to each side, drawn out between her lips as
// they part; and her tongue, that her opened mouth lifts by its root.
//   mouthOf(Z, lipAt, CORNER, END) -> { P, N, C, U, W, B, I }, lists     Z: [z, half her width inside there] from the corner of her lips to her nose
//       C: its colour, and how far it is from the bottom of her gullet (m); U: 9, by which look.js's shader knows it, and what it is (0 roof, 1 floor, 2 tongue, 3 cheek)
import { V, smooth } from '../../bodies/vec.js';
import { OF } from './body.js';

const DEEP = 0.20, M = 22;
export function mouthOf(Z, lipAt, CORNER, END) {
    const E = { P: [], N: [], C: [], U: [], W: [], B: [], I: [] }, gullet = [0, lipAt(CORNER) - 0.045, CORNER - DEEP];
    // (jaw: how much of it goes with her jaw, the rest with her head.)
    const vert = (p, n, c, jaw, what) => { const far = V.len(V.sub(p, gullet)), red = 0.06 + 0.94 * smooth(0.08, 0.40, far); E.P.push(...p); E.N.push(...V.unit(n)); E.C.push(...V.mul(c, red), far); E.U.push(9, what); E.W.push(1 - jaw, jaw, 0, 0); E.B.push(OF.head, OF.jaw, 0, 0); };
    const grid = (from, rows, across) => { for (let i = 0; i + 1 < rows; i++) for (let k = 0; k < across; k++) { const a = from + i * (across + 1) + k, d = a + across + 1; E.I.push(a, d, a + 1, a + 1, d, d + 1); } };
    // Every row across it, from the bottom of her gullet out: where, how wide, how high its roof and how deep its floor.
    const rows = []; for (let i = 0; i < 14; i++) { const t = 1 - i / 14; rows.push({ z: CORNER - DEEP * t, y: lipAt(CORNER) - 0.045 * t * t, x: (Z[0][1] * (1 - t) + 0.036 * t) * Math.sqrt(1 - t ** 6 * 0.995), high: 0.042 * Math.sqrt(1 - t ** 8 * 0.995) }); }
    for (const [z, x] of Z) rows.push({ z, y: lipAt(z), x, high: 0.042 * smooth(END + 0.02, END - 0.10, z) + 0.006 });
    const goes = (z) => smooth(CORNER - 0.13, CORNER + 0.03, z), lip = (z) => 0.015 * smooth(CORNER, CORNER + 0.05, z);
    for (const up of [1, -1]) { const from = E.P.length / 3; for (const r of rows) for (let k = 0; k <= M; k++) {
        const rim = k === 0 || k === M, u = rim ? (k ? 1 : -1) : 0.94 * (2 * (k - 1) / (M - 2) - 1), h = r.high * (up > 0 ? 1 : 0.82), dome = rim ? 0 : 1 - Math.abs(u) ** 2.6;
        vert([r.x * u, r.y + up * (lip(r.z) + h * dome), r.z], [-2.6 * h * Math.sign(u) * Math.abs(u) ** 1.6 / r.x, -up, 0], [0.31, 0.080, 0.070], up > 0 ? 0 : goes(r.z), up > 0 ? 0 : 1); } grid(from, rows.length, M); }
    // Her cheeks: from lip to lip, no wider than a line while her mouth is shut; their fore edge drawn in between.
    const wide = (z) => { let i = 0; while (i < rows.length - 2 && z > rows[i + 1].z) i++; const u = Math.min(1, Math.max(0, (z - rows[i].z) / (rows[i + 1].z - rows[i].z))); return rows[i].x + (rows[i + 1].x - rows[i].x) * u; };
    for (const s of [1, -1]) { const from = E.P.length / 3, K = 14, L = 12; for (let i = 0; i <= K; i++) for (let k = 0; k <= L; k++) { const v = k / L, a = i / K, bow = 4 * v * (1 - v), z = CORNER - 0.12 + 0.27 * a * (1 - 0.34 * bow * a), pleat = 0.0035 * Math.sin(v * 21 + 3 * a) * bow; vert([s * (wide(z) + 0.001 - 0.010 * bow - pleat), lipAt(Math.max(CORNER, z)) + (1 - 2 * v) * lip(z), z], [-s, 0.6 * Math.cos(v * 21 + 3 * a) * bow, 0.1], [0.27, 0.060, 0.050], v * goes(z), 3); } grid(from, K + 1, L); }
    { const from = E.P.length / 3, K = 34, z0 = CORNER - 0.05; for (let i = 0; i <= K; i++) for (let j = 0; j <= M; j++) {
        const u = i / K, z = z0 + (END - 0.085 - z0) * u, a = 2 * Math.PI * j / M, w = 0.040 * Math.sqrt(Math.max(0, 1 - u ** 7)) * (1 - 0.30 * u), t = 0.016 * (1 - 0.45 * u) * Math.sqrt(Math.max(0, 1 - u ** 9)), y = lipAt(Math.max(CORNER, z)) - 0.022 + 0.014 * Math.sin(Math.PI * u) - 0.004 * u, groove = 0.006 * Math.exp(-(((Math.cos(a) * w) / 0.008) ** 2)) * (Math.sin(a) > 0 ? 1 : 0) * Math.sin(Math.PI * Math.min(1, 0.15 + u));
        vert([w * Math.cos(a), y + t * Math.sin(a) - groove, z], [Math.cos(a) * t, Math.sin(a) * w, i === K ? 1 : 0], [0.30, 0.070, 0.075], 1 - (0.06 + 0.34 * (1 - u) ** 0.8), 2); } grid(from, K + 1, M); }
    return E;
}
