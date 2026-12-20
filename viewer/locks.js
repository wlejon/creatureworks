// Where each place of a long-haired creature is in its coat: down it (m), and round it (m). By how far front or back a place is, as a short coat is laid, what faces
// front is hardly any distance wide, and a lock there is a sheet.
//   locks(has (its lists), bones [[name, place]...]) -> uvs
/** What a bone's skin goes round with: a leg, an arm, a neck and its head, or else its trunk. */
const partOf = (b) => /^(leg\d)/.exec(b)?.[1] ?? (/^(arm|fore|hand|thumb|[abc]1?)([+-])/.exec(b) ? `arm${b.at(-1)}` : /^(neck|head|jaw|nose|ear|trunk|lobe|flap)/.test(b) ? 'head' : b.startsWith('tail') ? 'tail' : 'trunk'), SLICE = 0.05;
export function locks({ place, weight, bone, uvs: was }, bones) {
    const n = place.length / 4, parts = [], of = bones.map(([b]) => { const p = partOf(b); if (!parts.includes(p)) parts.push(p); return parts.indexOf(p); }), slices = parts.map(() => new Map());
    // (Its middle at each height, and how far it goes to each side of that and before and behind it.)
    for (let i = 0; i < n; i++) if (place[4 * i + 3]) { const k = Math.round(place[4 * i + 1] / SLICE), S = slices[of[bone[4 * i]]], x = place[4 * i], z = place[4 * i + 2], s = S.get(k); if (!s) S.set(k, [x, x, z, z]); else { s[0] = Math.min(s[0], x); s[1] = Math.max(s[1], x); s[2] = Math.min(s[2], z); s[3] = Math.max(s[3], z); } }
    const laid = slices.map((S) => {
        const all = [...S.entries()].sort((a, b) => a[0] - b[0]); if (!all.length) return null; const mean = (f) => all.reduce((s, [, v]) => s + f(v), 0) / all.length, a = Math.max(0.01, mean((v) => (v[1] - v[0]) / 2)), b = Math.max(0.01, mean((v) => (v[3] - v[2]) / 2));
        const mid = all.map(([, v]) => [(v[0] + v[1]) / 2, (v[2] + v[3]) / 2]), even = mid.map((_, i) => [0, 1].map((e) => { let s = 0, w = 0; for (let j = Math.max(0, i - 4); j <= Math.min(mid.length - 1, i + 4); j++) { s += mid[j][e]; w++; } return s / w; })), low = all[0][0], high = all.at(-1)[0];
        const at = new Map(all.map(([k], i) => [k, even[i]])); let last = even[0]; for (let k = low; k <= high; k++) { if (at.has(k)) last = at.get(k); else at.set(k, last); }
        return { a, b, at: (y) => { const f = Math.max(low, Math.min(high - 1e-3, y / SLICE)), k = Math.floor(f), p = at.get(k), q = at.get(Math.min(high, k + 1)); return [p[0] + (q[0] - p[0]) * (f - k), p[1] + (q[1] - p[1]) * (f - k)]; } };
    });
    const uvs = Float32Array.from(was);
    for (let i = 0; i < n; i++) if (place[4 * i + 3]) {
        const x = place[4 * i], y = place[4 * i + 1], z = place[4 * i + 2]; let round = 0, all = 0;
        // (From its front round to its back, alike on either side: so that nowhere does it start again.)
        for (let k = 0; k < 4; k++) { const w = weight[4 * i + k], p = w > 0 && laid[of[bone[4 * i + k]]]; if (!p) continue; const [cx, cz] = p.at(y); round += w * Math.atan2(Math.abs(x - cx) / p.a, (z - cz) / p.b) * (p.a + p.b) / 2; all += w; }
        uvs[2 * i + 1] = round / (all || 1);
    }
    return uvs;
}
