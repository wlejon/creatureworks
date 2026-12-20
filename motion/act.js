// Acting: what a creature means, as a score of what each part of it does and when, made into a motion whose weight is real.
//   act(body, score) -> a plan for course.js (its feet, its balance and its legs are worked out there)
//
// score: { how: HOW[creature], time, place?: [[t, x, z, yaw]...] (where it stands and goes; it steps as it must), rears?: [{ from, to, up (rad), ...}], strikes?: [{ t, side: 1 | -1 (its left or right), far, takes }...] (a fore foot struck out as it rears),stamps?: [{ leg, t, lift, high, times }], marks?, over?: plan,
//   parts: { channel: [[t, value, how long it takes (s), wind: how far it first goes the other way (of the change)]...] } }
// runs: [{ from, to, beat (s, a stride), on: [when in it each leg comes down, 0..1], down: [hind, fore] (how much of it each is on the ground), lift, ahead }]: there its feet go by a beat.
// leaps: [{ t (it leaves the ground), lands, sinks, gives (m: how far down it gathers, and is let down), gathers (s), late? (s: how much after `lands` its feet are put down, where they would else be out of its reach), apart, first }]: how high follows from how long; `place` says where to, `tip` how its nose goes.
// Each part starts at 0. It goes to each value as a thing with weight does: off slowly, past it a little, and back; `loose` (0.35 heavy and slack .. 1 stiff) and `quick` are its creature's.
// Along a chain every bone does it later than the one before, so nothing arrives all at once. Its eyes go first, then its head, then its neck, then its chest.
//
// channels (rad unless said):
//   look   [yaw, down]: its gaze, followed by its head, neck and chest       tilt   its head to its left side (as one that wonders)       nod    its head down on its neck
//   draw   its head and neck drawn in (0..1), by HOW[creature].draws (m: to its left, up, ahead)
//   bow    its neck down from its root                                    crook  its neck drawn back into an S, its head forward       wring  its neck and head swung round from side to side, yaw at its end
//   jaw    how far its mouth is open (rad)                                   throat its throat filled (0..1)                                breath its ribs out (-1..1.5), instead of its own breathing while `holds` (0..1)
//   lid    its eyes shut (0..1)                                              pupil  how wide (1 as it is)                                  ears   laid back (+) or pricked (-), or its feelers; ears2: one of them alone
//   arch   its back up (+) or hollow (-)                                     bend   its body to its left                                   roll   its body to its left side down
//   sink   its body down (m)                                                 tip    its body nose down                                     lean   its body forward over its feet (m)
//   lift   its tail up from its root    curl its tail curled up along it     swing  its tail to its left                                   lash   how far its tail goes from side to side by itself; `lashes` (Hz)
//   shake  a shudder through all of it (0..1)   tremble  fine and quick, as of rage or cold (0..1)
//   snout  its long snout curled under (+) or put out and up (-)             snouts  it swung to its left            hook  its end alone, as snout       sniff  how hard it sniffs, its end working (0..1)
//   glow   how bright the light in its skin is (0..1, more as it flares)     run  how far that light runs along it in waves (0..1)
//   open   its wings (0 shut .. 1), raise (their height, rad), reach (forward), twist, fill (how full of air)    beat  how hard they beat (rad), `beats` (Hz)
//
// lies: [[down, up]...] (s): it lies down on its folded legs and gets up, as a hoofed one does (lying.js; HOW[creature].lies says how far down that is). `bow` and `nod` lay its neck and chin on the ground.
// turns, kicks: lying, it turns over, onto its side or its back, and its legs go in the air (rolling.js).
// fly: it goes off the ground on its wings (fly.js), by that instead of `place`; everything else it does goes on as it does standing. Its wings beat as `beat` and `beats` say,
// and heave it as they do; what they must push for it to go so is worked out, and it leans into its turns.
import { keyed, stepping } from "./course.js";
import { flown, carried } from "./fly.js";
import { lying } from "./lying.js";
import { rolling } from "./rolling.js";
import { WARDS } from "../acts/wardens.js";
import { BEASTS } from "../acts/beasts.js";
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
const STEP = 1 / 240;
/** A part moved from value to value as a thing with weight is: -> f(t). */
export function moved(keys, { from, to, quick = 1, loose = 0.6 }) {
    if (!keys?.length) return () => 0;
    const n = Math.ceil((to - from) / STEP) + 2, out = new Float64Array(n), first = keys[0][0] <= from ? keys[0][1] : 0; let x = first, v = 0;
    const goal = (t) => {
        let g = first;
        for (const [i, [at, value, over = 0.5, wind = 0]] of keys.entries()) {
            if (at <= from) { g = value; continue; } const was = g, d = value - was; if (t < at - 0.5 * over * (wind ? 1 : 0)) return g;
            if (wind && t < at + 0.15 * over) return was - wind * d * smooth(at - 0.5 * over, at, t);
            const next = keys[i + 1]; g = mix(wind ? was - wind * d : was, value, smooth(at + (wind ? 0.15 * over : 0), at + over, t)); if (!next || t < next[0] - 0.5 * (next[2] ?? 0.5) * (next[3] ? 1 : 0)) return g;
        }
        return g;
    };
    // (A spring between what is meant and what is done: how quick it is goes with how quickly it is asked.)
    let k = 0; for (let i = 0; i < n; i++) {
        const t = from + i * STEP; while (k + 1 < keys.length && keys[k + 1][0] <= t) k++; const over = keys[k][2] ?? 0.5, w = TAU * quick * clamp(1.5 / Math.max(0.05, over), 0.8, 14), a = w * w * (goal(t) - x) - 2 * loose * w * v;
        v += a * STEP; x += v * STEP; out[i] = x;
    }
    return (t) => { const f = clamp((t - from) / STEP, 0, n - 1.001), i = Math.floor(f); return out[i] + (out[i + 1] - out[i]) * (f - i); };
}
/** Never quite still: a slow drift that does not repeat. */
const drift = (t, k) => (Math.sin(0.83 * t + 2.1 * k) + 0.6 * Math.sin(1.31 * t + 4.7 * k + 1) + 0.4 * Math.sin(2.17 * t + 1.3 * k + 2)) / 2;
/** How each creature carries itself: what its feet, weight and parts are like. `pace`: how quick it lives, against a deer. */
export const HOW = {
    warden: WARDS, ...BEASTS,
    dragon: { pace: 0.75, loose: 0.55, lag: 0.085, gravity: 9.81 / 4, crouch: 0.03, jaw: 0.75, steps: { limit: [0.2, 0.2], swing: 0.62, lift: 0.12, ahead: [0.3, 0.12], aside: [-0.05, -0.05] }, hang: [0.04, 0.02, 0, 0, 0, 0], bend: [[-0.8, 1.15], [1, -1.05]], hold: [[-1, 0.45], [1, -0.8]], legs: [{ lift: 0.12 }, { lift: 0.16, slide: 0.06 }] },
    sprite: { wrists: 0.3,pace: 2.6, loose: 0.5, lag: 0.022, gravity: 9.81 * 29, crouch: 0.04, jaw: 0.6, quick: 0.3, give: 0.003, rate: 240, steps: { limit: [0.17, 0.17], swing: 0.075, lift: 0.08, ahead: [0.14, 0.1], aside: [0.01, 0.01] }, hang: [0.01, 0, 0, 0, 0, 0, 0], bend: [[-0.9, 1.1], [1, -1.05]], hold: [[-1, 0.5], [1, -0.8]], legs: [{ lift: 0.1 }, { lift: 0.1, slide: 0.04 }] },
    breaker: { pace: 0.7, loose: 0.6, lag: 0.07, gravity: 9.81 / 3.4, crouch: 0.05, jaw: 0.6, steps: { limit: [0.17, 0.17], swing: 0.55, lift: 0.11, ahead: [0.12, 0.1], aside: [-0.02, -0.03] }, hang: [0.02, 0.02, 0.02, 0.02], bend: [[-0.7, 1.2], [1, -0.9]], hold: [[-1, 0.5], [1, -0.7]], legs: [{ lift: 0.1 }, { lift: 0.14, slide: 0.07 }] },
    hunter: { pace: 1.2, loose: 0.6, lag: 0.04, gravity: 9.81, crouch: 0.05, jaw: 0, steps: { limit: [0.18, 0.18], swing: 0.3, lift: 0.1, ahead: [0.02, 0.02], aside: [0.02, -0.01] }, hang: [0.05, 0.01, 0, 0, 0, 0], bend: [[-0.8, 1.15], [1, -1.05]], hold: [[-1, 0.35], [1, -0.9]], legs: [{ lift: 0.14 }, { lift: 0.16, slide: 0.07 }] },
    lume: { pace: 1.35, loose: 0.55, lag: 0.034, gravity: 9.81, crouch: 0.05, jaw: 0.6, steps: { limit: [0.17, 0.17], swing: 0.27, lift: 0.1, ahead: [0.02, 0.03], aside: [0.01, 0] }, hang: [0.03, 0.01, 0, 0, 0, 0, 0], bend: [[-0.8, 1.15], [1, -1.05]], hold: [[-1, 0.35], [1, -0.9]], legs: [{ lift: 0.13 }, { lift: 0.15, slide: 0.06 }], glows: true },
    shag: { lies: { down: [0.12, 0.125], slow: 1.3 }, turns: { legs: 0.96, neck: [0.1, 0.2], hips: [0.497, 0.497, 0.494, 0.484, 0.467, 0.448, 0.428, 0.415, 0.405, 0.399, 0.397, 0.396, 0.392], shoulders: [0.492, 0.497, 0.498, 0.486, 0.469, 0.450, 0.428, 0.416, 0.410, 0.408, 0.411, 0.413, 0.413] }, pace: 1.5, loose: 0.5, lag: 0.045, gravity: 9.81 * 3.7, crouch: 0.03, jaw: 0.5, steps: { limit: [0.12, 0.12], swing: 0.2, lift: 0.075, ahead: [0.02, 0.03], aside: [0, 0] }, hang: [0, 0], bend: [[-0.7, 1.1], [1, -0.9]], hold: [[-1, 0.4], [1, -0.7]], legs: [{ lift: 0.08 }, { lift: 0.08, slide: 0.02 }],
        dangles: [1, -1].map((s) => (s > 0 ? '+' : '-')).map((s) => ({ bones: [`ear${s}`, `lobe${s}`, `flap${s}`], hz: 1.5, damp: 0.16, most: 1.25, in: 0.12 })) },
    twain: { pace: 0.9, loose: 0.5, lag: 0.05, gravity: 9.81 * 1.3, crouch: 0.03, jaw: 0, steps: { limit: [0.15, 0.15], swing: 0.34, lift: 0.09, ahead: [0.02, 0.02], aside: [0, 0] }, hang: [0, 0], bend: [[-0.7, 1.1], [1, -0.9]], hold: [[-1, 0.4], [1, -0.7]], legs: [{ lift: 0.09 }, { lift: 0.09, slide: 0.02 }] },
    stilt: { pace: 0.55, loose: 0.62, lag: 0.09, gravity: 9.81 / 2, crouch: 0.065, lower: 0.5, jaw: 0.5, steps: { limit: [0.14, 0.14], swing: 0.95, lift: 0.17, ahead: [0.02, 0.03], aside: [0, 0] }, hang: [0.12, 0.1, 0.06, 0.04], bend: [[-0.8, 1.15], [0.9, -1.1]], hold: [[-1, 0.4], [1, -0.8]], legs: [{ lift: 0.16 }, { lift: 0.19, slide: 0.04 }] },
    // (Its young one is worked out as large as it, and set down at less than half that: so it is quicker, and falls faster.)
    stiltling: { pace: 1.0, loose: 0.52, lag: 0.055, gravity: 9.81 * 1.3, crouch: 0.085, lower: 0.5, jaw: 0.5, steps: { limit: [0.15, 0.15], swing: 0.5, lift: 0.17, ahead: [0.02, 0.03], aside: [0.05, 0.06] }, hang: [0.12, 0.1, 0.06, 0.04], bend: [[-0.8, 1.15], [0.9, -1.1]], hold: [[-1, 0.4], [1, -0.8]], legs: [{ lift: 0.16 }, { lift: 0.19, slide: 0.04 }] },
    // (The tor: its dome does not bend. Its head goes in under it, and so do its feet as it lies down.)
    tor: { lies: { down: [0.275, 0.275], slow: 1.0, clear: 0.12, toe: [0, 0.9], feet: [0.62, -0.66] /* (how far ahead of its hips and its shoulders they lie, of how high those stand: stretched along under it, where folded up they would not go) */ }, draws: [0, 0.09, -0.86, 0.6], pace: 0.8, loose: 0.6, lag: 0.07, gravity: 9.81, crouch: 0.02, jaw: 0.5, steps: { limit: [0.15, 0.15], swing: 0.5, lift: 0.09, ahead: [0.04, 0.05], aside: [0, 0] }, hang: [0, 0], bend: [[-0.5, 0.8], [1, -0.8]], hold: [[-1, 0.4], [1, -0.7]], legs: [{ lift: 0.08 }, { lift: 0.09, slide: 0.04 }] },
    croon: { sits: 0.92, pace: 0.85, loose: 0.55, lag: 0.06, gravity: 9.81, crouch: 0.02, jaw: 0.55, steps: { limit: [0.16, 0.16], swing: 0.42, lift: 0.1, ahead: [0.04, 0.05], aside: [0, 0] }, hang: [0, 0], bend: [[-0.5, 0.8], [1, -0.8]], hold: [[-1, 0.4], [1, -0.7]], legs: [{ lift: 0.1 }, { lift: 0.12, slide: 0.04 }] },
    glider: { pace: 1, loose: 0.6, lag: 0.06, gravity: 9.81, crouch: 0.05, jaw: 0.42,steps: { limit: [0.22, 0.22], swing: 0.4, lift: 0.1, ahead: [0.06, 0.08], aside: [-0.03, -0.04] }, hang: [0.05, 0.03, 0.02, 0], bend: [[-0.8, 1.15], [1, -1.05]], hold: [[-1, 0.35], [1, -0.9]], legs: [{ lift: 0.14 }, { lift: 0.16, slide: 0.05 }] },
    shoal: { pace: 0.88, loose: 0.58, lag: 0.06, gravity: 9.81, crouch: 0.035, jaw: 0.65, steps: { limit: [0.19, 0.19], swing: 0.44, lift: 0.13, ahead: [0.06, 0.06], aside: [0.025, 0.025] }, hang: [0.03, 0.01, 0, -0.01, -0.02], bend: [[-0.8, 1.15], [1, -1.05]], hold: [[-1, 0.4], [1, -0.85]], legs: [{ lift: 0.13 }, { lift: 0.15, slide: 0.06 }] },
    shear: { pace: 1.15, loose: 0.56, lag: 0.048, gravity: 9.81, crouch: 0.04, jaw: 0.68, steps: { limit: [0.17, 0.17], swing: 0.34, lift: 0.11, ahead: [0.04, 0.05], aside: [0.0, 0.0] }, hang: [0.03, 0.02, 0.01, 0, -0.01], bend: [[-0.8, 1.12], [1, -1.04]], hold: [[-1, 0.4], [1, -0.85]], legs: [{ lift: 0.11 }, { lift: 0.13, slide: 0.04 }] },
};
export function act(body, score) {
    const how = { ...HOW[score.creature], ...score.how }, { time, parts = {}, rears = [], stamps = [] } = score, from = -0.8, to = time + 0.8, way = { from: from - 0.5, to: to + 0.5, quick: 1, loose: how.loose }, names = body.bones.map((b) => b.name), at = (n) => body.bones[names.indexOf(n)].at;
    const ch = {}, known = 'tilt nod bow crook wring jaw throat breath holds lid pupil ears ears2 arch bend roll sink tip lean lift curl swing lash lashes shake tremble open raise reach twist fill beat beats cross snout snouts hook sniff glow run draw'.split(' ').concat(how.parts ?? []);   // (`how.parts`: parts its kind alone has; `how.puts(t, put, ch, ...)`: what they do to its bones)
    for (const k of Object.keys(parts)) if (k !== 'look' && !known.includes(k)) throw new Error(`no part called ${k}: ${known.join(', ')}, look`);
    for (const k of known) ch[k] = moved(parts[k], way);
    const look = [1, 2].map((e) => moved(parts.look?.map(([t, y, d, over, wind]) => [t, e === 1 ? y : d ?? 0, over, wind]), { ...way, loose: 0.75 })), alive = score.alive ?? 1;
    // Where it stands and goes.
    const fly = score.fly, F = fly && flown(fly, { from: way.from, to: way.to, pace: how.pace }), airborne = F ? F.airborne : () => 0;
    const P = score.place ?? [[0, 0, 0, 0]], k3 = F ? [F.x, F.z, F.yaw] : [1, 2, 3].map((k) => (P.length > 1 ? keyed(P.map((p) => [p[0], p[k]])) : () => P[0][k])), trunk = [...new Set([0, ...body.legs.map((l) => body.bones[l.bone].parent)])], mid = [0, 1, 2].map((e) => trunk.reduce((s, b) => s + body.bones[b].at[e], 0) / trunk.length);
    const hind = body.legs.find((l) => !l.fore), fore = body.legs.find((l) => l.fore), hip = body.bones[hind.bone].at, hf = hind.tip[2] - mid[2] + how.steps.ahead[0];
    /** How far it is reared (0..1 of r.up), and where that puts its middle: over its hind feet. */
    const rear = (t) => rears.reduce((s, r) => s + r.up * smooth(r.from, r.from + (r.rise ?? 1.1), t) * (1 - smooth(r.to - (r.falls ?? 0.8), r.to, t)), 0);
    const balanced = (t) => rears.reduce((s, r) => s + smooth(r.from - (r.gathers ?? 0.5), r.from + 0.7 * (r.rise ?? 1.1), t) * (1 - smooth(r.to - 0.9 * (r.falls ?? 0.8), r.to + 0.25, t)), 0);
    const raised = (t) => { const a = rear(t), dy = mid[1] - hip[1], dz = mid[2] - hip[2]; return Math.cos(a) * dy + Math.sin(a) * dz - dy - (score.squat ?? 0.06) * Math.sin(a); };
    // (Standing, its weight goes slowly from one side to the other, and a little forward and back: nothing with legs stands square for long.)
    const shifts = (how.shifts ?? 1) * alive * 0.022 * hip[1], eases = (t, k) => { let a = 0; for (const [w, p] of [[0.23, 1.3], [0.61, 4.1]]) a += Math.sin(TAU * w * Math.sqrt(how.pace) * t + p * k) / (w < 0.5 ? 1 : 2.2); return a; };
    const couch = score.lies && lying(score.lies, body, how), turns = score.turns && rolling(score.turns, score.kicks, body, how, way);
    // (Turned over it goes sideways by as much as it has rolled.)
    const goes = turns || couch?.ahead; if (goes) { const [x, z] = k3, by = (t) => { const o = turns ? turns.aside(t) : 0, l = couch.ahead ? couch.ahead(t) : 0, c = Math.cos(k3[2](t)), q = Math.sin(k3[2](t)); return [o * c + l * q, l * c - o * q]; }; k3[0] = (t) => x(t) + by(t)[0]; k3[1] = (t) => z(t) + by(t)[1]; }
    /** How far it is up on its feet and free to sway on them: not lying or crouched, nor about a leap. */
    const upright = (t) => { let u = 1 - smooth(0.06 * hip[1], 0.3 * hip[1], ch.sink(t) + (couch ? couch.drop(t) : 0)); for (const l of score.leaps ?? []) u *= 1 - smooth(l.t - 1.6, l.t - 0.8, t) * (1 - smooth(l.lands + 0.5, l.lands + 1.3, t)); return u * (1 - airborne(t)); };
    const place = (t) => { const a = k3[2](t), g = upright(t), l = ch.lean(t) + balanced(t) * hf + g * 0.5 * shifts * eases(t, 2), o = g * shifts * (1 - balanced(t)) * eases(t, 1); return [k3[0](t) + l * Math.sin(a) + o * Math.cos(a), k3[1](t) + l * Math.cos(a) - o * Math.sin(a), a]; }, stood = (t) => [k3[0](t), k3[1](t), k3[2](t)];
    // Its feet: stepping as it is moved; off the ground where it rears or stamps.
    const treads = (a, b) => stepping(body, stood, { from: a, to: b, restless: 60, ...how.steps, ...score.steps });
    /** How high a leap has it: down, thrown up off its feet, falling as anything does, and down onto them. */
    const leaps = score.leaps ?? [], leapt = (t) => {
        // (Let down from one and gathered for the next, it is as far down as the farther of them, not as both.)
        let high = 0, low = 0;
        for (const { t: up, lands, sinks: c = 0.18, gives: d = 0.2, gathers = 0.8 } of leaps) {
            const g = how.gravity, v = 0.5 * g * (lands - up), w = 2 * c / v, e = 2 * d / v, u = t - up, q = t - lands;
            const y = u < -w ? -c * smooth(up - w - gathers, up - w, t) : u < 0 ? -c * (1 - ((u + w) / w) ** 2) : q < 0 ? v * u - 0.5 * g * u * u : q < e ? -v * q + v * v / (4 * d) * q * q : -d * (1 - smooth(0, 0.7, q - e)); high = Math.max(high, y); low = Math.min(low, y);
        }
        return high || low;
    };
    /** Off the ground and down on it again: its fores go first, its hinds throw it; its hinds (or `fly.first` 'fore', its fores) come down first. */
    const flies = (air, fly) => {
        const slow = 1 / how.pace, out = [], apart = fly.apart ?? [1, 1];   // (apart: how far apart its fores and hinds are as it leaves, and as it lands: 0, all its feet at once)
        // (Each while on the ground: from where it came down, or the start, to where it leaves it, or the end.)
        for (let k = 0; k <= air.length; k++) {
            const on = air[k - 1]?.[1] ?? -Infinity, off = air[k]?.[0] ?? Infinity, lands = on > from, leaves = off < to; if (off <= from || on >= to) continue;
            const a = lands ? on + 0.42 * slow : from - 0.4, b = leaves ? off - 0.3 * slow : to;
            // (Down for a moment only, between two leaps: each foot once, where its body is then.)
            const m = 0.5 * (on + off), once = b < a + 0.15 && lands && leaves, feet = once ? body.legs.map((_, leg) => ({ ...treads(m - 0.02, m + 0.02).filter((f) => f.leg === leg).at(-1), on: -Infinity, off: Infinity })) : treads(a, b);
            for (const f of feet) {
                const fore = body.legs[f.leg].fore, right = f.leg > 1, goes = off - (fore ? 0.27 * slow * apart[0] : 0) - (right ? 0.025 * slow : 0), comes = on + (fore !== (fly.first === 'fore') ? 0.26 * slow * apart[1] : 0) + (right ? 0.05 * slow : 0);
                const g = { ...f, on: lands && f.on < a ? comes : f.on, off: leaves && f.off > b ? goes : f.off }; if (g.off > g.on + 0.12 * slow) out.push(g);
            }
        }
        return out;
    };
    /** Running: between `from` and `to` its feet go by a beat, and not as they must. */
    const runs = () => {
        const R = score.runs, out = [], trunk = [...new Set([0, ...body.legs.map((l) => body.bones[l.bone].parent)])], mz = trunk.reduce((s, b) => s + body.bones[b].at[2], 0) / trunk.length; let since = from - 0.4, last = null;
        const under = (i, t, ahead, aside) => { const l = body.legs[i], k = l.fore ? 1 : 0, [x, z, a] = stood(t), u = l.tip[0] + (aside?.[k] ?? how.steps.aside[k]) * l.side, w = l.tip[2] - mz + ahead, c = Math.cos(a), q = Math.sin(a); return [x + c * u + q * w, z - q * u + c * w]; };
        const walks = (a, b, first, next) => { const st = treads(a, b); for (const i of [0, 1, 2, 3]) { const own = st.filter((f) => f.leg === i).sort((p, q) => p.on - q.on); if (first) { own[0].on = first[i]; while (own.length > 1 && own[0].off < first[i] + 0.12) { own.shift(); own[0].on = first[i]; } } if (next) { while (own.length > 1 && own.at(-1).on > next[i] - 0.12) own.pop(); own.at(-1).off = Math.min(next[i], own.at(-1).off); if (own.at(-1).off < next[i] - 0.35) own.at(-1).off = next[i]; } out.push(...own); } };
        for (const r of R) {
            const falls = [0, 1, 2, 3].map((i) => { const k = body.legs[i].fore ? 1 : 0, list = []; for (let n = 0; ; n++) { const on = r.from + (n + r.on[i]) * r.beat; if (on > r.to) break; const down = r.down[k] * r.beat; list.push({ leg: i, on, off: on + down, at: under(i, on + 0.5 * down, (r.ahead ?? [0, 0])[k], r.aside), after: { lift: r.lift ?? 0.2, peak: 0.45, round: 1.3, follow: r.follow ?? 0.25, swing: r.swing?.[k] ?? 0 } }); } return list; });
            const swing = (i) => (1 - r.down[body.legs[i].fore ? 1 : 0]) * r.beat;
            walks(since, r.from, last, falls.map((l, i) => l[0].on - swing(i))); last = falls.map((l, i) => l.at(-1).off + 0.8 * swing(i)); since = r.to; for (const l of falls) out.push(...l);
        }
        walks(since, to, last, null); return out;
    };
    let stances = score.stances?.(body, stood, how) ?? (score.runs ? runs() : fly ? flies(F.air, fly) : leaps.length ? flies(leaps.map((l) => [l.t, l.lands + (l.late ?? 0)]), { apart: [0.5, 0.6], first: 'fore', ...leaps[0] }).map((f) => { const l = leaps.find((l) => Math.abs(f.off - l.t) < 0.3), fore = body.legs[f.leg].fore; return l ? { ...f, after: fore ? { lift: 0.26, peak: 0.4, follow: 0.3 } : { lift: 0.2, peak: 0.5, follow: 0.55 } } : f; }) : treads(from - 0.4, to));
    const lifted = (leg, a, b, after, again) => { const next = []; for (const f of stances) { if (f.leg !== leg || f.off <= a || f.on >= b) { next.push(f); continue; } if (f.on < a) next.push({ ...f, off: a, after }); if (f.off > b) next.push({ ...f, on: b, ...(again ?? {}) }); } stances = next; };
    for (const r of rears) for (const [i, l] of body.legs.entries()) if (l.fore) { const late = i === (r.first ?? 1) ? 0 : 0.1 / how.pace; lifted(i, r.from + 0.12 * (r.rise ?? 1.1) + late, r.to - 0.06 + late * 0.7, { lift: 0.02, follow: 0.3 }); }
    for (const s of stamps) for (let k = 0; k < (s.times ?? 1); k++) { const on = s.t + k * (s.every ?? 0.7); lifted(s.leg, on - (s.takes ?? 0.45), on, { lift: s.lift ?? 0.2, peak: 0.55, round: 1.2, ...(s.scrapes ? { follow: -s.scrapes } : {}) }); }
    for (const [leg, a, b, ahead = 0] of couch?.off ?? []) { /* (put down, it stays: not lifted again for the next step at once) */ const next = stances.filter((f) => f.leg === leg && f.off > b).sort((p, q) => p.on - q.on); if (next.length > 1 && next[0].off < b + 0.4 / how.pace) { next[0].off = next[1].off; stances = stances.filter((f) => f !== next[1]); } const l = body.legs[leg], [x, z, yaw] = stood(b), u = l.tip[0] + how.steps.aside[l.fore ? 1 : 0] * l.side, w = l.tip[2] - mid[2] + ahead; lifted(leg, a, b, { lift: 0.02, follow: 0.1 }, ahead && { at: [x + Math.cos(yaw) * u + Math.sin(yaw) * w, z - Math.sin(yaw) * u + Math.cos(yaw) * w] }); }
    // Its chains.
    const necks = names.filter((n) => /^neck/.test(n)), tails = names.filter((n) => /^tail/.test(n)), trunks = names.filter((n) => /^trunk/.test(n)), N = necks.length, T = tails.length, lag = how.lag, spin = (t) => (k3[2](t + 0.03) - k3[2](t - 0.03)) / 0.06, ears = names.includes('ear+');
    const phase = (hz, lo, hi) => { const n = Math.ceil((hi - lo) / STEP) + 2, a = new Float64Array(n); for (let i = 1; i < n; i++) a[i] = a[i - 1] + hz(lo + i * STEP) * STEP; return (t) => { const f = clamp((t - lo) / STEP, 0, n - 1.001), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); }; };
    const beats = phase((t) => ch.beats(t), way.from, way.to), lashes = phase((t) => ch.lashes(t) || 0.5 * how.pace, way.from, way.to), shakes = (t) => Math.sin(TAU * 3.1 * Math.max(1, how.pace) * t), fine = (t, k) => Math.sin(TAU * 13 * t + k) * 0.6 + Math.sin(TAU * 17.3 * t + 2.2 * k) * 0.4;
    /** Which of its hind feet is off the ground (+1 its left, -1 its right: that hip hangs), and how far that one is through its step (-1 as it leaves .. 1 as it lands); and its fores'. */
    const supple = how.supple ?? 1.8, stepped = [false, true].flatMap((fore) => {
        const n = Math.ceil((way.to - way.from) / STEP) + 2, off = new Float64Array(n), on = new Float64Array(n), r = Math.max(1, Math.round(0.07 / how.pace / STEP)), even = (a) => { let b = a; for (let k = 0; k < 2; k++) { const c = new Float64Array(n); let s = 0; for (let i = -r; i < n; i++) { s += (b[i + r] ?? 0) - (b[i - r - 1] ?? 0); if (i >= 0) c[i] = s / (2 * r + 1); } b = c; } return b; };
        for (const [i, l] of body.legs.entries()) if (l.fore === fore) { const S = stances.filter((f) => f.leg === i).sort((a, b) => a.on - b.on); for (let k = 0; k + 1 < S.length; k++) { const a = S[k].off, b = S[k + 1].on; if (b <= a || b - a > 2 / how.pace) continue; for (let q = Math.max(0, Math.ceil((a - way.from) / STEP)); q < n && way.from + q * STEP < b; q++) { const u = (way.from + q * STEP - a) / (b - a); off[q] += Math.sign(l.side); on[q] -= Math.sign(l.side) * (2 * u - 1); } } }
        return [even(off), even(on)].map((a) => (t) => { const f = clamp((t - way.from) / STEP, 0, n - 1.001), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); });
    });
    /** Its wings' beat: down hard, up folded a little and quicker. */
    const beat = (t) => { const a = ch.beat(t); if (Math.abs(a) < 1e-3) return { up: 0, fold: 0, twist: 0, load: 0 }; const p = TAU * beats(t), up = Math.cos(p) + 0.18 * Math.cos(2 * p), rising = Math.max(0, -Math.sin(p + 0.2)) ** 1.3; return { up: a * up, fold: 0.3 * Math.min(1, a) * rising, twist: 0.22 * Math.sin(p) * Math.min(1, a), load: 0.75 * (Math.sin(p) > 0 ? Math.sin(p) : 0.25 * Math.sin(p)) }; };
    function also(t) {
        const o = {}, put = (n, x, y = 0, z = 0) => { if (!names.includes(n)) return; const v = o[n] ??= [0, 0, 0]; v[0] += x; v[1] += y; v[2] += z; }, quiver = ch.tremble(t), sh = (k) => ch.shake(t - 0.05 * k / how.pace) * shakes(t - 0.05 * k / how.pace), still = alive * (1 - 0.7 * clamp(ch.tremble(t)));
        // Looking: its head first, each bone of its neck later, its chest last and least.
        put('head', 0.45 * look[1](t), 0.4 * look[0](t)); for (const [i, n] of necks.entries()) { const late = (N - i) * lag * 1.3, w = (i + 1) / (N * (N + 1) / 2); put(n, 0.55 * w * look[1](t - late), 0.46 * w * look[0](t - late)); } put('chest', 0, (0.14 - 0.06 * (1 - supple)) * look[0](t - (N + 2) * lag));
        // What the rest of its trunk does of itself, with nothing said: it bends into a turn before it goes, its shoulders go down with its neck, its ribs rise with its breath,
        // its hip drops and comes forward as that foot is off the ground, and its loin takes up the difference.
        if (supple) {
            const into = clamp(0.5 * (spin(t + 2 * lag) + spin(t + lag)) / how.pace, -1.2, 1.2), gaze = look[0](t - (N + 4) * lag), up = upright(t), low = up * clamp(ch.bow(t - 1.5 * lag) - 0.5 * ch.crook(t - lag), -0.5, 0.45), air = ch.breath(t), [[hx, hz], [fx, fz]] = [[0, 1], [2, 3]].map(([a, b]) => [stepped[a](t), stepped[b](t)]);
            const c = supple * (0.1 * low - 0.028 * air), l = supple * (0.07 * low + 0.022 * air), /* (and standing, the hip it rests on is the higher) */ hips = supple * (0.028 * alive * up * eases(t, 1) - 0.085 * hx);
            put('chest', c, supple * (0.09 * into + 0.045 * fz), -supple * 0.05 * fx - 0.3 * hips); put('loin', l, supple * (0.1 * into + 0.05 * gaze - 0.08 * hz), -hips); put('pelvis', -0.5 * l, supple * 0.08 * hz, hips);
            if (necks[0]) put(necks[0], -c - 0.5 * l, -supple * (0.045 * fz + 0.1 * into), supple * 0.05 * fx + 0.3 * hips); if (tails[0]) put(tails[0], 0.5 * l, -supple * 0.06 * hz, -0.8 * hips);
        }
        put('head', ch.nod(t), 0, ch.tilt(t)); if (N) put(necks[N - 1], 0, 0, 0.25 * ch.tilt(t - lag));
        // Its neck: let down from its root, drawn back into an S, swung.
        const bow = ch.bow(t), sway = (i) => ch.wring(t - (i + 1) * lag);
        for (const [i, n] of necks.entries()) { const u = N > 1 ? i / (N - 1) : 0.5, base = (1.5 - u) / N; put(n, base * ch.bow(t - i * 0.4 * lag) + 2.4 / N * (u - 0.5) * 1.35 * ch.crook(t - i * 0.5 * lag) + (u > 0.5 ? 0.5 / N : -0.25 / N) * ch.crook(t), sway(i) / N * (0.6 + 0.8 * u), 0); put(n, 0.012 * still * drift(t, 3 + i), 0.02 * still * drift(t, 7 + i) / N * 2, 0.12 * sh(N - i) / N + 0.006 * quiver * fine(t, i)); }
        put('head', -0.35 * bow - 0.3 * ch.crook(t) + 0.015 * still * drift(t, 1), 0.02 * still * drift(t, 2) + 0.3 * sway(N), 0.3 * sh(0) + 0.02 * still * drift(t, 5) + 0.01 * quiver * fine(t, 9));
        put('jaw', ch.jaw(t) + 0.02 * quiver * fine(t, 4));
        // Its snout, its end last.
        for (const [k, n] of trunks.entries()) { const v = t - (k + 1) * 0.8 * lag, u = (k + 1) / trunks.length, sn = ch.sniff(t - 0.02 * (trunks.length - k)); put(n, ch.snout(v) / trunks.length * (0.75 + 0.4 * u) + ch.hook(v) * u ** 3 * 0.75 + 0.025 * still * drift(t - 0.04 * k, 15) + 0.1 * sn * u * u * fine(0.36 * t, 2), ch.snouts(v) / trunks.length * (0.6 + 0.6 * u) + 0.03 * still * drift(t - 0.05 * k, 17) + 0.05 * sn * u * u * fine(0.21 * t, 5) + 0.14 * sh(k) * u, 0); }
        // Turned over, its neck goes to the ground by its own weight.
        if (turns) { const [x, y] = turns.neck(t); for (const n of necks) put(n, x / N, y / N); put('head', 0.15 * x, 0.2 * y); }
        // Its back.
        const arch = ch.arch(t), bend = ch.bend(t); put('loin', 0.5 * arch, 0.5 * bend, 0.05 * sh(3)); put('chest', 0.5 * arch, 0.5 * bend, 0.07 * sh(2) + 0.004 * quiver * fine(t, 2)); if (necks[0]) put(necks[0], -0.45 * arch, 0); put('pelvis', -0.35 * arch, 0, ch.roll(t)); for (const n of necks.slice(0, 1)) put(n, 0, 0, -0.5 * ch.roll(t));
        // Each beat goes through it: its chest is drawn up by its wings as they come down, its haunches follow, its head stays.
        if (F) { const a = airborne(t) * Math.min(1, ch.beat(t)), go = (late) => a * Math.sin(TAU * (beats(t) - late)); if (a > 1e-3) { put('chest', -0.1 * go(0), 0); put('loin', -0.13 * go(0.12), 0); put('pelvis', 0.12 * go(0.24), 0); if (necks[0]) put(necks[0], 0.12 * go(0.04), 0); } }
        // Its tail: each bone later than the one before it; left behind as it turns; kept up off the ground as it rears.
        for (const [k, n] of tails.entries()) {
            const v = t - (k + 1) * lag, u = T > 1 ? k / (T - 1) : 1, root = [0.5, 0.28, 0.14, 0.08, 0, 0, 0][k] ?? 0, w = TAU * (lashes(v) - 0.1 * k), lash = ch.lash(v);
            put(n, (how.hang[k] ?? 0) + root * ch.lift(v) + root * 0.85 * rear(t) + (F ? /* (braced before it is needed) */ root * 1.5 * Math.max(0, -ch.tip(t + (0.16 - 0.04 * k) / how.pace)) * (1 - smooth(0.9, 2.4, F.high(t))) : 0) + ch.curl(v) / T * (0.5 + u) + 0.02 * still * drift(t - 0.5 * k * lag, 4), ch.swing(v) / T * (0.7 + 0.6 * u) - 0.5 / T * clamp(spin(v), -1.5, 1.5) + lash / T * (0.6 + 1.0 * u) * Math.sin(w) + 0.035 * still * drift(t - k * lag, 11) * (0.5 + u), 0.1 * sh(4 + k) / Math.max(1, T / 3));
        }
        // Its ears: pricked, laid back; a flick now and then.
        if (ears) for (const [s, n] of [[1, 'ear+'], [-1, 'ear-']]) { const e = ch.ears(t - 0.3 * lag) + (s > 0 ? ch.ears2(t) : 0), flick = Math.max(0, Math.sin(1.7 * t + s * 1.3) * Math.sin(0.61 * t + s)) ** 14; put(n, -0.7 * e + 0.05 * still * drift(t, 20 + s), s * (-0.25 * e - 0.25 * flick * still), 0.05 * sh(0)); }
        how.puts?.(t, put, ch, { still, drift, shake: sh, quiver: (k) => quiver * fine(t, k) });
        return o;
    }
    // In the air: its beats heave it (up as they press down), and what its wings give is what that and its way need.
    const heave = (t) => { const a = airborne(t) * ch.beat(t); if (a < 1e-3) return 0; const w = TAU * Math.max(0.2, ch.beats(t)); return -(fly.bob ?? 1) * Math.min(0.09, 0.55 * a * how.gravity / (w * w)) * Math.sin(TAU * beats(t)); };
    const high = (t) => -ch.sink(t) - (couch ? couch.drop(t) : 0) + (turns ? turns.high(t) : 0) + leapt(t) + raised(t) + 0.004 * alive * drift(t, 30) + (F ? F.high(t) + heave(t) : 0), nose = (t) => ch.tip(t) + (couch ? couch.nose(t) : 0) + (turns ? turns.nose(t) : 0) - rear(t) -(F ? 0.035 * airborne(t) * Math.min(1, ch.beat(t)) * Math.cos(TAU * beats(t)) : 0), twice = (f, t, e) => (f(t + e) - 2 * f(t) + f(t - e)) / (e * e), E = 0.03 / how.pace;
    /** In the air nothing holds its legs and its tail (dangle.js): they go by their own weight, as quickly as things that long swing, and are its own again before it lands. */
    const trails = () => { const swings = Math.sqrt(how.gravity / hip[1]), s = 1 / how.pace, loose = (t) => F.air.reduce((v, [off, on]) => Math.max(v, smooth(off + 0.05 * s, off + 0.45 * s, t) * (1 - smooth(on - 0.7 * s, on - 0.3 * s, t))), 0); return [...(tails.length > 1 ? [{ bones: tails, hz: 0.3 * swings, damp: 0.3, most: 1.1 / tails.length, heavy: 1.2, loose }] : []), ...body.legs.map((l) => ({ bones: names.slice(l.bone, l.bone + 4), hz: 0.8 * swings, damp: 0.45, most: 0.3, in: 0, heavy: 1, gives: [1, 0.2, 0.1, 0], loose }))]; };
    const legLong = [hip[1], at(body.bones[fore.bone].name)[1]], set = [hip, body.bones[fore.bone].at].map((p) => [0, p[1] - mid[1], p[2] - mid[2]]);
    // What the end of its trunk goes to: score.touches [[t, x, y, z (of the world), how much (0..1), over]...].
    const touched = (K) => (t) => { let v = K[0].slice(1, 5); for (const [at, x, y, z, share, over] of K.slice(1)) { if (t <= at) break; const u = smooth(at, at + over, t); v = [x, y, z, share].map((w, e) => mix(v[e], w, u)); } return v; }, grasps = trunks.length && how.tip ? { bones: trunks, tip: how.tip, floor: 0.02, to: score.touches && touched(score.touches) } : null;
    return {
        ...(grasps && { reaches: grasps }),
        prepare: (b) => b.legs.forEach((l) => { l.bend ??= how.bend[l.fore ? 0 : 1]; l.hold ??= how.hold[l.fore ? 0 : 1]; }), from, to, time, stances, marks: score.marks ?? {}, gravity: how.gravity, owns: !!how.own /* (the last four of its life are its skin's own) */, dangles: F ? [...(how.dangles ?? []), ...trails()] : how.dangles, light: how.light, arms: how.arms, quick: how.quick ?? 1, short: how.short, rate: how.rate, crouch: how.crouch, gyration: 0.45, give: how.give ?? 0.012, lower: how.lower, grip: 1.4, bears: 6, lag: 0.05, ahead: 0.02, look: 0.05, every: 6, rounds: 4, stiff: 0.05,
        path: (t) => place(t).slice(0, 2), yaw: (t) => place(t)[2], high, pitch: nose, weigh: { path: 20, tip: 12, ...(F || couch ? { fall: 20 } : {}) },
        legs: body.legs.map((l) => ({ ...how.legs[l.fore ? 1 : 0], out: how.steps.aside[l.fore ? 1 : 0] })), neck: necks, level: 0, hold: [0, 0], also, draws: how.draws && ((t) => how.draws.map((v) => v * ch.draw(t))),
        ...(rears.length ? {
            /** Off the ground its fores go with its chest: hung before it, bent, pawing a little. */
            air(t) { const a = rear(t), s = body.bones[fore.bone].at, y = s[1] - mid[1], z = s[2] - mid[2], c = Math.cos(a), q = Math.sin(a), long = 0.66 * (s[1]);
                // (Each of them in its own time; held out further, if `begs` says how much (of a leg), so that short paws are seen at all; and struck out, if `strikes` say so: drawn up, thrown out before it, and back.)
                const foot = (side) => { const paw = (score.paw ?? 0.1) * Math.sin(TAU * 0.55 * how.pace * t + 1.1 * side); let out = score.begs ?? 0, high = 0; for (const { t: at, side: which, far = 1, takes = 0.62 / how.pace } of score.strikes ?? []) { if (which !== side) continue; const u = (t - at) / takes; if (u <= -0.6 || u >= 1.4) continue; const draws = smooth(-0.6, -0.1, u) * (1 - smooth(-0.1, 0.35, u)), throws = smooth(-0.1, 0.35, u) * (1 - smooth(0.45, 1.4, u)); out += far * (0.3 * throws - 0.12 * draws); high += far * (0.2 * throws + 0.14 * draws); } return [score.strikes ? 0.05 : 0.02,(c * y + q * z - y) - long * (0.8 - 0.1 * q - high) + paw, (-q * y + c * z - z) + long * (0.3 + 0.35 * q + out) + 0.5 * paw]; };
                return { share: smooth(0.05, 0.35, a), feet: [[0, -hip[1], 0], foot], toe: [0.2, 0.9 - a] }; },
        } : {}),
        // (Lying, and as far as it is on its knees, the ground bears it and not its feet.)
        ...(couch ? {
            push(t) { const k = couch.held(t); return k ? [goes ? k * twice(k3[0], t, E) : 0, k * (twice(high, t, E) + how.gravity), goes ? k * twice(k3[1], t, E) : 0] : [0, 0, 0]; }, tipping: (t) => { const k = couch.held(t); return k ? k * twice(nose, t, E) : 0; },
            air: (t) => { const f = couch.feet(t); return { share: couch.held(t), feet: turns ? turns.feet(t, f) : f, toe: turns ? turns.toe(t, couch.toe(t)) : couch.toe(t), over: couch.over }; },
            ...(turns && { roll: turns.angle }),
        } : {}),
        // (One that sits: the ground bears the most of it by its rump, but for about a leap.)
        ...(how.sits && !couch && !F ? (() => { const k = (t) => { let k = how.sits; for (const l of leaps) k *= 1 - smooth(l.t - 0.75, l.t - 0.35, t) * (1 - smooth(l.lands + 0.2, l.lands + 0.6, t)); return k; }, go = (e) => (t) => place(t)[e];
            return { weigh: { path: 20, tip: 12, fall: 20 }, push: (t) => { const s = k(t); return [s * twice(go(0), t, E), s * (twice(high, t, E) + how.gravity), s * twice(go(1), t, E)]; }, tipping: (t) => k(t) * twice(nose, t, E) }; })() : {}),
        ...(F ? {
            push(t) { const k = airborne(t); if (!k) return [0, 0, 0]; const l = (s) => place(s); return [k * twice((s) => l(s)[0], t, E), k * (twice(high, t, E) + how.gravity), k * twice((s) => l(s)[1], t, E)]; },
            tipping: (t) => { const k = airborne(t); return k ? k * twice(nose, t, E) : 0; },
            air(t) { const p = nose(t), u = F.legs(t), paddle = 0.04 * Math.sin(TAU * 0.7 * how.pace * t); return { share: Math.max(smooth(0.05, 0.35, rear(t)), airborne(t)), hangs: airborne(t), nose: p, feet: [0, 1].map((k) => { const f = carried(u, legLong[k], p, set[k], k === 1); return [f[0], f[1], f[2] + (k ? paddle : -paddle) * legLong[k] * Math.min(1, u)]; }), toe: [0.9 * Math.max(0, 1 - u) + 0.35 + p, /* (its wrists nearly straight: hung from them, its paws look broken; `wrists`: bent more, for hands too large to lie side by side) */ (how.wrists ?? -0.35) + p] }; },
        } : {}),
        wings: (t) => { const b = beat(t), open = clamp(ch.open(t) - b.fold * ch.open(t), 0, 1.02), s = ch.shake(t - 0.1) * shakes(t - 0.1); return [1 - open, ch.raise(t) + b.up + 0.06 * s + 0.02 * open * drift(t, 14) * alive, ch.reach(t), ch.twist(t) + b.twist, clamp(ch.fill(t) + b.load, -0.4, 1.3)]; },
        /** What its face does on purpose (lib/look/life.js's, kept for the viewer): how much its breath is meant, that breath, its throat, its lids, where it looks (its eyes ahead of its head), its pupils. */
        life(t) {
            const ahead = 0.16 / Math.sqrt(how.pace), y = look[0](t + ahead) - look[0](t), d = look[1](t + ahead) - look[1](t); return [clamp(ch.holds(t)), ch.breath(t), clamp(ch.throat(t), 0, 1.3), clamp(ch.lid(t)), clamp(1.2 * y, -0.6, 0.6), clamp(-1.2 * d, -0.35, 0.35), parts.pupil ? Math.max(0.2, ch.pupil(t)) : 1, ch.cross(t), ...(how.glows ? [Math.max(0, ch.glow(t)) * (1 + 0.04 * drift(2.3 * t, 8)), clamp(ch.run(t))] : []), ...(how.own?.(t, ch, { drift, look }) ?? [])];
        },
        ...score.over,
    };
}
