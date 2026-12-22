// The act of a creature that stages itself, as judge/strange.js's read() gives one that was worked out and kept: bones, sixty moments a second.
//   await readStaged('owl') -> M (see strange.js), with `body.said`: what its own body.js calls each bone; null for one without a motion.js
// Its bones are called here as those of all others are, so that each is set against its own kind: a link of a serpent's back is a tail's, an owl's shin a leg's.
// Left out: quills, toes, claws, lids, eyes, and what only swells under its skin. They are many, they go with what carries them, and would drown the rest.
import { stagedAct } from './stagedact.js'; import { quat } from './strange.js';
const HZ = 60, side = (s) => (/[+L]/.test(s) ? '+' : '-'), LEG = { HL: 0, FL: 1, HR: 2, FR: 3 };

/** What a bone is called here; null: left out. */
const NAMED = [
    [/^leg\d+\.\d$|^(pelvis|loin|chest|head|jaw|throat)$|^neck\d*$|^tail\d*$/, (m) => m[0]], [/^(mid|back)$/, () => 'loin'], [/^(loin|back)\d$/, (m) => `loin${m[0].slice(-2)}`], [/^rump$/, () => 'pelvis2'], [/^body$/, () => 'chest'],
    [/^([HF][LR])([0-4])$/, (m) => `leg${LEG[m[1]]}.${m[2]}`], [/^([HF][LR])out$/, (m) => `leg${LEG[m[1]]}.3`], [/^(shin|shank|foot)([+-])$/, (m) => `leg${m[2] === '+' ? 0 : 1}.${['shin', 'shank', 'foot'].indexOf(m[1])}`],
    [/^link(\d+)$/, ([, i]) => (i < 6 ? `neck${i}` : +i === 6 ? 'chest' : i < 10 ? `loin${i}` : +i === 10 ? 'pelvis' : `tail${i - 11}`)],
    [/^upper([+-])$/, (m) => `shoulder${m[1]}`], [/^(arm|hand)([+-])$/, (m) => m[0]], [/^arm([LR])(\d)$/, (m) => `arm${side(m[1])}${m[2]}`], [/^blade([LR])$/, (m) => `hand${side(m[1])}`], [/^ear([LR+-])\d*$/, (m) => `ear${side(m[1])}`],
];
const named = (n) => { for (const [re, to] of NAMED) { const m = re.exec(n); if (m) return to(m); } return null; };
const plain = (n) => n.replace(/^([HF])([LR])(\w+)$/, (_, h, s, k) => `${s === 'L' ? 'left' : 'right'} ${h === 'H' ? 'hind' : 'fore'} leg, joint ${k}`).replace(/\+(\d*)$/, ' $1 (left)').replace(/-(\d*)$/, ' $1 (right)').replace(/([a-z])L(\d*)$/, '$1 $2 (left)').replace(/([a-z])R(\d*)$/, '$1 $2 (right)').replace(/ +/g, ' ');

