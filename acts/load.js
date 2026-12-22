// A creature's own acts, loaded from its folder when first asked for: creatures/<name>/acts.js.
// That file exports one table per kind of act, each { act name: what it is }:
//   SCORES    scores for act.js, one thought after another (`creature` is the folder's unless it says)
//   COURSES   courses for course.js: (body, change) => plan
//   SPECS     gaits for gait.js, each shown as a stride (judge/go.js)
//   UPRIGHTS  SWUM  SWUNG  REEFS  DUETS   the other kinds, each named as the table of that kind in acts/
// own(creature, file) loads any other file of its folder the same way: sounds.js (sound/heard.js) is read so.
// An act's name begins with its creature's: hind_flight is the hind's, dragon_pips_wake dragon_pips's.
//   whoActs(name) -> the creature an act is of           ownActs(creature) -> its acts.js, or {}
//   ownAct(kind, name) -> the entry for act `name` in its creature's table `kind`, or undefined
//   ownScore(name) -> its score, of whatever kind (what sound and the judges read of it)
//   ownCourse(name) -> what course.js makes its motion from: its course, or its score acted
// (Paths with two ${}: such an import() is answered when it is called, so ten thousand creatures' acts
// are not all compiled into every tool that might play one.)
import { act } from "../motion/act.js";
const fs = require('fs');
const HOME = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, '');
const KINDS = ['SCORES', 'UPRIGHTS', 'SWUM', 'SWUNG', 'REEFS', 'DUETS'];

/** The creature act `name` is of: the longest _-prefix of its name that is a creature's folder. */
export function whoActs(name) {
    const parts = name.split('+')[0].split('_');
    for (let k = parts.length; k > 0; k--) { const n = parts.slice(0, k).join('_'); if (fs.existsSync(`${HOME}/creatures/${n}/creature.jsonc`)) return n; }
    return parts[0];
}
/** Creature `creature`'s acts.js (each of its tables), or {} if it has none. */
export const ownActs = (creature) => own(creature, 'acts.js');
/** A module of creature `name`'s folder (acts.js, sounds.js), or {} if it has none. */
export const own = async (name, file) => (fs.existsSync(`${HOME}/creatures/${name}/${file}`) ? import(`../creatures/${name}/${file}`) : {});
/** The entry for act `name` in its creature's table `kind`, with that creature as its own unless it says otherwise. */
export async function ownAct(kind, name) {
    const creature = whoActs(name), it = (await ownActs(creature))[kind]?.[name];
    return it && typeof it === 'object' ? { creature, ...it } : it;
}
/** Act `name`'s score, of whichever kind its creature keeps it as. */
export async function ownScore(name) {
    for (const kind of KINDS) { const it = await ownAct(kind, name); if (it) return it; }
}
/** A score made into a course: what act.js makes of it, with `change` (what a judge tries) laid over it. */
export const acted = (score) => (body, change = {}) => act(body, { ...score, ...change.score, how: { ...score.how, ...change.score?.how }, parts: { ...score.parts, ...change.score?.parts } });
/** What course.js makes act `name`'s motion from: its creature's course for it, or its score, acted. */
export async function ownCourse(name) {
    const course = await ownAct('COURSES', name); if (course) return course;
    const score = await ownAct('SCORES', name) ?? await ownAct('DUETS', name);   // (a duet's body is a score like any other: its heads are judge/judgenecks.js's)
    if (score) return acted(score);
}
