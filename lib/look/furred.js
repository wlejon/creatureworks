// A furred or hided creature, live: its skin (viewer/wear.js makes it) carried on the GPU (carry.bk) to wherever its bones are.
//   furred(scene, dir, name, { carry, hook, wing, skin }) -> { look, count, pose(at, legs), move(x, y, z), destroy() }
// dir: a folder of skins as viewer/wear.js leaves them (<name>.json, <name>.bin), or none with `skin` (skins.js's loadSkin()).
// carry, hook, wing: the GPU programs' text, this folder's carry.bk, furred.bk and wing.bk if not given.
// at: each of its bones' 4x4 down its columns, end to end, from where it was made to where it is (keep it near its own middle: move() carries it about the world).
// legs: how hard each of its legs' muscles pull, 0..1.
import { alive, eyes, lungs } from "./life.js";
import { whose } from "../creatures.js";
import { skinOf } from "./looks.js";
import { wings } from "./wings.js";
import { locks } from "./locks.js";
import { covers, strands } from "./strands.js";
import { lids, ownLids, LIDDED } from "./lids.js";
import { GLIDER_WING } from "./wing.js";
import { DRAGON_WING, SPRITE_WING, SHEAR_WING } from "./wingspecs.js";
const WINGS = { glider: GLIDER_WING, dragon: DRAGON_WING, sprite: SPRITE_WING, shear: SHEAR_WING };
const fs = require('fs'), PER = 24, WIDE = 0.6, TIMES = 36;
const LOOK = decodeURIComponent(new URL('.', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, ''), own = (f) => fs.readFileSync(`${LOOK}/${f}`, 'utf8');
const quat = (m, o) => { const a = m[o], b = m[o + 1], c = m[o + 2], d = m[o + 4], e = m[o + 5], f = m[o + 6], g = m[o + 8], h = m[o + 9], i = m[o + 10], t = a + e + i; if (t > 0) { const s = 2 * Math.sqrt(t + 1); return [(f - h) / s, (g - c) / s, (b - d) / s, s / 4]; } if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); return [s / 4, (d + b) / s, (g + c) / s, (f - h) / s]; } if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); return [(d + b) / s, s / 4, (h + f) / s, (g - c) / s]; } const s = 2 * Math.sqrt(1 + i - a - e); return [(g + c) / s, (h + f) / s, s / 4, (b - d) / s]; };
const rows = (x, y, z, w) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
const turned = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
/** A chain's samples (bodies/skin.js's curve), three rows of 4 each, into `out` from `o`. (Bones that have been made thin, all alike across themselves, make it thin there: course.js's `draws`.) */
function curve({ rest, parts, bones }, at, out, o) {
    const H = bones.map((b) => Math.hypot(at[16 * b], at[16 * b + 1], at[16 * b + 2])), thin = H.some((h) => h < 0.999); if (thin) { at = at.slice(); bones.forEach((b, i) => { for (let e = 0; e < 8; e++) if (e % 4 < 3) at[16 * b + e] /= H[i]; }); }
    const wide = (k) => { let s = 0, w = 0; H.forEach((h, b) => { const g = Math.exp(-((k / PER - b - 0.5) ** 2) / (2 * WIDE * WIDE)); s += g * h; w += g; }); return s / w; };
    const Q = bones.map((b) => quat(at, 16 * b)), J = bones.map((b) => [at[16 * b + 12], at[16 * b + 13], at[16 * b + 14]]), count = parts * PER + 1, R = [], C = [J[0]];
    if (J.length <= parts) { const m = J.length - 1, d = turned(rows(...Q[m]), [0, 1, 2].map((a) => rest[m + 1][a] - rest[m][a])); J.push(J[m].map((v, a) => v + d[a])); }
    for (let k = 0; k < count; k++) {
        const s = k / PER, q = [0, 0, 0, 0], near = Q[Math.min(Q.length - 1, Math.floor(s))];
        for (let b = 0; b < Q.length; b++) { const p = Q[b], g = Math.exp(-((s - b - 0.5) ** 2) / (2 * WIDE * WIDE)) * (p[0] * near[0] + p[1] * near[1] + p[2] * near[2] + p[3] * near[3] < 0 ? -1 : 1); for (let a = 0; a < 4; a++) q[a] += g * p[a]; }
        const l = Math.hypot(q[0], q[1], q[2], q[3]); R.push(rows(q[0] / l, q[1] / l, q[2] / l, q[3] / l));
        if (k) { const b = Math.min(parts - 1, Math.floor((k - 0.5) / PER)), d = [0, 1, 2].map((a) => rest[b + 1][a] - rest[b][a]), a = turned(R[k - 1], d), c = turned(R[k], d), was = C[k - 1]; C.push([0, 1, 2].map((v) => was[v] + (a[v] + c[v]) / 2 / PER)); }
    }
    const off = J.map((j, b) => j.map((v, a) => v - C[b * PER][a]));
    for (let k = 0; k < count; k++) {
        if (thin) { const h = wide(k); for (const e of [0, 1, 3, 4, 6, 7]) R[k][e] *= h; }
        const b = Math.min(parts - 1, Math.floor(k / PER)), t = k / PER - b, c = turned(R[k], [0, 1, 2].map((a) => rest[b][a] + (rest[b + 1][a] - rest[b][a]) * t));
        for (let a = 0; a < 3; a++) { const e = o + 12 * k + 4 * a; out[e] = R[k][3 * a]; out[e + 1] = R[k][3 * a + 1]; out[e + 2] = R[k][3 * a + 2]; out[e + 3] = C[k][a] + off[b][a] * (1 - t) + off[b + 1][a] * t - c[a]; }
    }
}
/** What carry.bk's k_joints is told of its legs' joints: how thick each is, from its skin as it stands; then, of a pose, how far each is folded beyond how it stands and which way is out. */
function knuckled(has, bones) {
    const of = new Map(bones.map(([b], i) => [b, i])), joints = [], out = new Float32Array(12 * bones.length), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (const [name, i] of of) { const m = /^leg(\d+)\.([12])$/.exec(name), up = m && of.get(`leg${m[1]}.${m[2] - 1}`), next = m && of.get(`leg${m[1]}.${+m[2] + 1}`); if (m && up !== undefined && next !== undefined) joints.push({ i, up, next, r: 0, count: 0 }); }
    for (let v = 0; v < has.place.length / 4; v++) if (has.place[4 * v + 3] > 0.5) for (const j of joints) { let a = 0, b = 0; for (let k = 0; k < 4; k++) { const w = has.weight[4 * v + k]; if (has.bone[4 * v + k] === j.i) a += w; else if (has.bone[4 * v + k] === j.up) b += w; } if (Math.min(a, b) > 0.3) { const at = bones[j.i][1]; j.r += Math.hypot(has.place[4 * v] - at[0], has.place[4 * v + 1] - at[1], has.place[4 * v + 2] - at[2]); j.count++; } }
    const fold = (p, c, n) => { const a = unit(p.map((v, e) => v - c[e])), b = unit(n.map((v, e) => v - c[e])); return [Math.acos(Math.max(-1, Math.min(1, dot(a, b)))), a, b]; };
    for (const j of joints) { j.r = j.count ? j.r / j.count : 0; j.stood = fold(bones[j.up][1], bones[j.i][1], bones[j.next][1])[0]; }
    return (at) => {
        const spot = (b) => [at[16 * b + 12], at[16 * b + 13], at[16 * b + 14]];
        for (const { i, up, next, r, stood } of joints) {
            const c = spot(i), [now, a, b] = fold(spot(up), c, spot(next)), more = Math.max(0, stood - now), o = unit([0, 1, 2].map((e) => -(a[e] + b[e]))), along = unit([0, 1, 2].map((e) => b[e] - a[e]));
            out.set([...c, r || 1, ...o, r * (0.9 * (1 - Math.cos(more / 2)) + 0.32 * Math.sin(more / 2)), ...along, up], 12 * i);
        }
        return out;
    };
}
/** What hung.bk's k_sway begins with: of each place, how far it is from the middle line of the bone that holds it most (to the next of its chain, or on from the one before). */
function rounded({ place: P, weight: W, bone: B }, bones, chains) {
    const n = P.length / 4, out = new Float32Array(12 * n), to = new Float64Array(6 * bones.length); bones.forEach(([, p], b) => to.set(p, 6 * b));
    for (const { bones: line } of chains) line.forEach((b, k) => { const from = bones[line[k + 1] === undefined ? line[Math.max(0, k - 1)] : b][1], on = bones[line[k + 1] ?? b][1], d = on.map((v, e) => v - from[e]), l = Math.hypot(...d) || 1; to.set(d.map((v) => v / l), 6 * b + 3); });
    for (let i = 0; i < n; i++) { let k = 0; for (let j = 1; j < 4; j++) if (W[4 * i + j] > W[4 * i + k]) k = j; const o = 6 * B[4 * i + k], x = P[4 * i] - to[o], y = P[4 * i + 1] - to[o + 1], z = P[4 * i + 2] - to[o + 2], a = x * to[o + 3] + y * to[o + 4] + z * to[o + 5]; out[12 * i + 3] = Math.sqrt(Math.max(0, x * x + y * y + z * z - a * a)); }
    return out;
}
const compiled = new Map();
/** `scale`: how big it is drawn, of its model's size. */
/** Those there are now: { name, has (its lists, wear.js's), bones, drawn (three items a place, as carry.bk's k_drawn leaves them), rows (its bones' first, three each) }. For what judges them (torn.js). */
export const live = new Set();
export function furred(scene, dir, name, { carry = own('carry.bk'), hook = own('furred.bk'), wing = own('wing.bk'), dress, shells, skin: given, judged } = {}, scale = 1) {   // (`skin`: { about, lists }, what skins.js's loadSkin() gives, in place of `dir`'s own files;`dress`: another skin module than its own, that can be seen through; `shells`: how many its coat is drawn in, if not its own number: 0, none)
    const about = given ? { ...given.about } : JSON.parse(fs.readFileSync(`${dir}/${name}.json`, 'utf8')); if (shells !== undefined && about.hair) about.hair = shells ? { ...about.hair, shells } : null;
    const { count: n, bones, chains } = about, has = given ? { ...given.lists } : {};
    if (!given) { const raw = fs.readFileSync(`${dir}/${name}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); let from = 0; for (const [k, [kind, count]] of Object.entries(about.lists)) { has[k] = new ({ Float32Array, Uint32Array })[kind](all, from, count); from += 4 * count; } }
    if (about.hangs) has.uvs = locks(has, bones);
    if (!compiled.has(carry)) compiled.set(carry, bro.kernel.compile(carry, { file: 'carry.bk' }));
    // (What it is seen as from near by: its own skin.bk, or its kin's (creature.jsonc), or its family's (looks.js): horse_mid is a horse, a stag a hind, a fawn a deer.)
    const of = (() => { try { return whose(name); } catch { return null; } })(), kinned = skinOf(name);
    const K = (k) => compiled.get(carry).kernel(k), made = [], skins = (k) => own(`skins/${k}.bk`), buffer = (a) => { const b = bro.kernel.createBuffer(a); made.push(b); return b; }, G = Object.fromEntries(['place', 'faces', 'weight', 'bone', 'along', 'form', 'low', 'high', 'share', 'start', 'pairs'].map((k) => [k, buffer(has[k])]));
    const [a, b, c, d, e] = Array.from({ length: 5 }, () => buffer(16 * n)), drawn = buffer(48 * (n + LIDDED)) /* (its lids' after its own) */, sums = []; for (let m = n; ; m = Math.ceil(m / 64)) { sums.push([buffer(8 * m), m]); if (m === 1) break; }
    // Each bone's rows, then each chain's samples'.
    const what = new Int32Array(4 * bones.length).fill(-1); let rowsAt = 3 * bones.length; const first = [];
    for (const [i] of bones.entries()) what.set([-1, 3 * i, 0, 0], 4 * i);
    for (const [k, ch] of chains.entries()) { const count = ch.parts * PER + 1; first.push(rowsAt); for (const i of ch.bones) if (bones[i][0] !== 'head') what.set([k, rowsAt, count, PER], 4 * i); rowsAt += 3 * count; }
    const m = new Float32Array(4 * rowsAt), M = buffer(m), What = buffer(what), knuckles = knuckled(has, bones), Joints = buffer(new Float32Array(12 * bones.length)), nodes = [], { start, pairs, form, place, faces, low, high, share } = G;
    const sees = eyes(has); let ahead = -Infinity, behind = Infinity, tip = null;   /* (tip: its muzzle's, as it was made) */ for (let i = 2; i < has.place.length; i += 4) { if (has.place[i] > ahead) { ahead = has.place[i]; tip = [has.place[i - 2], has.place[i - 1], ahead]; } behind = Math.min(behind, has.place[i]); }
    const cover = about.hair && !about.hangs && !dress && shells === undefined ? covers(has, bones, about.hair) : null;
    // (Its lids, unless it says it has none, or was made with its own: creature.jsonc's `lids`.)
    const paints = { grain: skins('common'), skin: dress ? skins(dress) : kinned ? fs.readFileSync(kinned, "utf8") : skins("plain") }, lidded = sees.half && !dress && of?.lids !== false ? lids(scene, { has, eye: sees, drawn, scale, rough: about.rough, hairy: Boolean(cover), hook: own('lids.bk'), kernel: own('lidded.bk'), modules: paints, uniforms: { eye: sees.at, own: [0, 0, 0, 0] }, look: of?.lids, keep: given ? null : `${dir}/${name}.lids` }) : null, old = lidded && of?.lids?.made !== 0 && ownLids(has, sees.at);   // (old: the lids it was made with, which these are in place of; `made: 0` in creature.jsonc's `lids`: it was made with none, and what lies about its eyes is its lips or the like)
    // (Its coat is of strands. One that hangs, or is told a number of shells, is of shells.)
    const fur = cover ? strands(scene, { cover, has, bones, hair: about.hair, drawn, eye: sees.at, lidded, tip, scale, hook: own('strand.bk'), grain: skins('common'), hang: own('hang.bk'), judged, keep: given ? null : `${dir}/${name}.coat` }) : null;
    // (Long hair hangs, and swings: what each place of its skin tells it for that, hung.bk. Gone back in time, or on by more than a quarter of a second, it hangs still; begun again from its start, as a gait is, it goes on.)
    const limber = fur?.soft ? { turns: buffer(16 * n), sway: buffer(new Float32Array(4 * n)), is: buffer(rounded(has, bones, chains)), last: null } : null;
    if (limber) { const text = own('hung.bk'); if (!compiled.has(text)) compiled.set(text, bro.kernel.compile(text, { file: 'hung.bk', modules: { hang: own('hang.bk') } })); limber.k = compiled.get(text); fur.node.setShaderBuffer('turns', limber.turns); fur.node.setShaderBuffer('sway', limber.sway); }
    const swing = (t, at, q) => {
        if (!limber) return; const was = limber.last; let dt = was === null ? 0 : t - was; limber.last = t; if (was !== null && dt === 0) return; if (dt < 0 && t < 0.1) dt = 1 / 60; if (!(dt > 0 && dt < 0.25)) dt = 0;
        limber.k.kernel('k_sway').dispatch(n, drawn, limber.is, at, q, scale, dt, Math.max(1, Math.ceil(dt / 0.008)), limber.sway);
    };
    for (const wet of [0, 1]) {
        const { triangles: I, eye } = has, to = new Int32Array(n).fill(-1), which = [], tri = [];
        for (let t = 0; t < I.length; t += 3) if (eye[I[t]] === wet && !(old && (old(I[t]) || old(I[t + 1]) || old(I[t + 2])))) for (let k = 0; k < 3; k++) { const i = I[t + k]; if (to[i] < 0) { to[i] = which.length; which.push(i); } tri.push(to[i]); }
        if (!tri.length) continue;
        const pick = (A, wide, m) => { const o = new Float32Array(m * which.length); for (let i = 0; i < which.length; i++) for (let a = 0; a < m; a++) o[m * i + a] = A[wide * which[i] + a]; return o; }, W = new Float32Array(4 * which.length); for (let i = 0; i < which.length; i++) W[4 * i] = 1;
        // (A coat is drawn over a skinned mesh: one of a single bone that never turns.)
        const skin = new bro.rigging.SkinData({ boneWeights: W, boneIndices: new Uint32Array(4 * which.length), inverseBindMatrices: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), boneCount: 1 });
        const node = scene.createSkinnedMesh({ name: wet ? 'what is wet' : 'skin', mesh: new Mesh({ positions: pick(has.place, 4, 3), normals: pick(has.faces, 4, 3), indices: new Uint32Array(tri), colors: pick(has.colors, 4, 4), uvs: pick(has.uvs, 2, 2) }), skin, roughness: wet ? 0.12 : about.rough, metallic: 0, cullMargin: 9 /* (it is drawn where its bones are, up a tree or down a hole; its eyes are small and were left out 2 m from where it was made) */, ...(dress && { color: [1, 1, 1, 0.98] }), ...(about.hair && !fur && !wet ? { coat: { ...about.hair, length: about.hair.length * scale } } : {}) }); node.setScale(scale, scale, scale);
        // (`glow`, creature.jsonc: how strongly the sun behind it comes through the hair at its edge, backlit.bk, and through what is thin of it, by how much its skin.bk says: `subsurface`.)
        const glow = !wet && !dress ? of?.glow ?? 0 : 0; if (glow) node.flesh = true;
        node.setShader({ module: glow ? hook + own('backlit.bk') : hook, file: 'furred.bk', modules: paints, uniforms: { eye: sees.at, own: [0, 0, 0, 0], lid: sees.lid, life: [0, 0, 0, 1], hang: about.hangs && !wet ? [about.hair.length, about.hair.shells, glow, 0] : [0, 1, glow, 0] } }); node.setShaderBuffer('drawn', drawn); node.setShaderBuffer('which', buffer(Uint32Array.from(which)));
        nodes.push(node);
    }
    const lives = alive(of?.name ?? name.split('_')[0]) /* (horse_mid lives as a horse does) */, lung = buffer(lungs(has, bones)), sac = bones.findIndex(([b]) => b === 'sac');
    // (Its last evening must end in `c`: an even number of them.)
    const times = 2 * Math.max(1, Math.round((about.evens ?? TIMES) / 2));
    const run = (k, ...args) => K(k).dispatch(n, ...args);
    const mine = { name, has, bones, drawn, rows: m, fur, limber }; live.add(mine);
    const SHUT = [{ fold: 1 }, { fold: 1 }], flies = WINGS[name] ? wings(scene, WINGS[name], bones, { hook: wing, grain: skins('common') }, scale) : null;
    let posed = 0; const drawnAll = [...nodes, ...(fur ? [fur.node] : []), ...(lidded ? [lidded.node] : [])];
    return {
        count: n + (flies?.count ?? 0), strands: fur?.count ?? 0, look: about.look, long: ahead - behind, tip, names: bones.map(([b]) => b), drawn, rest: (name) => bones.find(([b]) => b === name)[1],
        /** What its own skin module is told: four numbers, as it takes them. */
        own(v) { for (const q of lidded ? [...nodes, lidded.node] : nodes) q.setShaderUniform('own', v); },
        /** `spread`: what each of its wings does (lib/look/wing.js's state), of one that has them: shut unless it is said. */
        /** `t` (s): when it is, for what it does all the time; `life`: what of that it does on purpose (life.js's, any of it). */
        pose(at, legs, spread = SHUT, t = 0, life = null) {
            const { breath, throat, lid, gaze, pupil, cross = 0, hue = sees.lid.slice(0, 3) } = { ...lives(t), ...life }; lidded?.life(lid); for (const q of nodes) { q.setShaderUniform('life', [lidded ? 0 : lid, gaze[0], gaze[1], pupil]); q.setShaderUniform('lid', [...hue, cross]); }
            flies?.pose(at, spread); posed = t;
            for (const [i, [, r]] of bones.entries()) for (let k = 0; k < 3; k++) { const o = 4 * (3 * i + k), x = at[16 * i + k], y = at[16 * i + 4 + k], z = at[16 * i + 8 + k]; m[o] = x; m[o + 1] = y; m[o + 2] = z; m[o + 3] = at[16 * i + 12 + k] - x * r[0] - y * r[1] - z * r[2]; }
            for (const [k, ch] of chains.entries()) curve(ch, at, m, 4 * first[k]);
            M.write(m);
            const pulls = [0, 1, 2, 3].map((i) => legs?.[i] ?? 0.3);
            run('k_carry', place, G.weight, G.bone, G.along, What, M, a);
            run('k_even', a, start, pairs, b);
            for (let k = 1; k < times; k++) run('k_even', k % 2 ? b : c, start, pairs, k % 2 ? c : b);
            run('k_face', c, start, pairs, d);                        // c: evened
            run('k_form', a, c, d, form, start, pairs, b);
            for (const [p, q] of [[b, c], [c, b]]) {
                run('k_face', p, start, pairs, d);
                run('k_holds', p, form, start, pairs, sums[0][0]);
                for (let k = 1; k < sums.length; k++) K('k_sum').dispatch(sums[k][1], sums[k - 1][0], sums[k][0]);
                run('k_swell', p, d, form, sums[sums.length - 1][0], about.volume, q);
            }
            Joints.write(knuckles(at)); run('k_joints', b, G.weight, G.bone, Joints, c);
            run('k_face', c, start, pairs, d);                        // d: as it faces before its flesh
            run('k_flesh', c, d, low, high, share, pulls, lung, breath, throat, sac < 0 ? [0, 0, 0] : [at[16 * sac + 12], at[16 * sac + 13], at[16 * sac + 14]], a);
            run('k_face', a, start, pairs, e);
            run('k_drawn', a, e, d, place, faces, low, high, share, start, pairs, pulls, 0.3, about.hangs ?? 0, drawn); lidded?.turn(a); limber?.k.kernel('k_turns').dispatch(n, G.weight, G.bone, G.along, What, M, limber.turns);
        },
        put([x, y, z], q) { swing(posed, [x, y, z], q); flies?.put([x, y, z], q); for (const n of drawnAll) { n.setPosition(x, y, z); n.setRotation(...q); } },
        move(x, y, z, yaw = 0) { swing(posed, [x, y, z], [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]); flies?.move(x, y, z, yaw); for (const q of drawnAll) { q.setPosition(x, y, z); q.setRotation(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); } },
        /** Drawn or not (one of a creature's skins near and far is drawn at a time). */
        show(on) { for (const q of drawnAll) q.visible = on; flies?.show?.(on); },
        destroy() { live.delete(mine); flies?.destroy(); fur?.destroy(); lidded?.destroy(); for (const q of nodes) q.destroy(); for (const b of made) b.destroy(); },
    };
}
/** A gait (gait.js) played through it: { long, time, pose(phase), at(phase) (its bones, then) }. */
export function gaited(body, { steps, bears, long, time }) {
    const m = bears.length, w = 0.025 * m, R = Math.ceil(3 * w), K = Array.from({ length: 2 * R + 1 }, (_, k) => Math.exp(-((k - R) ** 2) / (2 * w * w))), sum = K.reduce((a, b) => a + b), at = new Float32Array(16 * body.names.length);
    const legs = bears.map((_, i) => bears[0].map((_, l) => { let v = 0; for (const [k, g] of K.entries()) v += g * bears[(i + k - R + 2 * m) % m][l]; return 0.04 + 0.96 * Math.min(1, v / sum / 2.3); }));
    const then = (phase) => { const f = (phase - Math.floor(phase)) * m, k = Math.floor(f) % m, t = f - Math.floor(f), a = steps[k].at, b = steps[(k + 1) % m].at; return Float64Array.from(a, (v, i) => v + (b[i] - v) * t); };
    return { ...body, size: body.long, long, time, at: then, pose(phase) { const f = (phase - Math.floor(phase)) * m, k = Math.floor(f) % m, t = f - Math.floor(f), a = steps[k].at, b = steps[(k + 1) % m].at; for (let i = 0; i < at.length; i++) at[i] = a[i] + (b[i] - a[i]) * t; body.pose(at, legs[k].map((v, l) => v + (legs[(k + 1) % m][l] - v) * t), undefined, phase * time); } };
}
