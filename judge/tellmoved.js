// How fast what stages itself goes, and what that stirs of the air, second by second: . tools/env.sh; body 100 judge/tellmoved.js <creature or act>
import { contactsOf } from '../sound/touched.js';
const [who] = scriptArgs, got = await contactsOf(who), say = (s) => console.log(`MOVED ${s}`);
for (const b of got.read) { if (!b.moved) continue; const { air, turns, path, HZ } = b.moved, n = path.length / 3; say(`${b.who}: ${b.long.toFixed(2)} m`);
    for (let s = 0; s < n; s += HZ) { let v = 0, p = 0, w = 0, hz = 0; for (let i = s; i < Math.min(n - 1, s + HZ); i++) { v = Math.max(v, HZ * Math.hypot(path[3 * i + 3] - path[3 * i], path[3 * i + 4] - path[3 * i + 1], path[3 * i + 5] - path[3 * i + 2])); if (air.p[i] > p) { p = air.p[i]; hz = air.hz[i]; } w = Math.max(w, turns[i]); }
        say(`${String(s / HZ).padStart(3)} s  its middle ${v.toFixed(2)} m/s at most   air ${(20 * Math.log10(Math.max(1e-9, p) / 2e-5)).toFixed(0)} dB at 1 m, about ${hz.toFixed(0)} Hz   joints ${w.toFixed(2)} rad/s`); } }
