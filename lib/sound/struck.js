// A thing meets a ground, or is drawn along it: what is heard follows from what the ground is, what touches it, and how. A ground is told by a few numbers, the same whatever touches it and wherever it lies:
//   firm     how long the two are in touch (s) at 1 m/s: soft ground holds what strikes it, and a long touch has nothing high in it
//   click    how loud the touch itself is: both are stopped or thrown back in that time, and the air with them, once: all there is of a hard one but what rings
//   blunt    how much of the touch is slower, where one or the other is crushed (none if not said)
//   thud     [Hz up to which the bed under it gives sound, s it takes to die away, how loud]
//   grains   { n, hz, wide, turns, over, loud }   bits knocked together or broken: how many, about what pitch, over how many octaves, how many turns each rings, for how long they go on (s), how loud; after, rest: what share of them come to rest later, and how long that takes (s)
//   blades   { n, hz, wide, long, over, loud }    thin things drawn over one another: as grains, each `long` s of rushing
//   body     how much of the toucher's own ringing the ground lets out
//   drag     { grains, blades (how many a metre), gloud, bloud, rasp (how loud the rub itself is), size (m: how far apart what it rubs over is), body, deep (how much lower or higher what it moves is than what a blow does: 1 if not said) }   drawn along it
// struck(sr, ground, { rings, speed: m/s, long: s }, seed) -> samples         rings: [[Hz, s, how loud]...], what of the toucher can ring
// dragged(sr, ground, { rings, speed: (t) => m/s, long: s }, seed) -> samples, in the same measure
import { random } from './noise.js';
import { FOUND } from './found.js';
const TAU = 2 * Math.PI;
/** A hickory drumstick, 40 cm by 14 mm: how a free bar of its stiffness and weight bends. tune: another length or wood; held: how long its lowest rings in a hand (s). */
export const stick = (tune = 1, held = 0.035) => { const c = Math.sqrt(14e9 / 750), L = 0.4, d = 0.014; return [4.73, 7.853, 10.996, 14.137, 17.279, 20.42].map((b, i) => [tune * b * b / (TAU * L * L) * c * d / 4, held / (1 + 0.5 * i), 1 / (1 + 0.4 * i)]); };
/** A touch lasting `t` s pushes less and less at pitches over 1/t: a half sine's spectrum, its lobes smoothed over. */
const pushes = (hz, t) => 1 / (1 + (2 * hz * t) ** 2);

