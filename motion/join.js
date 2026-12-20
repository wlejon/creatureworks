// Joins courses that were kept (judgecourse.js) end to end, each drawn over into the next while both are there, and the last into the first: one that goes on for ever.
//   bro-headless --no-gpu --grant files tests/_smoke_app motion/join.js -- <home> <out> <course>:<how long it and the next are both there, s>...
const fs = require('fs'), [HOME, to, ...list] = bro.app.argv, dir = `${HOME}/viewer/gone`, all = list.map((v) => { const [name, both] = v.split(':'), about = JSON.parse(fs.readFileSync(`${dir}/${name}.json`, 'utf8')), raw = fs.readFileSync(`${dir}/${name}.bin`); return { name, both: Number(both), about, a: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) }; });
const { rate, wide, names, legs } = all[0].about, way = 16 * names.length + legs, marks = {}; for (const c of all) if (c.about.wide !== wide || c.about.rate !== rate || c.about.names.join() !== names.join()) throw new Error(`${c.name} is of another kind`);
let start = 0; for (const c of all) { c.start = start; c.n = c.about.steps; for (const [k, t] of Object.entries(c.about.marks)) marks[k] = start / rate + t; c.over = Math.round(c.both * rate); start += c.n - c.over; }
const falls = all.flatMap((c) => (c.about.falls ?? []).filter((f) => f[0] >= 0.5 * c.both && f[0] < (c.n - 0.5 * c.over) / rate).map((f) => [c.start / rate + f[0], ...f.slice(1)]));
const steps = start + 1, out = new Float32Array(wide * steps), off = [];
for (let s = 0; s < steps; s++) {
    const here = all.flatMap((c) => [s - c.start, s - c.start + start].filter((i) => i >= 0 && i < c.n).map((i) => [c, i])), [c, i] = here[0], row = c.a.slice(wide * i, wide * (i + 1));
    // (Two are there: from the one that is ending to the one that begins.)
    const two = here.find(([d, j]) => (d !== c || j !== i) && Math.abs(i / c.n - j / d.n) > 0.3);
    if (two) {
        const [[p, a], [q, b]] = i / c.n > two[1] / two[0].n ? [here[0], two] : [two, here[0]], u = Math.max(0, Math.min(1, b / p.over)), k = u * u * (3 - 2 * u), A = p.a.subarray(wide * a, wide * (a + 1)), B = q.a.subarray(wide * b, wide * (b + 1)), turns = Math.round((A[way + 3] - B[way + 3]) / (2 * Math.PI)) * 2 * Math.PI;
        for (let e = 0; e < wide; e++) row[e] = A[e] + (B[e] + (e === way + 3 ? turns : 0) - A[e]) * k; off.push([Math.hypot(A[way] - B[way], A[way + 1] - B[way + 1], A[way + 2] - B[way + 2]), s / rate]);
    }
    out.set(row, wide * s);
}
let jerk = [0, 0]; for (let s = 2; s < steps - 2; s++) { const g = Math.hypot(...[0, 1, 2].map((k) => out[wide * (s + 2) + way + k] - 2 * out[wide * s + way + k] + out[wide * (s - 2) + way + k])) * (rate / 2) ** 2 / 9.81; if (g > jerk[0]) jerk = [g, s / rate]; }
fs.writeFileSync(`${dir}/${to}.bin`, new Uint8Array(out.buffer)); fs.writeFileSync(`${dir}/${to}.json`, JSON.stringify({ ...all[0].about, time: (steps - 1) / rate, steps, over: [], marks, falls }));
off.sort((a, b) => b[0] - a[0]); console.log(`JOIN ${to}: ${((steps - 1) / rate).toFixed(2)} s; where two are there they are ${(100 * (off[0]?.[0] ?? 0)).toFixed(1)} cm apart at most, at ${off[0]?.[1].toFixed(2)}; its middle is thrown ${jerk[0].toFixed(1)} g at most, at ${jerk[1].toFixed(2)}; marks ${JSON.stringify(marks)}`);
