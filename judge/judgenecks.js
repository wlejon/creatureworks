// Judges what the heads of one that has more than one do (duets.js, yoke.js), and keeps each for the viewer:  <name> -> viewer/gone/scold_<name's rest>_a and _b
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/judgenecks.js -- <home> <name> [picture.png]      (its body's file, viewer/gone/<name>, is made first: judge/judgecourse.js)
import { yoked } from "../motion/yoke.js";
import { DUETS } from "../acts/duets.js"; import { ownAct } from "../acts/load.js";
const fs = require('fs'), [HOME, name, picture] = bro.app.argv, score = DUETS[name] ?? await ownAct('DUETS', name), say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
if (!score) throw new Error(`no duet called ${name}: ${Object.keys(DUETS).join(', ')}`);
const raw = fs.readFileSync(`${HOME}/viewer/gone/${name}.bin`), about = JSON.parse(fs.readFileSync(`${HOME}/viewer/gone/${name}.json`, 'utf8')), body = JSON.parse(fs.readFileSync(`${HOME}/maps/twain_body.json`, 'utf8')), head = JSON.parse(fs.readFileSync(`${HOME}/maps/scold_body.json`, 'utf8'));
const S = yoked({ body: { about, all: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) }, head, seats: score.seats, on: 'chest' }, { ...score, rest: body.bones.find((b) => b.name === 'chest').at }), { rate, time, bones } = S, n = Math.floor(time * rate), nb = bones.length;
const F = S.heads.map((h) => Array.from({ length: n }, (_, s) => h(s / rate))), len = (a) => Math.hypot(a[0], a[1], a[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]);
for (const [i, f] of F.entries()) {
    const who = 'ab'[i]; if (!f.every((q) => Number.isFinite(q.at.reduce((a, v) => a + v, 0)))) { fail(`${who} is nowhere: not a number`); continue; }
    let short = [0, 0], bent = [0, 0, 0], twist = [0, 0], spun = [0, 0], fast = [0, 0], hard = [0, 0], jolts = [];
    for (let s = 1; s + 1 < n; s++) {
        const q = f[s], t = s / rate; if (q.short > short[0]) short = [q.short, t]; if (Math.abs(q.twist) > Math.abs(twist[0])) twist = [q.twist, t];
        for (let k = 1; k + 1 < q.J.length; k++) { const a = sub(q.J[k], q.J[k - 1]), b = sub(q.J[k + 1], q.J[k]), c = Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / len(a) / len(b))); if (c > bent[0]) bent = [c, t, k]; }
        const turn = f[s + 1].H.reduce((a, v, k) => a + v * f[s - 1].H[k], 0), w = Math.acos(Math.max(-1, Math.min(1, (turn - 1) / 2))) * rate / 2; if (w > spun[0]) spun = [w, t];
        const p = q.J.at(-1), v = len(sub(f[s + 1].J.at(-1), f[s - 1].J.at(-1))) * rate / 2, a = len(p.map((c, e) => f[s + 1].J.at(-1)[e] - 2 * c + f[s - 1].J.at(-1)[e])) * rate * rate / 9.81; if (v > fast[0]) fast = [v, t]; if (a > hard[0]) hard = [a, t];
        // (Its neck's middle: where a bad curve jumps, though its head does not.)
        for (let k = 2; k < 8; k++) { const j = len(q.J[k].map((c, e) => f[s + 1].J[k][e] - 2 * c + f[s - 1].J[k][e])) * rate * rate / 9.81; if (j > 9) jolts.push([t, j]); }
    }
    say(`${who}: its neck bends ${(57.3 * bent[0]).toFixed(0)} deg at joint ${bent[2]} at ${bent[1].toFixed(1)}, is wrung ${(57.3 * twist[0]).toFixed(0)} at ${twist[1].toFixed(1)}; ${(100 * short[0]).toFixed(1)} cm short at ${short[1].toFixed(1)}`); if (bent[0] > 0.75) fail(`${who}'s neck is folded`); if (Math.abs(twist[0]) > 2.3) fail(`${who}'s neck is wrung`); if (short[0] > 0.03) fail(`${who} cannot reach`);
    say(`${who}: its head goes ${fast[0].toFixed(1)} m/s at ${fast[1].toFixed(1)}, pushed ${hard[0].toFixed(1)} g at ${hard[1].toFixed(1)}, turns ${spun[0].toFixed(1)} rad/s at ${spun[1].toFixed(1)}`); if (hard[0] > (score.hard ?? 7)) fail(`${who}'s head is thrown`); if (spun[0] > 16) fail(`${who}'s head spins`);
    if (jolts.length) { const w = jolts.reduce((a, b) => (b[1] > a[1] ? b : a)); (w[1] > 16 ? fail : say)(`${who}'s neck jumps ${jolts.length} times, most at ${w[0].toFixed(2)}: ${w[1].toFixed(0)} g`); }
}
if (!fails.length || F.every((f) => Number.isFinite(f[0].at[0]))) {
    // The two of them out of each other: their necks, and their heads (three balls each).
    const R = (k) => 0.12 - 0.062 * Math.min(1, k / 4), balls = (q) => [...q.J.slice(2, 9).map((p, k) => [p, R(k + 2)]), ...[[0, 0.07, 0.0, 0.1], [0, 0.06, 0.16, 0.075], [0, 0.0, 0.29, 0.055]].map(([x, y, z, r]) => [app(q.H, [x, y, z]).map((v, e) => v + q.J.at(-1)[e]), r])];
    let deep = [0, 0, 0, 0]; for (let s = 0; s < n; s += 3) { const A = balls(F[0][s]), B = balls(F[1][s]); for (const [a, [p, r]] of A.entries()) for (const [b, [q, u]] of B.entries()) { const d = r + u - len(sub(p, q)); if (d > deep[0]) deep = [d, s / rate, a, b]; } }
    say(`deepest in one another ${(100 * deep[0]).toFixed(1)} cm at ${deep[1].toFixed(1)} (${deep[2]}, ${deep[3]})`); if (deep[0] > (score.tight ?? 0.025)) fail('they go through one another');
}
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
const life = F[0][0].life.length, wide = 16 * nb + 4 + 4 + life;
for (const [i, f] of F.entries()) {
    const all = new Float32Array(wide * n), file = `${HOME}/viewer/gone/${name.replace(/^[a-z]+/, 'scold')}_${'ab'[i]}`; for (const [s, q] of f.entries()) { all.set(q.at, wide * s); all.set([0.3, 0.3, 0.3, 0.3, ...q.where, ...q.life], wide * s + 16 * nb); }
    fs.writeFileSync(`${file}.bin`, new Uint8Array(all.buffer)); fs.writeFileSync(`${file}.json`, JSON.stringify({ time, rate, steps: n, wide, legs: 4, names: bones.map((b) => b.name), over: [], marks: {}, scale: 1, high: 1.1, life }));
}
