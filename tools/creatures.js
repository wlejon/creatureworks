// Every creature's folder, checked: what it says of itself is whole and of the right shapes, and the files
// beside it are what they should be. A folder that fails is told of, with why; nothing else is touched.
//   tools/creatures.sh [name...]
import { CREATURES, jsonc, names } from "../lib/creatures.js";
import { ownActs, whoActs } from "../acts/load.js";
const fs = require('fs'), asked = bro.app.argv.filter((a) => !a.includes('/') && !a.includes('\\')), say = (s) => console.log(`CREATURES ${s}`);

/** What may be in a folder, and what each is. */
export const FILES = {
    'creature.jsonc': 'what it is (JSON with // comments): read by the library and every tool',
    'body.js': 'its body: export make(cell, real) -> the body made of its bones and parts',
    'coat.js': 'what it is covered in: export coat { at(place, normal, on) -> [r, g, b, hair], hair?, rough? }',
    'acts.js': 'what it does: one table for each kind of act it has, { act name: ... } (acts/load.js)',
    'skin.bk': 'the skin program its worn skin is drawn with (furred.bk calls it)',
    'README.md': 'anything more to be said of it',
};
/** The tables acts.js may export, and what each act in it is. */
export const ACTS = {
    SCORES: 'a score for act.js (motion/act.js says its shape)',
    COURSES: 'a course for course.js: (body, change) => plan',
    SPECS: 'a gait for gait.js, shown as a stride (acts/specs.js says its shape)',
    UPRIGHTS: 'what one that stands up does (motion/upright.js)',
    SWUM: 'a swim (motion/swim.js)',
    SWUNG: 'what one that goes by its arms does (motion/hung.js)',
    REEFS: 'what one that is all arms does (motion/reach.js)',
    DUETS: 'what the heads of one that has more than one do (motion/yoke.js)',
};
/** What creature.jsonc may say, and the shape of each. */
const isNum = (v) => typeof v === 'number' && Number.isFinite(v), isStr = (v) => typeof v === 'string' && v.length > 0, isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
export const FIELDS = {
    title: [isStr, 'its name, as people say it'],
    group: [isStr, 'the viewer group it is listed under'],
    order: [isNum, 'where in its group it comes'],
    kin: [(v) => isStr(v) && fs.existsSync(`${CREATURES}/${v}/skin.bk`), 'the creature whose skin.bk its skin is drawn with, if not its own'],
    family: [isStr,'the family it is made from (bodies/families/)'],
    says: [isStr, 'a sentence of what it is'],
    skins: [(v) => isObj(v) && Object.values(v).every((e) => Number.isInteger(e) && e > 0), '{ skin: edition } of the skins it wears'],
    game: [(v) => isObj(v) && isStr(v.says) && isStr(v.goes) && Array.isArray(v.skins) && isNum(v.high) && isNum(v.weight), 'what the library is told: { says, goes, skins: [[skin, out to m]...], high, weight, ... }'],
    rate: [(v) => Array.isArray(v) && v.length === 4 && v.every(isNum), '[breaths a second, how deep, blinks a second, how restless its eyes are]'],
    throat: [(v) => isObj(v) && isNum(v.f), 'its voice (sound/mouths.js): { f, up, tract, vowel, ... }'],
    heavy: [isNum, 'how tall the viewer grass is beside it (1 as tall as it is)'],
    breath: [(v) => isObj(v) && isStr(v.bone), 'what fire it breathes: { bone, at, way, kindles, how }'],
    how: [isObj, 'how it carries itself in act.js: its feet, weight and parts'],
    poses: [(v) => isObj(v) && Object.values(v).every(isObj), '{ pose: { bone: [x, y, z] } } for the studio'],
    who: [(v) => Array.isArray(v) && v.length === 2 && v.every(isStr), '[what it is, what its blocked-in body has wrong]: for the image model'],
    like: [(v) => isStr(v) || isObj(v),'pictures of its own for the image model: a path, or { side, front, rear }'],
    shows: [(v) => isObj(v) && Object.values(v).every((s) => Array.isArray(s) && isStr(s[0]) && (isStr(s[1]) || (Array.isArray(s[1]) && s[1].every(isStr))) && (s[2] === undefined || isObj(s[2]))), "{ 'What it does': [kind, score or [scores], { where, light, from, ... }] } in the viewer"],
};

