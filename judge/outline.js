// A creature's outline in numbers, as it stands made: how high its back and its belly are and how wide it is all along it, its neck, its head and its legs; and those by its height and its head's length,
// to be laid beside what is known of the real one.
//   . tools/env.sh; cpu 60 judge/outline.js $H <skin of viewer/worn> [how many slices]
//   . tools/env.sh; cpu 60 judge/outline.js $H <skin> <bones, a pattern> [slices] [y]        one part of it alone (head, 'leg1\.[12]', trunk.*), sliced along z, or along y
import { standing } from '../viewer/standing.js';
const [home, name, a = '24', b, c] = bro.app.argv, it = standing(null, home, name), { P, n, bone, names, piece } = it, one = Number.isNaN(Number(a)) ? new RegExp(`^(${a})$`) : null, N = Number(one ? b ?? 12 : a), axis = one && c === 'y' ? 1 : 2, up = axis === 2 ? 1 : 2, f = (v) => v.toFixed(3).padStart(7), say = (s) => console.log(`OUTLINE ${s}`);
const of = (test) => { const on = names.map((b) => test.test(b)), out = []; for (let i = 0; i < n; i++) if (on[bone[i]] && piece[i] === 0) out.push(i); return out; };
/** Slices of some places along an axis: where, its least and greatest across it, how far out to its side, and how high that widest place is. */
function slices(places, N) {
    if (!places.length) { say(`${name} has nothing there: its bones are ${names.join(' ')}`); return []; }
    let lo = 9e9, hi = -9e9; for (const i of places) { lo = Math.min(lo, P[3 * i + axis]); hi = Math.max(hi, P[3 * i + axis]); }
    const S = Array.from({ length: N }, (_, k) => ({ at: lo + (hi - lo) * (k + 0.5) / N, lo: 9e9, hi: -9e9, out: 0, in: 9e9, wideAt: 0 })); for (const i of places) { const s = S[Math.min(N - 1, Math.floor((P[3 * i + axis] - lo) / (hi - lo) * N))], v = P[3 * i + up], x = Math.abs(P[3 * i]); s.lo = Math.min(s.lo, v); s.hi = Math.max(s.hi, v); s.in = Math.min(s.in, x); if (x > s.out) { s.out = x; s.wideAt = v; } } return S;
}
const print = (S, legs) => { say(axis === 2 ? '   z (ahead)   foot    top   deep   half as wide   widest at' : '   y (up)      behind ahead  deep   half as wide (from its middle)   nearest its middle'); for (const s of S) if (s.hi > -9) say(`${f(s.at)}   ${f(s.lo)}${f(s.hi)}${f(s.hi - s.lo)}   ${f(s.out)}        ${f(legs ? s.in : s.wideAt)}`); };
if (one) print(slices(of(one), N), axis === 1);
else {
    const trunk = of(/^(pelvis|loin|chest|belly|thorax|abdomen|neck\d*|leg\d\.0)$/), S = slices(trunk, N), head = of(/^(head|jaw)$/), body = of(/^(pelvis|loin|chest|belly)$/); say(`${name}: its trunk and neck, from behind`); print(S);
    const span = (I, e) => { let lo = 9e9, hi = -9e9; for (const i of I) { lo = Math.min(lo, P[3 * i + e]); hi = Math.max(hi, P[3 * i + e]); } return [lo, hi]; };
    // (Its head's length: the furthest two of its places apart, in the plane it is seen in from its side. Its height: its back over its fore feet.)
    let long = 0; const edge = head.filter((_, k) => k % Math.max(1, head.length >> 11) === 0); for (const i of edge) for (const j of edge) long = Math.max(long, Math.hypot(P[3 * i + 1] - P[3 * j + 1], P[3 * i + 2] - P[3 * j + 2]));
    const fore = names.indexOf('leg1.3') >= 0 && it.rest(names.indexOf('leg1.3')), high = Math.max(...S.filter((s) => !fore || Math.abs(s.at - fore[2]) < 0.12).map((s) => s.hi)), tall = Math.max(...S.filter((s) => s.at < (fore ? fore[2] - 0.3 : 0)).map((s) => s.hi)), [z0, z1] = span(body, 2);
    say(`over its fore feet ${f(high)} m high, its croup ${f(tall)}; its trunk ${f(z1 - z0)} long (${((z1 - z0) / high).toFixed(2)} of its height); its head ${f(long)} (${(long / high).toFixed(2)} of its height, ${((z1 - z0) / long).toFixed(2)} of them to its trunk)`);
    for (const l of [0, 1]) { const at = [0, 1, 2, 3].map((j) => names.indexOf(`leg${l}.${j}`)).filter((b) => b >= 0).map((b) => it.rest(b)); if (at.length) say(`leg ${l}: joints at ${at.map((p) => p[1].toFixed(2)).join(', ')} m high`); }
}
