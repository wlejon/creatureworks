// What things sound like as they touch: a foot on a ground, a bill in soil, feathers, a worm let go of. Each made sample by sample, out of what happens in it:
// many small bits of the ground, each at its own moment, and under them the dull push of the weight. Nothing in it rings: whatever has a pitch that dies away is heard as a drum.
//   MATTER[what](sr, how, seed) -> samples, about 1 at their loudest.   In a sound: { at, graph: { matter: 'footfall', weight, ground, hard }, gain... }
// (The numbers are measured against recordings of steps in grass, sand and snow, on stone and in dry leaves: judgematter.js says how near they are.)
import { random } from "./noise.js";
import { FOUND } from "./found.js"; import { goes as going } from "./goes.js"; import { dragged, trodden } from "./struck.js"; import { CLOTH, GROUNDS_KNOWN, sheet, swept, worn } from "./known.js";
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export const peaked = (out, to = 1) => { let p = 0; for (const v of out) p = Math.max(p, Math.abs(v)); if (p > 0) for (let i = 0; i < out.length; i++) out[i] *= to / p; return out; };
let clothIs = 0;   // (how loud known.js's cloth is by itself)
/** A ground by its name: found from recordings, or known. */
export const groundOf = (on) => FOUND[on] ?? GROUNDS_KNOWN[on];
const share = (hz, sr) => 1 - Math.exp(-TAU * hz / sr);
/** One thing drawn over another: a breath of noise about `hz`, as soft coming as going. */
function brush(out, sr, rnd, at, long, hz, loud, q = 0.8) {
    const from = Math.floor(at * sr), n = Math.max(8, Math.floor(long * sr)), w = TAU * Math.min(hz, 0.4 * sr) / sr, al = Math.sin(w) / (2 * q), c = 2 * Math.cos(w), a0 = 1 + al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < n && from + i < out.length; i++) { const x = rnd() * 2 - 1, y = (al * (x - x2) + c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; if (from + i >= 0) out[from + i] += loud * y * Math.sin(Math.PI * i / n) ** 2; }
}
/** One bit giving way: struck once and gone, `long` s; nothing over `hz`, nothing under a quarter of it. */
function tick(out, sr, rnd, at, long, hz, loud) {
    loud *= Math.sqrt(9000 / hz); const from = Math.floor(at * sr), tau = long * sr / 4, n = Math.floor(6 * tau) + 4, up = share(hz, sr), down = share(0.25 * hz, sr), rise = Math.max(2, 0.00025 * sr); let a = 0, b = 0, low = 0;
    for (let i = 0; i < n && from + i < out.length; i++) { a += up * (rnd() * 2 - 1 - a); b += up * (a - b); low += down * (b - low); if (from + i >= 0) out[from + i] += 1.8 * loud * Math.min(1, i / rise) * (b - low) * Math.exp(-i / tau); }
}
/** The push of a weight: noise under `hz`, its start as slow as the thing is soft. */
function push(out, sr, rnd, at, rise, tau, hz, loud) {
    const from = Math.floor(at * sr), n = Math.floor((rise + 6 * tau) * sr), k = share(hz, sr), floor = share(22, sr); let a = 0, b = 0, c = 0, low = 0, s = 0; const made = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / sr; a += k * (rnd() * 2 - 1 - a); b += k * (a - b); c += k * (b - c); low += floor * (c - low); const e = t < rise ? Math.sin(0.5 * Math.PI * t / rise) ** 2 : Math.exp(-(t - rise) / tau); made[i] = (c - low) * e; s = Math.max(s, Math.abs(made[i])); }
    for (let i = 0; i < n && from + i < out.length; i++) if (from + i >= 0) out[from + i] += loud * made[i] / (s || 1);
}
const heavy = (rnd, most = 4, k = 0.5) => Math.min(most, 0.5 * (1 - rnd()) ** -k);
/** Each ground. push: how much of the weight is heard, and up to what Hz (for a light foot); bits: how many, how long (s), from and to (Hz), how loud; blades: the same of what is drawn over the foot; slow: how long it gives way (of the time the foot takes); after: what falls back. */
export const GROUNDS = {
    soil: { push: [0.5, 760], bits: [80, 0.0034, 1100, 4600, 1.1], blades: [16, 0.022, 1500, 4200, 0.5], slow: 0.8, after: 0.3 },
    grass: { push: [0.5, 480], bits: [26, 0.002, 2200, 6500, 0.35], blades: [64, 0.03, 1900, 6200, 0.85], slow: 1.2, after: 0.25 },
    litter: { push: [0.5, 520], bits: [70, 0.0016, 1800, 9000, 1], blades: [30, 0.035, 2200, 6800, 0.6], slow: 1.3, after: 0.5 },
    sedge: { push: [0.5, 420], bits: [16, 0.003, 900, 3500, 0.3], blades: [66, 0.04, 1200, 5200, 0.85], slow: 1.2, after: 0.3, wet: 0.5 },
    snow: { push: [0.3, 520], bits: [330, 0.0018, 1200, 10500, 0.6], blades: [26, 0.04, 900, 6000, 0.4], slow: 1.5, after: 0.15 },
    ash: { push: [0.5, 520], bits: [60, 0.004, 700, 3000, 0.9], blades: [44, 0.06, 500, 2600, 0.9], slow: 1.2, after: 0.6 },
    earth: { push: [0.5, 820], bits: [70, 0.0026, 1500, 6000, 1.1], blades: [14, 0.02, 1700, 5000, 0.45], slow: 0.7, after: 0.25 },
    stone: { push: [0.35, 1700], bits: [34, 0.0018, 2400, 8000, 1.1], blades: [12, 0.022, 2400, 5800, 0.6], slow: 0.6, after: 0.1, knock: 1.1 },
    mud: { push: [0.55, 480], bits: [44, 0.0028, 1200, 5800, 0.72], blades: [40, 0.036, 700, 3400, 0.78], slow: 1.35, after: 0.45, wet: 1.15 },
};
/**
 * What comes down (lib/sound/heard.js's FEET). edge: how slowly the weight comes on (a pad presses, a hoof strikes); low: how far down its
 * push is heard; knock: how much of a hard ground's knock it makes; nails: claws, heard ticking on a hard ground and digging into a soft one;
 * slap: bare skin on a hard ground. A hoof is the footfall as it was measured, and so is one that says nothing of what its feet are.
 */
