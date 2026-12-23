// What an ear hears of a world (world.js's sourcesOf) from where it is: each thing half as loud at twice as far, and from its own side. The engine does this while it is watched (viewer/heard.js); this is for a film, whose frames take as long as they take.
//   placeOf(world, source, t, middle, ear) -> [x, y, z]: where in the scene a source is at `t`      middle: where the creature is seen to be; ear: { pos, right, forward, up }
//   listener(world) -> { fill(out, t, pace, ear, middle, loops), cut() }      out: left and right by turns at 48 kHz, from `t` on
/** How loud all of it is played, against the scale it is told on: so that the loudest calls, from where they are looked at, are not held down by the engine's limiter. */
export const PLAYED = 0.35;
/** No nearer than this to anything (m, as it is made): one would be inside it. */
export const NEAREST = 0.25;
const at = (P, hz, t) => { const x = Math.max(0, Math.min(P.length / 3 - 1.001, t * hz)), i = Math.floor(x), k = x - i; return [0, 1, 2].map((e) => P[3 * i + e] + (P[3 * i + 3 + e] - P[3 * i + e]) * k); };
export function placeOf(world, s, t, middle, ear) {
    const P = world.path, from = world.fixed && !s.about ? null : middle; let p; if (s.where) p = s.where; else { const way = P?.[s.rides] ?? P?.body; p = way ? at(way, P.hz, t) : null; if (!p) p = world.fixed ? middle.slice() : [0, 0, 0]; }
    if (from) p = p.map((v, e) => v + from[e]); return s.aside ? p.map((v, e) => v + s.aside * ear.right[e]) : p;
}
/** How loud to either side, and how much of its top is left (Hz), from there. */
function sides(world, s, p, ear) { const d = p.map((v, e) => v - ear.pos[e]), far = Math.hypot(...d) || 1e-6, side = (d[0] * ear.right[0] + d[1] * ear.right[1] + d[2] * ear.right[2]) / far, g = s.gain / (world.real * Math.max(NEAREST, far)), q = (Math.max(-1, Math.min(1, side)) * 0.8 + 1) * Math.PI / 4; return [g * Math.SQRT2 * Math.cos(q), g * Math.SQRT2 * Math.sin(q)]; }

export function listener(world) {
    const RATE = world.rate, was = new Map(); let next = null;
    return {
        cut() { was.clear(); next = null; },
        fill(out, t, pace, ear, middle, loops) {
            const n = out.length / 2, long = world.long, on = next !== null && Math.abs(next - t) < 0.02; if (!on) was.clear(); next = t + n * pace / RATE; const u0 = loops ? t % long : t, { left, right } = world.place, len = left.length;
            const add = (L, R, from, [l0, r0], [l1, r1], round) => { for (let i = 0; i < n; i++) { let p = from + i * pace; if (p < 0) continue; if (round) p %= L.length; const a = Math.floor(p), k = p - a, b = round ? (a + 1) % L.length : a + 1; if (b >= L.length) break; const w = i / n; out[2 * i] += (l0 + (l1 - l0) * w) * (L[a] + (L[b] - L[a]) * k); out[2 * i + 1] += (r0 + (r1 - r0) * w) * (R[a] + (R[b] - R[a]) * k); } };
            add(left, right, u0 * RATE, on ? [PLAYED, PLAYED] : [0, 0], [PLAYED, PLAYED], loops && len > 1);
            for (const [i, s] of (world.sources ?? []).entries()) {
                const a = world.clips[s.clip], lasts = a.length / RATE; for (const back of loops ? [0, long, -long] : [0]) { const since = u0 - s.at + back; if (since > lasts || since + n * pace / RATE < 0) continue; const now = sides(world, s, placeOf(world, s, u0 + back, middle, ear), ear).map((g) => g * PLAYED), k = `${i} ${back}`; add(a, a, since * RATE, was.get(k) ?? now, now, false); was.set(k, now); }
            }
            // (What comes back off the walls or the hills is left out of a film that is taken of the viewer; one that is made of an act alone has it: judge/worksound.js.)
            for (let i = 0; i < out.length; i++) { const v = Math.abs(out[i]); if (v > 0.8) out[i] = Math.sign(out[i]) * (0.8 + 0.2 * Math.tanh((v - 0.8) / 0.2)); }
        },
    };
}
