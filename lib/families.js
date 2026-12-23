// families.js — what a creature is taken to be wherever it says nothing of it. Families make a tree (each
// is `of` the one above it), and every aspect of a creature (how it is heard, how it looks) is resolved down it:
// EVERY, then each family from the top of its tree to its own (creature.jsonc's `family`), then what its
// creature.jsonc says, then what an act says for itself. Each laid over the last, a field at a time, so a
// creature writes only what makes it itself and is heard and seen about right for all the rest.
//   FAMILIES: { name: { of (the family above), says (what it is, in a few words), sound: {...}, looks: {...} } }
//   lineage(family) -> [the top of its tree .. it]      resolved(manifest, aspect, ...over) -> that aspect, laid down the tree
//
// sound (lib/sound/heard.js's soundOf reads it; every field may be left out):
//   weight   0 a mouse, 0.35 a deer, 1 a hill: how heavy it is heard to be: its feet, its wings beating, its fall
//   heavy    what it weighs (kg), where it is not as heavy as water all through at the size it is made
//   real     how large it is in life against how large it is made (0.25: it is made four times as large)
//   wears    { of: plates, thorns, feathers or fur; size (m) }: what goes past itself as it moves (sound/moved.js), or null
//   feet     { foot: what comes down (pad, hoof, claw, talon, bare, chitin) or null if none ever does,
//              weight: what each foot weighs, if not its weight; loud: how loud each is; soft: of that }
//   wings    { kind: feather, skin or insect; size: 0 a wren .. 1 a dragon } or null
//   hum      wings too fast to be told apart: { clear, rough, slope, sweep, top, near } or { matter: 'films' }; how loud follows from what it weighs
//   small    heard at its own size, under where it is, however near it is seen
//   quiet    meant to be hardly heard at all
//   throat   its voice (lib/sound/heard.js says what is in one), or null if it has none
//
// looks (lib/look/looks.js's looksOf reads it), for one that has no coat.js or skin.bk of its own:
//   kin      the creature whose skin.bk it is drawn with close up (its hair, its eye, its nose), if it has none
//   coat     what bodies/coats.js colours it with if it has no coat.js; colours linear [r, g, b]:
//            back, side, belly (paler beneath: counter, 0..1), flecks and fleck (darker hairs or specks, how many), grain (m across),
//            feet (bare feet, hooves, claws) and feetOn (the bones they are, a pattern); marks { kind: spots or stripes, c, size (m), much };
//            hair { length, shells, density, maxDist } or null if it is bare; rough
import { manifest } from "./creatures.js";

export const EVERY = {
    sound: { weight: 0.2, feet: { foot: 'pad' }, wings: null, throat: null },
    looks: { kin: null, coat: { back: [0.07, 0.05, 0.035], side: [0.1, 0.075, 0.05], belly: [0.2, 0.17, 0.13], counter: 0.8, flecks: [0.03, 0.022, 0.016], fleck: 0.35, grain: 0.02, feet: [0.03, 0.025, 0.022], feetOn: '^leg\\d\\.3$', marks: null, hair: null, rough: 0.7 } },
};
const FUR = { length: 0.03, shells: 32, density: 320, maxDist: 60 };

