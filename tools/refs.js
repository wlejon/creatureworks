// Recordings to measure by, fetched to a folder outside every repo. They are never played by anything here, nor kept in git: only what is measured off them is.
//   node tools/refs.js hits [list]       The Greatest Hits (Owens and others, 2016): 977 takes of things struck and scraped with a drumstick, out of doors and in. Only their sound and what was
//                                        struck when is taken out of the 54 GB, each file by itself from within the zip.     (list: how much that is, and nothing fetched)
//   node tools/refs.js clips [list]      those of FSD50K (Fonseca and others, 2020) that are of what KINDS names, by their titles, tags and labels
//   node tools/refs.js kinds             how many there are of each
// Where: $SOUND_REFS, or D:/datasets/sound-refs.   index.json in each folder says what each is of, and whose.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = process.env.SOUND_REFS ?? 'D:/datasets/sound-refs', [what, how] = process.argv.slice(2), say = (s) => console.log(s);

/** Each job by turns, `many` at once. */
async function each(jobs, many, f) { let i = 0, done = 0, bad = 0; const t0 = Date.now(); await Promise.all(Array.from({ length: many }, async () => { while (i < jobs.length) { const j = jobs[i++]; try { await f(j); } catch (e) { bad++; say(`FAIL ${j.name}: ${e.message}`); } if (++done % 200 === 0) say(`${done} of ${jobs.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s`); } })); say(`${done - bad} fetched, ${bad} not`); }
async function got(url, headers = {}) { for (let k = 0; ; k++) { try { const r = await fetch(url, { headers, signal: AbortSignal.timeout(120000) }); if (!r.ok) throw new Error(`${r.status}`); return Buffer.from(await r.arrayBuffer()); } catch (e) { if (k === 3) throw e; await new Promise((f) => setTimeout(f, 1500 * (k + 1))); } } }
const put = (to, b) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(`${to}.part`, b); fs.renameSync(`${to}.part`, to); };

// ── The Greatest Hits: files out of a zip that stays where it is ─────────────
const HITS = 'https://web.eecs.umich.edu/~ahowens/vis/vis-data.zip';
/** What is in a zip over the net: [{ name, at, packed, size, method }]. */
async function listed(url) {
    const all = +(await fetch(url, { method: 'HEAD' })).headers.get('content-length'), part = (a, b) => got(url, { Range: `bytes=${a}-${b - 1}` }), end = await part(all - 200, all), at = end.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
    let long = end.readUInt32LE(at + 12), from = end.readUInt32LE(at + 16); if (from === 0xffffffff) { const z = end.lastIndexOf(Buffer.from('PK\x06\x06', 'latin1')); long = Number(end.readBigUInt64LE(z + 40)); from = Number(end.readBigUInt64LE(z + 48)); }
    const d = await part(from, from + long), out = []; for (let o = 0; o + 46 <= d.length && d.readUInt32LE(o) === 0x02014b50;) {
        const n = d.readUInt16LE(o + 28), x = d.readUInt16LE(o + 30), c = d.readUInt16LE(o + 32), e = { method: d.readUInt16LE(o + 10), packed: d.readUInt32LE(o + 20), size: d.readUInt32LE(o + 24), at: d.readUInt32LE(o + 42), name: d.toString('latin1', o + 46, o + 46 + n) };
        for (let p = o + 46 + n, stop = p + x; p < stop;) { const id = d.readUInt16LE(p), l = d.readUInt16LE(p + 2); let q = p + 4; if (id === 1) for (const k of ['size', 'packed', 'at']) if (e[k] === 0xffffffff) { e[k] = Number(d.readBigUInt64LE(q)); q += 8; } p += 4 + l; }
        out.push(e); o += 46 + n + x + c;
    } return out;
}
async function hits() {
    const all = (await listed(HITS)).filter((e) => /(_mic\.wav|_times\.txt|train\.txt|test\.txt)$/.test(e.name)), sum = all.reduce((s, e) => s + e.packed, 0); say(`${all.length} files, ${(sum / 1e9).toFixed(2)} GB`); if (how === 'list') return;
    const to = (e) => `${ROOT}/greatest-hits/${path.basename(e.name)}`, left = all.filter((e) => !fs.existsSync(to(e))); say(`${left.length} to fetch`);
    await each(left, 6, async (e) => { const b = await got(HITS, { Range: `bytes=${e.at}-${e.at + 30 + 400 + e.packed - 1}` }), from = 30 + b.readUInt16LE(26) + b.readUInt16LE(28), raw = b.subarray(from, from + e.packed), out = e.method === 8 ? zlib.inflateRawSync(raw) : raw; if (out.length !== e.size) throw new Error(`${out.length} of ${e.size}`); put(to(e), out); });
}

