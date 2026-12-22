// What birds are made with: skin over bones, feathers each on its own bone (the long ones on two, so that they bend), eyes with lids, bills, scaled legs.
// Nothing of any one bird is here: its shapes, its colours and its numbers are all its own (birds.js).
import { maker, mix, smooth, over, add, sub, unit, gauss } from "./bugs.js";
import { noise } from "./noise.js";
import { TIP, winged } from "../motion/perch.js";
import { dressed, quill } from "./dress.js";
import { lapped } from "./drape.js";

export const fine = (p, k) => noise(k * p[0], k * p[1], k * p[2]);
/** What makes one: bugs.js's maker, its rows filled out (down as up, where it is not said). */
export const bird = () => { const m = maker(), { turned } = m; return Object.assign(m, { drape: [], turned: (on, rows, ...o) => turned(on, rows.map((r) => (r.length > 5 ? r : [...r, r[4]])), ...o) }); };

/** A feather: its root at `bone`, along -z, its leading vane toward +x (a right one's, side -1, toward -x). paint(u, v): u to its tip, v -1 (trailing) to 1 (leading).
 * tipped: a bone `TIP` of the way along that its outer part bends with. notch: how much narrower it is past its middle, as a soaring bird's fingers are.  rise: how far out its tip lies on a shut wing (m), its root down in the coat; every one tilted across too, so that each lies over the next and none cuts another. */
const SHINGLE = 0.13;
export function feather(m, bone, { rise, inside /* (one that only shows on an open wing: how deep in its body it is, shut (m)) */, long, wide, lead = 0.5, tip = 0.35, cup = 0.12, droop = 0.11, notch = 0, point = 2.4, paint, side = 1, n = 18, across = 8, tipped, as = 5, ...more }) {
    if (!paint) return quill(m, bone, { rise, inside, long, wide, lead, tip, cup, droop, notch, point, side, tipped, ...more }); // (a real one)
    const at = m.bones[bone].at, from = m.positions.length / 3;
    m.sheet(n, across, (i, j) => {
        const u = 1 - (1 - i / n) ** 1.4, v = 2 * j / across - 1, w = wide * (1 - notch * smooth(0.38, 0.58, u)) * smooth(-0.12, 0.2, u) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - (1 - tip)) / tip) ** point)), x = v > 0 ? v * w * lead : v * w * (1 - lead);
        if (inside) m.drape[from + i * (across + 1) + j] = -inside; else if (rise !== undefined) m.drape[from + i * (across + 1) + j] = 0.004 + rise * u ** 0.65 + SHINGLE * x;
        return { p: [at[0] + side * x, at[1] - cup * x * x / wide - droop * long * u * u + (j === across / 2 ? 0.0012 : 0), at[2] - long * u - 0.25 * Math.abs(x)], c: [...paint(u, v), 1], uv: [Math.round(long * 200) + 0.01 + 0.98 * u, bone % 509 + 0.01 + 0.98 * j / across] /* (as feather.bk reads them) */, b: bone, b2: tipped ?? bone, w: tipped === undefined ? 0 : smooth(TIP - 0.3, TIP + 0.4, u) };
    }, side < 0, as);
}
/** Its vane's paint: one colour, barred or not, its rim another, its shaft dark. */
export const vane = ({ c, edge = c, rim = 0.5, shaft = [0.02, 0.014, 0.009], bars, mottle = 0.12, seed = 1 }) => (u, v) => {
    const g = 0.5 + 0.5 * noise(60 * u, 9 * v, seed * 7.3); let k = c.map((q) => q * (1 - mottle + 2 * mottle * g)); if (bars) k = bars(u, v, k);
    return over(over(k, edge, rim * smooth(0.6, 0.95, Math.abs(v)) * smooth(1, 0.8, u)), shaft, 0.7 * gauss(v, 0.06));
};

