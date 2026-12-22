// How the hard parts of a creature are joined, as it stands made: which hang free of its body, and which go through each other, however thin they are. (judgeskin.js looks for skin in skin, by how much there is of it: two plates of 5 mm through one another are nothing to it.)
//   judge/plates.js -- <home> <creature> [y: all that cross, those too that are no fault]
// A hard part is a piece of it (what its triangles join) that is no skin, no ball of an eye and no hair. Told is its bone, how long it is, where it is and whether it is pale or dark.
//   FREE     nothing carries it: it touches neither its body nor anything that does. How wide the gap is.
//   LOOSE    it is carried, but by no more than a graze: it goes less than 1 mm into all that it touches, and its near end is seen.
//   THROUGH  it goes in at one side of another part and comes out where it is seen, or they are of two limbs, which move apart. How deep: how far what comes out stands from the other; of what ends in it, how far in that is.
// (A blade let into a plate, its root under that where nobody sees it, is as such things are made.)
import { standing, stood } from '../viewer/standing.js';
const [home, name, all] = bro.app.argv, fs = require('fs'), say = (s) => console.log(`PLATES ${s}`), mm = (v) => `${(1000 * v).toFixed(1)} mm`;
const it = fs.existsSync(`${home}/creatures/${name}/look.js`) ? await stood(null, home, name) : standing(null, home, name), { P, I, n } = it, T0 = Date.now(); let last = T0; const took = (what) => { const t = Date.now(); say(`... ${name}, ${what}: ${((t - last) / 1000).toFixed(1)} s`); last = t; };

// --- its pieces: what faces of some size join (one of no size between two sheets only says that one skin carries both) ---
const root = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }, join = (a, b) => { root[find(a)] = find(b); };
{ const same = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(P[3 * i] * 2e4)},${Math.round(P[3 * i + 1] * 2e4)},${Math.round(P[3 * i + 2] * 2e4)},${it.kind(i)}`, j = same.get(k); if (j === undefined) same.set(k, i); else join(i, j); } }
const weld = Int32Array.from({ length: n }, (_, i) => find(i)), faces = [];
for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [3 * I[t], 3 * I[t + 1], 3 * I[t + 2]], u = [0, 1, 2].map((e) => P[b + e] - P[a + e]), v = [0, 1, 2].map((e) => P[c + e] - P[a + e]), area = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); if (area < 1e-12) continue; faces.push(t); join(I[t], I[t + 1]); join(I[t + 1], I[t + 2]); }
const F = faces.length, tri = new Uint32Array(3 * F); faces.forEach((t, f) => { for (let e = 0; e < 3; e++) tri[3 * f + e] = I[t + e]; });
const pieces = [], of = new Int32Array(n).fill(-1), byRoot = new Map(); for (let f = 0; f < F; f++) { const r = find(tri[3 * f]); if (!byRoot.has(r)) { byRoot.set(r, pieces.length); pieces.push({ faces: [], places: [] }); } pieces[byRoot.get(r)].faces.push(f); }
for (let i = 0; i < n; i++) { const k = byRoot.get(find(i)); if (k !== undefined) { of[i] = k; pieces[k].places.push(i); } }
const pieceOf = (f) => of[tri[3 * f]];
for (const p of pieces) { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], held = new Map(); let bright = 0; for (const i of p.places) { held.set(it.bone[i], (held.get(it.bone[i]) ?? 0) + 1); if (it.C) bright += it.C[4 * i + 1]; for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], P[3 * i + e]); hi[e] = Math.max(hi[e], P[3 * i + e]); } } Object.assign(p, { lo, hi, at: lo.map((v, e) => (v + hi[e]) / 2), long: Math.hypot(...hi.map((v, e) => v - lo[e])), bone: it.names[[...held].sort((a, b) => b[1] - a[1])[0][0]], kind: it.kind(p.places[0]), bright: bright / p.places.length }); }
const soft = /^(skin|body|wet|black ball|eye|eyes|hair|bristle|fur|whisk|wing|membrane|flame|lid)/, hard = pieces.map((p) => !soft.test(p.kind) && p.long > 0.006), most = pieces.reduce((b, p, k) => (p.places.length > pieces[b].places.length ? k : b), 0), body = pieces.map((p, k) => !hard[k] && (/^(skin|body)/.test(p.kind) || k === most));
const called = (k) => { const p = pieces[k]; return `${p.bone}'s ${it.C ? (p.bright > 0.12 ? 'pale ' : 'dark ') : ''}part ${(100 * p.long).toFixed(0)} cm long at ${p.at.map((v) => v.toFixed(2)).join(', ')}`; };

