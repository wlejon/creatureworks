// A sculpted body's own flesh, with no pictures: its skin as it is built, and how far each muscle of it (a part with a belly, `mid`) swells when it is clenched and sinks when it is slack.
//   bro-headless --no-gpu demos/menagerie bodies/own.js -- <out.bin> <creature> <cell>
// Writes: cell; places (3n); heights loose, active (n, n); normals loose, active (3n, 3n).
import { bodyOf } from "./load.js";
const fs = require('fs'), [out, creature, cellArg] = bro.app.argv, cell = Number(cellArg), t0 = Date.now(), say = (s) => console.log(`FLESH ${((Date.now() - t0) / 1000).toFixed(1)} s: ${s}`);
const { mesh, parts } = (await bodyOf(creature))(cell), P = mesh.positions, N = mesh.normals, n = P.length / 3, low = new Float32Array(n), high = new Float32Array(n);
// (Flesh that has been fitted since, its skin the same mesh but moved, is not thrown away unasked.)
if (fs.existsSync(out) && !bro.app.argv.includes('fresh')) {
    const raw = fs.readFileSync(out), was = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), m = Math.floor(0.6 * Math.min(n, (was.length - 1) / 11)); let sum = 0; for (let i = 0; i < m; i++) sum += Math.hypot(P[3 * i] - was[1 + 3 * i], P[3 * i + 1] - was[2 + 3 * i], P[3 * i + 2] - was[3 + 3 * i]);
    if (Math.abs(was[0] - cell) < 1e-5 && sum / m > 0.0005 && sum / m < 0.02) throw new Error(`${out} was fitted, ${(1000 * sum / m).toFixed(1)} mm from how it is sculpted: lay new ears, lids or hooves on it with bodies/refit.js, or say "fresh" to throw the fitting away`);
}
/** How far each place is swelled by one muscle: most at its belly, on its own skin, nothing at its ends or where other flesh lies over it. */
function swell(P, high, n, ax, ay, az, bx, by, bz, ra, rb, mid) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, dd = dx * dx + dy * dy + dz * dz, reach = 1.8 * Math.max(ra, rb, mid) + Math.sqrt(dd), mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
    for (let i = 0; i < n; i++) {
        const px = P[3 * i], py = P[3 * i + 1], pz = P[3 * i + 2]; if (Math.abs(px - mx) > reach || Math.abs(py - my) > reach || Math.abs(pz - mz) > reach) continue;
        const x = px - ax, y = py - ay, z = pz - az, t = Math.max(0, Math.min(1, (x * dx + y * dy + z * dz) / dd)), d = Math.hypot(x - t * dx, y - t * dy, z - t * dz), u = (d - mid) / (0.35 * mid);
        high[i] = Math.max(high[i], 0.1 * mid * Math.sin(Math.PI * t) ** 1.5 * Math.exp(-u * u));
    }
}
const bellies = parts.filter((p) => p.mid && p.mid > 0.03);
for (const { a, b, ra, rb, mid } of bellies) swell(P, high, n, ...a, ...b, ra, rb, mid);
let most = 0; for (let i = 0; i < n; i++) { most = Math.max(most, high[i]); low[i] = -0.35 * high[i]; }
const file = new Float32Array(1 + 11 * n); file[0] = cell; file.set(P, 1); file.set(low, 1 + 3 * n); file.set(high, 1 + 4 * n); file.set(N, 1 + 5 * n); file.set(N, 1 + 8 * n);
fs.writeFileSync(out, new Uint8Array(file.buffer));
say(`${n} vertices, ${bellies.length} muscles, the most swells ${(100 * most).toFixed(1)} cm; written ${out}`);
