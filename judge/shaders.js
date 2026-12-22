// Do the shaders still compile? With no GPU, in a second or two: before anybody else's picture finds out that one does not.   tools/shaders.sh [names]
//   bro-headless --no-gpu ... judge/shaders.js -- <home> <bro> <names with commas, or ->
// What every creature is drawn with (lib/look's hooks, over the plain skin) and every hook in viewer/ (what stages itself, and the places); with names, each named creature's own skin.bk under them.
import { skinOf } from "../lib/look/looks.js";
const fs = require('fs'), [HOME, BRO, names = '-'] = bro.app.argv, read = (f) => fs.readFileSync(f, 'utf8'), LOOK = `${HOME}/lib/look`, engine = {};
const gather = (dir) => { for (const f of fs.readdirSync(dir)) { const p = `${dir}/${f}`; if (fs.statSync(p).isDirectory()) gather(p); else if (f.endsWith('.bk')) engine[f.slice(0, -3)] = read(p); } }; gather(`${BRO}/src/scene/vulkan/shaders`);
let wrong = 0, count = 0;
// (SCENE_DEBUG(x) is a switch that the engine sets as it builds a scene's shaders.)
function check(title, file, modules) {
    count++; const source = read(file).replace(/SCENE_DEBUG\(\w+\)/g, 'false');
    try { bro.kernel.compile(source, { file: title, modules: { ...engine, ...modules } }); } catch (e) { wrong++; console.log(`SHADER ${title}: ${String(e.message ?? e).split('\n').slice(0, 6).join('\n    ')}`); }
}
const grain = read(`${LOOK}/skins/common.bk`), plain = read(`${LOOK}/skins/plain.bk`);
if (names === '-') { check('strand.bk', `${LOOK}/strand.bk`, { grain }); for (const h of ['furred.bk', 'lids.bk']) check(h, `${LOOK}/${h}`, { grain, skin: plain }); check('wing.bk', `${LOOK}/wing.bk`, { grain }); check('carry.bk', `${LOOK}/carry.bk`, {}); }
// (What stages itself, and the places: each hook in viewer/, with what it brings in from there.)
const OWN = {}; for (const f of fs.readdirSync(`${HOME}/viewer`)) if (f.endsWith('.bk')) OWN[f.slice(0, -3)] = read(`${HOME}/viewer/${f}`);
if (names === '-') for (const [k, text] of Object.entries(OWN)) if (/^module hook;/m.test(text)) check(`viewer/${k}.bk`, `${HOME}/viewer/${k}.bk`, { grain, ...Object.fromEntries([...text.matchAll(/^import (\w+);/gm)].filter(([, m]) => OWN[m] && !engine[m]).map(([, m]) => [m, OWN[m]])) });
for (const name of names === '-' ? [] : names.split(',')) { const own = skinOf(name); if (!own) { console.log(`SHADER ${name} has no skin.bk`); continue; } for (const h of ['furred.bk', 'lids.bk']) check(`${name}'s skin.bk in ${h}`, `${LOOK}/${h}`, { grain, skin: read(own) }); }
console.log(`SHADERS ${count} looked at, ${wrong ? `${wrong} do not compile` : 'all compile'}`);
