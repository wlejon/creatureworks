// Where a creature's skin, as it is drawn, has turned over or is pulled long: turned over it is seen from behind, a black tear or nothing at all; pulled long it is a strand, or smeared. The skin is read
// back from the GPU with everything done to it (bones, flesh, swelling, knuckles), so every act can be looked at, walks too.
//   bro-headless . viewer/torn.js -- <which: ids with commas> [act's first words, or -: all] [times looked at in each act, 8] [one time only (s)]
// For each act: how much skin has turned over at once (cm2, and of its whole skin), when, on which bones, about where (m, as it was made); the same for what is over three times as long as it was made.
const [which, word = '-', many = '8', only] = bro.app.argv, say = (s) => console.log(`TORN ${s}`), until = (test) => waitUntil(test, { timeoutMs: 40000 });
if (!until(() => globalThis.viewer?.failed || globalThis.viewer?.shown)) throw new Error('TORN FAIL: no viewer');
const { viewer } = globalThis, ids = which.split(','), step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } }; viewer.play(false);
const rests = new Map();
/** Each triangle as it was made: which way it faces, how large, its longest side; and the bone that has most of it. */
function made(has) {
    const { triangles: I, place: P, bone: B, weight: W } = has, n = I.length / 3, faces = new Float32Array(3 * n), area = new Float32Array(n), long = new Float32Array(n), bone = new Uint32Array(n); let whole = 0;
    for (let t = 0; t < n; t++) {
        const a = 4 * I[3 * t], b = 4 * I[3 * t + 1], c = 4 * I[3 * t + 2], u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]), x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z) || 1e-12;
        faces[3 * t] = x / l; faces[3 * t + 1] = y / l; faces[3 * t + 2] = z / l; area[t] = l / 2; whole += l / 2; long[t] = Math.max(Math.hypot(...u), Math.hypot(...v), Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])); let m = 0; for (let k = 1; k < 4; k++) if (W[a + k] > W[a + m]) m = k; bone[t] = B[a + m];
    }
    return { faces, area, long, bone, whole };
}
function look({ has, bones, drawn, rows }, name) {
    if (!rests.has(name)) rests.set(name, made(has)); const R = rests.get(name), I = has.triangles, n = I.length / 3, D = new Float32Array(12 * has.place.length / 4); drawn.read(D); const over = new Map(), drawnOut = new Map(); let turned = 0, pulled = 0; const at = [0, 0, 0];
    const put = (map, t, much) => { const k = bones[R.bone[t]][0]; map.set(k, (map.get(k) ?? 0) + much); };
    for (let t = 0; t < n; t++) {
        const a = 12 * I[3 * t], b = 12 * I[3 * t + 1], c = 12 * I[3 * t + 2], ux = D[b] - D[a], uy = D[b + 1] - D[a + 1], uz = D[b + 2] - D[a + 2], vx = D[c] - D[a], vy = D[c + 1] - D[a + 1], vz = D[c + 2] - D[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        const o = 12 * R.bone[t], f = 3 * t, p = R.faces[f], q = R.faces[f + 1], r = R.faces[f + 2], X = rows[o] * p + rows[o + 1] * q + rows[o + 2] * r, Y = rows[o + 4] * p + rows[o + 5] * q + rows[o + 6] * r, Z = rows[o + 8] * p + rows[o + 9] * q + rows[o + 10] * r;
        if (x * X + y * Y + z * Z < -0.25 * l && l > 0.2 * R.area[t]) { turned += l / 2; put(over, t, l / 2); for (let k = 0; k < 3; k++) at[k] += l / 2 * has.place[4 * I[3 * t] + k]; }
        const w = Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2); if (w > 9 * R.long[t] * R.long[t]) { pulled += l / 2; put(drawnOut, t, l / 2); }
    }
    return { turned, pulled, over, drawnOut, whole: R.whole, at: at.map((v) => v / (turned || 1)) };
}
const cm = (v) => (1e4 * v).toFixed(0), most = (map) => [...map].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${cm(v)}`).join(', ');
for (const { c } of viewer.picks) if (ids.includes(c.id)) for (const act of Object.keys(c.acts ?? {})) {
    if (word !== '-' && !act.startsWith(word)) continue;
    viewer.show(c, act); if (!until(() => viewer.failed || (!viewer.waiting && viewer.shown?.of === c && viewer.shown.act === act)) || viewer.failed) { say(`FAIL ${c.id}, ${act}: it does not open`); continue; }
    const T = viewer.shown.time, times = only !== undefined ? [Number(only)] : Array.from({ length: Number(many) }, (_, i) => (i + 0.5) / Number(many) * T), worst = new Map();
    for (const t of times) { viewer.seek(t); step(2); for (const s of viewer.skins) { const r = { ...look(s, s.name), t }, w = worst.get(s.name) ?? { turned: r, pulled: r }; if (r.turned > w.turned.turned) w.turned = r; if (r.pulled > w.pulled.pulled) w.pulled = r; worst.set(s.name, w); } }
    for (const [name, { turned: a, pulled: b }] of worst) say(`${(1e4 * a.turned / a.whole).toFixed(1).padStart(6)} of 10000 turned over ${name}, ${act}: ${cm(a.turned)} cm2 at ${a.t.toFixed(2)} (${most(a.over)}; about ${a.at.map((v) => v.toFixed(2)).join(' ')})${b.pulled * 1e4 > 0.5 ? `; pulled long ${cm(b.pulled)} cm2 at ${b.t.toFixed(2)} (${most(b.drawnOut)})` : ''}`);
}
say('done');
