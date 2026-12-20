// How one limb of a kept act goes, moment by moment, in numbers: for when a judge says that it flops, folds or snaps and a still shows nothing.
//   . tools/env.sh; cpu 60 judge/limbs.js $H <act> <leg, 0..> <from s> <to s> [moments a second: 30]
// A line for each joint: how far it is bent (degrees; a straight limb is 0), how far its knee is swung from under its hip (along the world's z: as it turns about, this does), then how high its foot is (cm). What turns back on itself from one number to the next is a shake; what goes through one swing is a step.
const fs = require('fs'), [home, name, leg = '0', from = '0', to = '2', often = '30'] = bro.app.argv, G = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')), raw = fs.readFileSync(`${home}/viewer/gone/${name}.bin`), A = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), { wide, names, rate } = G;
const of = (n) => { const i = names.indexOf(n); if (i < 0) throw new Error(`${name} has no ${n}: ${names.join(' ')}`); return i; }, at = (s, b) => [12, 13, 14].map((e) => A[s * wide + 16 * b + e]), say = (s) => console.log(`COURSE ${s}`), DEG = 57.2958;
const bones = [0, 1, 2, 3].map((k) => of(`leg${leg}.${k}`)), bend = (a, b, c) => { const u = a.map((v, e) => b[e] - v), w = c.map((v, e) => v - b[e]); return DEG * Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (Math.hypot(...u) * Math.hypot(...w) || 1)))); };
const S = []; for (let t = +from; t <= +to && t < G.time; t += 1 / often) S.push(Math.min(G.steps - 1, Math.round(t * rate)));
const line = (what, f, d = 0) => say(`${what.padEnd(8)}${S.map((s) => f(bones.map((b) => at(s, b)), s).toFixed(d).padStart(4)).join('')}`);
say(`${name}, leg${leg}, ${from} to ${to} s, ${often} a second`); line('knee', ([h, k, w]) => bend(h, k, w)); line('hock', ([, k, w, f]) => bend(k, w, f));
line('swung', ([h, k]) => DEG * Math.atan2(k[2] - h[2], h[1] - k[1])); line('foot up', ([, , , f]) => 100 * f[1]);
