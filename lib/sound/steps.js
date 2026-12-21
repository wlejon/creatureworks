// steps.js — feet heard where they fall: a few footfalls of a weight on a ground made once
// (matter.js), each played from where the foot came down, as loud as it was set down hard.
//   steps(audio, { weight, ground, foot }) -> { fall(at, hard) }      (foot: matter.js's FOOT, what comes down)
// audio: { ctx (an AudioContext), out (the node it is heard through) }. Where it is heard
// from is the context's listener, which whoever looks sets (ctx.listener).
import { MATTER } from "./matter.js";

const SR = 48000, HARD = [0.5, 0.9, 1.3], EACH = 4;
const banks = new Map();

/** The footfalls of one weight on one ground: EACH of each hardness, made the first time they are asked for. */
function bank(ctx, weight, ground, foot) {
    const key = `${weight.toFixed(2)} ${ground} ${foot}`;
    if (!banks.has(key)) {
        banks.set(key, HARD.map((hard, h) => Array.from({ length: EACH }, (_, k) => {
            const made = MATTER.footfall(SR, { weight, ground, hard, foot }, 1 + k + EACH * h), b = ctx.createBuffer(1, made.length, SR);
            b.getChannelData(0).set(made);
            return b;
        })));
    }
    return banks.get(key);
}

export function steps({ ctx, out }, { weight, ground, foot }) {
    const all = bank(ctx, weight, ground, foot);
    let n = 0;
    return {
        /** A foot down at [x, y, z], `hard` 0.3 set down .. 1.5 stamped. */
        fall([x, y, z], hard = 1) {
            const h = hard < 0.7 ? 0 : hard < 1.1 ? 1 : 2, src = ctx.createBufferSource(), gain = ctx.createGain(), pan = ctx.createPanner();
            src.buffer = all[h][n++ % EACH];
            src.playbackRate.value = 0.96 + 0.08 * ((n * 0.618) % 1);
            gain.gain.value = 0.35 + 0.4 * Math.min(1.5, hard) / 1.5;
            pan.refDistance = 2; pan.rolloffFactor = 1; pan.maxDistance = 200;
            pan.positionX.value = x; pan.positionY.value = y; pan.positionZ.value = z;
            src.connect(gain); gain.connect(pan); pan.connect(out);
            src.start();
        },
    };
}
