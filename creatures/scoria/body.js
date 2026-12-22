// Scoria: a dragon, seven metres from her lips to her tail's end and nine across her open wings, a third of a ton. Built as a thing that flies: a deep keel of a breast, narrow hips, legs of a cat's
// make that stand on their toes, a long neck, a tail to steer with. Horns laid back from her brows. She stands on y = 0, her face to +z; made with her wings open, straight out to her sides.
import { V, clamp, drawn, smooth } from '../../bodies/vec.js';
import { evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';
import { making } from '../../bodies/plain.js';
import { webbed } from '../../bodies/webs.js';

const mix = (a, b, t) => a + (b - a) * t;
export const NECK = [[0, 1.500, 0.780], [0, 1.640, 0.960], [0, 1.800, 1.080], [0, 1.975, 1.140], [0, 2.150, 1.155], [0, 2.320, 1.170], [0, 2.470, 1.220], [0, 2.580, 1.310], [0, 2.640, 1.430]];
export const TAIL = 16, TAIL_LONG = 3.70, tailAt = (u) => [0, 1.340 - 0.30 * u + 0.10 * u * u, -1.180 - TAIL_LONG * u];
/** Her legs, the left ones: hip, knee, hock, foot; shoulder, elbow, wrist, foot. */
export const HIND = [[0.215, 1.320, -0.860], [0.345, 0.900, -0.560], [0.310, 0.440, -1.060], [0.320, 0.095, -0.900]], FORE = [[0.235, 1.220, 0.560], [0.345, 0.860, 0.300], [0.315, 0.400, 0.520], [0.320, 0.090, 0.565]];
export const TOES = { H: [{ turn: 4, long: 0.300 }, { turn: 34, long: 0.260 }, { turn: -28, long: 0.270 }, { turn: 172, long: 0.150 }], F: [{ turn: 2, long: 0.275 }, { turn: 36, long: 0.240 }, { turn: -32, long: 0.245 }, { turn: 165, long: 0.135 }] };
/** Her eye, and the line of her lips on her left: [z, y], from its corner to her nose. */
/** (Her head is written as it was first drawn, and made this much larger about where it is set on her neck.) */
export const LARGE = 1.42, hd = ([x, y, z]) => [LARGE * x, NECK.at(-1)[1] + LARGE * (y - NECK.at(-1)[1]), NECK.at(-1)[2] + LARGE * (z - NECK.at(-1)[2])];
export const EYE = { at: hd([0.0850, 2.7120, 1.6150]), way: V.unit([0.88, 0.10, 0.46]), r: 0.0265 * LARGE };
export const LIPS = [[1.500, 2.5930], [1.580, 2.5780], [1.680, 2.5820], [1.780, 2.5740], [1.880, 2.5690], [1.960, 2.5750], [2.030, 2.5800]].map(([z, y]) => { const p = hd([0, y, z]); return [p[2], p[1]]; });
export const lipAt = (z) => { let i = 0; while (i < LIPS.length - 2 && z > LIPS[i + 1][0]) i++; return mix(LIPS[i][1], LIPS[i + 1][1], smooth(LIPS[i][0], LIPS[i + 1][0], z)); };
// ── Her wings ────────────────────────────────────────────────────────────────
/** The left one as made: shoulder, elbow, wrist; four fingers of three bones each from her wrist, their joints; where its skin is fast to her side. */
export const WING = { shoulder: [0.200, 1.560, 0.420], elbow: [0.980, 1.560, 0.160], wrist: [2.020, 1.560, 0.560], thumb: [2.080, 1.560, 0.760] };
const finger = (turn, long, bow) => { const L = [0.40, 0.34, 0.26], out = [WING.wrist]; let a = turn * Math.PI / 180, p = WING.wrist; for (const l of L) { p = V.add(p, [Math.cos(a) * l * long, 0, -Math.sin(a) * l * long]); out.push(p); a += bow; } return out; };
export const FINGERS = [finger(2, 2.55, 0.16), finger(27, 2.45, 0.12), finger(54, 2.15, 0.08), finger(82, 1.72, 0.03)];
/** Where the skin between her last finger and her body is fast: her flank, from her elbow's side to her hip. */
export const FLANK = [[0.200, 1.500, 0.180], [0.190, 1.480, -0.200], [0.180, 1.450, -0.560], [0.150, 1.430, -0.900]];

const BONES = [['pelvis', [0, 1.330, -0.840], null], ['loin', [0, 1.360, -0.420], 'pelvis'], ['chest', [0, 1.360, 0.020], 'loin'], ...NECK.slice(0, -1).map((p, i) => [`neck${i}`, p, i ? `neck${i - 1}` : 'chest']), ['head', NECK.at(-1), `neck${NECK.length - 2}`], ['jaw', hd([0, 2.595, 1.490]), 'head']];
for (let i = 0; i < TAIL; i++) BONES.push([`tail${i}`, tailAt(i / TAIL), i ? `tail${i - 1}` : 'pelvis']);
for (const [k, s] of [['L', 1], ['R', -1]]) { const m = ([x, y, z]) => [x * s, y, z];
    for (const [e, up, leg] of [['F', 'chest', FORE], ['H', 'pelvis', HIND]]) { leg.forEach((p, i) => BONES.push([`${e}${k}${i}`, m(p), i ? `${e}${k}${i - 1}` : up])); TOES[e].forEach((_, i) => BONES.push([`toe${e}${k}${i}`, m(leg[3]), `${e}${k}3`])); }
    BONES.push([`upper${k}`, m(WING.shoulder), 'chest'], [`arm${k}`, m(WING.elbow), `upper${k}`], [`hand${k}`, m(WING.wrist), `arm${k}`]); FINGERS.forEach((f, i) => { for (let j = 0; j < 3; j++) BONES.push([`f${k}${i}${j}`, m(f[j]), j ? `f${k}${i}${j - 1}` : `hand${k}`]); }); for (const n of ['lid', 'under']) BONES.push([n + k, m(EYE.at), 'head']); }
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, p]) => p), UP = BONES.map(([, , u]) => (u ? OF[u] : -1));

