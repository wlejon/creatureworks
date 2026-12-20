// How a creature comes out in the picture, in every act as the viewer opens it: burnt white, lost in the dark, all one tone, or gone into what is behind it.
//   bro-headless . viewer/tones.js -- <ids with commas, or -> [n-th part] [of how many] [moments, 5] [act's first words]
// Which of the picture is a creature its own shaders say (the debug view `creature`), so nothing is guessed. A line for an act, the middle one of its moments and the worst with when:
//   TONE <id>, <act> | burnt (% of it white with no colour left) | dark (% of it under 12 of 255) | range (its light parts less its dark ones, 0..255: the 95th in a hundred less the 5th) | lost (% of its outline that is hardly another colour than what is behind it) | hue (how much colour it has, 0..100) | size (% of the picture)
const [which = '-', part = '0', of = '1', many = '5', word = '-'] = bro.app.argv, until = (p, what) => { if (!waitUntil(() => globalThis.viewer?.failed || p(), { timeoutMs: 40000 }) || globalThis.viewer?.failed) throw new Error(`TONE FAIL: ${what}`); };
until(() => globalThis.viewer?.shown, 'nothing is shown');
const { viewer } = globalThis, { scene } = viewer, ids = which === '-' ? null : which.split(','), step = (n) => { for (let i = 0; i < n; i++) { advanceTime(1000 / 60); flush(); } };
for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
const lin = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), root = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
/** A colour as the eye tells them apart (Lab). */
const lab = (r, g, b) => { const R = lin[r | 0], G = lin[g | 0], B = lin[b | 0], x = root((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.9505), y = root(0.2126 * R + 0.7152 * G + 0.0722 * B), z = root((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
function measured() {
    const a = scene.toImageData(), { width: W, height: H } = a, D = Uint8Array.from(a.data); scene.setDebugView('creature'); step(1); const m = scene.toImageData().data, M = new Uint8Array(W * H); let n = 0; for (let i = 0; i < W * H; i++) if (m[4 * i] > 190 && m[4 * i + 1] < 60 && m[4 * i + 2] > 190) { M[i] = 1; n++; } scene.setDebugView(null); step(1);
    if (n < 150) return null; const tones = new Uint32Array(256); let burnt = 0, dark = 0, hue = 0;
    for (let i = 0; i < W * H; i++) if (M[i]) { const r = D[4 * i], g = D[4 * i + 1], b = D[4 * i + 2], L = 0.2126 * r + 0.7152 * g + 0.0722 * b; tones[Math.min(255, L | 0)]++; if (Math.min(r, g, b) > 225 || (L > 235 && Math.min(r, g, b) > 170)) burnt++; if (L < 12) dark++; const c = lab(r, g, b); hue += Math.hypot(c[1], c[2]); }
    const at = (q) => { let s = 0; for (let i = 0; i < 256; i++) if ((s += tones[i]) >= q * n) return i; return 255; };
    // (Its outline: three pixels in against three pixels out, across it, where another creature is not what is behind.)
    let edge = 0, lost = 0; const mean = (x, y, dx, dy) => { let r = 0, g = 0, b = 0; for (let k = 1; k <= 3; k++) { const i = 4 * ((y + k * dy) * W + x + k * dx); r += D[i]; g += D[i + 1]; b += D[i + 2]; } return lab(r / 3, g / 3, b / 3); };
    for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) { const i = y * W + x; if (!M[i]) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) { if (M[i + dy * W + dx] || M[i + 3 * (dy * W + dx)] || !M[i - 3 * (dy * W + dx)]) continue; const p = mean(x, y, dx, dy), q = mean(x + dx, y + dy, -dx, -dy); edge++; if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 7) lost++; } }
    return { burnt: 100 * burnt / n, dark: 100 * dark / n, range: at(0.95) - at(0.05), lost: edge > 40 ? 100 * lost / edge : 0, hue: hue / n, size: 100 * n / (W * H) };
}
for (const [i, { c }] of viewer.picks.entries()) {
    if (i % +of !== +part || (ids && !ids.includes(c.id))) continue;
    for (const act of Object.keys(c.acts)) {
        if (word !== '-' && !act.startsWith(word)) continue;
        viewer.show(c, act); until(() => !viewer.waiting && viewer.shown.act === act && viewer.shown.of === c, `${c.id}, ${act} is not made`); viewer.play(false); const { time } = viewer.shown, all = [];
        for (let k = 0; k < +many; k++) { const t = time * (k + 0.5) / +many; viewer.seek(t); step(10); const m = measured(); if (m) all.push({ t, ...m }); }
        if (!all.length) { console.log(`TONE ${c.id}, ${act} | nothing of it is marked`); continue; }
        const told = (k, low) => { const s = all.toSorted((a, b) => a[k] - b[k]), w = low ? s[0] : s.at(-1); return `${s[s.length >> 1][k].toFixed(0)} (${w[k].toFixed(0)} at ${w.t.toFixed(1)})`; };
        console.log(`TONE ${c.id}, ${act} | ${told('burnt')} | ${told('dark')} | ${told('range', true)} | ${told('lost')} | ${told('hue', true)} | ${told('size', true)}`);
    }
}
console.log('TONE done');