export async function readStaged(act) {
    const A = await stagedAct(act); if (!A) return null; const { AT, UP } = A.body, muscle = new Set((A.body.MUSCLES ?? []).map(([n]) => n));
    const keep = [], names = []; A.names.forEach((n, i) => { const c = muscle.has(n) ? null : named(n); if (c && !names.includes(c)) { keep.push(i); names.push(c); } });
    // (One that has no trunk by any of those names, an octopus, is gone by how its bones hang together: what all hangs from is its trunk; each long row of them a limb, six of it enough to see how it goes; a short one goes with the trunk.)
    if (!names.some((n) => /^(pelvis|loin|chest)$/.test(n))) {
        const rows = new Map(); A.names.forEach((n, i) => { if (keep.includes(i) || muscle.has(n)) return; const s = n.replace(/\.?\d+$/, ''); if (!rows.has(s)) rows.set(s, []); rows.get(s).push(i); }); const root = UP.findIndex((u) => u < 0), more = [[root, 'chest']];
        for (const [s, l] of rows) { const row = l.filter((i) => i !== root); if (row.length >= 10) { const mid = row.reduce((v, i) => v + AT[i][0], 0) >= 0 ? '+' : '-', many = 6; for (let k = 0; k < many; k++) more.push([row[Math.round(k * (row.length - 1) / (many - 1))], `arm${mid}${s}${k}`]); } else for (const [k, i] of row.entries()) more.push([i, `loin_${s}${k}`]); }
        const had = keep.map((i, j) => [i, names[j]]).filter(([i]) => i !== root), all = [...had, ...more].sort((p, q) => p[0] - q[0]); keep.length = names.length = 0; for (const [i, c] of all) { keep.push(i); names.push(c); }
    }
    const to = new Map(keep.map((b, j) => [b, j])), above = (b) => { let p = UP[b]; while (p >= 0 && !to.has(p)) p = UP[p]; return p; }, up = keep.map((b) => { const p = above(b); return p < 0 ? -1 : to.get(p); }), nb = keep.length, step = A.rate / HZ, n = Math.floor((A.count - 1) / step) + 1;
    const X = new Float32Array(3 * n * nb), Q = new Float32Array(4 * n * nb), on = (F, b, p) => { const o = 16 * b, c = A.made ? p : p.map((v, e) => v - AT[b][e]); return [0, 1, 2].map((e) => F[o + e] * c[0] + F[o + 4 + e] * c[1] + F[o + 8 + e] * c[2] + F[o + 12 + e]); };
    const long = Math.hypot(...[0, 1, 2].map((e) => { const l = keep.map((b) => AT[b][e]); return Math.max(...l) - Math.min(...l); })), low = Math.min(...keep.map((b) => AT[b][1]));
    // (Its legs: the bones of each lie one after the other. A foot ends on the ground under its last bone, or, of one made off the ground, at it.)
    const legs = []; for (let k = 0; k < 4; k++) { const js = names.flatMap((m, j) => (m.startsWith(`leg${k}.`) ? [j] : [])); if (!js.length) break; const at = AT[keep[js.at(-1)]]; legs.push({ bone: js[0], joints: js.length, side: Math.sign(at[0]) || 1, fore: names.includes('leg3.0') && k % 2 === 1, tip: [at[0], at[1] < 0.12 * long && at[1] > 0 ? 0 : at[1], at[2]] }); }
    const T = legs.map(() => new Float32Array(3 * n)); for (let s = 0; s < n; s++) {
        const F = A.at(Math.round(s * step)); keep.forEach((b, j) => { X.set(on(F, b, AT[b]), 3 * (s * nb + j)); quat(F, 16 * b, up[j] < 0 ? null : F, 16 * Math.max(0, keep[Math.max(0, up[j])]), Q, 4 * (s * nb + j)); });
        legs.forEach((l, i) => T[i].set(on(F, keep[l.bone + l.joints - 1], l.tip), 3 * s)); }
    const said = Object.fromEntries(keep.map((b, j) => [names[j], plain(A.names[b])])), body = { bones: names.map((name, j) => ({ name, at: AT[keep[j]], parent: up[j] })), legs, said }, /* (how high it is where it mostly stands: at its lowest it may be in snow, or have come down from a bough) */
        floor = (t) => { const y = []; for (let s = 1; s < n; s++) if (Math.hypot(t[3 * s] - t[3 * s - 3], t[3 * s + 1] - t[3 * s - 2], t[3 * s + 2] - t[3 * s - 1]) * HZ < 0.1 * long) y.push(t[3 * s + 1]); y.sort((p, q) => p - q); return y[y.length >> 1] ?? -1e9; };
    const feet = legs.map((l, i) => ({ leg: i, bone: l.bone + l.joints - 1, first: l.bone, T: T[i], floor: floor(T[i]), name: legs.length === 2 ? (l.side > 0 ? 'left' : 'right') : `${l.side > 0 ? 'left' : 'right'} ${l.fore ? 'fore' : 'hind'}` }));
    // (One that flies beats both wings alike, and is off the ground without falling: neither is a fault of it.)
    return { act, animal: A.own, body, names, up, nb, n, X, Q, feet, loops: false, time: (n - 1) / HZ, long: 0, wings: A.names.includes('upper+'), gravity: 9.81, tall: legs.length ? Math.max(0.05, AT[keep[Math.max(0, names.indexOf('chest'))]][1] - Math.min(...legs.map((l) => l.tip[1]))) : 0.35 * long, low, staged: true };
}
