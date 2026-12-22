// Legs that stand on their toes (a bird's, a cat's, a dog's hind ones, all of a dragon's), and where a foot is as it steps.
//   folding([hip, knee, hock, foot] at rest)({ from, to, held, pole }) -> { thigh, shin, shank: turns, knee, hock, foot: places, short }
//     Three bones to one foot leave it open how they share the bend. In all of these the thigh and the shank go nearly side by side, tied by tendons that run from one to the other; here they
//     do so altogether, so that there is one answer at any crouch, from lying to a leap. from, to: where its hip is and its foot is to be; pole: the way its knee points; soft: from what share of its length it gives before it is straight, so that no joint snaps open or shut (motion/grip.js; 1: not at all, 0.95 is good).
//   footing(stands, { high, rolls, back, toe }) -> at(t): { p, yaw, heel, fold, down }        stands: one foot's, of motion/weight.js's footfalls()
//     high   how high the foot's joint is over the ground as it stands;  rolls: how much higher it is with its heel up before it leaves;  back: how far back it is drawn as it is picked up;  toe: how far it goes forward over its toes as it rolls
//     p: where the joint is; heel: 0 flat .. 1 on its toes' ends; fold: 0..1, its toes shut, in the air; down: whether it stands
import { V, smooth, turn } from '../bodies/vec.js';
import { limb } from './grip.js';

export const folding = ([hip, knee, hock, foot]) => {
    const thigh = V.sub(knee, hip), shin = V.sub(hock, knee), shank = V.sub(foot, hock), joint = V.add(hip, V.add(thigh, shank));
    return ({ from, to, held, pole, slack = 0.04, soft = 1 }) => { const L = limb([hip, joint, foot], { from, to, held, pole, slack, soft }), k = V.add(from, turn(L.upper, thigh)), h = V.add(k, turn(L.lower, shin)); return { thigh: L.upper, shin: L.lower, shank: L.upper, knee: k, hock: h, foot: V.add(h, turn(L.upper, shank)), short: L.short }; };
};

const mix = (a, b, t) => a + (b - a) * t;
export function footing(stands, { high, rolls = 0.6 * high, back = 0.4 * high, toe = 0.5 * high, roll = 0.2 }) {
    return (t) => {
        let i = 0; while (i + 1 < stands.length && t >= stands[i + 1].from) i++; const s = stands[i], n = stands[i + 1], place = (x, z, yaw, up, by) => [x + by * Math.sin(yaw), high + up, z + by * Math.cos(yaw)];
        if (t <= s.to || !n) { const up = 0.85 * smooth(s.to - roll, s.to, t) + 0.35 * (1 - smooth(s.from, s.from + 0.6 * roll, t)) * (s.from > 0 ? 1 : 0); return { p: place(s.at[0], s.at[1], s.yaw, rolls * up, toe * up), yaw: s.yaw, heel: up, fold: 0, down: true }; }
        // (Up and a little back, its toes shut; forward; opened, and down. One held up long goes up and comes down in no more time for that.)
        const long = n.from - s.to, u = (t - s.to) / long, held = long > 1.2, h = smooth(0, held ? 0.26 : 0.46, u) * smooth(1, held ? 0.78 : 0.52, u), f = smooth(held ? 0.55 : 0.20, held ? 0.95 : 0.92, u), yaw = mix(s.yaw, n.yaw, smooth(0.1, 0.9, u)), up = mix(0.85, 0.35, smooth(0.5, 1, u));
        return { p: place(mix(s.at[0], n.at[0], f), mix(s.at[1], n.at[1], f), yaw, rolls * up + n.high * h, toe * up - back * h * (1 - smooth(0.25, 0.75, u))), yaw, heel: mix(0.85, 1.15, h) * smooth(1.0, 0.72, u) + 0.35 * smooth(0.72, 1, u), fold: h, down: false };
    };
}