export const FOOT = {
    hoof: { edge: 1, low: 1, knock: 1, nails: 0, slap: 0 },
    pad: { edge: 1.8, low: 0.72, knock: 0.15, nails: 0, slap: 0 },
    claw: { edge: 1.5, low: 0.8, knock: 0.25, nails: 1, slap: 0 },
    talon: { edge: 1.2, low: 0.9, knock: 0.4, nails: 1.5, slap: 0 },
    bare: { edge: 1.4, low: 0.68, knock: 0.1, nails: 0, slap: 1 },
    chitin: { edge: 0.6, low: 1.5, knock: 1.3, nails: 0.5, slap: 0 },
};
/** The ground of each place (places.js). */
export const UNDERFOOT = { garden: 'soil', wood: 'litter', canopy: 'litter', fen: 'sedge', moor: 'sedge', snow: 'snow', ash: 'ash', plain: 'earth', clouds: 'snow', shore: 'stone', sea: 'ash' /* (soft sand) */, flats: 'mud', spires: 'stone' };
export const MATTER = {
    /** Something meets a ground found from recordings (found.js), as heavy, fast, soft and wide as its motion says (sound/touched.js): as loud as it is. */
    met: (sr, { on, how }, seed) => { const G = groundOf(on), by = G.loud?.[0] ?? 1; return Float32Array.from(trodden(sr, G, how, seed), (v) => by * v); },
    /** A sheet of ice heard from far (known.js). */
    sheet: (sr, how, seed) => sheet(sr, how, seed),
    /** A skin or a sail that moves: speed, how fast its parts go past one another (m/s, `hz` of them a second). (1, over time, at 1 m/s.) */
    cloth: (sr, { speed, hz }, seed) => { const hard = (t) => { const x = t * hz, i = Math.min(speed.length - 1, Math.floor(x)), v = speed[i] + ((speed[i + 1] ?? speed[i]) - speed[i]) * (x - i); return v ** 1.5; }; if (!clothIs) { const x = going(sr, CLOTH, { long: 3, hard: () => 1 }, 1); let s = 0; for (const v of x) s += v * v; clothIs = Math.sqrt(s / x.length); } return Float32Array.from(going(sr, CLOTH, { long: speed.length / hz, hard }, seed), (v) => v / clothIs); },
    /** Air that something goes through: loud, pitch: how loud and how high (Hz), over time, `hz` of them a second (sound/moved.js). (As loud as it is told.) */
    swept: (sr, { loud, pitch, hz, soft = 0 }, seed) => swept(sr, { loud, pitch, hz, soft }, seed),
    /** What a body wears, going past itself: turns, how fast its joints go (rad/s, `hz` of them a second); of, size: known.js's WORN. */
    worn: (sr, how, seed) => worn(sr, how, seed),
    /** Something that goes on by itself (goes.js), found from recordings. of: which; keys: [[s, how hard]...]. (0.3, over time, where that is 1.) */
    goes: (sr, { of, long, keys }, seed) => {
        let k = 0; const hard = (t) => { if (t < keys[k][0]) k = 0; while (k + 2 < keys.length && t > keys[k + 1][0]) k++; const [a, v] = keys[k], [b, w] = keys[Math.min(k + 1, keys.length - 1)]; return v + (w - v) * clamp((t - a) / (b - a || 1)); }, x = going(sr, FOUND[of], { long, hard }, seed); let e = 0, h = 0; for (const v of x) e += v * v / x.length; for (let i = 0; i < 400; i++) h += hard((i + 0.5) / 400 * long) ** 2 / 400;
        const g = 0.3 * Math.sqrt(h) / Math.sqrt(e || 1); return Float32Array.from(x, (v) => g * v);
    },
    /** Something drawn along one. speed: m/s, `hz` of them a second. */
    drawn: (sr, { on, speed, hz }, seed) => { const at = (t) => { const x = t * hz, i = Math.floor(x); return i + 1 < speed.length ? speed[i] + (speed[i + 1] - speed[i]) * (x - i) : 0; }; const own = groundOf(on), G = own.drag ? own : FOUND.dirt, by = G.loud?.[1] ?? 1; return Float32Array.from(dragged(sr, G, { rings: [], speed: at, long: speed.length / hz + 0.15 }, seed), (v) => by * v); },
    /**
     * A foot comes down. weight: 0 a mouse, 0.35 a deer, 1 a hill. ground: one of GROUNDS. hard: 0.3 set down .. 1.5 stamped. long: how long it is on the ground (s): what is under it goes on giving way, and it is heard to leave.
     * foot: one of FOOT.
     */
    footfall(sr, { weight: w = 0.2, ground = 'earth', hard = 1, long: stays, foot = 'hoof' }, seed) {
        const G = GROUNDS[ground], F = FOOT[foot] ?? FOOT.hoof, rnd = random(977 * seed + 13), T = (0.028 + 0.3 * w ** 0.75) * mix(1.15, 0.85, clamp(hard - 0.4)), falls = G.after * w ** 0.7, end = Math.max(T * (1 + G.slow) + 0.6 * falls, stays && w > 0.05 ? Math.min(stays, 1.2) + 0.12 : 0) + 0.12, out = new Float32Array(Math.ceil(end * sr));
        const many = 0.1 + 2.2 * w ** 0.7, soft = mix(1, 0.62, w ** 0.5), [weighs, top] = G.push, sunk = weighs * (0.12 + 1.6 * w ** 0.7) * clamp(0.5 + 0.5 * hard, 0.5, 1.3);
        // (The weight: its edge first, then the whole of it. A toe, a claw or the two halves of a hoof come one after another.)
        const hz = F.low * top * mix(1.5, 0.2, w ** 0.42), tau = 0.0045 + 0.042 * w, rise = F.edge * (0.0015 + 0.016 * w) / clamp(hard, 0.5, 1.5), apart = 0.006 + 0.07 * w * (0.7 + 0.6 * rnd());
        // (A great foot is a cushion: wide and soft, it shuts in what it stands on. What is heard is the ground taking the weight, and hardly a crumb of it: crumbs and leaves as loud as under a shoe make it a man among dry leaves.)
        const great = clamp((w - 0.4) / 0.35), shut = 1 - 0.86 * great * great * (3 - 2 * great);
        push(out, sr, rnd, 0, rise, tau * 0.7, hz * 1.35, 0.6 * sunk); push(out, sr, rnd, apart, rise * 1.3, tau, hz, sunk); if (w > 0.5) { push(out, sr, rnd, apart * 1.2, 0.03, 0.04 + 0.06 * w, 130, 1.1 * sunk * w); push(out, sr, rnd, 0.4 * apart, 0.022, 0.05, 240, 0.8 * sunk * w); }
        if (G.knock) tick(out, sr, rnd, 0.0005, 0.007 + 0.012 * w, mix(3400, 900, w ** 0.4), F.knock * G.knock * (0.5 + hard));
        // (When each bit goes: most as it lands and as the weight comes on, the rest as it settles.)
        const when = () => { const u = rnd(); return u < 0.22 ? 0.006 + 0.1 * T * rnd() : u < 0.75 ? T * (0.1 + 0.75 * rnd() ** 1.3) : T * (0.6 + G.slow * rnd()); }, fade = (t) => (t < T ? 1 : Math.exp(-2.2 * (t - T) / (G.slow * T)));
        const [n, lasts, lo, hi, loud] = G.bits; for (let k = Math.max(3, Math.round(n * many * (0.7 + 0.6 * rnd()))); k > 0; k--) { const t = when(); tick(out, sr, rnd, t, lasts * (0.4 + 1.4 * rnd()), soft * lo * (hi / lo) ** rnd(), 0.5 * shut * loud * heavy(rnd) * fade(t)); }
        const [m, slides, low, high, much] = G.blades; for (let k = Math.max(2, Math.round(m * many * (0.7 + 0.6 * rnd()))); k > 0; k--) { const t = when() - 0.3 * slides; brush(out, sr, rnd, t, slides * (0.5 + 1.2 * rnd()) * (0.6 + 0.8 * w ** 0.3), soft * low * (high / low) ** rnd(), 0.5 * shut * much * heavy(rnd, 3) * fade(t)); }
        if (G.wet) for (let k = Math.round(14 * many); k > 0; k--) brush(out, sr, rnd, T * (0.3 + 1.6 * rnd()), 0.012 + 0.02 * rnd(), 420 + 900 * rnd(), 0.6 * shut * G.wet * heavy(rnd, 3), 1.2);
        // (What a great one throws up falls back.)
        if (falls > 0.1) for (let k = Math.round(26 * falls * many); k > 0; k--) { const u = rnd(); tick(out, sr, rnd, T + 0.6 * falls * u ** 0.7, lasts * (0.6 + rnd()), soft * lo * (hi / lo) ** rnd(), 0.3 * shut * loud * heavy(rnd) * (1 - 0.8 * u)); }
        // (Claws: on a hard ground each ticks as its toe comes down, the first a little ahead of the weight; into a soft one they dig, a short scrape each.
        // Bare skin on a hard ground slaps, a dull flat crack as the sole meets it.)
        if (F.nails) for (let k = 0, n = 2 + Math.round(2 * rnd()); k < n; k++) { const t = 0.0008 + 0.004 * k * (0.6 + 0.8 * rnd()); if (G.knock) tick(out, sr, rnd, t, 0.0012, 5200 + 2600 * rnd(), 1.1 * F.nails * G.knock * (0.4 + 0.6 * hard)); else brush(out, sr, rnd, t + 0.3 * T, 0.008 + 0.008 * rnd(), 2600 + 2400 * rnd(), 0.12 * F.nails * hard, 1.4); }
        if (F.slap && G.knock) { tick(out, sr, rnd, 0.0008, 0.006 + 0.006 * w, 1800, 0.8 * F.slap * G.knock * hard); push(out, sr, rnd, 0.0005, 0.0008, 0.004, 2400, 0.35 * F.slap * hard * sunk); }
        // (It leaves: what was pressed down comes back up.)
        if (stays && w > 0.05 && stays < 1.2) for (let k = Math.round(7 * (0.4 + many)); k > 0; k--) { const t = stays - 0.03 + 0.09 * rnd(); if (rnd() < 0.5) brush(out, sr, rnd, t, slides * (0.6 + rnd()), soft * low * (high / low) ** rnd(), 0.22 * shut * much * heavy(rnd, 3)); else tick(out, sr, rnd, t, lasts, soft * lo * (hi / lo) ** rnd(), 0.2 * shut * loud * heavy(rnd, 3)); }
        return peaked(out);
    },
    /** Antler on antler: dry bone, many limbs of it, that strike one after another. hard: 0.3 a slip .. 1 a clash; many: how many limbs. */
    clack(sr, { hard = 1, many = 4 }, seed) {
        const rnd = random(563 * seed + 17), out = new Float32Array(Math.ceil((0.16 + 0.05 * many) * sr));
        for (let k = 0, t = 0.001; k < many; k++) { const e = (k ? 0.3 + 0.6 * rnd() : 1), hz = 900 * (0.75 + 0.9 * rnd()); for (const [m, l, lasts] of [[1, 1, 0.011], [2.37, 0.7, 0.006], [4.1, 0.45, 0.003]]) tick(out, sr, rnd, t + 0.0004 * m * rnd(), lasts * (0.8 + 0.5 * rnd()), hz * m, e * l); push(out, sr, rnd, t, 0.002, 0.008 + 0.006 * hard, 330 * (0.8 + 0.4 * rnd()), 0.8 * e * hard); brush(out, sr, rnd, t + 0.004, 0.03 + 0.03 * rnd(), 2400 + 900 * rnd(), 0.1 * e); t += 0.006 + 0.05 * rnd() ** 1.6; }
        return peaked(out);
    },
    /** A body is rubbed along the ground, rolled over on it or dragged: hide over what lies there. weight: as a footfall's; long (s): slow, then fast, then slow. */
    rub(sr, { weight: w = 0.4, ground = 'earth', long = 0.8 }, seed) {
        const G = GROUNDS[ground], rnd = random(719 * seed + 11), out = new Float32Array(Math.ceil((long + 0.2) * sr)), [n, lasts, lo, hi, loud] = G.bits, [, slides, low, high, much] = G.blades, soft = mix(1, 0.6, w ** 0.5), going = (t) => Math.sin(Math.PI * clamp(t / long)) ** 1.3;
        for (let t = 0; t < long; t += 0.035) brush(out, sr, rnd, t, 0.09 + 0.05 * rnd(), mix(700, 260, w) * (0.75 + 0.5 * rnd()), 0.55 * going(t) * (0.6 + 0.8 * rnd()), 0.6);
        for (let k = Math.round(long * 90 * (0.4 + w)); k > 0; k--) { const t = long * rnd(); if (rnd() > going(t)) continue; brush(out, sr, rnd, t, slides * (0.6 + 1.4 * rnd()), soft * low * (high / low) ** rnd(), 0.3 * much * heavy(rnd, 3)); }
        for (let k = Math.round(long * 4 * n * (0.3 + w)); k > 0; k--) { const t = long * rnd(); if (rnd() > going(t)) continue; tick(out, sr, rnd, t, lasts * (0.5 + 1.5 * rnd()), soft * lo * (hi / lo) ** rnd(), 0.35 * loud * heavy(rnd, 3)); }
        return peaked(out);
    },
    /** Something thin goes into the ground, and is drawn out of it. long: how long it is in (s). */
    stab(sr, { ground = 'soil', long = 0.09 }, seed) {
        const G = GROUNDS[ground], rnd = random(613 * seed + 5), out = new Float32Array(Math.ceil((long + 0.2) * sr)), [, , lo, hi] = G.bits;
        tick(out, sr, rnd, 0.001, 0.009, 1500, 1.3); push(out, sr, rnd, 0, 0.0015, 0.006, 520, 0.6); for (let k = 9; k > 0; k--) tick(out, sr, rnd, 0.002 + 0.03 * rnd() ** 1.5, 0.003 * (0.5 + rnd()), lo * (hi / lo) ** rnd(), 0.35 * heavy(rnd, 3)); brush(out, sr, rnd, 0.002, 0.035, 1700, 0.8);
        brush(out, sr, rnd, long, 0.05, 2300, 0.35); for (let k = 12; k > 0; k--) tick(out, sr, rnd, long + 0.14 * rnd(), 0.003 * (0.5 + rnd()), lo * (hi / lo) ** rnd(), 0.2 * heavy(rnd, 3)); return peaked(out);
    },
    /** Feathers shaken: long (s), often: how many times a second it swings; each way of each swing is a rush of vanes over one another, hardest in the middle of it all. */
    ruffle(sr, { long, often = 13, hz = 2600 }, seed) {
        const rnd = random(331 * seed + 7), out = new Float32Array(Math.ceil((long + 0.12) * sr)), each = 0.5 / often;
        for (let t = 0, i = 0; t < long; t += each, i++) { const e = Math.sin(Math.PI * clamp((t + 0.5 * each) / long)) ** 1.1; brush(out, sr, rnd, t, each, 620, 0.5 * e, 0.6); for (let k = 11; k > 0; k--) brush(out, sr, rnd, t + each * (0.1 + 0.5 * rnd()), each * (0.5 + 0.7 * rnd()), hz * (0.45 + 1.6 * rnd() ** 1.5), e * 0.4 * heavy(rnd, 2.5), 0.7); }
        return peaked(out);
    },
    /** Wings beaten: beats: [[when, how hard]...]: each a puff of air, and its feathers' edges in it. size: 0 a small bird .. 1 a swan. */
    flutter(sr, { beats, size = 0.1 }, seed) {
        const rnd = random(419 * seed + 3), each = mix(0.055, 0.3, size), out = new Float32Array(Math.ceil((Math.max(...beats.map((b) => b[0])) + 2 * each + 0.05) * sr)), hz = mix(900, 260, size);
        for (const [t, a] of beats) { push(out, sr, rnd, t, 0.4 * each, 0.22 * each, hz, 0.75 * a); brush(out, sr, rnd, t, each * 1.2, hz * 2.2, 1.5 * a, 0.5); for (let k = 7; k > 0; k--) brush(out, sr, rnd, t + each * (0.05 + 0.6 * rnd()), each * (0.3 + 0.5 * rnd()), hz * (2.5 + 3 * rnd()), 0.4 * a * heavy(rnd, 2.5), 0.8); }
        return peaked(out);
    },
    /** One beat of a butterfly's wings: too little air moved for any of it to be low. A breath of paper, the two wings just touching over its back. */
    whisper(sr, { hard = 1 }, seed) {
        const rnd = random(211 * seed + 5), out = new Float32Array(Math.ceil(0.12 * sr));
        brush(out, sr, rnd, 0, 0.055, 2600 + 900 * rnd(), 0.5 * hard, 0.5); brush(out, sr, rnd, 0.012 * rnd(), 0.03, 5200 + 1500 * rnd(), 0.4 * hard, 0.6);
        for (let k = 4; k > 0; k--) tick(out, sr, rnd, 0.01 + 0.05 * rnd(), 0.0012, 5000 + 5000 * rnd(), 0.12 * heavy(rnd, 3));
        return peaked(out);
    },
    /**
     * A dragonfly's wings: four stiff films, each beating at its own moment, that tick and rustle on one another. hz, long, loud: as wings'. What is heard is each little scrape, never the beat: beaten all together, with air under them, they are a helicopter.
     */
    films(sr, { hz, long, loud = [[0, 1]] }, seed) {
        const rnd = random(263 * seed + 17), out = new Float32Array(Math.floor(long * sr)); let k = 0;
        const now = (t) => { while (k + 2 < loud.length && t > loud[k + 1][0]) k++; const p = loud[k], q = loud[Math.min(k + 1, loud.length - 1)]; return mix(p[1], q[1], clamp((t - p[0]) / (q[0] - p[0] || 1))); };
        // (Eight scrapes a beat, one for each wing each way, no two as loud and none on time: at a dragonfly's thirty a second they run into one dry rustle.)
        for (let t = 0; t < long - 0.02; t += (0.35 + 1.3 * rnd()) / (8 * hz)) {
            const v = now(t) * (0.75 + 0.25 * Math.sin(TAU * 0.4 * t + seed) * Math.sin(TAU * 1.13 * t)); if (v < 0.02) continue;
            brush(out, sr, rnd, t, 0.006 + 0.009 * rnd(), 3400 * (1 + 1.1 * rnd()), v * 0.5 * heavy(rnd, 1.8), 0.7); if (rnd() < 0.3) tick(out, sr, rnd, t, 0.001, 4500 + 4500 * rnd(), v * 0.2 * heavy(rnd, 2));
        }
        return peaked(out);
    },
    /** Something wet and alive drawn out of a tight hole: pulls: [[t, how hard 0..1]...] points: it sticks and slips, faster the harder. */
    strain(sr, { pulls }, seed) {
        const rnd = random(229 * seed + 11), long = pulls.at(-1)[0], out = new Float32Array(Math.ceil((long + 0.1) * sr)), hard = (t) => { let i = 0; while (i + 2 < pulls.length && t > pulls[i + 1][0]) i++; const [a, b] = [pulls[i], pulls[i + 1]]; return mix(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0] || 1))); };
        for (let t = 0; t < long;) { const h = hard(t); if (h > 0.03) { const a = h ** 1.2; brush(out, sr, rnd, t, 0.006 + 0.014 * rnd(), 650 + 1500 * h * (0.6 + 0.6 * rnd()), a * heavy(rnd, 3), 1.3); if (rnd() < 0.35) tick(out, sr, rnd, t, 0.003, 1200 + 2200 * rnd(), 0.4 * a * heavy(rnd, 3)); } t -= Math.log(1 - rnd()) / (14 + 95 * h); }
        return peaked(out);
    },
    /** It comes free: a small wet smack, and crumbs after it. */
    free(sr, { ground = 'soil' }, seed) {
        const rnd = random(127 * seed + 9), out = new Float32Array(Math.ceil(0.5 * sr)), [, , lo, hi] = GROUNDS[ground].bits;
        for (let k = 0; k < 5; k++) brush(out, sr, rnd, 0.007 * k, 0.022, 520 * 1.35 ** k, 1.5 - 0.15 * k, 1.1); push(out, sr, rnd, 0.004, 0.002, 0.01, 420, 0.8); for (let k = 30; k > 0; k--) tick(out, sr, rnd, 0.03 + 0.4 * rnd() ** 1.6, 0.003 * (0.5 + rnd()), lo * (hi / lo) ** rnd(), 0.28 * heavy(rnd)); return peaked(out);
    },
    /** Something soft and wet falls: pats: how many parts of it land, one after another. */
    flop(sr, { pats = 3, ground = 'soil' }, seed) {
        const rnd = random(541 * seed + 1), out = new Float32Array(Math.ceil(0.45 * sr)), [, , lo, hi] = GROUNDS[ground].bits; let t = 0;
        for (let i = 0; i < pats; i++) { const a = (1 - 0.22 * i) * (0.8 + 0.3 * rnd()); push(out, sr, rnd, t, 0.002, 0.011, 560, 0.75 * a); brush(out, sr, rnd, t, 0.03, 900 + 500 * rnd(), 1.5 * a, 0.8); brush(out, sr, rnd, t + 0.004, 0.016, 2300, 0.5 * a); for (let k = 5; k > 0; k--) tick(out, sr, rnd, t + 0.05 * rnd(), 0.003, lo * (hi / lo) ** rnd(), 0.16 * heavy(rnd, 3)); t += 0.035 + 0.06 * rnd(); }
        return peaked(out);
    },
    /**
     * Wings that beat too fast to be told apart. hz: how many times a second; long (s); loud: [[t, 0..1]...]; clear: how much of it is a note (the same push, over and over), rough: how much is air, torn off at each beat; dry: 1 where the wings are stiff and rustle.
     * Two wings, never quite together; they go a little faster and slower, and nearer and further, as it hangs there. What it ends with goes on from its start.
     */
    wings(sr, { hz, long, loud = [[0, 1]], clear = 1, rough = 0.5, dry = 0, slope = 1.25 /* (how quickly its overtones fall: 1 a motor, 2 soft) */, sweep = 0.75 /* (how far its air is cut into beats: 1 a propeller, 0.3 a breath) */, top = 5000, near = 0.2 /* (how far it comes and goes) */ }, seed) {
        const rnd = random(157 * seed + 19), n = Math.floor(long * sr), out = new Float32Array(n), SIZE = 2048, table = new Float32Array(SIZE + 1); for (let h = 1; h * hz < 6500; h++) { const a = h ** -slope * (0.5 + 1.0 * rnd()), p = TAU * rnd(); for (let i = 0; i <= SIZE; i++) table[i] += a * Math.sin(TAU * h * i / SIZE + p); } peaked(table);
        const slow = (rates) => { const of = rates.map((r) => [TAU * Math.max(1, Math.round(r * long)) / long, TAU * rnd()]); return (t) => of.reduce((s, [w, p]) => s + Math.sin(w * t + p), 0) / of.length; }, bends = slow([0.23, 0.61, 1.7, 3.1]), nears = slow([0.17, 0.47, 1.3]), apart = slow([0.31, 0.9]), whole = Math.round(hz * long) / long;
        const up = share(dry ? 9000 : Math.min(top, 60 * hz), sr), down = share(dry ? 2400 : Math.min(0.4 * top, 12 * hz), sr); let a = 0, b = 0, low = 0, k = 0, f = 1, g = 0, g1 = 0, d = 0, d1 = 0, phase = 0;
        for (let i = 0; i < n; i++) {
            const t = i / sr; if (i % 64 === 0) { while (k + 2 < loud.length && t > loud[k + 1][0]) k++; const p = loud[k], q = loud[Math.min(k + 1, loud.length - 1)], v = mix(p[1], q[1], clamp((t - p[0]) / (q[0] - p[0] || 1))); g1 = v * (1 - near + near * nears(t)); d1 = 0.12 * apart(t); f = whole * (1 + 0.014 * bends(t)) * (0.9 + 0.1 * v); if (!i) { g = g1; d = d1; } }
            g += (g1 - g) / 400; d += (d1 - d) / 400; phase += f / sr; if (phase >= 1) phase -= 1; if (g < 1e-4) continue;
            const u = phase * SIZE, j = u | 0, w = ((phase + 0.5 + d) % 1) * SIZE, l = w | 0, one = table[j] + (table[j + 1] - table[j]) * (u - j), two = table[l] + (table[l + 1] - table[l]) * (w - l);
            a += up * (rnd() * 2 - 1 - a); b += up * (a - b); low += down * (b - low); const beat = 0.5 + 0.5 * Math.cos(TAU * phase), torn = dry ? beat ** 5 + 0.6 * (0.5 - 0.5 * Math.cos(TAU * (phase + d))) ** 7 : 1 - sweep + sweep * beat * beat;
            out[i] = g * (clear * 0.5 * (one + 0.7 * two) + rough * 1.5 * torn * (b - low));
        }
        return peaked(out);
    },
    /** Air let out at once through something small: a bird's sneeze. */
    tsip(sr, { hz = 3600, long = 0.07 }, seed) {
        const rnd = random(83 * seed + 2), out = new Float32Array(Math.ceil((long * 2 + 0.05) * sr)), k = share(2200, sr); let low = 0, a = 0, phase = 0; const up = share(hz * 1.6, sr);
        for (let i = 0; i < out.length - 8; i++) { const t = i / sr, x = rnd() * 2 - 1; a += up * (x - a); low += k * (a - low); phase += TAU * hz * (0.62 - 0.22 * Math.min(1, t / long)) / sr; out[i] = Math.min(1, t / 0.0012) * Math.exp(-t / (0.3 * long)) * (1.5 * (a - low) + 0.22 * Math.sin(phase) * Math.exp(-t / (0.12 * long))); }
        return peaked(out);
    },
    /** A broad flat bill ploughing back and forth through a thin skin of shallow tidal water over wet silt. */
    skim(sr, { long = 2.0, sweeps = 3 }, seed) {
        const rnd = random(719 * seed + 17), out = new Float32Array(Math.ceil((long + 0.3) * sr)), each = long / Math.max(1, sweeps);
        for (let k = 0; k < sweeps; k++) {
            const t0 = k * each, mid = t0 + 0.45 * each;
            brush(out, sr, rnd, t0, each * 0.92, 460 + 220 * rnd(), 0.9, 0.7);
            brush(out, sr, rnd, t0 + 0.08 * each, each * 0.78, 1300 + 850 * rnd(), 0.75, 0.9);
            push(out, sr, rnd, mid - 0.1 * each, 0.06, 0.12, 260, 0.45);
            for (let j = 0; j < 26; j++) {
                const u = rnd(), t = t0 + each * (0.08 + 0.84 * u), env = Math.sin(Math.PI * u);
                if (rnd() < 0.55) tick(out, sr, rnd, t, 0.0022 + 0.003 * rnd(), 1800 + 4600 * rnd(), 0.28 * env * heavy(rnd, 2.5));
                else brush(out, sr, rnd, t, 0.018 + 0.028 * rnd(), 700 + 1800 * rnd(), 0.35 * env * heavy(rnd, 2.5), 1.1);
            }
        }
        return peaked(out);
    },
    /** Water and wet silt draining out through the side-slots of a raised bill and pattering back onto the flat. */
    drain(sr, { long = 1.35 }, seed) {
        const rnd = random(823 * seed + 29), out = new Float32Array(Math.ceil((long + 0.25) * sr));
        brush(out, sr, rnd, 0, 0.45 * long, 1450 + 500 * rnd(), 0.45, 0.8);
        for (let t = 0.02; t < long;) {
            const u = t / long, rate = 55 * (1 - 0.72 * u) + 8, amp = (1 - 0.65 * u) * heavy(rnd, 2.8);
            tick(out, sr, rnd, t, 0.0018 + 0.0026 * rnd(), 1500 + 4800 * rnd(), 0.45 * amp);
            if (rnd() < 0.25) brush(out, sr, rnd, t, 0.012 + 0.016 * rnd(), 900 + 1400 * rnd(), 0.22 * amp, 1.2);
            t -= Math.log(1 - rnd()) / rate;
        }
        return peaked(out);
    },
};
