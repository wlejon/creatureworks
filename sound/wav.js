/** Numbers (-1..1) kept as a .wav: one channel, or left and right. */
export function wav(path, rate, left, right) {
    const ways = right ? 2 : 1, n = left.length, bytes = 2 * ways * n, v = new DataView(new ArrayBuffer(44 + bytes)); for (const [at, word] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']]) for (let i = 0; i < 4; i++) v.setUint8(at + i, word.charCodeAt(i));
    for (const [at, x] of [[4, 36 + bytes], [16, 16], [24, rate], [28, 2 * ways * rate], [40, bytes]]) v.setUint32(at, x, true); for (const [at, x] of [[20, 1], [22, ways], [32, 2 * ways], [34, 16]]) v.setUint16(at, x, true);
    for (let i = 0; i < n; i++) for (let k = 0; k < ways; k++) v.setInt16(44 + 2 * (ways * i + k), 32767 * Math.max(-1, Math.min(1, (k ? right : left)[i])), true);
    require('fs').writeFileSync(path, new Uint8Array(v.buffer));
}
