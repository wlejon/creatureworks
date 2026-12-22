// Where a kept motion is strangest: measured part by part and moment by moment, and set against what every other kept act does.
//   read(home, act) -> M, a motion as bones, sixty moments a second (an act of viewer/gone/, or a gait of maps/gait/, gone through three times, or for two seconds)
//   strange(M, from, to) -> { finds: [{ what, part, bone, t, from, to, v, says }...], reach, ... } the strongest of each kind in that stretch; `v` is how strong, in its own measure
//   rarer(usual, find, animal) -> how many in a hundred five-second stretches of other creatures' acts have one as strong    (usual: film/motion_usual.json, judge/usual.js)
// What is measured, and what of it is said:
//   jolt     a joint that is not where the moments a twentieth of a second before and after it say, against how it goes round about then
//   slide    a foot that is down and slow, and goes over the ground all the same
//   hitch    nearly all of it slowing at once and going on at once: a stutter, a held picture
//   float    off the ground with every foot, and not falling as a thing falls
//   thud     the trunk stopped too short as it lands
//   still    a part that turns much less than such a part does when its legs do as much
//   step     a foot of a walk that lands out of its turn
const fs = require('fs'), HZ = 60, DEG = 57.2958;
export const FROM = 5;   /* s: how long a stretch is that others are counted by */
/** What kind of part a bone is: each is set against its own kind. */
export const kind = (n) => (/^leg/.test(n) ? 'leg' : /^(neck|head)/.test(n) ? 'neck' : /^(pelvis|loin|chest|belly)/.test(n) ? 'back' : /^(tail|trunk)/.test(n) ? 'tail' : /^(arm|elbow|wrist|hand|shoulder)/.test(n) ? 'arm' : 'small');
/** Its bones' names as anybody would say them. */
export const called = (n, body) => {
    const leg = /^leg(\d+)\.(\d)$/.exec(n); if (!leg) return n.replace(/\+$/, ' (left)').replace(/-$/, ' (right)'); const l = body?.legs?.[+leg[1]], two = body?.legs?.length === 2, j = (l?.fore ? ['shoulder', 'elbow', 'wrist', 'foot'] : ['hip', 'knee', 'hock', 'foot'])[+leg[2]];
    return body?.legs?.length > 4 ? `leg ${leg[1]} ${j}` : `${l ? (l.side > 0 ? 'left' : 'right') : ''} ${two ? '' : l?.fore ? 'fore ' : 'hind '}${j}`.replace(/ +/g, ' ').trim();
};
const quat = (R, o, P, p, out, k) => {   // (what R at o is against P at p, columns of 4; P null: against the world)
    const m = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let j = 0; j < 3; j++) { let l = 0; for (let i = 0; i < 3; i++) { const v = P ? P[p + 4 * i] * R[o + 4 * j] + P[p + 4 * i + 1] * R[o + 4 * j + 1] + P[p + 4 * i + 2] * R[o + 4 * j + 2] : R[o + 4 * j + i]; m[3 * i + j] = v; l += v * v; } l = Math.sqrt(l) || 1; for (let i = 0; i < 3; i++) m[3 * i + j] /= l; }   /* (a bone may be drawn in, thinner) */
    const r = (v) => Math.sqrt(Math.max(0, v)) / 2, g = (v) => (v < 0 ? -1 : 1), x = g(m[7] - m[5]) * r(1 + m[0] - m[4] - m[8]), y = g(m[2] - m[6]) * r(1 - m[0] + m[4] - m[8]), z = g(m[3] - m[1]) * r(1 - m[0] - m[4] + m[8]), w = r(1 + m[0] + m[4] + m[8]), l = Math.hypot(x, y, z, w) || 1; out[k] = x / l; out[k + 1] = y / l; out[k + 2] = z / l; out[k + 3] = w / l;
};
const sorted = (a) => Float64Array.from(a).sort(), at = (a, q) => (a.length ? a[Math.max(0, Math.min(a.length - 1, Math.round(q * (a.length - 1))))] : 0);

