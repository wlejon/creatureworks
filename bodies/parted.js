// Which part of its flesh a place of a body's skin is of, and which bones may hold it so: its own part's, and those near that. An ear that lies over a shoulder is near it in space and not along its bones.
//   parted(body, both) -> { own(p): the parts' bones whose surface place p lies on, the nearest first,  may(p, own, bone): whether that bone may hold it }     (both, m: how near two parts' surfaces are to be both a place's own)
//   freed(body) -> body, its skin held by such bones alone: for a make() whose skin lies close by a part it is not of (the elephant's ears and shoulders, the horse's dock and rump). judge/ties.js looks whether one needs it.
// body: { frame: { bones: [[name, at, parent]...] }, parts: [{ bone, a, b, ra, rb, mid?, flat?, flatb?, up?, down?, cut? }...] }, as a body.js makes it.
/** How many steps apart along its bones two of them may be and still both hold a place: a hip's skin is its pelvis', its loin's and its thigh's. */
const NEAR = 2;
const smooth = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
/** A part as bro.creature.flesh has it: -> how far a place is out of its surface (m; less than 0: in it). Its section lies across it: level, and square to that. */
function shape({ a, b, ra, rb, mid, flat = 1, flatb = flat, up = 1, down = 1 }) {
    const d = b.map((v, e) => v - a[e]), l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-12, l = Math.sqrt(l2), w = d.map((v) => v / l), k = Math.hypot(w[2], w[0]), steep = k < 0.35, x = steep ? [1, 0, 0] : [w[2] / k, 0, -w[0] / k];
    let y = [w[1] * x[2] - w[2] * x[1], w[2] * x[0] - w[0] * x[2], w[0] * x[1] - w[1] * x[0]]; if ((steep ? y[2] : y[1]) < 0) y = y.map((v) => -v);
    return (p) => {
        const v0 = p[0] - a[0], v1 = p[1] - a[1], v2 = p[2] - a[2], t = Math.max(0, Math.min(1, (v0 * d[0] + v1 * d[1] + v2 * d[2]) / l2)), R = mid === undefined ? ra + (rb - ra) * t : t < 0.5 ? ra + (mid - ra) * smooth(0, 0.5, t) : mid + (rb - mid) * smooth(0.5, 1, t), q0 = v0 - t * d[0], q1 = v1 - t * d[1], q2 = v2 - t * d[2];
        const s = q0 * x[0] + q1 * x[1] + q2 * x[2], h = q0 * y[0] + q1 * y[1] + q2 * y[2], z = q0 * w[0] + q1 * w[1] + q2 * w[2], off = Math.sqrt(s * s + h * h + z * z); if (off < 1e-9) return -R;
        const f = s / (flat + (flatb - flat) * t), g = h / (h > 0 ? up : down); return off * (1 - R / Math.sqrt(f * f + g * g + z * z));
    };
}
export function parted(body, both) {
    const bones = body.frame.bones, at = bones.map(([, p]) => p), parts = body.parts.filter((p) => !p.cut).map((p) => ({ bone: p.bone, off: shape(p) })), off = new Float64Array(parts.length);
    const next = bones.map((_, b) => bones.map((_, c) => c).filter((c) => c !== b && (bones[c][2] === b || bones[b][2] === c))), apart = bones.map((_, a) => { const d = new Uint8Array(bones.length).fill(99), go = [a]; d[a] = 0; for (let h = 0; h < go.length; h++) for (const b of next[go[h]]) if (d[b] === 99) { d[b] = d[go[h]] + 1; go.push(b); } return d; });
    // (Many short bones on one line, as a neck's or a tail's, hold a place together further along it than two steps: as far as its skin is from them.)
    const line = (a, b) => { for (let c = a, k = 0; c > 0 && k < 6; c = bones[c][2], k++) if (c === b) return true; return false; };
    // (Within one leg, only its neighbour: of one that stands folded, a mouse, the knee lies right over its toes, two steps off, and was drawn out to them as the leg opened.)
    const limb = bones.map(([b]) => /^leg\d+(?=\.)/.exec(b)?.[0]), near = (a, b) => apart[a][b] <= (limb[a] && limb[a] === limb[b] ? 1 : NEAR);
    return {
        own(p) { let least = 9e9, first = 0; for (let k = 0; k < parts.length; k++) { off[k] = parts[k].off(p); if (off[k] < least) { least = off[k]; first = parts[k].bone; } } const all = [first]; for (let k = 0; k < parts.length; k++) if (off[k] < least + both && !all.includes(parts[k].bone)) all.push(parts[k].bone); return all; },
        may: (p, own, b) => own.some((a) => near(a, b) || (!(limb[a] && limb[a] === limb[b]) && (line(a, b) || line(b, a)) && far(at[a], at[b]) < 2.5 * far(p, at[a]))),
    };
}
/** `both`: as parted()'s, of how long the creature is. (Stricter than the judge by half: what is freed is evened over the skin again, by bodies/skin.js, a little of the way back.) */
export function freed(body, both = 0.004) {
    const { skin, mesh, frame } = body, W = Float32Array.from(skin.boneWeights), B = Uint32Array.from(skin.boneIndices), P = mesh.positions, n = P.length / 3, of = parted(body, both * Math.max(...[1, 2].map((e) => { let lo = 9e9, hi = -9e9; for (let i = e; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); } return hi - lo; })));
    // (Its skin alone, the widest of what its triangles join: what is laid on it, an eye or a claw, goes with the one bone it was given.)
    const I = mesh.indices, root = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }, size = new Int32Array(n); for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); } let main = 0; for (let i = 0; i < n; i++) size[find(i)]++; for (let i = 0; i < n; i++) if (size[i] > size[main]) main = i;
    for (let i = 0; i < n; i++) {
        if (find(i) !== main) continue;
        const p = [P[3 * i], P[3 * i + 1], P[3 * i + 2]], own = of.own(p); let sum = 0; for (let k = 0; k < 4; k++) if (W[4 * i + k] && !of.may(p, own, B[4 * i + k])) W[4 * i + k] = 0; else sum += W[4 * i + k];
        if (sum > 0.02) for (let k = 0; k < 4; k++) W[4 * i + k] /= sum; else { W.set([1, 0, 0, 0], 4 * i); B.set([own[0], 0, 0, 0], 4 * i); }
    }
    return { ...body, freed: both, skin: new bro.rigging.SkinData({ boneWeights: W, boneIndices: B, inverseBindMatrices: skin.inverseBindMatrices, boneCount: frame.bones.length }) };
}
