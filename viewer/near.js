// Any creature gone round from near by, as it stands made; and what any spot of those pictures is.  tools/near.sh
//   bro-headless viewer/bare viewer/near.js -- <home> <out dir> tour <name> [stops with commas, or -] [nearer]
//   bro-headless viewer/bare viewer/near.js -- <home> <out dir> spot <name> <stop> <across, 0..100> <down, 0..100> [nearer]
// <name>: a worn skin, an insect, a bird, or one drawn its own way (creatures/<name>/look.js; standing.js's stood()); one of those that has a stands() also at a moment of an act: wraith@wraith_rises:18.5.
// A stop: whole, behind, head, face, side, chin, eye, half, shut, nose, nose_side, mouth, or any part of it by its bones' names (leg0, ear+, tail). A spot: per cent of that stop's picture, across and down.
import { stood, parts } from './standing.js';
const [home, out, what, name, ...rest] = scriptArgs, scene = document.querySelector('canvas').getContext('scene'), W = innerWidth, H = innerHeight, FOV = 24;
const sun = scene.createLight({ type: 'directional', direction: [-0.7, -0.6, -0.4], color: [1, 0.96, 0.9], intensity: 100000, castsShadow: true }); scene.setAtmosphere({ groundAlbedo: [0.3, 0.3, 0.3] }); scene.setExposure({ mode: 'fixed', ev: 14.3 }); scene.setMSAA(8);
// (What each picture is, written on it, and its edges marked in tenths.)
const label = document.body.appendChild(document.createElement('div')); label.style.cssText = 'position:fixed;left:14px;top:10px;font:600 26px sans-serif;color:#fff;background:#0009;padding:2px 10px;border-radius:5px'; const mark = document.body.appendChild(document.createElement('div')); mark.style.cssText = 'position:fixed;width:26px;height:26px;margin:-15px;border:2px solid #f0f;border-radius:50%;display:none';
for (let k = 1; k < 10; k++) for (const side of ['left', 'top']) { const d = document.body.appendChild(document.createElement('div')); d.style.cssText = `position:fixed;background:#fffa;${side === 'left' ? `left:${10 * k}%;bottom:0;width:1px;height:${k === 5 ? 16 : 8}px` : `top:${10 * k}%;right:0;height:1px;width:${k === 5 ? 16 : 8}px`}`; }
const began = Date.now(), it = await stood(scene, home, name, true), { box, of } = parts(it), all = box(() => true), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, HEAD = /^(head|jaw|crown\d*|snout|nose\d*|gumj?|brow[+-]|smile[+-])$/, has = (test) => { const on = it.names.map((b) => test.test(b)); return box((i) => on[it.bone[i]]); };
const trunk = has(/^(pelvis|loin|chest|belly|thorax|abdomen|body|trunk)$/) ?? all, head = has(HEAD) ?? all, big = Math.max(...all.size);
/** Each stop: [its name, what it looks at, from which way, how near, how it stands]. */
// (With what is on it, if anything is: a stag's antlers.)
const put = Object.values(it.worn ?? {}), full = put.length ? (() => { const [lo, hi] = [-1, 1].map((s) => [0, 1, 2].map((a) => s * Math.max(...[all, ...put].map((b) => s * (b.at[a] + s * b.size[a] / 2))))); return { at: lo.map((v, a) => (v + hi[a]) / 2), size: hi.map((v, a) => v - lo[a]), n: all.n }; })() : all;
const stops = [['whole', full, [0.8, 0.3, 0.75], 1], ['behind', full, [0.7, 0.55, -0.85], 1], ...Object.entries(it.worn ?? {}).map(([k, b]) => [k, b, [0.5, 0.15, 1], 1]), ['head', head, [0.75, 0.25, 0.8], 1], ['face', head, [0.02, 0.1, 1], 1], ['side', head, [1, 0.05, 0.05], 1], ['chin', head, [0.55, -0.6, 0.75], 1]];
if (it.eye) { const e = { at: it.eye.at, size: [2, 2, 2].map((v) => v * it.eye.r), n: 9 }, way = it.eye.way ?? [1, 0.12, 0.35]; stops.push(['eye', e, way, 0.24]); if (it.lids) stops.push(['half', e, way, 0.24, { lid: 0.5 }], ['shut', e, way, 0.24, { lid: 1 }]); }
{
    // (The foremost of its head: its nose, or its beak's root, from before it and from beside.)
    const on = it.names.map((b) => HEAD.test(b)), front = head.at[2] + 0.5 * head.size[2], tip = head === all ? null : box((i) => on[it.bone[i]] && it.P[3 * i + 2] > front - 0.17 * head.size[2]); if (tip && tip.n > 8) stops.push(['nose', tip, [0.25, 0.12, 1], 0.9], ['nose_side', tip, [1, 0.1, 0.5], 0.9]);
}
if (it.jaw) stops.push(['mouth', head, [0.6, -0.08, 0.9], 0.8, { jaw: 0.42 }]);
{
    // (Its flank, a hand's breadth of it: what its coat or hide is like.)
    const s = 0.16 * Math.max(trunk.size[1], trunk.size[2]); stops.push(['hide', { at: [trunk.at[0] + 0.5 * trunk.size[0], trunk.at[1] + 0.12 * trunk.size[1], trunk.at[2]], size: [0, s, s], n: 9 }, [1, 0.25, 0.3], 1]);
    for (const [stem, bones] of of) {
        if (/-/.test(stem) || (/R\w{0,3}$/.test(stem) && of.has(stem.replace(/R(?=\w{0,3}$)/, 'L'))) || HEAD.test(stem) || /^(pelvis|loin|chest|belly|lid|under)/.test(stem)) continue; const leg = /^leg(\d+)$/.exec(stem), b = box((i) => bones.includes(it.bone[i])); if (!b) continue;
        if (leg) {   // (Legs 0 and 1 are a four-legged one's left. Its foot apart from the rest of it.)
            if (leg[1] > 1) continue; const low = bones.at(-1), foot = box((i) => it.bone[i] === low || (bones.at(-2) === it.bone[i] && it.P[3 * i + 1] < it.rest(low)[1])); stops.push([stem, b, [1, 0.12, leg[1] === '1' ? 0.7 : 0.35], 1]); if (foot) stops.push([`foot${leg[1]}`, foot, [0.8, 0.35, 0.8], 0.9]); continue;
        }
        if (Math.max(...b.size) < 0.012 * big) continue; const off = b.at[0] - all.at[0], along = (b.at[2] - all.at[2]) / (0.5 * all.size[2] || 1);
        stops.push([stem, b, /^ear/.test(stem) ? [0.55, 0.1, 1] : [off > 0.1 * all.size[0] ? 1 : 0.8, 0.3, along < -0.4 ? -0.6 : 0.6], 1]);
    }
}
const byName = (s) => { const f = stops.find(([n]) => n === s); if (!f) throw new Error(`NEAR: ${name} has no stop "${s}": it has ${stops.map(([n]) => n).join(' ')}`); return f; };
let eye = [0, 0, 1];
const look = ([, b, way, near, how], nearer = 1) => {
    it.pose(how); const d = unit(way), X = unit([d[2], 0, -d[0]]), Y = [d[1] * X[2] - 0, d[2] * X[0] - d[0] * X[2], -d[1] * X[0]], T = Math.tan(FOV * Math.PI / 360), half = (A) => 0.5 * (Math.abs(A[0]) * b.size[0] + Math.abs(A[1]) * b.size[1] + Math.abs(A[2]) * b.size[2]);
    // (How far it really reaches across the picture and up it, by its own places; a thing with none, an eye, by its box.)
    const reach = (A) => { if (!b.of) return [-half(A), half(A)]; let lo = 9e9, hi = -9e9; for (const i of b.of) { const v = A[0] * (it.P[3 * i] - b.at[0]) + A[1] * (it.P[3 * i + 1] - b.at[1]) + A[2] * (it.P[3 * i + 2] - b.at[2]); if (v < lo) lo = v; if (v > hi) hi = v; } return [lo, hi]; }, [x0, x1] = reach(X), [y0, y1] = reach(Y);
    // (The whole of one that is long: far enough that the end toward the eye, which looks larger, is in it too.)
    let whole = 0; if (b === all && b.of) for (const i of b.of) { const at = (A) => A[0] * (it.P[3 * i] - b.at[0]) + A[1] * (it.P[3 * i + 1] - b.at[1]) + A[2] * (it.P[3 * i + 2] - b.at[2]); whole = Math.max(whole, 1.05 * Math.max(Math.abs(at(Y) - (y0 + y1) / 2), Math.abs(at(X) - (x0 + x1) / 2) * H / W) / T + at(d)); }
    const far = Math.max(1.1 * Math.max(y1 - y0, (x1 - x0) * H / W) / 2 / T + half(d) * 0.4, whole) / near / nearer, to = b.at.map((v, a) => v + X[a] * (x0 + x1) / 2 + Y[a] * (y0 + y1) / 2); eye = to.map((v, a) => v + far * d[a]);
    scene.setCamera({ eye, target: to, fov: FOV, near: 0.03 * far, far: 400 + 4 * far }); for (let i = 0; i < 3; i++) advanceTime(17); perf.settle(); return far;
};
let shot = 0; const keep = (text) => { label.textContent = text; screenshot(`${out}/n_${String(shot++).padStart(2, '0')}.png`); };
if (what === 'tour') {
    const [which = '-', nearer = '1'] = rest, go = which === '-' ? stops.slice(0, 40) : which.split(',').map(byName); for (const s of go) { look(s, Number(nearer)); keep(s[0]); }
    console.log(`NEAR ${name}: ${go.map(([s]) => s).join(' ')}; ${all.size.map((v) => v.toFixed(2)).join(' x ')} m, ${it.pieces.length} pieces, ${it.n} places; ${Date.now() - began} ms`);
} else {
    const [stop, px, py, nearer = '1'] = rest, x = W * Number(px) / 100, y = H * Number(py) / 100, s = byName(stop); look(s, Number(nearer)); mark.style.left = `${x}px`; mark.style.top = `${y}px`; mark.style.display = 'block';
    // What is along the way the eye looks there, by its shape: every face of it, near to far.
    const { origin, dir } = scene.unprojectLocal(x, y), { P, I, N, C } = it, hits = [];
    for (let t = 0; t < I.length; t += 3) {
        const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], q = [dir[1] * e2[2] - dir[2] * e2[1], dir[2] * e2[0] - dir[0] * e2[2], dir[0] * e2[1] - dir[1] * e2[0]], det = e1[0] * q[0] + e1[1] * q[1] + e1[2] * q[2]; if (Math.abs(det) < 1e-16) continue;
        const o = [origin[0] - P[a], origin[1] - P[a + 1], origin[2] - P[a + 2]], u = (o[0] * q[0] + o[1] * q[1] + o[2] * q[2]) / det; if (u < 0 || u > 1) continue; const r = [o[1] * e1[2] - o[2] * e1[1], o[2] * e1[0] - o[0] * e1[2], o[0] * e1[1] - o[1] * e1[0]], v = (dir[0] * r[0] + dir[1] * r[1] + dir[2] * r[2]) / det; if (v < 0 || u + v > 1) continue;
        const far = (e2[0] * r[0] + e2[1] * r[1] + e2[2] * r[2]) / det; if (far > 0 && !it.gone?.(it.bone[I[t]])) hits.push({ far, t, out: det > 0, v: [I[t], I[t + 1], I[t + 2]], k: [1 - u - v, u, v] });
    }
    hits.sort((a, b) => a.far - b.far); const mm = (v) => (1000 * v).toFixed(big < 0.3 ? 2 : 0);
    // What is drawn there: each thing it is drawn as left out in turn, to see which of them the picture there changes without.
    const here = () => { const g = getPixels(Math.round(x) - 2, Math.round(y) - 2, 5, 5).data, m = [0, 0, 0]; for (let i = 0; i < 100; i += 4) for (let a = 0; a < 3; a++) m[a] += g[i + a] / 25; return m; }, drawn = () => { advanceTime(17); perf.settle(); return here(); };
    label.style.visibility = mark.style.visibility = 'hidden'; const now = drawn(), views = {}; for (const v of ['albedo', 'normals', 'roughness']) { scene.setDebugView(v); views[v] = drawn(); } scene.setDebugView(null); sun.castsShadow = false; const bare = drawn(); sun.castsShadow = true;
    const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, sum = (c) => c.reduce((s, v) => s + linear(v), 0), shaded = 1 - sum(now) / Math.max(1e-6, sum(bare));
    const seen = it.nodes.filter((n) => n.visible !== false), own = []; for (const n of seen) { n.visible = false; const d = Math.hypot(...drawn().map((v, a) => v - now[a])); n.visible = true; if (d > 3) own.push([n, d]); } own.sort((a, b) => b[1] - a[1]);
    const title = (n, i) => n.name || `drawn ${i}`; label.style.visibility = mark.style.visibility = 'visible';
    const tone = (c) => c.map((v) => Math.round(v)).join(',');
    console.log(`SPOT ${name} ${stop} ${px},${py}: the picture is ${tone(now)}; its own colour ${tone(views.albedo)}, rough ${linear(views.roughness[0]).toFixed(2)}, facing ${views.normals.map((v) => (2 * linear(v) - 1).toFixed(2)).join(' ')}; ${shaded > 0.1 ? `in a shadow, which takes ${(100 * shaded).toFixed(0)}% of its light (${tone(bare)} without shadows)` : 'in no shadow'}`);
    console.log(`SPOT drawn by: ${own.map(([n, d]) => `${title(n, it.nodes.indexOf(n))} (${d.toFixed(0)} without it)`).join(', ') || 'nothing of it'}`);
    if (it.eye && it.lids) { const d = [0, 1, 2].map((a) => origin[a] - it.eye.at[a]), b = d[0] * dir[0] + d[1] * dir[1] + d[2] * dir[2], off = Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - b * b)) / it.eye.r; if (off < 6) console.log(`SPOT it passes ${off.toFixed(2)} of its eye's radii from the middle of its left eye (lids go out to ${(it.nodes.find((n) => n.name === 'lids') ? 'their `out`, creature.jsonc: 1.8 unless said' : 'where they were made')})`); }
    for (const h of hits.slice(0, 8)) { const g = it.pieces[it.piece[h.v[0]]], c = C && [0, 1, 2].map((a) => h.v.reduce((s, i, k) => s + h.k[k] * C[4 * i + a], 0)), p = [0, 1, 2].map((a) => h.v.reduce((s, i, k) => s + h.k[k] * P[3 * i + a], 0)); console.log(`SPOT ${mm(h.far - hits[0].far).padStart(5)} mm in: ${it.kind(h.v[0])}, piece ${it.piece[h.v[0]]} of ${it.pieces.length} (${g.places.length} places, ${g.size.map(mm).join(' x ')} mm about ${g.at.map((v) => v.toFixed(3)).join(' ')}), on ${it.names[it.bone[h.v[0]]]}, at ${p.map((v) => v.toFixed(3)).join(' ')}${h.out ? '' : ', its inner side'}${c ? `, made ${c.map((v) => v.toFixed(3)).join(' ')}` : ''}`); }
    // Taken apart: as it is, its colour, how it faces, how it shines; then without each of what is drawn there.
    keep(`${name} ${stop} ${px},${py}`); for (const [v, t] of [['albedo', 'its colour'], ['normals', 'how it faces'], ['roughness', 'how rough'], ['sky_visibility', 'how much sky it sees'], ['leaf', 'lit as a leaf'], ['cost', 'how often it is drawn']]) { scene.setDebugView(v); advanceTime(17); perf.settle(); keep(t); } scene.setDebugView(null); sun.castsShadow = false; advanceTime(17); perf.settle(); keep('with no shadows'); sun.castsShadow = true;
    for (const [n] of own.slice(0, 5)) { n.visible = false; advanceTime(17); perf.settle(); keep(`without its ${title(n, it.nodes.indexOf(n))}`); n.visible = true; }
}
console.log('NEAR done');
