// The lynx's coat as bodies/pelt.js grows it, beside the one it wears (coat.js, lib/look/strands.js): its colours and lengths are
// coat.js's, and how it is combed is said here. viewer/dressed.js puts the two side by side; it wears coat.js's.
//   peltOf({ P, N, I, W, B, names }) -> { say, more } for pelt()
import { V, clamp, smooth } from '../../bodies/vec.js';
import { coat } from './coat.js';
import { EYE, HEAD } from './body.js';

const LONG = 1.45 * coat.hair.length, NOSE = [0, HEAD[1] - 0.004, HEAD[2] + 0.158], EARS = [0.0435, 0.736, 0.481];
export const LOOK = { band: { color: [0.045, 0.034, 0.026], from: [0.34, 0.52], to: [0.70, 0.86] }, evens: { to: [0.150, 0.122, 0.095], much: 0.35, from: [2.5, 5] }, near: [1.4, 3.4], thin: 5 };
export function peltOf({ P, N, W, B, names }) {
    // (How far bones of a pattern hold the skin there: each pattern looked up once.)
    const known = new Map(), held = (v) => (test) => { let own = known.get(test.source); if (!own) known.set(test.source, own = names.map((n) => +test.test(n))); let s = 0; for (let k = 0; k < 4; k++) s += W[4 * v + k] * own[B[4 * v + k]]; return s; };
    const say = (p, n, bone, rnd, v) => {
        const [x, y, z] = p, S = Math.sign(x) || 1, X = Math.abs(x), on = held(v), eye = Math.hypot(X - EYE.at[0], y - EYE.at[1], z - EYE.at[2]) / EYE.r; if (eye < 1.12) return null;
        const c = coat.at(p, n, on), long = LONG * c[3] * (1 - 0.6 * smooth(2.6, 1.2, eye)), head = on(/^(head|jaw)$/), ear = on(/^ear/), leg = on(/^leg/), foot = on(/^leg\d\.3$/), tail = on(/^tail/), neck = on(/^neck/), face = head * smooth(HEAD[2], HEAD[2] + 0.06, z), short = smooth(0.030, 0.012, long); if (long < 0.0012) return { many: 3 };
        // (The fronts of its ears are bare, but for what `more` puts there; and no dark hair of its lips' edge lies over the white beside it.)
        if (ear > 0.5 && n[2] > 0.12 || face > 0.8 && z > HEAD[2] + 0.095 && y < HEAD[1] && c[0] < 0.12) return null;
        // Combed back along it and a little down, down its legs, forward over its toes, from its nose back over its face, up its ears, down from its cheeks and breast.
        const ruff = head * smooth(0.034, 0.055, X) * smooth(HEAD[1] + 0.03, HEAD[1] - 0.02, y) * smooth(HEAD[2] + 0.075, HEAD[2] + 0.03, z), breast = neck * smooth(0.2, -0.3, n[1]) * smooth(0.26, 0.34, z);
        let way = [0.10 * S, -0.30 - 0.35 * clamp(-n[1]), -1]; const to = (w, k) => { way = V.mix(V.unit(way), V.unit(w), k); };
        to([0.05 * S, -1, -0.28], leg); to([0.1 * S, -0.35, 1], foot * smooth(0.06, 0.03, y)); to([0.2 * x, -0.2, -1], tail); to([0.05 * S, -0.55, -0.9], neck); to(V.sub(p, NOSE), head); to([0.42 * S, -0.86, -0.22], 0.9 * ruff); to([0, -1, 0.05], 0.8 * breast); to(V.sub(p, [S * EARS[0], EARS[1], EARS[2]]), ear);
        const tip = [c[0], c[1], c[2]], pale = (c[0] + c[1] + c[2]) / 3, white = smooth(0.20, 0.34, pale), grey = clamp((pale - 0.05) / 0.08) * (1 - face) * (1 - ear) * (1 - white);
        return { long, way, tip, root: V.mix(V.mul(tip, 0.55 + 0.3 * Math.max(white, face)), [0.17, 0.135, 0.105], 0.6 * grey), many: 1.15 + 2.6 * short + 2.4 * face + 2 * ear, lift: 0.20 + 0.16 * smooth(0.02, 0.05, long) + 0.10 * ruff, wide: 0.72 - 0.42 * short, band: rnd() < 0.42 ? 0.75 * grey : 0, draw: 0.34 + 0.22 * smooth(0.02, 0.05, long), mess: 0.42 + 0.40 * smooth(0.02, 0.05, long), under: 0.32 };
    };
    // Its ears' tufts and its ruff's points, and its whiskers, where coat.js has them: each hair on the place of its skin nearest where it is wanted.
    const more = (rnd) => {
        const out = [], { tufts, whiskers: w } = coat.hair, plant = (at, r, s, many, hair) => { const near = []; for (let v = 0; v < P.length / 3; v++) if (Math.hypot(P[3 * v] - s * at[0], P[3 * v + 1] - at[1], P[3 * v + 2] - at[2]) < r) near.push(v); for (let h = 0; h < many && near.length; h++) { const v = near[Math.floor(rnd() * near.length)], n = [0, 1, 2].map((e) => N[3 * v + e]); out.push({ p: [P[3 * v], P[3 * v + 1], P[3 * v + 2]], n, bone: B[4 * v], under: 0, ...hair(h) }); } };
        for (const { at, r, many, long, way, spread, color, tip = color } of tufts) for (const s of [1, -1]) plant(at, 1.4 * r, s, Math.round(many / 2), () => ({ long: long * (spread < 0.2 ? 0.7 : 0.6) * (1 + Math.sqrt(rnd())), way: [s * way[0], way[1], way[2]].map((c) => c + 2 * spread * (rnd() - 0.5)), /* (a narrow one's hairs lie along it, whichever way the skin faces) */ ...(spread < 0.2 && { n: V.unit(V.cross([s * way[0], way[1], way[2]], [rnd() - 0.5, 0, rnd() - 0.5])) }), lift: spread < 0.2 ? 0.06 : 0.5, root: color, tip, wide: 0.42, draw: 0.35, mess: spread < 0.2 ? 0.1 : 0.4 }));
        for (const s of [1, -1]) plant([w.at[0], w.at[1], w.at[2] - 0.012], 0.013, s, 14, (h) => ({ long: w.long * (0.8 + 0.6 * h / 14), way: [s * w.way[0], w.way[1] + 0.7 * (rnd() - 0.45), w.way[2] - 0.5 * h / 14], lift: 0.75, root: w.color, tip: w.color, wide: 0.22, draw: 0, mess: 0.1 }));
        return out;
    };
    return { say, more };
}