/** What is wrong with creature `name`'s folder: [] if nothing. */
export async function check(name) {
    const dir = `${CREATURES}/${name}`, wrong = [];
    if (!/^[a-z][a-z0-9_]*$/.test(name)) wrong.push('its folder\'s name is not lower case letters, figures and _');
    // (Other .js and .bk files are its own, for those to import.)
    for (const f of fs.readdirSync(dir)) if (!FILES[f] && !/^[a-z][a-z0-9_]*\.(js|bk)$/.test(f)) wrong.push(`${f} is not one of ${Object.keys(FILES).join(', ')}, nor a .js or .bk of its own`);
    let m;
    try { m = jsonc(fs.readFileSync(`${dir}/creature.jsonc`, 'utf8')); } catch (e) { return [...wrong, `creature.jsonc: ${e.message}`]; }
    for (const [k, v] of Object.entries(m)) {
        if (!FIELDS[k]) { wrong.push(`creature.jsonc says ${k}, which is not one of ${Object.keys(FIELDS).join(', ')}`); continue; }
        if (!FIELDS[k][0](v)) wrong.push(`creature.jsonc's ${k} is not ${FIELDS[k][1]}`);
    }
    if (m.shows && !(m.title && m.group)) wrong.push('it is shown, so it needs its title and group');
    if (m.game) for (const [s] of m.game.skins) if (m.skins?.[s] === undefined) wrong.push(`game.skins names ${s}, which is not in its skins`);
    // (A skin is found by its name alone, from its creature's folder: lib/skins.js skinFolder.)
    for (const s of Object.keys(m.skins ?? {})) if (s !== name && s.replace(/_[^_]+$/, '') !== name) wrong.push(`its skin ${s} is not named as it is, or that and _<one word>`);
    for (const [f, what] of [['body.js', 'make'], ['coat.js', 'coat']]) {
        if (!fs.existsSync(`${dir}/${f}`)) continue;
        try { const mod = await import(`../creatures/${name}/${f}`); if (!mod[what]) wrong.push(`${f} does not export ${what}`); } catch (e) { wrong.push(`${f}: ${e.message}`); }
    }
    if (fs.existsSync(`${dir}/acts.js`)) {
        try {
            const mod = await ownActs(name);
            for (const [k, table] of Object.entries(mod)) {
                if (!ACTS[k]) { wrong.push(`acts.js exports ${k}, which is not one of ${Object.keys(ACTS).join(', ')}`); continue; }
                if (!isObj(table)) { wrong.push(`acts.js's ${k} is not { act name: ${ACTS[k]} }`); continue; }
                for (const [act, it] of Object.entries(table)) {
                    if (whoActs(act) !== name) wrong.push(`acts.js's ${k}.${act} is not named for it (an act's name begins with its creature's: ${name}_...)`);
                    if (k === 'COURSES' ? typeof it !== 'function' : !isObj(it)) wrong.push(`acts.js's ${k}.${act} is not ${ACTS[k]}`);
                }
            }
        } catch (e) { wrong.push(`acts.js: ${e.message}`); }
    }
    return wrong;
}

const all = names(), which = asked.length ? asked : all;
let bad = 0;
for (const n of which) {
    if (!all.includes(n)) { say(`${n}: there is no such creature`); bad++; continue; }
    const wrong = await check(n);
    if (wrong.length) { bad++; for (const w of wrong) say(`${n}: ${w}`); }
}
say(bad ? `${bad} of ${which.length} FAILED` : `${which.length} creatures: ALL PASSED`);
