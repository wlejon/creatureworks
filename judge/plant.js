// Plants a known fault in a copy of a kept motion, to try out whatever is to find it (viewer/planted.js shows it; nothing kept is written to).
//   planted(home, name, raw, fault) -> the bytes of viewer/gone/<name>.bin, with the fault in them (raw: the bytes as they are)
// A fault: { kind, from, to (s), ...}
//   slide   { leg, by: [x, z] (m) }            while it is down, its foot goes off by so much, and its leg after it
//   pop     { bone, turn: [x, y, z] (rad) }    a joint and all that hangs on it is there at once, for as long as from..to, and gone again as fast
//   late    { bone, by (s) }                   a part and all that hangs on it does what it does so much later (`from`, `to`: comes and goes over 0.3 s)
//   stiff   { keep: 0..1, bones: 'regexp' }    those joints keep only so much of their turning; its feet stay where they were
//   stutter { holds (s), every (s) }           all of it slows until it stands and then hurries after, every so often; it goes nowhere else than it went
//   weight  { keep: 0..1 }                     its trunk goes up and down only so much of what it did: no fall, no give; its feet stay where they were
//   lift    { leg, up (m) }                    the end of a leg goes so much higher all the while, and never comes to the ground
//   halt    { of (s), at: how fast }           from `from` on it goes `at` times as fast until it is where it was at `of`, and there all of it stands dead still
//   bolt    { of (s) }                         all of it stands as it is at `of` until then, and is off at once
//   once    { bones: 'regexp' }                every joint of a tail does what its first does, at the same moment
//   twin    { bone: 'arm-' }                   what hangs on that joint does just what the other side's does (names in + for -), mirrored, at the same moment
// (A kept motion: `steps` rows of `wide` numbers; a 4x4 for each bone, then its legs' work, then where it is; viewer/gone.js.)
const fs = require('fs'), ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a) => Math.hypot(a[0], a[1], a[2]);
/** A 3x3 (rows) that turns about `axis` by `angle`; the least turn from one way to another. */
const about = ([x, y, z], angle) => { const l = Math.hypot(x, y, z) || 1, a = x / l, b = y / l, c = z / l, s = Math.sin(angle), k = Math.cos(angle), t = 1 - k; return [k + a * a * t, a * b * t - c * s, a * c * t + b * s, a * b * t + c * s, k + b * b * t, b * c * t - a * s, a * c * t - b * s, b * c * t + a * s, k + c * c * t]; };
const least = (a, b) => { const x = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return about(len(x) > 1e-12 ? x : [1, 0, 0], Math.atan2(len(x), a[0] * b[0] + a[1] * b[1] + a[2] * b[2])); };
const by = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

