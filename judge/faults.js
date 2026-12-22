// What is wrong with how a creature is made that no picture says out loud: gone over by its shape alone, as it stands, no act and no GPU.  tools/faults.sh
//   bro-headless --no-gpu ... judge/faults.js -- <home> <names with commas>
// Of each piece of it (what its triangles join):
//   INSIDE OUT   its faces are wound the other way from how they are lit: seen through its near side into its far one
//   UNLIT        places with no way they face
//   BURIED       under the skin all over, so never seen (one by its jaw is only said to be hidden: its mouth is shut)
//   RAGGED       its skin has loose bits, open edges, or holes right through it (more than it was meant to: a mouth cut in too thin a jaw)
//   THIN         skin no thicker than the cells it was cut from, and where
//   TIED         skin that goes more than half with a bone of another part, not a neighbour's: a shoulder with the ear over it (ties.js; `ties` after the names: only this)
//   EYES        more black balls on its left than one: they are taken for one eye, as wide as all of them (life.js); or what is taken for it lies on no ball
// Each line: FAULT <name> <what>: ...; and last FAULTS <name>: how many.
import { stood, hashed } from '../viewer/standing.js';
import { ties } from './ties.js'; import { bodyOf } from '../bodies/load.js';
const [home, list, only] = scriptArgs, DIRS = Array.from({ length: 26 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 26, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; });
/** Where a shut skin has holes right through it: the ways round it that nothing fills. (A tree of its edges from one place, a tree of its faces that crosses none of those; each edge in neither shuts such a way, two to a hole.) */
function loops(faces, { P, bone, names }) {
    const id = new Map(), at = []; for (const f of faces) for (const i of f) if (!id.has(i)) { id.set(i, at.length); at.push(i); }
    const n = at.length, F = faces.map((f) => f.map((i) => id.get(i))).filter(([a, b, c]) => a !== b && b !== c && a !== c), E = new Map(), near = at.map(() => []), spot = (v) => [0, 1, 2].map((e) => P[3 * at[v] + e]);
    F.forEach((f, k) => { for (let e = 0; e < 3; e++) { const p = Math.min(f[e], f[(e + 1) % 3]), q = Math.max(f[e], f[(e + 1) % 3]), key = p * 4194304 + q; if (!E.has(key)) { E.set(key, { p, q, faces: [], used: false }); near[p].push(q); near[q].push(p); } E.get(key).faces.push(k); } });
    const up = new Int32Array(n).fill(-1), deep = new Int32Array(n), go = [0]; up[0] = 0; for (let h = 0; h < go.length; h++) for (const q of near[go[h]]) if (up[q] < 0) { up[q] = go[h]; deep[q] = deep[go[h]] + 1; E.get(Math.min(q, go[h]) * 4194304 + Math.max(q, go[h])).used = true; go.push(q); }
    const seen = new Uint8Array(F.length), walk = [0], of = F.map(() => []); for (const e of E.values()) if (!e.used) for (const k of e.faces) of[k].push(e); seen[0] = 1;
    for (let h = 0; h < walk.length; h++) for (const e of of[walk[h]]) for (const k of e.faces) if (!seen[k]) { seen[k] = 1; e.used = true; walk.push(k); }
    const out = []; for (const e of E.values()) if (!e.used) { let a = e.p, b = e.q; const way = [a, b]; while (a !== b) { if (deep[a] >= deep[b]) { a = up[a]; way.push(a); } else { b = up[b]; way.push(b); } } const S = way.map(spot); let far = 0; for (const p of S) far = Math.max(far, Math.hypot(...p.map((v, i) => v - S[0][i]))); out.push([far, `${(1000 * far).toFixed(0)} mm round at ${S[0].map((v) => v.toFixed(3)).join(' ')} on ${names[bone[at[e.p]]]}`]); }
    return out.sort((a, b) => a[0] - b[0]).filter((_, i) => i % 2 === 0).slice(0, 10).map(([, s]) => s);
}
/** What of its skin is tied to a bone that is not its own part's, nor near it. */
async function tied(name, it, fault) {
    const who = name.split('@')[0].replace(/_(mid|far)$/, ''); if (!it.held || !require('fs').existsSync(`${home}/creatures/${who}/body.js`)) return;
    const found = ties(it, (await bodyOf(who))(0.05)); if (!found) return;
    const cm = (v) => (1e4 * v).toFixed(v < 1e-3 ? 1 : 0), say = (t) => `the skin of its ${t.part} goes with its ${t.to}: ${cm(t.half)} cm2 of it more than half, ${cm(t.area)} at all (${(100 * t.share).toFixed(2)}% of its skin), most (${(100 * t.most).toFixed(0)}%) at ${t.at.map((v) => v.toFixed(3)).join(' ')}`;
    // (Held less than half by another's bone it still goes mostly with its own, and a little of that is where any two parts meet: that is told, and is no fault.)
    const bad = found.filter((t) => t.much > 2e-5), least = found.filter((t) => !bad.includes(t)); for (const t of bad.slice(0, 12)) fault('TIED', say(t));
    if (least.length) console.log(`  FAULTS? ${name}: tied a little: ${least.slice(0, 4).map((t) => `${t.part} to ${t.to} ${(100 * t.most).toFixed(0)}%, ${cm(t.area)} cm2`).join('; ')}`);
}
for (const name of list.split(',')) {
    if (only === 'ties') { let n = 0; await tied(name, await stood(null, home, name), (what, text) => { n++; console.log(`FAULT ${name} ${what}: ${text}`); }); console.log(`FAULTS ${name}: ${n || 'none'} (its ties alone)`); continue; }
    const began = Date.now(), laps = [], lap = (what) => laps.push(`${what} ${Date.now() - began}`), it = await stood(null, home, name); lap('stood'); const { P, N, I, piece, pieces } = it, say = []; const mm = (v) => (1000 * v).toFixed(1), where = (g) => `piece of ${g.places.length} places on ${g.bone}, ${g.size.map(mm).join(' x ')} mm about ${g.at.map((v) => v.toFixed(3)).join(' ')} (${g.kind})`;
    const fault = (what, text) => { say.push(what); console.log(`FAULT ${name} ${what}: ${text}`); }, tris = pieces.map(() => []); for (let t = 0; t < I.length; t += 3) tris[piece[I[t]]].push(t);
    // (Places that lie on one another are one here, or every seam is an open edge.)
    const one = new Map(), weld = new Int32Array(it.n); for (let i = 0; i < it.n; i++) { const x = Math.round(P[3 * i] * 2e5), y = Math.round(P[3 * i + 1] * 2e5), z = Math.round(P[3 * i + 2] * 2e5), k = hashed(x, y, z, piece[i]); if (!one.has(k)) one.set(k, i); weld[i] = one.get(k); }
    const alike = new Map(), tell = (what, g, text) => { const k = `${what} ${g.bone.replace(/[-+]?\d*(\.\d+)?$/, '')} ${g.places.length} ${text.replace(/[\d.]+/g, '')}`; if (!alike.has(k)) alike.set(k, { what, g, text, many: 0 }); alike.get(k).many++; };
    const sheet = (g) => g.kind === 'clear' || g.kind === 'scales' || !!it.thin?.has(g.kind), skins = pieces.filter((g) => g.kind === 'skin'), main = skins[0], small = it.P.length ? Math.max(...pieces[0].size) : 1;
    // (What its body.js says is meant, each a pattern of its bones' names: `thin`, `seen` through a hole its look cuts, `open` edges (parted lips), skins `apart` from the rest (a wing's web).)
    const own = name.split('@')[0].replace(/_(mid|far)$/, ''), MEANT = require('fs').existsSync(`${home}/creatures/${own}/body.js`) ? (await import(`../creatures/${own}/${'body'}.js`)).MEANT ?? {} : {};
    for (const [k, g] of pieces.entries()) {
        if (it.gone?.(it.names.indexOf(g.bone)) || g.kind === 'hair' || g.kind === 'bristle' || g.kind === 'plume' || g.kind === 'vane' || !tris[k].length) continue;
        let wrong = 0, all = 0, volume = 0, bare = 0; const edges = new Map(), V = new Set();
        for (const t of tris[k]) {
            const v = [I[t], I[t + 1], I[t + 2]], [a, b, c] = v.map((i) => [P[3 * i] - g.at[0], P[3 * i + 1] - g.at[1], P[3 * i + 2] - g.at[2]]), x = [b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]]; volume += (a[0] * x[0] + a[1] * x[1] + a[2] * x[2]) / 6;
            const u = b.map((q, e) => q - a[e]), w = c.map((q, e) => q - a[e]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], area = Math.hypot(...n) / 2; all += area;
            if (N) { const m = [0, 1, 2].map((e) => N[3 * v[0] + e] + N[3 * v[1] + e] + N[3 * v[2] + e]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) wrong += area; }
            const z = v.map((i) => weld[i]); for (const i of z) V.add(i); if (z[0] !== z[1] && z[1] !== z[2] && z[0] !== z[2]) for (let e = 0; e < 3; e++) { const p = z[e], q = z[(e + 1) % 3], key = p < q ? p * 4194304 + q : q * 4194304 + p; edges.set(key, (edges.get(key) ?? 0) + 1); }
        }
        if (N) for (const i of g.places) if (!(Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) > 0.3)) bare++;
        const open = [...edges.values()].filter((n) => n === 1).length, box = g.size[0] * g.size[1] * g.size[2];
        // (Wings, frills and hairs are sheets, drawn from both sides.)
        if (N && wrong > 0.6 * all && !sheet(g)) tell('INSIDE OUT', g, `${(100 * wrong / all).toFixed(0)}% of it is wound against how it is lit${open ? '' : `, ${volume < 0 ? 'and its volume is negative' : 'but its volume is positive: its light is what is wrong'}`}`);
        // (A plate or an ear is two leaves, the inner wound to be seen from within: one with a twin of as many places about it is that.)
        else if (box > 0 && !sheet(g) && volume < (open ? -0.1 : -0.02) * box && !(open && pieces.some((q) => q !== g && q.places.length === g.places.length && Math.hypot(...q.at.map((v, a) => v - g.at[a])) < 0.1 * Math.max(...g.size)))) tell('INSIDE OUT', g, open ? 'a cup of it, wound to be seen from within' : 'its volume is negative');
        if (bare > 0.02 * g.places.length) tell('UNLIT', g, `${bare} of its places face no way`);
        if (g.kind === 'skin') { const faces = tris[k].length - tris[k].filter((t) => { const z = [weld[I[t]], weld[I[t + 1]], weld[I[t + 2]]]; return z[0] === z[1] || z[1] === z[2] || z[0] === z[2]; }).length, holes = open ? null : Math.floor(1 - (V.size - edges.size + faces) / 2); if (g !== main) { if (!MEANT.apart?.test(g.bone)) tell('RAGGED', g, 'a bit of skin loose from the rest'); } else { const gaps = new Map(); if (open > 8) for (const [key, n] of edges) if (n === 1) { const i = Math.floor(key / 4194304), b = it.names[it.bone[i]]; if (MEANT.open?.test(b)) continue; const q = gaps.get(b) ?? [0, i]; q[0]++; gaps.set(b, q); }
            const bad = [...gaps].sort((a, b) => b[1][0] - a[1][0]), sum = bad.reduce((a, [, [n]]) => a + n, 0); if (sum > 8) tell('RAGGED', g, `${sum} open edges in its skin: ${bad.slice(0, 4).map(([b, [n, i]]) => `${n} on ${b}, one at ${[0, 1, 2].map((e) => P[3 * i + e].toFixed(3)).join(' ')}`).join('; ')}`); if (holes > 0) tell('RAGGED', g, `${holes} holes right through its skin, ${loops(tris[k].map((t) => [weld[I[t]], weld[I[t + 1]], weld[I[t + 2]]]), it).slice(0, holes).join('; ')}`); } }
    }
    // What is under its skin, and how thick that is: rays through what it is of.
    lap('pieces'); if (main) {
        const pick = (k) => new MeshBVH(new Mesh({ positions: P, indices: Uint32Array.from(tris[k].flatMap((t) => [I[t], I[t + 1], I[t + 2]])) }), 8), skin = pick(pieces.indexOf(main)), far = 2 * Math.max(...main.size);
        for (const [k, g] of pieces.entries()) {
            if (g === main || !tris[k].length || g.kind === 'hair') continue; const step = Math.max(1, Math.floor(g.places.length / 24)); let seen = 0, tried = 0;
            for (let j = 0; j < g.places.length && seen < 1; j += step) { const i = g.places[j], p = [P[3 * i], P[3 * i + 1], P[3 * i + 2]]; tried++; for (const d of DIRS) { const h = skin.raycast(p, d, far); if (!h) { seen++; break; } } }
            // (A skin its look cuts open over an eye, by its alpha, is whole here: what is seen through it is said in body.js, MEANT.seen, by its bone.)
            if (!seen && !MEANT.seen?.test(g.bone)) { const mouth = /jaw|gum|head|tongue/.test(g.bone) && it.jaw; if (!mouth) tell('BURIED', g, 'under its skin all over'); }
        }
        lap('buried'); const cell = (() => { const L = []; for (let j = 0; j < 400; j++) { const t = tris[pieces.indexOf(main)][Math.floor(j / 400 * tris[pieces.indexOf(main)].length)], a = 3 * I[t], b = 3 * I[t + 1]; L.push(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2])); } return L.sort((a, b) => a - b)[200]; })(), thin = new Map(), step = Math.max(1, Math.floor(main.places.length / 6000));
        if (N) for (let j = 0; j < main.places.length; j += step) { const i = main.places[j], n = [N[3 * i], N[3 * i + 1], N[3 * i + 2]], l = Math.hypot(...n); if (!(l > 0.5)) continue; const e = 0.05 * cell, h = skin.raycast(n.map((v, a) => P[3 * i + a] - e * v / l), n.map((v) => -v / l), far), b = it.names[it.bone[i]], q = thin.get(b) ?? [0, 0, 9e9, null]; q[1]++; if (h && h.distance < 1.6 * cell) { q[0]++; if (h.distance < q[2]) { q[2] = h.distance; q[3] = [P[3 * i], P[3 * i + 1], P[3 * i + 2]]; } } thin.set(b, q); }
        // (A tail or an arm may run out to a point: the last of its bones are let be.)
        const tip = (b) => { const m = /^(.*?)[.]?(\d+)$/.exec(b); if (!m || /^leg/.test(b)) return /^tail$/.test(b) && !it.names.includes('tail2'); const last = Math.max(...it.names.filter((q) => q.startsWith(m[1])).map((q) => Number(/(\d+)$/.exec(q)?.[1] ?? 0))); return Number(m[2]) > 0.5 * last; };
        // (And what its body.js says is thin on purpose, MEANT.thin: a pattern of its bones' names. What is thin along a row of bones is told once, for all of the row.)
        const meant = MEANT.thin, rows = new Map();
        for (const [b, [n, all, least, at]] of thin) if (n > 3 && n > 0.02 * all && !tip(b) && !meant?.test(b) && !/^(ear|flap|lobe|wing|fin|plate|frill)/.test(b)) { const k = b.replace(/[.]?\d+$/, ''), r = rows.get(k); if (!r) rows.set(k, [n, all, least, at, [b]]); else { r[0] += n; r[1] += all; r[4].push(b); if (least < r[2]) { r[2] = least; r[3] = at; } } }
        for (const [, [n, all, least, at, l]] of rows) for (const b of [l.length > 1 ? `${l[0]} to ${l.at(-1)}` : l[0]]) fault('THIN', `${(100 * n / all).toFixed(0)}% of its skin on ${b} is under ${mm(1.6 * cell)} mm through (cut from cells of ${mm(cell)}); thinnest ${mm(least)} at ${at.map((v) => v.toFixed(3)).join(' ')}`);
    }
    lap('thin'); await tied(name, it, fault); lap('ties');
    const balls = it.lids ? pieces.filter((g) => g.kind === 'black ball' && g.at[0] > 0) : []; if (balls.length > 1) fault('EYES', `${balls.length} black balls on its left are taken for one eye of ${it.eye ? mm(2 * it.eye.r) : '?'} mm: ${balls.slice(0, 5).map((g) => `${mm(g.size[1])} mm at ${g.at.map((v) => v.toFixed(3)).join(' ')}`).join('; ')}`);
    // (Whatever else is black and laid on may be taken for its eye with it, and is of no ball: a nose's holes, a mole. All that is so taken lies on one ball, or it is not one eye.)
    if (it.lids && it.eye?.r) {
        const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], of = []; for (let i = 0; i < it.n; i++) if (it.kind(i) === 'black ball' && it.P[3 * i] > 0) { of.push(i); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], it.P[3 * i + a]); hi[a] = Math.max(hi[a], it.P[3 * i + a]); } }
        const off = of.filter((i) => { const d = Math.hypot(...lo.map((v, a) => (it.P[3 * i + a] - (v + hi[a]) / 2) / Math.max(1e-6, (hi[a] - v) / 2))); return d < 0.8 || d > 1.2; }).length;
        if (balls.length < 2 && off > 0.1 * of.length) fault('EYES', `what is taken for its left eye, ${mm(2 * it.eye.r)} mm high, is no ball: ${(100 * off / of.length).toFixed(0)}% of it lies off one; something black laid on its head is taken with it, or for it (its coat says no \`parts: true\`? then all that is laid on its head is)`);
    }
    for (const { what, g, text, many } of [...alike.values()].slice(0, 14)) fault(what, `${many > 1 ? `${many} like this: ` : ''}${where(g)}: ${text}`);
    console.log(`FAULTS ${name}: ${say.length ? `${say.length}: ${[...new Set(say)].join(', ')}` : 'none'} (${pieces.length} pieces, ${Date.now() - began} ms: ${laps.join(', ')})`);
}
