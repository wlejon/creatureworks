// Veils: rows of chains, each held at its root, stiff there and loose at its end, tied to the next, dragged through the air. None of it is posed: what they do comes of where
// their roots go. lib/look/sheets.js draws them.
//   chains([{ rays: [{ long }...], K, ... }...], { dt, aim, stiff, wind, floor, drag }) -> { veils, step(t, first) }
//     K                             joints to a ray
//     aim(veil, i, t)               -> { root, turn, out, back(y) }: where ray i is rooted, the turn of what it is rooted in, the way it stands from that (in it), and how far it is
//                                      laid back (toward -z, rad) y of its length out
//     stiff(veil, y, t)             -> how much of the way back to that it is brought each step
//     whole(veil, y, t)             -> how much of the way it is brought, each step, to where it would lie if all of it were as it is held: the spring of a quill. Without it each
//                                      joint waits for the one before it, and the end of a long one comes seconds late. (None, if not given.)
//     wind(p, o, y, t)             -> [x, y, z] it is moved by in a second squared, the joint at p[o]
//     floor                         no joint goes lower
//     steady                        0 to 1: how much of what a joint is pulled in by, to keep its link as long as it is, is taken from the one before it. At 0 a joint is only ever led, never leads, and a chain
//                                   of many joints writhes by itself after every start and turn (judge/writhes.js sees it); near 1 it does not. (0, if not given.)
//     quill                         0 to 1: how much of the way each joint is brought, each step, to where it goes on from the ones on both sides of it as it does at rest: what is stiff bends, and does not
//                                   fold up in a zigzag when its root is thrust at it. (0, if not given: a cloth.)
//   step works them on by dt; the first time (first) they are laid as they are held. Each of `veils` is the one given, with R (its rays) and p: [ray][joint] x, y, z.
import { V, turn } from '../bodies/vec.js';

export function chains(list, { dt, aim, stiff, whole = () => 0, wind =() => [0, 0, 0], floor = -Infinity, drag = 14, passes = 3, steady = 0, quill = 0 }) {
    // (So thin a thing in the air is nearly all drag: it is carried, and does not swing on.)
    const damp = Math.exp(-drag * dt), veils = list.map((v) => { const R = v.rays.length, p = new Float32Array(3 * R * v.K); return { ...v, R, p, was: new Float32Array(p.length), rest: new Float32Array(p.length) }; });
    /** Each link as long as it is, from the root out. */
    const straight = ({ R, K, rays, p, was }) => { for (let i = 0; i < R; i++) { const ds = rays[i].long / (K - 1); for (let k = 1; k < K; k++) { const e = 3 * (i * K + k); if (p[e + 1] < floor) p[e + 1] = floor; const x = p[e] - p[e - 3], y = p[e + 1] - p[e - 2], z = p[e + 2] - p[e - 1], f = ds / (Math.sqrt(x * x + y * y + z * z) || 1); if (steady && k > 1) { const g = steady * (f - 1); was[e - 3] += x * g; was[e - 2] += y * g; was[e - 1] += z * g; } p[e] = p[e - 3] + x * f; p[e + 1] = p[e - 2] + y * f; p[e + 2] = p[e - 1] + z * f; } } };
    /** The same for a quill: every link keeps the way it points and gets its length back. (Above, a joint set further out than the next one turns the link between them round: a zigzag.) */
    const drawn = ({ R, K, rays, p, was }) => { for (let i = 0; i < R; i++) { const ds = rays[i].long / (K - 1), o = 3 * i * K; let px = p[o], py = p[o + 1], pz = p[o + 2]; for (let k = 1; k < K; k++) { const e = o + 3 * k, ax = p[e], ay = p[e + 1], az = p[e + 2], x = ax - px, y = ay - py, z = az - pz, f = ds / (Math.sqrt(x * x + y * y + z * z) || 1); p[e] = p[e - 3] + x * f; p[e + 1] = Math.max(floor, p[e - 2] + y * f); p[e + 2] = p[e - 1] + z * f; was[e] += steady * (p[e] - ax); was[e + 1] += steady * (p[e + 1] - ay); was[e + 2] += steady * (p[e + 2] - az); px = ax; py = ay; pz = az; } } };
    /** Each joint kept near the next ray's as far as they are apart at rest: a web. */
    const tied = ({ R, K, p, rest }) => { for (let i = 0; i + 1 < R; i++) for (let k = 1; k < K; k++) { const a = 3 * (i * K + k), c = a + 3 * K, u = rest[a] - rest[c], v = rest[a + 1] - rest[c + 1], w = rest[a + 2] - rest[c + 2], r = Math.sqrt(u * u + v * v + w * w), x = p[c] - p[a], y = p[c + 1] - p[a + 1], z = p[c + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, want = l > 1.08 * r ? 1.08 * r : l < 0.7 * r ? 0.7 * r : l, f = 0.42 * (l - want) / l; p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; p[c] -= x * f; p[c + 1] -= y * f; p[c + 2] -= z * f; } };
    return { veils, step(t, first = false) {
        for (const veil of veils) { const { R, K, p, was, rays, rest } = veil;
            for (let i = 0; i < R; i++) { const { root, turn: held, out, back } = aim(veil, i, t), ds = rays[i].long / (K - 1), o = 3 * i * K, dirs = []; let [x, y, z] = root; rest[o] = x; rest[o + 1] = y; rest[o + 2] = z;
                for (let k = 1; k < K; k++) { const a = back(k / (K - 1)), c = Math.cos(a), d = turn(held, [out[0] * c, out[1] * c, -Math.sin(a)]), e = o + 3 * k; dirs.push(d); x += d[0] * ds; y += d[1] * ds; z += d[2] * ds; rest[e] = x; rest[e + 1] = y; rest[e + 2] = z; }
                for (let e = 0; e < 3; e++) p[o + e] = root[e]; if (first) for (let e = o + 3; e < o + 3 * K; e++) p[e] = was[e] = rest[e];
                for (let k = 1; k < K; k++) { const e = o + 3 * k, far = k / (K - 1), d = dirs[k - 1], firm = stiff(veil, far, t), sprung = whole(veil, far, t), blown = wind(p, e, far, t); for (let c = 0; c < 3; c++) { const now = p[e + c]; let next = now + (now - was[e + c]) * damp + blown[c] * dt * dt; was[e + c] = now; next += (p[e - 3 + c] + d[c] * ds - next) * firm; p[e + c] = next + (rest[e + c] - next) * sprung; } } }
            if (quill) for (let i = 0; i < R; i++) for (let k = 1; k + 1 < K; k++) for (let c = 0; c < 3; c++) { const e = 3 * (i * K + k) + c, by = quill * (0.5 * (p[e - 3] + p[e + 3]) - p[e] + rest[e] - 0.5 * (rest[e - 3] + rest[e + 3])); p[e] += by; was[e] += by; }
            if (quill) drawn(veil);
            straight(veil); for (let n = 0; n < passes; n++) { tied(veil); straight(veil); } } } };
}
