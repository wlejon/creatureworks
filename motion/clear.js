// Ears (and flaps, and feelers) kept out of the rest of it: worked out over a motion that is done, frame by frame, after dangle.js. Laid back, or left behind by a turned head, a long ear goes through its neck, its shoulder or its lifted leg: here it is turned about its root till it lies on that, a little before it would touch and a little after.
//   clear(body, frames, rate) -> [how far each ear was turned at most (rad), when (frame)] by its name; changes the frames, as dangle() does      (body.solid: maps/<creature>_solid.json, or nothing is done)
// What it is in as it was made (its own root in its nape) is left as it is.
import { deep, solid } from "./solid.js";
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], back = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const rows = (a, o) => [a[o], a[o + 4], a[o + 8], a[o + 1], a[o + 5], a[o + 9], a[o + 2], a[o + 6], a[o + 10]], place = (a, o) => [a[o + 12], a[o + 13], a[o + 14]];
/** A turn by a way as long as it is far (rad), as rows. */
const turn = (w) => { const a = Math.hypot(...w); if (a < 1e-9) return [1, 0, 0, 0, 1, 0, 0, 0, 1]; const [x, y, z] = w.map((v) => v / a), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [c + x * x * t, x * y * t - z * s, x * z * t + y * s, y * x * t + z * s, c + y * y * t, y * z * t - x * s, z * x * t - y * s, z * y * t + x * s, c + z * z * t]; };
/** The same for motions whose frames keep their bones also as M (rows) and J (where, in the world): `file` its solid parts, `F` its frames. Tells what it turned. */
export function cleared(fs, file, body, F, rate, say, over) {
    if (!body.solid) { if (!fs.existsSync(file)) return; body.solid = JSON.parse(fs.readFileSync(file, 'utf8')); }
    const told = Object.entries(clear(body, F, rate, over)), moved = new Set([...loose(body.bones)].filter(([root]) => told.some(([k]) => k === body.bones[root].name)).flatMap(([, ids]) => ids)); if (!told.length) return;
    for (const f of new Set(F)) body.bones.forEach((b, i) => { if (!moved.has(i)) return; f.M[i] = rows(f.at, 16 * i); f.J[i] = place(f.at, 16 * i).map((v, e) => v + (e === 1 ? 0 : f.where[e])); });
    say(`kept out of the rest of it: ${told.map(([k, [w, s]]) => `${k}, turned ${(57.3 * w).toFixed(0)} degrees at most (at ${(s / rate).toFixed(2)})`).join('; ')}`);
}
/** Its ears, and the feelers on its chin (barb, wisp): each one's root, and all that hangs from it (its lobe, its flap): it goes as one. */
function loose(bones) { const roots = new Map(); bones.forEach((b, i) => { let r = -1; for (let k = i; k >= 0; k = bones[k].parent ?? -1) if (/^(ear|barb|wisp)/.test(bones[k].name)) r = k; if (r >= 0) roots.set(r, [...(roots.get(r) ?? []), i]); }); return roots; }
const MOST = 0.7, MANY = 24, STARTS = [[0, 0, 0], ...[0, 1, 2].flatMap((e) => [0.3, -0.3].map((v) => [0, 1, 2].map((k) => (k === e ? v : 0))))];
export function clear(body, frames, rate, over = 0.07 /* (how long before it would touch it begins to turn, s: longer for one that is slow in all it does) */) {
    const told = {}; if (!body.solid || !body.x) return told; const { bones } = body, it = solid(body.solid), n = frames.length, ears = new Map(); for (const [root, ids] of loose(bones)) ears.set(bones[root].name, ids);
    if (!ears.size) return told; const others = it.parts.filter((p) => /^(head|neck|chest|loin|pelvis|belly|leg\d+\.[0-2]|arm|fore|hand)/.test(p.name)) /* (its head: only for what hangs from an ear, not for the ear itself, which grows there) */, stand = bones.map(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]), at0 = bones.map((b) => b.at), stood = others.map((p) => it.put(p, stand, at0));
    for (const [name, ids] of ears) {
        // Places over all of it, the furthest from one another first: each with the bone that carries it.
        const all = []; for (let i = 0; i < body.x.length; i++) { let sum = 0, most = 0, b = -1; for (let k = 0; k < 4; k++) { const w = body.w[4 * i + k]; if (!ids.includes(body.b[4 * i + k])) continue; sum += w; if (w > most) { most = w; b = body.b[4 * i + k]; } } if (sum > 0.6) all.push({ b, p: [body.x[i], body.y[i], body.z[i]] }); }
        if (all.length < 4) continue; const root = ids[0], from = bones[root].at, up = bones[root].parent, some = []; { const far = all.map((q) => Math.hypot(...sub(q.p, from))); for (let k = 0; k < Math.min(MANY, all.length); k++) { const i = far.indexOf(Math.max(...far)); some.push(all[i]); all.forEach((q, j) => { far[j] = Math.min(far[j], Math.hypot(...sub(q.p, all[i].p))); }); } }
        const long = Math.max(...some.map((q) => Math.hypot(...sub(q.p, from)))), skin = 0.03 * long; for (const q of some) { q.v = sub(q.p, bones[q.b].at); q.own = stood.map((o) => deep(o, ...q.p, skin)?.[0] ?? 0); }
        // (Its root, inside its head as it is made, is not seen whatever else that is in: nothing is turned for it.)
        const seen = some.filter((q) => !stood.some((o, k) => others[k].name === 'head' && deep(o, ...q.p, 0))); if (seen.length >= 4) some.splice(0, some.length, ...seen);
        // (Looked at three times over: a turn that is short, evened with the moments about it, comes out less than was needed, and the next makes up for that.)
        let most = [0, 0]; const turned = new Float64Array(n); for (let again = 0; again < 3; again++) {
        const by = Array.from({ length: n }, () => [0, 0, 0]) /* (how far it is turned, in its head's own ways) */, most1 = (s) => (again ? Math.max(0, Math.min(MOST / 2, 1.15 * MOST - turned[s])) : MOST); let touched = false;
        // Each moment by itself first: the least turn that gets it out, or out by most; none where no turn is worth it (its head bowed on to its breast has its ears in its nape whatever they do).
        const need = by.map(() => null), STEP = Math.max(1, Math.round(rate / 40));
        for (let s = 0; s < n; s += STEP) {
            const a = frames[s].at, H = rows(a, 16 * up), R = place(a, 16 * root), M = [], J = [], near = []; for (const p of others) { M[p.bone] ??= rows(a, 16 * p.bone); J[p.bone] ??= place(a, 16 * p.bone); }
            for (const [k, p] of others.entries()) { const o = it.put(p, M, J), d = sub(o.c, R); if (Math.hypot(...d) < p.round + 1.1 * long) near.push([o, k]); }
            const at = some.map((q) => sub(app(rows(a, 16 * q.b), q.v).map((c, e) => c + a[16 * q.b + 12 + e]), R)); let w = [0, 0, 0], best = [Infinity, w];
            // (Looked at again, it sets out other ways too: a tip between a breast and a shoulder is pushed out of the one into the other, and has to go round.)
            const may = most1(s); let clean = false; if (may) for (const start of again ? STARTS : STARTS.slice(0, 1)) { if (clean) break; w = start.map((c) => Math.min(may, Math.max(-may, c))); for (let round = 0; round < 7; round++) {
                const T = turn(w), hits = []; let sum = 0, deepest = 0;
                for (const [i, q] of some.entries()) { const v = app(T, at[i]); let worst = 0; for (const [o, k] of near) { if (q.b === root && others[k].name === 'head') continue; const h = deep(o, R[0] + v[0], R[1] + v[1], R[2] + v[2], skin); if (!h || h[0] <= q.own[k] + 1e-4) continue; const d = h[0] - q.own[k], x = cross(v, [h[1], h[2], h[3]]), l = dot(x, x); worst = Math.max(worst, d); if (l > 0.06 * dot(v, v)) hits.push([d, x, l]); } sum += worst; deepest = Math.max(deepest, worst); }
                const cost = (sum / some.length + (again ? 1 : 0.35) * deepest) / long + 0.06 * Math.hypot(...w); if (cost < best[0]) best = [cost, w]; if (!hits.length) { clean = start === STARTS[0]; break; }
                hits.sort((p, q) => q[0] - p[0]); const more = [0, 0, 0]; for (let k = 0; k < 3; k++) for (const [d, x, l] of hits) { const left = d - dot(more, x); if (left > 0) for (let e = 0; e < 3; e++) more[e] += 0.7 * left * x[e] / l; }
                w = w.map((c, e) => c + more[e]); const l = Math.hypot(...w); if (l > may) w = w.map((c) => c * may / l);
            } }
            if (Math.hypot(...best[1]) > 1e-4) { need[s] = back(H, best[1]); touched = true; }
        }
        // Then all of them evened: what is needed soon is begun now.
        if (touched) { const W = Math.max(1, Math.round(over * rate)), none = [0, 0, 0], size = need.map((v) => (v ? Math.hypot(...v) : 0)), held = need.map((_, s) => { let k = -1; for (let j = Math.max(0, s - W); j <= Math.min(n - 1, s + W); j++) if (size[j] > (k < 0 ? 0 : size[k])) k = j; return k < 0 ? none : need[k]; });
            for (let s = 0; s < n; s++) { const v = [0, 0, 0]; let sum = 0; for (let j = Math.max(0, s - 2 * W); j <= Math.min(n - 1, s + 2 * W); j++) { const g = Math.exp(-(((j - s) / W) ** 2)); sum += g; for (let e = 0; e < 3; e++) v[e] += g * held[j][e]; } by[s] = v.map((c) => c / sum); } }
        if (!touched) break;
        for (let s = 0; s < n; s++) { const l = Math.hypot(...by[s]); if (l < 1e-5) continue; turned[s] += l; if (turned[s] > most[0]) most = [turned[s], s]; const a = frames[s].at, T = turn(app(rows(a, 16 * up), by[s])), R = place(a, 16 * root); for (const i of ids) { const o = 16 * i, p = app(T, sub(place(a, o), R)); for (let e = 0; e < 3; e++) { const c = app(T, [a[o + 4 * e], a[o + 4 * e + 1], a[o + 4 * e + 2]]); a[o + 4 * e] = c[0]; a[o + 4 * e + 1] = c[1]; a[o + 4 * e + 2] = c[2]; } a[o + 12] = R[0] + p[0]; a[o + 13] = R[1] + p[1]; a[o + 14] = R[2] + p[2]; } }
        }
        if (most[0]) told[name] = most;
    }
    return told;
}
