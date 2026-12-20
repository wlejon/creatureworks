// The old one of the reef: from words alone (wonders.js: reef_a). No bones in it: an egg of a head with a great soft muzzle and heavy-lidded eyes, set on eight arms that are all the rest of it.
// Its arms are laid straight out from under it, each in twelve lengths (reach.js lays them where they go). Metres; as big as it is drawn, a man could sit on it.
import { drawn, measured } from "../../bodies/measured.js";
import { evenly } from "../../bodies/hold.js";
import { skinned, GREY } from "../../bodies/body.js";
const K = 0.001, S = (y, z) => [-z / K, -y / K], mix = (a, b, t) => a + (b - a) * t;
export const ARMS = 8, LINKS = 12;
/** The way arm `i` goes, from straight ahead round to its left: none lies straight ahead. */
export const wayOf = (i) => (i + 0.5) * 2 * Math.PI / ARMS;
// An arm as it is made: [how far out, how high, how thick (half)], from its root to its tip.
const LINE = drawn([[0.1, 0.47, 0.072], [0.165, 0.37, 0.078], [0.235, 0.24, 0.074], [0.34, 0.115, 0.067], [0.5, 0.062, 0.058], [0.7, 0.048, 0.047], [0.95, 0.034, 0.034], [1.2, 0.022, 0.022], [1.42, 0.011, 0.01]], 96);
const FAR = [0]; for (let i = 1; i < LINE.length; i++) FAR[i] = FAR[i - 1] + Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1]);
export const LONG = FAR.at(-1);
/** What an arm is a share `u` of its length from its root: [out, high, thick]. */
export const armAt = (u) => { const d = Math.max(0, Math.min(1, u)) * LONG; let i = 1; while (i < LINE.length - 1 && FAR[i] < d) i++; const t = (d - FAR[i - 1]) / (FAR[i] - FAR[i - 1]); return LINE[i].map((v, e) => mix(LINE[i - 1][e], v, t)); };
const on = (i, [r, y]) => { const a = wayOf(i); return [r * Math.sin(a), y, r * Math.cos(a)]; };
const more = [['crown', S(0.8, -0.045), 0, 'head'], ['crown1', S(0.92, -0.07), 0, 'crown'], ['ear+', S(0.95, -0.04), 115, 'crown'], ['ear-', S(0.95, -0.04), -115, 'crown'], ['siphon', S(0.53, 0.0), 165, 'head']];
for (let i = 0; i < ARMS; i++) for (let k = 0; k < LINKS; k++) { const [x, y, z] = on(i, armAt(k / LINKS)); more.push([`arm${i}.${k}`, S(y, z), x / K, k ? `arm${i}.${k - 1}` : 'pelvis']); }
const m = measured({ K, x0: 0, ground: 0, trunk: [], wide: [], spine: { pelvis: S(0.28, 0), loin: S(0.36, 0), chest: S(0.44, 0), head: S(0.53, 0) }, legs: {}, more });
export const REEF = m.frame;
export const REEF_EYE = { at: [0.137, 0.75, 0.15], r: 0.058 };
const put = (bone, a, b, ra, rb, also) => m.add(bone, a, b, ra / K, rb / K, also), two = (bone, a, b, ra, rb, also) => { for (const s of [1, -1]) put(bone.replace('±', s > 0 ? '+' : '-'), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, also); };
// Its head: an egg that leans back, its top soft.
put('head', [0, 0.645, 0.0], [0, 0.79, -0.035], 0.196, 0.2, { melt: 0.04, run: 1 }); put('crown', [0, 0.79, -0.035], [0, 0.865, -0.06], 0.2, 0.165, { melt: 0.04, run: 1 }); put('crown1', [0, 0.865, -0.06], [0, 0.905, -0.075], 0.165, 0.13, { melt: 0.04, run: 1 });
// Its muzzle, great and round, over where its arms begin; a mound about each eye, and the fold over it.
put('head', [0, 0.612, 0.115], [0, 0.585, 0.15], 0.145, 0.132, { melt: 0.035, flat: 1.16, flatb: 1.14 }); two('head', [0.075, 0.6, 0.12], [0.11, 0.64, 0.06], 0.1, 0.1, { melt: 0.04 });
two('head', [0.122, 0.752, 0.1], [0.128, 0.748, 0.118], 0.083, 0.078, { melt: 0.028 }); two('head', [0.075, 0.806, 0.165], [0.175, 0.812, 0.118], 0.02, 0.018, { melt: 0.024 }); two('head', [0.09, 0.694, 0.188], [0.17, 0.7, 0.14], 0.014, 0.013, { melt: 0.02 });
two('ear±', [0.115, 0.95, -0.04], [0.168, 1.015, -0.045], 0.036, 0.034, { melt: 0.02, flat: 0.8, flatb: 0.7 }); two('ear±', [0.168, 1.015, -0.045], [0.176, 1.075, -0.04], 0.034, 0.02, { melt: 0.02, flat: 0.7, flatb: 0.6 }); two('ear±', [0.176, 1.075, -0.04], [0.16, 1.12, -0.03], 0.02, 0.009, { melt: 0.02, flat: 0.6, flatb: 0.6 });
// What it stands up by, inside its arms; the spout it breathes and blows by, at its left.
put('chest', [0, 0.45, 0], [0, 0.55, 0], 0.135, 0.165, { melt: 0.05, run: 2 }); put('loin', [0, 0.37, 0], [0, 0.45, 0], 0.115, 0.135, { melt: 0.05, run: 2 }); put('pelvis', [0, 0.3, 0], [0, 0.37, 0], 0.1, 0.115, { melt: 0.05, run: 2 });
put('siphon', [0.15, 0.53, 0.0], [0.205, 0.525, 0.045], 0.044, 0.038, { melt: 0.03, run: 3 }); put('siphon', [0.205, 0.525, 0.045], [0.232, 0.535, 0.1], 0.038, 0.033, { melt: 0.02, run: 3 });
for (let i = 0; i < ARMS; i++) {
    const N = 36; for (let k = 0; k < N; k++) { const a = armAt(k / N), b = armAt((k + 1) / N); put(`arm${i}.${Math.min(LINKS - 1, Math.floor((k + 0.5) / N * LINKS))}`, on(i, a), on(i, b), a[2], b[2], { melt: 0.014, run: 10 + i }); }
    // The web between it and the next: thin, hung a little, its edge drawn in between them.
    for (let k = 0; k < 13; k++) {
        const u = 0.08 + 0.026 * k, a = armAt(u), j = (i + 1) % ARMS, link = Math.floor(u * LINKS), n = 4, at = (f) => { const q = wayOf(i) + f * 2 * Math.PI / ARMS, hang = Math.sin(Math.PI * f), r = a[0] * (1 - 0.1 * hang), y = a[1] - 0.012 * hang; return [r * Math.sin(q), y, r * Math.cos(q)]; };
        for (let f = 0; f < n; f++) put(`arm${f < n / 2 ? i : j}.${link}`, at(f / n), at((f + 1) / n), 0.019, 0.019, { melt: 0.022, run: 20 + i });
    }
}
// (Its neck and its web are evened over about 6 cm; its face is left as it is, and out along its arms only a little.)
// (Its muzzle hangs down before its neck: all of that is its head's.)
export const reefHold = (cell) => ({ given: (bone, x, y, z) => (/^(pelvis|loin|chest|arm)/.test(bone) && y > (z > 0.06 && Math.hypot(x, z) < 0.3 ? 0.5 : 0.565) ? 'head' : null),rounds: Math.round((0.065 / cell) ** 2), much: (x, y, z) => { const r = Math.hypot(x, z), step = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; const face = step(-0.02, 0.1, z) * step(0.3, 0.22, r), top = 0.6 - 0.15 * face; return (1 - step(top - 0.05, top + 0.03, y)) * (1 - 0.85 * step(0.4, 0.55, r)); } });
export const reefParts =() => m.parts;
export const reefOpts = {
    melt: 0.014, share: 0.07,
    more: (t) => { const E = REEF_EYE; for (const s of [-1, 1]) t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]); },
};
export const make = (cell = 0.0125, real = false) => evenly({ frame: REEF, ...skinned(REEF, reefParts(), { ...reefOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.5, 0] }, reefHold(cell));