/** Its trunk: rows of `turned`, over a spine [[bone, how far along it takes over (0 to 1)]...]. */
export const NECK = 16;
/** Hangs its neck's bones, evenly from `from` to its head at `to`, then its head. */
export function neck(m, from, to) { for (let i = 0; i < NECK; i++) m.hang(`neck${i}`, from.map((v, e) => mix(v, to[e], i / NECK)), i ? `neck${i - 1}` : 'body'); m.hang('head', to, `neck${NECK - 1}`); }
export function trunk(m, rows, [from, to, early = 0.0], coat, o = { n: 150, m: 120 }) {
    const at = [m.of('body'), ...Array.from({ length: NECK }, (_, i) => m.of(`neck${i}`)), m.of('head')], N = at.length - 1;
    return m.turned(0, rows, (t, a, p, out) => { const q = t - 0.05 * Math.max(0, -Math.sin(a)) * smooth(from, from + 0.15, t) * smooth(1, 0.9, t), low = from - early * Math.max(0, -Math.sin(a)), x = N * Math.max(0, Math.min(1, (q - low) / (to - low))) /* (its throat's bend begins lower, in its breast: else it folds there as its body tips up under a level head) */, i = Math.min(N - 1, Math.floor(x)); return { ...coat(t, a, p, out), b: at[i], b2: at[i + 1], w: x - i }; }, o);
}
/** How far out its side is at a height and a place along it: what a shut wing lies on. */
export function sides(m, { first, n, m: round }, { y: Y0 = 0.15, z: Z0 = -0.95, long = 1.792, least = 0.07 } = {}) {
    const W = 56, STEP = long / W, G = new Float32Array(W * W), I = (z) => Math.max(0, Math.min(W - 1.001, (z - Z0) / STEP)), J = (y) => Math.max(0, Math.min(W - 1.001, (y - Y0) / STEP));
    for (let k = first; k < first + (n + 1) * round; k++) { const c = Math.round(J(m.positions[3 * k + 1])) * W + Math.round(I(m.positions[3 * k + 2])); G[c] = Math.max(G[c], m.positions[3 * k]); }
    for (let q = 0; q < 5; q++) { const H = G.slice(); for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) { const t = (2 * H[j * W + i] + H[j * W + i + 1] + H[j * W + i - 1] + H[(j + 1) * W + i] + H[(j - 1) * W + i] - H[j * W + i]) / 5; G[j * W + i] = q < 1 ? Math.max(H[j * W + i], t) : t; } }
    return (y, z) => { const i = I(z), j = J(y), a = Math.floor(i), b = Math.floor(j), u = i - a, v = j - b; return Math.max(least, mix(mix(G[b * W + a], G[b * W + a + 1], u), mix(G[(b + 1) * W + a], G[(b + 1) * W + a + 1], u), v)); };
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Two eyes sunk in its head, square to its skin there, so that only `open` (m, half across) of each ball (r) is seen; a lid's rim round that, `rise` (m) proud of its skin (less than none: down in it), runs out into it over `wide` (m). */
function seated(m, skin, { y, z, r, open, rise = 0.002, wide = 0.005, ring, pupil, lid }) {
    // (Which way its skin faces there: from how far out it is above, below, ahead and behind.)
    const out = (h, l) => m.face(skin, [0.01, h, l], [1, 0, 0])[0], tilt = (h, l) => [0.5, 0.75, 1].reduce((v, k) => v + (out(y - h * k, z - l * k) - out(y + h * k, z + l * k)) / (2 * k * (h + l)) / 3, 0), d = open + wide;
    const n = unit([1, 0.8 * tilt(d, 0) /* (it looks out rather than up) */, tilt(0, d)]), P = [out(y, z), y, z], low = Math.sqrt(r * r - open * open), C = add(P, n.map((v) => v * (rise - low))), U = unit(cross([0, 0, 1], n)), V = cross(n, U), R2 = r * 1.03;
    const place = (up, ahead, off) => add(C, [0, 1, 2].map((e) => U[e] * up + V[e] * ahead + n[e] * off)), N = 48, Q = 8;
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        const over1 = (p) => [p[0] * s, p[1], p[2]], e = over1(C);
        // (Of its ball and its lids no more than its opening shows: the rest would come out through its head where that is narrower.)
        const b = m.of('head'), A = Math.min(1.4, Math.asin(open / r) + 0.09); m.sheet(28, N, (q, j) => {
            const w = A * q / 28, a = 2 * Math.PI * j / N, far = r * Math.sin(w) / open, c = ring ? over(over([0.004, 0.003, 0.003], ring, smooth(pupil - 0.05, pupil + 0.05, far)), [0.01, 0.007, 0.005], smooth(0.86, 0.97, far)) : [0.006, 0.0035, 0.0025];
            return { p: over1(place(r * Math.sin(w) * Math.cos(a), r * Math.sin(w) * Math.sin(a), r * Math.cos(w))), c: [...c, 1], b, b2: b, w: 0 };
        }, s > 0, 1);
        // (Its lids: the rim's own skin, a soft roll along the edge of each, and folds that run as that edge does, closer and deeper near it, where it is drawn up over the ball.)
        for (const [name, way] of [['lid', 1], ['under', -1]]) {
            // (It turns about a place a little past the ball's middle: so it sinks as it opens, and goes in under the rim, not out over it.)
            const i = m.hang(`${name}${k}`, over1(add(C, U.map((v) => -0.1 * r * way * v))), 'head'), L = 40, D = 36, FOLDS = way > 0 ? [0.26, 0.5, 0.78] : [0.2, 0.36, 0.56, 0.8];
            m.sheet(D, L, (q, j) => {
                const u = q / D, b = -0.05 + (A + 0.04) * u, x = 2 * j / L - 1, a = x * Math.acos(Math.min(1, Math.cos(A) / Math.cos(b))), grain = noise(70 * a + 9 * way, 95 * b, 3), wander = 0.022 * Math.sin(5 * x + 40 * way) + 0.012 * noise(4 * x, 9 * u, way);
                const fold = FOLDS.reduce((v, f, n) => Math.max(v, (1 - 0.14 * n) * gauss(u - f - wander * (1 + 0.4 * n), 0.024 + 0.01 * n)), 0) * smooth(1, 0.75, Math.abs(x)), roll = gauss(u - 0.05, 0.05), R = R2 * (0.994 + 0.008 * roll - 0.012 * fold + 0.002 * grain) /* (no farther out than the rim, or it shows over it, open) */;
                return { p: over1(place(way * R * Math.cos(a) * Math.sin(b), R * Math.sin(a), R * Math.cos(a) * Math.cos(b))), c: [...over([0.012, 0.009, 0.008], lid, smooth(0, 0.035, u) * (0.82 + 0.14 * grain) * (1 - 0.4 * fold)), 1], b: i, b2: i, w: 0 };
            }, s * way > 0, 0);
        }
        // (The rim: up off the ball, round, and down into the skin.)
        m.sheet(Q, N, (q, j) => {
            const a = 2 * Math.PI * j / N, u = q / Q, wave = 1 + 0.05 * Math.sin(3 * a + 1), far = open + (wide * u - 0.0006) * wave, ball = Math.sqrt(Math.max(0, r * r - Math.min(far, open) ** 2)), from = place(far * Math.cos(a), far * Math.sin(a), 0.3 * low), skinAt = q > 1 ? dot(sub(m.face(skin, from, n), C), n) : 0, lip = 0.05 * open, h = q < 2 ? ball + (q ? lip : -0.7 * lip) : mix(ball + lip * Math.sin(Math.PI * Math.min(1, 0.5 + u)), skinAt - 0.0012, smooth(0.15, 1, u));
            return { p: over1(place(far * Math.cos(a), far * Math.sin(a), h)), c: [...over([0.012, 0.009, 0.008], lid, smooth(0, 0.3, u)), 1], b, b2: b, w: 0 };
        }, s > 0, 0);
    }
    return P;
}
/** Two eyes seated in its head's skin at a height and a place along it, each with two lids. ring: the colour round its pupil. open: sunk and rimmed (above), pupil then a share of what is seen. Gives where the left one is. */
export function eyes(m, skin, { y, z, r, deep = 0.4, ring, pupil = 0.6, lid, open, ...rim }) {
    if (open) return seated(m, skin, { y, z, r, open, ring, pupil, lid, ...rim });
    const x = m.face(skin, [0.01, y, z], [1, 0, 0])[0] - deep * r;
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        const e = [x * s, y, z], R2 = r * 1.06;
        m.ball('head', e, [r, r, r], ring ? (p) => { const far = Math.hypot(p[1] - y, p[2] - z) / r; return over(over([0.004, 0.003, 0.003], ring, smooth(pupil - 0.05, pupil + 0.05, far)), [0.01, 0.007, 0.005], smooth(0.86, 0.97, far)); } : [0.006, 0.0035, 0.0025]);
        // (A lid: a quarter of a ball, hinged ahead and behind; as built, shut.)
        for (const [n, way] of [['lid', 1], ['under', -1]]) { const i = m.hang(`${n}${k}`, e, 'head'), N = 18; m.sheet(12, N, (q, j) => { const b = (q / 12 * 1.04 - 0.04) * Math.PI / 2, a = j / N * Math.PI; return { p: [e[0] + s * R2 * Math.sin(a) * Math.cos(b), e[1] + way * R2 * Math.sin(a) * Math.sin(b), e[2] + R2 * Math.cos(a)], c: [...over(lid, [0.03, 0.018, 0.012], smooth(2.5, 0, q)), 1], b: i, b2: i, w: 0 }; }, false, 5); }
    }
    return [x, y, z];
}
/** Both its wings. feathers: perch.js's `winged` lists, each with long, wide..., paint, rise (shut, on its side) and `bends` (it has a tip bone). pads: the flesh over its arm, if any shows:
 * { upper | arm | hand: [[along it, across it, up, half width, up, down]...] }, from the middle of that bone; skin(t, a, p) -> colour and fur. */
