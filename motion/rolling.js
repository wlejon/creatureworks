// Turning over on the ground: from its belly onto its side, onto its back with its legs in the air, and back or right over. It lies down first and gets up after (lying.js).
//   score.turns: [[t, how far it is turned (rad), over (s)]...]   (its left side going up: more than 0; a half turn is on its back; a whole one, right over)      score.kicks: [[t, how hard its legs go (0..1), over]...]
//   HOW[creature].turns: { over: how much its haunches are heaved up as the hind leg it turns over on goes through under them (m; 0), hips, shoulders (bears.js's: how high its middle lies, every 15 degrees of a half turn), neck: [how far its neck droops to the ground as it lies on its side, how far it is drawn up as it lies on its back] (rad), legs: how far they are let out in the air, of how long they are (0.66), spread: how much further apart its fore feet are as it lies on its back, of that (0): its head comes up between them }
// What act.js makes of it: how it is turned, how high it lies and which way its nose goes by it, how far it has gone sideways (it rolls on the ground, and does not slide), where its legs are, and what its neck does of itself.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI;
/** What is heard of its lying down, turning over and shaking itself, from its score: its knees, its side and its back come to the ground, its hide goes over it. -> sounds (sounds.js's) */
export function laid(score, how, time, { tread, weight, ground, pan = 0, quieter = 1 }) {
    const s = (how.lies?.slow ?? 1) / how.pace, out = [], loud = (0.25 + 0.6 * weight) * quieter, put = (at, graph, gain, seed) => { if (at > 0.02 && at + 0.1 < time) out.push({ at, graph, gain, seed, pan }); };
    // (It tried, and could not: its haunches come down all at once.)
    for (const [i, [, until, high = 1]] of (score.lies ?? []).flatMap((l) => l.at(-1).tries ?? []).entries()) put(until + 0.33 * s, tread(Math.min(1, 1.2 * weight), ground, { hard: 0.8 }), (0.4 + 0.5 * high) * loud, 31 + i);
    for (const [i, [a0, , ...rest]] of (score.lies ?? []).entries()) { const q = rest.at(-1)?.quick ?? 1, a = a0 - (1 - q) * 1.2 * s; for (const [k, d] of [0.52, 0.74].entries()) put(a + d * s, tread(0.75 * weight, ground, { hard: 0.6 }), 0.5 * loud, 3 + 5 * i + k); put(a + 1.55 * s, tread(Math.min(1, 1.3 * weight), ground, { hard: 0.8 }), 0.8 * loud, 5 + 5 * i); put(a + 1.45 * s, { matter: 'rub', weight, ground, long: 0.5 }, 0.2 * loud, 6 + i); }
    let was = 0; for (const [i, [t, to, over]] of (score.turns ?? []).entries()) {
        const far = Math.abs(to - was), flat = Math.abs(Math.sin(to)); put(t + 0.05 * over, { matter: 'rub', weight, ground, long: Math.round(10 * over) / 10 }, 0.3 * loud * clamp(0.35 + 0.5 * far / over), 11 + i);
        if (flat > 0.9 || Math.abs(to) % TAU < 0.1 && far > 1) put(t + 0.72 * over, tread(Math.min(1, 1.4 * weight), ground, { hard: 0.7 }), (was === 0 ? 1 : 0.55) * loud, 17 + i); was = to;
    }
    return out;
}
export function rolling(keys, kicks, body, how, { from, to }) {
    const { hips, shoulders, neck = [0.3, 0.6], legs: out1 = 0.66, spread = 0 } = how.turns, hind = body.legs.find((l) => !l.fore), fore = body.legs.find((l) => l.fore), long = (l) => body.bones[l.bone].at[1], span = body.bones[fore.bone].at[2] - body.bones[hind.bone].at[2];
    const goes = (K) => (t) => { let v = 0; for (const [at, to, over] of K) { if (t <= at) break; v = mix(v, to, smooth(at, at + over, t)); } return v; }, angle = goes(keys), kick = goes(kicks ?? []);
    // (Its height at any turn, the half turns alike; evenly from one to the next.)
    const of = (T, a) => { let u = Math.abs(a) % TAU; if (u > Math.PI) u = TAU - u; const f = Math.min(11.999, u / (Math.PI / 12)), i = Math.floor(f), g = f - i; return mix(T[i], T[i + 1], g); }, rises = (T, a) => of(T, a) - T[0];
    const STEP = 0.01, n = Math.ceil((to - from) / STEP) + 2, went = new Float64Array(n); for (let i = 1; i < n; i++) { const t = from + i * STEP, a = angle(t), r = 0.5 * (of(hips, a) + of(shoulders, a)); went[i] = went[i - 1] - r * (a - angle(t - STEP)); }
    const aside = (t) => { const f = clamp((t - from) / STEP, 0, n - 1.001), i = Math.floor(f); return mix(went[i], went[i + 1], f - i); };
    /** How far it is off its belly, for its legs to come out from under it (0..1). */
    const out = (t) => smooth(0.45, 1.25, Math.abs(((angle(t) + Math.PI) % TAU + TAU) % TAU - Math.PI));
    /** How much its haunches are heaved up as the hind leg it turns over on goes through under them (`turns.over`, m). */
    const over = (t) => { const a = Math.abs(((angle(t) + Math.PI) % TAU + TAU) % TAU - Math.PI); return (how.turns.over ?? 0) * smooth(0, 0.35, a) * (1 - smooth(0.4, 1.2, a)); };
    return {
        angle, aside, out, high: (t) => 0.5 * (rises(hips, angle(t)) + rises(shoulders, angle(t)) + over(t)), nose: (t) => { const a = angle(t); return Math.cos(a) * Math.atan2(rises(hips, a) + over(t) - rises(shoulders, a), span); },
        /** Where its feet are, [hind, fore] each of its side -> [out, up, ahead] from its hip, as it lies folded (`folded`, lying.js's) and as it is turned over: half folded, pedalling, no two together. */
        feet(t, folded) {
            const k = kick(t), w = TAU * 0.85 * how.pace * t, tilt = ((angle(t) + Math.PI) % TAU + TAU) % TAU - Math.PI;
            // (One that lies with its legs beside it: those it turns over on are let out from under it first, before its weight is on them.)
            return [hind, fore].map((l, i) => (side) => { const under = how.lies.out && tilt * side < 0, g = under ? smooth(0.12, 0.95, Math.abs(tilt)) : out(t), g1 = under ? smooth(0.03, i ? 0.5 : 0.36, Math.abs(tilt)) : g /* (down past its belly before they go under it) */, h = long(l), p = w + (side > 0 ? 0 : 2.2) + i * 1.3, up = -(out1 + 0.14 * k * Math.cos(p) + 0.05 * Math.sin(0.7 * t + i + side)) * h, ahead = ((i ? 0.12 : -0.02) + 0.24 * k * Math.sin(p) + 0.04 * Math.sin(0.9 * t + 2 * i + side)) * h; const lies = typeof folded[i] === 'function' ? folded[i](side) : folded[i]; const front = !how.lies.out && i && tilt * side < 0 ? smooth(0.05, 0.35, Math.abs(tilt)) * (1 - smooth(1.2, 1.8, Math.abs(tilt))) * h : 0 /* (the foreleg it turns over on is laid out before it: folded as it lay, it would be pressed up into its breast) */, wide = !how.lies.out ? 0 : under ? (i ? 0.06 : -0.06) * smooth(0.02, 0.3, Math.abs(tilt)) * (1 - g) * h : 0.75 * g * (1 - g) * h; /* (one that lies with its legs beside it brings them round its belly, not through. The hind feet it turns over on go in a little: put out, they turn their hocks in, into its belly) */ return [((how.lies.out ? 0.09 : 0.02) + (i ? spread * smooth(1.6, 2.6, Math.abs(tilt)) : 0)) * h, up, ahead].map((v, e) => mix(lies[e], v, e === 1 ? g1 : g) + [wide, -0.25 * front, 0.7 * front][e]); });
        },
        toe: (t, folded) => { const g = out(t); return [mix(folded[0], 0.5, g), mix(folded[1], 0.7, g)]; },
        /** What its neck does of itself: let down to the ground as it lies on its side, drawn toward its breast as it lies on its back. [x, y] (rad) over the whole of it. */
        neck: (t) => { const a = angle(t), g = out(t); return [g * neck[1] * Math.abs(Math.sin(a / 2)), -g * neck[0] * Math.sin(a) ** 9]; },
    };
}
