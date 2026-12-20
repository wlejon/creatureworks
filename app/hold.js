// Which bones hold each place of a skin, evened out over the skin: where one bone's hold gives way to another's in too short a space the skin there tears or folds when they part.
//   evenly(body, { rounds, much: (x, y, z) => 0 to 1 }) -> the body, so held. `much`: how far a place is evened (0: as it was). `given(bone, x, y, z)`: the bone a place is held by instead, to begin with. It spreads about `cell * sqrt(rounds)` either way.
const KEEP = 8;
export function evenly(body, { rounds = 40, much = () => 1, given = null }) {
    // (Each read of a skin.* or mesh.* array is a copy of it: read once.)
    const { skin, mesh } = body, P = mesh.positions, I = mesh.indices, n = P.length / 3, W0 = skin.boneWeights, B0 = skin.boneIndices, nb = skin.boneCount;
    const start = new Int32Array(n + 1); for (let i = 0; i < I.length; i++) start[I[i] + 1]++; for (let i = 0; i < n; i++) start[i + 1] += start[i];
    const near = new Int32Array(I.length), fill = start.slice(); for (let t = 0; t < I.length; t += 3) { near[fill[I[t]]++] = I[t + 1]; near[fill[I[t + 1]]++] = I[t + 2]; near[fill[I[t + 2]]++] = I[t]; }
    const go = new Float32Array(n), list = []; for (let i = 0; i < n; i++) { go[i] = much(P[3 * i], P[3 * i + 1], P[3 * i + 2]); if (go[i] > 0.01 && start[i + 1] > start[i]) list.push(i); }
    let W = new Float32Array(KEEP * n), B = new Int32Array(KEEP * n), W1, B1; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { W[KEEP * i + k] = W0[4 * i + k]; B[KEEP * i + k] = B0[4 * i + k]; }
    if (given) { const names = body.frame.bones.map(([b]) => b), of = body.frame.of; for (let i = 0; i < n; i++) { const o = KEEP * i; let k = 0; for (let e = 0; e < 4; e++) if (W[o + e] > 0) { const b = B[o + e], to = given(names[b], P[3 * i], P[3 * i + 1], P[3 * i + 2]), c = to ? of[to] : b, w = W[o + e]; W[o + e] = 0; let f = 0; while (f < k && B[o + f] !== c) f++; if (f === k) { B[o + k++] = c; W[o + f] = w; } else W[o + f] += w; } } }
    W1 = W.slice(); B1 = B.slice(); if (given) for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { W0[4 * i + k] = W[KEEP * i + k]; B0[4 * i + k] = B[KEEP * i + k]; } const ids = Int32Array.from(list), sum = new Float64Array(nb), touched = new Int32Array(nb);
    for (let r = 0; r < rounds; r++) {
        for (let q = 0; q < ids.length; q++) {
            const i = ids[q], a = start[i], b = start[i + 1], g = 0.7 * go[i], each = g / (b - a); let m = 0;
            for (let k = KEEP * i; k < KEEP * i + KEEP; k++) { const w = W[k]; if (w > 0) { const c = B[k]; if (sum[c] === 0) touched[m++] = c; sum[c] += (1 - g) * w; } }
            for (let e = a; e < b; e++) { const o = KEEP * near[e]; for (let k = o; k < o + KEEP; k++) { const w = W[k]; if (w > 0) { const c = B[k]; if (sum[c] === 0) touched[m++] = c; sum[c] += each * w; } } }
            let all = 0; const o = KEEP * i;
            for (let k = 0; k < KEEP; k++) { let best = -1, w = 1e-5; for (let j = 0; j < m; j++) if (sum[touched[j]] > w) { w = sum[touched[j]]; best = touched[j]; } if (best < 0) { W1[o + k] = 0; continue; } W1[o + k] = w; B1[o + k] = best; all += w; sum[best] = 0; }
            for (let j = 0; j < m; j++) sum[touched[j]] = 0;
            for (let k = 0; k < KEEP; k++) W1[o + k] /= all;
        }
        [W, W1] = [W1, W]; [B, B1] = [B1, B];
    }
    // (A skin is held by four at most. What the fifth held is taken off all of them, so none lets go at once.)
    const Wo = Float32Array.from(W0), Bo = Uint32Array.from(B0);
    for (let q = 0; q < ids.length; q++) { const i = ids[q], o = KEEP * i, fifth = W[o + 4]; let all = 0; for (let k = 0; k < 4; k++) all += Math.max(0, W[o + k] - fifth); if (all < 1e-6) continue; for (let k = 0; k < 4; k++) { Wo[4 * i + k] = Math.max(0, W[o + k] - fifth) / all; Bo[4 * i + k] = W[o + k] > 0 ? B[o + k] : 0; } }
    return { ...body, skin: new bro.rigging.SkinData({ boneWeights: Wo, boneIndices: Bo, inverseBindMatrices: skin.inverseBindMatrices, boneCount: nb }) };
}
