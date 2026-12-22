// Finds where a creature's skin goes through itself in an act: which parts, when, how deep, how much of it.
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/judgeskin.js -- <home> <act, as judge/judgecourse.js kept it> [moments a second] [from] [to] [other ways its wing's bones point shut, as JSON: { arm: [...], fingers: [...] }]
// It looks so many times a second, and besides at the moments when any bone turns quickest, and just after them.
// (Its skin is carried by its bones as lib/look/carry.bk's first step does; its muscles and its fur are not looked at.)
import { curve } from "../motion/skinned.js";
const fs = require('fs'), PER = 24, WIDE = 0.6, [home, name, often = '3', from = '0', to = '1e9'] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`);
const read = (p) => { const r = fs.readFileSync(p); return r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength); }, json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const who = name.split('_')[0], W = json(`${home}/viewer/worn/${who}.json`), raw = read(`${home}/viewer/worn/${who}.bin`), L = {}; { let at = 0; for (const [k, [kind, n]] of Object.entries(W.lists)) { L[k] = new ({ Float32Array, Uint32Array })[kind](raw, at, n); at += 4 * n; } }
const G = json(`${home}/viewer/gone/${name}.json`), all = new Float32Array(read(`${home}/viewer/gone/${name}.bin`)), nb = G.names.length, n = W.count, I = L.triangles;
// --- its bones' rows, and its chains' samples' (lib/look/furred.js's) ---
const quat = (m, o) => { const a = m[o], b = m[o + 1], c = m[o + 2], d = m[o + 4], e = m[o + 5], f = m[o + 6], g = m[o + 8], h = m[o + 9], i = m[o + 10], t = a + e + i; if (t > 0) { const s = 2 * Math.sqrt(t + 1); return [(f - h) / s, (g - c) / s, (b - d) / s, s / 4]; } if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); return [s / 4, (d + b) / s, (g + c) / s, (f - h) / s]; } if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); return [(d + b) / s, s / 4, (h + f) / s, (g - c) / s]; } const s = 2 * Math.sqrt(1 + i - a - e); return [(g + c) / s, (h + f) / s, s / 4, (b - d) / s]; };
const rows = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], turned = (m, v) => [0, 3, 6].map((k) => m[k] * v[0] + m[k + 1] * v[1] + m[k + 2] * v[2]);
const chainOf = new Int8Array(nb).fill(-1); W.chains.forEach((c, k) => { for (const b of c.bones) if (W.bones[b][0] !== 'head') chainOf[b] = k; });
const p = new Float32Array(3 * n), N = new Float32Array(3 * n);
// (It stops itself at MOST bytes of memory: several of these run at once, on a machine that is in use.)
const MOST = 6e9; let held = 0;
function carry(at) {
    const now = perf.stats().processBytes; held = Math.max(held, now); if (now > MOST) say(`memory ${(now / 1e9).toFixed(2)} GB`); if (now > MOST) throw new Error('error: more memory than it may have');
    const M = W.bones.map(([, r], b) => { const m = at.subarray(16 * b, 16 * b + 16), q = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]], c = turned(q, r); return [...q, m[12] - c[0], m[13] - c[1], m[14] - c[2]]; }), S = W.chains.map((c) => curve(c, at));
    for (let i = 0; i < n; i++) {
        const a = L.place[4 * i], b = L.place[4 * i + 1], c = L.place[4 * i + 2]; let x = 0, y = 0, z = 0, sum = 0;
        const put = (m, g) => { x += g * (m[0] * a + m[1] * b + m[2] * c + m[9]); y += g * (m[3] * a + m[4] * b + m[5] * c + m[10]); z += g * (m[6] * a + m[7] * b + m[8] * c + m[11]); };
        for (let k = 0; k < 4; k++) { const g = L.weight[4 * i + k]; if (!g) continue; sum += g; const o = L.bone[4 * i + k], h = chainOf[o]; if (h < 0) put(M[o], g); else { const f = L.along[4 * i + h] * PER, u = Math.max(0, Math.min(S[h].length - 2, Math.floor(f))), t = f - u; put(S[h][u], g * (1 - t)); put(S[h][u + 1], g * t); } }
        p[3 * i] = x / sum; p[3 * i + 1] = y / sum; p[3 * i + 2] = z / sum;
    }
    N.fill(0); for (let t = 0; t < I.length; t += 3) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const o of [a, b, c]) { N[o] += x; N[o + 1] += y; N[o + 2] += z; } }
    for (let o = 0; o < 3 * n; o += 3) { const l = Math.hypot(N[o], N[o + 1], N[o + 2]) || 1; N[o] /= l; N[o + 1] /= l; N[o + 2] /= l; }
}
// --- places behind the skin of another part of it, near that skin: gone through ---
let edge = 0; for (let t = 0; t < 3000; t += 3) edge += Math.hypot(...[0, 1, 2].map((a) => L.place[4 * I[t] + a] - L.place[4 * I[t + 1] + a])) / 1000;
const R = 3.5 * edge, most = Number(to), hits = new Map(), head = new Int32Array(1 << 19), next = new Int32Array(n), key = (x, y, z) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (head.length - 1), part = (i) => W.bones[L.bone[4 * i]][0], t0 = Date.now(); let looked = 0, worst = [0, 0];
// (`ways`, JSON: { fore or hind: [[upper, lower, out, foot]...] }: instead of the act, its legs held so at the moment `from`, each way in turn: how far each part is swung forward of straight down its trunk, and the whole of it outward, rad. What goes through what then, its legs only; and where its foot is from its hip, [out, up, ahead], as `air` takes it.)
const ways = bro.app.argv[6] ? JSON.parse(bro.app.argv[6]) : null, held1 = ways && Object.entries(ways).map(([k, list]) => ({ fore: k === 'fore' ? 1 : 0, list }))[0];
function swung(at, [upper, lower, out, foot], fore) {
    const m = Float32Array.from(at), of = (name) => W.bones.findIndex(([b]) => b === name), root = 16 * of(fore ? 'chest' : 'pelvis'), X = [0, 1, 2].map((k) => at[root + k]), Y = [0, 1, 2].map((k) => at[root + 4 + k]), Z = [0, 1, 2].map((k) => at[root + 8 + k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], from = [];
    const turn = (bones, about, by) => { const p = [...m.subarray(16 * bones[0] + 12, 16 * bones[0] + 15)], c = Math.cos(by), s = Math.sin(by), r = (v) => { const d = dot(v, about) * (1 - c), [x, y, z] = about; return [v[0] * c + (y * v[2] - z * v[1]) * s + x * d, v[1] * c + (z * v[0] - x * v[2]) * s + y * d, v[2] * c + (x * v[1] - y * v[0]) * s + z * d]; }; for (const b of bones) for (const o of [0, 4, 8, 12]) { const v = r([0, 1, 2].map((k) => m[16 * b + o + k] - (o === 12 ? p[k] : 0))); for (let k = 0; k < 3; k++) m[16 * b + o + k] = v[k] + (o === 12 ? p[k] : 0); } };
    for (const leg of [fore, fore + 2]) {
        const b = [0, 1, 2, 3].map((k) => of(`leg${leg}.${k}`)), side = leg < 2 ? 1 : -1, way = (i) => { const d = [0, 1, 2].map((k) => m[16 * b[i + 1] + 12 + k] - m[16 * b[i] + 12 + k]); return Math.atan2(dot(d, Z), -dot(d, Y)); };
        for (const [i, to] of [upper, lower, foot].entries()) if (to !== undefined) turn(b.slice(i), X, way(i) - to);
        if (out) turn(b, Z, side * out); if (side > 0) { from.push(...[0, 1, 2].map(way)); const d = [0, 1, 2].map((k) => m[16 * b[3] + 12 + k] - m[16 * b[0] + 12 + k]); from.push(dot(d, X), dot(d, Y), dot(d, Z)); }
    }
    return [m, from];
}
/** Where a bone turns quickest against the one it goes on from, and a little after, when it has got there: a mouth that is thrown open is open for less than lies between two even moments. Each bone's own two quickest, or a mouth would be passed over for ears that flick. A sixth of a second apart at least. */
const GOT = 0.12;
function quick(a, b) {
    const up = W.bones.map(([, p], i) => { let best = -1, near = 9e9; for (let k = 0; k < i; k++) { const d = Math.hypot(...p.map((v, e) => v - W.bones[k][1][e])); if (d < near) { near = d; best = k; } } return best; }), STEP = Math.max(1, Math.round(G.rate / 30)), all_ = [];
    /** How bone i stands to bone k at step s, by rows of nine. */
    const to = (s, i, k) => { const m = G.wide * s + 16 * i, n = G.wide * s + 16 * k, o = []; for (let c = 0; c < 3; c++) for (let d = 0; d < 3; d++) { let v = 0; for (let e = 0; e < 3; e++) v += all[m + 4 * c + e] * all[n + 4 * d + e]; o.push(v); } return o; };
    const taken = [];
    for (let i = 0; i < nb; i++) { if (up[i] < 0) continue; let then = null; all_.length = 0; for (let s = Math.max(0, Math.round(a * G.rate)); s <= Math.min(G.steps - 1, b * G.rate); s += STEP) { const now = to(s, i, up[i]); if (then) all_.push([Math.acos(Math.max(-1, Math.min(1, (now.reduce((q, v, e) => q + v * then[e], 0) - 1) / 2))), s / G.rate]); then = now; }
        const mine = []; for (const [turn, t] of all_.sort((p, q) => q[0] - p[0])) { if (mine.length >= 2 || turn < 0.03) break; if (mine.every((v) => Math.abs(v - t) >= 0.5)) mine.push(t); } for (const t of mine) if (taken.every((v) => Math.abs(v - t) >= 1 / 6)) taken.push(t); }
    return taken.flatMap((t) => [t, t + GOT]).filter((t) => t <= b);
}
const until = Math.min(most, G.time), times = []; if (ways) held1.list.forEach((_, w) => times.push(Number(from) + 1e-6 * w)); else { for (let t = Number(from); t <= until; t += 1 / Number(often)) times.push(t); times.push(...quick(Number(from), until)); times.sort((a, b) => a - b); }
for (const [w, t] of times.entries()) {
    const s = Math.min(G.steps - 1, Math.round(t * G.rate)); let now = all.subarray(G.wide * s, G.wide * s + 16 * nb), foot; if (ways) [now, foot] = swung(now, held1.list[w], held1.fore); carry(now); looked++; head.fill(-1); let through = 0; const c = (v) => Math.floor(v / R);
    for (let i = 0; i < n; i++) if (L.place[4 * i + 3]) { const k = key(c(p[3 * i]), c(p[3 * i + 1]), c(p[3 * i + 2])); next[i] = head[k]; head[k] = i; }
    for (let i = 0; i < n; i += 3) if (L.place[4 * i + 3]) {
        const o = 3 * i, x = p[o], y = p[o + 1], z = p[o + 2], cx = c(x), cy = c(y), cz = c(z); let best = R * R, by = -1;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (let j = head[key(cx + a, cy + b, cz + d)]; j >= 0; j = next[j]) { const q = 3 * j, f = (p[q] - x) ** 2 + (p[q + 1] - y) ** 2 + (p[q + 2] - z) ** 2; if (f < best && N[q] * N[o] + N[q + 1] * N[o + 1] + N[q + 2] * N[o + 2] < -0.2 && (L.place[4 * j] - L.place[4 * i]) ** 2 + (L.place[4 * j + 1] - L.place[4 * i + 1]) ** 2 + (L.place[4 * j + 2] - L.place[4 * i + 2]) ** 2 > Math.max(64 * edge * edge, 6 * f)) { best = f; by = j; } }
        if (by < 0) continue; const q = 3 * by, deep = -((x - p[q]) * N[q] + (y - p[q + 1]) * N[q + 1] + (z - p[q + 2]) * N[q + 2]); if (deep < 0.5 * edge) continue;
        through++; const pair = [part(i), part(by)].sort().join(' and '), h = hits.get(pair) ?? { most: 0, at: 0, now: 0, t: -1, seen: 0 }; if (h.t !== t) { h.t = t; h.now = 0; h.seen++; } h.now += 3; if (h.now > h.most) { h.most = h.now; h.at = t; } hits.set(pair, h);
    }
    if (through > worst[0]) worst = [through, t];
    if (ways) { const cm = (k) => Math.round(k * edge * edge * 1e4), legs = [...hits].filter(([k, h]) => h.t === t && k.includes(`leg${held1.fore}.`) | k.includes(`leg${held1.fore + 2}.`)).sort((a, b) => b[1].now - a[1].now); say(`${JSON.stringify(held1.list[w])} held ${foot.slice(0, 3).map((v) => v.toFixed(2)).join(' ')}, foot ${foot.slice(3).map((v) => v.toFixed(2)).join(' ')}:${cm(legs.reduce((s, [, h]) => s + h.now, 0))} cm2: ${legs.slice(0, 5).map(([k, h]) => `${k} ${cm(h.now)}`).join(', ')}`); }
}
if (ways) bro.app.quit?.();
// (How much: square centimetres of skin, each place being about an edge square.)
const cm = (k) => k * edge * edge * 1e4; say(`${name}: ${looked} moments of ${n} places ${(1000 * edge).toFixed(1)} mm apart in ${Date.now() - t0} ms; most through itself at ${worst[1].toFixed(2)}: ${cm(3 * worst[0]).toFixed(0)} cm2`);
for (const [k, h] of [...hits].sort((a, b) => b[1].most - a[1].most).slice(0, 14)) if (cm(h.most) > 2) say(`  ${k}: ${cm(h.most).toFixed(0)} cm2 at ${h.at.toFixed(2)}, in ${h.seen} of ${looked}`);
say(`${name}: held ${(held / 1e9).toFixed(2)} GB at most, ${(perf.stats().bronze.heapCommittedBytes / 1e9).toFixed(2)} GB of it the script's, after ${perf.stats().bronze.gcCollections} collections`);
// --- and its wings through the rest of it: how far in, where, for how long (they are worked out as lib/look/wings.js does) ---
// (Every act keeps how wings would be held; only these have any. A new one with skin wings is named here, and in lib/look/furred.js's WINGS.)
if (G.wings && ['dragon', 'sprite', 'glider', 'shear'].includes(who)) {
    const { winged } = await import('../lib/look/wing.js'), spec = await import('../lib/look/wingspecs.js'), tried = bro.app.argv[5] ? JSON.parse(bro.app.argv[5]) : {}, made = { dragon: spec.DRAGON_WING, sprite: spec.SPRITE_WING, glider: (await import('../lib/look/wing.js')).GLIDER_WING, shear: spec.SHEAR_WING }[who], as = (k) => made[k].map((b, i) => (tried[k]?.[i] ? { ...b, shut: tried[k][i] } : b)), S = { ...made, arm: as('arm'), fingers: as('fingers') }, w = winged(S, W.bones.map(([name, at]) => ({ name, at }))), P = new Float32Array(3 * w.count), M = new Float32Array(3 * w.count), D = 0.16, deepest = new Map(), o = 16 * nb + G.legs + 4; let in_ = 0, of = 0;
    // (Not its arm's root, nor the skin by its flank, which are in it or fast to it.)
    const free = Array.from({ length: w.count }, (_, i) => { const [s, u, v] = w.uv[i]; return s < S.fingers.length ? u > 0.15 : s === S.fingers.length ? u > 0.15 && v < 0.6 : s > S.fingers.length + 2; });
    for (let t = Number(from); t <= Math.min(most, G.time); t += 1 / Number(often)) {
        const s = Math.min(G.steps - 1, Math.round(t * G.rate)), q = all.subarray(G.wide * s, G.wide * (s + 1)), [fold, up, sweep, twist, load] = q.subarray(o, o + 5); if (fold < 0.5) continue; of++; carry(q.subarray(0, 16 * nb)); head.fill(-1); const c = (v) => Math.floor(v / D); let any = false;
        for (let i = 0; i < n; i += 4) if (L.place[4 * i + 3]) { const k = key(c(p[3 * i]), c(p[3 * i + 1]), c(p[3 * i + 2])); next[i] = head[k]; head[k] = i; }
        for (const side of [1, -1]) { w.draw(q, side, { fold, up, sweep, twist, load, time: t }, P, M, 0); for (let i = 0; i < w.count; i += 2) if (free[i]) {
            const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; let best = D * D, by = -1;
            for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (let j = head[key(c(x) + a, c(y) + b, c(z) + d)]; j >= 0; j = next[j]) { const f = (p[3 * j] - x) ** 2 + (p[3 * j + 1] - y) ** 2 + (p[3 * j + 2] - z) ** 2; if (f < best) { best = f; by = j; } }
            if (by < 0) continue; const deep = -((x - p[3 * by]) * N[3 * by] + (y - p[3 * by + 1]) * N[3 * by + 1] + (z - p[3 * by + 2]) * N[3 * by + 2]); if (deep < 0.01) continue; any = true; const k = part(by), h = deepest.get(k); if (!h || deep > h[0]) deepest.set(k, [deep, t, w.uv[i]]);
        } }
        in_ += any;
    }
    say(`its wings, folded, go into it in ${in_} of ${of} moments`); for (const [k, [d, t, uv]] of [...deepest].sort((a, b) => b[1][0] - a[1][0])) say(`  ${k}: ${(100 * d).toFixed(1)} cm deep at ${t.toFixed(2)} (sheet ${uv[0]}, ${uv[1].toFixed(2)} along, ${uv[2].toFixed(2)} across)`);
}