// ── FSD50K: the clips that are of something we have to make ──────────────────
/** What each kind is known by: `is` in its title or tags; `label` one of its labels; `not` anywhere. */
const KINDS = {
    'steps snow': { is: /\bsnow/i, label: /footsteps|Crushing|Run/ }, 'steps leaves': { is: /\bleaves|leaf|undergrowth|forest floor/i, label: /footsteps|Crumpling|Run|Crushing/ }, 'steps gravel': { is: /gravel|pebble|shingle/i, label: /footsteps|Crushing|Run/ }, 'steps grass': { is: /\bgrass/i, label: /footsteps|Run/ },
    'steps sand': { is: /\bsand/i, label: /footsteps|Run|Crushing/ }, 'steps mud': { is: /\bmud/i, label: /footsteps|Run|Splash/ }, 'steps stone': { is: /\bstone|concrete|rock|pavement|tile/i, label: /footsteps|Run/ }, 'steps water': { is: /water|puddle|wading/i, label: /footsteps/ },
    // (There are next to none here of skating, nor of a sail or a flag: nothing is fitted to these two.)
    ice: { is: /\bice.{0,12}(crack|chip|break|saw|stream|lake)|(crack|chip|break|steps|digg?|running|walking).{0,14}\bice\b|frozen lake/i, not: /ice.?cream|cubes?|tray|blend|freezer|voice|drink/i }, cloth: { is: /\bflags?\b|\bsails?\b|flapping.{0,8}(cloth|fabric|tarp|canvas)|(cloth|fabric|tarp|canvas|curtain).{0,10}(flap|flutter|blow)/i, not: /rain|pole|zip|music|voice|bird|wing/i },
    wings: { is: /wing.?s?.?(beat|flap|flutter)|(bird|pigeon|dove|duck|swan|goose|magpie|crow).?s?.{0,10}(wing|flap|flutter)|(flap|flutter).{0,14}(wing|bird|pigeon)|aleteo/i, not: /cloth|flag|voice|vocal|music|drum|synth|buffalo/i },
    'wind in trees': { is: /tree|leaves|forest|rustl/i, label: /(^|,)Wind(,|$)/ }, wind: { label: /(^|,)Wind(,|$)/ }, whoosh: { label: /Whoosh/ }, fire: { label: /(^|,)(Fire|Crackle)(,|$)/ }, rain: { label: /(^|,)(Rain|Raindrop)(,|$)/ }, waves: { label: /Waves_and_surf|Ocean/ },
    stream: { label: /(^|,)(Stream|Trickle)/ }, splash: { label: /Splash/ }, bubbles: { is: /bubbl|underwater|hydrophone/i }, digging: { is: /\bdig|shovel|soil|\bdirt\b|\bearth\b|spade/i, not: /earthquake|digit/i }, scrape: { is: /scrap|scratch|drag|slid(e|ing)/i, label: /./, not: /vinyl|\bdj\b|guitar|violin|record|music/i }, stones: { is: /\bstones?\b|\brocks?\b|boulder/i, not: /rock.?(music|guitar|drum|band|beat|kick|snare)|rolling stones/i },
};
const NEVER = /Music|instrument|Speech|speaking|singing|Vehicle|Engine|Alarm|Telephone/i;
function chosen() {
    const out = []; for (const set of ['dev', 'eval']) {
        const info = JSON.parse(fs.readFileSync(`${ROOT}/fsd50k/metadata/${set}.json`, 'utf8')), rows = fs.readFileSync(`${ROOT}/fsd50k/labels/${set}.csv`, 'utf8').trim().split('\n').slice(1);
        for (const r of rows) { const m = /^(\d+),"?([^"]*?)"?,"?\/m/.exec(r) ?? /^(\d+),"?([^"]*)"?/.exec(r), id = m[1], labels = m[2], a = info[id]; if (!a || NEVER.test(labels)) continue; const said = `${a.title} ${a.tags.join(' ')}`, kinds = Object.entries(KINDS).filter(([, k]) => (!k.is || k.is.test(said)) && (!k.label || k.label.test(labels)) && !(k.not?.test(said))).map(([n]) => n); if (kinds.length) out.push({ id, set, kinds, labels, title: a.title, tags: a.tags, by: a.uploader, license: a.license }); }
    } return out;
}
const counts = (all) => { for (const k of Object.keys(KINDS)) say(`${k.padEnd(16)} ${all.filter((c) => c.kinds.includes(k)).length}`); say(`${all.length} clips`); };
async function clips() {
    const all = chosen(); counts(all); if (how === 'list') return; put(`${ROOT}/fsd50k/index.json`, JSON.stringify(all, null, 1)); const to = (c) => `${ROOT}/fsd50k/clips/${c.id}.wav`;
    await each(all.filter((c) => !fs.existsSync(to(c))).map((c) => ({ ...c, name: c.id })), 8, async (c) => put(to(c), await got(`https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/${c.set}/${c.id}.wav`)));
}

if (what === 'hits') hits(); else if (what === 'clips') clips(); else if (what === 'kinds') counts(chosen()); else say('hits, clips or kinds');
