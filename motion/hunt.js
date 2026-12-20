// A bird after something on the ground, each with its own course (trip.js's flight, course.js's way): where the one runs in the other's world.
//   HUNT[name] = { bird, flight, prey (its course), strikes (s), put: [x, z] where the prey's own [0, 0] is, turn (rad) }
//   into(hunt, scale) -> (p, yaw) -> [x, y, z, yaw]: a place of the prey's, in its own metres, in the world.
//   judgeHunt(body, trip, hunt, prey, say) -> what is wrong
export const HUNT = {
    // The eagle's feet come down where the mouse would have been, had it not thrown itself aside a tenth of a second before.
    mouse: { bird: 'eagle', flight: 'eagle_hunt', prey: 'mouse_dodge', strikes: 5.48, put: [0, -0.86], turn: 0 },
};
export function into({ put, turn }, scale) { const c = Math.cos(turn), s = Math.sin(turn); return ([x, y, z], yaw = 0) => [put[0] + scale * (c * x + s * z), scale * y, put[1] + scale * (c * z - s * x), yaw + turn]; }
/** prey: { time, where(t) -> [x, y, z, yaw], bones(t) -> [[x, y, z] in its own metres...] } */
export function judgeHunt(body, F, hunt, prey, scale, say) {
    const fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, place = into(hunt, scale), feet = body.bones.map((b, i) => [b.name, i]).filter(([n]) => /^(foot|toe)/.test(n)), others = body.bones.map((b, i) => [b.name, i]).filter(([n]) => /^(body|head|tail|t\d|g[+-]|f[+-])/.test(n));
    let near = [9, 0, ''], brush = [9, 0, ''];
    for (let t = 0; t < Math.min(F.time, prey.time); t += 1 / 400) {
        const P = F.pose(t), M = prey.bones(t).map((p) => place(p)); if (Math.hypot(P.at[0][1] - M[0][1], P.at[0][2] - M[0][2]) > 3) continue;
        for (const [set, into_] of [[feet, 0], [others, 1]]) for (const [n, i] of set) for (const m of M) { const d = Math.hypot(...P.at[i].map((v, k) => v - m[k])); if (into_ ? d < brush[0] : d < near[0]) { if (into_) brush = [d, t, n]; else near = [d, t, n]; } }
    }
    const w = (t) => { const [x, y, z] = prey.where(t); return place([x, y, z]); };
    say(`its feet come within ${(100 * near[0]).toFixed(1)} cm of it, at ${near[1].toFixed(2)} (${near[2]}); the rest of it within ${(100 * brush[0]).toFixed(0)} cm (${brush[2]} at ${brush[1].toFixed(2)}); it is at ${w(hunt.strikes).map((v) => v.toFixed(2)).slice(0, 3)} as they strike, and stops at ${w(prey.time).map((v) => v.toFixed(2)).slice(0, 3)}`);
    if (near[0] < 0.035) fail('it has it'); if (near[0] > 0.2) fail('it is not near it'); if (Math.abs(near[1] - hunt.strikes) > 0.12) fail('its feet are nearest at another time than it strikes'); if (brush[0] < 0.03) fail('it goes over it');
    return fails;
}