export function read(home, act) {
    const animal = act.split('_')[0], body = JSON.parse(fs.readFileSync(`${home}/maps/${animal}_body.json`, 'utf8')), text = (p) => JSON.parse(fs.readFileSync(p, 'utf8')); let G, A, wide, row, by, n, loops = false, legsAt = null;
    if (fs.existsSync(`${home}/viewer/gone/${act}.json`)) {
        G = text(`${home}/viewer/gone/${act}.json`); if (!G.names) throw new Error(`${act} has no bones`); const r = fs.readFileSync(`${home}/viewer/gone/${act}.bin`); A = new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)); wide = G.wide; const o = 16 * G.names.length + G.legs, step = G.rate / HZ;
        n = Math.floor((G.steps - 1) / step) + 1; row = (s) => wide * Math.round(s * step); by = (s) => [A[row(s) + o], A[row(s) + o + 2]];
    } else {
        G = text(`${home}/maps/gait/${act}.json`); loops = true; const N = G.steps.length, nb = G.names?.length ?? body.bones.length, rounds = Math.max(3, Math.ceil(2 / G.time)); wide = 16 * nb; A = new Float32Array(wide * N); G.steps.forEach((s, i) => A.set(s.at.slice(0, wide), wide * i)); n = Math.floor(rounds * G.time * HZ);
        // (Between two of its steps, some of each: the nearest one would be a stutter of our own.)
        const then = (s) => (s / HZ / G.time * N), B = new Float32Array(wide * n); for (let s = 0; s < n; s++) { const u = then(s), i = Math.floor(u), f = u - i, p = wide * (i % N), q = wide * ((i + 1) % N); for (let e = 0; e < wide; e++) B[s * wide + e] = A[p + e] * (1 - f) + A[q + e] * f; } A = B; row = (s) => wide * s; by = (s) => [0, G.long * then(s) / N];
        if (G.tips) legsAt = (s, l) => { const u = then(s), i = Math.floor(u), f = u - i, p = G.tips[i % N][l], q = G.tips[(i + 1) % N][l], b = by(s); return [0, 1, 2].map((e) => p[e] * (1 - f) + q[e] * f + (e === 2 ? b[1] : 0)); };
    }
    const names = G.names ?? body.bones.map((b) => b.name), nb = names.length, up = body.bones.map((b) => b.parent ?? -1), X = new Float32Array(3 * n * nb), Q = new Float32Array(4 * n * nb);
    for (let s = 0; s < n; s++) { const o = row(s), g = by(s); for (let b = 0; b < nb; b++) { const k = 3 * (s * nb + b); X[k] = A[o + 16 * b + 12] + g[0]; X[k + 1] = A[o + 16 * b + 13]; X[k + 2] = A[o + 16 * b + 14] + g[1]; quat(A, o + 16 * b, up[b] < 0 ? null : A, o + 16 * Math.max(0, up[b]), Q, 4 * (s * nb + b)); } }
    // (Its feet: the end of each, as its last bone carries it.)
    const feet = (body.legs ?? []).map((l, i) => { const b = l.bone + (l.joints ?? 4) - 1, r = body.bones[b].at, d = (l.tip ?? r).map((v, e) => v - r[e]), T = new Float32Array(3 * n); for (let s = 0; s < n; s++) { const o = row(s) + 16 * b, g = by(s), p = legsAt ? legsAt(s, i) : [0, 1, 2].map((e) => A[o + 12 + e] + A[o + e] * d[0] + A[o + 4 + e] * d[1] + A[o + 8 + e] * d[2] + (e === 1 ? 0 : g[e / 2])); T.set(p, 3 * s); } const ys = sorted(Array.from({ length: n }, (_, s) => T[3 * s + 1])); return { leg: i, bone: b, first: l.bone, T, floor: at(ys, 0.08), name: called(`leg${i}.3`, body).replace(/ foot$/, '') }; });
    const chest = Math.max(0, names.indexOf('chest')), low = body.legs?.length ? Math.min(...body.legs.map((l) => l.tip?.[1] ?? 0)) : 0, ends = [0, 1, 2].map((e) => body.bones.map((b) => b.at[e])), long = Math.hypot(...ends.map((v) => Math.max(...v) - Math.min(...v)));
    return { act, animal, body, names, up, nb, n, X, Q, feet, loops, time: loops ? G.time : (n - 1) / HZ, long: G.long, wings: !!G.wings, gravity: G.gravity ?? 9.81, tall: body.legs?.length ? Math.max(0.05, body.bones[chest].at[1] - low) : 0.35 * long };
}

