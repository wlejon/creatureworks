// How a bird flies, at any moment of a clip that comes round again: wings of bones that open, fold, twist and bend, a tail that steers, a head held still.
//   soar(body, spec) -> { time, at(t) -> 16 numbers a bone, wings(t, from), gone(t), far, rate, fluff(t) }
//   judge(body, spec, say) -> what is wrong
//
// spec.beats: how many a clip, all even; spec.glides: [[from, to]...]: between them its wings are held (`hold`); ease: how long it takes to stop and start (s)
// stroke: { tilt: its stroke plane, 0 up and down, 90 ahead and back; mid, amp: (degrees); down: how much of a beat goes down (0.5);
//   fold: how much its wing shuts on the way up (0 to 1); wrist: how far its hand hangs behind its arm (degrees); pitch: [down, up]: its nose-down twist at the hand (degrees); bend: its feathers', under load (degrees);
//   hover: { attack }: its wing turns right over at each end instead }
// hold: { open, flap, hand, bend }: its wings as it glides. Both swell with what it carries.
// spec.moves and spec.flicks: as perch.js's, of yaw, pitch, roll (its head, in the world), bank, nose, heading (its body), fan, tilt, twist (its tail), open, blink, gape
// spec.way(t) -> { p, heading, nose, bank, pitch, loose }: where it has gone to by then (m, degrees), and how much of its sway it has there (0: held still, its bill in a flower)
// spec.sway: { x, y, z, nose, bank, yaw }: waves of gait.js's, small and slow. bob: how much of its beat its body rides (m). ride: how far its head is held still against that (0 to 1)
import { app, mul, rx, ry, rz, wave } from "./gait.js";
import { winged, timeline, spineTo, flatten, other } from "./perch.js";
const RAD = Math.PI / 180, TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export function soar(body, spec) {
    const { bones, rig } = body, T = spec.time, S = spec.stroke, B = Object.fromEntries(bones.map((b, i) => [b.name, i])), rest = (n) => bones[B[n]].at, { val } = timeline(spec), rate = spec.beats / T, down = S.down ?? 0.5, ease = spec.ease ?? 0.35;
    const beating = (t) => (spec.glides ?? []).reduce((s, [a, b]) => { for (const i of [-T, 0, T]) s = Math.min(s, 1 - smooth((t + i - a) / ease) * smooth((b - t - i) / ease)); return s; }, 1);
    /** Where in its beat it is: 0 at the top, pi at the bottom; down and up each in their own share of it. */
    const phase = (t, late = 0) => { let u = t * rate - late; u -= Math.floor(u); return u < down ? Math.PI * u / down : Math.PI * (1 + (u - down) / (1 - down)); };
    const sway = (k, t) => (spec.sway?.[k] ? wave([0, ...spec.sway[k]], t / T) : 0);
    const wingAt = (t, s) => {
        const E = beating(t), H = spec.hold ?? { open: 1, flap: 0 }, steer = s * val('bank', t), th = phase(t), flap = S.mid + S.amp * Math.cos(th), up = Math.max(0, -Math.sin(phase(t, -0.02))), hard = Math.max(0, Math.sin(phase(t, 0.02)));
        if (S.hover) { // (Its whole wing turned over at each end of its stroke: flat as it goes, its edge first both ways.)
            const d = Math.tanh(2.4 * -Math.sin(th - 0.12)) / Math.tanh(2.4), turn = 180 + (90 - S.hover.attack) * d;
            return { M: mul(rx((90 + (S.tilt - 90)) * RAD), mul(rz(flap * RAD), rx(turn * RAD))), o: { open: 1, fore: 0, hand: 0, twist: 0, bend: -S.bend * Math.sin(th) * Math.sign(d || 1) } };
        }
        // (Up: its wrist leads, its elbow and hand shut, its feathers trail; down: spread wide, its tips bent up by what they carry, twisted nose down to pull it on.)
        const open = mix(H.open, 1 - S.fold * up ** 0.8, E) + val('open', t), hand = mix(H.hand ?? 0, S.wrist * Math.sin(phase(t, 0.09)), E), twist = mix(H.twist ?? 0, mix(S.pitch[1], S.pitch[0], smooth(0.5 + 0.8 * Math.sin(phase(t, 0.03)))), E) + steer * 0.16, bend = mix(H.bend * (1 + 0.16 * Math.sin(TAU * t * Math.round(3 * T) / T + s) * (0.5 + 0.5 * Math.sin(TAU * t * 2 / T))), S.bend * (hard - 0.35 * up), E);
        return { M: mul(rx(S.tilt * RAD), rz((mix(H.flap, flap, E) + val('flap', t)) * RAD)), o: { open: Math.max(0, Math.min(1.04, open)), fore: mix(H.fore ?? 0, -0.35 * S.wrist * Math.sin(phase(t, 0.05)), E), hand, twist, bend } };
    };
    const pose = (t, from = t) => {
        const M = new Array(bones.length).fill(null), at = new Array(bones.length), set = (n, m, p) => { const i = B[n]; if (i === undefined) throw new Error(`no bone ${n}`); M[i] = m; at[i] = p; };
        // (Where it goes, if it goes anywhere of its own: how far it is swayed there too.)
        const G = spec.way?.(t) ?? { p: [0, 0, 0], heading: 0, nose: 0, bank: 0, loose: 1 }, k = G.loose, ahead = val('heading', t) + G.heading;
        const E = beating(t), rides = (spec.bob ?? 0) * E * -Math.cos(phase(t, 0.2)), P = add(G.p, [sway('x', t), sway('y', t), sway('z', t)], k), nose = (val('nose', t) + G.nose + k * sway('nose', t)) * RAD + (spec.rock ?? 0) * RAD * E * Math.sin(phase(t, 0.05)), bank = (val('bank', t) + G.bank + k * sway('bank', t)) * RAD;
        const m = mul(ry((ahead + k * sway('yaw', t)) * RAD), mul(rz(-bank), rx(nose))), C = add(rig.middle, P), put = (p) => add(add(C, [0, rides, 0]), app(m, sub(p, rig.middle)));
        set('body', m, put(rest('body')));
        // --- its head: level, looking where it looks, riding none of what its body does that its neck can take up ---
        const H = mul(ry((val('yaw', t) + ahead + 0.4 * k * sway('yaw', t)) * RAD), mul(rx((val('pitch', t) + (G.pitch ?? 0)) * RAD), rz(-(val('roll', t) + 0.25 * bank / RAD) * RAD))), own = put(rest('head')), still = add(add(C, sub(rest('head'), rig.middle)), [0, 0, 0]);
        // (It is held where its body at its mean pitch has it.)
        const calm = add(C, app(mul(ry(ahead * RAD), rx((val('nose', t)) * RAD)), sub(rest('head'), rig.middle))), h = own.map((v, i) => mix(v, calm[i], spec.ride ?? 0.8));
        set('head', H, h); spineTo({ set, put, rest, B, m, H, h });
        set('jaw', mul(H, rx(val('gape', t) * RAD)), add(h, app(H, sub(rest('jaw'), rest('head')))));
        for (const [k, s] of [['+', 1], ['-', -1]]) { const shut = Math.min(1, val('blink', t)); for (const [n, way] of [['lid', 1], ['under', -1]]) set(`${n}${k}`, mul(H, rz(s * way * mix(rig.lids[0], rig.lids[1], shut))), add(h, app(H, sub(rest(`${n}${k}`), rest('head'))))); }
        // --- its wings ---
        for (const [k, s] of [['+', 1], ['-', -1]]) { const { M: F, o } = wingAt(from, s); for (const w of winged(rig.wing, o.open, 0, 0, o)) { const a = app(F, w.at), W = mul(F, w.M), L = s > 0 ? { a, W } : { a: [-a[0], a[1], a[2]], W: other(W) }; set(`${w.name[0]}${k}${w.name[1]}`, mul(m, L.W), put(add([rig.wing.at[0] * s, rig.wing.at[1], rig.wing.at[2]], L.a))); } }
        // --- its tail, late after its body, and its feet, tucked up ---
        const R = rest('tail'), late = 0.07, up = mul(m, mul(rz((val('twist', t) + 0.5 * val('bank', t)) * -RAD), rx(rig.tail.fly + (val('tilt', t) + sway('tail', t)) * RAD - 0.6 * (spec.rock ?? 0) * RAD * E * Math.sin(phase(t, 0.05 + late * rate))))), fan = val('fan', t) + (spec.fans ?? 0) * E * Math.max(0, Math.sin(phase(t)));
        set('tail', up, put(R)); rig.tail.feathers.forEach((f, i) => set(`t${i}`, mul(up, ry(-(f.side * (2.2 + fan)) * RAD)), add(put(R), app(up, [f.side * 0.006, f.up, 0]))));
        for (const [k, s] of [['+', 1], ['-', -1]]) {
            const [a, b, c] = rig.tuck, swing = sway('legs', t + 0.1 * s), hip = put([rig.hip[0] * s, rig.hip[1], rig.hip[2]]), A = mul(m, rx((a + swing) * RAD)), knee = add(hip, app(A, [0, -rig.leg[0], 0])), Q = mul(m, rx((b + swing) * RAD)), foot = add(knee, app(Q, [0, -rig.leg[1], 0])), Z = mul(m, rx((c + swing) * RAD));
            set(`shin${k}`, A, hip); set(`shank${k}`, Q, knee); set(`foot${k}`, Z, foot);
            rig.toes.forEach((g, i) => { const w = g.back ? -1 : 1, V = mul(Z, mul(ry(g.turn * 0.4 * RAD * s), rx(w * 0.9))), N = mul(V, rx(w * 1.1)); set(`toe${k}${i}`, V, foot); set(`nail${k}${i}`, N, add(foot, app(V, [0, 0, w * g.long * 0.5]))); });
        }
        for (let i = 0; i < bones.length; i++) if (!M[i]) throw new Error(`${bones[i].name} is not placed`);
        return { M, at };
    };
    const go = spec.pace ?? 0;
    return { time: T, at: (t) => flatten(pose(t)), wings: (t, from) => flatten(pose(from, t)), pose, gone: (t) => go * t, far: go * T, rate, beating, phase, val, fluff: (t) => val('fluff', t), index: B };
}

