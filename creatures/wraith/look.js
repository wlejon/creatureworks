// The wraith drawn: its cloak and the strips under it, laid over the threads motion.js moved (viewer/cloak.bk); the linen wound about nobody, its head, its lids and its eyes, the clasp (viewer/shroud.bk);
// and what light it has: a small flame that somebody left burning in its breast, which shines out between the bands, and comes up through its throat into its head and out at its pupils.
//   wraith(scene, { bright (what is white, nits), lamps }) -> { nodes, bones, count, pose(M), cloth(threads: x, y, z, 1 each), feel({ glow, lidl, lidr, slant, heart, breath }, t, way), destroy() }
//     way: how its flame leans, across and ahead (its own, -1..1)
import { HOME } from '../../tools/home.js';
import { kept } from '../../bodies/kept.js';
import { AT, EYE, FACE, HEART, NAMES, OF, RAGS, figure, held } from './body.js';
import { BALL } from './face.js';
import { ALL, EACH, HOOD, M, R, RAG, STEP, TELLS, worn } from './motion.js';
const fs = require('fs'), read = (f) => fs.readFileSync(`${HOME}/${f}`, 'utf8'), FINE = 3, LIGHT = [1, 0.56, 0.17], THROUGH = 0.16;

/** A sheet of w by h places, uv over it. (Where they are is worked out as it is drawn; whether it is in sight at all is judged by these: so they reach as far as the wraith ever goes.) */
function sheet(w, h, tint, g) { const base = g.P.length / 3; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { g.U.push(i / (w - 1), j / (h - 1)); g.P.push(12 * i / (w - 1) - 6, 3.5 - 4 * j / (h - 1), 6 * (i % 3 - 1)); g.N.push(0, 0, 1); g.C.push(...tint); if (i + 1 < w && j + 1 < h) { const a = base + j * w + i; g.I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } } return g; }
/** As it stands (tools/near.sh wraith), or at a moment of an act that was worked out (wraith@wraith_rises:18.5): what wraith() gives, posed, and where its threads are. */
export function stands(scene, moment) {
    const it = wraith(scene), [act, s] = (moment ?? '').split(':'), g = act ? played(HOME, act) : played(HOME, null, kept('wraith_stands', ['creatures/wraith/body.js', 'creatures/wraith/motion.js', 'motion/cloth.js'], () => { const { P, E, ...o } = worn({ time: 0.12, before: 4 }); return { ...o, said: 0, P, E }; })), f = g.at(Number(s ?? 0)), n = ALL, X = f.threads, stand = ({ lid = 0 } = {}) => { it.pose(f.bones); it.cloth(X); it.feel({ ...f.told, ...(lid ? { lidl: lid, lidr: lid } : {}) }, 1); };
    const P = new Float32Array(3 * n); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) P[3 * i + e] = X[4 * i + e]; stand();
    // (Each place of its sheets is said to be where the thread nearest it is; and what is carried by its bones is where they have taken it.)
    const laid = (o, w, h, many, m, r) => { const q = new Float32Array(3 * w * h * many); for (let k = 0; k < many; k++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = Math.min(m - 1, Math.round(i / (w - 1) * (m - 1))) + m * Math.min(r - 1, Math.round(j / (h - 1) * (r - 1))) + m * r * k; q.set(P.subarray(3 * (o + a), 3 * (o + a) + 3), 3 * (i + w * (j + h * k))); } return { P: q, N: null }; };
    const carried = ({ P: A, N: F, W, B }) => { const p = new Float32Array(A.length), d = new Float32Array(A.length), m = f.bones; for (let i = 0; i < A.length / 3; i++) for (let k = 0; k < 2; k++) { const w = W[4 * i + k], o = 16 * B[4 * i + k]; if (w) for (let r = 0; r < 3; r++) { p[3 * i + r] += w * (m[o + r] * A[3 * i] + m[o + 4 + r] * A[3 * i + 1] + m[o + 8 + r] * A[3 * i + 2] + m[o + 12 + r]); d[3 * i + r] += w * (m[o + r] * F[3 * i] + m[o + 4 + r] * F[3 * i + 1] + m[o + 8 + r] * F[3 * i + 2]); } } return { P: p, N: d }; };
    // (Its eye is seen from before it: from the side its hood is in the way.)
    const lids = carried(it.figure.lids); return { ...it, stand, lids: true, bones: AT.map((p, i) => it.on(NAMES[i], p)), eye: { at: it.on('head', [EYE[0], FACE[1] + EYE[1], FACE[2] + EYE[2]]), r: 0.022, way: [0.28, 0.04, 1] }, places: { ...Object.fromEntries(['linen', 'skin', 'band', 'thread', 'clasp'].map((k) => [k, carried(it.figure[k])])), 'left lids': lids, 'right lids': lids, cloak: laid(0, FINE * (M - 1) + 1, FINE * (R - 1) + 1, 1, M, R), strips: laid(M * R, 7, 2 * (RAG - 1) + 1, RAGS.length, 3, RAG) } };
}

