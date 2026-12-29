// Whether a blow comes up from the ground: the fore foot is down, then the hips turn on it, then it lands; and having struck, the body goes on turning and is not dragged round.
//   ground(track, from, peak) -> { fore, down, hips, hit (s) }      from: the moment it is drawn back furthest, peak: the tip's top speed
//   groundless(ground) -> [[what, t, bad, says]...]
const D = 57.2958, len = (a) => Math.hypot(...a);
export function ground(T, from, peak) {
    const hz = T.hz, n = T.at.length, P = (f, b) => { const k = 3 * T.bones.indexOf(b); return T.at[f].slice(k, k + 3); }, when = (w) => T.events.find((e) => e.what === w)?.t, f0 = Math.max(0, Math.round((when('begin') ?? 0) * hz)), hit = when('hit'), h = Math.min(n - 1, hit === undefined ? peak : Math.round(hit * hz));
    if (T.feet.length !== 2 || !T.feet.every((b) => T.bones.includes(b.replace('foot', 'toe')))) return null;
    const way = [0, 1, 2].map((c) => T.tip[peak][1][c] - (P(h, T.hips[0])[c] + P(h, T.hips[1])[c]) / 2), ahead = (b) => { const p = P(h, b); return p[0] * way[0] + p[2] * way[2]; }, fore = ahead(T.feet[0]) > ahead(T.feet[1]) ? T.feet[0] : T.feet[1], toe = fore.replace('foot', 'toe');
    // Down for good: the last moment at which its ball goes along or is off the ground.
    let down = null; for (let f = f0 + 1; f < n; f++) { const p = P(f, toe), q = P(f - 1, toe); if (len(p.map((v, c) => v - q[c])) * hz > 0.25 || p[1] > 0.03) down = f; else if (f >= h) break; }
    const yaw = (f) => { const p = P(f, T.hips[0]), q = P(f, T.hips[1]); return Math.atan2(q[2] - p[2], q[0] - p[0]) * D; }, step = (f) => { const d = yaw(f) - yaw(f - 1); return d - 360 * Math.round(d / 360); };
    let top = 0, hips = h; for (let f = f0 + 1; f <= Math.min(n - 1, h + 2); f++) if (Math.abs(step(f)) > Math.abs(top)) { top = step(f); hips = f; }
    // Gone through with nothing in the way: how far the hips turn back while the weapon still goes on.
    let back = 0, sum = 0; const s = Math.sign([...Array(Math.max(1, peak - from)).keys()].reduce((t, k) => t + step(from + 1 + k), 0)); if (hit === undefined) for (let f = peak + 1; f <= Math.min(n - 1, peak + Math.round(0.10 * hz)); f++) { sum += step(f) * s; back = Math.max(back, -sum); }
    return { fore, down: down === null ? null : down / hz, hips: hips / hz, hit: hit === undefined ? null : h / hz, back };
}
export function groundless(g) {
    if (!g) return []; const o = [], ms = (t) => (t * 1000).toFixed(0);
    if (g.down !== null && g.hit !== null && g.down > g.hit - 0.03) o.push(['lands before it stands', g.hit, 1.5 + Math.max(0, g.down - g.hit + 0.03) / 0.03, `the fore foot (${g.fore}) is down only ${ms(Math.abs(g.hit - g.down))} ms ${g.down > g.hit ? 'after' : 'before'} it lands: there is nothing to turn on`]);
    if (g.down !== null && g.hips < g.down - 0.02) o.push(['turns in the air', g.hips, 1 + (g.down - g.hips) / 0.05, `the hips turn fastest ${ms(g.down - g.hips)} ms before the fore foot (${g.fore}) is down`]);
    if (g.back > 6) o.push(['dragged', g.hit ?? g.hips, g.back / 6, `the hips turn back ${g.back.toFixed(0)} degrees while the weapon goes on: it leads him`]);
    return o;
}
