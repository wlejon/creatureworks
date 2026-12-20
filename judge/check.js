// Judges a motion by measuring it, since it cannot be watched: for any number of
// legs, in three dimensions. Says what it found, and FAIL for what is wrong.
//   bro-headless --no-gpu <app> judge/check.js -- <body.json> <motion.json>
// A motion: { time (s), long (m gone in it), steps: [{ at: 16 numbers a bone }] (or a, y, z, of one in its own plane),
//   plan?: { pairs: [{ legs: [i, j], lag: [least, most] }], down?: per leg [from, to] } }
const fs = require('fs'), TAU = 2 * Math.PI;

/** Each step's joints, [x, y, z] a bone, whichever way the motion is written. */
export function joints(body, motion) {
    return motion.steps.map((p) => body.bones.map((b, i) => (p.at ? [p.at[16 * i + 12], p.at[16 * i + 13], p.at[16 * i + 14]] : [b.at[0], p.y[i], p.z[i]])));
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.sqrt(dot(a, a));
/** How near two segments come. */
function between(p, q, r, s) {
    const d1 = sub(q, p), d2 = sub(s, r), w = sub(p, r), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, w), c = dot(d1, w), b = dot(d1, d2), den = a * e - b * b, cl = (v) => Math.max(0, Math.min(1, v));
    let u = den > 1e-12 ? cl((b * f - c * e) / den) : 0, t = e > 1e-12 ? (b * u + f) / e : 0;
    if (t < 0) { t = 0; u = cl(-c / a); } else if (t > 1) { t = 1; u = cl((b - c) / a); }
    return len([0, 1, 2].map((k) => p[k] + d1[k] * u - r[k] - d2[k] * t));
}
/** How thick each bone's flesh is about the line to its next joint (m), a leg's bones only. */
export function thickness(body) {
    const r = new Map();
    for (const leg of body.legs) for (let k = 0; k < (leg.joints ?? 4) - 1; k++) {
        const b = leg.bone + k, p = body.bones[b].at, q = body.bones[b + 1].at, d = sub(q, p), l2 = dot(d, d), all = [];
        for (let i = 0; i < body.y.length; i++) for (let j = 0; j < 4; j++) if (body.b[4 * i + j] === b && body.w[4 * i + j] > 0.6) { const v = sub([body.x[i], body.y[i], body.z[i]], p), t = dot(v, d) / l2; if (t > 0.1 && t < 0.9) all.push(len(sub(v, d.map((c) => c * t)))); }
        all.sort((a, b) => a - b);
        r.set(b, all.length ? all[all.length >> 1] : 0.01);
    }
    return r;
}

