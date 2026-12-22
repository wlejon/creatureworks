// What grows on one that has stood still long enough: ferns and mushrooms, rooted in its skin (the giant's shoulders). Each is carried by the bone it is rooted on.
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, one = (k) => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]);
/** A leaf seen from either side: rows of places, each row across it. */
const leaf = (t, rows, color, bone) => { for (const face of [1, -1]) t.sheet(rows.map((row, j) => row.map((p, i) => { const a = sub(rows[Math.min(rows.length - 1, j + 1)][i], rows[Math.max(0, j - 1)][i]), b = sub(row[Math.min(row.length - 1, i + 1)], row[Math.max(0, i - 1)]), n = unit(cross(b, a)).map((v) => v * face); return t.vertex(add(p, n, 0.0006), n, color(j, i, face), 0, bone); })), face < 0); };
/** A fern: fronds out of one root, each bent over by its own weight, its leaflets longest low down and shorter to its tip. */
// (`under`: whether a place is down in what it grows on: it has no leaves there. `taken`: what stands there already, [x, y, z, how thick, whose]: no frond goes through a mushroom, and no leaflet through another frond. `plan`: only its stems are put down in that, before any leaf grows.)
const free = (taken, p, r, own) => !taken.some((q) => q[4] !== own && (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2 < (r + q[3]) ** 2);
export function fern(t, { at, up = [0, 1, 0], long = 0.3, fronds = 8, bone, seed = 1, under = () => false, taken = [], plan = false }) {
    const side = unit(cross(up, [0.3, 0, 1])), fore = cross(side, up), GREEN = [0.06, 0.15, 0.018], YOUNG = [0.17, 0.29, 0.04], OLD = [0.03, 0.07, 0.012], N = 15;
    for (let f = 0; f < fronds; f++) {
        const r = (k) => one(31 * seed + 7.3 * f + k), a = TAU * (f + 0.6 * r(1)) / fronds, out = add(side.map((v) => v * Math.cos(a)), fore, Math.sin(a)), L = long * mix(0.65, 1.05, r(2)), rise = mix(0.75, 1.15, r(3)), droop = mix(1.5, 2.3, r(4)), across = cross(up, out), P = [at];
        for (let k = 1; k <= N; k++) { const e = rise - droop * (k / N) ** 1.4; P.push(add(add(P[k - 1], up, Math.sin(e) * L / N), out, Math.cos(e) * L / N)); }
        const own = `${seed} ${f}`, mushrooms = taken.filter((q) => q[4] === 'mushroom'); if (P.some((p, k) => k > 1 && !free(mushrooms, p, 0.004, own))) continue;
        if (plan) { P.forEach((p, k) => { if (k > 2) for (const v of [0, 0.5]) if (k < N || !v) taken.push([...(v ? add(p, sub(P[k + 1], p), v) : p), 0.004, own]); }); continue; }
        leaf(t, P.map((p, k) => { const w = 0.0034 * (1 - 0.75 * k / N); return [add(p, across, -w), add(p, across, w)]; }), () => [0.07, 0.06, 0.02], bone);
        for (let k = 4; k <= N; k++)   /* (none near its root: they are down in the moss) */ for (const s of [1, -1]) {
            const u = k / N, go = unit(sub(P[k], P[k - 1])), over1 = cross(go, across), l = 0.34 * L * Math.min(1, 3.2 * u) * (1 - u) ** 0.75 + 0.006, w = 0.36 * L / N * 1.25, way = unit(add(add(across.map((v) => v * s), go, 0.45), over1, -0.12)), hue = over(over(GREEN, YOUNG, 0.9 * u * r(5) + 0.25 * r(6)), OLD, 0.5 * one(f + k + seed));
            if (under(P[k]) || under(add(P[k], way, 0.6 * l))) continue;
            const along = [0.2, 0.45, 0.7, 0.95].map((v) => add(add(P[k], way, l * v), up, -0.22 * l * v * v)); if (along.some((p) => !free(taken, p, 0.7 * w, own))) continue; for (const p of along) taken.push([...p, 0.35 * w, own]);
            leaf(t, [0, 0.4, 0.8, 1].map((v) => { const c = add(add(P[k], way, l * v), up, -0.22 * l * v * v), h = w * [0.8, 1, 0.6, 0.06][Math.round(v * 3.01)] ?? w; return [add(c, go, -h), add(c, go, h)]; }), (j) => over(hue, YOUNG, 0.12 * j), bone);
        }
    }
}
/** A mushroom: a stalk that bends to stand upright, a cap over it, its gills under that. */
export function mushroom(t, { at, up = [0, 1, 0], tall = 0.08, wide = 0.035, flat = 0.55, bone, seed = 1, taken = [] }) {
    const U = 18, stalk = [], r = (k) => one(17 * seed + k), lean = unit([up[0] * 0.5 + 0.3 * (r(1) - 0.5), 1, up[2] * 0.5 + 0.3 * (r(2) - 0.5)]), side = unit(cross(lean, [0.2, 0, 1])), fore = cross(side, lean), PALE = [0.5, 0.42, 0.28], TAN = [0.36, 0.2, 0.085], DUSK = [0.2, 0.1, 0.045];
    for (let k = 0; k <= 8; k++) taken.push([...add(at, lean, tall * k / 8), 0.3 * wide, 'mushroom']); taken.push([...add(at, lean, tall), 1.02 * wide, 'mushroom']);
    const round = (rows, color) => t.sheet(rows.map(([y, rad, ny, nr], j) => Array.from({ length: U + 1 }, (_, i) => { const a = i / U * TAU, o = add(side.map((v) => v * Math.cos(a)), fore, Math.sin(a)), c = add(at, lean, y); return t.vertex(add(c, o, rad), unit(add(o.map((v) => v * nr), lean, ny)), color(j, a), 0, bone); })), true);
    for (let k = 0; k <= 6; k++) { const u = k / 6; stalk.push([tall * mix(-0.35, 1, u), wide * mix(0.3, 0.17, u ** 0.5), 0.05, 1]); }
    round(stalk, (j) => over([0.3, 0.22, 0.13], PALE, j / 5));
    const cap = []; for (let k = 0; k <= 5; k++) { const u = k / 5; cap.push([tall * 0.98 + wide * 0.06 * u, wide * mix(0.12, 0.98, u), -1, 0.15]); } const under = cap.length;
    for (let k = 0; k <= 8; k++) { const a = mix(-0.25, Math.PI / 2, k / 8); cap.push([tall + wide * (0.1 + flat * Math.sin(a)), wide * Math.cos(a), Math.sin(a), Math.max(0.02, Math.cos(a) * flat)]); }
    round(cap, (j, a) => (j < under ? over(DUSK, PALE, 0.35 + 0.35 * Math.cos(9 * a)) : over(over(PALE, TAN, (j - under) / 5), DUSK, 0.5 * Math.max(0, (j - under - 5) / 3))));
}
