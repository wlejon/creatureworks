// Any creature as it stands made, no act worked out, and all that is known of what it is made of: what near.js looks at and faults.js goes over.
//   standing(scene, home, name) -> { name, names (its bones'), rest(bone's number), P (its places, 3 each), N, I, C (4 each), n, bone (each place's own bone), held: { W, B } (all that hold it and how much, 4 each; none of a thing in stiff pieces), kind(place),
//       piece (which piece each place is of), pieces: [{ places, at, size, bone, kind, tris }], eye: { at, r } | null, nodes: [what it draws], pose({ lid, jaw }), destroy() }
//   (scene: null, and nothing is drawn: for what only goes over its shape.)
// name: a skin of viewer/worn (furred, bare or covered in scales), or an insect, spider or bird of bodies/{bugs,flies,birds}.js.
import { furred } from '../lib/look/furred.js';
import { covered } from '../lib/look/covered.js';
import { eyes } from '../lib/look/life.js';
import { pieces as drawnPieces } from './pieces.js';
import { antlered } from './gone.js';
import { antlers } from '../bodies/antlers.js';
import { BONES } from '../bodies/feathers.js';
import { HAIRED, swinging } from './mane.js';
import { BUG, KIND } from '../bodies/bugs.js';
import { FLIER } from '../bodies/flies.js';
import { BIRD } from '../bodies/birds.js';
import { trip } from '../motion/trip.js';
import { TRIP } from '../acts/tripspecs.js';
import { perch } from '../motion/perch.js';
import { soar } from '../motion/soar.js';
import { PERCH, SOAR } from '../acts/birdspecs.js';
const fs = require('fs'), LISTS = { Float32Array, Uint32Array, Int32Array };

/** A scene that keeps what is made in it. */
const keeping = (scene, made) => new Proxy(scene, { get: (t, k) => { const f = t[k]; return typeof f !== 'function' ? f : (...a) => { const o = f.apply(t, a); if (/^create(Mesh|SkinnedMesh|InstancedMesh)$/.test(k)) made.push(o); return o; }; } });
/** How a bird would fly that only stands (motion/trip.js wants to be told). */
const STILL = { cruise: 6, rate: [3, 4], amp: [40, 50], mid: [10, 12], fold: [0.4, 0.4], wrist: [20, 30], pitch: [8, -6], bend: 20, hold: { flap: 0, bend: 10 }, soft: 0.2, tuck: 0.3 }, N0 = (body, i, a) => body.normals[3 * i + a];
/** A list of `m` numbers a place out of one of `wide`. */
const pick = (A, wide, m, n) => { const o = new Float32Array(m * n); for (let i = 0; i < n; i++) for (let a = 0; a < m; a++) o[m * i + a] = A[wide * i + a]; return o; };

