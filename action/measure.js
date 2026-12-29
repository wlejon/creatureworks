// What a blow, a parry, a throw, a dodge is like as motion: measured from a track, and what is wrong with it said in words.
//   track: { name, hz, tall (m), bones: [name...], at: [[x, y, z, x, y, z, ...] a moment], feet: [bone, bone], hips: [left, right], shoulders: [left, right], hand: bone,
//            tip: [[base xyz, tip xyz] a moment] (what it strikes with), target: [{ a, b, r } a moment] (a capsule, or null), answer: [[x, y, z] a moment] (a place on what is hit),
//            events: [{ t, what: 'key' | 'begin' | 'hit' | 'end' }], hold: s (a pause meant at a hit) }
//   measure(track) -> { v (speeds, m/s), turn (deg/s), chain, touch, finds: [{ what, t, bad (1: at the limit of what passes), says }] }
// Kept apart on purpose: what is measured here, and what is only seen in pictures. A find is where to look.
import { joints } from './joints.js';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Between two stretches a..b and c..d: how far, and where on the first. */
export function apart(a, b, c, d) {
    const u = sub(b, a), v = sub(d, c), w = sub(a, c), A = dot(u, u), B = dot(u, v), C = dot(v, v), D = dot(u, w), E = dot(v, w), det = A * C - B * B; let s = det > 1e-9 ? clamp((B * E - C * D) / det) : 0, t = C > 1e-9 ? clamp((B * s + E) / C) : 0; s = A > 1e-9 ? clamp((B * t - D) / A) : 0;
    const p = a.map((x, k) => x + u[k] * s), q = c.map((x, k) => x + v[k] * t); return { far: len(sub(p, q)), s, p, q };
}
export function measure(T) {
    const n = T.at.length, hz = T.hz, B = (name) => T.bones.indexOf(name), P = (f, name) => { const k = 3 * B(name); return [T.at[f][k], T.at[f][k + 1], T.at[f][k + 2]]; }, frames = Array.from({ length: n }, (_, f) => f);
    const speed = (at) => frames.map((f) => { const a = Math.max(0, f - 1), b = Math.min(n - 1, f + 1); return len(sub(at(b), at(a))) * hz / (b - a); });
    const yaw = (pair) => { let was = null; return frames.map((f) => { const d = sub(P(f, pair[1]), P(f, pair[0])); let a = Math.atan2(d[2], d[0]) * 57.2958; if (was !== null) a -= 360 * Math.round((a - was) / 360); return (was = a); }); }, rate = (a) => frames.map((f) => { const p = Math.max(0, f - 1), q = Math.min(n - 1, f + 1); return (a[q] - a[p]) * hz / (q - p); });
    const mid = (f, pair) => P(f, pair[0]).map((v, k) => (v + P(f, pair[1])[k]) / 2), yaws = { hips: yaw(T.hips), shoulders: yaw(T.shoulders) };
    const v = { tip: speed((f) => T.tip[f][1]), hand: speed((f) => P(f, T.hand)), shoulders: speed((f) => mid(f, T.shoulders)), hips: speed((f) => mid(f, T.hips)), feet: T.feet.map((b) => speed((f) => P(f, b))) }, turn = { hips: rate(yaws.hips), shoulders: rate(yaws.shoulders) };
    const when = (what, q = 0) => T.events.filter((e) => e.what === what)[q]?.t, begin = when('begin') ?? 0, end = when('end') ?? (n - 1) / hz, F = (t) => Math.max(0, Math.min(n - 1, Math.round(t * hz))), f0 = F(begin), f1 = F(end), hit = when('hit'), finds = [], say = (what, t, bad, says) => finds.push({ what, t, bad, says }), tall = T.tall;
    const top = (a, p = f0, q = f1) => { let k = p; for (let f = p; f <= q; f++) if (Math.abs(a[f]) > Math.abs(a[k])) k = f; return k; }, range = (a) => { const s = a.slice(f0, f1 + 1); return Math.max(...s) - Math.min(...s); }, go = (at) => { let far = 0; for (let f = f0; f <= f1; f++) far = Math.max(far, len(sub(at(f), at(f0)))); return far; };
    // 1. One flow: between two moments of speed it does not all but stop. (Turning back from the wind-up is a stop that is meant: the slowest moment before the blow's own top speed is left out.)
    const peak = top(v.tip), tops = []; for (let f = f0 + 1; f < f1; f++) if (v.tip[f] >= v.tip[f - 1] && v.tip[f] > v.tip[f + 1] && v.tip[f] > 0.06 * v.tip[peak]) tops.push(f);
    const dips = []; for (let i = 0; i + 1 < tops.length; i++) { let low = tops[i]; for (let f = tops[i]; f <= tops[i + 1]; f++) if (v.tip[f] < v.tip[low]) low = f; const less = Math.min(v.tip[tops[i]], v.tip[tops[i + 1]]); if (v.tip[low] < 0.55 * less) dips.push({ f: low, share: v.tip[low] / less, from: tops[i], to: tops[i + 1] }); }
    const wound = dips.filter((d) => d.f < peak).sort((a, b) => v.tip[a.f] - v.tip[b.f])[0], held = hit !== undefined ? [hit - 0.02, hit + (T.hold || 0) + 0.06] : [9, 9]; for (const d of dips) { const t = d.f / hz; if (d === wound || (t > held[0] && t < held[1])) continue; say('stop', t, 2 * (1 - d.share), `the weapon all but stops on its way (${v.tip[d.from].toFixed(1)}, ${v.tip[d.f].toFixed(1)}, ${v.tip[d.to].toFixed(1)} m/s)`); }
    // 2. The whole body does it: hips lead, then the shoulders, then the hand, then the tip.
    const from = wound?.f ?? f0, lead = { hips: top(turn.hips, from, Math.min(f1, peak + Math.round(hz * 0.05))), shoulders: top(turn.shoulders, from, Math.min(f1, peak + Math.round(hz * 0.05))), hand: top(v.hand, from, Math.min(f1, peak + Math.round(hz * 0.05))), tip: peak }, does = { hips: range(yaws.hips), shoulders: range(yaws.shoulders), weight: go((f) => mid(f, T.hips)) / tall, feet: T.feet.map((b) => go((f) => P(f, b)) / tall) };
    if (does.hips < 15) say('dead hips', begin, 15 / Math.max(3, does.hips), `the hips turn ${does.hips.toFixed(0)} degrees: only the arm strikes`);
    if (does.shoulders < 35) say('dead shoulders', begin, 35 / Math.max(7, does.shoulders), `the shoulders turn ${does.shoulders.toFixed(0)} degrees`);
    if (does.weight < 0.05) say('no weight', begin, 0.05 / Math.max(0.01, does.weight), `the hips move ${(does.weight * tall * 100).toFixed(0)} cm: no weight goes into it`);
    const apart0 = len(sub(P(f0, T.feet[0]), P(f0, T.feet[1]))); if (Math.max(...does.feet) < 0.06 && apart0 < 0.2 * tall /* (one who stands ready to strike need not step) */) say('planted', begin, 0.06 / Math.max(0.012, ...does.feet), `neither foot moves (${(Math.max(...does.feet) * tall * 100).toFixed(0)} cm)`);
    const order = ['hips', 'shoulders', 'hand', 'tip'], chain = Object.fromEntries(order.map((k) => [k, (lead[k] - peak) / hz])); for (let i = 0; i < 3; i++) if (lead[order[i]] - lead[order[i + 1]] > 0.017 * hz && !(i < 2 && does.hips < 15)) say('order', lead[order[i]] / hz, 1 + (lead[order[i]] - lead[order[i + 1]]) / hz / 0.05, `the ${order[i]} are fastest ${((lead[order[i]] - lead[order[i + 1]]) / hz * 1000).toFixed(0)} ms after the ${order[i + 1]}: it is not thrown from the ground up`);
    if (new Set(order.map((k) => lead[k])).size === 1) say('at once', peak / hz, 1.5, 'hips, shoulders, hand and tip are fastest at the same moment: nothing follows anything');
    // 3. It winds up, and it comes out of it slowly.
    const windup = wound ? wound.f - f0 : 0, after = f1 - peak; if (!wound) say('no wind-up', begin, 1.5, 'it does not draw back first'); if (after < peak - f0) say('cut short', peak / hz, 1.2, `it takes ${(after / hz * 1000).toFixed(0)} ms to come to rest, and took ${((peak - f0) / hz * 1000).toFixed(0)} to its top speed`);
    // 4. It stands: where its weight is, over its feet.
    let off = 0, offAt = f0; for (let f = f0; f <= f1; f++) { const h = mid(f, T.hips), s = mid(f, T.shoulders), m = [0.55 * h[0] + 0.45 * s[0], 0, 0.55 * h[2] + 0.45 * s[2]], [a, b] = T.feet.map((k) => { const p = P(f, k); return [p[0], 0, p[2]]; }), d = apart(a, b, m, m).far; if (d > off) { off = d; offAt = f; } } if (off > 0.13 * tall) say('falls', offAt / hz, off / (0.13 * tall), `its weight is ${(off * 100).toFixed(0)} cm outside its feet`);
    // 5. Feet that are down stay.
    const slides = T.feet.map((b, i) => { let far = 0, at = 0, sum = 0; const floor = Math.min(...frames.map((f) => P(f, b)[1])); for (let f = f0 + 1; f <= f1; f++) { const p = P(f, b), q = P(f - 1, b); if (Math.max(p[1], q[1]) < floor + 0.012) { sum += Math.hypot(p[0] - q[0], p[2] - q[2]); } else sum = 0; if (sum > far) { far = sum; at = f; } } if (far > 0.03) say('slides', at / hz, far / 0.03, `${b} goes ${(far * 100).toFixed(0)} cm over the ground without being lifted`); return far; });
    // 6. Jolts: a joint that is not where the moments a thirtieth of a second about it say.
    let jolt = 0, joltAt = 0, who = ''; const w = Math.max(1, Math.round(hz / 60)); for (const b of T.bones) for (let f = w * 2; f < n - w * 2; f++) { const t = f / hz; if (t > held[0] - 0.02 && t < held[1]) continue; const p = P(f, b), q = [-2, -1, 1, 2].map((k) => P(f + k * w, b)), e = len(p.map((x, c) => x - (-q[0][c] + 4 * q[1][c] + 4 * q[2][c] - q[3][c]) / 6)); const path = len(sub(q[1], q[0])) + len(sub(q[2], q[1])) + len(sub(q[3], q[2])); if (e < 0.22 * path) continue; /* (quick, and round a bend: no jolt) */ if (e > jolt) { jolt = e; joltAt = f; who = b; } } if (jolt > 0.012) say('jolt', joltAt / hz, jolt / 0.012, `${who} jumps ${(jolt * 1000).toFixed(0)} mm off its own path`);
    // 7. Contact: does it touch, when, how deep, and what becomes of both.
    let touch = null; if (T.target?.some(Boolean)) {
        const d = frames.map((f) => { const g = T.target[f]; if (!g) return 9; return apart(T.tip[f][0], T.tip[f][1], g.a, g.b).far - g.r; }), first = d.findIndex((x, f) => f >= from && x <= 0.015), least = d.indexOf(Math.min(...d.slice(f0, f1 + 1)));
        touch = { d, first: first < 0 ? null : first / hz, deep: Math.max(0, -d[least]), hit };
        if (first < 0) { if (hit !== undefined) say('miss', hit, 3, `it counts as a hit, and the weapon never comes nearer than ${(d[least] * 100).toFixed(0)} cm`); }
        else {
            if (hit !== undefined && Math.abs(first / hz - hit) > 0.018) say('late', hit, Math.abs(first / hz - hit) / 0.018, `it counts as a hit ${(Math.abs(first / hz - hit) * 1000).toFixed(0)} ms ${hit < first / hz ? 'before' : 'after'} the weapon is there`);
            if (touch.deep > 0.05) say('goes through', least / hz, touch.deep / 0.05, `the weapon goes ${(touch.deep * 100).toFixed(0)} cm into it`);
            if (T.solid) { let sunk = 0, when = 0; for (let f = f0; f < n; f++) { const d = within(T.tip[f], T.solid[f]); if (d > sunk) { sunk = d; when = f; } } touch.sunk = sunk; if (sunk > 0.05) say('sinks in', when / hz, sunk / 0.05, `the weapon is ${(sunk * 100).toFixed(0)} cm inside the thing as it is drawn`); let deep = 0, at = 0, long = 0; for (let f = Math.min(n - 1, first + Math.round(hz * ((T.hold || 0) + 0.06))); f < n; f++) { const d = within(T.tip[f], T.solid[f]); if (d > 0.008) long++; if (d > deep) { deep = d; at = f; } } touch.lies = deep; if (long / hz > 0.02) say('lies in it', at / hz, Math.max(1, deep / 0.02), `after the blow the weapon is ${(deep * 100).toFixed(0)} cm inside it, for ${(long / hz * 1000).toFixed(0)} ms`); }
            const vin = v.tip[Math.max(0, first - 1)], g = Math.min(n - 1, first + Math.round(hz * 0.05)), vout = Math.min(...v.tip.slice(first, g + 1)); touch.keeps = vout / vin; if (touch.keeps > 0.6) say('meets nothing', first / hz, touch.keeps / 0.6, `the weapon keeps ${(100 * touch.keeps).toFixed(0)} % of its speed: it might as well be air`);
            if (T.answer) { const a = (f) => T.answer[Math.min(n - 1, f)], dv = (f) => len(sub(a(f + 1), a(f))) * hz; let f = first; while (f < n - 1 && dv(f) < 0.15) f++; touch.answers = f >= n - 1 ? null : (f - first) / hz; if (touch.answers === null || touch.answers > 0.034) say('no answer', first / hz, touch.answers === null ? 3 : touch.answers / 0.034, touch.answers === null ? 'what is hit does not move at all' : `what is hit moves ${(touch.answers * 1000).toFixed(0)} ms after the touch`);
                else { const push = sub(a(first + Math.round(hz * 0.08)), a(first)), way = sub(T.tip[first][1], T.tip[Math.max(0, first - 2)][1]), c = dot(push, way) / ((len(push) * len(way)) || 1); touch.along = c; if (c < 0.3) say('wrong way', first / hz, 1.5, 'what is hit does not go the way it was struck'); } }
        }
    }
    const key = when('key'); let seen = null; if (key !== undefined) { const k = F(key); for (let f = k; f < n; f++) if (len(sub(P(f, T.hand), P(k, T.hand))) > 0.03) { seen = (f - k) / hz; break; } if (seen === null || seen > 0.05) say('late to begin', key, seen === null ? 3 : seen / 0.05, `the hand has gone 3 cm only ${seen === null ? 'never' : (seen * 1000).toFixed(0) + ' ms after the key'}`); }
    const J = T.bones.includes('f0aR') ? joints(T) : null; if (J) finds.push(...J.finds);
    finds.sort((a, b) => b.bad - a.bad); return { angles: J?.angles, v, turn, yaws, chain, does, touch, slides, windup: windup / hz, peak: peak / hz, top: v.tip[peak], dips: dips.map((d) => ({ t: d.f / hz, share: d.share, wound: d === wound })), off, jolt, seen, finds };
}

/** How deep a weapon [guard, tip] is in a cylinder with flat ends { a, b, r }: 0 when it is outside. */
export function within([p, q], { a, b, r }) {
    const ax = sub(b, a), l = len(ax), u = ax.map((x) => x / l); let deep = 0;
    for (let k = 0; k <= 40; k++) { const w = p.map((x, i) => x + (q[i] - x) * k / 40 - a[i]), h = dot(w, u), out = Math.sqrt(Math.max(0, dot(w, w) - h * h)); deep = Math.max(deep, Math.min(r - out, h, l - h)); }
    return deep;
}
