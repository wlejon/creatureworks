// Plays what is heard in an act in step with it, each sound from where in the scene it is, to an ear where the camera is: further off is quieter, to the left is left. At the act's pace, from wherever it has been put, silent while it stands still.
//   heard() -> { of(name, { where, light, time, loops }), go(t, playing, pace, ear, middle), fill(out, t, pace, playing), cut(), on (read, or set), state }
//     ear: earOf(cam); middle: where the creature is seen to be. What there is to hear, and where: sound/world.js's sourcesOf(), made beside the viewer (sounder.js).
import { NEAREST, PLAYED, listener, placeOf } from '../sound/ear.js';
/** Where the camera hears from, and which way it is turned. */
export const earOf = ({ pos, rot: [x, y, z, w] }) => ({ pos, right: [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)], up: [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)], forward: [-2 * (x * z + w * y), -2 * (y * z - w * x), -(1 - 2 * (x * x + y * y))] });
/** How long before it is heard each sound is given to the engine (s): a frame that takes long is not heard. EDGE: how quickly one that is broken off fades. */
const AHEAD = 0.35, EDGE = 0.03;

export function heard() {
    let ctx = null, out = null, room = null, worker = null, id = 0, world = null, loops = false, playing = null, on = true, failed = null, ear = null, middle = null, film = null; const state = { made: 0, starts: 0, peak: 0, sounding: 0 }, later = [];
    /** The last few that were heard, ready: the one heard longest ago first, and no more than so many samples of them (some 160 MB). */
    const had = new Map(), HOLDS = 4e7; let asked = '';
    const due = () => { while (later.length && later[0][0] <= ctx.currentTime) later.shift()[1](); }, soon = (f) => later.push([ctx.currentTime + 2 * EDGE, f]);
    const hush = (pb) => { ctx.setPlaybackGain(pb, 0, EDGE); soon(() => ctx.stopPlayback(pb)); };
    const stop = () => { if (!playing) return; for (const p of playing.live.values()) hush(p.pb); if (playing.bed >= 0) hush(playing.bed); playing = null; state.sounding = 0; };
    /** Its samples in the engine, given to it when they are first to be heard. */
    const clipOf = (w, i) => (w.held.has(i) ? w.held.get(i) : w.held.set(i, ctx.createClip(w.clips[i], 1, w.rate)).get(i));
    const twoOf = ({ left, right }, rate) => { const b = ctx.createBuffer(2, left.length, rate); b.copyToChannel(left, 0); b.copyToChannel(right, 1); return ctx.createClip(b); };
    const letGo = (w) => { if (!w?.held) return; const all = [...w.held.values(), ...(w.bed >= 0 ? [w.bed] : [])]; w.held = null; w.bed = -1; soon(() => all.forEach((c) => ctx.deleteClip(c))); };
    /** Another is to be heard: if only its place was there till now, and that is playing, it goes on. */
    const now = (w) => {
        const bed = playing?.bed ?? -1, same = playing && world?.id === w.id; if (same) { letGo({ held: new Map(), bed: world.bed }); hush(bed); playing.bed = -1; } else stop(); if (!same) letGo(world);
        world = w; w.held = new Map(); w.bed = twoOf(w.place, w.rate); film = null; if (!w.sources) return;
        if (w.echo) { const c = twoOf({ left: w.echo.left.map((v) => 4 * v), right: w.echo.right.map((v) => 4 * v) }, w.rate); ctx.setBusConvolutionImpulse(room, c); ctx.deleteClip(c); } ctx.setBusConvolutionEnabled(room, !!w.echo); ctx.setSpatialMetresPerUnit(w.real); state.peak = w.peak; state.made++;
    };
    /** Those that begin within AHEAD, given to the engine; those that are over, let go; and each where it is by now. */
    const step = () => {
        const p = playing, w = world, clock = ctx.currentTime, t = p.from + (clock - p.began) * p.pace, end = t + AHEAD * p.pace, round = loops ? w.long : 0;
        if (p.bed < 0 && w.bed >= 0) { p.bed = ctx.playClip(w.bed, 0, loops); ctx.setPlaybackRate(p.bed, p.pace); ctx.setPlaybackGroup(p.bed, 'ambience'); ctx.seekPlayback(p.bed, round ? t % round : t); ctx.setPlaybackGain(p.bed, PLAYED, 0.1); state.starts++; }
        for (const [k, l] of p.live) if (l.until < clock - 0.05) { ctx.stopPlayback(l.pb); p.live.delete(k); }
        const { sources } = w; if (!sources) return;
        for (let turn = round ? Math.floor(t / round) - 1 : 0; turn <= (round ? Math.floor(end / round) : 0); turn++) {
            if (turn < 0) continue; for (const [i, s] of sources.entries()) {
                const at = s.at + turn * round, k = `${turn} ${i}`; if (at > end) break; const lasts = w.clips[s.clip].length / w.rate; if (at + lasts < t + 0.03 || p.live.has(k)) continue;
                // (One that was to be heard already is taken up where it is by now.)
                const when = Math.max(clock + 0.02, p.began + (at - p.from) / p.pace), into = Math.max(0, p.from + (when - p.began) * p.pace - at); if (into > lasts - 0.02) continue;
                const loud = s.gain / (w.real * NEAREST) * PLAYED, pb = ctx.playClipAt(clipOf(w, s.clip), when, into > 0.001 ? 0 : loud); if (pb < 0) continue;
                ctx.setPlaybackRate(pb, p.pace); if (into > 0.001) { ctx.seekPlayback(pb, into); ctx.setPlaybackGain(pb, loud, EDGE); }
                ctx.setPlaybackBus(pb, out); ctx.setPlaybackSpatialEnabled(pb, true); ctx.setPlaybackSpatialRefDistance(pb, NEAREST); ctx.setPlaybackSpatialMaxDistance(pb, 1e6); ctx.setPlaybackSpatialRolloff(pb, 1); ctx.setPlaybackSpatialAirAbsorption(pb, true);
                p.live.set(k, { pb, s, until: when + (lasts - into) / p.pace }); state.starts++;
            }
        }
        for (const { pb, s } of p.live.values()) { const q = placeOf(w, s, round ? t % round : t, middle, ear); ctx.setPlaybackSpatialPosition(pb, ...q); if (w.echo && !s.about) ctx.setPlaybackSend(pb, room, Math.min(1, w.real * Math.max(NEAREST, Math.hypot(...q.map((v, e) => v - ear.pos[e]))) / (4 * w.metres))); }
        state.sounding = p.live.size;
    };
    const make = () => {
        ctx = new AudioContext(); out = ctx.createBus(); room = ctx.createBus();
        worker = new Worker(new URL('./sounder.js', import.meta.url), { type: 'module' }); worker.onerror = (e) => { failed = e.message; console.log(`SOUND failed: ${e.message}`); };
        worker.onmessage = ({ data }) => {
            if (data.id !== id) return; if (data.failed) { failed = data.failed; console.log(`SOUND failed: ${data.failed}`); return; } if (data.part) { now(data); return; }
            data.peak = 0; for (const s of data.sources) { const a = data.clips[s.clip]; let top = 0; for (let i = 0; i < a.length; i += 3) top = Math.max(top, Math.abs(a[i])); data.peak = Math.max(data.peak, top * s.gain / data.metres); } for (let i = 0; i < data.place.left.length; i += 97) data.peak = Math.max(data.peak, Math.abs(data.place.left[i]));
            data.size = 2 * data.place.left.length + data.clips.reduce((n, c) => n + c.length, 0); had.set(asked, data); let all = [...had.values()].reduce((n, d) => n + d.size, 0); while (all > HOLDS && had.size > 1) { const [k, d] = had.entries().next().value; had.delete(k); all -= d.size; } now(data);
        };
    };
    return {
        state, get on() { return on; }, set on(v) { on = v; if (!v) stop(); }, get failed() { return failed; }, get world() { return world; },
        /** What is to be heard from now on: at once if it was heard before, or soon if it is kept (soundkept.js); else its place first, and what it does some seconds after. Nothing, if no name is given. */
        of(name, how) {
            stop(); if (ctx) letGo(world); world = null; film = null; failed = null; loops = !!how?.loops; const mine = ++id; if (!name) return;
            try {
                if (!ctx) make();
                const it = { home: how.home, where: how.where, light: how.light, kind: how.kind, creature: how.creature, marks: how.marks && { ...how.marks, round: loops ? how.time : 0 }, time: loops ? how.time * Math.max(1, Math.round(24 / how.time)) /* (whole rounds of it, so that it stays with what is seen) */ : how.time };
                asked = JSON.stringify([name, it]); const was = had.get(asked); if (was) { had.delete(asked); had.set(asked, was); was.id = mine; now(was); worker.postMessage({ id: mine }); return; } worker.postMessage({ id: mine, name, how: it });
            } catch (e) { failed = e.message; console.log(`SOUND failed: ${e.message}`); }
        },
        /** A stretch of it as numbers, for a film (record.js): `out` is left and right by turns at 48 kHz, from `t` on, as heard from where the ear was last. */
        fill(out, t, pace, runs) { out.fill(0); if (!world || !on || !runs || !ear) { film?.cut(); return; } film ??= listener(world); film.fill(out, t, pace, ear, middle, loops); },
        /** (A film begins: there is no stretch before.) */
        cut() { film?.cut(); },
        go(t, runs, pace, from, about) {
            ear = from; middle = about; if (ctx) due(); if (!world || !on || !runs) { stop(); return; } ctx.setListenerPosition(...ear.pos); ctx.setListenerOrientation(...ear.forward, ...ear.up);
            if (playing) { const is = playing.from + (ctx.currentTime - playing.began) * playing.pace; if (playing.pace !== pace || Math.abs(is - t) > 0.12 * Math.max(1, pace)) stop(); } if (!loops && t >= world.long - 0.05) { stop(); return; }
            playing ??= { began: ctx.currentTime, from: t, pace, live: new Map(), bed: -1 }; step();
        },
    };
}
