// Lying down and getting up, as a hoofed one does: down on its knees first, then its haunches; up by its haunches first, then off its knees, one and the other. Its legs lie folded beneath it, and the ground has its weight.
//   score.lies: [[down, up]...] (s: when it begins to go down, when it begins to get up; down before the act begins: it is lying as it begins; up after its end: it stays)      HOW[creature].lies: { down: [its hips, its shoulders] (m: how far they are down then), slow? }
// What act.js makes of it: how far its body is down and which way its nose goes, what the ground bears, when each foot leaves the ground and comes back to it, and how its legs are folded.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
/** How far down its shoulders are as it is on its knees, of all the way. */
const KNEEL = 0.62;
export function lying(spans, body, how) {
    const s = (how.lies.slow ?? 1) / how.pace, [DH, DF] = how.lies.down, hind = body.legs.find((l) => !l.fore), fore = body.legs.find((l) => l.fore), at = (l) => body.bones[l.bone].at, span = at(fore)[2] - at(hind)[2];
    // How far down its shoulders and its hips are, 0..1.
    const over = (f) => (t) => spans.reduce((v, [a, b]) => Math.max(v, f(t - a, t - b)), 0);
    const downs = (d) => (d < 0.75 * s ? KNEEL * smooth(0, 0.75 * s, d) : mix(KNEEL, 1, smooth(1.0 * s, 1.8 * s, d))), ups = (u) => (u < 0.75 * s ? mix(1, KNEEL, smooth(0, 0.75 * s, u)) : KNEEL * (1 - smooth(1.05 * s, 1.75 * s, u)));
    const front = over((d, u) => Math.min(downs(d), ups(u)));
    const back = over((d, u) => smooth(0.7 * s, 1.65 * s, d) * (1 - smooth(0.05 * s, 0.92 * s, u)));
    const drop = (t) => (DF * front(t) + DH * back(t)) / 2, nose = (t) => Math.atan2(DF * front(t) - DH * back(t), span), held = (t) => smooth(0.05, 0.35, Math.max(front(t), back(t)));
    /** When each foot is off the ground: [leg, from, to, how far ahead of where it stands it comes down]. */
    const off = spans.flatMap(([a, b]) => body.legs.map((l, i) => { const right = l.side < 0; return l.fore ? [i, a + (right ? 0 : 0.22) * s, b + (right ? 1.28 : 1.55) * s] : [i, a + (right ? 1.0 : 1.12) * s, b + (right ? 0.04 : 0.1) * s, (at(l)[2] - l.tip[2]) + 0.3 * at(hind)[1]]; }));   // (its hind feet put down where they lie, ahead, and its rump heaved up over them; its fore feet no sooner than its breast is high enough for them to stand under it)
    // (Folded: its fetlocks under its breast, its soles turned up behind; its hind feet forward beside its belly.)
    const low = (l, t) => -(at(l)[1] - (l.fore ? DF * front(t) : DH * back(t))) + (l.fore ? 0.055 : 0.03) * at(l)[1];
    return { drop, nose, held, off, over: 0.38 * s /* (how long a leg takes to fold, or to be put out) */, feet: (t) => [[0.06 * at(hind)[1], low(hind, t), 0.38 * at(hind)[1]], [0.0, low(fore, t), -0.42 * at(fore)[1]]], toe: [-0.45, 1.7] };
}