export function planted(home, name, raw, fault) {
    const G = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')), body = JSON.parse(fs.readFileSync(`${home}/maps/${name.split('_')[0]}_body.json`, 'utf8')), was = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), A = was.slice(), { wide, steps, rate, names } = G, nb = names.length, up = body.bones.map((b) => b.parent ?? -1);
    if (body.bones.length !== nb) throw new Error(`${name} is of other bones than its body`);
    const under = (b) => { const on = new Set([b]); let more = true; while (more) { more = false; for (let i = 0; i < nb; i++) if (!on.has(i) && on.has(up[i])) { on.add(i); more = true; } } return [...on]; }, of = (n) => { const i = names.indexOf(n); if (i < 0) throw new Error(`${name} has no ${n}: ${names.join(' ')}`); return i; };
    const at = (a, s, b) => { const o = s * wide + 16 * b; return [a[o + 12], a[o + 13], a[o + 14]]; }, S = (t) => Math.max(0, Math.min(steps - 1, Math.round(t * rate)));
    /** Bones turned by a 3x3 about a place, and moved. */
    const turn = (s, list, m, p, go = [0, 0, 0]) => { for (const b of list) { const o = s * wide + 16 * b; for (const c of [0, 4, 8]) { const v = by(m, [A[o + c], A[o + c + 1], A[o + c + 2]]); for (let e = 0; e < 3; e++) A[o + c + e] = v[e]; } const q = by(m, sub([A[o + 12], A[o + 13], A[o + 14]], p)); for (let e = 0; e < 3; e++) A[o + 12 + e] = q[e] + p[e] + go[e]; } };
    const chains = body.legs.map((l) => [0, 1, 2, 3].map((k) => l.bone + k)), hung = names.map((_, b) => under(b)), NONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    /** A leg brought to where its last joint should be, from wherever its first is now: its joints bend as little as they can. The foot is turned as it was. */
    const reach = (s, leg, to) => {
        const c = chains[leg], p = c.map((b) => at(A, s, b)), l = [0, 1, 2].map((k) => len(sub(p[k + 1], p[k]))), q = p.map((v) => [...v]);
        for (let n = 0; n < 24; n++) { q[3] = [...to]; for (let k = 2; k > 0; k--) { const d = sub(q[k], q[k + 1]), r = l[k] / (len(d) || 1); q[k] = q[k + 1].map((v, e) => v + d[e] * r); } for (let k = 0; k < 3; k++) { const d = sub(q[k + 1], q[k]), r = l[k] / (len(d) || 1); q[k + 1] = q[k].map((v, e) => v + d[e] * r); } }
        for (let k = 0; k < 3; k++) { const own = hung[c[k]].filter((b) => !hung[c[k + 1]].includes(b)); turn(s, own, least(sub(p[k + 1], p[k]), sub(q[k + 1], q[k])), p[k], sub(q[k], p[k])); }
        turn(s, hung[c[3]], NONE, p[3], sub(q[3], p[3]));
    };
    /** Every foot where it was, facing as it did. */
    const feet = (s) => chains.forEach((c, i) => { reach(s, i, at(was, s, c[3])); const off = sub(at(A, s, c[3]), at(was, s, c[3])); for (const b of hung[c[3]]) { const o = s * wide + 16 * b; for (let e = 0; e < 16; e++) A[o + e] = was[o + e]; for (let e = 0; e < 3; e++) A[o + 12 + e] += off[e]; } });
    /** What a bone is against the one that carries it, as a turn (quaternion) and a place; and back. */
    const local = (a, s, b) => { const o = s * wide + 16 * b, p = s * wide + 16 * up[b], m = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(a[p + 4 * i] * a[o + 4 * j] + a[p + 4 * i + 1] * a[o + 4 * j + 1] + a[p + 4 * i + 2] * a[o + 4 * j + 2]); const d = [12, 13, 14].map((e) => a[o + e] - a[p + e]); return { q: quat(m), d: [0, 1, 2].map((i) => a[p + 4 * i] * d[0] + a[p + 4 * i + 1] * d[1] + a[p + 4 * i + 2] * d[2]) }; };
    const quat = (m) => { const r = (v) => Math.sqrt(Math.max(0, v)) / 2, g = (v) => (v < 0 ? -1 : 1), q = [g(m[7] - m[5]) * r(1 + m[0] - m[4] - m[8]), g(m[2] - m[6]) * r(1 - m[0] + m[4] - m[8]), g(m[3] - m[1]) * r(1 - m[0] - m[4] + m[8]), r(1 + m[0] + m[4] + m[8])], l = Math.hypot(...q) || 1; return q.map((v) => v / l); };
    const mixed = (a, b, k) => { const same = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((v, i) => v * (1 - k) + same * b[i] * k), l = Math.hypot(...q) || 1; return q.map((v) => v / l); };
    const set = (s, b, { q: [x, y, z, w], d }) => { const m = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)], o = s * wide + 16 * b, p = s * wide + 16 * up[b]; for (let j = 0; j < 3; j++) for (let e = 0; e < 3; e++) A[o + 4 * j + e] = A[p + e] * m[j] + A[p + 4 + e] * m[3 + j] + A[p + 8 + e] * m[6 + j]; for (let e = 0; e < 3; e++) A[o + 12 + e] = A[p + 12 + e] + A[p + e] * d[0] + A[p + 4 + e] * d[1] + A[p + 8 + e] * d[2]; };
    const { kind, from, to } = fault, first = S(from), last = S(to);
    if (kind === 'slide') for (let s = first; s <= S(to + 0.3); s++) { const t = s / rate, k = ease(from, to, t) * (1 - ease(to, to + 0.3, t)), c = chains[fault.leg], p = at(A, s, c[3]); reach(s, fault.leg, [p[0] + k * fault.by[0], p[1], p[2] + k * fault.by[1]]); }
    else if (kind === 'pop') { const b = of(fault.bone), p = up[b]; for (let s = first; s <= last; s++) { const o = s * wide + 16 * p, v = fault.turn, way = [0, 1, 2].map((e) => A[o + e] * v[0] + A[o + 4 + e] * v[1] + A[o + 8 + e] * v[2]); turn(s, hung[b], about(way, len(v)), at(A, s, b)); } }
    else if (kind === 'late') { const b = of(fault.bone), list = hung[b].sort((x, y) => x - y); for (let s = first; s <= last; s++) { const t = s / rate, k = ease(from, from + 0.3, t) * (1 - ease(to - 0.3, to, t)), then = S(t - k * fault.by); for (const i of list) set(s, i, local(was, then, i)); } }
    else if (kind === 'stiff') {
        const own = new RegExp(fault.bones), list = names.flatMap((n, i) => (up[i] >= 0 && own.test(n) ? [i] : [])), legs = new Set(chains.flatMap((c) => hung[c[0]])), rest = names.map((_, i) => i).filter((i) => up[i] >= 0).sort((x, y) => x - y);
        const mean = new Map(list.map((b) => { let q = local(was, first, b).q, n = 1; for (let s = first; s <= last; s += 6) q = mixed(q, local(was, s, b).q, 1 / ++n); return [b, q]; }));
        for (let s = first; s <= last; s++) { const t = s / rate, k = (1 - fault.keep) * ease(from, from + 0.5, t) * (1 - ease(to - 0.5, to, t)); for (const b of rest) { const l = local(was, s, b); set(s, b, mean.has(b) ? { q: mixed(l.q, mean.get(b), k), d: l.d } : l); } if (legs.size) feet(s); }
    } else if (kind === 'stutter') {
        for (let s = first; s <= last; s++) {
            const t = s / rate, n = Math.floor((t - from) / fault.every), u = t - from - n * fault.every, h = fault.holds; if (from + (n + 1) * fault.every > to) break;
            // (It stands for `holds`, then makes good in as long again.)
            const then = u < h ? 0 : u < 2 * h ? 2 * (u - h) : u, f = (from + n * fault.every + then) * rate, i = Math.min(steps - 2, Math.floor(f)), k = f - i; for (let e = 0; e < wide; e++) A[s * wide + e] = was[i * wide + e] * (1 - k) + was[(i + 1) * wide + e] * k;
        }
    } else if (kind === 'weight') {
        const mid = names.flatMap((n, i) => (/^(pelvis|loin|chest)$/.test(n) ? [i] : [])), high = (s) => mid.reduce((v, b) => v + was[s * wide + 16 * b + 13], 0) / mid.length; let mean = 0; for (let s = first; s <= last; s++) mean += high(s) / (last - first + 1);
        for (let s = first; s <= last; s++) { const t = s / rate, k = (1 - fault.keep) * ease(from, from + 0.3, t) * (1 - ease(to - 0.3, to, t)), go = k * (mean - high(s)); for (let b = 0; b < nb; b++) A[s * wide + 16 * b + 13] += go; feet(s); }
    } else if (kind === 'lift') {
        for (let s = first; s <= last; s++) { const t = s / rate, k = ease(from, from + 0.3, t) * (1 - ease(to - 0.3, to, t)), p = at(A, s, chains[fault.leg][3]); reach(s, fault.leg, [p[0], p[1] + k * fault.up, p[2]]); }
    } else if (kind === 'halt' || kind === 'bolt') {
        for (let s = first; s <= last; s++) { const t = s / rate, f = (kind === 'bolt' ? Math.max(fault.of, t) : Math.min(fault.of, from + (t - from) * fault.at)) * rate, i = Math.min(steps - 2, Math.floor(f)), k = f - i; for (let e = 0; e < wide; e++) A[s * wide + e] = was[i * wide + e] * (1 - k) + was[(i + 1) * wide + e] * k; }
    } else if (kind === 'once') {
        const re = new RegExp(fault.bones), list = names.flatMap((n, i) => (re.test(n) ? [i] : [])).sort((x, y) => x - y), lead = local(was, first, list[0]).q, own = list.map((b) => local(was, first, b).q), inv = ([x, y, z, w]) => [-x, -y, -z, w], mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
        for (let s = first; s <= last; s++) { const go = mul(local(was, s, list[0]).q, inv(lead)); list.forEach((b, i) => set(s, b, { q: mul(go, own[i]), d: local(was, s, b).d })); }
    } else if (kind === 'twin') {
        const list = hung[of(fault.bone)].sort((x, y) => x - y); for (let s = first; s <= last; s++) { const t = s / rate, k = ease(from, from + 0.3, t) * (1 - ease(to - 0.3, to, t)); for (const i of list) { const l = local(was, s, of(names[i].replace(/-$/, '+'))), own = local(was, s, i); set(s, i, { q: mixed(own.q, [l.q[0], -l.q[1], -l.q[2], l.q[3]], k), d: own.d }); } }
    } else throw new Error(`there is no fault called ${kind}`);
    return new Uint8Array(A.buffer);
}
