// Lying down and getting up, as a hoofed one does: down on its knees first, then its haunches; up by its haunches first, then off its knees, one and the other. Its legs lie folded beneath it, and the ground has its weight.
//   score.lies: [[down, up]...] (s: when it begins to go down, when it begins to get up; down before the act begins: it is lying as it begins; up after its end: it stays; a third, for a horse's kind: when it puts its fore feet out before it, best while it is still turned over and they are in the air; last, { quick, tries: [[when, until, how far up]...] }: it goes down all at once, or tries to get up and cannot yet)     HOW[creature].lies: { down: [its hips, its shoulders] (m: how far they are down then: bears.js tells), slow?, first? 'fore': it gets up by its fore end, as a horse }
// What act.js makes of it: how far its body is down and which way its nose goes, what the ground bears, when each foot leaves the ground and comes back to it, and how its legs are folded.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
/** How far down its shoulders are as it is on its knees, of all the way. */
const KNEEL = 0.62;
/** How far before its shoulder a horse puts its fore feet to get up by, of how high that stands: nearly straight, as low as it lies. */
const OUT = 0.58;
export function lying(spans, body, how) {
    const s = (how.lies.slow ?? 1) / how.pace, [DH, DF] = how.lies.down, hind = body.legs.find((l) => !l.fore), fore = body.legs.find((l) => l.fore), at = (l) => body.bones[l.bone].at, span = at(fore)[2] - at(hind)[2];
    // How far down its shoulders and its hips are, 0..1.
    // (Each span's last, if it is { quick, tries }: how quickly it goes down (0.4: its legs give way), and the times it tries to get up and does not: [when, until, how far its haunches come up (0..1)].)
    const own = (span) => (typeof span.at(-1) === 'object' ? span.at(-1) : {}), tried = (T, t, from, to) => T.reduce((v, [on, off, high = 1]) => Math.max(v, high * smooth(from * s, to * s, t - on) * (1 - smooth(0, 0.42 * s, t - off))), 0);
    const over = (f, rise) => (t) => spans.reduce((v, span) => { const [a, b] = span, { quick = 1, tries = [] } = own(span); return Math.max(v, rise(f((t - a) / quick, t - b), tries, t)); }, 0);
    const downs = (d) => (d < 0.75 * s ? KNEEL * smooth(0, 0.75 * s, d) : mix(KNEEL, 1, smooth(1.0 * s, 1.8 * s, d))), ups = (u) => (u < 0.75 * s ? mix(1, KNEEL, smooth(0, 0.75 * s, u)) : KNEEL * (1 - smooth(1.05 * s, 1.75 * s, u)));
    // (A horse's kind, `first: 'fore'`, gets up the other way about: its fore feet put out before it, its breast heaved up over them till it sits as a dog does, and then its haunches.)
    const horse = how.lies.first === 'fore', front = over((d, u) => Math.min(downs(d), horse ? Math.max(1 - smooth(0.2 * s, 1.0 * s, u), 0.1 * (1 - smooth(0.9 * s, 1.7 * s, u))) /* (not quite up till its haunches are: sitting, its forelegs lean, and reach less high) */ : ups(u)), (v, T, t) => mix(v, Math.min(v, KNEEL), tried(T.map(([p, q]) => [p, q]), t, 0, 0.75)));
    const back = over((d, u) => smooth(0.7 * s, 1.65 * s, d) * (1 - (horse ? smooth(0.74 * s, 1.66 * s, u) : smooth(0.05 * s, 0.92 * s, u))), (v, T, t) => v * (1 - tried(T, t, 0.05, 0.92)));
    const drop = (t) => (DF * front(t) + DH * back(t)) / 2, nose = (t) => Math.atan2(DF * front(t) - DH * back(t), span), held = (t) => smooth(0.05, 0.35, Math.max(front(t), back(t)));
    /** When each foot is off the ground: [leg, from, to, how far ahead of where it stands it comes down]. */
    const off = spans.flatMap((span) => { const [a, b] = span, { quick = 1, tries = [] } = own(span); return body.legs.flatMap((l, i) => { const right = l.side < 0, k = s * quick; if (l.fore) return [[i, a + (right ? 0 : 0.22) * k, b + (horse ? (right ? 0.05 : 0.2) : right ? 1.28 : 1.55) * s, horse ? at(fore)[2] - l.tip[2] + OUT * at(fore)[1] : 0]];
        const ahead = (at(l)[2] - l.tip[2]) + 0.3 * at(hind)[1], late = (horse ? (right ? 0.62 : 0.7) : right ? 0.04 : 0.1) * s, out = []; let since = a + (right ? 1.0 : 1.12) * k; for (const [on, until] of tries) { out.push([i, since, on + late, ahead]); since = until + (right ? 0.1 : 0.2) * s; } out.push([i, since, b + late, ahead]); return out; }); });   // (its hind feet put down where they lie, ahead, and its rump heaved up over them; its fore feet no sooner than its breast is high enough for them to stand under it)
    // (Folded: its fetlocks under its breast, its soles turned up behind; its hind feet forward beside its belly.)
    const low = (l, t) => -(at(l)[1] - (l.fore ? DF * front(t) : DH * back(t))) + (l.fore ? 0.055 : 0.03) * at(l)[1];
    /** How far a horse's fore foot is put out before it, for it to get up by (0..1): round by the side, for its breast lies in the way. */
    const puts = (t, side) => spans.reduce((v, [a, b, put]) => { const out = typeof put === 'number' ? put : b - 1.15 * s; return (t > a + 2 * s ? smooth(out + (side < 0 ? 0 : 0.3) * s, out + (side < 0 ? 0.8 : 1.05) * s, t) * (1 - smooth(b + 2 * s, b + 2.2 * s, t)) : v); }, 0);
    /** How far it has come forward by getting up so, over those feet (m). */
    const ahead = horse && ((t) => spans.reduce((v, [, b]) => v + 0.8 * OUT * at(fore)[1] * smooth(b + 0.15 * s, b + 1.7 * s, t), 0));
    return { ahead, drop, nose, held, off, over: 0.38 * s /* (how long a leg takes to fold, or to be put out) */, feet: (t) => [[0.06 * at(hind)[1], low(hind, t), 0.38 * at(hind)[1]], horse ? (side) => { const u = puts(t, side), h = at(fore)[1]; return [0.3 * h * Math.sin(Math.PI * u), low(fore, t) + 0.06 * h * Math.sin(Math.PI * u), mix(-0.42, OUT, u) * h]; } : [0.0, low(fore, t), -0.42 * at(fore)[1]]], toe: horse ? (t) => [-0.45, mix(1.7, -0.5, 0.5 * (puts(t, 1) + puts(t, -1)))] : () => [-0.45, 1.7] };
}
