// What the bloom is above its roots: its stalk, its two leaves, its flower. Given to reach.js as its `upper`; its roots are reach.js's arms.
// Nothing in it is stiff: each part does what it means to a little after the part below it, and swings past.
//   flower: look [yaw, down] which way it faces (down: -1.57 straight up)      open 0 shut in a bud .. 1 wide .. 1.4 bent back      swirl  its petals wound round one another as it shuts (1)
//           flutter  fine and quick (0..1)      ruffle  each petal going its own way (0..1)      peek [which petal (0 its top, 4 its foot), how far that one opens by itself (rad, - shuts)]     stir  how its stamens move (1)
//   stalk:  (aside: + to its right)      lean [aside, ahead] at its foot (rad)     bend [aside, ahead] all along it (rad, the whole of it)     crook [aside, ahead] low along it and back again above: an S (rad)     sway how much it goes by itself (1)
//   leaves: left, right: each [raise, ahead, curl, turn]: raise from level (rad, up +), ahead of it (rad), curl its end up (+) or down along it (rad, the whole of it), turn its upper side to face ahead (rad). Right does as left does unless told.
//   glow of its stamens' tips (0..1)      blush (1 dark .. -1 pale)      wilt (0..1)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.sqrt(dot(a, a)), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const NECKS = 9, PETALS = 8, STAMENS = 7, BLADE = 6, REST = [0.4937, 0, 0, 0], CONE = 0.85;
export const FLORA = { one: 'open swirl flutter ruffle stir sway glow blush wilt'.split(' '), many: { look: 2, peek: 2, lean: 2, bend: 2, crook: 2, left: 4, right: 4 }, first: { open: 1, swirl: 1, stir: 1, sway: 1, look: [0, 0], left: [0.5, 0.25, -1.1, 0.2], peek: [0, 0] } };
/** `ch`: each channel as a function of time, the many as lists of them. */
export function flora({ t, ch, M, J, of, child, yaw, lx, lz, mul, app, about, euler, drift, flip }) {
    const sway = ch.sway(t), air = (u, k) => 0.5 * drift(0.9 * u, k) + 0.3 * drift(2.1 * u, k + 3), Y = about([0, 1, 0], yaw), out = {};
    child(of.loin, euler(0, 0.35 * ch.lean[1](t) - 0.012 * lz, 0.35 * ch.lean[0](t) + 0.012 * lx));
    // Its stalk: each length bent on the one below it, later the higher it is.
    for (let k = 0; k < NECKS; k++) {
        const u = t - 0.035 * k, s = k / (NECKS - 1), w = (0.6 + 0.8 * s) / NECKS, c = Math.cos(Math.PI * s) * 2.6 / NECKS, soft = (0.4 + 1.5 * s) * 0.02, one = (e, push, n) => (k === 0 ? 0.65 * ch.lean[e](u) : 0) + w * ch.bend[e](u) + c * ch.crook[e](u) + soft * (0.8 * sway * air(u, n) + push);
        child(of[`neck${k}`], euler(0, one(1, -0.35 * lz, 1), one(0, 0.35 * lx, 8)));
    }
    // Its flower faces where it means to: what its stalk has not turned it is taken by the last of the stalk, most at the top.
    const lookAt = (late) => { const a = ch.look[0](t - late) + 0.05 * sway * air(t, 21), d = ch.look[1](t - late) + 0.05 * sway * air(t, 22); return app(Y, [Math.sin(a) * Math.cos(d), -Math.sin(d), Math.cos(a) * Math.cos(d)]); };
    const last = [5, 6, 7, 8], names = [...last.map((k) => `neck${k}`), 'head'], part = [0.14, 0.18, 0.22, 0.24, 0.22], goal = unit(lookAt(0.02));
    {
        child(of.head, [1, 0, 0, 0, 1, 0, 0, 0, 1]); const now = app(M[of.head], [0, 1, 0]), c = cross(now, goal), s = len(c), a = Math.atan2(s, dot(now, goal)), back = flip(M[of.neck4]), axis = s > 1e-6 ? app(back, unit(c)) : [1, 0, 0], own = last.map((k) => mul(flip(M[of[`neck${k - 1}`]]), M[of[`neck${k}`]]));
        // (Turned about one way all through: the way over from where the stalk points to where it looks.)
        let gone = 0; for (const [i, n] of names.entries()) {
            gone += part[i]; const from = i ? names[i - 1] : 'neck4'; if (i < 4) child(of[n], own[i]); else child(of[n], [1, 0, 0, 0, 1, 0, 0, 0, 1]);
            M[of[n]] = mul(about(app(M[of.neck4], axis), a * part[i]), M[of[n]]);
        }
        // (What is still left of it, its head takes: never much.)
        const left = app(M[of.head], [0, 1, 0]), e = cross(left, goal), l = len(e); if (l > 1e-6) M[of.head] = mul(about(unit(e), Math.min(0.6, Math.atan2(l, dot(left, goal)))), M[of.head]); out.off = Math.atan2(l, dot(left, goal));
    }
    // (How its head swings: what its petals feel.)
    const turn = [0, 1].map((e) => ch.look[e](t + 0.05) - ch.look[e](t - 0.05));
    for (let i = 0; i < PETALS; i++) {
        const a = i * TAU / PETALS, side = [Math.cos(a), 0, Math.sin(a)], late = t - 0.018 * ((5 * i) % 8), inner = i % 2, open = ch.open(late), pk = ch.peek[0](t), near = Math.max(0, 1 - Math.abs(((i - pk + 12) % 8) - 4)), fl = ch.flutter(t) * 0.16 * Math.sin(TAU * (9 + 0.7 * (i % 3)) * t + 2.1 * i), own = ch.ruffle(t) * 0.3 * air(1.7 * t, 30 + 3 * i);
        // (Drag: as it is swung about, the petals on one side are pressed shut and on the other thrown open.)
        const drag = 1.1 * (Math.sin(a) * turn[0] - Math.cos(a) * turn[1]), shut = 1 - clamp(open, 0, 1.4);
        // From how it was made, a cone half open: shut it lies along the way it looks, its root a little out; wide it lies across; past that, back.
        const lift = [-(CONE - (inner ? 0.1 : 0.17)) * smooth(0, 1, shut) + 0.62 * smooth(0.35, 1, open) + 0.55 * Math.max(0, open - 1) / 0.4, -0.2 * smooth(0.3, 1, shut) + 0.1 * smooth(0.4, 1, open) + 0.5 * Math.max(0, open - 1) / 0.4, -0.16 * smooth(0.6, 1, shut) * 1 + 0.22 * smooth(0.5, 1, open) + 0.6 * Math.max(0, open - 1) / 0.4], wind = ch.swirl(t) * smooth(0.35, 1, shut);
        for (let k = 0; k < 3; k++) {
            const more = near * ch.peek[1](t - 0.03 * k) * [0.5, 0.3, 0.2][k] + (fl + own + drag) * [0.35, 0.5, 0.8][k], about_ = about(side, -lift[k] - more), twist = about([0, 1, 0], k === 0 ? 0.22 * wind : 0.2 * wind);
            child(of[`petal${i}.${k}`], mul(twist, about_));
        }
    }
    for (let i = 0; i < STAMENS; i++) { const st = ch.stir(t), shut = 1 - clamp(ch.open(t)), a = (i + 0.4) * TAU / STAMENS; child(of[`stamen${i}`], mul(about([Math.cos(a), 0, Math.sin(a)], 0.14 * shut - 0.3 * smooth(0.55, 1, ch.open(t)) + 0.1 * st * air(2.2 * t, 50 + i) + 0.4 * ch.flutter(t) * Math.sin(TAU * 11 * t + i)), about([1, 0, 0], 0.08 * st * air(1.9 * t, 60 + i) - 0.5 * turn[1]))); }
    // Its leaves: at their root as told, then curling on, each length later.
    for (const s of [1, -1]) {
        const C = s > 0 ? ch.left : ch.right; let was = null;
        for (let k = 0; k < BLADE; k++) {
            const u = t - 0.045 * k, w = (0.5 + k) / 12.5, n = `leaf${s > 0 ? '+' : '-'}${k}`, swing = 0.05 * sway * air(1.2 * u, 70 + 7 * s + k) * (0.4 + 0.3 * k), drag = 0.02 * (0.3 + 0.25 * k) * (s * lx);
            if (k === 0) { const r = C[0](u) - REST[0] + swing, f = C[1](u), tw = C[3](u); // (Made to lie out to its side and up: first turned about its own length, then raised, then brought round ahead.)
                const along = [s * Math.cos(REST[0]), Math.sin(REST[0]), 0]; child(of[n], mul(about([0, 1, 0], -s * f), mul(about([0, 0, 1], s * r), about(along, -s * tw)))); was = along; } else child(of[n], mul(about([0, 0, 1], s * (w * C[2](u) + swing + drag)), about(was, -s * 0.08 * C[3](u) * 0.6)));
        }
    }
    return { ...out, heart: null, life: [clamp(ch.glow(t)), clamp(ch.blush(t), -1, 1), clamp(ch.wilt(t))] };
}
