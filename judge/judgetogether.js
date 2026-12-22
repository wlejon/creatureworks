// Do two creatures of one act go through each other? Every act that has several, each two of them, placed as creature.jsonc has them (a file, a rider, a mother and her young).  tools/through.sh
//   judge/judgetogether.js <home> <acts or creatures with commas, or -> [moments a second]          (as judgethrough.js: told, and kept in film/through/<first act>+.json, with who is where, for tools/worst.sh)
// What touches is not told, only what is in the other by more than a skin's thickness: a foot stood on a back presses in a little. Wings and what is staged by a show.js are not asked.
import { skin, between, gathered } from './through.js'; import { manifests } from '../lib/creatures.js'; import { riding, standing } from '../viewer/ride.js'; import { footed } from '../viewer/footing.js';
const fs = require('fs'), [home, list = '-', often = '10'] = (globalThis.scriptArgs ?? bro.app.argv), wanted = list === '-' ? null : list.split(','), skins = new Map(), cm = (v) => (100 * v).toFixed(1), kept = (act) => fs.existsSync(`${home}/viewer/gone/${act}.json`) && fs.existsSync(`${home}/viewer/worn/${act.split('_')[0]}.json`);
const read = (p) => { const r = fs.readFileSync(p); return new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)); }, worn = (who) => { if (!skins.has(who)) skins.set(who, skin(home, who)); return skins.get(who); };
fs.mkdirSync(`${home}/film/through`, { recursive: true }); const done = new Set();
for (const m of manifests()) for (const [, cast, said = {}] of Object.values(m.shows ?? {})) {
    if (!Array.isArray(cast) || cast.length < 2 || done.has(cast.join()) || (wanted && !cast.some((c) => wanted.includes(c) || wanted.includes(c.split('_')[0])))) continue; done.add(cast.join());
    const name = `${cast[0]}+`, say = (s) => console.log(`THROUGH ${name}: ${s}`), gone = cast.filter((c) => !kept(c)); if (gone.length) { say(`not judged: ${gone.join(', ')}: act or skin not kept`); continue; }
    const seats = [said.rides ?? said.stands].flat(), began = Date.now(), all = cast.map((act) => { const G = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${act}.json`, 'utf8')), T = worn(act.split('_')[0]); return { act, G, T, A: read(`${home}/viewer/gone/${act}.bin`), nb: G.names.length, on: T.lay(), rest: JSON.parse(fs.readFileSync(`${home}/viewer/worn/${act.split('_')[0]}.json`, 'utf8')).bones }; });
    const now = (K, t) => { const k = Math.max(0, Math.min(K.G.steps - 1, Math.round(t * K.G.rate))), b = K.A.subarray(K.G.wide * k, K.G.wide * (k + 1)), o = 16 * K.nb + K.G.legs; return { b, by: [b[o], 0, b[o + 2]] }; };
    const carried = (bone) => { const K = all[0], i = 16 * K.G.names.indexOf(bone), rest = K.rest[i / 16][1]; return (t, p, way) => { const { b, by } = now(K, t), go = (v) => [0, 1, 2].map((e) => b[i + e] * v[0] + b[i + 4 + e] * v[1] + b[i + 8 + e] * v[2]); return { at: go(p.map((v, e) => v - rest[e])).map((v, e) => v + b[i + 12 + e] + by[e]), way: way && go(way) }; }; };
    const time = Math.min(...all.map((K) => K.G.time)); all.forEach((K, i) => { const seat = i ? seats[i - 1] : null; K.size = seat?.scale ?? 1; K.go = !seat ? null : said.rides ? footed(home, riding({ time: all[0].G.time, carried }, seat), cast[0], K.act) : standing(seat); });
    const S = Math.floor(time * Number(often)), when = (s) => s / Number(often), title = (i) => (cast.filter((c) => c.split('_')[0] === cast[i].split('_')[0]).length > 1 ? `${cast[i].split('_')[0]} ${i + 1}` : cast[i].split('_')[0]);
    const twos = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) twos.push([i, j, between(all[i].T, all[j].T, [all[i].size, all[j].size])]);
    const found = gathered((s) => {
        for (const K of all) { let { b, by } = now(K, when(s)); if (K.go?.stand) { b = b.slice(); K.go.stand(when(s), b); } /* (its feet as they are set on what bears it) */ const r = K.go?.(when(s)), at = (p) => (r ? r.at(p) : p), o = at(by), way = (v) => at(by.map((c, e) => c + v[e])).map((c, e) => c - o[e]); K.on.put(b, K.G.names, { o, x: way([1, 0, 0]), y: way([0, 1, 0]), z: way([0, 0, 1]) }); }
        return twos.flatMap(([i, j, look]) => look(all[i].on, all[j].on, title(i), title(j)));
    }, S, when);
    fs.writeFileSync(`${home}/film/through/${name}.json`, JSON.stringify({ who: cast[0].split('_')[0], tall: Math.min(...all.map((K) => K.T.tall * K.size)), cast, said: { rides: said.rides, stands: said.stands }, found }));
    for (const h of found) say(`${h.a} in ${h.b} ${cm(h.deep)} cm deep over ${(1e4 * h.wide).toFixed(0)} cm2 at ${h.t.toFixed(2)} (${h.from.toFixed(2)} to ${h.to.toFixed(2)}; ${(100 * h.share).toFixed(0)}% of it all)`);
    say(`${found.length ? `${found.length} found` : 'none'} between ${cast.length} (${S} moments; ${Date.now() - began} ms)`);
}