export function standing(scene, home, name) {
    const nodes = [], on = scene && keeping(scene, nodes), worn = `${home}/viewer/worn/${name}`;
    let it;
    if (fs.existsSync(`${worn}.json`)) {
        const about = JSON.parse(fs.readFileSync(`${worn}.json`, 'utf8')), raw = fs.readFileSync(`${worn}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), L = {}; let from = 0;
        for (const [k, [kind, long]] of Object.entries(about.lists)) { L[k] = new LISTS[kind](all, from, long); from += 4 * long; }
        const names = about.bones.map(([b]) => b), rest = about.bones.map(([, p]) => p), at = new Float32Array(16 * names.length), jaws = names.map((b, i) => (/^(jaw|gumj)/.test(b) ? i : -1)).filter((i) => i >= 0), hinge = jaws.length ? rest[names.indexOf('jaw')] ?? rest[jaws[0]] : null;
        const stand = (jaw) => { rest.forEach((p, i) => { for (let e = 0; e < 16; e++) at[16 * i + e] = e % 5 === 0 ? 1 : 0; at.set(p, 16 * i + 12); }); const c = Math.cos(jaw), s = Math.sin(jaw); if (jaw) for (const i of jaws) { const o = 16 * i, y = rest[i][1] - hinge[1], z = rest[i][2] - hinge[2]; at[o + 5] = at[o + 10] = c; at[o + 6] = s; at[o + 9] = -s; at[o + 13] = hinge[1] + c * y - s * z; at[o + 14] = hinge[2] + s * y + c * z; } return at; };
        if (about.covered || L.skinP) {
            const sorts = ['skin', 'hide', 'eyes'].filter((k) => L[`${k}P`]), N = sorts.map((k) => L[`${k}P`].length / 3), n = N.reduce((a, b) => a + b, 0), P = new Float32Array(3 * n), F = new Float32Array(3 * n), I = [], bone = new Uint32Array(n), sort = new Uint8Array(n), held = { W: new Float32Array(4 * n), B: new Uint32Array(4 * n) }; let o = 0;
            sorts.forEach((k, s) => { P.set(L[`${k}P`], 3 * o); F.set(L[`${k}N`], 3 * o); held.W.set(L[`${k}W`], 4 * o); held.B.set(L[`${k}B`], 4 * o); for (const i of L[`${k}I`]) I.push(i + o); for (let i = 0; i < N[s]; i++) { bone[o + i] = most(L[`${k}B`], L[`${k}W`], i); sort[o + i] = s; } o += N[s]; });
            const drawn = scene && covered(on, `${home}/viewer/worn`, name); it = { names, rest, P, N: F, I: Uint32Array.from(I), C: null, n, bone, held, kind: (i) => ['skin', 'scale', 'eye'][sort[i]], eye: null, jaw: jaws.length > 0, lids: true, pose: ({ lid = 0, jaw = 0 } = {}) => { drawn.shut(lid); drawn.pose(stand(jaw), null, null, 0.5); }, destroy: () => drawn?.destroy() };
        } else {
            const n = about.count, bone = new Uint32Array(n), e = eyes(L).at; for (let i = 0; i < n; i++) bone[i] = most(L.bone, L.weight, i);
            const drawn = scene && furred(on, `${home}/viewer/worn`, name), own = L.place, wet = L.eye;
            // (A stag's antlers are put on him by his acts, viewer/gone.js; stood, he has them too. `worn`: { name: { at, size } }, what is on it and is no skin of it.)
            let worn_ = null; if (name === 'stag') { const h = rest[names.indexOf('head')], lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const { line, r } of antlers()) line.forEach((p, k) => p.forEach((v, a) => { lo[a] = Math.min(lo[a], v + h[a] - r[k]); hi[a] = Math.max(hi[a], v + h[a] + r[k]); })); worn_ = { antlers: { at: lo.map((v, a) => (v + hi[a]) / 2), size: hi.map((v, a) => v - lo[a]), n: 9 } }; if (drawn) antlered(on).put([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...h, 1], [0, 0, 0]); }
            // (Its mane and its tail, if it has such, hung as it stands: without them a horse is seen clipped.)
            const whose = name.split('_')[0]; if (drawn && HAIRED.includes(whose)) swinging(on, (f) => fs.readFileSync(`${home}/${f}`, 'utf8'), JSON.parse(fs.readFileSync(`${home}/maps/${whose}_solid.json`, 'utf8'))).reset(stand(0), [0, 0, 0], 0);
            it = { worn: worn_, names, rest, P: pick(own, 4, 3, n), N: pick(L.faces, 4, 3, n), I: L.triangles, C: pick(L.colors, 4, 4, n), n, bone, held: { W: L.weight, B: L.bone }, kind: (i) => (wet[i] ? (L.colors[4 * i] < 0.005 ? 'black ball' : 'wet') : own[4 * i + 3] > 0.5 ? 'skin' : 'piece'), eye: e[3] > 0.0011 ? { at: e.slice(0, 3), r: e[3] } : null, jaw: jaws.length > 0, lids: true, hair: about.hair, pose: ({ lid = 0, jaw = 0 } = {}) => drawn.pose(stand(jaw), null, undefined, 0, { lid, gaze: [0, 0], breath: 0 }), destroy: () => drawn?.destroy() };
        }
    } else {
        const make = BUG[name] ?? FLIER[name] ?? BIRD[name]; if (!make) throw new Error(`NEAR: nothing is known of "${name}": it has no skin in viewer/worn and is no insect, spider or bird`);
        const body = make(), names = body.bones.map((b) => b.name), rest = body.bones.map((b) => b.at), at = new Float32Array(16 * names.length), bird = !!BIRD[name];
        // (A bird is made with its eyes shut, its legs level and its wings apart from it. Drawn, it is stood as its acts stand it, its wings shut; gone over by its shape alone, it is as it was made, and those are left out.)
        if (scene && bird) {
            const lean = TRIP[name]?.perches[0].lean ?? (PERCH[name] ? 0 : -30), air = !TRIP[name] && !PERCH[name] && SOAR[name] /* (one that is only ever seen in the air: as it hangs there) */, stands = (lid) => (air ? soar(body, air) : !body.rig.middle ? perch(body, { time: 1, gravity: 9.81, air: 0.1, breath: 0, moves: { blink: [[-1, lid, 0.1]] } }) : trip(body, { time: 1, gravity: 9.81, breath: 0, perches: [{ at: [0, 0], lean }], flights: [], fly: STILL, moves: { blink: [[-1, lid, 0.1]] } })).at(0.5), now = stands(0), drawn = drawnPieces(on, body, fs.readFileSync(`${home}/viewer/piece.bk`, 'utf8')), n = body.positions.length / 3, P = new Float32Array(3 * n), N = body.normals && new Float32Array(3 * n);
            for (let i = 0; i < n; i++) { const w = body.blend[i] ?? 0; for (const [b, k] of w ? [[body.bone[i], 1 - w], [body.bone2[i], w]] : [[body.bone[i], 1]]) { const o = 16 * b, d = [0, 1, 2].map((a) => body.positions[3 * i + a] - rest[b][a]); for (let a = 0; a < 3; a++) { P[3 * i + a] += k * (now[o + a] * d[0] + now[o + 4 + a] * d[1] + now[o + 8 + a] * d[2] + now[o + 12 + a]); if (N) N[3 * i + a] += k * (now[o + a] * N0(body, i, 0) + now[o + 4 + a] * N0(body, i, 1) + now[o + 8 + a] * N0(body, i, 2)); } } }
            return pieced(name, nodes, { names, rest: rest.map((_, b) => Array.from(now.subarray(16 * b + 12, 16 * b + 15))), P, N, I: Uint32Array.from(body.indices), C: body.colors, n, bone: Uint32Array.from(body.bone), kind: (i) => KIND[body.kind[i]] ?? 'hair', eye: ballOf({ ...body, positions: P }, names), jaw: false, lids: !air,
                pose: ({ lid = 0 } = {}) => drawn.pose(stands(lid), { shut: air ? [0, 0] : [1, 1] }), destroy: () => drawn.destroy() });
        }
        const under = (i, test) => { for (let b = i; b >= 0; b = body.bones[b].parent) if (test.test(names[b])) return true; return false; }, lid = names.map((_, i) => bird && under(i, /^(lid|under)[+-]/)), wing = names.map((_, i) => bird && under(i, /wing|^(upper|fore|hand|arm|cover)|^f[+-]/));
        const drawn = scene && drawnPieces(on, body, fs.readFileSync(`${home}/viewer/piece.bk`, 'utf8')), gone = (i) => wing[i], n = body.positions.length / 3;
        it = { names, rest, P: Float32Array.from(body.positions), N: body.normals ?? null, I: Uint32Array.from(body.indices), C: body.colors, n, bone: Uint32Array.from(body.bone), kind: (i) => KIND[body.kind[i]] ?? 'hair', gone, eye: ballOf(body, names), jaw: false, lids: false,
            pose: () => { rest.forEach((p, i) => { const s = gone(i) || lid[i] ? 1e-5 : 1; for (let e = 0; e < 16; e++) at[16 * i + e] = e % 5 === 0 ? (e < 15 ? s : 1) : 0; at.set(p, 16 * i + 12); }); drawn.pose(at); }, destroy: () => drawn?.destroy() };
    }
    return pieced(name, nodes, it);
}

/** The same of any creature, those too that are drawn their own way (creatures/<name>/look.js: `<name>(scene)` or `draw<Name>(scene)`), by what they give the scene to draw, stood as they were made.
 * One whose shape is not in its meshes (a cloth, laid as it is drawn) says itself how it stands: its look.js's  stands(scene, moment) -> what <name>(scene) gives, already posed, and
 * places: { <a node's name>: { P, N } } where these are, bones: where its bones are, eye: { at, r }, pose({ lid, jaw })?   moment: `<act>:<s>`, where that is asked for (near.sh <name>@<act>:<s>). */
export async function stood(scene, home, whole, all = false) {   // (`all`: one of several bodies with all of them, each in its seat; else its own alone)
    const [name, moment] = whole.split('@'); if (all && !moment && fs.existsSync(`${home}/creatures/${name}/seats.js`)) return seated(scene, home, name, await import(`../creatures/${name}/${'seats'}.js`)); if (!fs.existsSync(`${home}/creatures/${name}/look.js`)) { if (moment) throw new Error(`NEAR: only one drawn its own way that has a stands() is seen at a moment (${name} is not): viewer/look.sh`); return standing(scene, home, name); }
    const look = await import(`../creatures/${name}/${'look'}.js`), { NAMES, AT, EYE } = await import(`../creatures/${name}/${'body'}.js`), draw = look.stands ?? look[name] ?? look[`draw${name[0].toUpperCase()}${name.slice(1)}`]; if (!draw) throw new Error(`NEAR: creatures/${name}/look.js has no ${name}(scene), draw${name[0].toUpperCase()}${name.slice(1)}(scene) or stands(scene)`); if (moment && !look.stands) throw new Error(`NEAR: ${name} says of no moment how it stands (no stands() in its look.js)`);
    const nodes = [], given = new Map(), laid = new Map(), blank = () => new Proxy({ visible: true }, { get: (t, k, me) => t[k] ?? (k === 'setSkinningMatrices' ? (m) => { if (m?.length) laid.set(me, Float32Array.from(m)); } : () => blank()), set: (t, k, v) => { t[k] = v; return true; } }), on = new Proxy(scene ?? {}, { get: (t, k) => { const f = t[k]; if (scene && typeof f !== 'function') return f; return (...a) => { const o = scene ? f.apply(t, a) : blank(); if (/^create(Mesh|SkinnedMesh)$/.test(k)) { nodes.push(o); given.set(o, a[0]); } return o; }; } });
    // (With no GPU there is nowhere to keep what a shader is given: what asks for a place there is given one that keeps nothing.)
    const { createBuffer } = bro.kernel; if (!scene) bro.kernel.createBuffer = blank; let drawn; try { drawn = draw(on, look.stands ? moment : undefined); } finally { if (!scene) bro.kernel.createBuffer = createBuffer; } const at = drawn.bones?.length ? drawn.bones : AT, still = new Float32Array(16 * AT.length); for (let i = 0; i < AT.length; i++) for (let k = 0; k < 4; k++) still[16 * i + 5 * k] = 1; if (!look.stands) drawn.pose(still);
    // (What one that stands over water has under it, upside down, is not it.)
    const calls = new Map(Object.entries(drawn.nodes).map(([k, n]) => [n, k])), own = []; for (const [n, o] of given) { const k = calls.get(n) ?? o.name ?? 'mesh'; if (/ below$/.test(k)) n.visible = false; else if (n.visible !== false) own.push([k, n, o]); }
    // (Its coat's hairs are drawn, and not gone over place by place.)
    const P = [], N = [], I = [], C = [], W = [], B = [], bone = [], sort = [], told = drawn.places ?? {}, skin = own.some(([k]) => k === 'skin') ? 'skin' : 'body', thin = new Set(own.filter(([, , o]) => o.twoSided).map(([k]) => k)); let coloured = false;
    for (const [k, node, o] of own) {
        if (/^(fur|hair|whisk)/.test(k)) continue;
        const m = o.data ?? o.mesh ?? o; if (typeof m === 'string') continue; const g = { P: told[k]?.P ?? m.positions, N: told[k]?.N ?? m.normals, I: m.indices, C: m.colors, W: o.skin?.boneWeights, B: o.skin?.boneIndices }, base = P.length / 3, n = g.P.length / 3; if (!g.I || !n) continue; coloured ||= !!g.C;
        // (What goes on bones of its own, not the body's, as plates do each on one: where it lies is in what those are given. It is then held by the body's bone nearest to it.)
        // (Or it is on some of the body's bones, numbered anew, feathers.js's few(): it is held by those, whatever is nearer.)
        const M = g.W && laid.get(node), of = o.skin && BONES.get(o.skin); if (M && !told[k] && M.length !== 16 * AT.length) Object.assign(g, lain(g, M), of ? {} : { W: null, B: null }); if (of && g.B) g.B = Uint32Array.from(g.B, (b) => of[b]); const held = g.W ? null : near(at, NAMES);
        for (let i = 0; i < 3 * n; i++) { P.push(g.P[i]); N.push(g.N ? g.N[i] : 0); } for (let i = 0; i < 4 * n; i++) C.push(g.C ? g.C[i] : 1); for (const i of g.I) I.push(i + base); for (let i = 0; i < n; i++) { bone.push(g.W ? most(g.B, g.W, i) : held(g.P, i)); sort.push(k); for (let a = 0; a < 4; a++) { W.push(g.W ? g.W[4 * i + a] : a ? 0 : 1); B.push(g.W ? g.B[4 * i + a] : bone.at(-1)); } }
    }
    const eye = drawn.eye ?? (EYE?.at && EYE.r ? { at: EYE.at, r: EYE.r } : null), jaw = NAMES.indexOf('jaw'), free = !look.stands;
    return pieced(whole, nodes, { names: NAMES, rest: at, P: Float32Array.from(P), N: Float32Array.from(N), I: Uint32Array.from(I), C: coloured ? Float32Array.from(C) : null, n: sort.length, bone: Uint32Array.from(bone), held: { W, B }, kind: (i) => (sort[i] === skin ? 'skin' : sort[i]), thin, eye, jaw: free && jaw >= 0, lids: !!drawn.lids, destroy: () => drawn.destroy?.(),
        pose({ lid = 0, jaw: open = 0 } = {}) { if (drawn.stand) { drawn.stand({ lid, jaw: open }); return; } if (!free || jaw < 0) return; const o = 16 * jaw, c = Math.cos(open), s = Math.sin(open), [, y, z] = AT[jaw]; still[o + 5] = still[o + 10] = c; still[o + 6] = s; still[o + 9] = -s; still[o + 13] = y - c * y + s * z; still[o + 14] = z - s * y - c * z; drawn.pose(still); } });
}
/** A creature of several bodies: its own, and in each of its seats (its seats.js: SEATS, WORN) another, its neck half gone over the way that seat faces. The bones of the first in a seat keep their names, those of the next have a "-" after them: what is looked at by its bones' names is the first's. */
function seated(scene, home, name, { SEATS, WORN }) {
    const all = [standing(scene, home, name)], put = [(p) => p], turn = [(v) => v];
    for (const { at, way } of SEATS) {
        const it = standing(scene, home, WORN), root = it.rest(it.names.indexOf('neck0')), l = Math.hypot(...way), half = [way[0] / l, 1 + way[1] / l, way[2] / l], h = Math.hypot(...half), q = [half[2] / h, 0, -half[0] / h, 1 + half[1] / h], m = Math.hypot(...q), [x, y, z, w] = q.map((v) => v / m);
        const r = (v) => { const a = [y * v[2] - z * v[1] + w * v[0], z * v[0] - x * v[2] + w * v[1], x * v[1] - y * v[0] + w * v[2]]; return [v[0] + 2 * (y * a[2] - z * a[1]), v[1] + 2 * (z * a[0] - x * a[2]), v[2] + 2 * (x * a[1] - y * a[0])]; }, o = r(root).map((v, e) => at[e] - v);
        for (const n of it.nodes) { n.setPosition(...o); n.setRotation(x, y, z, w); } all.push(it); put.push((p) => r(p).map((v, e) => v + o[e])); turn.push(r);
    }
    const sum = (f) => all.reduce((s, it) => [...s, s.at(-1) + f(it)], [0]), from = sum((it) => it.n), bones = sum((it) => it.names.length), n = from.at(-1), three = (key, how) => { const o = new Float32Array(3 * n); all.forEach((it, k) => { for (let i = 0; i < it.n; i++) o.set(how[k]([it[key][3 * i], it[key][3 * i + 1], it[key][3 * i + 2]]), 3 * (from[k] + i)); }); return o; };
    const joined = (T, wide, get, add = () => 0) => { const o = new T(wide * n); all.forEach((it, k) => { const a = get(it), d = add(k); for (let i = 0; i < wide * it.n; i++) o[wide * from[k] + i] = a[i] + d; }); return o; }, which = (i) => { let k = 0; while (i >= from[k + 1]) k++; return k; }, eyed = all.findIndex((it) => it.eye), e = eyed >= 0 ? all[eyed].eye : null;
    return pieced(name, all.flatMap((it) => it.nodes), {
        names: all.flatMap((it, k) => it.names.map((b) => (k > 1 ? `${b}-` : b))), rest: all.flatMap((it, k) => it.names.map((_, i) => put[k](it.rest(i)))), P: three('P', put), N: three('N', turn), I: Uint32Array.from(all.flatMap((it, k) => Array.from(it.I, (i) => i + from[k]))), C: joined(Float32Array, 4, (it) => it.C), n,
        bone: joined(Uint32Array, 1, (it) => it.bone, (k) => bones[k]), held: { W: joined(Float32Array, 4, (it) => it.held.W), B: joined(Uint32Array, 4, (it) => it.held.B, (k) => bones[k]) }, kind: (i) => { const k = which(i); return all[k].kind(i - from[k]); },
        eye: e && { at: put[eyed](e.at), r: e.r, way: turn[eyed](e.way ?? [1, 0.12, 0.35]) }, jaw: all.some((it) => it.jaw), lids: true, pose: (how) => { for (const it of all) it.pose(how); }, destroy: () => { for (const it of all) it.destroy(); },
    });
}
/** Places and the ways they face, laid by what their bones are given. */
function lain({ P, N, W, B }, M) {
    const n = P.length / 3, p = new Float32Array(3 * n), q = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) { const w = W[4 * i + k], o = 16 * B[4 * i + k]; if (w) for (let a = 0; a < 3; a++) { p[3 * i + a] += w * (M[o + a] * P[3 * i] + M[o + 4 + a] * P[3 * i + 1] + M[o + 8 + a] * P[3 * i + 2] + M[o + 12 + a]); if (N) q[3 * i + a] += w * (M[o + a] * N[3 * i] + M[o + 4 + a] * N[3 * i + 1] + M[o + 8 + a] * N[3 * i + 2]); } } const l = Math.hypot(q[3 * i], q[3 * i + 1], q[3 * i + 2]) || 1; for (let a = 0; a < 3; a++) q[3 * i + a] /= l; }
    return { P: p, N: N ? q : N };
}
/** The bone nearest a place: for what is not held by any. */
const near = (at) => (P, i) => { let b = 0, w = 9e9; at.forEach((p, k) => { const d = (P[3 * i] - p[0]) ** 2 + (P[3 * i + 1] - p[1]) ** 2 + (P[3 * i + 2] - p[2]) ** 2; if (d < w) { w = d; b = k; } }); return b; };

/** What it is in pieces: places joined by its triangles. (Places that lie on one another are one: a ball's seam.) */
function pieced(name, nodes, it) {
    const root = Int32Array.from({ length: it.n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }, same = new Map(), { P, I } = it;
    for (let i = 0; i < it.n; i++) { const k = hashed(Math.round(P[3 * i] * 1e5), Math.round(P[3 * i + 1] * 1e5), Math.round(P[3 * i + 2] * 1e5), 256 * it.bone[i] + it.kind(i).charCodeAt(0)), j = same.get(k); if (j === undefined) same.set(k, i); else root[find(i)] = find(j); }
    for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); }
    const sets = new Map(), piece = new Int32Array(it.n); for (let i = 0; i < it.n; i++) { const r = find(i); if (!sets.has(r)) sets.set(r, []); sets.get(r).push(i); }
    const list = [...sets.values()].sort((a, b) => b.length - a.length).map((places, k) => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], held = new Map(); for (const i of places) { piece[i] = k; held.set(it.bone[i], (held.get(it.bone[i]) ?? 0) + 1); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P[3 * i + a]); hi[a] = Math.max(hi[a], P[3 * i + a]); } } return { places, at: lo.map((v, a) => (v + hi[a]) / 2), size: hi.map((v, a) => v - lo[a]), bone: it.names[[...held].sort((a, b) => b[1] - a[1])[0][0]], kind: it.kind(places[0]), tris: 0 }; });
    for (let t = 0; t < I.length; t += 3) list[piece[I[t]]].tris++;
    return { name, nodes, piece, pieces: list, ...it, rest: (i) => it.rest[i] };
}
const most = (B, W, i) => { let b = 0, w = -1; for (let k = 0; k < 4; k++) if (W[4 * i + k] > w) { w = W[4 * i + k]; b = B[4 * i + k]; } return b; };
/** Four whole numbers as one of 52 bits, for a Map: two unlike sets as good as never the same. */
export const hashed = (x, y, z, w) => { let a = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(w, 49979687), b = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) + Math.imul(w, 97531) | 0; a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d); a ^= a >>> 13; b = Math.imul(b ^ (b >>> 16), 0x45d9f3b); b ^= b >>> 15; return (a >>> 6) * 67108864 + (b >>> 6); };
/** The left eye of one of pieces: what is wet on its head, or on an eye's own bone. */
function ballOf({ positions: P, kind, bone }, names) {
    const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < kind.length; i++) if (KIND[kind[i]] === 'wet' && P[3 * i] > 0 && /head|eye/.test(names[bone[i]])) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P[3 * i + a]); hi[a] = Math.max(hi[a], P[3 * i + a]); }
    return hi[0] > lo[0] ? { at: lo.map((v, a) => (v + hi[a]) / 2), r: Math.max(...hi.map((v, a) => v - lo[a])) / 2 } : null;
}

/** Its parts by its bones' names, as they are walked round: leg0 is leg0.0, leg0.1 ...; arm+ is arm+0, arm+1 ...  One of each pair only: its left. */
export function parts(it) {
    const of = new Map(), box = (test) => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; let n = 0; const of = []; for (let i = 0; i < it.n; i++) if (!it.gone?.(it.bone[i]) && it.kind(i) !== 'hair' && it.kind(i) !== 'bristle' && test(i)) { n++; of.push(i); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], it.P[3 * i + a]); hi[a] = Math.max(hi[a], it.P[3 * i + a]); } } return n > 2 ? { at: lo.map((v, a) => (v + hi[a]) / 2), size: hi.map((v, a) => v - lo[a]), n, of } : null; };
    it.names.forEach((b, i) => { const stem = /^leg\d/.test(b) ? b.split('.')[0] : b.replace(/(?<=.)[.]?\d+$/, ''); if (!of.has(stem)) of.set(stem, []); of.get(stem).push(i); });
    return { box, of };
}