// --- its faces in boxes in boxes ---
const lo = new Float32Array(3 * F), hi = new Float32Array(3 * F), order = Uint32Array.from({ length: 2 * F }, (_, i) => i); for (let f = 0; f < F; f++) for (let e = 0; e < 3; e++) { const a = P[3 * tri[3 * f] + e], b = P[3 * tri[3 * f + 1] + e], c = P[3 * tri[3 * f + 2] + e]; lo[3 * f + e] = Math.min(a, b, c); hi[3 * f + e] = Math.max(a, b, c); }
const B = [], L = [], R = [], build = (from, to) => { const k = L.length, b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]; for (let i = from; i < to; i++) for (let e = 0; e < 3; e++) { b[e] = Math.min(b[e], lo[3 * order[i] + e]); b[3 + e] = Math.max(b[3 + e], hi[3 * order[i] + e]); } B.push(...b); L.push(0); R.push(0); if (to - from <= 4) { L[k] = -from - 1; R[k] = to; return k; } const w = [0, 1, 2].map((e) => b[3 + e] - b[e]), e = w.indexOf(Math.max(...w)), part = order.slice(from, to).sort((x, y) => lo[3 * x + e] + hi[3 * x + e] - lo[3 * y + e] - hi[3 * y + e]); order.set(part, from); const m = (from + to) >> 1; L[k] = build(from, m); R[k] = build(m, to); return k; };
// (All of it, and then each piece by itself: how far a place is from one of some hundred pieces is asked of that one, or most of the creature is gone through each time.)
build(0, F); const alone = []; { let at = F; for (const p of pieces) { order.set(p.faces, at); alone.push(build(at, at + p.faces.length)); at += p.faces.length; } } const box = Float32Array.from(B), left = Int32Array.from(L), right = Int32Array.from(R), stack = new Int32Array(128);
/** Every face that the line from a to b (places in p, q) goes through: met(face, how far along it 0..1); it stops when that says true. */
function along(ax, ay, az, dx, dy, dz, met, from = 0) {
    let s = 0; stack[s++] = from; const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
    while (s) {
        const k = stack[--s], o = 6 * k; let t0 = 0, t1 = 1, a = (box[o] - ax) * ix, b = (box[o + 3] - ax) * ix; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; a = (box[o + 1] - ay) * iy; b = (box[o + 4] - ay) * iy; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; a = (box[o + 2] - az) * iz; b = (box[o + 5] - az) * iz; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1 + 1e-9) continue;
        if (left[k] >= 0) { stack[s++] = left[k]; stack[s++] = right[k]; continue; }
        for (let i = -left[k] - 1; i < right[k]; i++) {
            const f = order[i], p = 3 * tri[3 * f], q = 3 * tri[3 * f + 1], r = 3 * tri[3 * f + 2], ux = P[q] - P[p], uy = P[q + 1] - P[p + 1], uz = P[q + 2] - P[p + 2], vx = P[r] - P[p], vy = P[r + 1] - P[p + 1], vz = P[r + 2] - P[p + 2], hx = dy * vz - dz * vy, hy = dz * vx - dx * vz, hz = dx * vy - dy * vx, det = ux * hx + uy * hy + uz * hz; if (det > -1e-18 && det < 1e-18) continue;
            const g = 1 / det, sx = ax - P[p], sy = ay - P[p + 1], sz = az - P[p + 2], u = g * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const wx = sy * uz - sz * uy, wy = sz * ux - sx * uz, wz = sx * uy - sy * ux, v = g * (dx * wx + dy * wy + dz * wz); if (v < 0 || u + v > 1) continue; const t = g * (vx * wx + vy * wy + vz * wz); if (t >= 0 && t <= 1 && met(f, t)) return true;
        }
    }
    return false;
}
/** How far a place is from the nearest face of those `ok` allows, within `far`: [how far, which face]. */
function nearest(x, y, z, far, ok, from = 0) {
    let best = far * far, who = -1, s = 0; stack[s++] = from; const gap = (k) => { const o = 6 * k, u = Math.max(box[o] - x, 0, x - box[o + 3]), v = Math.max(box[o + 1] - y, 0, y - box[o + 4]), w = Math.max(box[o + 2] - z, 0, z - box[o + 5]); return u * u + v * v + w * w; };
    while (s) { const k = stack[--s]; if (gap(k) >= best) continue; if (left[k] >= 0) { const a = gap(left[k]), b = gap(right[k]); if (a < b) { stack[s++] = right[k]; stack[s++] = left[k]; } else { stack[s++] = left[k]; stack[s++] = right[k]; } continue; } for (let i = -left[k] - 1; i < right[k]; i++) { const f = order[i]; if (!ok(f)) continue; const d = toFace(3 * tri[3 * f], 3 * tri[3 * f + 1], 3 * tri[3 * f + 2], x, y, z); if (d < best) { best = d; who = f; } } }
    return [who < 0 ? Infinity : Math.sqrt(best), who];
}
function toFace(a, b, c, x, y, z) {
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], wx = x - P[a], wy = y - P[a + 1], wz = z - P[a + 2], uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, uw = ux * wx + uy * wy + uz * wz, vw = vx * wx + vy * wy + vz * wz, D = uu * vv - uv * uv;
    const off = (s, t) => (wx - s * ux - t * vx) ** 2 + (wy - s * uy - t * vy) ** 2 + (wz - s * uz - t * vz) ** 2, held = (v) => Math.max(0, Math.min(1, v)); if (D > 1e-20) { const s = (vv * uw - uv * vw) / D, t = (uu * vw - uv * uw) / D; if (s >= 0 && t >= 0 && s + t <= 1) return off(s, t); }
    const ee = uu + vv - 2 * uv, e = ee > 0 ? held((vw - uw + uu - uv) / ee) : 0; return Math.min(off(uu > 0 ? held(uw / uu) : 0, 0), off(0, vv > 0 ? held(vw / vv) : 0), off(1 - e, e));
}
/** Ways all round, evenly. */
const WAYS = Array.from({ length: 40 }, (_, i) => { const y = 1 - (i + 0.5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; });
/** Whether a place on it is seen from somewhere, and not only down a crack: two ways of forty from it go clear of all of it. */
const seen = (i) => { let clear = 0; const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; for (const [a, b, c] of WAYS) { if (!along(x + 5e-4 * a, y + 5e-4 * b, z + 5e-4 * c, 6 * a, 6 * b, 6 * c, () => true) && ++clear > 1) return true; } return false; };
/** Whether a place is inside piece k: two of three ways out of it go through that an odd number of times. */
const inside = (i, k) => { let odd = 0; for (const [a, b, c] of [[0.31, 0.83, 0.46], [-0.77, 0.21, 0.6], [0.12, -0.55, -0.83]]) { const at = []; along(P[3 * i], P[3 * i + 1], P[3 * i + 2], 6 * a, 6 * b, 6 * c, (f, t) => { if (!at.some((u) => Math.abs(u - t) < 1e-7)) at.push(t); return false; }, alone[k]); odd += at.length % 2; } return odd > 1; };

took(`${pieces.length} pieces, ${F} faces, in boxes`);
// --- which go into which: every edge of a hard part against every face of another piece ---
const pairs = new Map(), pair = (a, b) => { const k = a < b ? a * pieces.length + b : b * pieces.length + a; if (!pairs.has(k)) pairs.set(k, { a: Math.min(a, b), b: Math.max(a, b), cut: new Set(), at: [0, 0, 0], many: 0 }); return pairs.get(k); };
{
    const done = new Set();
    for (let f = 0; f < F; f++) for (let e = 0; e < 3; e++) {
        const i = tri[3 * f + e], j = tri[3 * f + (e + 1) % 3], k = weld[i] < weld[j] ? weld[i] * n + weld[j] : weld[j] * n + weld[i]; if (done.has(k)) continue; done.add(k); const own = of[i], mine = hard[own]; if (!mine && !body[own]) continue;
        const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2], dx = P[3 * j] - x, dy = P[3 * j + 1] - y, dz = P[3 * j + 2] - z;
        along(x, y, z, dx, dy, dz, (g, t) => { const o = pieceOf(g); if (o === own || !(mine ? hard[o] || body[o] : hard[o])) return false; const p = pair(own, o); p.cut.add(k); p.at[0] += x + t * dx; p.at[1] += y + t * dy; p.at[2] += z + t * dz; p.many++; return false; });
    }
}

