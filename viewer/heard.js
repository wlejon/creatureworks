// Plays an act's sound (../sounds.js) in step with it: at its pace, from wherever it has been put, silent while it stands still.
//   heard() -> { of(name, { where, light, time, loops }), go(t, playing, pace), fill(out, t, pace, playing), cut(), on (read, or set), state }
export function heard() {
    let ctx = null, out = null, worker = null, id = 0, buffer = null, loops = false, playing = null, on = true, failed = null, next = null; const state = { made: 0, starts: 0, peak: 0 };
    /** The last few that were heard, ready (some 9 MB each): the one heard longest ago first. */
    const had = new Map(), HOLDS = 12; let asked = '';
    /** All of it is there. (If its place is playing already, this goes on from the same moment.) */
    const all = ({ b, peak }) => { const p = playing; buffer = b; state.peak = peak; state.made++; if (p) { const t = p.from + (ctx.currentTime - p.began) * p.pace, at = loops ? t % b.duration : t; if (at < b.duration - 0.05) start(at, p.pace); else playing = null; try { p.src.stop(); } catch { /* (it had ended) */ } } };
    const stop = () => { if (!playing) return; try { playing.src.stop(); } catch { /* (it had ended) */ } playing = null; };
    const start = (t, pace) => { const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = loops; src.playbackRate.value = pace; src.connect(out); src.start(0, Math.min(t, buffer.duration - 0.01)); playing = { src, began: ctx.currentTime, from: t, pace }; state.starts++; };
    return {
        state, get on() { return on; }, set on(v) { on = v; if (!v) stop(); }, get failed() { return failed; },
        /** What is to be heard from now on: at once if it was heard before, or soon if it is kept (soundkept.js); else its place first, and what it does some seconds after. Nothing, if no name is given. */
        of(name, how) {
            stop(); buffer = null; failed = null; loops = !!how?.loops; const mine = ++id; if (!name) return;
            try {
                ctx ??= new AudioContext(); if (!out) { out = ctx.createGain(); out.gain.value = 0.8; out.connect(ctx.destination); }
                if (!worker) { worker = new Worker(new URL('./sounder.js', import.meta.url), { type: 'module' }); worker.onerror = (e) => { failed = e.message; console.log(`SOUND failed: ${e.message}`); }; worker.onmessage = ({ data }) => {
                    if (data.id !== id) return; if (data.failed) { failed = data.failed; console.log(`SOUND failed: ${data.failed}`); return; }
                    const b = ctx.createBuffer(2, data.left.length, data.rate); b.copyToChannel(data.left, 0); b.copyToChannel(data.right, 1); if (data.part) { buffer = b; return; }
                    let peak = 0; for (let i = 0; i < data.left.length; i += 3) peak = Math.max(peak, Math.abs(data.left[i])); had.set(asked, { b, peak }); if (had.size > HOLDS) had.delete(had.keys().next().value); all({ b, peak });
                }; }
                const it = { home: how.home, where: how.where, light: how.light, kind: how.kind, creature: how.creature, marks: how.marks && { ...how.marks, round: loops ? how.time : 0 }, time: loops ? how.time * Math.max(1, Math.round(24 / how.time)) /* (whole rounds of it, so that it stays with what is seen) */ : how.time };
                asked = JSON.stringify([name, it]); const was = had.get(asked); if (was) { had.delete(asked); had.set(asked, was); all(was); worker.postMessage({ id: mine }); return; } worker.postMessage({ id: mine, name, how: it });
            } catch (e) { failed = e.message; console.log(`SOUND failed: ${e.message}`); }
        },
        /** A stretch of it as numbers, for a film (record.js): `out` is left and right by turns at 48 kHz, from `t` on. Where it does not go on from the stretch before, the one fades into the other. */
        fill(out, t, pace, runs) {
            out.fill(0); const n = out.length / 2, is = buffer && on && runs ? { buffer, at: t * buffer.sampleRate, by: pace * buffer.sampleRate / 48000 } : null;
            const add = (s, gain) => { const L = s.buffer.getChannelData(0), R = s.buffer.getChannelData(1), len = L.length; for (let i = 0; i < n; i++) { const g = 0.8 * gain(i); if (g <= 0) continue; let p = s.at + i * s.by; if (loops) p %= len; const a = Math.floor(p), k = p - a, b = loops ? (a + 1) % len : a + 1; if (b >= len) break; out[2 * i] += g * (L[a] + (L[b] - L[a]) * k); out[2 * i + 1] += g * (R[a] + (R[b] - R[a]) * k); } };
            const on_ = is && next && next.buffer === is.buffer && next.by === is.by && Math.abs(next.at - is.at) < 2;
            if (on_) add(is, () => 1); else { if (is) add(is, (i) => Math.min(1, i / 200)); if (next) add(next, (i) => 1 - i / 200); }
            next = is && { ...is, at: is.at + n * is.by };
        },
        /** (A film begins: there is no stretch before.) */
        cut() { next = null; },
        go(t, runs, pace) {
            if (!buffer || !on || !runs) { stop(); return; }
            const at = loops ? t % buffer.duration : t; if (playing) { const is = playing.from + (ctx.currentTime - playing.began) * playing.pace; if (playing.pace !== pace || (!loops && Math.abs(is - t) > 0.12 * Math.max(1, pace))) stop(); } if (!playing && at < buffer.duration - 0.05) start(at, pace);
        },
    };
}