/** An act as judge/workwraith.js kept it, or (`it`) one just worked out: at(t) -> { threads: x, y, z, 1 each, bones, told }. */
export function played(home, name, it) {
    let { time, rate, N, steps } = it ?? JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')), Q, E, part = 1; if (it) { Q = it.P; E = it.E; } else { const raw = fs.readFileSync(`${home}/viewer/gone/${name}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); Q = new Int16Array(all, 0, 3 * N * steps); E = new Float32Array(all, Math.ceil(Q.byteLength / 4) * 4, EACH * steps); part = 1 / 8000; }
    const threads = new Float32Array(4 * N).fill(1), bones = new Float32Array(16 * AT.length), told = {};
    const laid = (o, u, p) => { for (let k = 0; k < N; k++) { const a = o + 3 * k, b = a + 3 * N; for (let e = 0; e < 3; e++) p[4 * k + e] = (Q[a + e] + (Q[b + e] - Q[a + e]) * u) * part; } };
    const each = (t) => { const f = Math.max(0, Math.min(steps - 1.001, t * rate)), i = Math.floor(f); return [i, f - i]; };
    return { time, steps, at(t) { const [i, u] = each(t), o = EACH * i; laid(3 * N * i, u, threads); for (let k = 0; k < bones.length; k++) bones[k] = E[o + k] + (E[o + EACH + k] - E[o + k]) * u; TELLS.forEach((n, k) => { const a = o + bones.length + k; told[n] = E[a] + (E[a + EACH] - E[a]) * u; }); return { threads, bones, told }; },
        /** Where a place on one of its bones is then. */
        on(t, bone, [x, y, z]) { const [i, u] = each(t), o = EACH * i + 16 * OF[bone], m = (k) => E[o + k] + (E[o + EACH + k] - E[o + k]) * u; return [0, 1, 2].map((r) => m(r) * x + m(4 + r) * y + m(8 + r) * z + m(12 + r)); } };
}
const none = () => ({ P: [], N: [], U: [], C: [], I: [] }), meshOf = (g) => new Mesh({ positions: Float32Array.from(g.P), normals: Float32Array.from(g.N), uvs: Float32Array.from(g.U), colors: Float32Array.from(g.C), indices: Uint32Array.from(g.I) });

