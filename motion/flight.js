// How a winged insect flies, at any moment of a clip that comes round again: where every bone is.
//   flight(body, spec) -> { time, at(t) -> 16 numbers a bone, wings(t, from) (the same, its wings' bones alone as they are then, the rest as at `from`), gone(t) (how far the camera has gone on) }
//   judge(body, spec, say) -> what is wrong
//
// A wing is bones in a row from its root, each turned for itself: later and more turned toward its tip, as a thin wing bends and twists.
// It beats in its stroke plane, whose normal leans `tilt` ahead of straight up (0: it sweeps ahead and back; 90: up and down).
//   beats: how many a clip; amp, mid: how far it beats each way and about where (up or back +); attack: its slope through the air (degrees), `up` as it comes back (less: it slices up edge on);
//   turnLag: how late it turns over (of a beat); twist: how much flatter (degrees) its tip goes; bend: how late its tip is (of a beat); lag: its whole beat
// glides: [[from, to] (s), where its wings are held (degrees)]: it beats in between
// spec.go: { x, y, z: [[when (s), how long it takes, how far (m)]...] }: its darts. The camera follows, slower. lean: how far it leans (radians for each m/s2)
// spec.bob: how hard its beat throws it, in its weights; gravity in its own size (9.81 times how much bigger it is built); thrown: the beat's part in its pitch, its tail's
// spec.sink: how far it sinks and climbs between gliding and beating (m)
import { app, mul, rx, ry, rz, wave } from "./gait.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, RAD = Math.PI / 180, add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export function flight(body, spec) {
    const { bones, wings } = body, T = spec.time, nb = bones.length, of = (n) => { const i = bones.findIndex((b) => b.name === n); if (i < 0) throw new Error(`no bone ${n}`); return i; };
    const turns = new Map(Object.entries(spec.turn ?? {}).map(([n, w]) => [of(n), w])), winged = new Map(wings.flatMap((w) => w.bones.map((b, k) => [b, { w, k }])));
    const rise = (t, [when, long, far], wide) => { let s = 0; for (let i = -3; i <= 3; i++) s += 0.5 * (Math.tanh(1.8 * (t - when + i * T) / (long * wide)) - Math.tanh(1.8 * (-when + i * T) / (long * wide))); return far * s; };
    const goes = (axis, t, wide) => (spec.go?.[axis] ?? []).reduce((s, d) => s + rise(t, d, wide), 0);
    // (Where it is from where the camera is: the mean of it taken off.)
    const off = Object.fromEntries(['x', 'y', 'z'].map((a) => { let s = 0; for (let i = 0; i < 200; i++) s += goes(a, T * i / 200, 1) - goes(a, T * i / 200, 3); return [a, s / 200]; }));
    const place = (t) => ['x', 'y', 'z'].map((a) => goes(a, t, 1) - goes(a, t, 3) - off[a] + (spec.sway?.[a] ? wave([0, ...spec.sway[a]], t / T) : 0));
    const pace = (t, h = 0.01) => { const a = ['x', 'y', 'z'].map((k) => [goes(k, t - h, 1), goes(k, t, 1), goes(k, t + h, 1)]); return a.map(([p, q, r]) => (r - 2 * q + p) / (h * h)); };
    // How much it beats, 0 gliding to 1.
    const ease = spec.ease ?? 0.1, beating = (t) => (spec.glides ?? []).reduce((s, [[a, b]]) => { for (const i of [-T, 0, T]) s = Math.min(s, 1 - smooth((t + i - a) / ease) * smooth((b - t - i) / ease)); return s; }, 1), held = (t) => { let best = [2, 0]; for (const [[a, b], h] of spec.glides ?? []) for (const i of [-T, 0, T]) { const d = Math.max(a - t - i, t + i - b); if (d < best[0]) best = [d, h]; } return best[1] * RAD; };
    // Sinking as it glides and climbing as it beats: its pull less its mean, twice summed.
    const N = 600, sunk = new Float64Array(N + 1);
    if (spec.sink) { const a = Array.from({ length: N }, (_, i) => beating(T * i / N)), even = (v) => { const m = v.reduce((s, x) => s + x, 0) / N; return v.map((x) => x - m); }, sum = (v) => { let s = 0; return v.map((x) => (s += x)); }; const y = even(sum(even(sum(even(a))))), most = Math.max(...y) - Math.min(...y); for (let i = 0; i <= N; i++) sunk[i] = y[i % N] * spec.sink / most; }
    const sinking = (t) => { const f = ((t / T % 1) + 1) % 1 * N, i = Math.floor(f); return sunk[i] + (sunk[i + 1] - sunk[i]) * (f - i); };
    /** A wing's bone `k`: how it is turned, in the frame of what it hangs from. */
    const turned = ({ side, set, bones: B }, k, t) => {
        const w = spec.wings[set], far = k / (B.length - 1), th = TAU * (w.beats * t / T - (w.lag ?? 0)), E = beating(t), glide = held(t), tilt = w.tilt * RAD;
        const angle = w.mid * RAD + w.amp * RAD * Math.cos(th - TAU * (w.bend ?? 0.04) * far * far), phi = glide + (angle - glide) * E;
        const d = Math.tanh(2.2 * Math.sin(th - TAU * ((w.turnLag ?? 0) + (w.bend ?? 0.04) * far))) / Math.tanh(2.2), flat = (mix(w.up ?? w.attack, w.attack, (d + 1) / 2) - (w.twist ?? 0) * far) * RAD, psi = Math.PI / 2 - E * d * (Math.PI / 2 - flat);
        const C = Math.cos(phi), S = Math.sin(phi), n = [0, Math.cos(tilt), Math.sin(tilt)], m = [0, Math.sin(tilt), -Math.cos(tilt)], s = [C, m[1] * S, m[2] * S], down = [S, -m[1] * C, -m[2] * C], c = add(down.map((v) => v * Math.cos(psi)), n, Math.sin(psi)), y = cross(c, s);
        // (Its right one is its left one in a mirror.)
        return side > 0 ? [s[0], y[0], c[0], s[1], y[1], c[1], s[2], y[2], c[2]] : [s[0], -y[0], -c[0], -s[1], y[1], c[1], -s[2], y[2], c[2]];
    };
    const beats = spec.wings.fore.beats, w = TAU * beats / T;
    const all = (t, from = t) => {
        const M = new Array(nb), at = new Array(nb), u = t / T;
        for (let i = 0; i < nb; i++) {
            const b = bones[i], wing = winged.get(i);
            if (wing) { const p = wing.w.on, k = wing.k; M[i] = mul(M[p], turned(wing.w, k, from)); at[i] = k ? add(at[i - 1], app(M[i - 1], sub(b.at, bones[i - 1].at))) : add(at[p], app(M[p], sub(b.at, bones[p].at))); continue; }
            const v = turns.get(i); let m = v ? mul(ry(wave(v[1], u)), mul(rx(wave(v[0], u)), rz(wave(v[2], u)))) : null;
            const thrown = spec.thrown?.[b.name]; if (thrown) m = mul(m ?? ry(0), rx(thrown[0] * RAD * beating(t) * Math.cos(w * t - TAU * thrown[1])));
            if (b.parent < 0) { const a = pace(t), k = spec.lean ?? 0, lim = (v) => 0.5 * Math.tanh(2 * k * v); M[i] = mul(ry(wave(v?.[1], u)), mul(rz(wave(v?.[2], u) - lim(a[0])), mul(rx(lim(a[2])), thrown ? mul(rx(wave(v?.[0], u)), rx(thrown[0] * RAD * beating(t) * Math.cos(w * t - TAU * thrown[1]))) : rx(wave(v?.[0], u))))); at[i] = add(add(b.at, place(t)), [0, sinking(t) - (spec.bob ?? 0) * spec.gravity / (w * w) * beating(t) * Math.sin(w * t), 0]); }
            else {
                M[i] = m ? mul(M[b.parent], m) : M[b.parent]; at[i] = add(at[b.parent], app(M[b.parent], sub(b.at, bones[b.parent].at)));
                // (Its head keeps level as its body leans: `level`, 0 to 1, of the lean taken off.)
                if (b.name === 'head' && spec.level) { const P = M[b.parent], roll = Math.atan2(P[3], P[4]), nose = Math.asin(Math.max(-1, Math.min(1, -P[5]))); M[i] = mul(mul(P, mul(rz(-roll * spec.level), rx(-(nose - (spec.nose ?? 0)) * spec.level))), m ?? ry(0)); }
            }
        }
        return Float32Array.from(M.flatMap((m, i) => [m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, ...at[i], 1]));
    };
    return { time: T, at: (t) => all(t), wings: (t, from) => all(from, t), gone: (t) => goes('z', t, 3), far: goes('z', T, 3), beating, rate: beats / T };
}