/** Her trunk: [z, her back, her belly, half her width]. */
const TRUNK = drawn([[-1.300, 1.445, 1.225, 0.105], [-1.120, 1.530, 1.140, 0.170], [-0.900, 1.580, 1.110, 0.200], [-0.620, 1.580, 1.140, 0.176], [-0.300, 1.600, 1.080, 0.200], [0.060, 1.655, 0.970, 0.256], [0.380, 1.710, 0.905, 0.282], [0.640, 1.720, 0.960, 0.250], [0.840, 1.710, 1.160, 0.190]], 30);
export function parts() {
    const L = [], put = (bone, a, b, ra, rb, more = {}) => L.push({ a, b, ra, rb, bone: OF[bone], ...more }), both = (bone, a, b, ra, rb, more) => { for (const [k, s] of [['L', 1], ['R', -1]]) put(bone.replace('*', k), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); }, of = (z) => (z < -0.62 ? 'pelvis' : z < -0.18 ? 'loin' : 'chest');
    for (let i = 0; i + 1 < TRUNK.length; i++) { const a = TRUNK[i], b = TRUNK[i + 1], r = ([, t, l]) => (t - l) / 2, m = ([z, t, l]) => [0, (t + l) / 2, z]; put(of((a[0] + b[0]) / 2), m(a), m(b), r(a), r(b), { flat: a[3] / r(a), flatb: b[3] / r(b), melt: 0.08, run: 1 }); }
    // The keel of her breast, that her wings pull on; the long muscles either side of her spine; her ribs, faint; the muscle of her thigh into her side.
    put('chest', [0, 0.990, 0.000], [0, 0.945, 0.560], 0.040, 0.070, { melt: 0.08 }); both('chest', [0.125, 1.100, 0.060], [0.150, 1.190, 0.600], 0.075, 0.125, { melt: 0.06, mid: 0.140 }); both('chest', [0.150, 1.190, 0.600], [0.090, 1.480, 0.800], 0.110, 0.070, { melt: 0.07 });
    both('loin', [0.085, 1.590, -0.500], [0.085, 1.590, -0.100], 0.050, 0.050, { melt: 0.07 }); both('chest', [0.085, 1.620, -0.100], [0.090, 1.660, 0.450], 0.050, 0.060, { melt: 0.07 });
    for (let k = 0; k < 9; k++) { const z = 0.36 - 0.115 * k, w = 0.268 - 0.0110 * k; both(of(z), [0.80 * w, 1.520, z], [w, 1.320, z - 0.07], 0.012, 0.021, { melt: 0.035, run: 20 + k }); both(of(z), [w, 1.320, z - 0.07], [0.80 * w, 1.110 + 0.010 * k, z - 0.18], 0.021, 0.012, { melt: 0.035, run: 20 + k }); }
    // Her neck, deep at its root; a cord down each side of it, and her gullet before.
    const wide = [0.240, 0.206, 0.176, 0.152, 0.134, 0.122, 0.114, 0.112, 0.118]; for (let i = 0; i + 1 < NECK.length; i++) { put(`neck${i}`, NECK[i], NECK[i + 1], wide[i], wide[i + 1], { flat: 0.86, melt: 0.06, run: 1 }); const w = (j) => 0.62 * wide[j], q = (j) => V.add(NECK[j], [w(j), 0, 0.02]); both(`neck${i}`, q(i), q(i + 1), 0.036, 0.032, { melt: 0.04, run: 30 }); }
    // Her head: a wedge; brows that hood her eyes; cheeks; the bridge of her nose; nostrils raised; lips, and a jaw deep at its hinge.
    { const more = ({ melt, mid, ...m }) => ({ ...m, melt: melt * LARGE, ...(mid ? { mid: mid * LARGE } : {}) }), one = (bone, a, b, ra, rb, m) => put(bone, hd(a), hd(b), ra * LARGE, rb * LARGE, more(m)), two = (bone, a, b, ra, rb, m) => both(bone, hd(a), hd(b), ra * LARGE, rb * LARGE, more(m));
        one('head', [0, 2.650, 1.430], [0, 2.682, 1.580], 0.098, 0.082, { flat: 0.98, melt: 0.030 }); one('head', [0, 2.676, 1.580], [0, 2.618, 1.930], 0.070, 0.040, { flat: 0.86, flatb: 1.02, square: 0.45, melt: 0.022 }); one('head', [0, 2.622, 1.930], [0, 2.616, 2.000], 0.043, 0.037, { flat: 1.12, flatb: 1.06, square: 0.3, melt: 0.020 });
        // (Its bridge, a blade; a boss over her nose; her brows, that jut over her eyes and run down to her nose; the bar of her cheek, back to the hinge.)
        one('head', [0, 2.752, 1.560], [0, 2.664, 1.880], 0.018, 0.013, { melt: 0.020 }); one('head', [0, 2.664, 1.900], [0, 2.662, 1.955], 0.018, 0.016, { melt: 0.016 });
        two('head', [0.086, 2.764, 1.500], [0.074, 2.748, 1.670], 0.026, 0.017, { melt: 0.010 }); two('head', [0.094, 2.768, 1.520], [0.107, 2.757, 1.606], 0.0150, 0.0145, { melt: 0.010 }); two('head', [0.107, 2.757, 1.606], [0.086, 2.732, 1.692], 0.0145, 0.0110, { melt: 0.010 }); /* (the hood of it, out past her eye) */ two('head', [0.074, 2.748, 1.670], [0.028, 2.670, 1.890], 0.017, 0.010, { melt: 0.014 }); two('head', [0.080, 2.655, 1.450], [0.066, 2.640, 1.620], 0.044, 0.026, { melt: 0.018 }); two('head', [0.066, 2.640, 1.620], [0.044, 2.618, 1.820], 0.022, 0.014, { melt: 0.018 }); two('head', [0.070, 2.730, 1.400], [0.090, 2.690, 1.450], 0.045, 0.036, { melt: 0.022 });
        two('head', [0.027, 2.650, 1.945], [0.024, 2.644, 1.990], 0.020, 0.015, { melt: 0.008 }); two('head', [0.080, 2.612, 1.510], [0.054, 2.594, 1.760], 0.021, 0.014, { melt: 0.010 }); two('head', [0.054, 2.594, 1.760], [0.022, 2.590, 2.010], 0.014, 0.013, { melt: 0.010 }); one('head', [0, 2.596, 2.012], [0, 2.582, 2.022], 0.018, 0.011, { melt: 0.012 });
        two('jaw', [0.078, 2.556, 1.480], [0.047, 2.550, 1.760], 0.031, 0.017, { melt: 0.012 }); two('jaw', [0.047, 2.550, 1.760], [0.019, 2.556, 1.980], 0.017, 0.014, { melt: 0.012 }); one('jaw', [0, 2.548, 1.480], [0, 2.545, 1.930], 0.046, 0.020, { flat: 1.10, melt: 0.020 }); one('jaw', [0, 2.536, 1.900], [0, 2.546, 1.985], 0.018, 0.016, { melt: 0.014 });
        for (const s of [1, -1]) { const e = [EYE.at[0] * s, EYE.at[1], EYE.at[2]], w = [EYE.way[0] * s, EYE.way[1], EYE.way[2]]; put('head', V.add(e, V.mul(w, 0.016)), V.add(e, V.mul(w, 0.017)), 1.02 * EYE.r, 1.02 * EYE.r, { cut: true, melt: 0.008 }); one('head', [0.0270 * s, 2.657, 1.975], [0.0390 * s, 2.650, 1.996], 0.0110, 0.0130, { cut: true, melt: 0.004 }); } }
    // Her legs: haunch and shoulder heavy, all below them bone and cord.
    { const [h, k, c, f] = HIND; both('H*0', V.add(h, [-0.03, 0.02, 0]), k, 0.215, 0.105, { flat: 0.68, mid: 0.185, melt: 0.06 }); both('H*0', V.add(h, [0.02, -0.02, -0.12]), V.add(k, [-0.01, -0.02, -0.10]), 0.110, 0.055, { flat: 0.75, mid: 0.105, melt: 0.07 }); both('H*1', k, c, 0.092, 0.040, { flat: 0.82, mid: 0.076, melt: 0.05 }); both('H*1', V.add(k, [0, -0.04, -0.09]), V.mix(k, c, 0.75), 0.050, 0.026, { mid: 0.058, melt: 0.04 }); both('H*1', V.mix(k, c, 0.55), V.add(c, [0, 0.01, -0.030]), 0.022, 0.030, { melt: 0.02 }); both('H*2', c, f, 0.058, 0.054, { mid: 0.045, melt: 0.03 }); }
    { const [h, k, c, f] = FORE; both('F*0', V.add(h, [-0.03, 0.08, 0.02]), k, 0.170, 0.084, { flat: 0.68, mid: 0.145, melt: 0.09 }); both('F*0', V.add(h, [0.03, 0.03, -0.12]), V.add(k, [0, 0.07, -0.065]), 0.095, 0.050, { mid: 0.100, melt: 0.06 }); /* (the point of her elbow, that muscle pulls on) */ both('F*1', V.add(k, [0, 0.045, -0.095]), V.add(k, [0, -0.10, -0.035]), 0.040, 0.030, { melt: 0.030 }); both('F*1', k, c, 0.084, 0.054, { flat: 0.88, mid: 0.080, melt: 0.04 }); both('F*1', V.add(k, [0.01, -0.02, 0.05]), V.mix(k, c, 0.6), 0.046, 0.032, { mid: 0.056, melt: 0.025 }); both('F*2', c, f, 0.056, 0.055, { mid: 0.049, melt: 0.03 }); }
    for (const [e, leg] of [['H', HIND], ['F', FORE]]) for (const [k, s] of [['L', 1], ['R', -1]]) TOES[e].forEach((g, i) => { const a = g.turn * Math.PI / 180, d = [Math.sin(a) * s, 0, Math.cos(a)], f = [leg[3][0] * s, leg[3][1], leg[3][2]], m = V.add(f, V.add(V.mul(d, 0.48 * g.long), [0, -0.030, 0])), n = V.add(f, V.add(V.mul(d, g.long), [0, -0.062, 0])), t = `toe${e}${k}${i}`; put(t, f, m, 0.048, 0.040, { melt: 0.016 }); put(t, m, n, 0.044, 0.032, { melt: 0.006 }); });
    // Her tail: thick, and drawn out to a whip.
    for (let i = 0; i < TAIL; i++) { const w = (u) => 0.012 + 0.108 * (1 - u) ** 1.25; put(`tail${i}`, tailAt(i / TAIL), tailAt((i + 1) / TAIL), w(i / TAIL), w((i + 1) / TAIL), { flat: 0.88, melt: 0.05, run: 3 }); }
    // The arms of her wings.
    const W = WING; both('chest', [0.120, 1.560, 0.250], [0.205, 1.560, 0.420], 0.110, 0.095, { melt: 0.08 }); both('upper*', W.shoulder, W.elbow, 0.090, 0.046, { mid: 0.068, melt: 0.05 }); both('arm*', W.elbow, W.wrist, 0.050, 0.030, { mid: 0.046, melt: 0.025 }); both('hand*', W.wrist, W.thumb, 0.030, 0.018, { melt: 0.015 });
    FINGERS.forEach((f, i) => { const r = [0.0310, 0.0250, 0.0190, 0.0110]; for (let j = 0; j < 3; j++) both(`f*${i}${j}`, f[j], f[j + 1], r[j], r[j + 1], { melt: 0.012 }); });
    return L;
}
/**
 * What of her breast and her neck a place on them goes with, by how far along her neck it is: each joint's bend is given over a quarter of a metre to each side of it, and from her breast into her neck over more.
 * (Evened out along the skin alone it was all in a hand's breadth: her throat came down over her breast like a sleeve over a pipe, her nape creased, and lying down the root was drawn out thin.)
 */
