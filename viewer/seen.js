// What tools/see.sh shows of a creature when it is not told: WHAT <what> <what>..., from what it can do.
//   one that goes in worlds: each of its paces, six pictures through one stride of it; it turning; each of its poses.  one that stages itself: nine moments evenly through its act.
import { kindOf, posesOf } from "../lib/kinds.js";
const [name] = bro.app.argv, kind = kindOf(name);
if (kind) {
    const strides = Object.values(kind.speeds).map((v) => Math.max(0.35, (kind.stride * 1.05) / v)), poses = posesOf(kind);
    console.log(`WHAT ${[...Object.keys(kind.speeds).map((p, i) => `${p}@2..${(2 + strides[i] * 5 / 6).toFixed(2)}/6:all/side`), `turn@2..${(2 + strides[0] * 5 / 6).toFixed(2)}/6:all/top`, ...poses.map((p) => `${p}@2.5:all/three`)].join(' ')}`);
} else {
    const { TIMES, LONG } = await import(`../creatures/${name}/${'motion'}.js`);
    console.log(`WHAT ${Array.from({ length: 9 }, (_, i) => (LONG * (i + 0.5) / 9).toFixed(2)).join(',')}`);
}
