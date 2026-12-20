// The grazer: made from words alone. Its picture came first (words.js), and this is that picture measured (readout.js: maps/grazer_{side,front}_read.json):
// the middles of its limbs are its bones, how thick they are there its flesh. All that is said here is where in the picture its joints are, in pixels.
import { frameOf } from "/lib/nature/beast.js";
import { HOME } from "../../tools/home.js";
import { skinned, GREY } from "../../bodies/body.js";
const S =JSON.parse(require('fs').readFileSync(`${HOME}/maps/grazer_side_read.json`, 'utf8')).limbs, F = JSON.parse(require('fs').readFileSync(`${HOME}/maps/grazer_front_read.json`, 'utf8')).limbs;
const K = 1.7 / 1048, X0 = 450, GROUND = 1114, MIDDLE = 432, mix = (a, b, t) => a + (b - a) * t;   // metres a pixel; what is z = 0, y = 0, and x = 0 from the front
/** A value from [key, value]s, straight between them. */
const table = (T, k) => { if (k <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (k <= T[i][0]) return mix(T[i - 1][1], T[i][1], (k - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
const mid = ([x, y]) => [0, (GROUND - y) * K, (X0 - x) * K];
// How far out a leg is, by how far down it is (0 its hip, 1 the ground): the near one, seen from the front. (Where another crosses it, it has no reading.)
const OUT = F.near.filter(([, , r]) => r >= 14).map(([x, y]) => [(y - 340) / (1127 - 340), (x - MIDDLE) * K]); OUT.unshift([0, 70 * K]);
// Its joints in the side picture: hip, knee, hock, fetlock, the ground under its hoof; that leg's own ground (the legs farther off stand higher in the picture).
const JOINTS = { hind: [[545, 215], [626, 285], [700, 522], [720, 925], [682, 1093]], mid: [[462, 345], [532, 515], [513, 705], [531, 960], [468, 1136]], front: [[392, 320], [372, 465], [361, 728], [346, 930], [294, 1040]] };
const placed = (leg) => { const J = JOINTS[leg], g = J[4][1], h = J[0][1], k = (GROUND - h) / (g - h); return ([x, y]) => [table(OUT, (y - h) / (g - h)), (g - y) * k * K, (X0 - x) * K]; };
const SPINE = { pelvis: [520, 190], loin: [455, 232], chest: [385, 275], neck0: [318, 325], neck1: [275, 420], neck2: [253, 530], neck3: [254, 650], head: [256, 750] };
export const GRAZER = frameOf({
    spine: Object.entries(SPINE).map(([n, p], i) => [n, mid(p), i - 1]),
    ...Object.fromEntries([['hind', 'hind'], ['mid', 'mid'], ['fore', 'front']].map(([k, leg]) => [k, JOINTS[leg].map(placed(leg))])),
    neck: {},
});
// Half its width, seen from the front, by how far down the side picture it is. (Its head is nearer there, and so drawn bigger: it is taken back by that.)
const WIDE = [[120, 46], [160, 80], [220, 94], [300, 92], [380, 80], [450, 70], [530, 60], [600, 52], [710, 54], [750, 58], [790, 76], [830, 85], [868, 94], [908, 112], [947, 120], [970, 141], [994, 143], [1025, 112], [1048, 72], [1064, 40]];
/** Every `n`th of a reading, its last too. */
const some = (L, n) => L.filter((_, i) => i % n === 0 || i === L.length - 1);
export function grazerParts() {
    const p = [], of = GRAZER.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra: ra * K, rb: rb * K, melt: 0.012, ...more });
    const spine = some(S.spine, 2), names = Object.keys(SPINE), along = ([x, y]) => { let best = 0, d = 1e9; S.spine.forEach(([u, v], i) => { const e = Math.hypot(u - x, v - y); if (e < d) { d = e; best = i; } }); return best; }, from = names.map((n) => along(SPINE[n]));
    for (let i = 0; i + 1 < spine.length; i++) {
        const [a, b] = [spine[i], spine[i + 1]], at = along(a), flat = (s) => table(WIDE, s[1]) / s[2]; let k = names.length - 1; while (k && from[k] > at) k--;
        add(names[k], mid(a), mid(b), a[2], b[2], { flat: Math.min(4.5, (flat(a) + flat(b)) / 2) });
    }
    add('loin', mid([440, 285]), mid([410, 292]), 66, 66, { flat: 1.15, melt: 0.04 });   // its belly, hung between its first two pairs
    for (const leg of GRAZER.legs) {
        const name = leg.mid ? 'mid' : leg.fore ? 'front' : 'hind', J = JOINTS[name], to = placed(name), most = { hind: 40, mid: 33, front: 26 }[name], n = GRAZER.legs.indexOf(leg), side = ([x, y, z]) => [x * leg.side, y, z];
        // (Where it goes into its body the picture has the two as one: it is no thicker there than just below.)
        const L = some(S[name], 2).filter(([, y]) => y >= J[0][1]).map(([x, y, r]) => [x, y, y < J[1][1] ? Math.min(r, most) : r]); L.unshift([...J[0], most]);
        for (let i = 0; i + 1 < L.length; i++) { const y = (L[i][1] + L[i + 1][1]) / 2, k = y < J[1][1] ? 0 : y < J[2][1] ? 1 : y < J[3][1] ? 2 : 3; add(`leg${n}.${k}`, side(to(L[i])), side(to(L[i + 1])), L[i][2], L[i + 1][2], { melt: i ? 0.008 : 0.03 }); }
        const [x, y] = L.at(-1), toe = { hind: [650, 1078], mid: [414, 1119], front: [252, 1022] }[name]; add(`leg${n}.3`, side(to([x, y])), side(to(toe)), L.at(-1)[2], 13, { flat: 1.2 });
        add(leg.mid ? 'loin' : leg.fore ? 'chest' : 'pelvis', side([40 * K, ...to(J[0]).slice(1)]), side(to(J[0])), most * 1.5, most * 1.15, { melt: 0.04 });   // what moves it
    }
    return p;
}
export const grazerOpts = {
    melt: 0.012, share: 0.05,
    more: ({ ball }) => { const [, y, z] = mid([150, 897]); for (const s of [-1, 1]) ball([74 * K * s, y, z], [0.02, 0.02, 0.02], [0, 0, 0]); },
};
export const make = (cell = 0.0125, real = false) => ({ frame: GRAZER, ...skinned(GRAZER, grazerParts(), { ...grazerOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.85, 0.08] });
