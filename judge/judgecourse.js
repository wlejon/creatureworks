// Judges a course by measuring it: feet that slip, legs that cross or overreach, jerks, pushes no foot could make, what it touches going over.
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/judgecourse.js -- <home> <course> [stick figures out .png]
import { course } from "../motion/course.js";
import { COURSE } from "../acts/courses.js"; import { ownCourse } from "../acts/load.js";
import { thickness } from "./check.js";
import { trunk, told as goes } from "./inside.js";
import { dangle } from "../motion/dangle.js";
const fs = require('fs'), [HOME, name, picture, part, tried] = bro.app.argv, /* (`part`: only the stretch its plan says, quickly; nothing kept. `tried`: what of its plan to change, as JSON) */ say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
const body = JSON.parse(fs.readFileSync(`${HOME}/maps/${name.split('_')[0]}_body.json`, 'utf8')), plan = (COURSE[name] ?? await ownCourse(name))(body, tried ? JSON.parse(tried) : {}); plan.prepare(body); if (part) Object.assign(plan, plan.part); if (tried) { const { weigh, ...rest } = JSON.parse(tried); Object.assign(plan, rest); plan.weigh = { ...plan.weigh, ...weigh }; }
/** How far a place is out of the ground. */
const out = plan.clear ?? ((p) => p[1]);
const SINCE = part ? plan.from + 0.35 : 0;
const t0 = Date.now(), log = plan.log, GRAVITY = plan.gravity ?? 9.81; let c = course(body, plan);
if (log) { const [x, , z, yaw] = c.where(log.t); plan.over = [{ at: [x, log.r - 0.06, z], along: [Math.cos(yaw), -Math.sin(yaw)], r: log.r }]; c = course(body, plan); }
const { S, rate, from, steps, C } = c, time = (s) => from + s / rate, inside = (s) => time(s) >= SINCE && time(s) <= plan.time, P = (s, i) => [steps[s].at[16 * i + 12] + C[0][s], steps[s].at[16 * i + 13], steps[s].at[16 * i + 14] + C[2][s]], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
say(`${name}: ${plan.time.toFixed(2)} s, ${c.F.length} footfalls, worked out in ${Date.now() - t0} ms (its way ${c.spent[0]}, its feet ${c.spent[1]}); marks ${JSON.stringify(plan.marks)}`);
for (const s of c.said) fail(s);
if (!steps.every((q) => Number.isFinite(q.at.reduce((a, v) => a + v, 0))) || ![0, 1, 2].every((k) => C[k].every(Number.isFinite))) fail('it is nowhere: not a number');   // (what is not a number is less than nothing, and passes everything else)
const tag = body.legs.map((l) => `${l.fore ? 'fore' : 'hind'}${l.side > 0 ? '+' : '-'}`), range = (a) => { let lo = [Infinity, 0], hi = [-Infinity, 0]; for (let s = 0; s < S; s++) if (inside(s)) { if (a[s] < lo[0]) lo = [a[s], time(s)]; if (a[s] > hi[0]) hi = [a[s], time(s)]; } return [lo, hi]; }, told = ([lo, hi], k = 1, u = '') => `${(k * lo[0]).toFixed(2)}${u} (${lo[1].toFixed(2)}) to ${(k * hi[0]).toFixed(2)}${u} (${hi[1].toFixed(2)})`;
say(`height ${told(range(C[1]))}; pitch ${told(range(c.pitch), 57.3)}; lean ${told(range(c.lean), 57.3)}`);
{ let off = [0, 0]; for (let s = 0; s < S; s++) if (inside(s)) { const d = Math.hypot(C[0][s] - c.want[0][s], C[2][s] - c.want[2][s]); if (d > off[0]) off = [d, time(s)]; } say(`it is ${off[0].toFixed(2)} m off the way wanted at most, at ${off[1].toFixed(2)}`); if (off[0] > (plan.tipping ? 0.7 : 0.35) /* (in the air it may drift) */) fail('it does not go where it was to'); }
{ const tops = c.F.map((f, i) => { let m = 0; for (let s = 0; s < S; s++) if (inside(s)) m = Math.max(m, c.pushes[i][1][s]); return [m / GRAVITY, f]; }), top = tops.sort((a, b) => b[0] - a[0]); say(`hardest pushes: ${top.slice(0, 5).map(([g, f]) => `${tag[f.leg]} ${g.toFixed(1)} g at ${f.on.toFixed(2)}`).join(', ')}`); if (top.length && top[0][0] > (plan.bears ?? 3.6)) fail(`a foot bears ${top[0][0].toFixed(1)} times its weight`); let up = [0, 0]; for (const [i, f] of c.F.entries()) if (!f.up) for (let s = 0; s < S; s++) if (inside(s) && c.pushes[i][1][s] < up[0]) up = [c.pushes[i][1][s], time(s), tag[f.leg]]; if (up[0] < -2) fail(`${up[2]} pulls at the ground, ${(-up[0]).toFixed(1)} m/s2 at ${up[1].toFixed(2)}`); }
{ let slip = [0, 0, '']; for (const f of c.F) for (let s = 0; s < S; s++) if (inside(s) && time(s) > f.on + 0.02 && time(s) < f.off - 0.02) { const d = far(steps[s].tips[f.leg], f.go(time(s))); if (d > slip[0]) slip = [d, time(s), tag[f.leg]]; } say(`feet are ${(100 * slip[0]).toFixed(1)} cm off where they stand at most (${slip[2]} at ${slip[1].toFixed(2)})`); if (slip[0] > 0.03) fail(`${slip[2]} is not where it stands`); let deep = [0, 0, '']; for (let s = 0; s < S; s++) if (inside(s)) for (const [i, l] of body.legs.entries()) { const d = l.tip[1] - out(steps[s].tips[i]); if (d > deep[0]) deep = [d, time(s), tag[i]]; } if (deep[0] > 0.03) fail(`${deep[2]} goes ${(100 * deep[0]).toFixed(1)} cm into the ground at ${deep[1].toFixed(2)}`); }
{ // --- its skin out of the ground: its muzzle's tip and the under side of its body (as its skin, worn, has them at rest) ---
    const skin = name.split('_')[0], about = JSON.parse(fs.readFileSync(`${HOME}/viewer/worn/${skin}.json`, 'utf8')), raw = fs.readFileSync(`${HOME}/viewer/worn/${skin}.bin`), p = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + 4 * about.lists.place[1])), marks = [['muzzle', 'head', [0, 0, -9]], ...['pelvis', 'loin', 'chest'].map((b) => ['belly', b, [0, 9, body.bones.find((q) => q.name === b).at[2]]])];
    // (The under side is looked for along its middle, well within its legs.)
    const within = Math.min(0.03, 0.3 * Math.min(...body.legs.map((l) => Math.abs(l.tip[0]))));
    // (And not on what goes with a leg: a broad foot reaches in to its middle too.)
    const list = (n) => { let at = raw.byteOffset; for (const [k, [kind, many]] of Object.entries(about.lists)) { if (k === n) return new (kind === 'Uint32Array' ? Uint32Array : Float32Array)(raw.buffer.slice(at, at + 4 * many)); at += 4 * many; } }, W = list('weight'), B = list('bone'), limb = (i) => { let s = 0; for (let k = 0; k < 4; k++) if (/^leg/.test(about.bones[B[i + k]][0])) s += W[i + k]; return s > 0.5; };
    for (let i = 0; i < p.length; i += 4) { if (p[i + 2] > marks[0][2][2]) marks[0][2] = [p[i], p[i + 1], p[i + 2]]; if (Math.abs(p[i]) < within && !limb(i)) for (const m of marks.slice(1)) if (Math.abs(p[i + 2] - m[2][2]) < 0.03 && p[i + 1] < m[2][1]) m[2][1] = p[i + 1]; }
    // (What has a long snout comes down with its end.)
    { const t = body.bones.filter((b) => /^trunk/.test(b.name)).at(-1); if (t) marks[0] = ['snout', t.name, [t.at[0], t.at[1] - 0.09, t.at[2]]]; }
    if (plan.marks.tells) { const k = body.bones.findIndex((q) => q.name === 'head'), d = marks[0][2].map((v, e) => v - body.bones[k].at[e]); for (const t of plan.marks.tells ?? []) { const s = Math.round((t - from) * rate), m = steps[s].at, o = 16 * k; say(`its muzzle at ${t}: ${[0, 1, 2].map((e) => (m[o + 12 + e] + m[o + e] * d[0] + m[o + 4 + e] * d[1] + m[o + 8 + e] * d[2] + (e === 1 ? 0 : C[e][s])).toFixed(2)).join(' ')}`); } }
    for (const [what, b, at] of marks) { const k = body.bones.findIndex((q) => q.name === b), d = at.map((v, e) => v - body.bones[k].at[e]); let low = [9, 0]; for (let s = 0; s < S; s++) if (inside(s)) { const m = steps[s].at, o = 16 * k, y = out([0, 1, 2].map((e) => m[o + 12 + e] + m[o + e] * d[0] + m[o + 4 + e] * d[1] + m[o + 8 + e] * d[2] + (e === 1 ? 0 : C[e][s]))); if (y < low[0]) low = [y, time(s)]; } say(`its ${what} (${b}) comes to ${(100 * low[0]).toFixed(1)} cm of the ground at ${low[1].toFixed(2)}`); if (low[0] < -0.01) fail(`its ${what} (${b}) goes into the ground`); }
}
{ // --- nor its tail or its head ---
    for (const what of [/^tail/, /^head$/]) { let low = [9, 0, '']; for (const [i, b] of body.bones.entries()) if (what.test(b.name)) for (let s = 0; s < S; s++) if (inside(s)) { const y = out(P(s, i)) - Math.min(0, (b.at[1] - 0.1) * 0); if (y < low[0]) low = [y, time(s), b.name]; } if (low[2]) { say(`its ${low[2]} comes to ${(100 * low[0]).toFixed(1)} cm of the ground at ${low[1].toFixed(2)}`); if (low[0] < (plan.trails ?? 0.02) /* (trails: how low its tail's middle may lie: one that drags it through grass) */ && !plan.hangs) fail(`its ${low[2]} goes into the ground`); } }
}
{ // --- no limb through another ---
    const cl = (v) => Math.max(0, Math.min(1, v)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], between = (p, q, r, o) => { const u = sub(q, p), v = sub(o, r), w = sub(p, r), a = dot(u, u), e = dot(v, v), f = dot(v, w), g = dot(u, w), b = dot(u, v), den = a * e - b * b; let x = den > 1e-12 ? cl((b * f - g * e) / den) : 0, y = (b * x + f) / e; if (y < 0) { y = 0; x = cl(-g / a); } else if (y > 1) { y = 1; x = cl((b - g) / a); } return far(p.map((v, k) => v + u[k] * x), r.map((w, k) => w + v[k] * y)); };
    const thick = thickness(body), hits = new Map();
    for (let s = 0; s < S; s += 2) if (inside(s)) for (let a = 0; a < body.legs.length; a++) for (let b = a + 1; b < body.legs.length; b++) for (let i = body.legs[a].bone + 1; i < body.legs[a].bone + 3; i++) for (let j = body.legs[b].bone + 1; j < body.legs[b].bone + 3; j++) { const r = thick.get(i) + thick.get(j), d = r - between(P(s, i), P(s, i + 1), P(s, j), P(s, j + 1)), k = `${tag[a]} and ${tag[b]}`; if (d > 0.12 * r && !(hits.get(k)?.[0] >= d)) hits.set(k, [d, time(s)]); }
    for (const [k, [d, t]] of hits) fail(`${k} pass through each other, ${(100 * d).toFixed(1)} cm deep at ${t.toFixed(2)}`);
}
{ // --- nor through its own trunk ---
    const T = trunk(HOME, name.split('_')[0], body), every = Math.max(1, Math.round(rate / 10)), all = []; for (let s = 0; s < S; s += every) if (inside(s)) all.push(s);
    if (T) for (const h of T.over((i) => steps[all[i]].at, all.length, (i) => time(all[i]))) fail(goes(h));
}
{ // --- how smoothly it goes: no bone's end is thrown harder than a running leg is ---
    const top = [];
    for (let i = 0; i < body.bones.length; i++) { let m = [0, 0]; for (let s = 2; s < S - 2; s++) if (inside(s)) { const a = P(s - 2, i), b = P(s, i), e = P(s + 2, i), g = Math.hypot(a[0] - 2 * b[0] + e[0], a[1] - 2 * b[1] + e[1], a[2] - 2 * b[2] + e[2]) * (rate / 2) ** 2 / GRAVITY; if (g > m[0]) m = [g, time(s)]; } top.push([m[0], body.bones[i].name, m[1]]); }
    top.sort((a, b) => b[0] - a[0]); say(`thrown hardest: ${top.slice(0, 4).map(([g, n, t]) => `${n} ${g.toFixed(0)} g at ${t.toFixed(2)}`).join(', ')}; its head ${top.find((v) => v[1] === 'head')?.[0].toFixed(1)} g`); if (top[0][0] > 90) fail(`${top[0][1]} jerks`);
    let bent = [0, 0, '']; for (let s = 1; s < S; s++) if (inside(s)) for (let i = 0; i < body.bones.length; i++) { const a = steps[s - 1].at, b = steps[s].at; let d = 0; for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) d += (a[16 * i + 4 * k + r] - b[16 * i + 4 * k + r]) ** 2; d = Math.sqrt(d / 2) * rate; if (d > bent[0]) bent = [d, time(s), body.bones[i].name]; } say(`turned fastest: ${bent[2]}, ${(57.3 * bent[0]).toFixed(0)} degrees a second at ${bent[1].toFixed(2)}`); if (bent[0] > 55 / (plan.quick ?? 1)) fail(`${bent[2]} snaps round at ${bent[1].toFixed(2)}`);
}
if (plan.headTo) { // --- its head where it is to be held ---
    const i = body.bones.findIndex((b) => b.name === 'head'); let off = [0, 0]; for (let s = 0; s < S; s++) if (inside(s)) { const a = plan.headTo(time(s)); if (a.share < 0.999) continue; const d = far(P(s, i), a.at); if (d > off[0]) off = [d, time(s)]; }
    say(`its head is ${(100 * off[0]).toFixed(1)} cm off where it is held at most, at ${off[1].toFixed(2)}`); if (off[0] > 0.02) fail('its head is not held');
}
for (const o of plan.over ?? []) { let near = [Infinity, 0, '']; for (let s = 0; s < S; s++) if (inside(s)) { const all = [...body.bones.map((b, i) => [P(s, i), b.name, /pelvis|loin|chest/.test(b.name) ? 0.2 : 0.03]), ...steps[s].tips.map((p, i) => [p, `${tag[i]} hoof`, 0])]; for (const [p, n, r] of all) { const d = Math.hypot((p[0] - o.at[0]) * o.along[1] - (p[2] - o.at[2]) * o.along[0], p[1] - o.at[1]) - o.r - r; if (d < near[0]) near = [d, time(s), n]; } } say(`it clears the trunk by ${(100 * near[0]).toFixed(1)} cm (${near[2]} at ${near[1].toFixed(2)})`); if (near[0] < 0.015) fail('it touches the trunk'); }
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
// Kept for the viewer: each step's bones, how hard its legs pull, and where its middle is and how it heads.
if (!part) {
    const nb = body.bones.length, wide = 16 * nb + body.legs.length + 4 + (plan.wings ? 5 : 0) + (plan.life?.(0).length ?? 0), a = Math.round(-from * rate), n = Math.round(plan.time * rate) + 1, all = new Float32Array(wide * n);
    const posed = Array.from({ length: n }, (_, s) => { const p = c.pose(s / rate), [x, , z] = c.where(s / rate); return { at: Float32Array.from(p.at), pulls: [...p.pulls], where: [x, 0, z] }; }); if (plan.dangles) dangle(body, posed, rate, plan.dangles, GRAVITY);
    for (let s = 0; s < n; s++) { const p = posed[s]; all.set(p.at, wide * s); all.set([...p.pulls, ...c.where(s / rate), ...(plan.wings?.(s / rate) ?? []), ...(plan.life?.(s / rate) ?? [])], wide * s + 16 * nb); }
    // (Each foot as it comes down, for what is heard of it: [when, leg, how fast it comes on to what it stands on (m/s), how long it stands].)
    const foot = (s, leg) => { const o = wide * s, b = 16 * (body.legs[leg].bone + 3) + 12, w = o + 16 * nb + body.legs.length; return [all[o + b] + all[w], all[o + b + 1], all[o + b + 2] + all[w + 2]]; };
    const falls = c.F.filter((f) => f.on > 0.02 && f.on < plan.time).map((f) => { const up = f.up ?? [0, 1, 0], s = Math.min(n - 1, Math.round(f.on * rate)), k = Math.max(1, Math.round(0.02 * rate)); let fast = 0; for (let i = Math.max(k, s - Math.round(0.16 * rate)); i <= s; i++) { const a = foot(i - k, f.leg), b = foot(i, f.leg); fast = Math.max(fast, up.reduce((v, u, e) => v + u * (a[e] - b[e]), 0) * rate / k); } return [f.on, f.leg, fast, Math.min(f.off, plan.time) - f.on].map((v) => Math.round(1000 * v) / 1000); }).sort((a, b) => a[0] - b[0]);
    fs.mkdirSync(`${HOME}/viewer/gone`, { recursive: true }); fs.writeFileSync(`${HOME}/viewer/gone/${name}.bin`, new Uint8Array(all.buffer));
    fs.writeFileSync(`${HOME}/viewer/gone/${name}.json`, JSON.stringify({ time: plan.time, rate, steps: n, wide, legs: body.legs.length, names: body.bones.map((b) => b.name), over: plan.over ?? [], marks: plan.marks, falls, scale: plan.scale ?? 1, wings: !!plan.wings, owns: !!plan.owns, life: plan.life?.(0).length ?? 0 }));
}
if (picture) {
    const N = 24, cols = 6, w = 320, h = 240, k = document.createElement('canvas'); k.width = w * cols; k.height = h * N / cols; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height);
    for (let f = 0; f < N; f++) {
        const [A, B] = plan.show ?? [SINCE, plan.time], t = A + (B - A) * f / (N - 1), s = Math.min(S - 1, Math.round((t - from) * rate)), low = plan.clear ? C[1][s] - 0.9 : 0, ox = (f % cols) * w + w / 2, oy = Math.floor(f / cols) * h + h - 30, a = c.yaw[s], q = (p) => { const X = p[0] - C[0][s], Z = p[2] - C[2][s]; return [ox - 110 * (X * Math.sin(a) + Z * Math.cos(a)) - 25 * (X * Math.cos(a) - Z * Math.sin(a)), oy - 110 * (p[1] - low) + 12 * (X * Math.cos(a) - Z * Math.sin(a))]; }, line = (a, b, color, wide) => { x.strokeStyle = color; x.lineWidth = wide; x.beginPath(); x.moveTo(...q(a)); x.lineTo(...q(b)); x.stroke(); };
        if (f) x.restore(); x.save(); x.beginPath(); x.rect(ox - w / 2, oy + 30 - h, w, h); x.clip();
        x.strokeStyle = '#ccc'; x.lineWidth = 1; x.strokeRect(ox - w / 2, oy + 30 - h, w, h); x.beginPath(); if (plan.line) { for (const p of plan.line) x.lineTo(...q(p)); x.strokeStyle = '#a86'; } else { x.moveTo(ox - w / 2, oy); x.lineTo(ox + w / 2, oy); } x.stroke();
        for (const o of plan.over ?? []) { const [X, Y] = q([o.at[0], o.at[1], o.at[2]]); x.fillStyle = '#b98'; x.beginPath(); x.arc(X, Y, 110 * o.r, 0, 7); x.fill(); }
        for (const [i, b] of body.bones.entries()) if (b.parent >= 0) { const m = /^leg(\d)/.exec(b.name); line(P(s, b.parent), P(s, i), m ? (body.legs[m[1]].side > 0 ? '#c33' : '#36c') : '#222', m ? 3 : 5); }
        for (const [i, l] of body.legs.entries()) line(P(s, l.bone + 3), steps[s].tips[i], l.side > 0 ? '#c33' : '#36c', 4);
        x.fillStyle = '#222'; x.font = '14px sans-serif'; x.fillText(`${t.toFixed(2)} s`, ox - w / 2 + 8, oy - h + 48);
    }
    document.body.append(k); flush(); fs.writeFileSync(picture, Buffer.from(k.toDataURL('image/png').split(',')[1], 'base64'));
}
