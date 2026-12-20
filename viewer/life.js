// What a creature does all the time, whatever else it does: it breathes, it blinks, its eyes go from one thing to the next.
//   const f = alive(name); f(t) -> { breath, throat, lid, gaze: [yaw, pitch], pupil }       (breath -1..1 out to full; throat 0..1; lid 0 open..1 shut; gaze rad; pupil 1 as made)
//   eyes({ place, eye, colors, whole }) -> its left eye { at, r } and the colour of the skin about it; lungs(...) -> how far each vertex goes out with a breath, and with a full throat (m)
/** Breaths a second (as it is drawn), how deep (1 at rest), blinks a second, how restless its eyes are. */
const RATE = { tor: [0.15, 0.9, 0, 0.5], stilt: [0.13, 1.1, 0.1, 0.35], stiltling: [0.45, 1.1, 0.25, 1.2], croon: [0.24, 1.25, 0.11, 0.35], bloom: [0.15, 0, 0, 0], warden: [0.2, 0.8, 0, 0], twain: [0.24, 1.3, 0.1, 0.5], scold: [0.24, 1, 0.2, 0.9], reef: [0.22, 1.2, 0.06, 0.6], giant: [0.16, 1.3, 0.16, 0.5], coil: [0.2, 1, 0, 0.5], drifter: [0.07, 1.1, 0.07, 0.35], lume: [0.4, 0.9, 0.12, 1.1], shag: [0.9, 1.1, 0.32, 1.2], pendle: [0.7, 1.1, 0.26, 1.1], dragon: [0.16, 1.2, 0.09, 0.5], sprite: [1.5, 0.8, 0.28, 1.7], breaker: [0.2, 1.5, 0.12, 0.35], glider: [0.3, 1, 0.12, 0.8], hunter: [0.5, 0.9, 0.16, 1], hind: [0.5, 0.8, 0.25, 1], fawn: [0.9, 0.8, 0.27, 1.2], stag: [0.6, 1, 0.22, 0.8], mouse: [2.4, 0.8, 0.3, 1.2], elephant: [0.16, 1, 0.2, 0.6], grazer: [0.25, 1, 0.15, 0.6], shoal: [0.22, 1.15, 0.14, 0.85], shear: [0.36, 1.15, 0.15, 1.05] };
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
export function alive(name) {
    const [rate, deep, blinks, restless] = RATE[name] ?? [0.4, 1, 0.2, 1], own = [...name].reduce((s, c) => s + c.charCodeAt(0), 0);
    // (Where its eyes rest: a new place each while, gone to at once.)
    const rests = (t, k) => { const u = t * restless * 0.9, i = Math.floor(u), f = u - i, now = hash(i * 2 + k + own) - 0.5, was = hash((i - 1) * 2 + k + own) - 0.5; return was + (now - was) * ease(0, 0.05 * restless * 0.9 + 0.02, f); };
    return (t) => {
        const u = t * rate, f = u - Math.floor(u), breath = f < 0.4 ? -Math.cos(Math.PI * f / 0.4) : Math.cos(Math.PI * Math.min(1, (f - 0.4) / 0.48));   // (in, out, and a little wait)
        const b = t * blinks, i = Math.floor(b), at = 0.15 + 0.7 * hash(i + 3 * own), s = (b - i - at) / blinks, lid = Math.max(ease(-0.06, 0, s) * (1 - ease(0.05, 0.2, s)), hash(i * 7 + own) > 0.8 ? ease(0.3, 0.36, s) * (1 - ease(0.41, 0.56, s)) : 0);
        return { breath: deep * breath, throat: 0, lid, gaze: [0.5 * rests(t, 0), 0.22 * rests(t, 1)], pupil: 1 };
    };
}
/** Its left eye, and the skin about it. */
export function eyes({ place, eye, colors, whole }) {
    const of = []; for (let i = 0; i < eye.length; i++) if (eye[i] && place[4 * i] > 0 && colors[4 * i] < 0.005) of.push([place[4 * i], place[4 * i + 1], place[4 * i + 2]]);
    if (!of.length) return { at: [0, -99, 0, 0.001], lid: [0.02, 0.02, 0.02, 0] };
    const [lo, hi] = [Math.min, Math.max].map((f) => [0, 1, 2].map((a) => of.reduce((v, p) => f(v, p[a]), of[0][a]))), at = [...lo.map((v, a) => (v + hi[a]) / 2), (hi[1] - lo[1]) / 2], lid = [0, 0, 0]; let many = 0;
    for (let i = 0; i < eye.length; i++) if (!eye[i] && place[4 * i + 3] > 0.5) { const d = Math.hypot(place[4 * i] - at[0], place[4 * i + 1] - at[1], place[4 * i + 2] - at[2]); if (d < 2.2 * at[3]) { many++; for (let a = 0; a < 3; a++) lid[a] += colors[4 * i + a]; } }
    return { at, lid: [...lid.map((v) => (many ? 0.8 * v / many : 0.02)), 1] };
}
/** How far (m) each vertex goes out as its ribs do (x), as its throat fills (y), and as a bag under its chin does (z: from that one's middle). `bones`: [[name, at]...]. */
export function lungs({ place, faces, weight, bone }, bones) {
    const n = place.length / 4, out = new Float32Array(4 * n), at = (b) => bones.find(([m]) => m === b)?.[1], C = at('chest'), L = at('loin') ?? at('pelvis'), P = at('pelvis'), N = at('neck0'), H = at('head'); if (!C || !L) return out;
    const long = Math.hypot(C[1] - P[1], C[2] - P[2]), mid = [C[1] + 0.35 * (L[1] - C[1]), C[2] + 0.35 * (L[2] - C[2])], smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, names = bones.map(([b]) => b), trunk = names.map((b) => /^(chest|loin|pelvis)$/.test(b)), throat = names.map((b) => /^(neck\d|head|jaw)$/.test(b)), sac = names.indexOf('sac');
    const d = N && H ? [H[1] - N[1], H[2] - N[2]] : [1, 0], dd = d[0] ** 2 + d[1] ** 2;
    for (let i = 0; i < n; i++) {
        if (place[4 * i + 3] < 0.5) continue; let t = 0, q = 0, s = 0; for (let k = 0; k < 4; k++) { if (trunk[bone[4 * i + k]]) t += weight[4 * i + k]; if (throat[bone[4 * i + k]]) q += weight[4 * i + k]; if (bone[4 * i + k] === sac) s += weight[4 * i + k]; }
        const y = place[4 * i + 1], z = place[4 * i + 2], ny = faces[4 * i + 1], nz = faces[4 * i + 2];
        // (Its flanks and belly, not its back: ribs swing out and down.)
        out[4 * i] = 0.02 * long * t * t * Math.exp(-(((z - mid[1]) / (0.42 * long)) ** 2)) * smooth(0.8, 0.1, ny);
        if (q > 0.01 && N && H) { const u = ((y - N[1]) * d[0] + (z - N[2]) * d[1]) / dd, under = (nz * d[0] - ny * d[1]) / Math.sqrt(dd); out[4 * i + 1] = 0.055 * Math.sqrt(dd) * q * Math.exp(-(((u - 0.42) / 0.3) ** 2)) * smooth(-0.3, 0.8, under); }
        // (One with a bag under its chin, on a bone of its own: the whole of it out, to twice as wide and more.)
        if (s > 0.01) out[4 * i + 2] = 0.25 * smooth(0.02, 0.98, s);
    }
    return out;
}
