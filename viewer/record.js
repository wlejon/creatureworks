// Saves what is being looked at to a video file: the 3D picture alone, nothing of the page over it, at 60 frames a second, with its sound.
//   recorder(scene, { sound, name(), said({ on, seconds, path, why }) }) -> { on, start(), stop(), step(dt), drew(t, pace, runs) }
// A frame of the file is a frame that was drawn: while it records, each goes on by exactly 1/60 s, however long it took to draw. What is
// slow to draw is seen slowly and saved smooth; a display faster than 60 Hz has its frames between left out.
const FPS = 60, EACH = 48000 / FPS;

export function recorder(scene, { sound, name, said = () => {}, dir = `${bro.appDir}/clips` }) {
    let enc = null, path = null, size = null, frames = 0, due = 0, drawn = null; const pcm = new Float32Array(EACH * 2), state = { codec: null };
    const open = ({ width, height }) => {
        // (Even, as video is: an odd last row or column is left out.)
        size = { width, height, w: width & ~1, h: height & ~1 };
        const how = { path, width: size.w, height: size.h, fps: FPS, bitrateKbps: Math.max(12000, Math.round(size.w * size.h * FPS * 0.16 / 1000)), audioSampleRate: 48000, audioChannels: 2, audioBitrateKbps: 192 };
        try { enc = new VideoEncoder({ ...how, codec: 'av1' }); } catch { enc = new VideoEncoder({ ...how, codec: 'vp9', quality: 'realtime' }); }
        state.codec = enc.codec;
    };
    /** The last frame that was drawn, into the file. False: it can not go on in this file. */
    const take = () => {
        if (!drawn) return true; const of = drawn; drawn = null;
        const image = scene.toImageData(); if (!image) return true;
        if (!enc) open(image); else if (image.width !== size.width || image.height !== size.height) return false;
        enc.addFrameRGBA(image.data, image.width * 4); sound.fill(pcm, of.t, of.pace, of.runs); enc.addAudioFramesPCM(pcm); frames++; return true;
    };
    const end = (why) => {
        if (!self.on) return; self.on = false; let ok = false;
        try { if (!why) take(); ok = !!enc && enc.finish(); if (enc && !ok) why = enc.lastError; } catch (e) { why = e.message; }
        enc = null; drawn = null; const seconds = frames / FPS; said({ on: false, seconds, path: ok ? path : null, why });
    };
    const self = {
        state, on: false, get seconds() { return frames / FPS; },
        start() {
            if (self.on) return; fs.mkdirSync(dir, { recursive: true });
            const d = new Date(), two = (v) => String(v).padStart(2, '0'), at = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}.${two(d.getMinutes())}.${two(d.getSeconds())}`;
            path = `${dir}/${name().replace(/[^\w -]+/g, '')} ${at}.webm`; frames = 0; due = 1 / FPS; drawn = null; sound.cut(); self.on = true; said({ on: true, seconds: 0 });
        },
        stop() { end(null); },
        /** How far to go on for the frame to come, given the time that went by; null: not yet. */
        step(dt) {
            if (!self.on) return dt;
            try { if (!take()) { end('the window changed its size'); return dt; } } catch (e) { end(e.message); return dt; }
            due += dt; if (due < 1 / FPS) return null;
            due = Math.min(due - 1 / FPS, 1 / FPS); said({ on: true, seconds: frames / FPS }); return 1 / FPS;
        },
        /** A frame was drawn, and what is heard with it. */
        drew(t, pace, runs) { if (self.on) drawn = { t, pace, runs }; },
    };
    return self;
}