/** What a sound is laid into: rings, rushes and noise, each from its own moment. */
function bench(sr, long, seed) {
    const rnd = random(7919 * seed + 31), N = Math.ceil(long * sr), whole = new Float64Array(N), normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()); let out = whole;
    return { rnd, N, out: whole, normal, into: (to) => { out = to; }, louder: () => Math.min(6, Math.exp(0.9 * normal())),   // (their strength spreads as sizes do, and there is a largest: without one, some crumb in every few thousand is as loud as a blow)
        times: (n) => { const m = n * (0.75 + 0.5 * rnd()); return Math.floor(m) + (rnd() < m % 1 ? 1 : 0); },
        ring(at, hz, s, loud, sign = 1) { if (hz > 0.45 * sr) return; const a = Math.max(0, Math.floor(at * sr)), r = Math.exp(-1 / (s * sr)), c = 2 * r * Math.cos(TAU * hz / sr), stop = Math.min(N, a + Math.ceil(7 * s * sr)); let y1 = 0, y2 = 0, x = sign * loud * Math.sin(TAU * hz / sr); for (let i = a; i < stop; i++) { const y = x + c * y1 - r * r * y2; x = 0; y2 = y1; y1 = y; out[i] += y; } },
        rush(at, hz, s, loud) { const w = TAU * Math.min(hz, 0.4 * sr) / sr, al = Math.sin(w) / 1.6, c = 2 * Math.cos(w), a0 = 1 + al, a0Raw = Math.floor(at * sr), nRaw = Math.max(16, Math.floor(s * sr)), skip = Math.max(0, -a0Raw), a = a0Raw + skip, n = nRaw - skip; if (n < 8 || a >= N) return; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n && a + i < N; i++) { const x = 2 * rnd() - 1, y = (al * (x - x2) + c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; out[a + i] += loud * y * Math.sin(Math.PI * (i + 0.5) / n) ** 2; } } };
}
export function struck(sr, G, { rings = stick(), speed = 1, long = 0.5 } = {}, seed = 1) {
    const { rnd, N, out, normal, louder, times, ring, rush } = bench(sr, long, seed), touch = G.firm * Math.max(0.05, speed) ** -0.2, start = 0.006;   // (Hertz: a faster blow is a shorter one, by the fifth root)
    // The bed: pushed, it moves as slowly as it is touched.
    { const [hz, s, loud] = G.thud, k = 1 - Math.exp(-TAU * hz / sr), low = 1 - Math.exp(-TAU * 40 / sr); let a = 0, b = 0, d = 0; for (let i = 0, from = Math.floor(start * sr); from + i < N && i < 7 * (s + touch) * sr; i++) { const t = i / sr; a += k * (2 * rnd() - 1 - a); b += k * (a - b); d += low * (b - d); out[from + i] += 3 * loud * (b - d) * Math.sqrt(sr / (hz * 8)) * (t < touch ? Math.sin(0.5 * Math.PI * t / touch) : Math.exp(-(t - touch) / s)); } }
    // The touch: the air is pushed as the push changes, one way and then the other.
    // (No two blows alike: what meets is a point here, a flat there. And some of it is slower, where either is crushed.)
    { const own = 2 ** (0.35 * normal()), a = Math.floor(start * sr); for (const [slower, loud] of [[1, 1], [2.6, G.blunt ?? 0]]) { const n = Math.max(4, touch * own * slower * sr); if (loud) for (let i = 0; i < n && a + i < N; i++) out[a + i] += 4 * G.click * loud * Math.sin(TAU * (i + 0.5) / n) * Math.sin(Math.PI * (i + 0.5) / n); } }
    // Each part of what strikes it that can ring.
    // (Never struck twice in the same place: each of its tones is caught more or less, and let go sooner or later.)
    for (const [hz, s, loud] of rings) ring(start, hz * (1 + 0.02 * normal()), s * 2 ** (0.5 * normal()), G.body * loud * 2 ** (0.9 * normal()) * pushes(hz, touch) * 2);
    const g = G.grains, b = G.blades, more = Math.sqrt(speed);
    for (let k = times(g.n * more); k > 0; k--) { const hz = g.hz * 2 ** (g.wide * normal()); ring(start - g.over * Math.log(1 - rnd()), hz, g.turns / hz, g.loud * louder(), rnd() < 0.5 ? 1 : -1); }
    // (What was moved comes to rest: fewer, softer, for longer.)
    if (g.after) for (let k = times(g.after * g.n * more); k > 0; k--) { const hz = g.hz * 2 ** (g.wide * normal()), t = -g.rest * Math.log(1 - rnd()); ring(start + t, hz, g.turns / hz, 0.4 * g.loud * louder() * Math.exp(-0.5 * t / g.rest), rnd() < 0.5 ? 1 : -1); }
    for (let k = times(b.n * more); k > 0; k--) { const hz = b.hz * 2 ** (b.wide * normal()), s = b.long * (0.5 + rnd()); rush(start - 0.3 * s - b.over * Math.log(1 - rnd()), hz, s, b.loud * louder()); }
    return out;
}
/** What the stick was, that the grounds are told by: how much of it is behind a blow (kg), how fast it came (m/s), how wide it met the ground (m), and so the work one blow of it did (J). */
const OF = { mass: 0.03, speed: 1.6, wide: 0.012 }, WORK = 0.5 * OF.mass * OF.speed ** 2;
/** What is so of any sole on any ground. breaks: how much of the work of pressing breaks or slides what is under it (the rest only packs it); cover: up to what Hz that is heard through the sole; room: how many it finds to move, of what a stick would have found over so much ground.
 *  A ground may have its own (G.under), and with them click, thud: how much louder its touch and its bed are under a sole than under a stick; deep: how much lower or higher what breaks under a weight is. */
