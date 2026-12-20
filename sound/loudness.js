// How loud one is against where it is, as an ear has it. What is played lifts whatever is quiet (bro's leveller, its night mode), so how loud a thing is is how far it stands over its place, and nothing else.
//   stands(name, how, soundtrack) -> { place (dB), usual, most (dB over the place: the middle of what is heard of it, and its loudest tenth of a second), heard (how much of the time, 0..1), own (its sound alone) }
const RATE = 48000;
/** A-weighted, near enough: low cut at 21 Hz twice, 107 and 738, and the top let down over 12 kHz. */
export function heardAs(S) {
    const n = S.left.length, out = new Float32Array(n), K = [21, 21, 107, 738].map((hz) => Math.exp(-2 * Math.PI * hz / RATE)), top = 1 - Math.exp(-2 * Math.PI * 12194 / RATE), was = [0, 0, 0, 0], has = [0, 0, 0, 0]; let y = 0, z = 0;
    for (let i = 0; i < n; i++) { let v = 0.5 * (S.left[i] + S.right[i]); for (let k = 0; k < 4; k++) { const o = K[k] * (has[k] + v - was[k]); was[k] = v; has[k] = o; v = o; } y += top * (v - y); z += top * (y - z); out[i] = 1.26 * z; } return out;
}
/** Its tenths of a second (dB), quietest first. */
export const levels = (a) => { const w = Math.round(0.1 * RATE), L = []; for (let i = 0; i + w <= a.length; i += w) { let s = 0; for (let j = i; j < i + w; j++) s += a[j] * a[j]; L.push(10 * Math.log10(s / w + 1e-12)); } return L.sort((a, b) => a - b); };
const at = (L, q) => L[Math.min(L.length - 1, Math.floor(q * L.length))];
export async function stands(name, how, soundtrack) {
    const own = await soundtrack(name, { ...how, only: 'own' }), place = at(levels(heardAs(await soundtrack(name, { ...how, only: 'place' }))), 0.5), L = levels(heardAs(own)), is = L.filter((v) => v > place - 14);
    return { place, usual: is.length ? at(is, 0.5) - place : -99, most: L.at(-1) - place, heard: is.length / L.length, own };
}
/** Those so small that, however near they are seen, they are not heard over where they are. */
export const SMALL = /^(ant|spider|centipede|bee|dragonfly|butterfly|hatch|hummingbird|mouse)(_|$)/;
