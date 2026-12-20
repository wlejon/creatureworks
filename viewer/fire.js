// Fire breathed by one going a course: where each puff of it is comes only from when it is, so it can be gone through either way and stopped.
//   fire(scene, read, from: (t) -> { at, way }, blows: [[start, end, how hard]...], how) -> { draw(t), glow(t) -> how hard it blows now, destroy() }
// from: where its mouth is at a time and which way it blows (unit). how: { speed (m/s), reach (s it burns), wide (m, at its end), bright (nits), floor (m) }
const MAX = 320, WIDE = 12, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, one = (k) => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
/** The ball `n` puffs are in: [x, y, z, radius]. */
function ball(puffs, n) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) { const v = puffs[WIDE * k + i], r = puffs[WIDE * k + 3]; lo[i] = Math.min(lo[i], v - r); hi[i] = Math.max(hi[i], v + r); }
    const mid = lo.map((v, i) => 0.5 * (v + hi[i])); let far = 0; for (let k = 0; k < n; k++) far = Math.max(far, Math.hypot(puffs[WIDE * k] - mid[0], puffs[WIDE * k + 1] - mid[1], puffs[WIDE * k + 2] - mid[2]) + puffs[WIDE * k + 3]); return [...mid, far];
}
export function fire(scene, read, from, blows, { speed = 5, burns = 0.95, smokes = 1.1, wide = 0.62, narrow = 0.1, rises = 1.5, drag = 1.0, bright = 60000, thick = 7, light = 60000, floor = 0, rate = 46, catches = true } = {}) {
    const node = scene.createVolume({ module: read('viewer/fire.bk'), file: 'fire.bk', name: 'fire', uniforms: { count: 0, bright, time: 0, thick, dust: [0, 0, 0, 0], ball: [0, 0, 0, 0] } }), data = new Float32Array(MAX * WIDE), buf = bro.kernel.createBuffer(data.byteLength); buf.write(data); node.setShaderBuffer('puffs', buf);
    const lamps = [0, 1].map(() => scene.createLight({ type: 'point', position: [0, 1, 0], color: [1, 0.5, 0.16], intensity: 0, range: 14, castsShadow: false }));
    const hard = (t) => blows.reduce((s, [a, b, h = 1]) => Math.max(s, h * smooth(a, a + 0.12, t) * (1 - smooth(b - 0.22, b, t))), 0);
    // (Every puff there will ever be: when it is blown, how hard, and where from.)
    const all = []; for (const [a, b] of blows) for (let e = a; e < b; e += 1 / (rate * (1 + Math.min(1.2, Math.hypot(...from(a + 0.3).at.map((v, i) => v - from(a + 0.2).at[i])) * 10 / 5)))) {   /* (more of it, the quicker it is drawn out) */ const h = hard(e); if (h > 0.03) { const { at, way } = from(e), k = all.length, loose = 0.05, [was, is] = [from(Math.max(0, e - 0.4)).at, from(e + 0.4).at];   // (over a long moment: how it goes, and not how it throws its head)
 all.push({ e, h, at, way: way.map((v, i) => v + loose * (2 * one(3 * k + i) - 1)), /* (it has the way of what breathes it, till the air holds it back) */ goes: is.map((v, i) => (v - was[i]) / 0.8), k }); } }
    const borne = (age) => (1 - Math.exp(-1.6 * drag * age)) / (1.6 * drag);
    const along = (p, age) => speed * p.h * (1 - Math.exp(-drag * age)) / drag, spread = (far, age, h) => narrow + (wide * (0.65 + 0.35 * h) - narrow) * (1 - Math.exp(-3.3 * far / speed)) + 0.22 * Math.max(0, age - 0.7 * burns);
    // (Where it comes to the ground still burning, what grows there catches: each such place, when, how big, how long.)
    const sites = []; if (catches) for (const p of all) if (p.k % Math.max(3, Math.ceil(all.length / 62)) === 0) for (let age = 0.05; age < 1.15 * burns; age += 0.03) {
        const far = along(p, age), b = borne(age), y = p.at[1] + p.way[1] * far + p.goes[1] * b + 0.5 * rises * age * age; if (y - floor > 0.5 * spread(far, age, p.h)) continue;
        const a = 6.283 * one(p.k + 0.7), q = 0.55 * Math.sqrt(one(p.k + 0.9)); sites.push({ at: [p.at[0] + p.way[0] * far + p.goes[0] * b + q * Math.cos(a), floor, p.at[2] + p.way[2] * far + p.goes[2] * b + q * Math.sin(a)], t: p.e + age, size: 0.1 + 0.16 * one(p.k + 0.1), lasts: 2.2 + 4.5 * one(p.k + 0.4), k: p.k }); break;
    }
    const marks = new Float32Array(4 * 64); sites.slice(0, 64).forEach((s, i) => marks.set([s.at[0], s.at[2], s.t, 0.3 + 1.3 * s.size], 4 * i)); const burnt = bro.kernel.createBuffer(marks.byteLength); burnt.write(marks);
    return {
        glow: hard, burnt, sites: Math.min(64, sites.length),
        draw(t) {
            let n = 0; const sum = [[0, 0, 0, 0], [0, 0, 0, 0]];
            // What it has set alight: a low flame and the lick of it above, each in its own time.
            for (const s of sites) {
                const age = t - s.t; if (age < 0 || age > s.lasts || n + 2 > MAX) continue; const big = s.size * smooth(0, 0.35, age) * (1 - smooth(0.5 * s.lasts, s.lasts, age)), beat = one(Math.floor(t * 9 + s.k)) * (1 - (t * 9 % 1)) + one(Math.floor(t * 9 + s.k) + 1) * (t * 9 % 1), sway = 0.4 * Math.sin(5.1 * t + s.k) + 0.3 * Math.sin(8.7 * t + 2 * s.k); if (big < 0.015) continue;
                data.set([s.at[0], floor + 0.5 * big, s.at[2], 1.2 * big, 0, 1, 0, s.k - 1.9 * t, 0.92, 1, 0, 0], n++ * WIDE); data.set([s.at[0] + 0.6 * big * sway, floor + big * (1.35 + 1.1 * beat), s.at[2] + 0.4 * big * sway, big * (0.75 + 0.3 * beat), 0, 1, 0, s.k - 1.9 * t, 0.7, 0.8, 0, 0], n++ * WIDE);
            }
            for (const p of all) {
                const age = t - p.e, last = (burns + smokes) * (0.6 + 0.4 * p.h); if (age < 0 || age > last || n >= MAX) continue;
                // It is blown out fast, is held back by the air, and goes up as it is hot.
                const far = along(p, age), u = age / burns, full = spread(far, age, p.h), r = full * (0.7 + 0.5 * one(p.k + 0.3)), stray = 0.6 * Math.max(0, full - narrow), c = p.at.map((v, i) => v + p.way[i] * far + p.goes[i] * borne(age) + stray * (2 * one(5 * p.k + i + 0.15) - 1)); c[1] += 0.5 * rises * age * age;
                // Where it meets the ground it runs out along it.
                const under = floor + 0.4 * r - c[1]; if (under > 0) { const out = Math.hypot(p.way[0], p.way[2]) || 1, side = (2 * one(p.k + 0.5) - 1) * 0.9; c[1] += under; c[0] += (p.way[0] / out + side * p.way[2] / out) * under * 0.7; c[2] += (p.way[2] / out - side * p.way[0] / out) * under * 0.7; }
                const hot = (1 - smooth(0.55, 1.35, u) * 0.92) * (0.75 + 0.25 * p.h), dense = Math.min(1, 1.6 * p.h) * smooth(0, 0.02, age) * (1 - smooth(0.45 * last, last, age)), smoke = smooth(0.9, 1.5, u), o = n * WIDE;
                data.set([...c, r, ...p.way, speed * p.e * 0.55 + far * 0.45, hot, dense * (0.7 + 0.5 * one(p.k + 0.2)) * (1 - 0.82 * smooth(0.5, 1.1, u)), smoke, one(p.k)], o); n++;
                const l = hot * hot * dense * (1 - smoke) * r, s = sum[u < 0.35 ? 0 : 1]; for (let i = 0; i < 3; i++) s[i] += l * c[i]; s[3] += l;
            }
            if (n) { buf.write(data.subarray(0, n * WIDE)); node.setShaderUniform('ball', ball(data, n)); } node.setShaderUniform('count', n); node.setShaderUniform('time', t);
            for (const [k, s] of sum.entries()) { const on = s[3] > 1e-4; if (on) lamps[k].setPosition(s[0] / s[3], Math.max(floor + 0.35, s[1] / s[3] + 0.15), s[2] / s[3]); lamps[k].intensity = on ? light * Math.min(1, s[3] / 2) * (0.86 + 0.1 * Math.sin(41 * t + 3 * k) + 0.08 * Math.sin(67 * t + k)) : 0; }
        },
        destroy() { node.destroy(); for (const l of lamps) l.destroy(); buf.destroy(); burnt.destroy(); },
    };
}
