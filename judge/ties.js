// Skin tied to a bone that is neither its own part's nor a neighbour's: an ear's hold on a shoulder it lies over, which goes out as a shelf when the ear is spread. Of a creature as stood() has it (judge/faults.js asks it), no act.
//   ties(it, body) -> [{ part, to, area (m2), share (of its skin: tied at all), much (of its skin: tied more than half), most (0..1, how much of a place), at }], what is tied most first; null, if it is not held by bones place by place
// body: as its body.js makes it, with its frame and its parts. A place's own part is not taken from what holds it (that is what may be wrong): it is the part of its flesh whose surface it lies on (bodies/parted.js). Where two parts' lie within a little of each other (a haunch that runs into a flank) it may go with either.
import { parted } from '../bodies/parted.js';
/** Less of a place than this moves nothing that is seen. */
const LEAST = 0.1;
/** How near two parts' surfaces are to be both a place's own, of how long the creature is. */
const BOTH = 0.008;
export function ties(it, body) {
    if (!it.held || !body?.parts?.length) return null;
    const { P, I, n } = it, { W, B } = it.held, bones = body.frame.bones, m = bones.length, of = new Map(bones.map(([b], i) => [b, i])), held = it.names.map((b) => of.get(b) ?? -1), skin = (i) => it.kind(i) === 'skin' || it.kind(i) === 'body';
    const area = new Float64Array(n), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], spot = (i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]]; let all = 0;
    for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (!v.every(skin)) continue; const [a, b, c] = v.map(spot), u = b.map((x, e) => x - a[e]), w = c.map((x, e) => x - a[e]), A = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 6; all += 3 * A; for (const i of v) area[i] += A; for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], a[e]); hi[e] = Math.max(hi[e], a[e]); } }
    const whose = parted(body, BOTH * Math.max(...hi.map((v, e) => v - lo[e]))), out = new Map();
    for (let i = 0; i < n; i++) if (area[i] > 0) {
        const p = spot(i), own = whose.own(p);
        for (let k = 0; k < 4; k++) { const w = W[4 * i + k], b = held[B[4 * i + k]]; if (!(w > LEAST) || b < 0 || whose.may(p, own, b)) continue; const key = own[0] * m + b, h = out.get(key) ?? { part: bones[own[0]][0], to: bones[b][0], area: 0, half: 0, most: 0, at: null }; h.area += area[i]; if (w > 0.5) h.half += area[i]; if (w > h.most) { h.most = w; h.at = p; } out.set(key, h); }
    }
    return [...out.values()].map((h) => ({ ...h, share: h.area / all, much: h.half / all })).sort((a, b) => b.half - a.half || b.area - a.area);
}