export function wings(m, { feathers, pads = {}, skin }) {
    // (No two quite alike: how each lies, how long it is, how dark.)
    feathers.forEach((f, i) => { const r = (k) => { const v = Math.sin(127.1 * i + 311.7 * k) * 43758.5; return v - Math.floor(v) - 0.5; }, much = f.on === 'cover' ? 1 : 0.35, paint = f.paint, dark = 1 + 0.24 * much * r(4); f.shut += 5 * much * r(1); f.long *= 1 + 0.16 * much * r(2); if (f.low !== undefined) f.low += 0.008 * much * r(3); if (paint) f.paint = (u, v) => paint(u, v).map((c) => c * dark); else f.color = f.color.map((c) => c * dark); });
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        const O = [2 * s, 0, 0];
        for (const [name, rows] of Object.entries(pads)) { const was = m.positions.length / 3; (m.pads ??= [])[m.pads.length] = [m.turned(m.hang(`${name}${k}`, O, 'body'), rows.map(([x, y, z, ...r]) => [2 * s + s * x, y, z, ...r]), skin, { n: 40, m: 36 }), s]; if (feathers.some((f) => f.rise !== undefined)) for (let i = was; i < m.positions.length / 3; i++) m.drape[i] = -0.02; } // (pressed flat under its feathers, shut)
        feathers.forEach((f, i) => { const b = m.hang(`f${k}${i}`, O, 'body'), tipped = f.bends ? m.hang(`g${k}${i}`, add(O, [0, 0, -TIP * f.long]), `f${k}${i}`) : undefined; feather(m, b, { ...f, side: s, tipped }); });
    }
}
/** Its tail: `n` feathers side by side about its root. Gives what perch.js's rig wants of it. */
export function tail(m, { n, at, slope, long, paint, wear, ...f }) {
    const feathers = [];
    for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2; feathers.push({ side: q, up: 0.016 - 0.0028 * Math.abs(q), long: typeof long === 'function' ? long(Math.abs(q)) : long }); const b = m.hang(`t${i}`, at, 'tail'); feather(m, b, { cup: 0.3, droop: 0.02, tip: 0.18, ...f, roll: 0, long: typeof long === 'function' ? long(Math.abs(q)) : long, ...(wear ? wear(i, q) : { paint: paint(i, q) }) }); }
    return { slope, feathers };
}
export { legs } from "./feet.js";
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The coat of feathers over a piece of `turned`: small ones, ragged at their tips, each rooted in the skin and lying back along it (way -1: toward its first row), over the ones behind it. It moves as the skin under it does.
 * size(t, up, p) -> [how long, how far its tip stands out (m)], or nothing: none here.  wing(y, z): how much a shut wing lies there (0 to 1): none grow under it, and what grows ahead of it and above lies over its edge.
 * m.soft: its normals, mostly the skin's own, so that it is lit as one soft thing;  m.stand: how much each point of it stands out as it fluffs up;  m.over: how far out it goes over a shut wing. */