const NECKED = (() => { const L = drawn([[0, 1.360, 0.020], [0, 1.390, 0.420], ...NECK], 90), at = [0]; for (let i = 1; i < L.length; i++) at.push(at[i - 1] + V.len(V.sub(L[i], L[i - 1])));
    const S = NECK.slice(0, -1).map((p) => at[L.reduce((a, q, i) => (V.len(V.sub(q, p)) < V.len(V.sub(L[a], p)) ? i : a), 0)]), own = [OF.chest, ...S.map((_, k) => OF[`neck${k}`])], WIDE = 0.10;
    // (How far along: the mean of all of the line that is about as near as the nearest of it, or it would leap where the line bends.)
    const along = (p) => { let best = 1e9; const D = L.map((q) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; best = Math.min(best, d); return d; }); let sum = 0, s = 0; D.forEach((d, i) => { const w = Math.exp(-(d - best) / (2 * WIDE * WIDE)); sum += w; s += w * at[i]; }); return s / sum; };
    return { own, of(p) { const s = along(p), past = S.map((q, k) => { const r = k ? 0.25 : 0.32; return smooth(q - r, q + r, s); }); return own.map((_, k) => Math.max(0, (k ? past[k - 1] : 1) - (past[k] ?? 0))); } }; })();
/** The hold of every place on her breast and her neck, shared out so; what other bones have of it they keep. */
function necked(P, W, B) {
    const mine = new Set(NECKED.own);
    for (let v = 0; v < W.length / 4; v++) { let all = 0, neck = 0; const rest = []; for (let e = 4 * v; e < 4 * v + 4; e++) { if (mine.has(B[e])) { all += W[e]; if (B[e] !== OF.chest) neck += W[e]; } else if (W[e] > 0) rest.push([B[e], W[e]]); }
        if (!(all > 0) || (!neck && P[3 * v + 2] < 0.2)) continue;
        const got = [...rest, ...NECKED.of([P[3 * v], P[3 * v + 1], P[3 * v + 2]]).map((w, k) => [NECKED.own[k], w * all])].filter(([, w]) => w > 0).sort((p, q) => q[1] - p[1]).slice(0, 4), sum = got.reduce((t, g) => t + g[1], 0);
        for (let e = 0; e < 4; e++) { B[4 * v + e] = got[e]?.[0] ?? 0; W[4 * v + e] = got[e] ? got[e][1] / sum : 0; } }
}
/** Her plain skin: { P, N, I, W, B }. */
export function skinOf(cell = 0.0150) {
    // (Three pieces, that each is made on a grid no larger than itself: all of her but her wings from the elbow out, and those two, each begun inside the end of her upper arm.)
    const all = parts(), wing = (k) => new RegExp(`^(arm${k}|hand${k}|f${k}\\d)`), of = [(n) => !wing('[LR]').test(n), (n) => wing('L').test(n), (n) => wing('R').test(n)].map((own) => bro.creature.flesh(all.filter((p) => own(NAMES[p.bone])), { cell, melt: 0.035, share: 0.10, parents: UP }));
    const join = (key, T, more = 0) => { const o = new T(of.reduce((a, m) => a + m[key].length, 0)); let at = 0, base = 0; for (const m of of) { for (let i = 0; i < m[key].length; i++) o[at + i] = m[key][i] + more * base; at += m[key].length; base += m.positions.length / 3; } return o; };
    const P = join('positions', Float32Array), I = join('indices', Uint32Array, 1), n = P.length / 3, near = neighbours(I, n), b = join('bones', Uint32Array), made = { weights: join('weights', Float32Array) }, name = (v) => NAMES[b[4 * v]], fine = (0.015 / cell) ** 2;
    const N = normalsOf(P, I); taubin(P, near, (v) => (/^(toe|head|jaw|f[LR])/.test(name(v)) ? 0.4 : 1), Math.round(6 * fine)); normalsOf(P, I, N);
    const { W, B } = evened(made.weights, b, NAMES.length, near, (v) => { const k = name(v), at = [Math.abs(P[3 * v]), P[3 * v + 1], P[3 * v + 2]];
        // (About her hips and her shoulders her skin gives over a good way round: her legs go far back as she leaps, and held close by it would tear bare there.)
        const wide = /^(pelvis|loin|chest|tail0|[HF][LR][01])$/.test(k) ? Math.max(150 * smooth(0.46, 0.14, V.len(V.sub(at, [0.24, 1.17, -0.62]))), 90 * smooth(0.36, 0.12, V.len(V.sub(at, [0.25, 1.12, 0.48])))) : 0; return Math.round(fine * wide) + Math.round(fine * (/^(head|jaw)/.test(k) ? 2 : /^neck/.test(k) ? 14 : /^toe/.test(k) ? 2 : /^[HF][LR]3/.test(k) ? 3 : /^[HF][LR]/.test(k) ? 10 : /^(f[LR]|hand|arm)/.test(k) ? 3 : /^tail/.test(k) ? 14 : 18)); });
    necked(P, W, B);
    // (Whose the skin about her mouth is, by place: under the line of her lips her jaw's, over it her head's, all of it from a little behind the corner on.)
    for (let v = 0; v < n; v++) { const y = P[3 * v + 1], z = P[3 * v + 2], jaw = y < lipAt(z), open = smooth(LIPS[0][0] - 0.10, LIPS[0][0] + 0.03, z); if (open <= 0 || y < NECK.at(-1)[1] - 0.45 || !/^(head|jaw|neck7)/.test(NAMES[B[4 * v]])) continue; const near2 = jaw ? open * smooth(NECK.at(-1)[1] - 0.30, NECK.at(-1)[1] - 0.20, y) : open, own = OF[jaw ? 'jaw' : 'head'], had = [0, 1, 2, 3].map((k) => [B[4 * v + k], W[4 * v + k] * (1 - near2)]).filter(([q]) => q !== own).sort((p, q) => q[1] - p[1]).slice(0, 3), all = had.reduce((t, h) => t + h[1], 0); const was = [0, 1, 2, 3].reduce((t, k) => t + (B[4 * v + k] === own ? W[4 * v + k] : 0), 0), mine = near2 + (1 - near2) * was; [[own, all > 0 ? mine : 1], ...had.map(([q, g]) => [q, g / (all || 1) * (1 - mine)])].forEach(([q, g], k) => { B[4 * v + k] = q; W[4 * v + k] = g; }); for (let k = had.length + 1; k < 4; k++) W[4 * v + k] = 0; }
    return { P, N, I, W, B };
}
/** What the judges are to know of: her lips are parted, her wings' webs are skins of their own. */
export const MEANT = { open: /^(head|jaw)$/, apart: /^arm/ };
export const make = making({ names: NAMES, at: AT, up: UP, skinOf, parts, more: () => [webs(), horn()] });