/** Its flight measured: its wings against its body and each other, how wide it opens and shuts, how still its head is, whether its clip comes round. */
export function judge(body, spec, say) {
    const F = soar(body, spec), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, T = F.time, { rig, bones } = body, n = Math.max(480, spec.beats * 24), J = Array.from({ length: n }, (_, i) => F.pose(T * i / n)), ix = F.index;
    const tipsOf = (p, k) => rig.wing.feathers.map((f, i) => { const g = ix[`g${k}${i}`] ?? ix[`f${k}${i}`], far = ix[`g${k}${i}`] ? f.long * 0.6 : f.long; return add(p.at[g], app(p.M[g], [0, 0, -far])); });
    let reach = [9, 0], high = [9, -9], met = [0], into = [0]; const C = rig.round; // (its body, as a thick line [a, b, r])
    J.forEach((p, i) => {
        const t = T * i / n, m = p.M[ix.body], o = p.at[ix.body], L = tipsOf(p, '+'), tip = L[0].map((_, e) => Math.max(...L.map((q) => q[e]))), far = L.reduce((b, q) => (q[0] > b[0] ? q : b)), w = add(o, app(m, sub(rig.wing.at, bones[ix.body].at)));
        reach = [Math.min(reach[0], far[0]), Math.max(reach[1], far[0])]; const a = Math.atan2(far[1] - w[1], far[0] - w[0]) / RAD; high = [Math.min(high[0], a), Math.max(high[1], a)];
        for (const [e, q] of L.entries()) { const x = app([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]], sub(q, o)), v = add(x, bones[ix.body].at); if (-v[0] > met[0]) met = [-v[0], t]; const ab = sub(C[1], C[0]), u = Math.max(0, Math.min(1, dot(sub(v, C[0]), ab) / dot(ab, ab))), deep = C[2] - len(sub(v, add(C[0], ab, u))); if (deep > into[0]) into = [deep, t, e]; }
        if (tip.some((v) => Number.isNaN(v))) fail(`no number at ${t}`);
    });
    say(`it spreads ${(200 * reach[1]).toFixed(0)} cm, ${(100 * reach[0] / reach[1]).toFixed(0)}% of that at its least; its tips go from ${high[0].toFixed(0)} to ${high[1].toFixed(0)} degrees up`);
    if (met[0] > 0.02) fail(`its wings pass through each other by ${(100 * met[0]).toFixed(1)} cm at ${met[1].toFixed(2)} s`); if (into[0] > 0.02) fail(`its wing tips go ${(100 * into[0]).toFixed(1)} cm into its body (feather ${into[2]}, on its ${rig.wing.feathers[into[2]].on}) at ${into[1].toFixed(2)} s`);
    const span = (f) => { const v = J.map(f); return Math.max(...v) - Math.min(...v); }, bodyY = span((p) => p.at[ix.body][1]), dy = (k) => { const v = J.map((p) => p.at[ix[k]][1]); let m = 0; for (let i = 0; i < n; i++) m += (v[(i + 1) % n] - 2 * v[i] + v[(i + n - 1) % n]) ** 2; return Math.sqrt(m / n); };
    say(`its body rides ${(100 * bodyY).toFixed(1)} cm; its head is shaken ${(100 * dy('head') / dy('body')).toFixed(0)}% as hard`); if (spec.ride && dy('head') > 0.6 * dy('body')) fail('its head is thrown about with its body');
    const A = F.pose(0), Z = F.pose(T - 1e-9); let gap = 0; for (let i = 0; i < A.at.length; i++) gap = Math.max(gap, len(sub(A.at[i], Z.at[i])), ...A.M[i].map((v, e) => Math.abs(v - Z.M[i][e]))); if (gap > 2e-3) fail(`its clip does not come round: ${gap.toFixed(3)} off`);
    // (Nothing turns faster than its own beat does: no bone snaps.)
    let worst = [0]; for (let i = 0; i < n; i++) { const p = J[i], q = J[(i + 1) % n], r = J[(i + n - 1) % n]; for (let b = 0; b < bones.length; b++) { if (/^(lid|under|jaw)/.test(bones[b].name)) continue; const j = len(p.at[b].map((v, e) => q.at[b][e] - 2 * v + r.at[b][e])) * (n / T) ** 2; if (j > worst[0]) worst = [j, bones[b].name, T * i / n]; } }
    const lim = (TAU * F.rate) ** 2 * reach[1] * 2.2; say(`hardest pulled: ${worst[1]}, at ${worst[2].toFixed(2)} s, ${(100 * worst[0] / lim).toFixed(0)}% of what a wing may be`); if (worst[0] > lim) fail(`${worst[1]} jerks at ${worst[2].toFixed(2)} s`);
    return fails;
}
