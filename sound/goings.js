// What is heard of those that only go (walk, run, crawl, fly, stand about), and of the small plays that are acted by a motion of their own: from how they go, and from `marks` (marks.js), what their motion was seen to do.
//   goings(how) -> { kind (the viewer's): (name, time, marks) -> sounds (sounds.js's), or null if there is nothing to tell it by }
import { PERCH } from "../acts/birdspecs.js"; import { CRAWL } from "../acts/crawlspecs.js"; import { DUO } from "../motion/duo.js"; import { FLY } from "../acts/flyspecs.js"; import { HATCH } from "../motion/hatch.js"; import { HUNT } from "../motion/hunt.js"; import { MIRRORS } from "../motion/mirror.js"; import { SITS } from "../motion/rime.js"; import { SIPS } from "../motion/sips.js"; import { TRIP } from "../acts/tripspecs.js";
import { trodden } from "./mouths.js";
const fs = require('fs'), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), some = (i, k = 0.618) => (0.37 + k * i) % 1;
/** How heavy a bird is on its feet (matter.js's weight), and how big its wings are (flutter's size). */
const BIRDS = { robin: [0.03, 0.06], pigeon: [0.05, 0.22], pigeons: [0.05, 0.22], eagle: [0.12, 0.75], hummingbird: [0.004, 0] };
/** What small ones' feet weigh, how loud each is, and how hard what is under them is heard to be. (They are seen from near, so they are heard from near.) */
const SMALL = { ant: [0.002, 0.01], spider: [0.004, 0.014], centipede: [0.0015, 0.007] };
/** Wings that go too fast to be told apart: how rough (air) and how clear (a note), how loud. */
/** (An insect is heard at its own size, however near it is seen, and under the place it is in (howloud.js): a bee hums softly, louder as it shifts; a dragonfly rustles as it darts, and hangs without a sound; a butterfly is all but silent.) */
const HUMS = { hummingbird_sips: { clear: 0.45, rough: 0.6, slope: 1.7, sweep: 0.35, top: 1300, near: 0.35, gain: 0.03 }, bee: { clear: 1, rough: 0.1, slope: 2.1, sweep: 0.4, near: 0.35, gain: 0.024 }, dragonfly: { matter: 'films', gain: 0.02 }, dragonfly_meets: { matter: 'films', gain: 0.018 }, hummingbird: { clear: 0.45, rough: 0.6, slope: 1.7, sweep: 0.35, top: 1300, near: 0.35, gain: 0.038 } };
/** How hard its wings work, 0..1, over `time`: `least` as it hangs, more as it goes somewhere (flyspecs.js's `go`: [when, how long, how far]). */
function worked(name, time, least, full) {
    const S = FLY[name]; if (!S?.go) return null; const goes = Object.values(S.go).flat(), at = (t) => { let v = least; for (const [a, over, far] of goes) { const u = ((t - a + S.time) % S.time + 0.08) / (over + 0.2); if (u > 0 && u < 1) v = Math.max(v, least + (1 - least) * Math.min(1, Math.abs(far) / full) * Math.sin(Math.PI * u) ** 2); } return v; };
    const out = []; for (let t = 0; t <= time; t += 0.04) out.push([Math.round(100 * t) / 100, Math.round(100 * at(t)) / 100]); return out;
}
export function goings({ home, ground, tread, air, perched }) {
    const kept = (path) => JSON.parse(fs.readFileSync(`${home}/${path}`, 'utf8')), round = (each, time, f) => { const out = []; for (let n = 0; n * each < time; n++) out.push(...f(n * each, n)); return out.filter((e) => e.at >= 0 && e.at < time - 0.02); };
    const beaten = (marks, size, gain, seed = 1) => (marks?.beats ?? []).map(([t, e], i) => ({ at: t, graph: { matter: 'flutter', size, beats: [[0, Math.round(5 * e) / 5 || 0.2]] }, gain: gain * (0.35 + 0.65 * e), seed: seed + (7 * i) % 11, pan: 0.1 * Math.sin(i) }));
    /** A butterfly's beats: many of them are not heard at all. */
    const whispered = (beats, loud = 0.013) => beats.map(([t, e], i) => ({ at: t, graph: { matter: 'whisper' }, gain: loud * e * some(i, 0.414) ** 1.5, seed: 1 + (7 * i) % 13, pan: 0.15 * Math.sin(0.3 * i) })).filter((s) => s.gain > 0.0015);
    // (So small a foot is hardly ever heard: now and then one that comes down on something dry.)
    const pattering = (marks, who, on = ground, less = 1) => (marks?.falls ?? []).map(([t, hard, side], i) => ({ at: t, graph: tread(SMALL[who][0], on, { hard: hard > 0.8 ? 1 : 0.6 }), gain: less * SMALL[who][1] * (0.5 + 0.7 * hard) * 1.4 * some(i) ** 3, seed: 1 + (5 * i) % 23, pan: 0.12 * side })).filter((e) => e.gain > 0.2 * SMALL[who][1]);
    const humming = (name, marks, time) => {
        const { gain, ...how } = HUMS[name]; if (!marks?.hum) return null; const films = how.matter === 'films', still = marks.hum.loud;
        // (A dragonfly: only where its beat leaps up is it heard.)
        const loud = worked(name, time, films ? 0 : 0.5, films ? 1.5 : 0.2) ?? (films ? still.map(([t, v], i) => { let low = 1; for (let k = i; k >= 0 && still[k][0] > t - 0.5; k--) low = Math.min(low, still[k][1]); return [t, clamp(2 * (v - low - 0.25))]; }) : still); return [{ at: 0, graph: { matter: 'wings', ...how, hz: marks.hum.hz, long: time, loud }, gain }];
    };
    const landed = (S, marks, [weight, size]) => (marks?.flights ?? []).flatMap((f, k) => [S.perches[k], S.perches[k + 1]].flatMap((P, i) => { const t = i ? f.touch : f.leave; if (P.away && i) return []; return [{ at: t, graph: tread(weight, P.round ? 'litter' : ground, { hard: i ? 1.1 : 0.8 }), gain: 0.2 + 0.5 * weight, seed: 2 + 3 * k + i }, ...(P.round ? [{ at: t + 0.02, graph: { matter: 'ruffle', long: 0.9, often: 2 * (P.hz ?? 2), hz: 3800 }, gain: 0.05 + 0.12 * size, seed: 5 + k + i }] : [])]; }).concat(f.take ? [{ at: f.take, graph: { matter: 'free', ground: 'litter' }, gain: 0.34, seed: 3 }, { at: f.take, graph: tread(0.3, ground, { hard: 1.4 }), gain: 0.4, seed: 4 }] : [], { at: f.touch + 0.5, graph: { matter: 'ruffle', long: 0.35, often: 6, hz: 2400 }, gain: 0.03 + 0.06 * size, seed: 9 + k }));
    const trip = (spec, bird, time, marks) => (marks ? [...beaten(marks, BIRDS[bird][1], 0.2 + 0.2 * BIRDS[bird][1]), ...landed(TRIP[spec], marks, BIRDS[bird]), ...perched({ ...TRIP[spec], time, once: true }, time, { weight: BIRDS[bird][0] })].filter((e) => e.at < time) : null);
    /** Its feet, from a judged act. */
    const ran = (name, creature, less = 1) => { const p = `${home}/viewer/gone/${name}`, raw = fs.readFileSync(`${p}.bin`); return trodden({ about: kept(`viewer/gone/${name}.json`), all: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) }, creature, tread, ground, 0, less); };
    const gust = (at, long, loud, low = 500, high = 1500) => ({ at, graph: air({ long, f: [[0, low], [0.45 * long, high], [long, 0.8 * low]], a: [[0, 0], [0.4 * long, 1], [long, 0]], q: 0.6 }), gain: loud, seed: 1 + Math.round(at) });
    return {
        // (A walk is one step of each foot, kept: it is gone round as long as it is heard, as it is shown.)
        stride(name, time) {
            const S = kept(`maps/gait/${name}.json`), n = S.steps.length, rounds = Math.ceil(time / S.time), wide = 16 * S.names.length, all = new Float32Array(n * rounds * wide); for (let r = 0; r < rounds; r++) S.steps.forEach((s, i) => all.set(s.at, (r * n + i) * wide));
            return trodden({ about: { wide, steps: n * rounds, rate: n / S.time, names: S.names, time, legs: S.names.filter((b) => /^leg\d+\.3$/.test(b)).length }, all }, name.split('_')[0], tread, ground);
        },
        crawl: (name, time) => { const S = CRAWL[name], who = name.split('_')[0], n = S.legs.length; return pattering({ falls: round(S.time, time, (t, k) => S.legs.map((l, i) => ({ at: t + (l.on ?? 0) * S.time, hard: 0.5 + 0.3 * some(7 * k + i), side: i < n / 2 ? 1 : -1 }))).map((e) => [e.at, e.hard, e.side]) }, who); },
        fly: (name, time, marks) => (HUMS[name] ? humming(name, again(marks, time), time) : whispered(again(marks, time)?.beats ?? [])),
        soar: (name, time, marks) => (HUMS[name] ? humming(name, again(marks, time), time) : [...beaten(again(marks, time), BIRDS[name][1], 0.34), gust(0.35 * time, 0.5 * time, 0.05, 500, 800)]),
        perch: (name, time) => [...perched(PERCH[name], time, { weight: BIRDS[name][0] }), ...(name === 'robin' ? round(PERCH.robin.time, time, (t) => [4.72, 4.86].map((a, i) => ({ at: t + a, graph: { matter: 'bird', says: 'tut', of: 1 + i }, gain: 0.17, seed: 1 + i }))) : [])],
        duo: (name, time) => { const S = DUO[name](); return [S.a, S.b, ...(Array.isArray(S.specs) ? S.specs : [])].filter(Boolean).flatMap((s, k) => perched(s, time, { weight: BIRDS[name][0] }).map((e) => ({ ...e, pan: (k ? 0.3 : -0.3) + (e.pan ?? 0), seed: e.seed + 40 * k }))); },
        trip: (name, time, marks) => trip(name, name.split('_')[0], time, marks),
        hunt: (name, time, marks) => { const H = HUNT[name]; return marks && [...trip(H.flight, H.bird, time, marks), { at: H.strikes, graph: tread(0.35, ground, { hard: 1.4 }), gain: 0.45, seed: 3 }, ...ran(H.prey, 'mouse').filter((e) => e.at < time)]; },
        prey: (name, time, marks) => { const H = HUNT[name]; return marks && [...trip(H.flight, H.bird, time, marks).map((e) => ({ ...e, gain: 0.8 * e.gain })), { at: H.strikes, graph: tread(0.35, ground, { hard: 1.4 }), gain: 0.5, seed: 3 }, ...ran(H.prey, 'mouse', 1.5).filter((e) => e.at < time)]; },
        // (Wings opened, four beats, folded: viewer/main.js's opening.)
        opening: (name, time) => { const [size, gain] = { dragon: [1, 0.4], glider: [0.9, 0.24], shear: [0.78, 0.22] }[name.split('_')[0]] ?? [0.15, 0.06]; return round(7, time, (t, n) => [{ at: t + 0.7, graph: { matter: 'ruffle', long: 1.2, often: 2.2, hz: 1400 }, gain: 0.5 * gain, seed: 1 + n }, ...[2.35, 3.58].map((a, i) => ({ at: t + a, graph: { matter: 'flutter', size, beats: [[0, 1]] }, gain, seed: 2 + i + n })), { at: t + 5.1, graph: { matter: 'ruffle', long: 1.4, often: 2, hz: 1400 }, gain: 0.45 * gain, seed: 6 + n }]); },
        snowed: (name, time) => { const S = SITS[name]; return [...perched({ ...S.spec, time, once: true }, time, { weight: BIRDS.eagle[0] }), { at: S.sneeze - 1.1, graph: air({ long: 1.0, f: [[0, 900], [1, 1900]], a: [[0, 0], [0.8, 1], [1, 0]], q: 1.1 }), gain: 0.07, seed: 2 }, { at: S.sneeze, graph: air({ long: 0.3, f: [[0, 2600], [0.3, 1300]], a: [[0, 0], [0.008, 1], [0.08, 0.3], [0.3, 0]], q: 0.7 }), gain: 0.34, seed: 1 }, ...[0, 0.35, 0.7, 1.05, 1.4].map((d, i) => ({ at: S.shake[0] + 0.5 + d, graph: tread(0.12, 'snow', { hard: 0.6 }), gain: 0.09, seed: 1 + i, pan: i % 2 ? 0.2 : -0.2 }))]; },
        alone: (name, time, marks) => (marks ? pattering(marks, 'centipede', ground, 0.6) : null),
        brood: (name, time, marks) => (marks ? [...pattering(marks, 'spider', ground, 0.5), ...[[13.1, 5], [57.6, 4]].flatMap(([t, n]) => Array.from({ length: n }, (_, i) => ({ at: t + 0.34 * i + 0.2, graph: tread(0.002, 'litter', { hard: 0.6 }), gain: 0.012, seed: 3 + i }))), ...Array.from({ length: 12 }, (_, i) => ({ at: 33 + 0.07 * i, graph: tread(0.002, 'litter', { hard: 1 }), gain: 0.012, seed: 1 + i }))] : null),
        // (The wind has it: it is heard to take it.)
        sail: (name, time, marks) => (marks ? [...pattering(marks, 'ant'), ...[[9.4, 0.14], [39.5, 0.1], [40.9, 0.12]].map(([t, g], i) => ({ at: t, graph: { matter: 'ruffle', long: 0.35, often: 9, hz: 2600 }, gain: 0.5 * g, seed: 1 + i })), gust(27.3, 5.2, 0.16), gust(38.8, 1.6, 0.08), gust(40.4, 2.0, 0.1), gust(43.8, 6.5, 0.2, 500, 1700), gust(50, 9, 0.2, 500, 1500), ...Array.from({ length: 22 }, (_, i) => ({ at: (i < 6 ? 28.3 + 0.55 * i : 44.9 + 0.62 * (i - 6)) + 0.2 * some(i), graph: { matter: 'ruffle', long: 0.25, often: 11, hz: 2400 }, gain: 0.02 + 0.03 * some(i, 0.41), seed: 5 + i }))] : null),
        hatch(name, time) {
            const S = HATCH[name], P = S.parts, out = []; for (const [i, [t, v]] of P.shiver.entries()) if (v > 0.5 && t < 60) out.push({ at: t, graph: { matter: 'ruffle', long: 0.3, often: 16, hz: 3600 }, gain: 0.007, seed: 1 + i }); for (const [i, [t, to, over]] of P.split.entries()) if (to > 0.1 && t < 22) for (let k = 0; k < 5; k++) out.push({ at: t + over * some(k + 3 * i), graph: tread(0.004, 'litter', { hard: 1 }), gain: 0.012 + 0.012 * to, seed: 2 + k + 5 * i });
            for (const [i, holds] of Object.values(S.grips).entries()) for (const [k, [t, , , over]] of holds.entries()) out.push({ at: t + over, graph: tread(0.002, 'litter', { hard: 0.6 }), gain: 0.008, seed: 1 + i + 4 * k });
            for (const [i, [t, to, over]] of P.open.entries()) if (i && over < 1.2) out.push({ at: t, graph: { matter: 'whisper' }, gain: 0.005 + 0.002 * Math.abs(to - P.open[i - 1][1]) / over, seed: 3 + i }); out.push({ at: 66.9, graph: { matter: 'ruffle', long: 1.6, often: 17, hz: 3400 }, gain: 0.008, seed: 7 });
            const beats = []; for (let t = S.lets + 0.1; t < time - 0.3; t += 1 / S.rate) beats.push([t, Math.exp(-Math.max(0, t - S.lets - 3) / 3)]); return [...out, ...whispered(beats, 0.008)];
        },
        mirror: (name, time, marks) => (marks ? [...humming(name, marks, time), ...MIRRORS[name].rings.map(([, , t, big], i) => ({ at: t, graph: { matter: 'plash' }, gain: 0.035 * big, seed: 2 + i }))] : null),
        // (Its hum, its chips, its bill on a bud, and the bud: five petals let go at once, and their edges after.)
        sips: (name, time, marks) => { const S = SIPS[name]; return marks && [...humming(name, marks, time), ...S.chips.map(([t, n], i) => ({ at: t, graph: { matter: 'bird', who: 'hummer', says: 'chip', of: 1 + i, count: n }, gain: 0.045, seed: 1 + i, pan: 0.2 })), ...S.taps.map(([t, v], i) => ({ at: t, graph: tread(0.003, 'litter', { hard: 0.8 }), gain: 0.035 * v, seed: 2 + i })), { at: S.springs, graph: { matter: 'flutter', size: 0.04, beats: [[0, 1], [0.06, 0.5], [0.11, 0.3]] }, gain: 0.16, seed: 3 }, { at: S.springs + 0.05, graph: { matter: 'ruffle', long: 0.7, often: 9, hz: 2600 }, gain: 0.03, seed: 4 }]; },
        // (Lanterns, viewer/lantern.js's: each fills and shuts, and the air is put out of it; in step from 12 s, and all at once as they take fright.)
        crowd: (name, time) => Array.from({ length: 9 }, (_, i) => i).flatMap((i) => { const out = []; for (let t = 3.6 * some(i), n = 0; t < time - 2; n++) { const step = t > 14 && t < 28 ? Math.round(t / 3.6) * 3.6 + 0.12 * some(i, 0.31) : t; out.push({ at: step, graph: air({ long: 1.5, f: [[0, 420 + 300 * some(i)], [0.5, 700 + 420 * some(i)], [1.5, 380]], a: [[0, 0], [0.35, 1], [1.5, 0]], q: 1.4 }), gain: 0.1, seed: 1 + i, pan: 1.5 * some(i, 0.382) - 0.75 }); t += 3.6; } return [...out, { at: 29 + 0.5 * some(i), graph: air({ long: 0.6, f: [[0, 1500], [0.6, 600]], a: [[0, 0], [0.04, 1], [0.6, 0]], q: 0.9 }), gain: 0.07, seed: 20 + i, pan: 1.5 * some(i, 0.382) - 0.75 }]; }),
    };
}
/** A plant that goes about: only what is in its middle is heard, when it is shaken. (Its petals, its leaves and its roots are soft, and go slowly: rustled as they went, they were heard as something else scrabbling about near by, for nothing is seen to shake.) From its score's parts. */
export function rustled(score, time, pan = 0) {
    const P = score.parts ?? {}, out = [], put = (at, long, often, hz, gain, seed) => { if (at >= 0 && long > 0.05 && at + 0.1 < time) out.push({ at, graph: { matter: 'ruffle', long: Math.round(50 * Math.min(long, time - at)) / 50, often, hz }, gain: Math.min(0.2, gain), pan, seed }); };
    for (const [i, k] of (P.flutter ?? []).entries()) { const next = P.flutter[i + 1]; if (k[1] > 0.2) put(k[0], (next ? next[0] + next[2] : time) - k[0], 13, 2800, 0.05 * k[1], 11 + i); }
    return out;
}
/** One that goes through water: it is heard to push it aside, and its arms come down on the sand. */
export function waded(score, time, { air, tread }, pan = 0) {
    const out = []; for (const [i, p] of (score.place ?? []).entries()) {
        if (!i) continue; const q = score.place[i - 1], long = Math.min(p[0], time) - q[0], far = Math.hypot(p[1] - q[1], p[2] - q[2]), v = far / (p[0] - q[0]); if (far < 0.05 || long < 0.2) continue; const hz = 260 + 240 * Math.min(1.5, v), each = clamp(0.3 / v, 0.18, 0.7);
        out.push({ at: Math.max(0, q[0]), graph: air({ long, f: [[0, 0.7 * hz], [0.4 * long, hz], [long, 0.7 * hz]], a: [[0, 0], [0.3 * long, 1], [0.7 * long, 0.8], [long, 0]], q: 0.6 }), gain: clamp(0.1 + 0.2 * v, 0, 0.35), pan, seed: 1 + i });
        for (let t = q[0] + 0.1, k = 0; t < q[0] + long - 0.1; t += each * (0.7 + 0.6 * some(k + i)), k++) if (t >= 0) out.push({ at: t, graph: tread(0.02, 'ash', { hard: 0.6 }), gain: 0.1, pan: pan + 0.2 * Math.sin(3 * k), seed: 1 + (5 * k) % 17 });
    }
    return out;
}
/** Marks of a round that comes again and again, for as long as it is heard. */
function again(marks, time) {
    if (!marks?.round || marks.round >= time - 1e-3) return marks; const T = marks.round, n = Math.ceil(time / T - 1e-6), over = (K) => Array.from({ length: n }, (_, k) => K.map(([t, ...v]) => [t + k * T, ...v])).flat();
    return { ...marks, beats: marks.beats && over(marks.beats).filter(([t]) => t < time - 0.1), hum: marks.hum && { ...marks.hum, loud: over(marks.hum.loud) } };
}
