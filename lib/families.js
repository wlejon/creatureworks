// families.js — what a creature is taken to be wherever it says nothing of it. Families make a tree (each
// is `of` the one above it), and every aspect of a creature (how it is heard, ...) is resolved down it:
// EVERY, then each family from the top of its tree to its own (creature.jsonc's `family`), then what its
// creature.jsonc says, then what an act says for itself. Each laid over the last, a field at a time, so a
// creature writes only what makes it itself and is heard about right for all the rest.
//   FAMILIES: { name: { of (the family above), says (what it is, in a few words), sound: {...} } }
//   lineage(family) -> [the top of its tree .. it]      resolved(manifest, aspect, ...over) -> that aspect, laid down the tree
//
// sound (lib/sound/heard.js's soundOf reads it; every field may be left out):
//   weight   0 a mouse, 0.35 a deer, 1 a hill: how heavy it is heard to be: its feet, its wings beating, its fall
//   feet     { foot: what comes down (pad, hoof, claw, talon, bare, chitin) or null if none ever does,
//              weight: what each foot weighs, if not its weight; loud: how loud each is; soft: of that }
//   wings    { kind: feather, skin or insect; size: 0 a wren .. 1 a dragon } or null
//   hum      wings too fast to be told apart: { clear, rough, slope, sweep, top, near, gain } or { matter: 'films', gain }
//   small    heard at its own size, under where it is, however near it is seen
//   quiet    meant to be hardly heard at all
//   throat   its voice (lib/sound/heard.js says what is in one), or null if it has none
import { manifest } from "./creatures.js";

export const EVERY = { sound: { weight: 0.2, feet: { foot: 'pad' }, wings: null, throat: null } };

export const FAMILIES = {
    // (Those that are not animals: each makes its own sounds, and is given none.)
    thing: { says: 'not alive, or not as an animal is: a fire, a cloud, a drop, a stone', sound: { feet: null } },
    plant: { says: 'a plant', sound: { feet: null, quiet: true } },
    spirit: { says: 'a being of air, light or smoke', sound: { feet: null } },

    animal: { says: 'an animal' },
    mammal: { of: 'animal', says: 'fur, four legs, a voice' },
    hoofed: { of: 'mammal', says: 'on hooves: a horse, a deer, a goat', sound: { feet: { foot: 'hoof' } } },
    pachyderm: { of: 'mammal', says: 'a great pad of a foot: an elephant, a rhinoceros', sound: { weight: 0.78 } },
    cat: { of: 'mammal', says: 'soft pads, claws drawn in', sound: { feet: { foot: 'pad', soft: 0.5 } } },
    dog: { of: 'mammal', says: 'pads with claws out', sound: { feet: { foot: 'claw' } } },
    rodent: { of: 'mammal', says: 'a mouse, a rat, a squirrel', sound: { weight: 0, feet: { foot: 'pad', weight: 0.006, loud: 0.022 }, small: true } },
    person: { of: 'mammal', says: 'on two bare feet: a giant, a troll, an ape', sound: { feet: { foot: 'bare' } } },

    bird: { of: 'animal', says: 'feathers, two feet, a bill', sound: { weight: 0.03, feet: { foot: 'talon' }, wings: { kind: 'feather', size: 0.1 } } },

    reptile: { of: 'animal', says: 'scales and claws', sound: { feet: { foot: 'claw' } } },
    dinosaur: { of: 'reptile', says: 'a dinosaur' },
    theropod: { of: 'dinosaur', says: 'on two clawed feet: a tyrannosaur, a raptor', sound: { weight: 0.6 } },
    sauropod: { of: 'dinosaur', says: 'long neck, four pillars of legs on great pads', sound: { weight: 1, feet: { foot: 'pad' } } },
    ornithischian: { of: 'dinosaur', says: 'beaked plant-eaters on hoof-like nails: horned, plated, duck-billed', sound: { weight: 0.6, feet: { foot: 'hoof' } } },
    pterosaur: { of: 'reptile', says: 'winged on skin', sound: { weight: 0.3, wings: { kind: 'skin', size: 0.6 } } },
    dragon: { of: 'reptile', says: 'four legs and wings of skin', sound: { weight: 0.9, wings: { kind: 'skin', size: 1 } } },

    // (Small ones: they are heard at their own size, and have no voice but what they do.)
    invertebrate: { of: 'animal', says: 'no bones: an insect, a spider, a worm', sound: { weight: 0.002, feet: { foot: 'chitin' }, small: true } },
    insect: { of: 'invertebrate', says: 'six legs, and wings', sound: { wings: { kind: 'insect', size: 0 } } },
    spider: { of: 'invertebrate', says: 'eight legs', sound: { feet: { foot: 'chitin', weight: 0.004, loud: 0.014 } } },
    myriapod: { of: 'invertebrate', says: 'many legs: a centipede', sound: { feet: { foot: 'chitin', weight: 0.0015, loud: 0.007 } } },
    crustacean: { of: 'invertebrate', says: 'a shell: a crab, a lobster', sound: { weight: 0.02, feet: { foot: 'chitin' } } },
};

/** Family `family` and all above it, the top first. */
export function lineage(family) {
    const out = []; for (let f = family; f; f = FAMILIES[f]?.of) { if (!FAMILIES[f]) throw new Error(`there is no family "${f}"`); if (out.includes(f)) throw new Error(`family "${f}" is of itself`); out.unshift(f); }
    return out;
}
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
/** `over` laid on `on`: objects a field at a time, anything else (null too) as it is. */
export function laid(on, over) {
    if (over === undefined) return on; if (!isObject(over) || !isObject(on)) return over;
    const out = { ...on }; for (const [k, v] of Object.entries(over)) out[k] = laid(on[k], v); return out;
}
/** Aspect `aspect` of creature `name` (or of a manifest), laid down its family's tree, then its own, then each of `over` (an act's, say). */
export function resolved(it, aspect, ...over) {
    const m = typeof it === 'string' ? manifest(it) : it;
    let out = EVERY[aspect]; for (const f of lineage(m.family)) out = laid(out, FAMILIES[f][aspect]); out = laid(out, m[aspect]);
    for (const o of over) out = laid(out, o); return out;
}