export const UNDER = FOUND.under;
/** How far each ground gives under a weight before it holds (m, under a foot's pressure, some 30 kPa). Known of the ground, not found from how it sounds. */
export const GIVES = { rock: 0, ice: 0, gravel: 0.004, dirt: 0.003, grass: 0.012, leaf: 0.02, snow: 0.05, sand: 0.012, mud: 0.02 };
/** Under a foot that stands on it no bed rings on, and what the blow threw up is down again (s, to 1/e): the weight holds it, and turf and earth take up in a turn or two what is put into them. What the recordings have beyond that is the room, or the field, round them. */
const BED = 0.012, FLUNG = 0.03;
/**
 * A foot comes down, bears weight and leaves. Two things happen. It strikes: the same as a stick, but as heavy (mass: how much of it is behind the foot, kg), as fast (speed, m/s) and as soft as it is
 * (soft: how long its own sole takes to give, s; and a ground that gives stops it over the way it gives: nothing quicker than either is in the blow). And it presses: the ground gives by GIVES under its weight (N), over `stand` s, most as the weight comes on and as it goes over its toes.
 * The work done on the ground breaks and moves its grains and blades: as many more as it is more work than the stick's, but no more than lie under a sole `wide` m across; what is left over makes each louder.
 * Most of them are under the sole, and heard through it: only those about its edge are heard as they are.
 */