export function plumage(m, { first, n, m: round }, { size, way = -1, wide = 0.42, streak = 0.22, wing = () => 0, keep = false /* (those under a shut wing too, sunk into the skin while it is shut: it flies, and shows them) */, N = 5, A = 4 }) {
    const P = (j, i) => { const k = 3 * (first + j * round + (i % round + round) % round); return [m.positions[k], m.positions[k + 1], m.positions[k + 2]]; };
    const grid = (get) => (j, i) => { j = Math.max(0, Math.min(n - 0.001, j)); const a = Math.floor(j), b = Math.floor(i), u = j - a, v = i - b, p = get(a, b), q = get(a, b + 1), r = get(a + 1, b), w = get(a + 1, b + 1); return p.map((x, e) => mix(mix(x, q[e], v), mix(r[e], w[e], v), u)); };
    const face = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: round }, (_, i) => { const a = Math.max(0, j - 1), b = Math.min(n, j + 1); return unit(cross(sub(P(b, i), P(a, i)), sub(P(j, i + 1), P(j, i - 1)))); }));
    { const o = face[n >> 1][round >> 2], c = P(n >> 1, round >> 2), d = P(n >> 1, round - (round >> 2)); if (o[0] * (c[0] - d[0]) + o[1] * (c[1] - d[1]) + o[2] * (c[2] - d[2]) < 0) for (const r of face) for (const v of r) for (let e = 0; e < 3; e++) v[e] *= -1; }
    const at = grid(P), out = grid((j, i) => face[j][(i % round + round) % round]), step = (j, i) => { const a = Math.max(0, Math.min(n - 1, Math.floor(j))); return Math.max(1e-4, Math.hypot(...sub(P(a + 1, Math.round(i)), P(a, Math.round(i))))); };
    /** From row j, as far along the skin as `far` goes. */
    const walk = (j, i, far, to) => { while (far > 0 && j >= 0 && j <= n) { const s = step(to < 0 ? j - 1e-6 : j, i) * 0.5; if (s >= far) return j + to * 0.5 * far / s; far -= s; j += to * 0.5; } return j; };
    const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    m.soft ??= []; m.stand ??= []; m.over ??= []; let count = 0;
    for (let lane = 0; lane < 2; lane++) { // (two sets, the one between the other's)
        for (let j = 0.5; j < n;) {
            const belt = Math.min(...[0.25, 0.5, 0.75, 0].map((a) => (size(0.5 - 0.5 * Math.cos(Math.PI * j / n), Math.sin(2 * Math.PI * a), at(j, a * round)) ?? [0.05])[0]));
            let girth = 0; for (let i = 0; i < round; i += 4) girth += Math.hypot(...sub(at(j, i + 4), at(j, i)));
            const many = Math.max(5, Math.round(girth / (belt * wide * 0.62)));
            for (let k = 0; k < many; k++) {
                const id = count * 1.37 + 1, jj = Math.max(0.2, Math.min(n - 0.2, walk(j, 0, hash(id, 1) * 0.62 * belt, 1))), i = (k + 0.5 * lane + 0.7 * (hash(id, 2) - 0.5)) / many * round, root = at(jj, i), t = 0.5 - 0.5 * Math.cos(Math.PI * jj / n), S = size(t, out(jj, i)[1], root), v0 = first + Math.round(jj) * round + (Math.round(i) % round + round) % round; count++;
                const hid = wing(root[1], root[2], root[0]) > 0.5;
                if (!S || (hid && !keep) || m.colors[4 * v0 + 3] < 0.12) continue;
                const long = S[0] * (0.8 + 0.4 * hash(id, 3)), rise = S[1], dark = 1 + 0.16 * (hash(id, 4) - 0.5), c = m.colors.slice(4 * v0, 4 * v0 + 3), skew = 0.35 * (hash(id, 5) - 0.5), base = m.positions.length / 3;
                // (Its way along the skin: where each step of it is.)
                const line = [jj]; for (let q = 1; q <= N; q++) line.push(walk(line[q - 1], i, 1.3 * long / N, way));
                const cut = Array.from({ length: A + 1 }, (_, e) => 0.6 + 0.4 * hash(id, 10 + e) - 0.15 * Math.abs(2 * e / A - 1) ** 2), tone = cut.map((_, e) => dark * (1 + streak * 2 * (hash(id, 30 + e) - 0.5)));
                m.sheet(N, A, (q, e) => {
                    const u = q / N, x = 2 * e / A - 1, U = u * cut[e] * N / 1.3, a = Math.floor(Math.min(N - 1, U)), J = mix(line[a], line[a + 1], U - a), here = Math.max(0.001, 0.5 * Math.hypot(...sub(at(J, i + 1), at(J, i - 1)))), w = 0.5 * wide * long * Math.sqrt(Math.sin(Math.PI * (0.14 + 0.72 * u))), I = i + (x * w + skew * long * u * u) / here, p = at(J, I), o = out(J, I), k = m.positions.length / 3, lap = wing(p[1], p[2], p[0]);
                    const far = -Math.min(0.004, 0.4 * rise) + rise * u ** 0.8 + 0.06 * x * w - 0.25 * x * x * w * 0.3; m.soft[k] = o; m.stand[k] = 0.35 + 1.1 * u; m.over[k] = hid ? 0 : lap * smooth(0, 0.35, u); if (hid) (m.sunk ??= [])[k] = 1.6 * rise + 0.004;
                    return { p: add(p, o, far), c: [...c.map((z) => z * tone[e] * mix(0.8, 1.08, smooth(0, 0.8, u))), 1], b: m.bone[Math.round(J < 0 ? 0 : J > n ? n : J) * round + first], b2: 0, w: 0 };
                }, way < 0, 6);
                // (Bones as the skin's under each point.)
                for (let q = 0; q <= N; q++) for (let e = 0; e <= A; e++) { const U = q / N * cut[e] * N / 1.3, a = Math.floor(Math.min(N - 1, U)), J = Math.max(0, Math.min(n, Math.round(mix(line[a], line[a + 1], U - a)))), src = first + J * round + (Math.round(i) % round + round) % round, k = base + q * (A + 1) + e; m.bone[k] = m.bone[src]; m.bone2[k] = m.bone2[src] ?? m.bone[src]; m.blend[k] = m.blend[src] ?? 0; }
            }
            j = walk(j, round >> 2, belt * 0.62, 1);
        }
    }
    return count;
}
/** What a bird gives: its body; what of it fluffs out (`share(t)`: how much, along its trunk), what lies on it, and its rig. Its coat is short where a shut wing covers it. */
export function finish(m, skin, look, rig, { much = 0.085, share, shuts = true, plumes, over: above = 0.04, pieces = [], wears /* (real ones, all over it: dress.js) */ }) {
    const lay = rig.lay ?? {}, side = sides(m, skin, lay), count = (skin.n + 1) * skin.m, V = skin.first, S = (k) => 0.5 - 0.5 * Math.cos(Math.PI * Math.floor((k - V) / skin.m) / skin.n);
    // (What a shut wing lies on: its trunk and its tail's root.)
    const under0 = new Set(m.bones.map((b, i) => (/^(body|tail|neck\d+)$/.test(b.name) ? i : -1))), lap = shuts && lapped(m, (k) => m.kind[k] === 0 && m.drape[k] === undefined && under0.has(m.bone[k]), side, lay);
    let wing = () => 0; const bare = () => { for (let k = V; k < V + count; k++) m.colors[4 * k + 3] *= mix(1, 0.12, wing(m.positions[3 * k + 1], m.positions[3 * k + 2], m.positions[3 * k])); };
    if (shuts) {
        const under = winged(rig.wing, 0).filter((w) => w.name[0] === 'f').flatMap((w) => { const f = rig.wing.feathers[w.name[1]]; if (wears && f.inside) return []; /* (shut, it is in under the others) */ return [0.1, 0.3, 0.45, 0.6, 0.75, 0.88].map((u) => [1, 2].map((e) => rig.wing.shutAt[e] + w.at[e] - w.M[3 * e + 2] * f.long * u)); });
        const W = 120, H = new Float32Array(W * W), Z0 = lay.z ?? -1, Y0 = lay.y ?? 0, D = (lay.long ?? 1.6) / W, near_ = (lay.long ?? 1.6) / 1.6; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { let near = 9; for (const [y, z] of under) near = Math.min(near, Math.hypot(y - Y0 - j * D, z - Z0 - i * D)); H[j * W + i] = smooth(0.05 * near_, 0.02 * near_, near); }
        // (And over its back, as seen from above.)
        const over_ = under.filter(([y, z]) => lap.dy(y, z) < 0).map(([y, z]) => [lap.x(side)(y, z), z]), T = new Float32Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { let near = 9; for (const [x, z] of over_) near = Math.min(near, Math.hypot(x - j * D, z - Z0 - i * D)); T[j * W + i] = smooth(0.05 * near_, 0.02 * near_, near); }
        wing = (y, z, x) => { const cell = (v) => Math.max(0, Math.min(W - 1, Math.round(v / D))), i = cell(z - Z0), on = Math.abs(x) < 0.45 * side(y, z) ? 0 : H[cell(y - Y0) * W + i]; return y > lap.widest(z) ? Math.max(on, T[cell(Math.abs(x)) * W + i]) : on; };
        if (!rig.flies && !wears) bare();
    }
    const own = m.positions.length / 3, worn = wears && dressed(m, skin, wears, { share, wing, above }); if (plumes) { plumage(m, skin, { ...plumes, wing, keep: rig.flies }); if (rig.flies) bare(); for (const [piece, o] of pieces) plumage(m, piece, { way: 1, ...o }); for (const q of [skin, ...pieces.map((e) => e[0])]) for (let k = q.first; k < q.first + (q.n + 1) * q.m; k++) m.colors[4 * k + 3] *= 0.2; } // (its down, under them)
    const all = m.positions.length / 3, fluffs = new Float32Array(all);
    for (let k = V; k < V + count; k++) fluffs[k] = share(S(k));
    if (worn) worn.stand.forEach((v, k) => { fluffs[own + k] = v; }); else for (let k = own; k < all; k++) { let t = 0.5; if (m.soft[k]) { const z = m.positions[3 * k + 2], y = m.positions[3 * k + 1]; let best = 9; for (let j = 0; j <= skin.n; j += 5) { const q = V + j * skin.m, r = q + (skin.m >> 1), d = Math.hypot((m.positions[3 * q + 1] + m.positions[3 * r + 1]) / 2 - y, (m.positions[3 * q + 2] + m.positions[3 * r + 2]) / 2 - z); if (d < best) { best = d; t = S(q); } } fluffs[k] = share(t) * m.stand[k]; } }
    const soft = new Float32Array(3 * all); m.soft?.forEach((v, k) => soft.set(v, 3 * k)); if (worn) soft.set(worn.N, 3 * own);
    return m.done(look, {
        ...(shuts ? { drape: { lies: Float32Array.from({ length: all }, (_, i) => m.drape[i] ?? -1), bone: m.of('body'), side: lap.x(side), over: lap.x, dy: lap.dy } } : {}),
        puff: { from: 0, count: all, much, share: fluffs }, rig, trunk: { first: V, n: skin.n, m: skin.m },
        ...(plumes ? { plumed: { from: own, soft, over: Float32Array.from({ length: all }, (_, k) => above * (m.over[k] ?? 0) - (m.sunk?.[k] ?? 0)) } } : {}),
        ...(worn ? { plumed: { from: own, soft, over: Float32Array.from({ length: all }, (_, k) => worn.up[k - own] ?? 0) }, worn: { from: own, r: worn.r, T: worn.T, tags: worn.tags, count: worn.count, asked: worn.asked } } : {}),
    });
}
/** How a feather slopes on a shut wing (degrees), its root `low` down across it, for its tip to come `to` down: so that a wing's long ones, each longer than the last, end in one point. */
export const points = (low, long, to) => -90 - Math.asin((low - to) / long) * 180 / Math.PI;
/** Where feather `i` of a row of `n` lies across a shut wing: from `low` to `high`, the row drawn in by `round` (0 to 1) as its shoulder is. */
export const across = (i, n, shift, low, high, round = 0) => { const a = (i + shift) / (n - 0.5), mid = 0.45 * low + 0.55 * high; return mix(mix(low, mid, round), mix(high, mid, round), a); };
