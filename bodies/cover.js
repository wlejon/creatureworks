// A covered creature's skin, made and written where lib/look/covered.js finds it:  tools/cover.sh <creature> [level]
//   creatures/<name>/hide.js's make(level) gives { bones, skin, hide, tones, eyes, about }; level 0 is written as <name>, 1 as <name>_far, into viewer/worn/
import { HOME } from '../tools/home.js';
const fs = require('fs'), [name, level = '0'] = bro.app.argv, T0 = Date.now(), { make } = await import(`../creatures/${name}/${'hide'}.js`), it = make(+level), lists = {}, parts = []; let bytes = 0;
const put = (k, a) => { if (!a) return; lists[k] = [a.constructor.name, a.length]; parts.push([bytes, a]); bytes += a.byteLength; };
for (const [part, s] of [['skin', it.skin], ['hide', it.hide], ['eyes', it.eyes]]) for (const k of ['P', 'N', 'U', 'C', 'W', 'B', 'I']) put(part + k, s[k]); put('tones', it.tones);
const all = new Uint8Array(bytes), to = `${HOME}/viewer/worn/${name}${+level ? '_far' : ''}`; for (const [at, a] of parts) all.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), at);
fs.writeFileSync(`${to}.bin`, all); fs.writeFileSync(`${to}.json`, JSON.stringify({ covered: true, bones: it.bones, count: it.hide.count, ...it.about, lists }));
const kinds = {}; for (const g of it.hide.pieces) kinds[g.kind] = (kinds[g.kind] ?? 0) + 1;
console.log(`COVER ${to.split('/').pop()}: ${it.hide.count} pieces ${JSON.stringify(kinds)}, ${(it.hide.I.length / 3e3).toFixed(0)}k triangles, ${(bytes / 1e6).toFixed(1)} MB, ${Date.now() - T0} ms`);
