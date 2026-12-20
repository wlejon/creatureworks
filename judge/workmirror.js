// Measures the one over the water and the one in it (motion/mirror.js): bro-headless --no-gpu <app> judge/workmirror.js -- <home> <name>      (tools/judge_all.sh dragonfly_...)
import { FLIER } from "../bodies/flies.js"; import { mirrored } from "../motion/mirror.js";
const [, name] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, began = Date.now(), body = FLIER.dragonfly(), F = mirrored(body, name), nb = body.bones.length; say(`${F.time} s, bones ${body.bones.map((b) => b.name).join(' ')}`);
let low = [9, 0, ''], high = [-9, 0, ''], fast = [0, 0, ''], fast2 = [0, 0, ''], bad = 0, was = null, was2 = null, apart = [0, 0], turned = [0, 0]; const winged = new Set(body.wings.flatMap((w) => w.bones));
for (let s = 0; s < F.time * 60; s++) {
    const t = s / 60, A = F.at(t), B = F.other(t), at = (M, i) => [M[16 * i + 12], M[16 * i + 13], M[16 * i + 14]]; for (const M of [A, B]) for (const v of M) if (!Number.isFinite(v)) bad++;
    for (let i = 0; i < nb; i++) {
        if (winged.has(i)) continue; const p = at(A, i), q = at(B, i); if (p[1] < low[0]) low = [p[1], t, body.bones[i].name]; if (F.there(t) > 0.99 && q[1] > high[0]) high = [q[1], t, body.bones[i].name];
        if (was) { const v = 60 * Math.hypot(...p.map((e, k) => e - at(was, i)[k])), w = 60 * Math.hypot(...q.map((e, k) => e - at(was2, i)[k])); if (v > fast[0]) fast = [v, t, body.bones[i].name]; if (w > fast2[0] && F.there(t) > 0.99) fast2 = [w, t, body.bones[i].name]; }
    }
    if (was) { const c = A[8] * was[8] + A[9] * was[9] + A[10] * was[10], a = 60 * Math.acos(Math.min(1, c)); if (a > turned[0]) turned = [a, t]; }
    if (F.channels.own(t) === 0 && F.there(t) === 1) { const p = at(A, 0), q = at(B, 0), d = Math.hypot(p[0] - q[0], p[1] + q[1], p[2] - q[2]); if (d > apart[0]) apart = [d, t]; } was = A; was2 = B;
}
say(`he: lowest ${(100 * low[0]).toFixed(1)} cm (${low[2]}, ${low[1].toFixed(2)} s), fastest ${fast[0].toFixed(1)} m/s (${fast[2]}, ${fast[1].toFixed(2)} s), turns ${turned[0].toFixed(1)} rad/s at most (${turned[1].toFixed(2)} s)`);
say(`it: highest ${(100 * high[0]).toFixed(1)} cm (${high[2]}, ${high[1].toFixed(2)} s), fastest ${fast2[0].toFixed(1)} m/s (${fast2[2]}, ${fast2[1].toFixed(2)} s); as he does, it is ${(100 * apart[0]).toFixed(1)} cm from where he is in the water at most (${apart[1].toFixed(2)} s); ${Date.now() - began} ms`);
if (low[0] < -0.01) fail('he goes under'); if (high[0] > 0.03) fail('it comes out'); if (fast[0] > 32 || fast2[0] > 32) fail('one jumps from place to place'); if (turned[0] > 40) fail('he turns too fast'); if (apart[0] > 0.12) fail('it is not where it should be'); if (bad) fail('something is no number'); say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