export function wraith(scene, { bright = 20000, lamps = true } = {}) {
    const nodes = {}, thread = bro.kernel.createBuffer(16 * ALL), base = { color: [1, 1, 1], metallic: 0, roughness: 0.9 }, modules = { grain: read('lib/look/skins/common.bk'), linen: read('viewer/linen.bk') }, lit = { heart: [0, 0, 0, 0], left: [0, 0, 0, 0], right: [0, 0, 0, 0], light: [...LIGHT, THROUGH] };
    const add = (name, node, file, uniforms) => { node.setShader({ module: read(`viewer/${file}.bk`), file: `${file}.bk`, modules, uniforms: { ...lit, ...uniforms } }); node.frustumCulled = false; nodes[name] = node; return node; };
    // What is wound about nobody. (matrices: from where it was made to where it is now: nothing to undo first.)
    const made = figure(), skinned = (name, g, what, more) => add(name, scene.createSkinnedMesh({ name, mesh: new Mesh({ positions: g.P, normals: g.N, uvs: g.U, colors: g.C, indices: g.I }), skin: held(g.W, g.B), ...base, ...more }), 'shroud', { what: [what, 0, 0, 0], face: [0, 0, 0, 0], middle: [...FACE, 0] });
    skinned('linen', made.linen, 0, { twoSided: true, alphaCutoff: 0.5, alphaToCoverage: true }); skinned('band', made.band, 0, { twoSided: true, alphaCutoff: 0.5, alphaToCoverage: true }); skinned('clasp', made.clasp, 2);
    // (Its head casts none on itself: at so few to a face a shadow is drawn in stripes. How deep a hollow is, is in its colours.)
    skinned('skin', made.skin, 1, { castsShadow: false }); skinned('thread', made.thread, 5, { castsShadow: false });
    const covers = ['left lids', 'right lids'].map((name, i) => { const g = made.lids, half = g.I.length / 2; return add(name, scene.createMesh({ name, data: new Mesh({ positions: g.P.map((v, k) => v - (k % 3 ? FACE[k % 3] + EYE[k % 3] : EYE[0] * (k < g.P.length / 2 ? 1 : -1))), normals: g.N, uvs: g.U, colors: g.C, indices: g.I.slice(half * i, half * (i + 1)) }), ...base, castsShadow: false }), 'shroud', { what: [6, 0, 0, 0], face: [0, 0, 0, 0], middle: [...FACE, 0] }); });
    const cloak = sheet(FINE * (M - 1) + 1, FINE * (R - 1) + 1, [1, 1, 1, 1], none()), strips = none(); RAGS.forEach(({ long, wide }, q) => sheet(7, 2 * (RAG - 1) + 1, [long / 2, 5 * wide, (q * 0.6180339) % 1, (q + 0.5) / RAGS.length], strips));
    const cloth = (name, g, size, first) => { const n = add(name, scene.createMesh({ name, data: meshOf(g), ...base, twoSided: true, alphaCutoff: 0.5, alphaToCoverage: true }), 'cloak', { size, first }); n.setShaderBuffer('thread', thread); };
    cloth('cloak', cloak, [M, R, (R - 1) * STEP, 0], [0, HOOD, 0, 0]); cloth('strips', strips, [3, RAG, 1, 1], [M * R, HOOD, RAGS.length, 0]);
    // Its lights, and what they shed.
    const ball = (name, what) => { const n = add(name, scene.createMesh({ name, mesh: 'sphere', radius: 1, ...base, castsShadow: false }), 'shroud', { what: [what, 0, 0, 0], face: [0, 0, 0, 0], middle: [0, 0, 0, 0] }); return n; }, eyes = [ball('left eye', 3), ball('right eye', 3)], flame = ball('flame', 4);
    const heart = lamps && scene.createLight({ type: 'point', position: [0, 1, 0], color: LIGHT, intensity: 0, range: 5, castsShadow: true }), brow = lamps && scene.createLight({ type: 'point', position: [0, 1.6, 0], color: LIGHT, intensity: 0, range: 1.0, castsShadow: false }), cloths = ['linen', 'band', 'cloak', 'strips'].map((k) => nodes[k]);
    let pose = null; const on = (bone, [x, y, z]) => { const o = 16 * OF[bone]; return [0, 1, 2].map((r) => pose[o + r] * x + pose[o + 4 + r] * y + pose[o + 8 + r] * z + pose[o + 12 + r]); }, turned = (bone) => { const o = 16 * OF[bone], m = (r, c) => pose[o + 4 * c + r], W = Math.sqrt(Math.max(1e-6, 1 + m(0, 0) + m(1, 1) + m(2, 2))) / 2; return [(m(2, 1) - m(1, 2)) / (4 * W), (m(0, 2) - m(2, 0)) / (4 * W), (m(1, 0) - m(0, 1)) / (4 * W), W]; };
    return { nodes, bones: AT.length, figure: made, sheets: { cloak, strips }, count: Object.values(made).reduce((s, g) => s + g.P.length / 3, 0) + (cloak.P.length + strips.P.length) / 3, on,
        pose(m) { pose = m; for (const k of ['linen', 'band', 'skin', 'thread', 'clasp']) nodes[k].setSkinningMatrices(m); },
        cloth(x) { thread.write(x); },
        feel({ glow, lidl, lidr, slant, heart: warm, breath }, t, way = [0, 0]) {
            // (A flame is never still; what is behind its eyes is the same fire, a little later.)
            const flick = 1 + 0.09 * Math.sin(11.3 * t) * Math.sin(3.1 * t + 1) + 0.05 * Math.sin(23 * t + 2) + 0.06 * Math.max(-1, Math.min(1, -breath)), late = 1 + 0.09 * Math.sin(11.3 * t - 1) * Math.sin(3.1 * t + 0.7) + 0.05 * Math.sin(23 * t), g = Math.max(0, glow) * late, w = Math.max(0, warm) * flick, lids = [lidl, lidr], at = [1, -1].map((s) => on('head', [EYE[0] * s, FACE[1] + EYE[1], FACE[2] + EYE[2]])), from = on('chest', HEART);
            const seen = lids.map((l) => g * Math.max(0.25, 1 - 0.75 * Math.max(0, l) ** 2)), told = { heart: [from[0], from[1] + 0.012, from[2], 0.024 * bright * w], left: [...at[0], 0.0042 * bright * seen[0]], right: [...at[1], 0.0042 * bright * seen[1]] };
            for (const n of cloths) for (const [k, v] of Object.entries(told)) n.setShaderUniform(k, v);
            const q = turned('head'), ways = [[1, 0, 0], [0, 1, 0]].map((v) => { const o = 16 * OF.head; return [...[0, 1, 2].map((r) => pose[o + r] * v[0] + pose[o + 4 + r] * v[1]), 0]; });
            for (const n of [nodes.skin, ...covers]) { n.setShaderUniform('face', [lidl, lidr, slant, breath]); n.setShaderUniform('middle', [...FACE, t]); } nodes.skin.setShaderUniform('what', [1, bright * g, bright * w, 0]);
            // (An eye is never quite still either: it goes from one small thing to the next.)
            const n = Math.floor(1.4 * t), since = Math.min(1, (1.4 * t - n) / 0.05), leap = (k) => { const v = Math.sin(127.1 * k + 3.3) * 43758.5; return v - Math.floor(v) - 0.5; }, gaze = [0, 40].map((o) => leap(n - 1 + o) + (leap(n + o) - leap(n - 1 + o)) * since);
            eyes.forEach((e, i) => { e.setPosition(...at[i]); e.setRotation(...q); e.setScale(BALL[3], BALL[3], BALL[3]); e.setShaderUniform('what', [3, bright * g, 0.10 * gaze[0], 0.06 * gaze[1]]); e.setShaderUniform('middle', [0, 0, 0, t]); e.setShaderUniform('left', ways[0]); e.setShaderUniform('right', ways[1]); });
            covers.forEach((e, i) => { e.setPosition(...at[i]); e.setRotation(...q); e.setShaderUniform('what', [6, bright * g, 0, 0]); });
            flame.setPosition(...from); flame.setScale(0.0125, 0.031, 0.0125); flame.setShaderUniform('what', [4, 0.7 * bright * w, 1.6 * way[0] + 0.25 * Math.sin(5.3 * t) * Math.sin(1.7 * t), 1.6 * way[1] + 0.2 * Math.sin(6.1 * t + 1)]); flame.visible = w > 0.01;
            if (!lamps) return; heart.setPosition(from[0], from[1] + 0.014, from[2]); heart.intensity = 0.11 * bright * w; /* (Its face is what is seen first: what comes up out of its collar falls on it from below, and a little from one side.) */ brow.setPosition(...on('head', [0.045, FACE[1] - 0.105, FACE[2] + 0.13])); brow.intensity = 0.012 * bright * (0.35 * w + 0.35 * (seen[0] + seen[1]));
        },
        destroy() { for (const n of Object.values(nodes)) n.destroy(); if (lamps) { heart.destroy(); brow.destroy(); } thread.destroy?.(); } };
}
