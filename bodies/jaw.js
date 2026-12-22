// A mouth that opens: a cut made in a head's flesh along the line its lips meet on, and below that line all of it carried by a bone of its own, `jaw`.
//   const M = mouth({ at, K, line: [[x, y]...] (the picture's pixels, from before its nose to the corner of its mouth), hinge: [x, y], wide (pixels), gap (pixels), meets: its lips meet all along when it is shut })
//   parts.push(...M.cuts): the cut; M.hang(body): whose each vertex is; M.teeth(tools, horn, {...}): a row above and one below. The body hang() gives back stands with its mouth shut; `jaw` turned about x (+) opens it.
//   M.inside(p): 0..1, how far in its mouth a place is (for its colour); M.near(p): 0..1, how near the cut (for what must not be moved).
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// (`trunk`: what is further ahead than its line is no lip of its, but a trunk's root; nor is what is beside its cut, where its tusks come out.)
// (`deep`: [x, half as wide]: behind its lips' corner the cut goes on in, that wide, to x: its throat. What lies under that is its jaw's too; without it the little there is of a mouth's back wall is drawn out to a curtain as it opens.)
// (`groove`: how far from the line, in gaps, a lip's edge is looked for: more for fat round lips, whose edges lie far apart.)
export function mouth({ at, K, line, hinge, wide, gap = 2.1, shut = 1.3, meets = false, groove = 3.5, trunk = false, deep, lips }) {
    // (`lips`: [[x, how far out its lips are there]...], pixels, as `own.js ... lips` prints it: inside() goes no further out than that, or the rounds of its lips are painted as if they were in its mouth.)
    const within = !lips ? () => 1 : (() => { const L = lips.map(([x, o]) => [at([x, 0])[2], o * K]); return (x, z) => { let i = 1; while (i + 1 < L.length && z < L[i][0]) i++; const [a, b] = [L[i - 1], L[i]], u = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0]))), o = a[1] + (b[1] - a[1]) * u; return smooth(o * 0.97, o * 0.86, Math.abs(x)); }; })();
    const P = line.map((p) => at(p)), H = at(hinge), z0 = P.at(-1)[2], front = P[0][2], g = gap * K;
    /** How high its lips meet, that far along its head. */
    const lip = (z) => { if (z >= P[0][2]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z >= P[i][2]) return P[i][1] + (P[i - 1][1] - P[i][1]) * (z - P[i][2]) / (P[i - 1][2] - P[i][2]); const [a, b] = [P.at(-2), P.at(-1)]; return b[1] + (b[1] - a[1]) / (b[2] - a[2]) * (z - b[2]); };
    const cuts = []; for (let i = 0; i + 1 < P.length; i++) cuts.push({ cut: true, bone: 0, a: P[i], b: P[i + 1], ra: g, rb: i + 2 === P.length ? g * 0.8 : g, flat: wide / gap, melt: 0.0035 });
    if (deep) { const [x, half] = deep, [a, b] = line.slice(-2), y = b[1] + (b[1] - a[1]) / (b[0] - a[0]) * (x - b[0]); cuts.push({ cut: true, bone: 0, a: at([b[0] - 0.4 * half, b[1]]), b: at([x, y]), ra: 1.15 * g, rb: 2.2 * g, flat: half / (1.15 * gap), flatb: 0.65 * half / (2.2 * gap), melt: 0.004 }); }
    const back = deep && at([deep[0], 0])[2], inner = deep && deep[1] * K;
    const long = Math.hypot(front - H[2], P[0][1] - H[1]);
    return {
        cuts, lip, hinge: H, drawn: meets ? [1.35 * g, 2 * groove * g] : [0, 1e-9],
        /** Gives the jaw what is below its lips, its cheek sharing it out from the mouth's corner back to the hinge. */
        hang(body) {
            const { frame, skin, mesh } = body, I = mesh.indices, n = mesh.positions.length / 3, J = frame.of.jaw, head = frame.of.head, W = Float32Array.from(skin.boneWeights), B = Uint32Array.from(skin.boneIndices), Q = Float32Array.from(mesh.positions);
            if (bro.app.argv?.includes('lips')) {   // (how far out its skin is at its lips' height, all along: what `lips` is to be told)
                const px = (z) => { let i = 1; while (i + 1 < P.length && z < P[i][2]) i++; return line[i - 1][0] + (line[i][0] - line[i - 1][0]) * (z - P[i - 1][2]) / (P[i][2] - P[i - 1][2]); }, far = new Float32Array(12);
                for (let i = 0; i < n; i++) { const [x, y, z] = [Q[3 * i], Q[3 * i + 1], Q[3 * i + 2]], u = (front - z) / (front - z0) * 10; if (u < 0 || u >= 12 || Math.abs(y - lip(z)) > 4 * g || ![head, J].includes(B[4 * i])) continue; far[Math.floor(u)] = Math.max(far[Math.floor(u)], Math.abs(x)); }
                console.log(`LIPS out: ${JSON.stringify(Array.from(far, (v, j) => [Math.round(1e3 * px(front - (front - z0) * (j + 0.5) / 10)) / 1e3, Math.round(1e3 * v / K) / 1e3]))}`);
            }
            const root = Int32Array.from({ length: n }, (_, i) => i), find =(i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); }
            const size = new Int32Array(n), pieces = new Map(); let main = 0; for (let i = 0; i < n; i++) size[find(i)]++; for (let i = 0; i < n; i++) if (size[i] > size[main]) main = i;
            // (What stands on it, a spike, a tooth, is the jaw's if it is rooted in it.)
            for (let i = 0; i < n; i++) if (find(i) !== main && (B[4 * i] === head || B[4 * i] === J)) { const r = find(i); if (!pieces.has(r)) pieces.set(r, []); pieces.get(r).push(i); }
            for (const p of pieces.values()) { const ring = p.slice(0, 7), [y, z] = [1, 2].map((a) => ring.reduce((s, i) => s + Q[3 * i + a], 0) / ring.length); if (B[4 * p[0]] === head && y < lip(z) - 0.012 && z > H[2] + 0.03) for (const i of p) B[4 * i] = J; }
            for (let i = 0; i < n; i++) {
                if (find(i) !== main) continue;
                let mine = 0; for (let k = 0; k < 4; k++) if (B[4 * i + k] === head || B[4 * i + k] === J) mine += W[4 * i + k];
                if (mine < 0.02 || Q[3 * i + 2] < H[2] - 0.12 || (trunk && Q[3 * i + 2] > front)) continue;
                const y = Q[3 * i + 1], z = Q[3 * i + 2], d = y - lip(z), throat = deep ? smooth(1.25 * inner, inner, Math.abs(Q[3 * i])) * smooth(back - g, back + 4 * g, z) * smooth(5 * g, 3.5 * g, Math.abs(d)) : 0, cheek = smooth(z0 + 0.012, z0 - 0.004, z) * (1 - throat);
                // (Cut through, it is one or the other; behind the corner it goes over from one to the other with its height.)
                const below = cheek < 1 ? (1 - cheek) * (d < 0 ? 1 : 0) + cheek * smooth(0.02, -0.035, d) : smooth(0.02, -0.035, d), beside = trunk ? smooth(1.05 * wide * K, 1.3 * wide * K, Math.abs(Q[3 * i])) * smooth(z0 - 0.02, z0 + 0.02, z) : 0, share = below * (1 - beside) * smooth(H[2] - 0.05, H[2] + 0.03, z);
                const rest = []; for (let k = 0; k < 4; k++) if (W[4 * i + k] && B[4 * i + k] !== head && B[4 * i + k] !== J) rest.push([B[4 * i + k], W[4 * i + k]]);
                const all = [[head, mine * (1 - share)], [J, mine * share], ...rest].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = all.reduce((s, [, w]) => s + w, 0);
                for (let k = 0; k < 4; k++) { W[4 * i + k] = (all[k]?.[1] ?? 0) / sum; B[4 * i + k] = all[k]?.[0] ?? 0; }
            }
            // (As it stands its mouth is shut: the jaw turned up until its lips meet.)
            // (`meets`: turned so, they go through each other at the front and gape at the corner. Instead the cut is drawn together where it is, half from above and half from below, from before its nose to its corner, less and less away from it.)
            const by = meets ? 0 : -shut * 2 * g / long, c = Math.cos(by), s = Math.sin(by), R = 2 * groove * g; let normals = mesh.normals;
            if (meets) {
                // (How far each lip's edge is from the line, above and below, all along: the cut rounds as it comes out through the skin, more where that is narrow. The edge is where the skin has turned half way from the mouth's inside to the face's outside.)
                const N = mesh.normals, STEP = 0.75 * g, from = z0 - 1.2 * g, M = Math.ceil((front - from) / STEP) + 1, edge = [0, 1].map(() => new Float64Array(M).fill(Infinity)), its = [];
                for (let i = 0; i < n; i++) {
                    if (find(i) !== main || Q[3 * i + 2] < from) continue; let mine = 0; for (let k = 0; k < 4; k++) if (B[4 * i + k] === head || B[4 * i + k] === J) mine += W[4 * i + k]; if (mine < 0.12) continue;   // (by its corner much of it is its neck's)
                    its.push(i); const z = Q[3 * i + 2], d = Q[3 * i + 1] - lip(z), j = Math.max(0, Math.min(M - 1, Math.floor((z - from) / STEP))), e = edge[d > 0 ? 0 : 1]; if (Math.hypot(N[3 * i], N[3 * i + 2]) > 0.75 && Math.abs(d) < groove * g && Math.abs(d) < e[j]) e[j] = Math.abs(d);
                }
                const even = edge.map((e) => { const f = Array.from(e, (_, j) => { let s = 0, w = 0; const near = groove > 3.5 ? 14 : 3; for (let k = -near; k <= near; k++) if (e[j + k] < Infinity) { const u = near + 1 - Math.abs(k); s += u * e[j + k]; w += u; } return w ? s / w : g; }); return (z) => { const u = Math.max(0, Math.min(M - 1.001, (z - from) / STEP - 0.5)), j = Math.floor(u); return f[j] + (f[j + 1] - f[j]) * (u - j); }; });
                const face = new Float32Array(n);   // (how far it is on its face, not in its mouth)
                for (const i of its) { const z = Q[3 * i + 2], l = lip(z), d = Q[3 * i + 1] - l, a = Math.abs(d), G = even[d > 0 ? 0 : 1](z) * smooth(z0 - g, z0 + 0.3 * g, z); if (a < R) { Q[3 * i + 1] = l + Math.sign(d) * Math.max(0, a - G) * R / (R - G); face[i] = G > 0 ? smooth(0.8 * G, G, a) : 1; } }
                // (What is drawn together faces otherwise than it did: its lips are lit as they now lie.)
                const F = new Float32Array(3 * n), E = (i, j, k) => Q[3 * j + k] - Q[3 * i + k];
                for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; if (!face[a] && !face[b] && !face[c]) continue; const u = [0, 1, 2].map((k) => E(a, b, k)), v = [0, 1, 2].map((k) => E(a, c, k)), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const i of [a, b, c]) for (let k = 0; k < 3; k++) F[3 * i + k] += w[k]; }
                normals = Float32Array.from(N); let turned = 0; for (const i of its) turned += F[3 * i] * N[3 * i] + F[3 * i + 1] * N[3 * i + 1] + F[3 * i + 2] * N[3 * i + 2]; const way = Math.sign(turned) || 1;
                for (const i of its) { const l = Math.hypot(F[3 * i], F[3 * i + 1], F[3 * i + 2]); if (!face[i] || l < 1e-12) continue; const m = [0, 1, 2].map((k) => N[3 * i + k] * (1 - face[i]) + face[i] * way * F[3 * i + k] / l), L = Math.hypot(...m) || 1; for (let k = 0; k < 3; k++) normals[3 * i + k] = m[k] / L; }
                if (bro.app.argv?.includes('lips')) console.log(`LIPS cut ${(1000 * g).toFixed(1)} mm; above ${Array.from(edge[0], (v) => (1000 * v).toFixed(0)).join(' ')}; below ${Array.from(edge[1], (v) => (1000 * v).toFixed(0)).join(' ')}`);
            }
            else for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) if (B[4 * i + k] === J || B[4 * i + k] === frame.of.gumj) w += W[4 * i + k]; if (!w) continue; const y = Q[3 * i + 1] - H[1], z = Q[3 * i + 2] - H[2]; Q[3 * i + 1] += w * (c * y - s * z - y); Q[3 * i + 2] += w * (s * y + c * z - z); }
            const AT = frame.at, inverse = new Float32Array(16 * AT.length); for (const [i, p] of AT.entries()) { for (const d of [0, 5, 10, 15]) inverse[16 * i + d] = 1; for (const j of [0, 1, 2]) inverse[16 * i + 12 + j] = -p[j]; }
            return { ...body, mesh: new Mesh({ positions: Q, normals, colors: mesh.colors, uvs: mesh.uvs, indices: I }), skin: new bro.rigging.SkinData({ boneWeights: W, boneIndices: B, inverseBindMatrices: inverse, boneCount: AT.length }) };
        },
        /** Its teeth, along its lips: `row`: [[x, half how far apart there, how long (pixels)]...] from the front back, above; those below stand between them. */
        /** (`gums`: bones of their own, its head's and its jaw's, that draw them back into the gum as it shuts: a mouth with no room in it when it is shut. `root`: how far each goes on into the gum, pixels.) */
        teeth(t, horn, { row, below, r = 1.3, color, of, gums = [of.head, of.jaw], root = 1.2, sharp = 0.8 }) {
            for (const [list, up, bone] of [[row, 1, gums[0]], [below, -1, gums[1]]]) for (const [x, out, long] of list) for (const s of [1, -1]) {
                const z = at([x, 0])[2], y = lip(z) + up * g * (meets ? 0.15 : 1.25), q = (h, back) => [s * (out - 0.12 * h) * K, y - up * h * K, z - back * K];
                horn(t, [q(-root, 0), q(long * 0.5, 0.15 * long), q(long, 0.45 * long)], r * K * (long / 6) ** 0.5, { bone, color, U: 6, V: 7, sharp });
            }
        },
        /** Its tongue, lying on its jaw: from x to x (pixels), `r` thick. (`sinks`: how far its root is down in its jaw, of that.) */
        tongue(t, horn, { from, to, r, of, sinks = 0.4, color = () => [0.2, 0.035, 0.03] }) { const q = (x, up) => { const [, , z] = at([x, 0]); return [0, lip(z) - (meets ? 0 : g * 0.9) + up * K, z]; }; horn(t, [q(from, -sinks * r), q((from + to) / 2, 0.25 * r), q(to, 0.1 * r)], r * K, { bone: of.jaw, color, flat: 2.4, sharp: 0.45, U: 10, V: 10 }); },
        /** (`ny`: how far it faces up. The roof of it faces down over its lips, its floor up under them, the back of it forward.) */
        inside(p, ny) { const d = p[1] - lip(p[2]), far = smooth(4.2 * g, 3 * g, Math.abs(d)), back = smooth(z0 + 4 * g, z0 + 0.5 * g, p[2]); return within(p[0], p[2]) * smooth(z0 - 1.2 * g, z0 - 0.2 * g, p[2]) * far * Math.max(d > -0.6 * g ? smooth(-0.25, -0.6, ny) : 0, d < 0.8 * g ? smooth(0.25, 0.6, ny) : 0, back * smooth(2.4 * g, 1.6 * g, Math.abs(d)) * smooth(wide * 0.62 * K, wide * 0.5 * K, Math.abs(p[0]))) * smooth(front + 0.01, front - 0.015, p[2]); },
        near: (p) => smooth(z0 - 0.06, z0 - 0.02, p[2]) * smooth(0.034, 0.014, Math.abs(p[1] - lip(p[2]))),
    };
}