export function check(body, motion, say = () => {}) {
    const J = joints(body, motion), S = J.length, wrap = (s) => ((s % S) + S) % S, fails = [], dt = motion.time / S, deg = (a) => a * 180 / Math.PI;
    const tag = body.legs.map((l, i) => l.name ?? `${l.fore ? 'fore' : 'hind'}${l.side > 0 ? '+' : '-'}`), end = (l) => l.bone + (l.joints ?? 4) - 1;
    const tall = Math.max(...body.legs.map((l) => len(sub(body.bones[l.bone].at, body.bones[end(l)].at)))), fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
    // --- how long its bones are: as they were built, all through ---
    let stretch = [0, ''];
    for (const p of J) for (const l of body.legs) for (let b = l.bone + 1; b <= end(l); b++) { const a = len(sub(body.bones[b].at, body.bones[b - 1].at)), e = Math.abs(len(sub(p[b], p[b - 1])) / a - 1); if (e > stretch[0]) stretch = [e, body.bones[b].name]; }
    if (stretch[0] > 0.02) fail(`bones stretch: ${stretch[1]} by ${(100 * stretch[0]).toFixed(0)}%`);
    // --- nothing of its trunk, neck or tail under the ground ---
    { const own = new Set(body.legs.flatMap((l) => Array.from({ length: l.joints ?? 4 }, (_, k) => l.bone + k))); let deep = [0, '', 0]; for (const [s, p] of J.entries()) for (const [i, b] of body.bones.entries()) if (!own.has(i) && -p[i][1] > deep[0]) deep = [-p[i][1], b.name, s / S]; if (deep[0] > 0) fail(`${deep[1]} goes ${(100 * deep[0]).toFixed(1)} cm under the ground at ${deep[2].toFixed(2)}`); }
    // --- how far each leg swings ---
    const swing = body.legs.map((l) => J.map((p) => Math.atan2(p[end(l)][2] - p[l.bone][2], p[l.bone][1] - p[end(l)][1])));
    for (const [i, a] of swing.entries()) { const hi = Math.max(...a), lo = Math.min(...a); say(`${tag[i]} swings ${deg(hi).toFixed(0)} ahead (at ${(a.indexOf(hi) / S).toFixed(2)}) to ${deg(-lo).toFixed(0)} behind (at ${(a.indexOf(lo) / S).toFixed(2)})`); }
    // --- its feet: when each is down, and whether it stays where it was put ---
    const toe = (s, i) => motion.tips?.[s][i] ?? J[s][end(body.legs[i])], floor = body.legs.map((l) => (motion.tips ? l.tip[1] : body.bones[end(l)].at[1])), down = body.legs.map((l, i) => J.map((_, s) => toe(s, i)[1] < floor[i] + (motion.tips ? 0.0012 : 0.006) * tall));
    let sunk = [0, ''];
    for (let s = 0; s < S; s++) for (let i = 0; i < body.legs.length; i++) { const d = floor[i] - toe(s, i)[1]; if (d > sunk[0]) sunk = [d, tag[i]]; }
    if (sunk[0] > 0.02 * tall) fail(`${sunk[1]} goes ${(100 * sunk[0]).toFixed(1)} cm into the ground`);
    if (motion.long) {
        let slid = [0, ''];
        for (const i of body.legs.keys()) {
            let near = 0;
            // (While it is down and was, and will be: not as it lands or leaves.)
            for (let s = 0; s < S; s++) if (down[i][wrap(s - 2)] && down[i][s] && down[i][wrap(s + 1)] && down[i][wrap(s + 2)]) { const a = toe(s, i), b = toe(wrap(s + 1), i); near += Math.hypot(b[0] - a[0], b[2] - a[2] + motion.long / S); }
            if (near > slid[0]) slid = [near, `${tag[i]}, ${Array.from({ length: S }, (_, s) => s).filter((s) => down[i][wrap(s - 2)] && down[i][s] && down[i][wrap(s + 2)] && Math.hypot(toe(wrap(s + 1), i)[0] - toe(s, i)[0], toe(wrap(s + 1), i)[2] - toe(s, i)[2] + motion.long / S) > 0.004).map((s) => (s / S).toFixed(2)).join(" ")}`];
        }
        say(`feet slide ${(1000 * slid[0]).toFixed(1)} mm at most over a step (${slid[1]})`);
        if (slid[0] > 0.04 * tall) fail(`${slid[1]} slides ${(100 * slid[0]).toFixed(1)} cm while it is down`);
    }
    say(`feet down: ${tag.map((t, i) => `${t} ${down[i].map((d, s) => (s % Math.ceil(S / 40) ? '' : d ? '#' : '.')).join('')}`).join('  ')}`);
    // --- each pair: how far apart in the cycle its two are ---
    const pairs = motion.plan?.pairs ?? pairsOf(body).map((legs) => ({ legs, lag: [0.06, 0.5] }));
    for (const { legs: [p, q], lag } of pairs) {
        const mean = (a) => a.reduce((s, v) => s + v) / S, mp = mean(swing[p]), mq = mean(swing[q]);
        let best = [-Infinity, 0];
        for (let d = 0; d < S; d++) { let e = 0; for (let s = 0; s < S; s++) e += (swing[p][s] - mp) * (swing[q][wrap(s + d)] - mq); if (e > best[0]) best = [e, d]; }
        const apart = Math.min(best[1], S - best[1]) / S;
        say(`${tag[p]} and ${tag[q]} are ${apart.toFixed(2)} of a cycle apart`);
        if (apart < lag[0] - 0.005 || apart > lag[1] + 0.005) fail(`${tag[p]} and ${tag[q]} go ${apart < lag[0] ? 'together' : 'too far apart'}: ${apart.toFixed(2)} of a cycle, ${lag.join(' to ')} wanted`);
        const reach = (a) => Math.max(...a) - Math.min(...a), uneven = Math.abs(reach(swing[p]) - reach(swing[q]));
        if (uneven > 0.21) fail(`${tag[p]} and ${tag[q]} swing unevenly: ${deg(reach(swing[p])).toFixed(0)} and ${deg(reach(swing[q])).toFixed(0)} degrees`);
    }
    // --- its trunk, neck and head: its back bends along its length, its neck gives, its head is steady ---
    if (motion.steps[0].at && body.bones.some((b) => b.name === 'pelvis')) {
        const of = (n) => body.bones.findIndex((b) => b.name === n), pitch = (b) => { let last = 0; return motion.steps.map(({ at: m }) => { let a = Math.atan2(m[16 * b + 6], m[16 * b + 5]); a -= TAU * Math.round((a - last) / TAU); last = a; return a; }); }, range = (a) => deg(Math.max(...a) - Math.min(...a));
        const line = ['pelvis', 'loin', 'chest', 'neck0', 'neck1', 'neck2', 'head'].map(of).filter((b) => b >= 0), P = line.map(pitch), bends = P.slice(1).map((p, i) => range(p.map((v, s) => v - P[i][s]))), name = (i) => body.bones[line[i]].name;
        const chest = line.indexOf(of('chest')), head = line.length - 1, rise = (b) => { const y = J.map((p) => p[b][1]); return 100 * (Math.max(...y) - Math.min(...y)); };
        say(`it bends ${bends.map((v, i) => `${name(i + 1)} ${v.toFixed(0)}`).join(', ')}; its chest rocks ${range(P[chest]).toFixed(0)} and its head ${range(P[head]).toFixed(0)} degrees; they rise and fall ${rise(line[chest]).toFixed(1)} and ${rise(line[head]).toFixed(1)} cm`);
        // (All ways at once, its chest as its hips see it: how far that turns from where it is on the whole.)
        const [hip, rib] = [of('pelvis'), of('chest')], seen = motion.steps.map(({ at: m }) => Array.from({ length: 9 }, (_, e) => { const r = Math.floor(e / 3), c = e % 3; return m[16 * hip + 4 * r] * m[16 * rib + 4 * c] + m[16 * hip + 4 * r + 1] * m[16 * rib + 4 * c + 1] + m[16 * hip + 4 * r + 2] * m[16 * rib + 4 * c + 2]; }));
        const apart = (a, b) => deg(Math.acos(Math.max(-1, Math.min(1, (a.reduce((s, v, e) => s + v * b[e], 0) - 1) / 2)))), gives = Math.max(...seen.map((a) => Math.max(...seen.map((b) => apart(a, b)))));
        say(`its trunk gives ${gives.toFixed(1)} degrees between its hips and its chest, all ways together`);
        const back = bends.slice(0, chest), sum = back.reduce((a, b) => a + b, 0);
        if (Math.max(...back) > 26) fail(`its back hinges at its ${name(back.indexOf(Math.max(...back)) + 1)}: ${Math.max(...back).toFixed(0)} of ${sum.toFixed(0)} degrees`);
        if (range(P[head]) > 7 && range(P[head]) > 0.5 * range(P[chest])) fail(`its head rocks with its chest: ${range(P[head]).toFixed(0)} degrees`);
        if (range(P[chest]) > 8 && range(P[head]) < 0.27 * range(P[chest])) fail(`its head is held too still: it rocks ${range(P[head]).toFixed(0)} degrees, its chest ${range(P[chest]).toFixed(0)}`);
        if (range(P[chest]) > 8 && Math.max(...bends.slice(chest)) < 0.35 * range(P[chest])) fail('its neck is stiff');
        // (3 cm of a hind's, whose hip is 0.93 m up: of a bigger one, as much more.)
        const big = Math.max(1, body.bones[body.legs[0].bone].at[1] / 0.93);
        if (rise(line[head]) > 1.15 * Math.max(3 * big, rise(line[chest]))) fail(`its head is thrown: ${rise(line[head]).toFixed(1)} cm up and down`);
    }
    // --- its limbs: none through another ---
    // (`toed`: its last bone runs on to its foot's tip.)
    const thick = thickness(body), hits = new Map(), last = (l) => end(l) + (l.toed ? 1 : 0), to = (s, p, l, i) => (i === end(body.legs[l]) ? toe(s, l) : p[i + 1]);
    for (const l of body.legs) if (l.toed) thick.set(end(l), 0.4 * thick.get(end(l) - 1));
    for (const [s, p] of J.entries()) for (let a = 0; a < body.legs.length; a++) for (let b = a + 1; b < body.legs.length; b++) for (let i = body.legs[a].bone + (body.legs[a].free ?? 1); i < last(body.legs[a]); i++) for (let j = body.legs[b].bone + (body.legs[b].free ?? 1); j < last(body.legs[b]); j++) {
        const in_ = thick.get(i) + thick.get(j) - between(p[i], to(s, p, a, i), p[j], to(s, p, b, j));
        if (in_ > 0.12 * (thick.get(i) + thick.get(j))) { const k = `${tag[a]} and ${tag[b]}`, h = hits.get(k); if (!h || in_ > h[0]) hits.set(k, [in_, s / S]); }
    }
    for (const [k, [d, s]] of hits) fail(`${k} pass through each other, ${(100 * d).toFixed(1)} cm deep at ${s.toFixed(2)}`);
    // --- how smoothly each joint goes: its sharpest change of pace against its usual ---
    let sharp = [0, '', 0];
    for (let b = 0; b < body.bones.length; b++) {
        const acc = J.map((_, s) => len([0, 1, 2].map((k) => J[wrap(s + 1)][b][k] - 2 * J[s][b][k] + J[wrap(s - 1)][b][k]))), usual = Math.sqrt(acc.reduce((s, v) => s + v * v, 0) / S), top = Math.max(...acc), g = top / (dt * dt) / 9.81;
        if (usual > 0 && top / usual > sharp[0] && top > 0.002 * tall) sharp = [top / usual, body.bones[b].name, acc.indexOf(top) / S, g];
    }
    say(`sharpest: ${sharp[1]} at ${sharp[2].toFixed(2)}, ${sharp[0].toFixed(1)} times its usual`);
    if (sharp[0] > 5) fail(`${sharp[1]} jerks at ${sharp[2].toFixed(2)}, ${sharp[0].toFixed(1)} times its usual`);
    // --- its weight: in the air it falls ---
    if (motion.long) {
        const air = J.map((_, s) => !down.some((d) => d[s])), trunk = J.map((p) => { const top = [...new Set(body.legs.map((l) => l.bone))]; return top.reduce((s, b) => s + p[b][1], 0) / top.length; });
        say(`in the air ${(100 * air.filter(Boolean).length / S).toFixed(0)}% of it; its trunk rises and falls ${(100 * (Math.max(...trunk) - Math.min(...trunk))).toFixed(1)} cm`);
        let pull = 0, many = 0;
        for (let s = 0; s < S; s++) if (air[wrap(s - 3)] && air[s] && air[wrap(s + 3)]) { pull += (trunk[wrap(s + 3)] - 2 * trunk[s] + trunk[wrap(s - 3)]) / (9 * dt * dt); many++; }
        if (many > 3) { pull /= many; say(`in the air it falls at ${(-pull).toFixed(1)} m/s2`); const G = motion.gravity ?? 9.81; if (pull > -0.4 * G || pull < -1.8 * G) fail(`in the air it falls at ${(-pull).toFixed(1)} m/s2, not ${G.toFixed(1)}`); }
    }
    return fails;
}
export function pairsOf(body) {
    const out = [];
    for (const [i, l] of body.legs.entries()) if (l.side > 0) { const j = body.legs.findIndex((m) => m.side < 0 && Math.abs(body.bones[m.bone].at[2] - body.bones[l.bone].at[2]) < 1e-3 && Math.abs(body.bones[m.bone].at[0] + body.bones[l.bone].at[0]) < 1e-3); if (j >= 0) out.push([i, j]); }
    return out;
}
