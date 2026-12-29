// Whether a blow could carry any force: where on the weapon it lands, and whether the legs stand behind it. A pose can be possible for every joint and still push nothing.
const D = 57.2958, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, half = (a, b) => a.map((v, i) => (v + b[i]) / 2);
const bend = (a, b, c) => Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(b, a)), unit(sub(c, b)))))) * D;

/** What a hit is made of, or null where nothing is hit or the track lacks the bones. `lands`: 0 at the hand, 1 at the tip. Feet in m from the hips, towards what is hit; knees, elbow in degrees of bend. */
export function force(T) {
    const hit = T.events.find((e) => e.what === 'hit')?.t; if (hit === undefined || !T.target || !['legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'armR', 'foreR', 'handR'].every((b) => T.bones.includes(b))) return null;
    const f = Math.round(hit * T.hz), P = (b) => { const k = 3 * T.bones.indexOf(b); return T.at[f].slice(k, k + 3); }, g = T.target[f]; if (!g || !T.tip[f]) return null;
    const axis = Array.isArray(g[0]) ? half(g[0], g[1]) : g.a ? half(g.a, g.b) : null; if (!axis) return null;
    const hips = half(P('legL'), P('legR')), to = unit([axis[0] - hips[0], 0, axis[2] - hips[2]]), hand = P('handR'), tip = T.tip[f][1], along = (p) => dot(sub(p, hips), to);
    let near = Infinity, lands = 0; for (let k = 0; k <= 60; k++) { const p = hand.map((v, i) => v + (tip[i] - v) * k / 60), d = Math.hypot(p[0] - axis[0], p[2] - axis[2]); if (d < near) { near = d; lands = k / 60; } }
    const feet = [along(P('footL')), along(P('footR'))], fore = feet[0] > feet[1] ? 'L' : 'R', hind = fore === 'L' ? 'R' : 'L', knee = (n) => bend(P('leg' + n), P('shin' + n), P('foot' + n));
    return { t: hit, lands, ahead: Math.max(...feet), behind: -Math.min(...feet), foreKnee: knee(fore), hindKnee: knee(hind), elbow: bend(P('armR'), P('foreR'), hand) };
}

/** The same as finds: [what, how bad, a sentence]. */
export function forceless(q) {
    const out = []; if (!q) return out; const pct = Math.round(q.lands * 100);
    if (q.lands < 0.5) out.push(['by the hand', 1 + (0.5 - q.lands) * 8, `it lands ${pct} % of the way from hand to tip: no swing left there, he stands too near`]);
    if (q.lands > 0.88) out.push(['by the tip', 1 + (q.lands - 0.88) * 12, `it lands ${pct} % of the way from hand to tip: it would glance off, he stands too far`]);
    if (q.behind < 0.2) out.push(['no brace', 1 + (0.2 - q.behind) * 10, `the hinder foot is ${Math.round(q.behind * 100)} cm behind the hips: nothing holds against the blow`]);
    if (q.foreKnee < 22) out.push(['no brace', 1 + (22 - q.foreKnee) / 12, `the fore knee is bent ${Math.round(q.foreKnee)} degrees: no weight has gone on to it`]);
    return out;
}
