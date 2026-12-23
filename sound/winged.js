// What is heard of wings of skin that beat or are held out, from how each act has them (viewer/gone/<act>.bin: how far folded, how far raised) and how long and thick their bones are (lib/look/wingspecs.js).
//   winged({ about, all }, creature, real) -> { p (Pa, at 1 m), hz (each over time), HZ } or null where it has no such wings or never opens them
// Each bone of its arm goes through the air as a limb does (moved.js's law, for a thing as long and as thick as it is): as fast as the beat swings it, and as the whole of it flies.
// Known, not found from recordings. The skin itself, which bellies and slaps, is not in it.
import { GLIDER_WING } from '../lib/look/wing.js';
import { DRAGON_WING, SPRITE_WING, SHEAR_WING } from '../lib/look/wingspecs.js';
import { HZ, shed } from './moved.js';
const SPECS = { glider: GLIDER_WING, dragon: DRAGON_WING, sprite: SPRITE_WING, shear: SHEAR_WING };
const smooth = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Wings opened, beaten a little and folded again by one that stands, every 7 s, as viewer/main.js's opening shows it: as an act that is kept. */
export function opened(time) {
    const wide = 9, rate = 120, steps = Math.ceil(time * rate), all = new Float32Array(wide * steps);
    for (let s = 0; s < steps; s++) { const u = (s / rate) % 7, open = smooth(0.6, 2, u) * (1 - smooth(5, 6.6, u)), beat = open * smooth(2, 2.6, u) * (1 - smooth(4.3, 5, u)); all[wide * s + 4] = 1 - open; all[wide * s + 5] = 0.25 * open + 0.4 * beat * Math.sin(2 * Math.PI * 0.8 * (u - 2)); }
    return { about: { wings: true, names: [], legs: 0, wide, steps, rate }, all };
}
const mean = (l) => l.reduce((s, v) => s + v, 0) / l.length;

export function winged({ about, all }, creature, real = 1) {
    const spec = SPECS[creature]; if (!spec || !about.wings) return null;
    const { wide, steps, rate } = about, o = 16 * about.names.length + about.legs, every = Math.max(1, Math.round(rate / HZ)), hz = rate / every, n = Math.floor((steps - 1) / every) + 1, p = new Float32Array(n), high = new Float32Array(n).fill(100);
    // (Shoulder to fingertip, each bone as far out as those before it are long.)
    const { upper, fore, hand } = spec.thick, half = hand.length >> 1, thick = [upper, fore, hand.slice(0, half), hand.slice(half)].map((l) => 2 * real * mean(l)); let out = 0;
    const bones = spec.arm.map(({ long }, i) => { const L = real * long, r = out + 0.5 * L; out += L; return { L, r, D: Math.max(0.0005, thick[i]) }; }), at = (s, e) => all[wide * s * every + o + e];
    for (let s = 1; s < n; s++) {
        const open = Math.max(0, Math.min(1, 1 - at(s, 4))), swings = (at(s, 5) - at(s - 1, 5)) * hz, goes = real * hz * Math.hypot(at(s, 0) - at(s - 1, 0), at(s, 1) - at(s - 1, 1), at(s, 2) - at(s - 1, 2)); if (open < 0.05) continue; let e = 0, h = 0;
        // (Two wings. Folded, a bone lies behind another, along its side.)
        for (const { L, r, D } of bones) { const U = Math.hypot(open * r * swings, goes); if (U < 0.3 || U > 200) continue; const q = open * shed(U, L, D); e += 2 * q * q; h += 2 * q * q * Math.log(0.2 * U / D); }
        p[s] = Math.sqrt(e); if (e > 0) high[s] = Math.min(6000, Math.max(30, Math.exp(h / e)));
    }
    return p.some((v) => v > 0) ? { p, hz: high, HZ: hz } : null;
}
