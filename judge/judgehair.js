// Does long hair hang? For each creature of an act that wears strands: the hair that stands up against what pulls it, the hair that has gone over with a fold of its skin, and the hair that goes in through its skin; on which bone, when, about where.
//   bro-headless viewer/bare judge/judgehair.js -- <home> <act, as it was kept: twain_wades> [moments a second, 10] [from (s)] [to (s)] [was: its hair as it was made, only carried, with no weight of its own]     (tools/judgehair.sh)
// The act is gone through sixty times a second, as it is played, for hair swings. Its hairs are placed by the GPU program that draws them (lib/look/hang.bk), and a few thousand of the long ones are looked at.
// What it should do is worked out here apart from that, from the bones alone: a hair lies between the way it was combed, as its bone has turned that, and the way it is pulled: down, less how what it grows on speeds up, and the air.
// How much is a share of the long hair in a patch of it, a hand's breadth across, by its length. Hair that was made to stand up (as it stands at rest) is not held against it.
import { gone } from "../viewer/gone.js";
import { live } from "../lib/look/furred.js";
import { LIMP } from "../lib/look/strands.js";
import { whoActs } from "../acts/load.js";
const fs = require('fs'), [home, act, often = '10', from = '0', to = '1e9', as] = scriptArgs, scene = document.querySelector('canvas').getContext('scene'), say = (s) => console.log(`HAIR ${s}`), json = (p) => JSON.parse(fs.readFileSync(p, 'utf8')), LOOK = `${home}/lib/look`;
// (Up to these shares of a bone's long hair nothing is seen; how they were come by: film/reports/twain.md's pictures, one by one.)
const MOST = { up: 0.4, over: 0.4, in: 0.4 }, STANDS = 0.35, OVER = 60, EACH = 40, LONG = (LIMP[0] + LIMP[1]) / 2 /* (m: how long a hair is that has to hang) */, PATCH = 0.09, FEW = 12;
const KERNEL = `
import hang;
@kernel @grid(1)
fn k_hairs(g: grid<1>, roots: read_store<vec4<f32>, 1>, shape: read_store<vec4<f32>, 1>, drawn: read_store<vec4<f32>, 1>, turns: read_store<vec4<f32>, 1>, sway: read_store<vec4<f32>, 1>, down: vec3<f32>, limp: vec4<f32>, out: write_store<vec4<f32>, 1>) {
    let h = g.x();
    let r = roots[3 * h];
    let q = roots[3 * h + 1];
    let i = r.x as i32;
    let j = r.y as i32;
    let k = r.z as i32;
    let z = 1.0 - r.w - q.x;
    let a = drawn[3 * i].xyz;
    let b = drawn[3 * j].xyz;
    let foot = a * z + b * r.w + drawn[3 * k].xyz * q.x;
    let n = normalize(drawn[3 * i + 1].xyz * z + drawn[3 * j + 1].xyz * r.w + drawn[3 * k + 1].xyz * q.x);
    let long = shape[4 * h].w;
    var soft = 0.0;
    var gr: hang::Ground;
    if (limp.y > 0.0) {
        soft = smoothstep(limp.x, limp.y, long);
        gr = hang::ground(n, b - a, turns[i], roots[3 * h + 2], soft);
    } else {
        gr.n = n;
        let e0 = (b - a) - n * dot(b - a, n);
        gr.e = e0 / max(length(e0), 1e-9);
    }
    let across = cross(gr.n, gr.e);
    let pull = sway[i].xyz * z + sway[j].xyz * r.w + sway[k].xyz * q.x;
    out[5 * h] = vec4<f32>(foot, 0.0);
    for (var u = 1; u < 4; u += 1) {
        let s = shape[4 * h + u];
        let off = gr.n * s.x + gr.e * s.y + across * s.z;
        let is = hang::hung(off, gr.n, s.w, gr, turns[i], down, pull * (0.65 + 0.7 * q.y), soft, q.z, sway[i].w);
        out[5 * h + u] = vec4<f32>(foot + is.off, 0.0);
    }
    out[5 * h + 4] = vec4<f32>(n, 0.0);
}`;
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
/** Every act that is shown with this one: a body and its heads. */
function shown() {
    const who = whoActs(act), all = (fs.existsSync(`${home}/creatures/${who}/creature.jsonc`) ? [who] : []).concat(fs.readdirSync(`${home}/creatures`)).map((n) => `${home}/creatures/${n}/creature.jsonc`).filter((f) => fs.existsSync(f));
    for (const f of all) { const text = fs.readFileSync(f, 'utf8'); if (!text.includes(`"${act}"`)) continue; for (const m of text.matchAll(/\[\s*("[a-z0-9_]+"\s*(?:,\s*"[a-z0-9_]+"\s*)*)\]/g)) { const list = m[1].match(/[a-z0-9_]+/g).filter((a) => a.includes('_')); /* (an act's name has one; what kind of scene it is in has not) */ if (list.includes(act)) return list; } }
    return [act];
}
let wrong = 0, judged = 0;
function judge(name) {
    if (!fs.existsSync(`${home}/viewer/gone/${name}.json`)) { wrong++; return say(`FAIL ${name}: it was not judged: it is not kept (tools/judge_all.sh ${name})`); }
    const T0 = Date.now(), it = gone(scene, home, name, { judged: true }), me = [...live].at(-1), { fur, limber, has, bones, drawn } = me;
    if (!fur) { say(`${name}: nothing to judge: no strands grow on ${me.name} (its coat, if it has one, is of shells, or its own look.js's)`); return it.destroy(); }
    const { roots, shape, sizes, along } = fur.told, N = roots.length / 12, long = (h) => sizes[16 * h + 1], picked = []; let longs = 0;
    // (So many of each patch, or a tail or a beard would be one or two among a flank's thousands.)
    const holds = (h) => { const v = 4 * roots[12 * h]; let b = 0; for (let k = 1; k < 4; k++) if (has.weight[v + k] > has.weight[v + b]) b = k; return has.bone[v + b]; }, near = new Map();
    for (let h = 0; h < N; h++) if (long(h) > LONG && roots[12 * h + 7] < 1.5 && roots[12 * h] < has.place.length / 4) { longs++; const v = 4 * roots[12 * h], key = `${holds(h)},${Math.round(has.place[v] / PATCH)},${Math.round(has.place[v + 1] / PATCH)},${Math.round(has.place[v + 2] / PATCH)}`, l = near.get(key); if (l) l.push(h); else near.set(key, [h]); }
    for (const l of near.values()) { const each = Math.max(1, l.length / EACH); for (let k = 0; k < l.length; k += each) picked.push(l[Math.floor(k)]); }
    if (!longs) { say(`${name}: nothing to judge: no hair of ${me.name} is long enough to hang (over ${(100 * (LONG)).toFixed(1)} cm)`); return it.destroy(); }
    const m = picked.length, R = new Float32Array(12 * m), S = new Float32Array(16 * m), L = new Float32Array(m), on = new Int32Array(m), combed = new Float32Array(3 * m);
    picked.forEach((h, i) => {
        R.set(roots.subarray(12 * h, 12 * h + 12), 12 * i); L[i] = long(h); for (let u = 0; u < 4; u++) { const o = 3 * (8 * h + 2 * u); S.set([shape[o], shape[o + 1], shape[o + 2], u ? along[4 * (8 * h + 2 * u) + 3] : L[i]], 16 * i + 4 * u); }
        on[i] = holds(h);
    });
    const mod = bro.kernel.compile(KERNEL, { file: 'judgehair', modules: { hang: fs.readFileSync(`${LOOK}/hang.bk`, 'utf8') } }), buffer = (a) => bro.kernel.createBuffer(a), G = { roots: buffer(R), shape: buffer(S), out: buffer(80 * m) }, D = new Float32Array(20 * m), n = has.place.length / 4, still = { turns: null, sway: buffer(new Float32Array(4 * n)) };
    { const t = new Float32Array(4 * n); for (let i = 3; i < 4 * n; i += 4) t[i] = 1; still.turns = buffer(t); }
    const old = as === 'was' || !limber, down = [0, -1, 0]; if (!limber && as !== 'was') say(`${name}: ${me.name}'s hair is not hung (none is long enough): it is judged as it is carried`);
    const place = () => { mod.kernel('k_hairs').dispatch(m, G.roots, G.shape, drawn, old ? still.turns : limber.turns, old ? still.sway : limber.sway, down, old ? [0, 0, 0, 0] : fur.limp, G.out); G.out.read(D); };
    /** Its skin as it is drawn now: how deep in it a place is (m; less than 0, outside; one further than a cell from any of it is taken to be outside). */
    const CELL = 0.06, V = new Float32Array(12 * drawn.byteLength / 48 || 12 * n), heads = new Int32Array(65536), nexts = new Int32Array(n), spot = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & 65535;
    const skinned = () => {
        drawn.read(V); heads.fill(-1); for (let i = 0; i < n; i++) { if (has.eye[i] || has.place[4 * i + 3] < 0.5) continue; const c = spot(Math.floor(V[12 * i] / CELL), Math.floor(V[12 * i + 1] / CELL), Math.floor(V[12 * i + 2] / CELL)); nexts[i] = heads[c]; heads[c] = i; }
        return (x, y, z) => { const a = Math.floor(x / CELL), b = Math.floor(y / CELL), c = Math.floor(z / CELL); let near = CELL * CELL, best = -1; for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (let k = c - 1; k <= c + 1; k++) for (let v = heads[spot(i, j, k)]; v >= 0; v = nexts[v]) { const d = (V[12 * v] - x) ** 2 + (V[12 * v + 1] - y) ** 2 + (V[12 * v + 2] - z) ** 2; if (d < near) { near = d; best = 12 * v; } } return best < 0 ? -1 : (V[best] - x) * V[best + 4] + (V[best + 1] - y) * V[best + 5] + (V[best + 2] - z) * V[best + 6]; };
    };
    /** Bone b's turn and place at t, in the world. */
    const J = json(`${home}/viewer/gone/${name}.json`), raw = fs.readFileSync(`${home}/viewer/gone/${name}.bin`), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), nb = J.names.length, time = (J.steps - 1) / J.rate;
    const world = (t, b, p) => { const s = J.wide * Math.max(0, Math.min(J.steps - 1, Math.round(t * J.rate))), o = s + 16 * b, r = bones[b][1], q = [p[0] - r[0], p[1] - r[1], p[2] - r[2]], g = s + 16 * nb + J.legs, x = [0, 1, 2].map((k) => all[o + k] * q[0] + all[o + 4 + k] * q[1] + all[o + 8 + k] * q[2] + all[o + 12 + k]); const yaw = all[g + 3] || 0, c = Math.cos(yaw), i = Math.sin(yaw); return [all[g] + c * x[0] + i * x[2], x[1], all[g + 2] - i * x[0] + c * x[2]]; };
    const turn = (t, b, v) => { const s = J.wide * Math.max(0, Math.min(J.steps - 1, Math.round(t * J.rate))) + 16 * b; return unit([0, 1, 2].map((k) => all[s + k] * v[0] + all[s + 4 + k] * v[1] + all[s + 8 + k] * v[2])); };
    // As it stands: which way each was combed.
    const at = new Float32Array(16 * nb); bones.forEach(([, p], i) => { for (let e = 0; e < 4; e++) at[16 * i + 5 * e] = 1; at.set(p, 16 * i + 12); });
    it.stand(at); place(); const footAt = new Float32Array(3 * m), faces = new Float32Array(3 * m), rest = new Float32Array(m); for (let i = 0; i < m; i++) { const o = 20 * i; footAt.set(D.subarray(o, o + 3), 3 * i); faces.set(D.subarray(o + 16, o + 19), 3 * i); combed.set(unit([0, 1, 2].map((k) => D[o + 12 + k] - D[o + k])), 3 * i); rest[i] = combed[3 * i + 1]; }
    // Its long hair, by the patch it is in: a bone's, a hand's breadth each way as it was made. (A patch with but a few of those looked at is not judged: strays.)
    const patch = new Int32Array(m), patches = [], ids = new Map(); for (let i = 0; i < m; i++) { const key = `${on[i]},${[0, 1, 2].map((e) => Math.round(footAt[3 * i + e] / PATCH)).join()}`; let p = ids.get(key); if (p === undefined) { p = patches.length; ids.set(key, p); patches.push({ b: on[i], much: 0, count: 0, at: [0, 0, 0], up: 0, over: 0, in: 0 }); } patch[i] = p; const q = patches[p]; q.much += L[i]; q.count++; for (let e = 0; e < 3; e++) q.at[e] += footAt[3 * i + e]; }
    for (const q of patches) q.at = q.at.map((v) => v / q.count); const told = patches.filter((q) => q.count >= FEW), worst = new Map(), a = Math.max(0, Number(from)), z = Math.min(time - 0.02, Number(to)), every = Math.max(1, Math.round(60 / Number(often))); let looked = 0;
    for (let f = Math.max(0, Math.round(60 * a) - 30); f / 60 <= z; f++) {
        const t = f / 60; it.draw(t); if (t < a - 1e-6 || f % every) continue; place(); looked++; let skins = null; for (const q of patches) q.up = q.over = q.in = 0; const yaw = it.where(t)[3], c = Math.cos(-yaw), s = Math.sin(-yaw), local = (v) => [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]], pulls = new Map();
        for (let i = 0; i < m; i++) {
            const w = patches[patch[i]], b = w.b, o = 20 * i; if (w.count < FEW) continue;
            // (What pulls it: now, and a tenth and a fifth of a second ago, for it comes after. Each over a tenth of a second: it cannot follow what is quicker, and one that trembles ten times a second would be asked at the same end of its shake each time.)
            const cell = patch[i]; let P = pulls.get(cell); if (!P) { const p = w.at, H = 1 / 30; P = [0, 0.1, 0.2].map((late) => { const sum = [0, 0, 0]; for (let e = -3; e < 3; e++) { const [x, y, w] = [-H, 0, H].map((d) => world(t - late + e / 60 + d, b, p)); for (let k = 0; k < 3; k++) sum[k] += (k === 1 ? -9.8 : 0) - (x[k] - 2 * y[k] + w[k]) / (H * H) - 2 * (w[k] - x[k]) / (2 * H); } return unit(local(sum)); }); pulls.set(cell, P); }
            const tip = unit([D[o + 12] - D[o + 4], D[o + 13] - D[o + 5], D[o + 14] - D[o + 6]]), all_ = unit([D[o + 12] - D[o], D[o + 13] - D[o + 1], D[o + 14] - D[o + 2]]), as_ = turn(t, b, combed.subarray(3 * i, 3 * i + 3));
            if (rest[i] < STANDS && P.every((p) => dot(tip, p) < -STANDS)) w.up += L[i];
            // (How far it is from lying between the two: 0 on the way from one to the other, twice what it is off to a side of that.)
            // (One pulled into the skin it stands on cannot go there: it parts, to any side, along that. So it is held against its skin: as it lies there, the nearest to its pull that it can come is the way it has gone.)
            const face = turn(t, b, faces.subarray(3 * i, 3 * i + 3)), slid = (p) => { const k = dot(p, face); if (k > -0.35) return p; const s = dot(all_, face); return unit([0, 1, 2].map((e) => (all_[e] - s * face[e]) + Math.max(0, 1 + k) * p[e])); };
            if (P.every((p) => { const q = slid(p); return angle(all_, as_) + angle(all_, q) - angle(as_, q) > 2 * OVER / 57.3; })) w.over += L[i];
            // (One that goes below the skin it is rooted in may only be going round it, as over a neck: then the skin nearest its outer half says whether it is in. Where the skin itself has gone over, that is told by the other.)
            const out = [0, 1, 2].map((k) => D[o + 16 + k]); if (dot(out, face) > 0.3 && dot(out, [0, 1, 2].map((k) => D[o + 12 + k] - D[o + k])) < -0.15 * L[i]) { skins ??= skinned(); if (Math.max(skins(D[o + 8], D[o + 9], D[o + 10]), skins(D[o + 12], D[o + 13], D[o + 14])) > Math.max(0.01, 0.1 * L[i])) w.in += L[i]; }
        }
        const many = new Map(); for (const w of told) for (const k of ['up', 'over', 'in']) {
            const share = w[k] / w.much, key = `${k} ${w.b}`, e = worst.get(key) ?? { k, b: w.b, share: 0, t: 0, bad: 0, most: 0, mostAt: 0 }; worst.set(key, e); if (share > e.share) { e.share = share; e.t = t; e.at = w.at; } if (share > MOST[k]) many.set(key, (many.get(key) ?? 0) + 1);
        }
        for (const [key, c] of many) { const e = worst.get(key); e.bad++; if (c > e.most) { e.most = c; e.mostAt = t; } }
    }
    it.destroy(); for (const b of [G.roots, G.shape, G.out, still.turns, still.sway]) b.destroy();
    if (!looked) { wrong++; return say(`FAIL ${name}: it was not judged: no moment of it lies between ${from} and ${to} s (it is ${time.toFixed(1)} s long)`); }
    judged++; const WORDS = { up: 'stands up against its pull', over: 'has gone over with its skin', in: 'goes in through its skin' }, bad = [...worst.values()].filter((e) => e.share > MOST[e.k]).sort((x, y) => y.most - x.most);
    for (const e of bad.slice(0, 10)) say(`  ${name}: ${bones[e.b][0]}: ${(100 * e.share).toFixed(0)}% of a patch of long hair ${WORDS[e.k]} at ${e.t.toFixed(2)} s, about ${e.at.map((v) => v.toFixed(2)).join(' ')} as it was made; ${e.most} of its ${told.filter((q) => q.b === e.b).length} patches at once at ${e.mostAt.toFixed(2)} s; some in ${(e.bad / looked * 100).toFixed(0)}% of the moments`);
    const next = [...worst.values()].sort((x, y) => y.share / MOST[y.k] - x.share / MOST[x.k])[0]; if (!bad.length && next) say(`  ${name}: nearest: ${bones[next.b][0]}, ${(100 * next.share).toFixed(0)}% ${WORDS[next.k]} at ${next.t.toFixed(2)} s (${(100 * MOST[next.k]).toFixed(0)}% may)`);
    if (bad.length) wrong++; say(`${bad.length ? 'FAIL ' : ''}${name}: ${looked} moments, ${m} of ${longs} long hairs, ${((Date.now() - T0) / 1000).toFixed(1)} s: ${bad.length ? `${bad.length} faults` : 'PASSED'}`);
}
for (const name of shown()) judge(name);
say(wrong ? `${act}: ${wrong} FAILED` : judged ? `${act}: ALL PASSED` : `${act}: NOT JUDGED: nothing in it has long hair of strands`);
