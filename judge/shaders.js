// Do the shaders still compile? With no GPU, in a second or two: before anybody else's picture finds out that one does not.   tools/shaders.sh [names]
//   bro-headless --no-gpu ... judge/shaders.js -- <home> <bro> <names with commas, or ->
// What every creature is drawn with (lib/look's hooks, over the plain skin) and every hook in viewer/ (what stages itself, and the places); with names, each named creature's own skin.bk under them.
import { skinOf } from "../lib/look/looks.js";
const fs = require('fs'), [HOME, BRO, names = '-'] = bro.app.argv, read = (f) => fs.readFileSync(f, 'utf8'), LOOK = `${HOME}/lib/look`, engine = {};
const gather = (dir) => { for (const f of fs.readdirSync(dir)) { const p = `${dir}/${f}`; if (fs.statSync(p).isDirectory()) gather(p); else if (f.endsWith('.bk')) engine[f.slice(0, -3)] = read(p); } }; gather(`${BRO}/src/scene/vulkan/shaders`);
let wrong = 0, count = 0, partly = 0;
// (SCENE_DEBUG(x) is a switch that the engine sets as it builds a scene's shaders.)
function check(title, file, modules, text) {
    count++; const source = (text ?? read(file)).replace(/SCENE_DEBUG\(\w+\)/g, 'false');
    try { bro.kernel.compile(source, { file: title, modules: { ...engine, ...modules } }); } catch (e) { wrong++; console.log(`SHADER ${title}: ${String(e.message ?? e).split('\n').slice(0, 6).join('\n    ')}`); }
}
const grain = read(`${LOOK}/skins/common.bk`), plain = read(`${LOOK}/skins/plain.bk`);
if (names === '-') { const hang = read(`${LOOK}/hang.bk`); check('strand.bk', `${LOOK}/strand.bk`, { grain, hang }); check('hung.bk', `${LOOK}/hung.bk`, { hang }); for (const h of ['furred.bk', 'lids.bk']) check(h, `${LOOK}/${h}`, { grain, skin: plain }); check('wing.bk', `${LOOK}/wing.bk`, { grain }); check('carry.bk', `${LOOK}/carry.bk`, {}); check('lidded.bk', `${LOOK}/lidded.bk`, {}); }
// (What stages itself, and the places: each hook in viewer/, with what it brings in from there.)
const OWN = {}; for (const f of fs.readdirSync(`${HOME}/viewer`)) if (f.endsWith('.bk')) OWN[f.slice(0, -3)] = read(`${HOME}/viewer/${f}`);
if (names === '-') for (const [k, text] of Object.entries(OWN)) if (/^module hook;/m.test(text)) check(`viewer/${k}.bk`, `${HOME}/viewer/${k}.bk`, { grain, ...Object.fromEntries([...text.matchAll(/^import (\w+);/gm)].filter(([, m]) => OWN[m] && !engine[m]).map(([, m]) => [m, OWN[m]])) });
/** What one that is drawn its own way gives its scene to draw it with (its hooks are words in its look.js, place.js and show.js): it is set up in a scene that is none, and each is taken as it is given. */
async function given(name) {
    const seen = new Map(), blank = () => new Proxy({ visible: true }, { get: (t, k) => t[k] ?? (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? [][k].bind([]) : k === 'then' ? undefined : k === 'setShader' ? (s) => { if (s?.module) seen.set(s.file ?? `one of ${seen.size}`, s); return blank(); } : () => blank()), set: (t, k, v) => { t[k] = v; return true; } });
    const { createBuffer } = bro.kernel, has = (f) => fs.existsSync(`${HOME}/creatures/${name}/${f}.js`); bro.kernel.createBuffer = blank; let failed = null;
    try { if (has('show')) (await import(`../creatures/${name}/${'show'}.js`)).stage(blank(), {}); else { const look = await import(`../creatures/${name}/${'look'}.js`); (look[name] ?? look[`draw${name[0].toUpperCase()}${name.slice(1)}`])(blank()); } } catch (e) { failed = String(e.stack ?? e).split('\n').slice(0, 2).join(' '); } finally { bro.kernel.createBuffer = createBuffer; }
    return { seen, failed };
}
for (const name of names === '-' ? [] : names.split(',')) { const own = skinOf(name), itself = ['look', 'show'].some((f) => fs.existsSync(`${HOME}/creatures/${name}/${f}.js`)); if (!own && !itself) { wrong++; console.log(`SHADER FAIL ${name} has no skin.bk, look.js or show.js: nothing of it was looked at`); continue; } if (itself) {
    const { seen, failed } = await given(name); for (const [file, s] of seen) check(`${name}'s ${file}`, null, { grain, ...OWN, ...s.modules }, s.module);
    if (!seen.size) { wrong++; console.log(`SHADER FAIL ${name}: none of its own was looked at: ${failed ?? 'it gave none'}`); } else if (failed) { partly++; console.log(`SHADER ${name}: ${seen.size} of its own were looked at; NOT the rest, it could not be set up without a real scene: ${failed}`); } } if (own) for (const h of ['furred.bk', 'lids.bk']) check(`${name}'s skin.bk in ${h}`, `${LOOK}/${h}`, { grain, skin: read(own) }); }
console.log(`SHADERS ${count} looked at, ${wrong ? `${wrong} FAILED` : count ? 'all compile' : 'FAIL: none'}${partly ? `, and some of ${partly} NOT LOOKED AT` : ''}`);