took(`${pairs.size} pairs that touch`);
// --- what is carried ---
const group = Int32Array.from({ length: pieces.length }, (_, i) => i), top = (i) => { while (group[i] !== i) i = group[i] = group[group[i]]; return i; }, touch = pieces.map(() => []);
pieces.forEach((p, k) => { if (body[k]) group[top(k)] = top(most); }); for (const p of pairs.values()) { group[top(p.a)] = top(p.b); touch[p.a].push(p.b); touch[p.b].push(p.a); }
const some = (p, many) => { const step = Math.max(1, Math.floor(p.places.length / many)), o = []; for (let i = 0; i < p.places.length; i += step) o.push(p.places[i]); return o; }, near = pieces.map(() => null);
pieces.forEach((p, k) => { if (!hard[k] || touch[k].length) return; let best = [0.3, -1, -1]; for (const i of some(p, 4000)) { const [d, f] = nearest(P[3 * i], P[3 * i + 1], P[3 * i + 2], best[0], (f) => { const o = pieceOf(f); return o !== k && (hard[o] || body[o]); }); if (d < best[0]) best = [d, pieceOf(f), i]; } near[k] = best; if (best[1] >= 0 && best[0] < 5e-4) { group[top(k)] = top(best[1]); touch[k].push(best[1]); } });
const faults = [], sees = (list) => { let s = 0; for (const i of list) if (seen(i)) s++; return s; };
const groups = new Map(); pieces.forEach((p, k) => { if (hard[k] && top(k) !== top(most)) { if (!groups.has(top(k))) groups.set(top(k), []); groups.get(top(k)).push(k); } });
for (const list of groups.values()) { let best = [0.3, -1, -1, -1]; for (const k of list) for (const i of some(pieces[k], 1500)) { const [d, f] = nearest(P[3 * i], P[3 * i + 1], P[3 * i + 2], best[0], (f) => { const o = pieceOf(f); return top(o) !== top(k) && (hard[o] || body[o]); }); if (d < best[0]) best = [d, pieceOf(f), i, k]; } const first = list.reduce((a, b) => (pieces[b].long > pieces[a].long ? b : a)); if (!sees(some(pieces[first], 60))) continue; faults.push({ sort: 'FREE', deep: best[0] === 0.3 ? 0.3 : best[0], a: first, b: best[1], text: `${called(first)}${list.length > 1 ? ` and ${list.length - 1} more on it` : ''}: nothing carries it; ${best[1] < 0 ? 'nothing within 30 cm' : `${mm(best[0])} from ${body[best[1]] ? 'its skin' : called(best[1])}`}` }); }

