// When what is seen touches something or beats the air, read off the motion itself as it is made: what its sound is made from (goings.js), so that the one cannot come apart from the other.
//   marksOf(F) -> { falls: [[t, how hard 0..1.5, side -1 | 1]...], beats: [[t, how hard 0..1]...], hum: { hz, loud: [[t, 0..1]...] }, flights: [{ leave, touch, take? }...] }, each if it has it
// F: trip.js's, soar.js's or flight.js's motion, strut.js's, hundred.js's, or what holds one of them (S, F).
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), r3 = (v) => Math.round(1000 * v) / 1000;
/** Feet: foot(t, i) -> [x, y, z], on flat ground: each time one that was up is down. */
function landed(foot, legs, time, RATE) {
    const out = []; for (let i = 0; i < legs.length; i++) { let top = 0, was = foot(0, i)[1], since = 0; for (let s = 1; s < time * RATE; s++) { const y = foot(s / RATE, i)[1]; if (y > 1e-4) { if (was <= 1e-4) since = s; top = Math.max(top, y); } else if (was > 1e-4 && top > 4e-3) { out.push([r3(s / RATE), r3(clamp(0.35 + 0.25 * top * RATE / Math.max(4, s - since), 0.35, 1.5)), legs[i].side ?? 1]); top = 0; } else if (y <= 1e-4) top = 0; was = y; } }
    return out.sort((a, b) => a[0] - b[0]);
}
/** A line of numbers with no more points than it needs. */
const loudly = (f, time, each = 0.04) => { const out = []; for (let t = 0; t <= time + 1e-6; t += each) { const v = r3(clamp(f(Math.min(t, time - 1e-3)))), n = out.length; if (n > 1 && Math.abs(out[n - 1][1] - v) < 0.01 && Math.abs(out[n - 2][1] - v) < 0.01) out[n - 1][0] = r3(t); else out.push([r3(t), v]); } return out; };
export function marksOf(F) {
    if (!F) return undefined; const { time } = F;
    if (F.flights) {
        const beats = []; for (const f of F.flights) { let last = Math.floor(F.read.phase(f.go)); for (let t = f.go; t < Math.min(time, f.still + 1); t += 1 / 480) { const n = Math.floor(F.read.phase(t)); if (n > last) { const e = F.beats(t + 0.03); if (e > 0.12) beats.push([r3(t), r3(clamp(e * (0.55 + 0.45 * Math.hypot(F.read.fy(t), F.read.fz(t)) / 2)))]); } last = n; } }
        return { beats, flights: F.flights.map((f) => ({ leave: r3(f.leave), touch: r3(f.touch), take: f.via && r3(f.leave + f.via.at) })) };
    }
    if (F.wings && F.beating) { if (F.rate > 15) return { hum: { hz: r3(F.rate), loud: loudly(F.beating, time) } }; const beats = []; for (let n = 0; n < Math.round(F.rate * time); n++) { const e = F.beating(n / F.rate); if (e > 0.15) beats.push([r3(n / F.rate), r3(e)]); } return { beats }; }
    if (F.channels && F.F?.rate) return { hum: { hz: r3(F.F.rate), loud: loudly((t) => F.channels.his('beat', t), time) } };
    const S = F.S ?? F; if (S.foot && S.legs) return { falls: landed(S.foot, S.legs, time, S.RATE) };
    return undefined;
}