export const FAMILIES = {
    // (Those that are not animals: each makes its own sounds, and is given none.)
    thing: { says: 'not alive, or not as an animal is: a fire, a cloud, a drop, a stone', sound: { feet: null }, looks: { coat: { back: [0.09, 0.09, 0.085], side: [0.12, 0.115, 0.11], belly: [0.1, 0.1, 0.095], counter: 0.2, fleck: 0.5, grain: 0.05, rough: 0.85 } } },
    plant: { says: 'a plant', sound: { feet: null, quiet: true }, looks: { kin: 'bloom', coat: { back: [0.03, 0.07, 0.02], side: [0.045, 0.1, 0.03], belly: [0.07, 0.12, 0.05], counter: 0.4, flecks: [0.02, 0.04, 0.012], rough: 0.6 } } },
    spirit: { says: 'a being of air, light or smoke', sound: { feet: null }, looks: { kin: 'drifter', coat: { back: [0.5, 0.52, 0.55], side: [0.6, 0.62, 0.64], belly: [0.7, 0.7, 0.72], counter: 0.3, fleck: 0.1, rough: 0.4 } } },

    animal: { says: 'an animal' },
    // (Fur, browner over its back and paler under it, with darker hairs through it; bare dark feet.)
    mammal: { of: 'animal', says: 'fur, four legs, a voice', sound: { wears: { of: 'fur' } }, looks: { kin: 'horse', coat: { hair: FUR } } },
    hoofed: { of: 'mammal', says: 'on hooves: a horse, a deer, a goat', sound: { feet: { foot: 'hoof' } }, looks: { kin: 'hind', coat: { back: [0.09, 0.045, 0.022], side: [0.13, 0.07, 0.035], belly: [0.3, 0.25, 0.19], feet: [0.012, 0.01, 0.009], hair: { length: 0.025 } } } },
    pachyderm: { of: 'mammal', says: 'a great pad of a foot: an elephant, a rhinoceros', sound: { weight: 0.78, wears: null }, looks: { kin: 'elephant', coat: { back: [0.06, 0.055, 0.05], side: [0.075, 0.07, 0.065], belly: [0.065, 0.06, 0.055], counter: 0.3, fleck: 0.5, grain: 0.06, feet: [0.05, 0.045, 0.04], hair: null, rough: 0.9 } } },
    cat: { of: 'mammal', says: 'soft pads, claws drawn in', sound: { feet: { foot: 'pad', soft: 0.5 } }, looks: { coat: { back: [0.11, 0.07, 0.035], side: [0.16, 0.11, 0.06], marks: { kind: 'stripes', c: [0.025, 0.018, 0.012], size: 0.06, much: 0.5 } } } },
    dog: { of: 'mammal', says: 'pads with claws out', sound: { feet: { foot: 'claw' } } },
    rodent: { of: 'mammal', says: 'a mouse, a rat, a squirrel', sound: { weight: 0, feet: { foot: 'pad', weight: 0.006, loud: 0.022 }, small: true }, looks: { kin: 'mouse', coat: { back: [0.07, 0.04, 0.021], side: [0.15, 0.085, 0.042], belly: [0.42, 0.38, 0.33], feet: [0.3, 0.16, 0.135], grain: 0.008, hair: { length: 0.05, shells: 40, density: 420 } } } },
    person: { of: 'mammal', says: 'on two bare feet: a giant, a troll, an ape', sound: { feet: { foot: 'bare' }, wears: null }, looks: { kin: 'giant', coat: { feet: [0.06, 0.04, 0.03], hair: null, rough: 0.8 } } },

    bird: { of: 'animal', says: 'feathers, two feet, a bill', sound: { weight: 0.03, wears: { of: 'feathers' }, feet: { foot: 'talon' }, wings: { kind: 'feather', size: 0.1 } }, looks: { coat: { feet: [0.06, 0.045, 0.03], hair: null, rough: 0.75 } } },

    // (Scales: olive over, yellower under, in fine specks, no hair.)
    reptile: { of: 'animal', says: 'scales and claws', sound: { feet: { foot: 'claw' } }, looks: { kin: 'coil', coat: { back: [0.035, 0.045, 0.02], side: [0.06, 0.07, 0.03], belly: [0.18, 0.17, 0.09], fleck: 0.5, grain: 0.012, feet: [0.02, 0.02, 0.015], hair: null, rough: 0.55 } } },
    dinosaur: { of: 'reptile', says: 'a dinosaur' },
    theropod: { of: 'dinosaur', says: 'on two clawed feet: a tyrannosaur, a raptor', sound: { weight: 0.6 } },
    sauropod: { of: 'dinosaur', says: 'long neck, four pillars of legs on great pads', sound: { weight: 1, feet: { foot: 'pad' } }, looks: { kin: 'elephant', coat: { back: [0.06, 0.06, 0.05], side: [0.08, 0.075, 0.06], grain: 0.08, rough: 0.85 } } },
    ornithischian: { of: 'dinosaur', says: 'beaked plant-eaters on hoof-like nails: horned, plated, duck-billed', sound: { weight: 0.6, feet: { foot: 'hoof' } } },
    pterosaur: { of: 'reptile', says: 'winged on skin', sound: { weight: 0.3, wings: { kind: 'skin', size: 0.6 } } },
    dragon: { of: 'reptile', says: 'four legs and wings of skin', sound: { weight: 0.9, wings: { kind: 'skin', size: 1 } }, looks: { kin: 'dragon', coat: { back: [0.04, 0.012, 0.01], side: [0.06, 0.02, 0.014], belly: [0.12, 0.07, 0.035], grain: 0.03 } } },

    // (Small ones: they are heard at their own size, and have no voice but what they do. Their shell is dark and glossy.)
    invertebrate: { of: 'animal', says: 'no bones: an insect, a spider, a worm', sound: { weight: 0.002, feet: { foot: 'chitin' }, small: true }, looks: { coat: { back: [0.02, 0.015, 0.01], side: [0.03, 0.022, 0.015], belly: [0.04, 0.03, 0.02], counter: 0.4, fleck: 0.2, grain: 0.002, feet: [0.015, 0.012, 0.01], hair: null, rough: 0.35 } } },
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
