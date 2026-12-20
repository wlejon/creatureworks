// Measures the one of smoke (motion/smoke.js): bro-headless --no-gpu <app> judge/worksmoke.js -- <home> <name>      (tools/judge_all.sh smoke_holds)
import { N, smoking } from "../motion/smoke.js";
const [, name] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, F = smoking(name), far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
let fast = [0, 0, 0], bad = 0, was = null, low = [9, 0], apart = [0, 0], quick = [0, 0], old = null; const near = [];
for (let s = 0; s < F.time * 60; s++) {
    const t = s / 60, A = Float32Array.from(F.nodes(t)); for (const v of A) if (!Number.isFinite(v)) bad++; const sd = F.seed(t).at;
    for (let i = 0; i < N; i++) { if (A[12 * i + 3] <= 0) continue; const p = A.subarray(12 * i, 12 * i + 3); if (p[1] < low[0]) low = [p[1], t]; if (was && was[12 * i + 3] > 0) { const v = 60 * far([...p], [...was.subarray(12 * i, 12 * i + 3)]); if (v > fast[0]) fast = [v, t, i]; } }
    for (let i = 1; i < 18; i++) { const a = [...A.subarray(12 * i, 12 * i + 3)], b = [...A.subarray(12 * i - 12, 12 * i - 9)], d = far(a, b); if (A[12 * i + 3] > 0 && d > apart[0]) apart = [d, t]; }
    if (old) { const v = 60 * far(sd, old); if (v > quick[0]) quick = [v, t]; } old = sd; was = A; if (t > 33.5 && t < 38.5) near.push(Math.min(far(sd, F.hand(t, 1)), far(sd, F.hand(t, -1))));
}
say(`${F.time} s, ${N} nodes; fastest ${fast[0].toFixed(1)} m/s (node ${fast[2]}, ${fast[1].toFixed(2)} s); lowest ${low[0].toFixed(2)} m (${low[1].toFixed(2)} s); its body's nodes ${(100 * apart[0]).toFixed(0)} cm apart at most (${apart[1].toFixed(2)} s); the seed ${quick[0].toFixed(1)} m/s at most (${quick[1].toFixed(2)} s); held up ${(100 * Math.min(...near)).toFixed(0)} to ${(100 * Math.max(...near)).toFixed(0)} cm from a hand`);
say(`head, hands, seed: ${[12.3, 20.8, 26.2, 31, 36.5, 47, 51, 54].map((t) => `${t}: ${[F.head(t), F.hand(t, 1), F.hand(t, -1), F.seed(t).at].map((p) => p.map((v) => v.toFixed(2)).join(' ')).join(' | ')}`).join('\n')}`);
if (fast[0] > 8) fail('it jumps from place to place'); if (low[0] < 0.05) fail('it goes into the table'); if (apart[0] > 0.45) fail('its body comes apart'); if (quick[0] > 3) fail('the seed jumps'); if (Math.min(...near) < 0.05) fail('its hand goes through what it holds up'); if (bad) fail('something is no number'); say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
