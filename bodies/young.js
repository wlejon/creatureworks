// The young of a measured body: not a small one, but the same one with its parts at other sizes. Its places are drawn over as D'Arcy Thompson drew one fish over into another: its head's, its legs' and
// its trunk's each in their own way, all meeting where the parts join. What is built by measured.js's hands is built of the young one's places, and its coat is asked for where that place would be on the grown one,
// so that its marks come through.
//   const G = young({ K: [the grown one's metres a pixel, its own], x0, ground (both as measured() has them),
//       trunk: { long, high, thick, wide, neck (that thick again along it), back: y (where its spine lies: its neck goes up from that), tall (its neck) }, legs: { from: y (where they come out of its body), high, fore: [x, y], hind: [x, y] (their first joints), ahead, thick: y => .., wide: [at its body, at its feet] },
//       head: { at: [x, y] (the joint it turns on), skull, muzzle, wide: [skull, muzzle], from: x, over (pixels from that to all muzzle) } })
//   measured(G.measures({...})); G.hands(m): that m, taking the grown one's places; G.parts(parts): how softly they run together, at its size; G.grown([x, y, z], on): where that is on the grown one, metres
const mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function young({ K: [was, K], x0, ground, trunk, legs, head }) {
    const size = K / was, up = (y) => (y >= legs.from ? ground - (ground - y) * legs.high : y >= trunk.back ? waist - (legs.from - y) * trunk.high : over - (trunk.back - y) * trunk.tall), waist = ground - (ground - legs.from) * legs.high, over = waist - (legs.from - trunk.back) * trunk.high;
    const down = (y) => (y >= waist ? ground - (ground - y) / legs.high : y >= over ? legs.from - (waist - y) / trunk.high : trunk.back - (over - y) / trunk.tall);
    const T = ([x, y]) => [x0 + (x - x0) * trunk.long, up(y)], pole = (x) => (x < x0 ? legs.fore : legs.hind)[0], L = ([x, y]) => { const p = pole(x); return [T([p, 0])[0] + (x - p) * legs.ahead, up(y)]; };
    const [hx, hy] = head.at, [Hx, Hy] = T(head.at), edge = head.from - hx, nose = (x) => smooth(head.from, head.from - head.over, x), tall = (x) => mix(head.skull, head.muzzle, nose(x));
    const H = ([x, y]) => { const d = x - hx; return [Hx + (d >= edge ? d * head.skull : edge * head.skull + (d - edge) * head.muzzle), Hy + (y - hy) * tall(x)]; };
    const back = {
        trunk: ([x, y]) => [x0 + (x - x0) / trunk.long, down(y)],
        leg: ([x, y]) => { const p = pole(x < x0 ? 0 : 1e4); return [p + (x - T([p, 0])[0]) / legs.ahead, down(y)]; },
        head: ([x, y]) => { const d = x - Hx, e = edge * head.skull, u = hx + (d >= e ? d / head.skull : edge + (d - e) / head.muzzle); return [u, hy + (y - Hy) / tall(u)]; },
    };
    const PLACE = { trunk: T, leg: L, head: H }, of = (bone) => (/^(head|jaw|ear)/.test(bone) ? 'head' : /^leg/.test(bone) ? 'leg' : 'trunk');
    const thick = { trunk: ([x, y]) => trunk.thick * (x < 333 ? mix(1, trunk.neck, smooth(333, 270, x)) : 1), leg: ([, y]) => mix(trunk.thick, legs.thick(y), smooth(legs.from - 60, legs.from + 30, y)), head: ([x]) => tall(x) };
    const out = { trunk: ([x]) => trunk.wide * (x < 333 ? mix(1, trunk.neck, smooth(333, 270, x)) : 1), leg: ([, y]) => mix(...legs.wide, smooth(legs.from - 60, legs.from + 130, y)), head: ([x]) => mix(...head.wide, nose(x)) };
    const guess = ([x, y]) => (x < hx + 40 && y < hy + 110 ? 'head' : y > legs.from ? 'leg' : 'trunk');
    const G = {
        K, size, thick: (r, p, where = guess(p)) => r * thick[where](p),
        measures: (c) => ({
            ...c, K, trunk: c.trunk.map(([x, y, r]) => [...T([x, y]), G.thick(r, [x, y], 'trunk')]), wide: c.wide.map(([x, w]) => [T([x, 0])[0], w * out.trunk([x])]),
            spine: Object.fromEntries(Object.entries(c.spine).map(([n, p]) => [n, T(p)])), more: c.more.map(([n, p, o, from]) => [n, H(p), o * out.head(p), from]),
            legs: Object.fromEntries(Object.entries(c.legs).map(([k, l]) => [k, { ...l, joints: l.joints.map(L), out: l.out.map((o, i) => o * out.leg(l.joints[i])), rows: l.rows.map(([x, y, r]) => [...L([x, y]), G.thick(r, [x, y], 'leg')]) }])),
        }),
        hands(m) {
            const at = (p, o = 0, where = guess(p)) => m.at(PLACE[where](p), o * out[where](p)), part = (bone, a, b, ra, rb, oa, ob, also = {}) => { const w = of(bone), k = thick[w](a); m.add(bone, at(a, oa, w), at(b, ob, w), ra * k, rb * thick[w](b), also.mid ? { ...also, mid: also.mid * k } : also); };
            const piece = (bone, a, b, ra, rb, o = [0, 0], also) => part(bone, a, b, ra, rb, o[0], o[1], also);
            return { ...m, at, part, piece, pair(bone, a, b, ra, rb, o, also) { for (const s of [1, -1]) part(bone.replace('±', s > 0 ? '+' : '-'), a, b, ra, rb, o[0] * s, o[1] * s, also); } };
        },
        // (Softer than it will be: its muscles do not show yet.)
        parts: (list) => list.map((p) => ({ ...p, melt: p.melt * size * (p.cut ? 1 : 1.1) })),
        grown([x, y, z], on) {
            const p = [x0 - z / K, ground - y / K], w = { head: on(/^(head|jaw|ear)/), leg: on(/^leg/) }; w.trunk = Math.max(0, 1 - w.head - w.leg); const all = w.head + w.leg + w.trunk || 1, q = [0, 0, 0];
            for (const k of ['head', 'leg', 'trunk']) if (w[k] > 0) { const g = back[k](p), s = w[k] / all; q[0] += s * x * was / K / out[k](g); q[1] += s * (ground - g[1]) * was; q[2] += s * (x0 - g[0]) * was; }
            return q;
        },
    };
    return G;
}
