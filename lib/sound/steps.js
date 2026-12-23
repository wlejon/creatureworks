// steps.js — a foot that is only told of, how heavy it is and how hard it comes down, as a touch on the ground that lies there (matter.js's met, found from recordings);
// and feet heard where they fall in a world: a few footfalls of a weight on a ground made once, each played from where the foot came down.
//   stepOf({ kg, ground, hard, long, foot }) -> graph     how loud it is, is in it: what it weighs and how fast it comes down; times LOUD it is as loud as it is HERE m off
//   steps(audio, { weight, kg, ground, foot }) -> { fall(at, hard) }      (foot: one of SOFT, what comes down; kg: if it does not weigh what `weight` has it)
// audio: { ctx (an AudioContext), out (the node it is heard through) }. Where it is heard from is the context's listener, which whoever looks sets (ctx.listener).
import { MATTER } from "./matter.js"; import { GIVES } from "./struck.js";

/** What each of matter.js's grounds is of, for a place that says no more. */
export const OF = { litter: 'leaf', soil: 'dirt', earth: 'dirt', mud: 'dirt', sedge: 'grass', grass: 'grass', snow: 'snow', stone: 'rock', ash: 'dirt' };
/** One is as loud as this: a drumstick's blow, as the grounds were found by it. The same for all that is heard anywhere, so that a mouse is quiet and a stone is not. */
export const LOUD = 0.06;
/** How far off one stands from what is heard, if nothing is said (m): all that is written elsewhere is written as it is there. */
export const HERE = 3;
/** How long each kind of sole takes to give (s). */
export const SOFT = { pad: 0.009, bare: 0.010, hoof: 0.0012, claw: 0.0008, talon: 0.0010, chitin: 0.0005, skin: 0.012, rock: 0.0003 };
/** What a body weighs (kg) that is heard as heavy as `w` (lib/families.js's weight): an ant, a mouse, a robin, a pigeon, a dog, a deer, a horse, an elephant. */
const KILOS = [[0, 1e-6], [0.002, 5e-6], [0.006, 0.02], [0.03, 0.022], [0.05, 0.3], [0.2, 20], [0.35, 100], [0.5, 500], [0.9, 5000], [1, 7000]];
export const kilos = (w) => { const i = Math.max(1, KILOS.findIndex(([v]) => v >= Math.min(1, w))), [a, m] = KILOS[i - 1], [b, n] = KILOS[i]; return m * (n / m) ** ((Math.min(1, w) - a) / (b - a)); };
/** A tenth of the body comes down with each foot, on half of all it weighs; a foot is a twentieth as wide as a body of that weight is long; hard 1 is 0.7 m/s. Estimates. */
export function stepOf({ kg: m, ground, hard = 1, long = 0.25, foot = 'pad' }) {
    const on = OF[ground] ?? 'dirt'; return { matter: 'met', on, how: { mass: 0.1 * m, speed: 0.7 * hard, soft: SOFT[foot] ?? SOFT.skin, wide: 0.02 * m ** (1 / 3), weight: 0.5 * 9.81 * m, stand: Math.min(1.2, long), gives: GIVES[on] } };
}

const SR = 48000, HARD = [0.5, 0.9, 1.3], EACH = 4, banks = new Map();
/** The footfalls of one weight on one ground: EACH of each hardness, made the first time they are asked for. */
function bank(ctx, kg, ground, foot) {
    const key = `${kg.toPrecision(2)} ${ground} ${foot}`; if (!banks.has(key)) {
        let top = 0; const all = HARD.map((hard, h) => Array.from({ length: EACH }, (_, k) => {
            const { how, on } = stepOf({ kg, ground, hard, foot }), made = MATTER.met(SR, { on, how }, 1 + k + EACH * h), b = ctx.createBuffer(1, made.length, SR); for (const v of made) top = Math.max(top, Math.abs(v)); b.getChannelData(0).set(made); return b;
        }));
        // (A great one on stone is louder than can be played: all its steps are turned down alike, and none is cut off.)
        banks.set(key, { all, gain: Math.min(LOUD, 0.8 / top) });
    } return banks.get(key);
}

export function steps({ ctx, out }, { weight, kg = kilos(weight), ground, foot }) {
    const { all, gain: loud } = bank(ctx, kg, ground, foot); let n = 0;
    return {
        /** A foot down at [x, y, z], `hard` 0.3 set down .. 1.5 stamped. */
        fall([x, y, z], hard = 1) {
            const h = hard < 0.7 ? 0 : hard < 1.1 ? 1 : 2, src = ctx.createBufferSource(), gain = ctx.createGain(), pan = ctx.createPanner();
            src.buffer = all[h][n++ % EACH]; src.playbackRate.value = 0.96 + 0.08 * ((n * 0.618) % 1); gain.gain.value = loud * hard / HARD[h];
            // (As loud as it is HERE m off, and nearer than that no louder; half as loud twice as far off.)
            pan.refDistance = HERE; pan.rolloffFactor = 1; pan.maxDistance = 200; pan.positionX.value = x; pan.positionY.value = y; pan.positionZ.value = z;
            src.connect(gain); gain.connect(pan); pan.connect(out); src.start();
        },
    };
}