took('what is carried');
// --- how deep, and what comes out ---
const limb = (k) => pieces[k].bone.match(/^(leg\d+|arm[+-]?|a\d[+-]|fore[+-]|hand[+-])/)?.[1] ?? null, depth = (list, k) => { let d = 0, w = -1; for (const i of list) { const [e] = nearest(P[3 * i], P[3 * i + 1], P[3 * i + 2], 0.3, () => true, alone[k]); if (e < 0.3 && e > d) { d = e; w = i; } } return [d, w]; };
/** Piece a without what of it is cut by b, in the parts that leaves: [[its places, whether they are in b]...]. */
function parted(a, b, cut) {
    const r = new Map(), get = (i) => { let j = i; while ((r.get(j) ?? j) !== j) j = r.get(j); r.set(i, j); return j; };
    for (const f of pieces[a].faces) for (let e = 0; e < 3; e++) { const i = weld[tri[3 * f + e]], j = weld[tri[3 * f + (e + 1) % 3]], k = i < j ? i * n + j : j * n + i; if (!cut.has(k)) { const u = get(i), v = get(j); if (u !== v) r.set(u, v); } }
    const sets = new Map(); for (const i of pieces[a].places) { if (weld[i] !== i) continue; const g = get(i); if (!sets.has(g)) sets.set(g, []); sets.get(g).push(i); }
    return [...sets.values()].sort((x, y) => y.length - x.length).slice(0, 12).map((list) => ({ list, in: list.filter((_, i) => i % Math.max(1, Math.ceil(list.length / 5)) === 0).map((i) => inside(i, b)).reduce((s, v) => s + (v ? 1 : -1), 0) > 0 }));
}
const thinned = (list, many) => { const step = Math.max(1, Math.ceil(list.length / many)); return list.filter((_, i) => i % step === 0); }, into = pieces.map(() => 0);
for (const p of pairs.values()) {
    const skin = body[p.a] || body[p.b]; if (p.many < 3) continue; const at = p.at.map((v) => v / p.many), where = `at ${at.map((v) => v.toFixed(3)).join(', ')}`;
    if (skin) { const k = body[p.a] ? p.b : p.a; into[k] = 1; continue; }
    const two = limb(p.a) !== limb(p.b) && limb(p.a) && limb(p.b); let worst = null;
    for (const [a, b] of [[p.a, p.b], [p.b, p.a]]) {
        const parts = parted(a, b, p.cut), out = parts.filter((q) => !q.in), sunk = parts.filter((q) => q.in); for (const q of sunk) { const [d] = depth(thinned(q.list, 300), b); into[a] = Math.max(into[a], d); if (two && d > 1e-3 && !(worst?.deep > d)) worst = { a, b, deep: d, how: 'ends in' }; }
        // (All but the greatest of what is outside it has come through; it is a fault where it is seen, and what it came from is.)
        const main = out[0]; if (!main) continue; for (const q of out.slice(1)) { const few = thinned(q.list, 300), [d] = depth(few, b); into[a] = Math.max(into[a], d); if (d < 1e-3 || worst?.deep > d) continue; const s = thinned(q.list, 60), m = thinned(main.list, 60); if (two || (sees(s) >= Math.max(1, 0.12 * s.length) && sees(m) > 0.1 * m.length)) worst = { a, b, deep: d, how: 'comes out of' }; }
    }
    if (worst) faults.push({ sort: 'THROUGH', deep: worst.deep, a: worst.a, b: worst.b, text: `${called(worst.a)} ${worst.how} ${called(worst.b)}, by ${mm(worst.deep)}, ${where}` }); else if (all) say(`(${called(p.a)} is joined to ${called(p.b)}, ${where})`);
}
pieces.forEach((p, k) => { if (!hard[k] || !touch[k].length || top(k) !== top(most) || into[k] >= 1e-3) return; if (touch[k].some((o) => into[o] >= 1e-3 && [...pairs.values()].some((q) => (q.a === k && q.b === o) || (q.b === k && q.a === o)))) return; faults.push({ sort: 'LOOSE', deep: into[k], a: k, b: touch[k][0], text: `${called(k)}: only ${mm(into[k])} into what it touches (${body[touch[k][0]] ? 'its skin' : called(touch[k][0])})` }); });

