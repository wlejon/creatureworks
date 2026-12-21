// What is heard of those that only go (walk, run, crawl, fly, perch, stand about), from how they go and from
// `marks` (marks.js): what their motion was seen to do. Each kind of going is heard the same for any creature;
// how heavy it is, what its feet and its wings are, are its own (lib/sound/heard.js's soundOf).
//   going(kit) -> the helpers below, on kit's ground       GOINGS[kind](name, time, marks, kit) -> sounds, or null if there is nothing to tell it by
// kit (heard.js's): { home, ground, tread, air, perched, sound (the act's creature's), soundOf }
import { PERCH } from "../acts/birdspecs.js"; import { CRAWL } from "../acts/crawlspecs.js"; import { DUO } from "../motion/duo.js"; import { FLY } from "../acts/flyspecs.js"; import { HUNT } from "../motion/hunt.js"; import { TRIP } from "../acts/tripspecs.js";
import { trodden } from "./mouths.js";
import { clamp, some } from "./kit.js";
const fs = require('fs');
/** How hard its wings work, 0..1, over `time`: `least` as it hangs, more as it goes somewhere (flyspecs.js's `go`: [when, how long, how far]). */
function worked(name, time, least, full) {
    const S = FLY[name]; if (!S?.go) return null; const goes = Object.values(S.go).flat(), at = (t) => { let v = least; for (const [a, over, far] of goes) { const u = ((t - a + S.time) % S.time + 0.08) / (over + 0.2); if (u > 0 && u < 1) v = Math.max(v, least + (1 - least) * Math.min(1, Math.abs(far) / full) * Math.sin(Math.PI * u) ** 2); } return v; };
    const out = []; for (let t = 0; t <= time; t += 0.04) out.push([Math.round(100 * t) / 100, Math.round(100 * at(t)) / 100]); return out;
}
/** Marks of a round that comes again and again, for as long as it is heard. */
export function again(marks, time) {
    if (!marks?.round || marks.round >= time - 1e-3) return marks; const T = marks.round, n = Math.ceil(time / T - 1e-6), over = (K) => Array.from({ length: n }, (_, k) => K.map(([t, ...v]) => [t + k * T, ...v])).flat();
    return { ...marks, beats: marks.beats && over(marks.beats).filter(([t]) => t < time - 0.1), hum: marks.hum && { ...marks.hum, loud: over(marks.hum.loud) } };
}
export function going({ home, ground, tread, air, perched, soundOf }) {
    const kept = (path) => JSON.parse(fs.readFileSync(`${home}/${path}`, 'utf8'));
    const H = {
        round: (each, time, f) => { const out = []; for (let n = 0; n * each < time; n++) out.push(...f(n * each, n)); return out.filter((e) => e.at >= 0 && e.at < time - 0.02); },
        /** Wings that beat, each beat heard: `size` of its wings. */
        beaten: (marks, size, gain, seed = 1) => (marks?.beats ?? []).map(([t, e], i) => ({ at: t, graph: { matter: 'flutter', size, beats: [[0, Math.round(5 * e) / 5 || 0.2]] }, gain: gain * (0.35 + 0.65 * e), seed: seed + (7 * i) % 11, pan: 0.1 * Math.sin(i) })),
        /** Wings so light that many of their beats are not heard at all. */
        whispered: (beats, loud = 0.013) => beats.map(([t, e], i) => ({ at: t, graph: { matter: 'whisper' }, gain: loud * e * some(i, 0.414) ** 1.5, seed: 1 + (7 * i) % 13, pan: 0.15 * Math.sin(0.3 * i) })).filter((s) => s.gain > 0.0015),
        /** So small a foot is hardly ever heard: now and then one that comes down on something dry. `feet`: its sound's. */
        pattering: (marks, feet, on = ground, less = 1) => (marks?.falls ?? []).map(([t, hard, side], i) => ({ at: t, graph: tread(feet.weight, on, { hard: hard > 0.8 ? 1 : 0.6, foot: feet.foot }), gain: less * feet.loud * (0.5 + 0.7 * hard) * 1.4 * some(i) ** 3, seed: 1 + (5 * i) % 23, pan: 0.12 * side })).filter((e) => e.gain > 0.2 * feet.loud),
        /** Wings too fast to be told apart (its sound's `hum`): heard as long as they go, louder as they work. */
        humming: (name, hum, marks, time) => {
            const { gain, ...how } = hum; if (!marks?.hum) return null; const films = how.matter === 'films', still = marks.hum.loud;
            // (Films: only where its beat leaps up is it heard.)
            const loud = worked(name, time, films ? 0 : 0.5, films ? 1.5 : 0.2) ?? (films ? still.map(([t, v], i) => { let low = 1; for (let k = i; k >= 0 && still[k][0] > t - 0.5; k--) low = Math.min(low, still[k][1]); return [t, clamp(2 * (v - low - 0.25))]; }) : still); return [{ at: 0, graph: { matter: 'wings', ...how, hz: marks.hum.hz, long: time, loud }, gain }];
        },
        /** Where a bird leaves a perch and where it comes down on the next: its feet, and the twigs if it is a tree's. */
        landed: (S, marks, [weight, size]) => (marks?.flights ?? []).flatMap((f, k) => [S.perches[k], S.perches[k + 1]].flatMap((P, i) => { const t = i ? f.touch : f.leave; if (P.away && i) return []; return [{ at: t, graph: tread(weight, P.round ? 'litter' : ground, { hard: i ? 1.1 : 0.8 }), gain: 0.2 + 0.5 * weight, seed: 2 + 3 * k + i }, ...(P.round ? [{ at: t + 0.02, graph: { matter: 'ruffle', long: 0.9, often: 2 * (P.hz ?? 2), hz: 3800 }, gain: 0.05 + 0.12 * size, seed: 5 + k + i }] : [])]; }).concat(f.take ? [{ at: f.take, graph: { matter: 'free', ground: 'litter' }, gain: 0.34, seed: 3 }, { at: f.take, graph: tread(0.3, ground, { hard: 1.4 }), gain: 0.4, seed: 4 }] : [], { at: f.touch + 0.5, graph: { matter: 'ruffle', long: 0.35, often: 6, hz: 2400 }, gain: 0.03 + 0.06 * size, seed: 9 + k })),
        /** A bird's trip from perch to perch (tripspecs.js's `spec`): its wings, where it leaves and lands, what it does on each. */
        trip: (spec, bird, time, marks) => { const s = soundOf(bird), B = [s.weight, s.wings?.size ?? 0]; return marks ? [...H.beaten(marks, B[1], 0.2 + 0.2 * B[1]), ...H.landed(TRIP[spec], marks, B), ...perched({ ...TRIP[spec], time, once: true }, time, { weight: B[0] })].filter((e) => e.at < time) : null; },
        /** Its feet, from a judged act (viewer/gone). */
        ran: (name, creature, less = 1) => { const p = `${home}/viewer/gone/${name}`, raw = fs.readFileSync(`${p}.bin`); return trodden({ about: kept(`viewer/gone/${name}.json`), all: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) }, soundOf(creature), tread, ground, 0, less); },
        /** A gust of its own going, or of the wind. */
        gust: (at, long, loud, low = 500, high = 1500) => ({ at, graph: air({ long, f: [[0, low], [0.45 * long, high], [long, 0.8 * low]], a: [[0, 0], [0.4 * long, 1], [long, 0]], q: 0.6 }), gain: loud, seed: 1 + Math.round(at) }),
    };
    return H;
}
const of = (name) => name.split('_')[0];
export const GOINGS = {
    // (A walk is one step of each foot, kept: it is gone round as long as it is heard, as it is shown.)
    stride(name, time, marks, { home, ground, tread, soundOf }) {
        const S = JSON.parse(fs.readFileSync(`${home}/maps/gait/${name}.json`, 'utf8')), n = S.steps.length, rounds = Math.ceil(time / S.time), wide = 16 * S.names.length, all = new Float32Array(n * rounds * wide); for (let r = 0; r < rounds; r++) S.steps.forEach((s, i) => all.set(s.at, (r * n + i) * wide));
        return trodden({ about: { wide, steps: n * rounds, rate: n / S.time, names: S.names, time, legs: S.names.filter((b) => /^leg\d+\.3$/.test(b)).length }, all }, soundOf(of(name)), tread, ground);
    },
    crawl: (name, time, marks, kit) => { const S = CRAWL[name], n = S.legs.length; return kit.goes.pattering({ falls: kit.goes.round(S.time, time, (t, k) => S.legs.map((l, i) => ({ at: t + (l.on ?? 0) * S.time, hard: 0.5 + 0.3 * some(7 * k + i), side: i < n / 2 ? 1 : -1 }))).map((e) => [e.at, e.hard, e.side]) }, kit.soundOf(of(name)).feet); },
    fly: (name, time, marks, { goes, sound }) => (sound.hum ? goes.humming(name, sound.hum, again(marks, time), time) : goes.whispered(again(marks, time)?.beats ?? [])),
    soar: (name, time, marks, { goes, sound }) => (sound.hum ? goes.humming(name, sound.hum, again(marks, time), time) : [...goes.beaten(again(marks, time), sound.wings?.size ?? 0, 0.34), goes.gust(0.35 * time, 0.5 * time, 0.05, 500, 800)]),
    perch: (name, time, marks, { perched, sound }) => perched(PERCH[name], time, { weight: sound.weight }),
    duo: (name, time, marks, { perched, soundOf }) => { const S = DUO[name](), weight = soundOf(S.birds).weight; return [S.a, S.b, ...(Array.isArray(S.specs) ? S.specs : [])].filter(Boolean).flatMap((s, k) => perched(s, time, { weight }).map((e) => ({ ...e, pan: (k ? 0.3 : -0.3) + (e.pan ?? 0), seed: e.seed + 40 * k }))); },
    trip: (name, time, marks, { goes }) => goes.trip(name, of(name), time, marks),
    // (A bird comes down on what it hunts, and what it hunts throws itself aside: heard from the bird, or from what it hunts.)
    hunt: (name, time, marks, { goes, ground, tread }) => { const H = HUNT[name]; return marks && [...goes.trip(H.flight, H.bird, time, marks), { at: H.strikes, graph: tread(0.35, ground, { hard: 1.4 }), gain: 0.45, seed: 3 }, ...goes.ran(H.prey, of(H.prey)).filter((e) => e.at < time)]; },
    prey: (name, time, marks, { goes, ground, tread }) => { const H = HUNT[name]; return marks && [...goes.trip(H.flight, H.bird, time, marks).map((e) => ({ ...e, gain: 0.8 * e.gain })), { at: H.strikes, graph: tread(0.35, ground, { hard: 1.4 }), gain: 0.5, seed: 3 }, ...goes.ran(H.prey, of(H.prey), 1.5).filter((e) => e.at < time)]; },
    // (Wings opened, four beats, folded: viewer/main.js's opening. As big and as loud as its wings.)
    opening: (name, time, marks, { goes, soundOf }) => { const w = soundOf(of(name)).wings ?? {}, size = w.size ?? 0.15, gain = w.loud ?? 0.06 + 0.34 * size ** 2; return goes.round(7, time, (t, n) => [{ at: t + 0.7, graph: { matter: 'ruffle', long: 1.2, often: 2.2, hz: 1400 }, gain: 0.5 * gain, seed: 1 + n }, ...[2.35, 3.58].map((a, i) => ({ at: t + a, graph: { matter: 'flutter', size, beats: [[0, 1]] }, gain, seed: 2 + i + n })), { at: t + 5.1, graph: { matter: 'ruffle', long: 1.4, often: 2, hz: 1400 }, gain: 0.45 * gain, seed: 6 + n }]); },
    // (One alone, thinking as it goes: slowly, so its feet are heard less.)
    alone: (name, time, marks, { goes, sound }) => (marks ? goes.pattering(marks, sound.feet, undefined, 0.6) : null),
};
