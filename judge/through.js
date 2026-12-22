// Does any part of a creature go through any other, all through an act? Its whole skin is asked, as it is worn: a horn in a back, a foot through a foot, a tail in a thigh, a jaw in a breast, a leg in a belly.
//   const T = skin(home, who, parents)                 what is asked of it: places over its whole skin, each of a part ('trunk', 'neck', 'head', 'leg0 low', 'ear+', ...). parents: bone name -> its parent's name, if they are known
//   T.at(bones, order) -> [{ a, b, deep, wide, at, out, bone, spot }]          at one moment (bones: 16 numbers each, in the order of names `order`): of each two parts that go through each other, a in b: how deep (m), over how much skin (m2), where it goes in (what is deepest is out of sight), which way is out of b there,
//                                                     and the deepest place of a, as it was made, on its own bone (to look at it: look.js's aim)
//   T.over(of, S, time, order) -> [{ a, b, deep, wide, t, from, to, share, at, out, bone, spot, hidden }]  over an act: each two parts once, at their worst; `hidden` if nobody can see it then, from any side
// Only what is new counts: what is in another part as it stands (a horn's root, an eye) is left out, and so are parts that grow out of each other, where skin folds.
import { standing } from '../viewer/standing.js';
/** The part a bone is of. (The upper half of a leg lies against its flank: it is of another part than the lower.) */
export const part = (b) => { const l = /^(leg\d+|arm\d+(?=\.)|arm[+-]?|hand[+-]?)[.]?(\d*)/.exec(b); if (l) return /^leg/.test(l[1]) ? `${l[1]} ${Number(l[2]) >= 2 ? 'low' : 'high'}` : l[1]; if (/^(pelvis|loin|chest|belly|hip|waist|spine)/.test(b)) return 'trunk'; return b.replace(/(?<=[a-z])\d+$/, '').replace(/^(neck[+-]?)\d*$/, '$1'); };
const MANY = 14000;
export function skin(home, who, parents = {}) {
    const it = typeof who === 'string' ? standing(null, home, who) : who /* (made ready: judge/stagedact.js) */, { P, N, I, n, bone, names, held } = it, rest = names.map((_, b) => it.rest(b)), parts = [], of = new Map(), whose = names.map((b) => { const p = part(b); if (!of.has(p)) { of.set(p, parts.length); parts.push(p); } return of.get(p); });
    // (What each place stands for, of its skin: a third of each triangle about it.)
    const area = new Float64Array(n); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], ux = P[3 * b] - P[3 * a], uy = P[3 * b + 1] - P[3 * a + 1], uz = P[3 * b + 2] - P[3 * a + 2], vx = P[3 * c] - P[3 * a], vy = P[3 * c + 1] - P[3 * a + 1], vz = P[3 * c + 2] - P[3 * a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, s = Math.sqrt(x * x + y * y + z * z) / 6; area[a] += s; area[b] += s; area[c] += s; }
    // (As many places of each part as its skin is large, but never fewer than some: an ear is small and goes through things.)
    const mine = parts.map(() => []); for (let i = 0; i < n; i++) if (area[i] > 0) mine[whose[bone[i]]].push(i);
    const large = mine.map((l) => l.reduce((s, i) => s + area[i], 0)), all = large.reduce((s, v) => s + v, 0), at = [], first = [0], stands = [];
    for (const [k, l] of mine.entries()) { const want = Math.max(400, Math.round(MANY * large[k] / all)), step = Math.max(1, l.length / want); let got = 0; for (let j = 0; j < l.length; j += step) { at.push(l[Math.floor(j)]); got++; } for (let j = 0; j < got; j++) stands.push(large[k] / got); first.push(at.length); }
    const m = at.length, tall = Math.cbrt([0, 1, 2].reduce((v, e) => { let a = 9e9, b = -9e9; for (let i = 0; i < n; i++) { const c = P[3 * i + e]; if (c < a) a = c; if (c > b) b = c; } return v * Math.max(0.01, b - a); }, 1));
    // (Which parts grow out of each other: by their bones' parents, if those are known, and by what holds the same skin.)
    const near = new Set(), key = (a, b) => (a < b ? `${a} ${b}` : `${b} ${a}`), both = new Map();
    for (const [b, up] of Object.entries(parents)) { const i = names.indexOf(b), j = names.indexOf(up); if (i >= 0 && j >= 0) near.add(key(whose[i], whose[j])); }
    const share = new Int32Array(parts.length ** 2); for (let i = 0; i < n; i++) { const a = whose[bone[i]]; for (let k = 0; k < 4; k++) if (held.W[4 * i + k] > 0.15) share[a * parts.length + whose[held.B[4 * i + k]]]++; }
    for (let a = 0; a < parts.length; a++) for (let b = a + 1; b < parts.length; b++) { const c = share[a * parts.length + b] + share[b * parts.length + a]; if (c) both.set(key(a, b), c); }
    for (const [k, c] of both) if (c > 12) near.add(k);
    const pairs = []; for (let a = 0; a < parts.length; a++) for (let b = 0; b < parts.length; b++) if (a !== b && !near.has(key(a, b)) && first[a + 1] > first[a] && first[b + 1] - first[b] > 30) pairs.push([a, b]);
    const SIDE = 16;   // (boxes over a part the way it is longest, all of them cubes: laid flat over a flat part they are gone through ring by ring for nothing)
    // (Of each part, one in so many of its places tells well enough how far round a place its skin closes.)
    const few = parts.map((_, k) => Math.max(1, Math.floor((first[k + 1] - first[k]) / Math.max(24, 2500 * large[k] / all))));
    /** One of it, to be laid as its bones are: as many of them as an act has. */
    function lay() {
    const p = new Float64Array(3 * m), q = new Float64Array(3 * m), lo = parts.map(() => [0, 0, 0]), hi = parts.map(() => [0, 0, 0]), grids = parts.map(() => ({ head: new Int32Array(SIDE ** 3), made: -1, h: [1, 1, 1], last: [0, 0, 0] })), next = new Int32Array(m); let turn = 0, to = null, was = null;
    /** Where every place asked of is, its bones so. (`go`: where all of it is in the world: { o, x, y, z }, its middle and its three ways, as long as it is large.) */
    function put(bones, order, go) {
        if (order !== was) { was = order; to = names.map((b) => order.indexOf(b)); } turn++;
        for (let a = 0; a < parts.length; a++) { const L = lo[a], H = hi[a]; L.fill(9e9); H.fill(-9e9);
            for (let j = first[a]; j < first[a + 1]; j++) {
                const i = at[j]; let x = 0, y = 0, z = 0, u = 0, v = 0, w = 0, sum = 0;
                for (let k = 0; k < 4; k++) { const g = held.W[4 * i + k], b = held.B[4 * i + k], o = 16 * to[b]; if (!g || o < 0) continue; sum += g; const r = rest[b], dx = P[3 * i] - r[0], dy = P[3 * i + 1] - r[1], dz = P[3 * i + 2] - r[2], nx = N[3 * i], ny = N[3 * i + 1], nz = N[3 * i + 2];
                    x += g * (bones[o] * dx + bones[o + 4] * dy + bones[o + 8] * dz + bones[o + 12]); y += g * (bones[o + 1] * dx + bones[o + 5] * dy + bones[o + 9] * dz + bones[o + 13]); z += g * (bones[o + 2] * dx + bones[o + 6] * dy + bones[o + 10] * dz + bones[o + 14]);
                    u += g * (bones[o] * nx + bones[o + 4] * ny + bones[o + 8] * nz); v += g * (bones[o + 1] * nx + bones[o + 5] * ny + bones[o + 9] * nz); w += g * (bones[o + 2] * nx + bones[o + 6] * ny + bones[o + 10] * nz); }
                sum = sum || 1; x /= sum; y /= sum; z /= sum;
                if (go) { const { o, x: X, y: Y, z: Z } = go, a = x, b = y, c = z, d = u, e = v, f = w; x = o[0] + X[0] * a + Y[0] * b + Z[0] * c; y = o[1] + X[1] * a + Y[1] * b + Z[1] * c; z = o[2] + X[2] * a + Y[2] * b + Z[2] * c; u = X[0] * d + Y[0] * e + Z[0] * f; v = X[1] * d + Y[1] * e + Z[1] * f; w = X[2] * d + Y[2] * e + Z[2] * f; }
                const l = Math.sqrt(u * u + v * v + w * w) || 1; p[3 * j] = x; p[3 * j + 1] = y; p[3 * j + 2] = z; q[3 * j] = u / l; q[3 * j + 1] = v / l; q[3 * j + 2] = w / l;
                if (x < L[0]) L[0] = x; if (y < L[1]) L[1] = y; if (z < L[2]) L[2] = z; if (x > H[0]) H[0] = x; if (y > H[1]) H[1] = y; if (z > H[2]) H[2] = z;
            } }
    }
    const cell = (v, l, h) => { const c = Math.floor((v - l) / h); return c < 0 ? 0 : c >= SIDE ? SIDE - 1 : c; };
    function grid(b) { const G = grids[b]; if (G.made === turn) return G; G.made = turn; G.head.fill(-1); const wide = Math.max(1e-6, ...hi[b].map((v, e) => v - lo[b][e])) / SIDE; for (let e = 0; e < 3; e++) { G.h[e] = wide; G.last[e] = cell(hi[b][e], lo[b][e], wide); }
        for (let j = first[b]; j < first[b + 1]; j++) { const c = (cell(p[3 * j], lo[b][0], G.h[0]) * SIDE + cell(p[3 * j + 1], lo[b][1], G.h[1])) * SIDE + cell(p[3 * j + 2], lo[b][2], G.h[2]); next[j] = G.head[c]; G.head[c] = j; } return G; }
    const nd = new Float64Array(5), nj = new Int32Array(5);
    /** How far under b's skin a place is (m; less than 0: it is outside), by the five places of b nearest to it, all of which must say so. */
    function under(x, y, z, b) {
        const C = lo[b], D = hi[b]; if (x < C[0] || x > D[0] || y < C[1] || y > D[1] || z < C[2] || z > D[2]) return -1;
        const G = grid(b), cx = cell(x, lo[b][0], G.h[0]), cy = cell(y, lo[b][1], G.h[1]), cz = cell(z, lo[b][2], G.h[2]), least = Math.min(...G.h); nd.fill(9e9);
        for (let r = 0; r < SIDE; r++) {
            if (nd[4] < ((r - 1) * least) ** 2 && r > 0) break;
            for (let a = Math.max(0, cx - r); a <= Math.min(G.last[0], cx + r); a++) for (let c = Math.max(0, cy - r); c <= Math.min(G.last[1], cy + r); c++) { const rim = Math.abs(a - cx) === r || Math.abs(c - cy) === r; for (let d = Math.max(0, cz - r); d <= Math.min(G.last[2], cz + r); d += rim || r === 0 ? 1 : 2 * r) { if (!rim && Math.abs(d - cz) !== r) { if (d < cz) d = cz + r - 2 * r; continue; }
                for (let k = G.head[(a * SIDE + c) * SIDE + d]; k >= 0; k = next[k]) { const s = (p[3 * k] - x) ** 2 + (p[3 * k + 1] - y) ** 2 + (p[3 * k + 2] - z) ** 2; if (s >= nd[4]) continue; let g = 4; while (g > 0 && nd[g - 1] > s) { nd[g] = nd[g - 1]; nj[g] = nj[g - 1]; g--; } nd[g] = s; nj[g] = k; } } }
        }
        let deep = 9e9; for (let g = 0; g < 5; g++) { if (nd[g] > 8e9) return -1; const k = nj[g], f = (p[3 * k] - x) * q[3 * k] + (p[3 * k + 1] - y) * q[3 * k + 1] + (p[3 * k + 2] - z) * q[3 * k + 2]; if (f <= 0) return f; deep = Math.min(deep, f); }
        // (One beyond the end of a part, where it is cut, is not in it: what is nearest to it would be far off to its side.)
        return Math.sqrt(nd[0]) > 1.6 * deep + 0.004 * tall ? -1 : deep;
    }
    /** Whether a place is inside its skin at all, whatever part of it, parts `but` (1 each) left out: how much of all round the place its skin closes off. (One part alone is open where another grows from it: what lies before a hip's hole, half a metre from it, has every place of the trunk near it turned away, and was said to be 40 cm in it.) */
    function within(x, y, z, but, size = 1) { let s = 0; for (let k = 0; k < parts.length; k++) { if (but?.[k]) continue; const every = few[k]; for (let j = first[k] + (every >> 1); j < first[k + 1]; j += every) { const a = p[3 * j] - x, b = p[3 * j + 1] - y, c = p[3 * j + 2] - z, d = a * a + b * b + c * c + 1e-9; s += every * stands[j] * (a * q[3 * j] + b * q[3 * j + 1] + c * q[3 * j + 2]) / (d * Math.sqrt(d)); } } return s * size * size / (4 * Math.PI) > 0.3; }
    return { p, q, lo, hi, put, under, within, nearest: () => nj[0] };
    }
    // (How far apart the places asked of lie on each part: one deeper in than twice that is asked of all the skin whether it is inside.)
    const coarse = parts.map((_, k) => 2 * Math.sqrt(large[k] / Math.max(1, first[k + 1] - first[k])));
    const one = lay(), { p, q, lo, hi, put, under, within, nearest } = one;
    const own = pairs.map(() => null), stand = new Float32Array(16 * names.length); rest.forEach((r, i) => { for (const e of [0, 5, 10, 15]) stand[16 * i + e] = 1; stand.set(r, 16 * i + 12); });
    put(stand, names); pairs.forEach(([a, b], k) => { const s = new Map(); for (let j = first[a]; j < first[a + 1]; j++) { const d = under(p[3 * j], p[3 * j + 1], p[3 * j + 2], b); if (d > 0) s.set(j, d); } own[k] = s; });
    // (A toe is no more in a trunk for being closed round by its own foot: what a part grows from is left out with it, unless the other grows from it too.)
    const self = pairs.map(([a, b]) => Uint8Array.from(parts, (_, k) => (k === a || (near.has(key(a, k)) && !near.has(key(b, k)) && k !== b) ? 1 : 0)));
    const LEAST = 0.004 * tall;
    // (Which places of an ear are inside its head as it is made: nobody sees those, whatever else they are in as its head goes. An ear in its neck by nothing else is in it by its root only. What lines its mouth is seen through that alone: where it goes into the neck it is in the throat, and out of sight, all of it.)
    const inside = new Map(), skull = parts.indexOf('head'), LINING = /^(gums?|teeth|tongue|palate)$/; parts.forEach((q, k) => { const lines = LINING.test(q); if (!(lines || /^ear[+-]?$/.test(q)) || skull < 0) return; const s = new Set(); for (let j = first[k]; j < first[k + 1]; j++) if (lines || under(p[3 * j], p[3 * j + 1], p[3 * j + 2], skull) > 0) s.add(j); inside.set(k, s); });
    function moment(bones, order) {
        put(bones, order); const out = [];
        for (const [k, [a, b]] of pairs.entries()) {
            const A = lo[a], B = hi[a], C = lo[b], D = hi[b]; if (A[0] > D[0] || B[0] < C[0] || A[1] > D[1] || B[1] < C[1] || A[2] > D[2] || B[2] < C[2]) continue;
            let deep = 0, which = -1, wide = 0, least = 9e9, rim = -1, open = 0; const rims = [], root = /^neck/.test(parts[b]) ? inside.get(a) : null;
            // (A third of its places first, and the rest only if one of those is in it.)
            for (let of = 0; of < 3 && (!of || which >= 0); of++) for (let j = first[a] + of; j < first[a + 1]; j += 3) { const d = under(p[3 * j], p[3 * j + 1], p[3 * j + 2], b) - (own[k].get(j) ?? 0) * 1.3; if (d < LEAST || (d > coarse[b] && !within(p[3 * j], p[3 * j + 1], p[3 * j + 2], self[k]))) continue; if (root && !root.has(j)) open += stands[j]; wide += stands[j]; if (rims.length < 12 || d < rims.at(-1)[0]) { rims.push([d, j]); rims.sort((x, y) => x[0] - y[0]); if (rims.length > 12) rims.pop(); } if (d < least) { least = d; rim = j; } if (d > deep) { deep = d; which = j; } }
            if (which < 0) continue; const i = at[which];
            // (From where its edge would be seen: a little way off both skins.)
            const edge = rims.map(([d, j]) => { under(p[3 * j], p[3 * j + 1], p[3 * j + 2], b); const h = nearest(), o = Math.max(0, d) + 0.012 * tall; return [0, 1, 2].map((e) => p[3 * j + e] + o * q[3 * h + e] + 0.012 * tall * q[3 * j + e]); });
            under(p[3 * rim], p[3 * rim + 1], p[3 * rim + 2], b); const g = nearest();
            out.push({ edge, a: parts[a], b: parts[b], deep, wide, ...(root ? { open, ...(open < 0.2 * wide ? { root: true } : {}) } : {}), at: [0, 1, 2].map((e) => p[3 * rim + e]), out: [0, 1, 2].map((e) => q[3 * g + e]), bone: names[bone[i]], spot: [0, 1, 2].map((e) => P[3 * i + e]) });
        }
        return out;
    }
    /** Which of what was found, each at its worst, nobody can see: from nowhere along its edge does any way out go clear of its whole skin (from under it is no way out). Those are told `hidden`: a head drawn in under a shell. */
    function sighted(found, of, S, time, order) {
        const to = names.map((b) => order.indexOf(b)), by = new Map(), WAYS = Array.from({ length: 40 }, (_, i) => { const y = 1 - 1.25 * (i + 0.5) / 40, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; });
        for (const h of found) { if (!by.has(h.t)) by.set(h.t, []); by.get(h.t).push(h); }
        for (let s = 0; s < S; s++) { const l = by.get(time(s)); if (!l) continue; const bones = of(s), W = new Float32Array(3 * n);
            for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0, sum = 0; for (let k = 0; k < 4; k++) { const g = held.W[4 * i + k], b = held.B[4 * i + k], o = 16 * to[b]; if (!g || o < 0) continue; sum += g; const r = rest[b], dx = P[3 * i] - r[0], dy = P[3 * i + 1] - r[1], dz = P[3 * i + 2] - r[2]; x += g * (bones[o] * dx + bones[o + 4] * dy + bones[o + 8] * dz + bones[o + 12]); y += g * (bones[o + 1] * dx + bones[o + 5] * dy + bones[o + 9] * dz + bones[o + 13]); z += g * (bones[o + 2] * dx + bones[o + 6] * dy + bones[o + 10] * dz + bones[o + 14]); } sum = sum || 1; W[3 * i] = x / sum; W[3 * i + 1] = y / sum; W[3 * i + 2] = z / sum; }
            const all = new MeshBVH(new Mesh({ positions: W, indices: I instanceof Uint32Array ? I : Uint32Array.from(I) }), 8);
            for (const h of l) h.hidden = !h.edge.some((e) => WAYS.some((d) => !all.raycastTest(e, d, 20 * tall))); }
        for (const h of found) { delete h.edge; if (!h.hidden) delete h.hidden; }
        return found;
    }
    return { parts, tall, first, stands, coarse, lay, about: (j) => ({ bone: names[bone[at[j]]], spot: [0, 1, 2].map((e) => P[3 * at[j] + e]) }), at: moment, over: (of, S, time, order) => sighted(gathered((s) => moment(of(s), order), S, time), of, S, time, order) };
}
/** Two creatures of one act: which part of either goes through which of the other.  between(A, B, sizes) -> (a, b, their names) -> as at() gives them; A, B: skin()'s; a, b: a lay() of each, put where it is; sizes: how many times as large as it was made each is. */
export function between(A, B, [one, two] = [1, 1]) {
    const LEAST = 0.004 * Math.min(one * A.tall, two * B.tall), apart = (L, H, C, D) => L[0] > D[0] || H[0] < C[0] || L[1] > D[1] || H[1] < C[1] || L[2] > D[2] || H[2] < C[2];
    const into = (K, k, M, m, large, other, out, first, second) => { for (let a = 0; a < K.parts.length; a++) for (let b = 0; b < M.parts.length; b++) {
        if (K.first[a + 1] === K.first[a] || M.first[b + 1] - M.first[b] <= 30 || apart(k.lo[a], k.hi[a], m.lo[b], m.hi[b])) continue; let deep = 0, which = -1, wide = 0, least = 9e9, rim = -1;
        for (let of = 0; of < 3 && (!of || which >= 0); of++) for (let j = K.first[a] + of; j < K.first[a + 1]; j += 3) { const d = m.under(k.p[3 * j], k.p[3 * j + 1], k.p[3 * j + 2], b); if (d < LEAST || (d > other * M.coarse[b] && !m.within(k.p[3 * j], k.p[3 * j + 1], k.p[3 * j + 2], null, other))) continue; wide += K.stands[j] * large * large; if (d < least) { least = d; rim = j; } if (d > deep) { deep = d; which = j; } }
        if (which < 0) continue; const at = [0, 1, 2].map((e) => k.p[3 * rim + e]); m.under(...at, b); const g = m.nearest(); out.push({ a: `${first} ${K.parts[a]}`, b: `${second} ${M.parts[b]}`, deep, wide, at, out: [0, 1, 2].map((e) => m.q[3 * g + e]), ...K.about(which) });
    } };
    return (a, b, first, second) => { const out = []; into(A, a, B, b, one, two, out, first, second); into(B, b, A, a, two, one, out, second, first); return out; };
}
/** What was found moment by moment, each two parts once, at their worst: `of(s)` gives a moment's. (An ear that is in its neck by its root only is told by itself, `root`: or an ear that lies through the neck for a second would be hidden behind a root that is in it all along.) */
export function gathered(of, S, time) {
        const found = new Map();
        for (let s = 0; s < S; s++) for (const h of of(s)) { const k = (h.a < h.b ? `${h.a}|${h.b}` : `${h.b}|${h.a}`) + (h.root ? ' root' : ''), t = time(s), f = found.get(k) ?? { score: 0, last: -9, many: 0, spell: t }; if (t - f.last > 0.35) f.spell = t; if (t !== f.last) f.many++; f.last = t; if (h.deep > (f.deep ?? 0)) { Object.assign(f, h, { t, from: f.spell, to: t }); } if (f.from === f.spell) f.to = t; found.set(k, f); }
        return [...found.values()].map((f) => ({ ...f, share: f.many / S })).sort((x, y) => y.deep * Math.sqrt(y.wide) - x.deep * Math.sqrt(x.wide));
}