// (The same on both its sides is told once.)
faults.sort((a, b) => ['FREE', 'THROUGH', 'LOOSE'].indexOf(a.sort) - ['FREE', 'THROUGH', 'LOOSE'].indexOf(b.sort) || b.deep - a.deep); const told = [];
for (const f of faults) { const twin = told.find((g) => g.sort === f.sort && Math.abs(g.deep - f.deep) < 0.15 * g.deep + 5e-4 && [[g.a, f.a], [g.b, f.b]].every(([x, y]) => (x < 0) === (y < 0) && (x < 0 || (Math.abs(pieces[x].at[0] + pieces[y].at[0]) < 0.01 && Math.abs(pieces[x].at[1] - pieces[y].at[1]) < 0.01 && Math.abs(pieces[x].at[2] - pieces[y].at[2]) < 0.01)))); if (twin) twin.both = true; else told.push(f); }
for (const f of told.slice(0, 40)) say(`${f.sort} ${f.text}${f.both ? ' (on both sides)' : ''}`); if (told.length > 40) say(`and ${told.length - 40} more`);
say(`${name}: ${told.length ? `FAIL ${told.length} faults` : 'none'} in ${hard.filter(Boolean).length} hard parts of ${pieces.length} pieces (${((Date.now() - T0) / 1000).toFixed(1)} s)`);
