// A sculpted body's own flesh, with no pictures: its skin as it is built, and how far each muscle of it (a part with a belly, `mid`) swells when it is clenched and sinks when it is slack.
//   bro-headless --no-gpu demos/menagerie app/own.js -- <out.bin> <creature> <cell>
// Writes what flesh.js does: cell; places (3n); heights loose, active (n, n); normals loose, active (3n, 3n).
import { BODY } from "./body.js";
import { gliderParts } from "./glider.js";
const PARTS = { glider: gliderParts };
const fs = require('fs'), [out, creature, cellArg] = bro.app.argv, cell = Number(cellArg), t0 = Date.now(), say = (s) => console.log(`FLESH ${((Date.now() - t0) / 1000).toFixed(1)} s: ${s}`);
const { mesh } = BODY[creature](cell), P = mesh.positions, N = mesh.normals, n = P.length / 3, low = new Float32Array(n), high = new Float32Array(n);
/** How far each place is swelled by one muscle: most at its belly, on its own skin, nothing at its ends or where other flesh lies over it. */
function swell(P, high, n, ax, ay, az, bx, by, bz, ra, rb, mid) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, dd = dx * dx + dy * dy + dz * dz, reach = 1.8 * Math.max(ra, rb, mid) + Math.sqrt(dd), mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
    for (let i = 0; i < n; i++) {
        const px = P[3 * i], py = P[3 * i + 1], pz = P[3 * i + 2]; if (Math.abs(px - mx) > reach || Math.abs(py - my) > reach || Math.abs(pz - mz) > reach) continue;
        const x = px - ax, y = py - ay, z = pz - az, t = Math.max(0, Math.min(1, (x * dx + y * dy + z * dz) / dd)), d = Math.hypot(x - t * dx, y - t * dy, z - t * dz), u = (d - mid) / (0.35 * mid);
        high[i] = Math.max(high[i], 0.1 * mid * Math.sin(Math.PI * t) ** 1.5 * Math.exp(-u * u));
    }
}
const bellies = PARTS[creature]().filter((p) => p.mid && p.mid > 0.03);
for (const { a, b, ra, rb, mid } of bellies) swell(P, high, n, ...a, ...b, ra, rb, mid);
let most = 0; for (let i = 0; i < n; i++) { most = Math.max(most, high[i]); low[i] = -0.35 * high[i]; }
const file = new Float32Array(1 + 11 * n); file[0] = cell; file.set(P, 1); file.set(low, 1 + 3 * n); file.set(high, 1 + 4 * n); file.set(N, 1 + 5 * n); file.set(N, 1 + 8 * n);
fs.writeFileSync(out, new Uint8Array(file.buffer));
say(`${n} vertices, ${bellies.length} muscles, the most swells ${(100 * most).toFixed(1)} cm; written ${out}`);