export function trodden(sr, G, { mass = 1, speed = 0.4, soft = 0.01, wide = 0.08, weight = 0, stand = 0.4, gives = 0, rings = [], how = G.under ?? UNDER } = {}, seed = 1) {
    if (how.deep) G = { ...G, click: G.click * how.click, thud: [G.thud[0], G.thud[1], G.thud[2] * how.thud], grains: { ...G.grains, hz: G.grains.hz * how.deep }, blades: { ...G.blades, hz: G.blades.hz * how.deep } };
    const B = bench(sr, stand + 0.5, seed), { rnd, N, out, normal, louder, times, ring, rush } = B, shut = new Float64Array(N), edge = Math.min(1, 0.03 / wide), g = G.grains, b = G.blades, start = 0.02, touch = Math.hypot(G.firm * (mass / OF.mass) ** 0.4 * (Math.max(0.02, speed) / OF.speed) ** -0.2 * (OF.wide / wide) ** 0.2, soft, 0.5 * gives / Math.max(0.1, speed)), room = how.room * (wide / OF.wide) ** 2;
    const blow = 0.5 * mass * speed ** 2 / WORK, press = weight * gives * how.breaks / WORK;
    // The blow: a push of the whole, as slow as the touch; its click is of the same strength but spread over that time, and so far less of it is heard.
    const force = Math.sqrt(blow), sharp = G.firm / touch;
    { const [hz, s, loud] = G.thud, cut = Math.min(hz, 0.9 / touch), len = Math.min(BED, s * (wide / OF.wide) ** 0.4), k = 1 - Math.exp(-TAU * cut / sr), low = 1 - Math.exp(-TAU * 40 / sr); let p = 0, q = 0, d = 0; for (let i = 0, from = Math.floor(start * sr); from + i < N && i < 7 * (len + touch) * sr; i++) { const t = i / sr; p += k * (2 * rnd() - 1 - p); q += k * (p - q); d += low * (q - d); out[from + i] += 3 * loud * force * Math.sqrt(Math.min(1, cut / hz)) * (q - d) * Math.sqrt(sr / (cut * 8)) * (t < touch ? Math.sin(0.5 * Math.PI * t / touch) : Math.exp(-(t - touch) / len)); } }
    { const n = Math.max(4, touch * sr), a = Math.floor(start * sr); for (let i = 0; i < n && a + i < N; i++) out[a + i] += 4 * G.click * force * sharp * Math.sin(TAU * (i + 0.5) / n) * Math.sin(Math.PI * (i + 0.5) / n); }
    for (const [hz, s, loud] of rings) ring(start, hz * (1 + 0.02 * normal()), s * 2 ** (0.5 * normal()), G.body * loud * force * 2 ** (0.9 * normal()) * pushes(hz, touch) * 2);
    // What gives: some in the blow, some as the weight comes on, some as it goes over the toes.
    const where = () => B.into(rnd() < edge ? out : shut), lay = (work, when) => { if (!(work > 1e-4)) return; const n = Math.min(work, room), each = Math.min(4, Math.sqrt(work / n)), few = (all, most) => [Math.min(all, most), each * Math.sqrt(Math.max(1, all / most))];   // (So many that nobody could tell them apart: fewer, each as much louder.)
        { const [m, loud] = few(g.n * (1 + (g.after ?? 0)) * n, 700); for (let k = times(m); k > 0; k--) { where(); const hz = g.hz * 2 ** (g.wide * normal()); ring(when(), hz, g.turns / hz, loud * g.loud * louder(), rnd() < 0.5 ? 1 : -1); } }
        { const [m, loud] = few(b.n * n, 250); for (let k = times(m); k > 0; k--) { where(); const hz = b.hz * 2 ** (b.wide * normal()), s = b.long * (0.5 + rnd()); rush(when() - 0.3 * s, hz, s, loud * b.loud * louder()); } } };
    lay(blow, () => start + touch * rnd() - Math.min(FLUNG, g.over) * Math.log(1 - rnd()));
    lay(press, () => { const u = rnd(), v = (rnd() + rnd() + rnd()) / 3; return start + (u < 0.85 ? Math.min(0.12, 0.32 * stand) * v : stand * (u < 0.97 ? 0.55 + 0.4 * v : v)); });   // (the weight is on it within a tenth of a second, however long it then stands; what goes over the toes is let go more than it is pressed)
    { const k = 1 - Math.exp(-TAU * how.cover / sr); let p = 0; for (let i = 0; i < N; i++) { p += k * (shut[i] - p); out[i] += p; } }
    return out;
}
export function dragged(sr, G, { rings = stick(), speed = () => 0.5, long = 0.5 } = {}, seed = 1) {
    const { rnd, N, out, normal, louder, ring, rush } = bench(sr, long, seed), D = G.drag, g = G.grains, b = G.blades, STEP = 1 / 500;
    // (The sticks went at some half a metre a second, and up to there it is louder with speed as they were. Faster than any of them, what is heard is held to be the same share of the work done on the ground, which goes as the speed: so its loudness as the root of it.)
    const told = (v) => Math.min(1, v), rubbed = (v) => (v > 1 ? Math.sqrt(v) : v);   // (each thing met; and the rub, which is all of them at once)
    // What it meets as it goes: so many a metre, each as loud as it is met fast.
    for (let t = 0; t < long; t += STEP) {
        const v = speed(t); if (v <= 0) continue; const met = (n) => { const m = n * v * STEP; return Math.floor(m) + (rnd() < m % 1 ? 1 : 0); };
        for (let k = met(D.grains); k > 0; k--) { const hz = (D.deep ?? 1) * g.hz * 2 ** (g.wide * normal()); ring(t + STEP * rnd(), hz, g.turns / hz, D.gloud * told(v) * louder(), rnd() < 0.5 ? 1 : -1); }
        for (let k = met(D.blades); k > 0; k--) { const hz = (D.deep ?? 1) * b.hz * 2 ** (b.wide * normal()), s = b.long * (0.5 + rnd()) * Math.min(3, Math.max(0.4, Math.sqrt(0.5 / v))); rush(t - 0.3 * s, hz, s, D.bloud * told(v) * louder()); }
    }
    // The rub: over bumps `size` apart it is shaken v / size times a second, and slower; what touches rings with it.
    const R = rings.map(([hz, s, loud]) => { const r = Math.exp(-1 / (s * sr)); return { c: 2 * r * Math.cos(TAU * hz / sr), r2: r * r, a: loud * D.body * 0.05, y1: 0, y2: 0 }; }); let a = 0, c = 0, d = 0, slow = 0; const low = 1 - Math.exp(-TAU * 60 / sr), wander = 1 - Math.exp(-TAU * 12 / sr);
    for (let i = 0; i < N; i++) { const v = Math.max(0, speed(i / sr)), hz = Math.min(0.4 * sr, v / D.size + 30), k = 1 - Math.exp(-TAU * hz / sr), n = 2 * rnd() - 1; slow += wander * (n * 12 - slow); a += k * (n - a); c += k * (a - c); d += low * (c - d); const x = (c - d) * rubbed(v) * Math.sqrt(sr / (hz * 8)) * Math.max(0.1, 1 + slow); let y = 3 * D.rasp * x; for (const q of R) { const z = q.a * x + q.c * q.y1 - q.r2 * q.y2; q.y2 = q.y1; q.y1 = z; y += z; } out[i] += y; }
    return out;
}
