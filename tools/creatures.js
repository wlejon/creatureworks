// Every creature's folder, checked: what it says of itself is whole and of the right shapes, and the files
// beside it are what they should be. A folder that fails is told of, with why; nothing else is touched.
//   tools/creatures.sh [name...]
import { CREATURES, jsonc, names } from "../lib/creatures.js";
import { own, ownActs, whoActs } from "../acts/load.js";
import { FAMILIES, lineage } from "../lib/families.js";
import { FEET, WINGS } from "../lib/sound/heard.js"; import { WORN } from "../lib/sound/known.js";
const fs = require('fs'), asked = bro.app.argv.filter((a) => !a.includes('/') && !a.includes('\\')), say = (s) => console.log(`CREATURES ${s}`);

/** What may be in a folder, and what each is. */
export const FILES = {
    'creature.jsonc': 'what it is (JSON with // comments): read by the library and every tool',
    'body.js': 'its body: export make(cell, real) -> the body made of its bones and parts',
    'coat.js': 'what it is covered in: export coat { at(place, normal, on) -> [r, g, b, hair], hair?, rough? }',
    'groom.js': 'how its strands lie, if they are its own: export groom(place, normal, bone) -> how long, which way, what colour',
    'acts.js': 'what it does: one table for each kind of act it has, { act name: ... } (acts/load.js)',
    'sounds.js': 'what only it makes: SOUNDS, ACTS, also, stepped (sound/heard.js)',
    'skin.bk': 'the skin program its worn skin is drawn with (furred.bk calls it)',
    'hide.js': 'what grows on its skin, piece by piece (bodies/hide.js)',
    'look.js': 'it drawn, if it is drawn its own way: export <name>(scene, opts) -> { nodes, count, pose(M), destroy() }',
    'motion.js': 'its act, worked out whole: export bake() -> its bones at every frame',
    'place.js': 'where it is, and its light: export place(scene, opts) -> { ..., destroy() }',
    'show.js': 'it all put together: export stage(scene, opts) -> { time, film, draw(t), eye(t, camera), middle(t), wide, count, destroy() }',
    'views.js': 'the sides still.sh sees it from',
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
/** What sounds.js may export, and what each is (sound/heard.js). */
export const SOUND_EXPORTS = {
    SOUNDS: [(v) => isObj(v) && Object.values(v).every((f) => typeof f === 'function'), '{ act: (time, kit) => sounds }, the whole of an act, written'],
    VOICES: [(v) => isObj(v) && Object.values(v).every((f) => typeof f === 'function'), '{ act: (time, kit) => sounds }, what comes out of the creature itself; what it touches is read off its motion'],
    WIND: [(v) => isObj(v) && Object.values(v).every((f) => typeof f === 'function'), '{ act: (t) => m/s }, the wind of an act that has one of its own'],
    ACTS: [(v) => isObj(v) && Object.values(v).every(isObj),'{ act: { ...sound } }, how it is heard in that act'],
    also: [(v) => typeof v === 'function', '(act, kit) => sounds heard besides what it is given'],
    stepped: [(v) => typeof v === 'function', '(act, step, i) => each footfall as it is to be heard instead'],
};
/** What creature.jsonc may say, and the shape of each. */
const isNum = (v) => typeof v === 'number' && Number.isFinite(v), isStr = (v) => typeof v === 'string' && v.length > 0, isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
/** What is wrong with a `sound` (creature.jsonc's, or an act's). */
function soundWrong(s) {
    const wrong = [], is = { weight: (v) => isNum(v) && v >= 0 && v <= 1, heavy: (v) => isNum(v) && v > 0, real: (v) => isNum(v) && v > 0, wears: (v) => v === null || (isObj(v) && !!WORN[v.of] && (v.size === undefined || isNum(v.size))), small: (v) => typeof v === 'boolean', quiet: (v) => typeof v === 'boolean', hum: (v) => isObj(v) && v.gain === undefined, throat: (v) => v === null || (isObj(v) && isNum(v.f)),
        feet: (v) => v === null || (isObj(v) && (v.foot === undefined || FEET.includes(v.foot)) && ['weight', 'loud', 'soft'].every((k) => v[k] === undefined || isNum(v[k]))),
        wings: (v) => v === null || (isObj(v) && (v.kind === undefined || WINGS.includes(v.kind)) && ['size', 'loud'].every((k) => v[k] === undefined || isNum(v[k]))) };
    for (const [k, v] of Object.entries(s)) if (!is[k]) wrong.push(`sound says ${k}, which is not one of ${Object.keys(is).join(', ')}`); else if (!is[k](v)) wrong.push(`sound's ${k} is not as lib/families.js says`);
    return wrong;
}
/** What is wrong with a `looks` (creature.jsonc's, or a family's). */
function looksWrong(l) {
    const wrong = [], rgb = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => isNum(x) && x >= 0 && x <= 1), frac = (v) => isNum(v) && v >= 0 && v <= 1;
    const is = { back: rgb, side: rgb, belly: rgb, flecks: rgb, feet: rgb, counter: frac, fleck: frac, rough: frac, grain: (v) => isNum(v) && v > 0, feetOn: (v) => { try { return isStr(v) && !!new RegExp(v); } catch { return false; } },
        marks: (v) => v === null || (isObj(v) && ['spots', 'stripes'].includes(v.kind) && rgb(v.c) && isNum(v.size) && (v.much === undefined || frac(v.much))), hair: (v) => v === null || isObj(v) };
    for (const [k, v] of Object.entries(l)) {
        if (k === 'kin') { if (v !== null && !(isStr(v) && fs.existsSync(`${CREATURES}/${v}/skin.bk`))) wrong.push(`looks' kin ${v} has no skin.bk`); }
        else if (k === 'coat') { if (!isObj(v)) wrong.push('looks\' coat is not { ... }'); else for (const [c, x] of Object.entries(v)) if (!is[c]) wrong.push(`looks' coat says ${c}, which is not one of ${Object.keys(is).join(', ')}`); else if (!is[c](x)) wrong.push(`looks' coat's ${c} is not as lib/families.js says`); }
        else wrong.push(`looks says ${k}, which is not kin or coat`);
    }
    return wrong;
}
export const FIELDS = {
    title: [isStr, 'its name, as people say it'],
    group: [isStr, 'the viewer group it is listed under'],
    order: [isNum, 'where in its group it comes'],
    kin: [(v) => isStr(v) && fs.existsSync(`${CREATURES}/${v}/skin.bk`), 'the creature whose skin.bk its skin is drawn with, if not its own'],
    family: [(v) => isStr(v) && !!FAMILIES[v], `the family it is taken to be of where it says nothing (lib/families.js): ${Object.keys(FAMILIES).join(', ')}`],
    looks: [(v) => isObj(v) && looksWrong(v).length === 0, 'how it looks where it has no coat.js or skin.bk (lib/families.js says what may be in it): { kin, coat }'],
    sound: [(v) => isObj(v) && soundWrong(v).length === 0, 'how it is heard (lib/families.js says what may be in it): { weight, feet, wings, hum, small, quiet, throat }'],
    says: [isStr, 'a sentence of what it is'],
    skins: [(v) => isObj(v) && Object.values(v).every((e) => Number.isInteger(e) && e > 0), '{ skin: edition } of the skins it wears'],
    game: [(v) => isObj(v) && isStr(v.says) && isStr(v.goes) && Array.isArray(v.skins) && isNum(v.high) && isNum(v.weight), 'what the library is told: { says, goes, skins: [[skin, out to m]...], high, weight, ... }'],
    rate: [(v) => Array.isArray(v) && v.length === 4 && v.every(isNum), '[breaths a second, how deep, blinks a second, how restless its eyes are]'],
    lids: [(v) => v === false || (isObj(v) && Object.values(v).every(isNum)), 'how its eyelids lie: { up, down, wide, slant, out } in radii of its eye (lib/look/lids.js), or false: it has none, or its body.js made its own'],
    glow: [isNum, 'how strongly the sun behind it comes through the hair at its edge, and through what its skin.bk says is thin (backlit.bk)'],
    heavy: [isNum, 'how tall the viewer grass is beside it (1 as tall as it is)'],
    breath: [(v) => isObj(v) && isStr(v.bone), 'what fire it breathes: { bone, at, way, kindles, how }'],
    how: [isObj, 'how it carries itself in act.js: its feet, weight and parts'],
    poses: [(v) => isObj(v) && Object.values(v).every(isObj), '{ pose: { bone: [x, y, z] } }, how it is held where it is only looked at'],
    who: [(v) => Array.isArray(v) && v.length === 2 && v.every(isStr), '[what it is, what must be seen of it], in words'],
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
    if (m.sound) for (const w of soundWrong(m.sound)) wrong.push(`creature.jsonc's ${w}`);
    if (m.looks) for (const w of looksWrong(m.looks)) wrong.push(`creature.jsonc's ${w}`);
    if (fs.existsSync(`${dir}/sounds.js`)) {
        try {
            const mod = await own(name, 'sounds.js');
            for (const [k, v] of Object.entries(mod)) if (!SOUND_EXPORTS[k]) wrong.push(`sounds.js exports ${k}, which is not one of ${Object.keys(SOUND_EXPORTS).join(', ')}`); else if (!SOUND_EXPORTS[k][0](v)) wrong.push(`sounds.js's ${k} is not ${SOUND_EXPORTS[k][1]}`);
            for (const [act, s] of Object.entries(mod.ACTS ?? {})) for (const w of soundWrong(s)) wrong.push(`sounds.js's ACTS.${act}: ${w}`);
        } catch (e) { wrong.push(`sounds.js: ${e.message}`); }
    }
    return wrong;
}

const all = names(), which = asked.length ? asked : all;
let bad = 0;
// (The families themselves: each of one above it that there is, and what each says of sound as a creature's would be.)
for (const [f, F] of Object.entries(FAMILIES)) { const wrong = []; try { lineage(f); } catch (e) { wrong.push(e.message); } if (F.sound) wrong.push(...soundWrong(F.sound)); if (F.looks) wrong.push(...looksWrong(F.looks)); if (wrong.length) { bad++; for (const w of wrong) say(`family ${f}: ${w}`); } }
for (const n of which) {
    if (!all.includes(n)) { say(`${n}: there is no such creature`); bad++; continue; }
    const wrong = await check(n);
    if (wrong.length) { bad++; for (const w of wrong) say(`${n}: ${w}`); }
}
say(bad ? `${bad} of ${which.length} FAILED` : `${which.length} creatures: ALL PASSED`);