// ── Its colours, and what is put on her: from here on nothing that is kept (bodies/kept.js) is made of it.
/**
 * The skin of her wings, both: between each finger and the next, between the last and her flank, between her arm's fore edge and her shoulder (bodies/webs.js).
 */
export function webs() {
    // (Shut, its free edge is not drawn in between her fingers as deep as a frill's is: it hangs in soft folds all the way to their ends. A panel's fourth number is how far it is shut.)
    const soft = (w) => ({ ...w, fold: (M, loads) => { const all = w.fold(M, loads), step = w.size / w.count; for (let i = 0; i < w.count; i++) all[i * step + 3] *= 0.45; return all; } });
    return soft(webbed([['L', 1], ['R', -1]].flatMap(([k, s], side) => {
        // (How far under a bone's middle it is fast: always inside the bone, and at a finger as far from either side, or the wing is slit along it.)
        const A = ([x, y, z], n, under = 0.045) => [[x * s, y, z], OF[n], under], f = (i) => [...[0, 1, 2].map((j) => A(FINGERS[i][j], `f${k}${i}${j}`, [0.012, 0.010, 0.007][j])), A(FINGERS[i][3], `f${k}${i}2`, 0.003)];
        // (Along her arm, shoulder to elbow to wrist, it is fast to the very middle of it, both what is before the arm and what is behind: so the arm stands out of it on either side, however it turns.)
        const flank = [A(WING.shoulder, `upper${k}`, 0), A(FLANK[0], 'chest'), A(FLANK[1], 'chest'), A(FLANK[2], 'loin'), A(FLANK[3], 'pelvis')], last = [A(WING.wrist, `arm${k}`, 0), ...f(3).slice(1)];
        // (What is behind the arm hangs from the whole of it, elbow and all: laid from the forearm to her side, it went forward over the arm and back again, and hid it.)
        const elbow = { at: A(WING.elbow, `upper${k}`), q: 52 / 90 };
        // (rib a, rib b, how full it can blow, how deep its free edge is drawn in)
        return [[f(0), f(1), 0.16, 0.20], [f(1), f(2), 0.18, 0.20], [f(2), f(3), 0.20, 0.18], [last, flank, 0.26, 0.16],
            [[A(WING.elbow, `upper${k}`, 0), A(WING.wrist, `arm${k}`, 0)], [A(WING.shoulder, `upper${k}`, 0), A([0.150, 1.600, 0.720], 'chest')], 0.10, 0.22]].map(([a, b, full, drawn], i) => ({ a, b, full, drawn, side, bent: i === 3 ? elbow : undefined, pleats: [4, 4, 5, 9, -8][i], rooted: i > 2 ? 1 : 0, out: OF[`arm${k}`] }));
    }), { across: 90 }));
}
/** What is horn on her: two great horns from behind her brows, two small under them, a claw to each toe and thumb: as spindles. U: how far along, what it is (0 horn, 1 claw). */
export function horn() {
    const o = { P: [], N: [], U: [], W: [], B: [], I: [] }, S = 14, spin = (rows, bone, kind, L) => { const R = drawn(rows, L), from = o.P.length / 3; R.forEach(([x, y, z, r], q) => { const a = R[Math.max(0, q - 1)], b = R[Math.min(L, q + 1)], d = V.unit(V.sub(b, a)), e = V.unit(V.cross(d, [0.13, 0.2, 1])), g = V.cross(d, e), rr = Math.max(0.0004, r) * (kind ? 1 : 1 + 0.045 * Math.sin(q * 2.1)); for (let j = 0; j <= S; j++) { const t = 2 * Math.PI * j / S, w = V.add(V.mul(e, Math.cos(t)), V.mul(g, Math.sin(t))); o.P.push(...V.add([x, y, z], V.mul(w, rr))); o.N.push(...w); o.U.push(q / L, kind); o.W.push(1, 0, 0, 0); o.B.push(OF[bone], 0, 0, 0); if (q < L && j < S) { const c = from + q * (S + 1) + j, h = c + S + 1; o.I.push(c, c + 1, h, c + 1, h + 1, h); } } }); };
    for (const [k, s] of [['L', 1], ['R', -1]]) {
        const m = (rows) => rows.map(([x, y, z, r]) => [x * s, y, z, r]), h = (rows) => m(rows.map(([x, y, z, r]) => [...hd([x, y, z]), r * LARGE]));
        spin(h([[0.058, 2.735, 1.500, 0.037], [0.084, 2.800, 1.400, 0.036], [0.122, 2.846, 1.270, 0.031], [0.156, 2.852, 1.120, 0.024], [0.168, 2.838, 0.970, 0.014], [0.154, 2.846, 0.850, 0.001]]), 'head', 0, 44); spin(h([[0.088, 2.676, 1.440, 0.022], [0.126, 2.688, 1.360, 0.019], [0.154, 2.680, 1.270, 0.012], [0.164, 2.670, 1.190, 0.001]]), 'head', 0, 24); spin(h([[0.080, 2.605, 1.450, 0.016], [0.110, 2.590, 1.385, 0.013], [0.128, 2.576, 1.315, 0.001]]), 'head', 0, 16);
        // (A row of three small ones on the edge of each brow, and two under the hinge of her jaw.)
        for (const [x, y, z, r, l] of [[0.094, 2.774, 1.505, 0.015, 0.070], [0.090, 2.770, 1.562, 0.013, 0.052], [0.086, 2.764, 1.615, 0.010, 0.036]]) spin(h([[x - 0.012, y - 0.004, z + 0.006, r], [x + 0.2 * l, y + 0.45 * l, z - 0.35 * l, 0.75 * r], [x + 0.4 * l, y + 0.75 * l, z - 1.0 * l, 0.001]]), 'head', 0, 9);
        for (const [x, y, z, r, l] of [[0.078, 2.545, 1.500, 0.011, 0.050], [0.068, 2.538, 1.570, 0.009, 0.036]]) spin(h([[x - 0.010, y + 0.006, z + 0.008, r], [x + 0.25 * l, y - 0.35 * l, z - 0.35 * l, 0.75 * r], [x + 0.35 * l, y - 0.55 * l, z - 1.0 * l, 0.001]]), 'jaw', 0, 9);
        for (const [e, leg] of [['H', HIND], ['F', FORE]]) TOES[e].forEach((g, i) => { const a = g.turn * Math.PI / 180, d = [Math.sin(a), 0, Math.cos(a)], p = V.add([leg[3][0], 0.036, leg[3][2]], V.mul(d, g.long - 0.012)), q = (by, up, r) => [...V.add(p, V.add(V.mul(d, by), [0, up, 0])), r]; spin(m([q(-0.01, 0, 0.026), q(0.040, 0.016, 0.024), q(0.092, 0.006, 0.016), q(0.134, -0.033, 0.001)]), `toe${e}${k}${i}`, 1, 14); });
        // (A spur over the point of each wing's elbow: folded, that stands up from her back.)
        const b = WING.elbow; spin(m([[...V.add(b, [-0.050, 0, 0.016]), 0.050], [...V.add(b, [0.005, 0.002, -0.004]), 0.053], [...V.add(b, [0.055, 0.010, -0.030]), 0.040], [...V.add(b, [0.105, 0.030, -0.070]), 0.022], [...V.add(b, [0.140, 0.055, -0.120]), 0.001]]), `upper${k}`, 0, 18);
        const t = WING.thumb; spin(m([[...V.add(t, [0, 0, -0.01]), 0.016], [...V.add(t, [0.01, 0.004, 0.05]), 0.013], [...V.add(t, [0.03, -0.012, 0.10]), 0.001]]), `hand${k}`, 1, 12); }
    return { P: new Float32Array(o.P), N: new Float32Array(o.N), U: new Float32Array(o.U), W: new Float32Array(o.W), B: new Uint32Array(o.B), I: new Uint32Array(o.I) };
}
