// A furred creature going a course (worked out and kept by judgecourse.js), and what lies in its way.
//   gone(scene, home, name, sources) -> { time, over, marks, count, draw(t), where(t) -> [x, y, z, yaw], destroy() }
import { furred } from "../lib/look/furred.js";
import { HAIRED, mane } from "./mane.js";
import { footed } from "./footing.js";
import { alive } from "../lib/look/life.js";
import { fine } from "../bodies/plume.js";
import { facing } from "../bodies/skin.js";
import { antlers } from "../bodies/antlers.js";
const fs = require('fs');
/** `place`: where it goes in the world, drawn its own size (hunt.js's into()); without it, as it was worked out. */
/** `ride`: it goes on another one (ride.js's riding()), `small` of its size. `shine`: how bright (nits) the light in its skin is, full on. */
/** `same`: one of its kind that is drawn already (another act's .worn): this act is put on that one, and no coat is grown again. One of them at a time. */
export function gone(scene, home, name, sources, place, ride, small = 1, shine = 1, same = null) {
    const about = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')), raw = fs.readFileSync(`${home}/viewer/gone/${name}.bin`), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), { wide, steps, rate, legs } = about, d = same ?? furred(scene, `${home}/viewer/worn`, name.split('_')[0], sources, place ? about.scale : small), nb = about.names.length, now = new Float32Array(wide);
    if (d.names.join() !== about.names.join()) throw new Error(`${name} is of other bones`);
    if (ride?.on) ride = footed(home, ride, ride.on, name);   // (its feet are set on the other's skin)
    const horns = name.startsWith('stag') && antlered(scene), head = about.names.indexOf('head');
    const at = (t, from, to) => { const f = Math.max(0, Math.min(steps - 1.001, t * rate)), i = Math.floor(f), u = f - i, a = wide * i; for (let k = from; k < to; k++) now[k] = all[a + k] + (all[a + wide + k] - all[a + k]) * u; return now; };
    const where = (t) => { const p = at(t, 16 * nb + legs, wide), o = 16 * nb + legs; const w = [p[o], p[o + 1], p[o + 2]]; if (ride) return [...ride(t).at(w), p[o + 3]]; return place ? place(w, p[o + 3]) : [...w, p[o + 3]]; };
    /** Where a place on it (as it was made) is at a time, if bone `name` carries it; and which way a way from there points. */
    const carried = (bone) => { const b = 16 * about.names.indexOf(bone), rest = d.rest(bone), o = 16 * nb + legs; return (t, p, way) => { const m = at(t, 0, wide), q = p.map((v, i) => v - rest[i]), go = (v) => [0, 1, 2].map((k) => m[b + k] * v[0] + m[b + 4 + k] * v[1] + m[b + 8 + k] * v[2]), w = go(q), own = [w[0] + m[b + 12] + m[o], w[1] + m[b + 13], w[2] + m[b + 14] + m[o + 2]], points = way && go(way); if (!ride) return { at: own, way: points };
        // (One that is on another, or set down somewhere, has it there.)
        const r = ride(t), is = r.at(own); if (!way) return { at: is }; const to = r.at(own.map((v, i) => v + points[i])), turned = to.map((v, i) => v - is[i]), l = Math.hypot(...turned) || 1, long = Math.hypot(...points); return { at: is, way: turned.map((v) => v * long / l) }; }; };
    /** The colour of its lids, of one whose skin goes pale, dark or like a stone. */
    const hued = (flush, stone) => { const to = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k); return to(to(to([0.24, 0.026, 0.026], [0.5, 0.36, 0.3], Math.max(0, -flush)), [0.05, 0.004, 0.008], Math.max(0, flush)), [0.25, 0.2, 0.125], Math.min(1, 1.3 * stone)); };
    // (What its face means, over what it does all the time.)
    const alone = about.life && alive(name.split('_')[0]), meant = (t, p) => { if (!alone) return null; const [holds, breath, throat, lid, side, up, pupil, cross = 0, glow = 0, run = 0] = p.subarray(wide - (about.life === true ? 7 : about.life), wide), a = alone(t); if (about.owns) d.own([p[wide - 4] * shine, p[wide - 3], p[wide - 2], p[wide - 1]]); else if (about.skin) d.own([glow, t, run, p[wide - 1]]); else if (about.life > 8) d.own([glow * shine, t, run, 0]); const busy = Math.min(1, 4 * (Math.abs(side) + Math.abs(up))); return { breath: a.breath * (1 - holds) + breath * holds, throat, lid: Math.max(lid, a.lid * (1 - busy)), gaze: [a.gaze[0] * (1 - busy) + side, a.gaze[1] * (1 - busy) + up].map((v, i) => v * (1 - Math.min(1, 4 * cross)) + (i ? -0.5 * cross : 0)), pupil, cross, ...(about.skin && { hue: hued(glow, p[wide - 1]) }) }; };
    /** How bright the light in its skin is (0..1, more as it flares), if it has any. */
    const glows = about.life > 8 && !about.skin && !about.owns && ((t) => at(t, 0, wide)[wide - about.life + 8]);
    // (Its mane, worked out for all of the act. One that rides on another, or is drawn at another size, goes without.)
    const hair = HAIRED.includes(name.split('_')[0]) && !ride && !place && mane(scene, (f) => fs.readFileSync(`${home}/${f}`, 'utf8'), JSON.parse(fs.readFileSync(`${home}/maps/${name.split('_')[0]}_solid.json`, 'utf8')), { pose: (t) => { const p = at(t, 0, wide), o = 16 * nb + legs; return { at: p, by: [p[o], 0, p[o + 2]] }; }, time: (steps - 1) / rate, floor: 0 });
    /** What is of this act alone goes, its mane and its antlers; the coat stays, for the next act (`same`) to be put on. */
    const leave = () => { horns?.destroy?.(); if (hair) hair.destroy(); };
    // (One that flies is far from where it stands: its bones are kept about its own middle, and it is moved up and down too. What its wings do is kept with it.)
    if (about.wings) {
        const o = 16 * nb + legs;
        return { ...about, act: name, worn: d, stand(p) { d.pose(p, null, undefined, -1); d.move(0, 0, 0); }, glows, rest: d.rest, breathes: name.split('_')[0], tip: d.tip, count: d.count, long: d.long, where, carried, own: d.own, draw(t) {
            const p = at(t, 0, wide), y = p[o + 1] - 0.9; ride?.stand?.(t, p); if (hair) hair.draw(t, [p[o], y, p[o + 2]]); for (let b = 0; b < nb; b++) p[16 * b + 13] -= y;
            if (horns) horns.put(p.subarray(16 * head, 16 * head + 16), [p[o], y, p[o + 2]]);
            const [fold, up, sweep, twist, load] = p.subarray(o + 4, o + 9), w = { fold, up, sweep, twist, load, time: t }; d.pose(p.subarray(0, 16 * nb), p.subarray(16 * nb, o), [w, w], t, meant(t, p)); if (ride) { const r = ride(t); d.put(r.at([p[o], y, p[o + 2]]), r.q); } else d.move(p[o], y, p[o + 2]);
        }, leave, destroy() { if (!same) d.destroy(); leave(); } };
    }
    return { ...about, act: name, worn: d, stand(p) { d.pose(p, null, undefined, -1); d.move(0, 0, 0); } /* (as it was made: before any act, so that its hair does not swing from here into one) */, rest: d.rest, tip: d.tip, count: d.count + (hair ? hair.count : 0), long: d.long, where, carried, own: d.own, draw(t) { const p = at(t, 0, wide), o = 16 * nb + legs; if (hair) hair.draw(t, [p[o], 0, p[o + 2]]); d.pose(p.subarray(0, 16 * nb), p.subarray(16 * nb, o), undefined, t, meant(t, p)); d.move(...(place ? place([p[o], 0, p[o + 2]]) : [p[o], 0, p[o + 2]])); if (horns) horns.put(p.subarray(16 * head, 16 * head + 16), [p[o], 0, p[o + 2]]); }, leave, destroy() { if (!same) d.destroy(); leave(); } };
}
/** A stag's antlers, carried by his head: grooved along, dark and rough at their burrs, worn pale at their points. -> { put(bone's 4x4, moved), destroy() } */
export function antlered(scene) {
    const positions = [], colors = [], indices = [], mix = (a, b, t) => a + (b - a) * t, sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
    for (const [w, { line, r, beam, burr: ring }] of antlers().entries()) {
        // (Drawn finer along than it is planned, its rings carried along it with no twist.)
        const m = beam ? 40 : 28, per = 4, n = (line.length - 1) * per, at = (u) => { const i = Math.min(line.length - 2, Math.floor(u)), f = u - i; return [0, 1, 2].map((c) => mix(line[i][c], line[i + 1][c], f)); }, first = positions.length / 3; let e = null, gone = 0;
        for (let j = 0; j <= n; j++) {
            const u = j / per, p = at(u), d = unit(sub(at(Math.min(line.length - 1, u + 0.6)), at(Math.max(0, u - 0.6)))), i = Math.min(r.length - 2, Math.floor(u)), thick = mix(r[i], r[i + 1], u - i), t = j / n; if (j) gone += Math.hypot(...sub(p, at(u - 1 / per)));
            e = e ? unit(sub(e, d.map((v) => v * (e[0] * d[0] + e[1] * d[1] + e[2] * d[2])))) : unit(cross(d, [0.3, 0.2, 1])); const f = cross(d, e);
            for (let k = 0; k < m; k++) {
                const a = k / m * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), burr = beam ? Math.exp(-(((gone - ring) / 0.011) ** 2)) : 0, worn = Math.max(0, Math.min(1, (t - (beam ? 0.85 : 0.5)) * (beam ? 6 : 2.2)));
                const groove = fine([2.6 * c + 7 * w, 2.6 * s, 9 * gone], 2.2), pearl = Math.max(0, fine([5 * c + w, 5 * s, 70 * gone], 2)), bump = (1 - worn) * (0.1 * groove + (beam ? 0.12 : 0.05) * pearl * (1 - t)) + burr * 0.5 * Math.max(0, fine([4 * c, 4 * s, 30 * gone], 2) + 0.35), q = j === n ? 0 : thick * (1 + bump);
                positions.push(...p.map((v, b) => v + q * (c * e[b] + s * f[b]))); const dark = mix(0.55, 1.25, Math.max(0, Math.min(1, 0.5 + 0.9 * groove + 0.5 * pearl))); colors.push(...[0.125, 0.08, 0.045].map((v, b) => mix(v * dark, [0.5, 0.42, 0.31][b], worn * 0.85)), 1);
            }
        }
        for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const a = first + j * m + k, b = first + j * m + (k + 1) % m; indices.push(a, b, a + m, b, b + m, a + m); }
    }
    const P = new Float32Array(positions), I = new Uint32Array(indices), node = scene.createMesh({ data: new Mesh({ positions: P, normals: facing(P, I), indices: I, colors: new Float32Array(colors) }), roughness: 0.55, metallic: 0 });
    return {
        put(a, by) { const t = a[0] + a[5] + a[10], s = (v) => Math.sqrt(Math.max(0, v)) / 2, w = s(1 + t), x = Math.sign(a[6] - a[9]) * s(1 + a[0] - a[5] - a[10]), y = Math.sign(a[8] - a[2]) * s(1 - a[0] + a[5] - a[10]), z = Math.sign(a[1] - a[4]) * s(1 - a[0] - a[5] + a[10]), l = Math.hypot(x, y, z, w); node.setPosition(a[12] + by[0], a[13] + by[1], a[14] + by[2]); node.setRotation(x / l, y / l, z / l, w / l); },
        destroy() { node.destroy(); },
    };
}
/** A dead stick, bare and crooked, `long` (m), along z about its middle: what an eagle takes for its nest. -> { put([x, y, z], tip), destroy() } */
export function stick(scene, long = 1.1, r = 0.02) {
    const positions = [], colors = [], indices = [], mix = (a, b, t) => a + (b - a) * t;
    const limb = (line, n, m) => { const first = positions.length / 3; for (let j = 0; j <= n; j++) { const u = j / n, [x, y, z, w] = line(u); for (let i = 0; i < m; i++) { const t = i / m * 2 * Math.PI, k = fine([3 * Math.cos(t), 3 * Math.sin(t), 9 * z], 2), q = w * (j === 0 || j === n ? 0.01 : 1 + 0.16 * k); positions.push(x + q * Math.cos(t), y + q * Math.sin(t), z); const c = mix(0.6, 1.25, 0.5 + 0.5 * k); colors.push(0.17 * c, 0.14 * c, 0.11 * c, 1); } } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = first + j * m + i, b = first + j * m + (i + 1) % m; indices.push(a, b, a + m, b, b + m, a + m); } };
    const main = (u) => { const z = (u - 0.5) * long; return [0.03 * Math.sin(6 * u + 1) - 0.025, 0.022 * Math.sin(8 * u), z, r * mix(1.15, 0.6, u)]; };
    limb(main, 90, 18); for (const [u, x, y, l] of [[0.72, 0.5, 0.35, 0.24], [0.34, -0.6, 0.2, 0.17], [0.86, -0.45, -0.1, 0.14]]) { const o = main(u); limb((v) => [o[0] + x * l * v, o[1] + y * l * v + 0.02 * Math.sin(5 * v) * v, o[2] + l * v, o[3] * mix(0.6, 0.2, v)], 30, 10); }
    const P = new Float32Array(positions), I = new Uint32Array(indices), node = scene.createMesh({ data: new Mesh({ positions: P, normals: facing(P, I), indices: I, colors: new Float32Array(colors) }), roughness: 0.85, metallic: 0 });
    return { put([x, y, z], tip) { node.setPosition(x, y, z); node.setRotation(Math.sin(tip / 2), 0, 0, Math.cos(tip / 2)); }, destroy() { node.destroy(); } };
}
/** A torn crust of bread, `half` long each way along z: its rind brown and cracked, its crumb pale and full of holes. -> { put([x, y, z], yaw, tip), destroy() } */
export function crust(scene, half) {
    const n = 110, m = 80, positions = [], colors = [], indices = [], mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) {
        const u = j / n * 2 - 1, a = i / m * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), round = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 3.2)), lump = fine([2.2 * c, 2.2 * s, 2.6 * u + 3], 2), rind = step(-0.35, 0.1, s + 0.25 * lump), hole = Math.max(0, fine([9 * c + 4, 9 * s, 11 * u], 2) - 0.08) * (1 - rind), crack = rind * Math.max(0, 1 - Math.abs(fine([2.5 * c, 2.5 * s, 4 * u + 8], 2)) * 14);
        const q = round * (1 + 0.2 * lump - 1.1 * hole - 0.1 * crack); positions.push(0.05 * c * q, 0.032 * s * q + 0.012 * (1 - 2 * u * u) * 0.5, half * 1.12 * u * (1 + 0.06 * lump));
        const toast = 0.5 + 0.5 * fine([4 * c, 4 * s, 5 * u], 2), R = [mix(0.32, 0.13, toast), mix(0.155, 0.05, toast), mix(0.05, 0.016, toast)], C = [0.62, 0.48, 0.29].map((v) => v * (1 - 1.6 * hole)); for (let e = 0; e < 3; e++) colors.push(mix(C[e], mix(R[e], C[e] * 0.8, 0.7 * crack), rind)); colors.push(1);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; indices.push(a, b, a + m, b, b + m, a + m); }
    const P = new Float32Array(positions), I = new Uint32Array(indices), node = scene.createMesh({ data: new Mesh({ positions: P, normals: facing(P, I), indices: I, colors: new Float32Array(colors) }), roughness: 0.85, metallic: 0 });
    return { put([x, y, z], yaw, tip) { const a = Math.sin(yaw / 2), b = Math.cos(yaw / 2), c = Math.sin(tip / 2), d = Math.cos(tip / 2); node.setPosition(x, y, z); node.setRotation(b * c, a * d, -a * c, b * d); }, destroy() { node.destroy(); } };
}
/** A fallen trunk: { at: [x, y, z] of its middle, along: [x, z], r }. */
export function fallen(scene, { at, along, r }, long = 3.4) {
    const n = 260, m = 90, positions = [], colors = [], indices = [], mix = (a, b, t) => a + (b - a) * t;
    for (let j = 0; j <= n + 2; j++) {
        // (Its ends are broken off, not turned: their faces go in, splintered.)
        const end = j === 0 || j === n + 2, u = Math.max(0, Math.min(n, j - 1)) / n, x = (u - 0.45) * long, bend = 0.05 * Math.sin(1.4 * x), thick = r * mix(1.06, 0.82, u);
        for (let i = 0; i < m; i++) {
            const t = i / m * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), ridge = 1 - Math.abs(fine([2.6 * c + 4, 2.6 * s, 1.1 * x], 1.7)), small = fine([3 * c, 3 * s, 4.5 * x], 2.3), split = 0.05 * fine([4 * c, 4 * s, 9 + u], 3), q = end ? 0 : thick * (1 + 0.09 * (ridge - 0.6) + 0.03 * small), go = x + (u < 0.01 || u > 0.99 ? split * (end ? 0.3 : 1) : 0);
            positions.push(at[0] + along[0] * go - along[1] * (q * c + bend), at[1] + q * s, at[2] + along[1] * go + along[0] * (q * c + bend));
            const k = mix(0.45, 1.2, Math.max(0, Math.min(1, 1.4 * ridge - 0.5 + 0.25 * small))), moss = Math.max(0, Math.min(0.85, 1.5 * (s + 0.45 * small - 0.35))); colors.push(...(end ? [0.16, 0.115, 0.07] : [0.1, 0.078, 0.058].map((v, e) => mix(v * k, [0.045, 0.066, 0.016][e], moss))), 1);
        }
    }
    for (let j = 0; j < n + 2; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m, c = a + m, d = b + m; indices.push(a, c, b, b, c, d); }
    const P = new Float32Array(positions), I = new Uint32Array(indices), N = facing(P, I), k = 3 * (Math.round(n / 2) * m + Math.round(m / 4));
    if (N[k + 1] < 0) { for (let t = 0; t < I.length; t += 3) [I[t + 1], I[t + 2]] = [I[t + 2], I[t + 1]]; for (let i = 0; i < N.length; i++) N[i] = -N[i]; }
    return scene.createMesh({ data: new Mesh({ positions: P, normals: N, indices: I, colors: new Float32Array(colors) }), roughness: 0.92, metallic: 0 });
}
