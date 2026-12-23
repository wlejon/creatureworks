// What a creature is heard to do in an act, as sounds (kit.js's) for the world to play (world.js). The world
// tells it only the ground it is on and whether there is any to stand on; it says what it does.
// What it is given, from how it is heard (lib/sound/heard.js's soundOf: its family's, its own, the act's) and
// from what its motion was seen to do: its feet where they came down, its wings, its breath and its voice,
// its lying down and rolling, its song; or, for those that only go, what that kind of going sounds like (goings.js).
// What only it makes is in its own folder, creatures/<name>/sounds.js, which may export any of:
//   SOUNDS  { act: (time, kit) => sounds }   the whole of what is heard of an act, written (kit.given() is what it would have been given)
//   VOICES  { act: (time, kit) => sounds }   what comes out of the creature itself in an act it stages: its breath, its voice. All it touches is read off its motion (touched.js)
//   ACTS    { act: { ...sound } }            how it is heard in that act, laid over how it is heard
//   also(act, kit) -> sounds                  heard besides what it is given, in each act of it
//   stepped(act, step, i) -> step             each footfall it is given, as it is to be heard instead
//   heardOf(name, { home, where, place, time, kind, marks, creature }) -> sounds
// (name: one act, or several heard together, joined by +; creature: the one the act is shown as, if its name does not begin with it.)
import { whoActs, ownScore, own } from "../acts/load.js";
import { WRITTEN } from "../acts/scores.js";
import { UPRIGHTS } from "../acts/uprights.js"; import { TEMPERS } from "../acts/tempers.js"; import { RESTS } from "../acts/rests.js"; import { SWUM } from "../acts/swims.js"; import { REEFS } from "../acts/reefs.js"; import { PLANTS } from "../acts/plants.js"; import { DUETS } from "../acts/duets.js"; import { DANCED } from "../acts/dances.js"; import { YAWNED } from "../acts/yawns.js"; import { SWUNG } from "../acts/swings.js"; import { DUELLED } from "../motion/duel.js";
import { spoken, trodden } from "./mouths.js";
import { borne } from "./borne.js";
import { beaten, flown, footed, hummed, kilos, touched } from "./touched.js";
import { handled } from "./handled.js"; import { opened } from "./winged.js";
import { swung } from "./hangs.js";
import { sung } from "../acts/croons.js"; import { laid } from "../motion/rolling.js"; import { HOW } from "../motion/act.js";
import { GOINGS, going } from "./goings.js"; import { perching } from "./perched.js";
import { placeOf } from "./places.js";
import { MAKERS, clamp } from "./kit.js";
import { soundOf } from "../lib/sound/heard.js";
const fs = require('fs'), SCORES = { ...WRITTEN, ...UPRIGHTS, ...TEMPERS, ...RESTS, ...DANCED, ...YAWNED, ...SWUM, ...REEFS, ...PLANTS, ...DUETS, ...SWUNG, ...DUELLED };
/** Creature `creature`'s own sounds.js, or {} if it has none. */
export const ownSounds = (creature) => own(creature, 'sounds.js');
/** Act `name` as it was judged (viewer/gone): { about (the .json), all (the .bin) }, or null. */
function judged(home, name) {
    const path = `${home}/viewer/gone/${name}`; if (!home || !fs.existsSync(`${path}.json`)) return null;
    const raw = fs.readFileSync(`${path}.bin`); return { about: JSON.parse(fs.readFileSync(`${path}.json`, 'utf8')), all: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) };
}
/** What is written for act `name`: by the creature it is shown as, else by the one its name begins with. */
export const writtenOf = async (name, creature = whoActs(name)) => (await ownSounds(creature)).SOUNDS?.[name] ?? (await ownSounds(whoActs(name))).SOUNDS?.[name];
/** All that is heard of act `name`. (A step that is written, by one whose motion is not read, is put on the ground as one that is read: footed(). In one that has a motion.js, what is written as a step is its mouth.) */
export async function heardOf(name, how) {
    const all = await toldOf(name, how), owner = how.creature ?? whoActs(name); if (how.home && fs.existsSync(`${how.home}/creatures/${owner}/motion.js`)) return all;
    const s = soundOf(owner), m = s.heavy ?? kilos(s.weight), of = e => e.graph.matter;
    return all.map((e) => (of(e) === 'footfall' ? footed(e, owner) : of(e) === 'flutter' ? beaten(e, owner, m) : ['wings', 'films', 'whisper'].includes(of(e)) ? hummed(e, owner, m) : handled(e, owner, m)));
}
async function toldOf(name, how) {
    const { home, time, kind, marks } = how, place = how.place ?? placeOf(how.where ?? 'plain'), owner = how.creature ?? whoActs(name), mine = await ownSounds(owner);
    const base = { home, time, kind, marks, place, ground: place.ground, weather: place.weather, ...MAKERS, perched: perching({ ground: place.ground, tread: MAKERS.tread }), soundOf };
    base.goes = going(base);
    const kit = { ...base, name, creature: owner, sound: soundOf(owner, mine.ACTS?.[name] ?? {}), given: () => given(name, how, base, owner, mine) }, whole = await writtenOf(name, owner);
    if (whole) return (await whole(time, kit)).filter((e) => e.at < time);
    // (Of several at once that are given a voice together, each is read off its own motion.)
    if (mine.VOICES?.[name] && name.includes('+')) return [...await mine.VOICES[name](time, kit), ...await given(name, how, base, owner, mine, true)].filter((e) => e.at >= 0 && e.at < time);
    // (One with a motion.js is read off it, whether or not it has a voice.)
    if (mine.VOICES?.[name] || (kind === 'staged' && home && fs.existsSync(`${home}/creatures/${owner}/motion.js`))) return [...(await mine.VOICES?.[name]?.(time, kit)) ?? [], ...await touched(name, { ground: place.ground, foot: kit.sound.feet?.foot, own: owner, sound: kit.sound }) ?? []].filter((e) => e.at >= 0 && e.at < time);
    return kit.given();
}
/** What act `name` is given: what its kind of going sounds like, or each of those in it heard from what they do. */
async function given(name, how, base, owner, mine, voiced = false) {
    const { home, time, kind, marks } = how, ground = base.ground;
    if (home && kind && GOINGS[kind]) {
        const kit = { ...base, name, creature: owner, sound: soundOf(owner, mine.ACTS?.[name] ?? {}) }, wings = kind === 'opening' ? flown(opened(time), owner, kit.sound) : [];
        // (A walk is read off its stride as any act is; wings opened, off how they go.)
        const read = kind === 'stride' ? await touched(name, { ground, foot: kit.sound.feet?.foot, own: owner, sound: kit.sound, time }) : wings.length ? wings : null; if (read) return [...read, ...((await mine.also?.(name, kit)) ?? [])].filter((e) => e.at >= 0 && e.at < time);
        return [...(GOINGS[kind](name, time, marks, kit) ?? []), ...((await mine.also?.(name, kit)) ?? [])].filter((e) => e.at >= 0 && e.at < time);
    }
    const all = [], names = name.split('+');
    for (const [i, one] of names.entries()) {
        const whose = i ? whoActs(one) : owner, theirs = i ? await ownSounds(whose) : mine;
        const pan = names.length > 1 ? (i % 2 ? 0.4 : -0.4) : 0, less = names.length > 2 ? 0.6 : 1, score = SCORES[one] ?? await ownScore(one), creature = score?.creature ?? one.split('_')[0], body = creature === whose ? theirs : await ownSounds(creature);
        const sound = soundOf(creature, body.ACTS?.[one] ?? {}), kept = judged(home, one), kit = { ...base, name: one, creature, sound, score, pan, quieter: less, kept };
        const written = await writtenOf(one, whose); if (written) { all.push(...await written(time, { ...kit, given: () => [] })); continue; }
        if (score && !voiced) all.push(...spoken(score, time, base, pan, less));
        if (score?.notes && !voiced) all.push(...sung(score, base));
        // (An act that is kept with its bones: all that it touches, and the air it stirs, read off its motion. Among clouds there is nothing to touch.)
        const read = kept?.about.names && !kept.about.marks?.boughs ? (await touched(one, { ground, foot: sound.feet?.foot, own: creature, sound }))?.filter((e) => base.place.stands || base.place.water || !['met', 'drawn'].includes(e.graph.matter)) : null;
        if (read) { let k = 0; for (const e of read) { const s = theirs.stepped && e.graph.matter === 'met' ? theirs.stepped(one, e, k++) : e; all.push({ ...s, pan: clamp((s.pan ?? 0) + pan, -1, 1) }); } }
        else if (score?.lies || score?.turns) all.push(...laid(score, { ...HOW[creature], ...score.how }, time, { tread: base.tread, ground, weight: sound.weight, pan, quieter: less }));
        all.push(...((await body.also?.(one, kit)) ?? []));
        if (!kept) continue;
        if (kept.about.marks?.boughs) { all.push(...swung(kept, base, pan)); continue; }   // (it has no feet on anything)
        if (!read && base.place.stands) { const steps = trodden(kept, sound, base.tread, ground, pan, less); all.push(...(theirs.stepped ? steps.map((e, k) => theirs.stepped(one, e, k)) : steps)); }
        all.push(...flown(kept, creature, sound, read?.[0]?.metres).map((e) => ({ ...e, pan })), ...borne(kept, base, { weight: sound.weight, pan, quieter: less }));
    }
    return all.filter((e) => e.at < time);
}
