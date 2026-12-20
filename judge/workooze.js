// Works out what the drop does (oozes.js, ooze.js), measures it, and keeps it for the viewer (viewer/goo.js): viewer/gone/<name>.json and .bin.
//   (in broworkshop) bro-headless --no-gpu --grant files demos/menagerie judge/workooze.js -- <home> <name>      (tools/judge_all.sh ooze_...)
import { oozed, SPACE } from "../motion/ooze.js";
import { OOZES, SHAPES, LIKES } from "../acts/oozes.js";
import { giantParts, GIANT, GIANT_EYE } from "../creatures/giant/body.js";
import { reefParts, REEF, REEF_EYE } from "../creatures/reef/body.js";
import { breakerParts, BREAKER, BREAKER_EYE } from "../creatures/breaker/body.js";
const fs = require('fs'), [HOME, name] = bro.app.argv, score = OOZES[name], say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
if (!score) throw new Error(`the drop does no ${name}: ${Object.keys(OOZES).join(', ')}`);
const OF = { giant: [giantParts, GIANT, GIANT_EYE], reef: [reefParts, REEF, REEF_EYE], breaker: [breakerParts, BREAKER, BREAKER_EYE] };
/** Another creature as a shape to take: its flesh, and how its bones carry it through one of its acts, where it stands. */
function like(who) {
    const [parts, frame, eye] = OF[who], file = `${HOME}/viewer/gone/${LIKES[who].act}`, about = JSON.parse(fs.readFileSync(`${file}.json`, 'utf8')), raw = fs.readFileSync(`${file}.bin`), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), { wide, steps, rate, legs } = about, nb = about.names.length, o = 16 * nb + legs, x0 = all[o], z0 = all[o + 2];
    // (Its own eyes, or, where they would be lost under it, some from a bone of it: [bone, [out, up, ahead]].)
    const other = LIKES[who].eyes, from = other ? frame.at[frame.of[other[0]]].map((v, i) => v + other[1][i]) : eye.at, sides = [1, -1].map((s) => [(other ? other[1][0] : eye.at[0]) * s, from[1], from[2]]);
    // (What is thinner than its grains lie apart is thickened a little, or there is nothing there.)
    const yaw = all[o + 3], c = Math.cos(yaw), n = Math.sin(yaw), thick = (r, f = 1) => { const q = Math.max(r, LIKES[who].thick); return [q, Math.max(Math.min(1, f), f * r / q)]; }, stout = (p) => { const [ra, flat] = thick(p.ra, p.flat), [rb, flatb] = thick(p.rb, p.flatb ?? p.flat); return { ...p, ra, rb, flat, flatb }; };
    const on = (b, p, t) => {
        const f = Math.max(0, Math.min(steps - 1.001, t * rate)), i = Math.floor(f), u = f - i, a = wide * i, v = (k) => all[a + k] + (all[a + wide + k] - all[a + k]) * u, r = frame.at[b], d = [p[0] - r[0], p[1] - r[1], p[2] - r[2]], m = 16 * b;
        return [v(m) * d[0] + v(m + 4) * d[1] + v(m + 8) * d[2] + v(m + 12) + v(o) - x0, v(m + 1) * d[0] + v(m + 5) * d[1] + v(m + 9) * d[2] + v(m + 13), v(m + 2) * d[0] + v(m + 6) * d[1] + v(m + 10) * d[2] + v(m + 14) + v(o + 2) - z0];
    };
    // (Facing as it began: which way it faces now is the drop's own affair.)
    return { parts: parts().filter((p) => !p.cut).map(stout), eyes: sides, eyeBone: frame.of[other ? other[0] : 'head'], moves: (b, p, t) => { const [x, y, z] = on(b, p, t); return [x * c - z * n, y, z * c + x * n]; } };
}
const forms = { ...SHAPES }; for (const w of score.wishes) if (LIKES[w.form]) forms[w.form] ??= like(w.form);
const began = Date.now(), O = oozed(score, forms), { N, steps, rate, P, E } = O; say(`${score.time} s, ${N} grains, worked out in ${Date.now() - began} ms`);
// How far apart its grains lie (they should lie as they like to), how it fills its place, how quick it and its eyes are.
let tight = 9, loose = 0, jump = [0, 0], high = 0, wide = 0;
for (let s = 0; s < steps; s += 20) { const X = P.subarray(3 * N * s, 3 * N * (s + 1)); let sum = 0; for (let i = 0; i < N; i++) { let d = 9; for (let j = 0; j < N; j++) if (j !== i) d = Math.min(d, Math.hypot(X[3 * i] - X[3 * j], X[3 * i + 1] - X[3 * j + 1], X[3 * i + 2] - X[3 * j + 2])); sum += d; high = Math.max(high, X[3 * i + 1]); wide = Math.max(wide, Math.hypot(X[3 * i], X[3 * i + 2])); } const m = sum / N / SPACE; tight = Math.min(tight, m); loose = Math.max(loose, m); if (s % 120 === 0) { let lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < 3 * N; i++) { lo[i % 3] = Math.min(lo[i % 3], X[i]); hi[i % 3] = Math.max(hi[i % 3], X[i]); } say(`  ${s / rate} s: ${hi.map((v, e) => (v - lo[e]).toFixed(2)).join(' x ')} m, spaced ${m.toFixed(2)}`); } }
for (let s = 1; s < steps; s++) for (const k of [0, 8]) { const v = Math.hypot(E[16 * s + k] - E[16 * s - 16 + k], E[16 * s + k + 1] - E[16 * s - 15 + k], E[16 * s + k + 2] - E[16 * s - 14 + k]) * rate; if (v > jump[0]) jump = [v, s / rate]; }
say(`its grains lie ${tight.toFixed(2)} to ${loose.toFixed(2)} of how far apart they like to; ${high.toFixed(2)} m high, ${wide.toFixed(2)} out; fastest ${O.say.fastest.toFixed(1)} m/s; an eye at most ${jump[0].toFixed(1)} m/s, at ${jump[1].toFixed(2)}`);
if (tight < 0.5) fail('it is crushed'); if (jump[0] > 14) fail('an eye jumps');
for (let i = 0; i < E.length; i++) if (!Number.isFinite(E[i])) { fail('something is no number'); break; }
// Kept in 0.1 mm, its eyes after it.
const Q = new Int16Array(3 * N * steps); for (let i = 0; i < Q.length; i++) Q[i] = Math.max(-32767, Math.min(32767, Math.round(P[i] * 5000)));const W = Float32Array.from({ length: steps }, (_, s) => O.wide(s / rate));
fs.writeFileSync(`${HOME}/viewer/gone/${name}.bin`, Buffer.concat([Buffer.from(Q.buffer), Buffer.alloc(Q.byteLength % 4), Buffer.from(E.buffer), Buffer.from(W.buffer)])); fs.writeFileSync(`${HOME}/viewer/gone/${name}.json`, JSON.stringify({ time: score.time, rate, N, steps }));
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