/** How far each joint is off the way between where it was and where it will be (degrees), all through. */
function kinks(M, a, b, h = 3) {
    const { nb, Q, n } = M, w = b - a + 1, E = new Float32Array(w * nb);
    const off = (i, j, k) => { const same = Q[i] * Q[k] + Q[i + 1] * Q[k + 1] + Q[i + 2] * Q[k + 2] + Q[i + 3] * Q[k + 3] < 0 ? -1 : 1, x = Q[i] + same * Q[k], y = Q[i + 1] + same * Q[k + 1], z = Q[i + 2] + same * Q[k + 2], r = Q[i + 3] + same * Q[k + 3], l = Math.hypot(x, y, z, r) || 1, c = Math.min(1, Math.abs(x * Q[j] + y * Q[j + 1] + z * Q[j + 2] + r * Q[j + 3]) / l); return 2 * Math.acos(c) * DEG; };
    // (What spins has gone more than half way round by then, and the way between is the wrong way round: there from one moment to the next only.)
    const apart = (i, k) => 2 * Math.acos(Math.min(1, Math.abs(Q[i] * Q[k] + Q[i + 1] * Q[k + 1] + Q[i + 2] * Q[k + 2] + Q[i + 3] * Q[k + 3]))) * DEG;
    for (let s = Math.max(h, a); s <= Math.min(n - 1 - h, b); s++) for (let j = 0; j < nb; j++) { const at = (k) => 4 * ((s + k) * nb + j); let way = 0; for (let k = -h; k < h; k++) way += apart(at(k), at(k + 1)); const g = way > 130 ? 1 : h; E[(s - a) * nb + j] = off(at(-g), at(0), at(g)); } return E;
}
/** When each foot is down: [first, last] moments. (Low, and not going as one that is carried does.) */
export function downs(M, a = 0, b = M.n - 1) {
    return M.feet.map(({ T, floor }) => { const out = []; let on = -1; const down = (s) => { const i = 3 * s, p = 3 * Math.max(0, s - 1), q = 3 * Math.min(M.n - 1, s + 1); return T[i + 1] < floor + 0.035 * M.tall && Math.hypot(T[q] - T[p], T[q + 2] - T[p + 2]) * HZ / 2 < 0.8 * M.tall; }; for (let s = a; s <= b + 1; s++) { const d = s <= b && down(s); if (d && on < 0) on = s; if (!d && on >= 0) { if (s - on > 2) out.push([on, s - 1]); /* (a gallop's foot is down for five moments, and the first and last of them are quick) */ on = -1; } } return out; });
}
const PARTS = ['back', 'neck', 'tail', 'arm', 'leg'];
export function strange(M, from = 0, to = M.time) {
    const { nb, n, X, Q, names, tall, feet, body } = M, a = Math.max(0, Math.round(from * HZ)), b = Math.min(n - 1, Math.round((M.loops && to >= M.time ? (n - 1) / HZ : to) * HZ)), w = b - a + 1, finds = [], sec = (s) => s / HZ, add = (f) => { if (Number.isFinite(f.v)) finds.push(f); };
    // --- jolts ---
    const E = kinks(M, a, b), J = new Float32Array(w * nb);
    for (let j = 0; j < nb; j++) {
        let top = 0, when = 0; for (let s = 0; s < w; s++) { const e = E[s * nb + j]; if (e < 0.8) continue; let r = 0, m = 0; for (let k = -36; k <= 36; k++) { const q = s + k; if (Math.abs(k) < 8 || q < 0 || q >= w) continue; const v = E[q * nb + j]; r += v * v; m++; } const v = J[s * nb + j] = e / (1 + 2 * Math.sqrt(r / Math.max(1, m))); if (v > top) { top = v; when = s; } }
        if (top > 0.6) { let l = when, r = when; while (l > 0 && J[(l - 1) * nb + j] > 0.35 * top) l--; while (r < w - 1 && J[(r + 1) * nb + j] > 0.35 * top) r++; const e = E[when * nb + j]; add({ what: 'jolt', part: kind(names[j]), bone: j, t: sec(a + when), from: sec(a + l), to: sec(a + r), v: top, says: `the ${called(names[j], body)} jumps ${e.toFixed(e < 10 ? 1 : 0)}° off its own path within a twentieth of a second` }); }
    }
    // --- feet that slide ---
    const D = downs(M, a, b), slips = D.map(() => []);
    D.forEach((list, i) => { for (const [p, q] of list) { const T = feet[i].T; /* (Only while it stands: at its lowest, or as good as. As it comes down or goes up it is on its way, and may.) */ let low = 1e9; for (let s = p; s <= q; s++) low = Math.min(low, T[3 * s + 1]); let u = p, v = q; while (u < q && T[3 * u + 1] > low + 0.002 * tall) u++; while (v > u && T[3 * v + 1] > low + 0.002 * tall) v--; let far = 0, on = u; for (let s = u; s <= v; s++) { const d = Math.hypot(T[3 * s] - T[3 * u], T[3 * s + 2] - T[3 * u + 2]); if (d > far) { far = d; on = s; } } slips[i].push([p, q, far]); /* (when it goes: from a tenth of that to nine) */ const gone = (s) => Math.hypot(T[3 * s] - T[3 * u], T[3 * s + 2] - T[3 * u + 2]); let e = on, g = on; while (g > u && gone(g) > 0.1 * far) g--; e = g; while (e < on && gone(e) < 0.9 * far) e++; if (far > 0.01 * tall) add({ what: 'slide', part: 'leg', bone: feet[i].bone, foot: i, t: sec((g + e) / 2), from: sec(g), to: sec(e), v: far / tall, says: `the ${feet[i].name} foot goes ${(100 * far).toFixed(1)} cm over the ground while it is down (${(100 * far / tall).toFixed(0)}% of its height)` }); } });
    // --- all of it at once ---
    const sp = new Float32Array(w * nb), all = new Float32Array(w); for (let s = 0; s < w; s++) { const q = Math.max(1, Math.min(n - 2, a + s)); let t = 0; for (let j = 0; j < nb; j++) { const i = 3 * ((q - 1) * nb + j), k = 3 * ((q + 1) * nb + j), v = Math.hypot(X[k] - X[i], X[k + 1] - X[i + 1], X[k + 2] - X[i + 2]) * HZ / 2 / tall; sp[s * nb + j] = v; t += v * v; } all[s] = Math.sqrt(t / nb); }
    const L = new Float32Array(w), rs = new Float64Array(nb), mean = new Float64Array(nb); for (let s = 0; s < w; s++) { const p = Math.max(0, s - 21), q = Math.min(w - 1, s + 21); let k = 0; for (let j = 0; j < nb; j++) { let m = 0; for (let i = p; i <= q; i++) m += sp[i * nb + j]; mean[j] = m / (q - p + 1); rs[k++] = Math.log2((sp[s * nb + j] + 0.02) / (mean[j] + 0.02)); } L[s] = at(sorted(rs), 0.5); }
    { let top = 0, when = -1; for (let s = 6; s < w - 6; s++) { let p = -9, q = -9; for (let k = 3; k <= 15; k++) { if (s - k >= 0) p = Math.max(p, L[s - k]); if (s + k < w) q = Math.max(q, L[s + k]); } const v = Math.min(p, q) - L[s]; let m = 0, c = 0; for (let k = -21; k <= 21; k++) if (s + k >= 0 && s + k < w) { m += all[s + k]; c++; } if (m / c > 0.08 && v > top) { top = v; when = s; } } if (when >= 0) add({ what: 'hitch', part: 'all', bone: -1, t: sec(a + when), from: sec(a + when - 6), to: sec(a + when + 6), v: top, says: `all of it together drops to ${(100 * 2 ** -top).toFixed(0)}% of its pace and picks up again, within a quarter of a second` }); }
    // --- its weight ---
    const trunk = names.flatMap((m, i) => (/^(pelvis|loin|chest)$/.test(m) ? [i] : [])), high = new Float32Array(w); for (let s = 0; s < w; s++) { let y = 0; for (const j of trunk) y += X[3 * ((a + s) * nb + j) + 1]; high[s] = y / Math.max(1, trunk.length); }
    if (feet.length && trunk.length && !M.wings) {
        const air = (s) => feet.every(({ T, floor }) => T[3 * (a + s) + 1] > floor + 0.05 * tall); let on = -1;
        for (let s = 0; s <= w; s++) { const f = s < w && air(s); if (f && on < 0) on = s; if (!f && on >= 0) { const m = s - on; if (m >= 8) { let S0 = 0, S2 = 0, S4 = 0, Y0 = 0, Y2 = 0; for (let k = 0; k < m; k++) { const u = (k - (m - 1) / 2) / HZ, y = high[on + k]; S0++; S2 += u * u; S4 += u ** 4; Y0 += y; Y2 += y * u * u; } const g = 2 * (Y2 * S0 - Y0 * S2) / (S4 * S0 - S2 * S2); add({ what: 'float', part: 'back', bone: trunk[0], t: sec(a + on + m / 2), from: sec(a + on), to: sec(a + s), v: Math.abs(g / M.gravity + 1), says: `off the ground for ${(m / HZ).toFixed(2)} s its trunk falls at ${(-g).toFixed(1)} m/s², not ${M.gravity.toFixed(1)}` }); } on = -1; } }
        D.forEach((list, i) => { for (const [p] of list) { const s = p - a; if (s < 5 || s > w - 12) continue; const v = (high[s - 4] - high[s]) * HZ / 4; if (v < 0.25 * tall) continue; let low = high[s]; for (let k = 0; k < 24 && s + k < w; k++) low = Math.min(low, high[s + k]); const give = high[s] - low; add({ what: 'thud', part: 'back', bone: trunk[0], foot: i, t: sec(p), from: sec(p), to: sec(p + 12), v: v * v / (2 * (give + 0.004 * tall)) / M.gravity, says: `landing at ${v.toFixed(2)} m/s its trunk gives ${(100 * give).toFixed(1)} cm` }); } });
    }
    // --- how much each part does ---
    const range = new Float32Array(nb); for (let j = 0; j < nb; j++) { const m = 4 * ((a + (w >> 1)) * nb + j), v = [[], [], []]; for (let s = 0; s < w; s += 3) { const q = 4 * ((a + s) * nb + j), A0 = Q[m], B0 = Q[m + 1], C0 = Q[m + 2], W0 = Q[m + 3], x = W0 * Q[q] - A0 * Q[q + 3] - B0 * Q[q + 2] + C0 * Q[q + 1], y = W0 * Q[q + 1] - B0 * Q[q + 3] - C0 * Q[q] + A0 * Q[q + 2], z = W0 * Q[q + 2] - C0 * Q[q + 3] - A0 * Q[q + 1] + B0 * Q[q], r = W0 * Q[q + 3] + A0 * Q[q] + B0 * Q[q + 1] + C0 * Q[q + 2], g = r < 0 ? -2 : 2; v[0].push(g * x); v[1].push(g * y); v[2].push(g * z); } range[j] = DEG * Math.hypot(...v.map((c) => { const k = sorted(c); return at(k, 0.95) - at(k, 0.05); })); }
    const reach = {}; for (const p of PARTS) { const l = names.flatMap((m, j) => (kind(m) === p && M.up[j] >= 0 ? [range[j]] : [])); if (l.length) reach[p] = l.reduce((s, v) => s + v, 0) / l.length; } if (trunk.length) { const y = sorted(high); reach.rise = 100 * (at(y, 0.98) - at(y, 0.02)) / tall; } reach.pace = all.reduce((s, v) => s + v, 0) / w;
    // --- a walk's footfalls ---
    let turns = null; if (feet.length === 4) {
        const lands = D.map((l) => l.map(([p]) => p).filter((p) => p > a + 1)), gaps = lands.flatMap((l) => l.slice(1).map((p, i) => p - l[i])), stride = gaps.length ? at(sorted(gaps), 0.5) : 0, even = gaps.length > 3 && gaps.every((g) => Math.abs(g / stride - 1) < 0.2), duty = D.reduce((s, l) => s + l.reduce((v, [p, q]) => v + q - p + 1, 0), 0) / 4 / w;
        if (even && duty > 0.5) { const lag = (i, j) => { const l = lands[i].flatMap((p) => { const q = lands[j].filter((v) => v >= p)[0]; return q === undefined ? [] : [((q - p) / stride) % 1]; }); return l.length ? at(sorted(l), 0.5) : null; }, L4 = [lag(0, 1), lag(2, 3)], pair = [lag(0, 2), lag(1, 3)]; if ([...L4, ...pair].every((v) => v !== null)) { const near = (x, y) => { const d = Math.abs(x - y) % 1; return Math.min(d, 1 - d); }, offs = [[near(L4[0], L4[1]), 1], [near(pair[0], 0.5), 2], [near(pair[1], 0.5), 3]].sort((p, q) => q[0] - p[0]); turns = { stride: stride / HZ, left: L4[0], right: L4[1], hinds: pair[0], fores: pair[1] }; const odd = near(pair[1], 0.5) >= near(pair[0], 0.5); add({ what: 'step', part: 'leg', bone: feet[odd ? 3 : 2].bone, t: sec(lands[odd ? 3 : 2][0]), from: sec(a), to: sec(b), v: offs[0][0], says: `its walk is uneven: the fores land ${pair[1].toFixed(2)} of a stride apart and the hinds ${pair[0].toFixed(2)} (0.50 is even); each fore follows its hind by ${L4[0].toFixed(2)} on the left and ${L4[1].toFixed(2)} on the right` }); } }
    }
    finds.sort((p, q) => q.v - p.v);
    return { finds, E, J, L, all, high, downs: D, slips, reach, range, turns, a, b, w, trunk };
}
const CLASS = (f) => (f.what === 'jolt' ? `jolt ${f.part}` : f.what);
/** The strongest of each kind in one stretch: what the table of what is usual is made of. */
export const strongest = (R) => { const out = {}; for (const f of R.finds) { const k = CLASS(f); if (!(out[k] >= f.v)) out[k] = +f.v.toPrecision(3); } return out; };
/** Of a hundred stretches of other creatures: how many have one as strong. (Of one that could not have it, no feet or no walk, it is as if it had none.) */
export const rarer = (usual, f, animal) => { const k = CLASS(f), others = usual.stretches.filter((s) => s.animal !== animal && (f.what !== 'step' || s.most.step !== undefined) && (f.what !== 'float' || s.most.float !== undefined) && (f.what !== 'thud' || s.most.thud !== undefined)); return 100 * (others.filter((s) => (s.most[k] ?? 0) >= f.v).length + 0.5) / (others.length + 1); };
/** Of a hundred stretches of others whose legs (or whose back) do as much, at as quick a pace: how many have this part do as little. null: too few of them. */
export const idler = (usual, reach, part, animal) => { const by = part === 'leg' || reach.leg === undefined ? 'back' : 'leg', k = reach[by]; if (k === undefined || k < 4 || by === part) return null; const like = usual.stretches.filter((s) => s.animal !== animal && s.reach[part] !== undefined && s.reach[by] > k / 1.5 && s.reach[by] < k * 1.5 && s.reach.pace > reach.pace / 2 && s.reach.pace < reach.pace * 2); return like.length < 25 ? null : { rare: 100 * (like.filter((s) => s.reach[part] <= reach[part]).length + 0.5) / (like.length + 1), usual: at(sorted(like.map((s) => s.reach[part])), 0.5) }; };
