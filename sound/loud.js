// How loud each thing heard is against every other, on the one scale (scape.js's FULL): a claw drawn along is under a step, and a step far under a call, whoever makes them.
//   levelled(e, a, kg) -> the gain of sound `e` (kit.js's), whose samples are `a`, as it is HERE m off; kg: what its creature weighs
//   levelOf(a, gain) -> dB, its loudest twentieth of a second, HERE m off
// What touches, flies and is worn is as loud as it was worked out to be from its weight and its speed (it has `metres`: touched.js, handled.js). What comes out of a mouth is written by hand, so what is taken from that is
// only how loud one cry is against another of the same creature; how loud a cry is at all goes by who cries:
//   a full call is some 90 dB at 1 m for a creature of 1 kg, and 5 more for one ten times as heavy: a robin's song 80, a dog's bark and a man's shout some 97, a horse, a stag some 103, an elephant 108. (Measured ones lie about that by some 8 dB either way.)
//   a breath, a sniff and what is chewed are heard by whoever is close: as written, at 1 m.
import { HERE } from '../lib/sound/steps.js'; import { FULL } from './scape.js'; import { KIND, RATE } from './kit.js';
export const calls = (kg) => 90 + 5 * Math.log10(kg);
const AT_ONE = 20 * Math.log10(HERE), TOPS = new WeakMap();
export function levelOf(a, gain = 1) {
    let top = TOPS.get(a); if (top === undefined) { const w = Math.round(0.05 * RATE), h = w >> 1; top = 0; for (let i = 0; i < a.length; i += h) { let s = 0; const end = Math.min(a.length, i + w); for (let j = i; j < end; j++) s += a[j] * a[j]; if (s > top) top = s; } top /= w; TOPS.set(a, top); }
    return FULL + 10 * Math.log10(top * gain * gain + 1e-14);
}
/** What it is, if it comes out of a mouth: 'voice', 'breath'; else nothing. (A step that is written in an act whose steps are read is somebody chewing: heard.js.) */
export const kindOf = ({ graph: g, metres }) => (metres !== undefined ? undefined : g.song || g.matter === 'bird' || g.matter === 'tsip' ? 'song' : KIND.get(g) ?? (['footfall', 'rub'].includes(g.matter) ? 'breath' : undefined));
/** A cry this loud as it is written (dB) is a full one: a throat's, a bird's. What is written quieter is quieter by more than it says: whoever wrote it had no more room than that. */
const WHOLE = { voice: 62, song: 54 }, WIDER = 1.6;
/** Over this (dB, from as far off as it is usually heard) what is louder is played louder by less: no loudspeaker has the room there is between a step and a roar. The order of things stays. */
const EASY = 60, OVER = 0.3;
/** from: how far off that is (m, in life): a thing that is seen many times as large as it is, is heard from as near as it is seen. */
export function levelled(e, a, kg, from = HERE) {
    const gain = e.gain ?? 1, is = levelOf(a, gain) + AT_ONE; if (is < -40) return gain; const kind = kindOf(e); let at = is;
    if (kind === 'breath') at = is - AT_ONE; else if (kind && !(e.far > 0.3)) at = Math.min(calls(kg) + 3, calls(kg) + WIDER * (is - AT_ONE - WHOLE[kind]));
    const most = EASY + 20 * Math.log10(e.far > 0.3 ? HERE : from); if (at > most) at = most + OVER * (at - most); return gain * 10 ** ((at - is) / 20);
}
