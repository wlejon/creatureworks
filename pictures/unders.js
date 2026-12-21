// What is under a creature's coat, drawn over a photograph of it: the same creature, pose, framing and size, so that each lies exactly over it
// (pictures/under.js measures its coat by them). Its skeleton; its muscles, with its fur, feathers and skin taken away; for a machine, its frame and
// what moves it, with its panels taken away. Each is asked of both makers from the same photograph, `_a` of agy and `_q` of qwen, to be compared.
const tail = 'Sharp and evenly lit, the whole creature in the frame, all four legs in clear view, on a plain flat mid-grey studio background, no ground, no shadow.';
const placed = 'in exactly its pose, seen from exactly the same side, at exactly the same size and place in the frame, so that it would lie exactly over picture 1.';
/** Its skeleton. a: what picture 1 shows; it: what it is called after; parts: its bones, named; cover: what is not drawn. */
const bones = (photo, a, it, parts, cover) => ({ images: [photo], prompt: `Picture 1 is a photograph of ${a}. Draw the skeleton of exactly this ${it} as a precise scientific anatomical illustration: every bone where it truly lies inside this ${it}, ${placed} ${parts}, with no ${cover}, no skin and no flesh: clean pale bone drawn with fine shading on the same plain mid-grey background, nothing else in the picture.` });
/** Its muscles. cover: what is taken away with its skin; coat: what they are under; thin: how it is without it. */
const flesh = (photo, a, it, cover, coat, thin) => ({ images: [photo], prompt: `Picture 1 is a photograph of ${a}. Draw exactly this ${it} as a precise anatomical muscle study, with all of its ${cover} and its skin taken away: its muscles and tendons, as they truly are under its ${coat}, ${placed} ${thin} Realistic muscle colour with fine shading, on the same plain mid-grey background, nothing else in the picture.` });
/** A machine's frame and what moves it. */
const frame = (photo, a, it, inside, thin) => ({ images: [photo], prompt: `Picture 1 is a photograph of ${a}. Draw exactly this ${it} with all of its armour panels taken away, as a precise technical cutaway illustration: ${inside}, as they would truly be built to move it, ${placed} ${thin} Metal, carbon fibre and rubber drawn with fine shading, on the same plain mid-grey background, nothing else in the picture.` });
/** The same job asked of both makers. */
const both = (name, job) => ({ [`${name}_a`]: job, [`${name}_q`]: job });

const FOX = 'draw/fox_p_coat.png', GRYPHON = 'draw/gryphon_p_coat.png', PROWLER = 'draw/prowler_p_coat.png';
export const UNDERS = {
    // A red fox (its photograph is zoo.js's).
    ...both('fox_under_bones', bones(FOX, 'a red fox', 'fox', 'The skull, the jaw, the spine through the neck, back and tail, the ribs, the shoulder blade, the bones of each leg and every toe', 'fur')),
    ...both('fox_under_flesh', flesh(FOX, 'a red fox', 'fox', 'fur', 'coat', 'Its body as thin as it truly is under the fur, its ears, its tail as the thin tail it is without its brush.')),
    // A gryphon: feathers and fur over one body, and wings.
    gryphon_p_coat: { images: [], width: 1216, height: 832, prompt: `Wildlife photograph of a single living gryphon. Its front half is a golden eagle: an eagle's head and hooked beak, a feathered neck and chest, and two feathered front legs ending in yellow scaled eagle's feet with black talons. Its back half is a lion: a lion's tawny short-furred belly and haunches, two lion's hind legs ending in lion's paws, and a long lion's tail with a dark tuft at its end. Its great feathered wings are folded along its back. Standing still, seen exactly from its left side, facing left. ${tail}` },
    ...both('gryphon_under_bones', bones(GRYPHON, 'a gryphon', 'gryphon', "Its eagle's skull and beak, the spine through its neck, back and tail, its ribs and keeled breastbone, its shoulder blades, the bones of each leg and every toe and talon, and the bones of each folded wing", 'feathers, no fur')),
    ...both('gryphon_under_flesh', flesh(GRYPHON, 'a gryphon', 'gryphon', 'feathers, its fur', 'feathers and fur', 'Its body as thin as it truly is under them, its folded wings as the bones, muscles and tendons that carry the feathers, its tail as the thin tail it is without its tuft.')),
    // A machine on four legs: its panels over its frame.
    prowler_p_coat: { images: [], width: 1216, height: 832, prompt: `Studio photograph of a single sleek robotic panther, a four-legged machine as big as a leopard: smooth matte white armour panels over its body, head and legs with dark seams between them, glowing amber eye lenses, a long segmented tail. Standing still, seen exactly from its left side, facing left. ${tail}` },
    ...both('prowler_under_frame', frame(PROWLER, 'a robotic panther', 'machine', 'its inner frame and spine, its joints, actuators, pistons, motors, cables and hydraulic lines', 'Its frame as thin as it truly is under the panels, its tail as the chain of segments it is.')),
};