/** Its flight measured: its wings against its body, each other and the ground; whether what they push holds it up; how smoothly it goes. */
export function judge(body, spec, say) {
    const F = flight(body, spec), { bones, wings } = body, fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, T = F.time, RATE = F.rate, pos = (m, i) => [m[16 * i + 12], m[16 * i + 13], m[16 * i + 14]], col = (m, i, k) => [m[16 * i + 4 * k], m[16 * i + 4 * k + 1], m[16 * i + 4 * k + 2]];
    // Where a wing's own places are: along each bone, at its leading edge, its middle and its trailing edge.
    const places = (m, w) => w.bones.flatMap((b, k) => [0.1, 0.5, 0.9].flatMap((e) => { const s = (k + e) / w.bones.length, [lead, trail] = w.chord(s), c = add(pos(m, b), col(m, b, 0), w.side * e * w.span / w.bones.length); return [lead, (lead + trail) / 2, trail].map((z) => [add(c, col(m, b, 2), z), s, z, b]); }));
    // --- one whole beat in 48, at each of 12 places in the clip ---
    let inside = [0], low = [9], met = [0], tips = wings.map(() => [9, -9]); const push = [0, 0, 0];
    for (let q = 0; q < 12; q++) for (let s = 0; s < 48; s++) {
        const t = (Math.floor(q / 12 * T * RATE) + s / 48) / RATE, h = 0.004 / RATE, on = [0, 0, (F.gone(t + h) - F.gone(t)) / h], m = F.at(t), n = F.at(t + h), P = wings.map((w) => places(m, w)), Q = wings.map((w) => places(n, w));
        for (const [i, w] of wings.entries()) {
            for (const [p, along] of P[i]) { if (p[1] < low[0]) low = [p[1], w.name, t]; if (along > 0.15) for (const [bone, a, b, r] of body.solid) { const M = (v) => { const d = sub(v, bones[bone].at); return add(pos(m, bone), add(add(col(m, bone, 0).map((e) => e * d[0]), col(m, bone, 1), d[1]), col(m, bone, 2), d[2])); }, A = M(a), B = M(b), ab = sub(B, A), u = Math.max(0, Math.min(1, dot(sub(p, A), ab) / dot(ab, ab))), deep = r - len(sub(p, add(A, ab, u))); if (deep > inside[0]) inside = [deep, `${w.name} and ${bones[bone].name}`, t]; } }
            const tip = P[i].at(-2)[0], root = pos(m, w.bones[0]), c = Math.atan2(tip[1] - root[1], w.side * (tip[0] - root[0])) / RAD; tips[i] = [Math.min(tips[i][0], c), Math.max(tips[i][1], c)];
            if (w.side * tip[0] < w.side * pos(m, w.on)[0] - 0.0) { const d = -w.side * (tip[0] - pos(m, w.on)[0]); if (d > met[0]) met = [d, w.name, t]; }
            // (What the air gives: across each strip of it, by how fast it meets it.)
            for (let k = 1; k < P[i].length; k += 3) { const v = add(sub(Q[i][k][0], P[i][k][0]).map((e) => e / h), on), b = P[i][k][3], y = col(m, b, 1), [lead, trail] = w.chord(P[i][k][1]), a = dot(v, y); const f = -a * Math.abs(len(v)) * (lead - trail); for (let e = 0; e < 3; e++) push[e] += f * y[e]; }
        }
    }
    for (const [i, w] of wings.entries()) if (w.side > 0) say(`${w.name}'s tip goes from ${tips[i][0].toFixed(0)} to ${tips[i][1].toFixed(0)} degrees up`);
    if (inside[0] > 0.012) fail(`${inside[1]} pass through each other, ${(100 * inside[0]).toFixed(1)} cm at ${inside[2].toFixed(3)} s`);
    if (met[0] > 0.01) fail(`${met[1]} goes over its middle by ${(100 * met[0]).toFixed(1)} cm, into its other, at ${met[2].toFixed(3)} s`);
    if (low[0] < 0.05) fail(`${low[1]} comes to the ground at ${low[2].toFixed(3)} s`);
    const lean = Math.acos(push[1] / len(push)) / RAD, ahead = Math.atan2(push[2], push[1]) / RAD;
    say(`what its wings push leans ${ahead.toFixed(0)} degrees ahead of up`);
    if (lean > (spec.push ?? 25)) fail(`its wings do not hold it up: they push ${lean.toFixed(0)} degrees off up`);
    // --- fore and hind wings through each other ---
    if (wings.some((w) => w.set === 'hind')) {
        let hit = [0];
        for (let s = 0; s < 96; s++) { const t = s / 96 / RATE, m = F.at(t); for (const a of wings) if (a.set === 'fore') { const b = wings.find((w) => w.set === 'hind' && w.side === a.side); for (const [p, s2, , bone] of places(m, b)) if (s2 > 0.1) { // where it is in the fore one's bone that is as far out
            for (const f of a.bones) { const d = sub(p, pos(m, f)), x = a.side * dot(d, col(m, f, 0)), z = dot(d, col(m, f, 2)), y = dot(d, col(m, f, 1)), long = a.span / a.bones.length, k = a.bones.indexOf(f); if (x < 0 || x > long) continue; const [lead, trail] = a.chord((k + x / long) / a.bones.length), over = Math.min(lead - z, z - trail); if (over > hit[0] && Math.abs(y) < 0.01) hit = [over, t, a.name]; } } } }
        say(`fore and hind wings overlap by ${(100 * hit[0]).toFixed(1)} cm where they meet`);
        if (hit[0] > (spec.overlap ?? 0.03)) fail(`${hit[2]} and its hind one cut through each other, ${(100 * hit[0]).toFixed(1)} cm, at ${hit[1].toFixed(3)} s`);
    }
    // --- its body and its head, all through ---
    const S = 480, J = Array.from({ length: S }, (_, s) => F.at(T * s / S)), range = (a) => Math.max(...a) - Math.min(...a), pitch = (i) => J.map((m) => Math.asin(-col(m, i, 2)[1]) / RAD), roll = (i) => J.map((m) => Math.asin(col(m, i, 0)[1]) / RAD), head = bones.findIndex((b) => b.name === 'head');
    const y = J.map((m) => pos(m, 0)[1]); say(`its body rises and falls ${(100 * range(y)).toFixed(1)} cm, goes ${(100 * range(J.map((m) => pos(m, 0)[0]))).toFixed(1)} side to side and ${(100 * range(J.map((m) => pos(m, 0)[2]))).toFixed(1)} on and back; pitches ${range(pitch(0)).toFixed(0)}, rolls ${range(roll(0)).toFixed(0)} degrees, its head ${range(pitch(head)).toFixed(0)} and ${range(roll(head)).toFixed(0)}`);
    const M = 2400, G = Array.from({ length: M }, (_, s) => pos(F.at(T * s / M), 0)), jump = G.map((_, s) => len([0, 1, 2].map((k) => G[(s + 1) % M][k] - 2 * G[s][k] + G[(s + M - 1) % M][k]))), usual = Math.sqrt(jump.reduce((s, v) => s + v * v, 0) / M), most = Math.max(...jump);
    say(`sharpest change of its pace ${(most / usual).toFixed(1)} times its usual`); if (most / usual > 6) fail(`its body jerks at ${(T * jump.indexOf(most) / M).toFixed(2)} s`);
    const first = F.at(0), last = F.at(T); let gap = 0; for (let i = 0; i < first.length; i++) gap = Math.max(gap, Math.abs(first[i] - last[i])); if (gap > 1e-3) fail(`its clip does not come round: ${gap.toFixed(3)} off`);
    return fails;
}
