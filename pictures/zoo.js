// The animals' pictures: what each looks like (clay, standing) and its moving moments (photographs on white), each asked for shortly.
const clay = (what, view) => ({ images: [], width: 1216, height: 864, prompt: `A finished sculpture of ${what} in smooth matt grey clay, ${view}. True anatomy, every muscle and fold modelled. The whole animal in the frame with room round it, evenly and softly lit from the camera's side, on a pure black background. No base, no ground.` });
const photo = (what) => ({ images: [], width: 1216, height: 832, prompt: `Photograph, exact side view of ${what}. Sharp, the whole animal in the frame, all its legs and feet in clear view, cut out on a plain flat white background, no ground, no shadow.` });
const side = 'standing still, seen exactly from its left side, facing left, its legs straight under it', front = 'standing still, seen exactly from the front, facing the camera', top = 'seen from straight above, its head at the top of the picture';
import { by } from "../lib/creatures.js";
/** The animals: what each is called, and what of it its blocked-in body has wrong (each creature's `who`). */
const WHO = by('who');
const VIEWS = { side: 'from its left side', front: 'from its front left', rear: 'from behind and its left' };
/** Our body standing (a blurred depth map of it) made a finished study, its pose kept; then that study with its flesh slack, and clenched. */
/** Those that were measured from a picture of their own: it is shown beside the depth map, for how its surface looks. */
// (Padded to our own frame, 1216 x 864: what is drawn takes the shape of the last picture shown, and must lie over our own.)
const LIKE = by('like');   // (each creature's `like`: one for all its views, or one for each: seen as it is there)
const studies = (a) => Object.fromEntries(Object.entries(VIEWS).flatMap(([v, seen]) => {
    const [who, has] = WHO[a], like = LIKE[a] ? [LIKE[a][v] ?? LIKE[a]] : [], as = LIKE[a] ? ' The second picture is the very same animal, seen from its side: give it that head, that skin, those muscles and that fine workmanship, but not its pose or camera, and no wings.' : '', keep = (change) => `Keep this picture exactly as it is: the same clay sculpture of ${who}, the same pose, outline, size, place in the frame, camera, light and pure black background, its head, ears, eyes and feet untouched. Change only the state of its flesh: ${change} It is still smooth matt grey clay.`;
    return [
        [`${a}_n_${v}`, { images: [`maps/${a}_stand_${v}_softer.png`, ...like], prompt: `The ${LIKE[a] ? 'first ' : ''}picture is a blurred, rough depth map, near is white and far is dark, of ${who} standing still, seen ${seen}. Make from it a finished sculptor's study in smooth matt grey clay of the same animal. Keep its pose, its camera, its size and its place in the frame: every leg where it is and at its angle. Its shapes are only blocked in: redraw its outline as a real one's is: ${has}.${as} True anatomy under the skin. Evenly and softly lit from the camera's side so that no part of it is lost in shadow, on a pure black background. It stands on nothing: no base, no plinth, no ground under its feet.` }],
        [`${a}_loose_${v}`, { images: [`maps/${a}_neutral_${v}.png`], prompt: keep('every muscle in its body is completely slack: the flesh hangs soft, heavy and smooth, the muscles flat and run into one another with no line between them, the skin loose over them.') }],
        [`${a}_active_${v}`, { images: [`maps/${a}_neutral_${v}.png`], prompt: keep('every muscle in its body is clenched as hard as it will go: shoulder, upper arm, forearm, chest, neck, loin, haunch and thigh muscles all bunched, thick and bulging, with deep clean grooves between one and the next, the skin stretched tight over them.') }],
    ];
}));
/** The crawlers: each from its side, from above and close to its face, photographs on white. */
const BUGS = {
    ant: 'a single black wood ant worker', spider: 'a single brown wolf spider', centipede: 'a single large brown centipede with a straight body',
};
const bug = (what) => ({ images: [], width: 1216, height: 832, prompt: `Macro photograph of ${what}. Sharp all over, the whole animal in the frame with room round it, every leg in clear view, cut out on a plain flat white background, no shadow.` });
const bugs = Object.fromEntries(Object.entries(BUGS).flatMap(([a, what]) => [
    [`${a}_side`, bug(`${what} standing, seen exactly from its left side, level with it, facing left`)],
    [`${a}_top`, bug(`${what} standing, seen from straight above, its head at the left of the picture, its legs spread evenly to both sides`)],
    [`${a}_face`, { ...bug(`the head of ${what}, seen from the front, filling the picture`) }],
]));
/** The flying insects: in the air from the side and from above, their wings spread, and their faces. */
const FLIERS = { bee: 'a single honeybee worker', dragonfly: 'a single blue hawker dragonfly', butterfly: 'a single monarch butterfly' };
const fliers = Object.fromEntries(Object.entries(FLIERS).flatMap(([a, what]) => [
    [`${a}_side`, bug(`${what} flying, seen exactly from its left side, facing left, its wings raised`)],
    [`${a}_top`, bug(`${what}, seen from straight above, its head at the left of the picture, its wings spread flat to both sides`)],
    [`${a}_face`, bug(`the head of ${what}, seen from the front, filling the picture`)],
]));
const wing = (what) => ({ images: [], width: 1216, height: 832, prompt: `Macro photograph of ${what}, flat, seen from straight above, its root at the left and its tip at the right. Sharp, the whole wing in the frame, every vein in clear view, on a plain black background.` });
/** The robin's small moments, one to a picture. */
const robin = (what) => ({ images: [], width: 1216, height: 832, prompt: `Photograph of a single European robin, ${what}. Sharp, the whole bird in the frame, both legs and feet in clear view, cut out on a plain flat white background, no ground, no shadow.` });
const robins = {
    robin_side: robin('standing upright and alert, seen exactly from its left side, facing left'),
    robin_front: robin('standing upright, seen exactly from the front, facing the camera'),
    robin_top: robin('standing with its wings folded, seen from straight above, its head at the left of the picture'),
    robin_crouch: robin('crouched low about to hop, its legs deeply bent, seen exactly from its left side, facing left'),
    robin_hop: robin('in the middle of a hop, both feet together in the air under it, seen exactly from its left side, facing left'),
    robin_peck: robin('bending down to peck at the ground, its tail up, seen exactly from its left side, facing left'),
    robin_tilt: robin('standing with its head tilted to one side, listening, seen from the front'),
    robin_fluff: robin('resting with all its feathers fluffed up into a round ball, seen exactly from its left side, facing left'),
    ...Object.fromEntries(Object.entries({ side: 'standing upright and alert on slim legs, sleek, its long wings folded, seen exactly from its left side, facing left', front: 'standing upright and alert, sleek, seen exactly from the front, facing the camera', top: 'standing with its long wings folded, seen from straight above, its head at the left of the picture' }).map(([k, w]) => [`amrobin_${k}`, { ...robin(''), prompt: robin(w).prompt.replace('a single European robin', 'a single adult male American robin (Turdus migratorius)') }])),
    robin_wing: { ...robin(''), prompt: 'Photograph of a single spread wing of a European robin, flat, seen from above, every flight feather in clear view, on a plain flat white background.' },
};
/** Other birds, one pose to a picture. */
const bird = (what) => ({ images: [], width: 1216, height: 832, prompt: `Photograph of a single ${what}. Sharp, the whole bird in the frame, cut out on a plain flat white background, no ground, no shadow.` });
const aloft = {
    hummer_side: bird('ruby-throated hummingbird hovering, its body upright, its wings raised up, seen exactly from its left side, facing left'),
    hummer_front: bird('ruby-throated hummingbird hovering, both wings spread straight out to its sides, seen exactly from the front'),
    hummer_top: bird('ruby-throated hummingbird with both wings spread flat, seen from straight above'),
    pigeon_side: bird('grey rock pigeon standing upright, its wings folded, seen exactly from its left side, facing left'),
    pigeon_walk: bird('grey rock pigeon walking, one foot lifted in mid stride, its head pushed forward, seen exactly from its left side, facing left'),
    pigeon_front: bird('grey rock pigeon standing, its wings folded, seen exactly from the front'),
    eagle_top: bird('golden eagle soaring, both wings spread wide, the tip feathers fanned apart like fingers, seen from straight above'),
    eagle_down: bird('golden eagle flying, both wings at the bottom of the downstroke, seen exactly from its left side, facing left'),
    eagle_up: bird('golden eagle flying, both wings raised high at the top of the upstroke, seen exactly from its left side, facing left'),
    eagle_front: bird('golden eagle gliding toward the camera, both wings spread wide, its wing tips bent up, seen exactly from the front'),
    pigeon_leap: bird('grey rock pigeon jumping off the ground into flight, both legs stretched straight down, both wings raised high over its back, seen exactly from its left side, facing left'),
    pigeon_brake: bird('grey rock pigeon landing, its body upright, both wings spread wide, its tail fanned, both feet stretched out in front of it, seen exactly from its left side, facing left'),
    eagle_perch: bird('golden eagle perched on a bare branch, standing upright, its wings folded, seen exactly from its left side, facing left'),
    eagle_stand: bird('golden eagle standing on flat ground, its wings folded, seen exactly from its left side, facing left'),
    eagle_leap: bird('golden eagle jumping off the ground into flight, its legs stretched down, both wings raised high, seen exactly from its left side, facing left'),
    eagle_brake: bird('golden eagle landing, its body upright, both wings spread wide and raised, its tail fanned, both feet stretched out in front of it with open claws, seen exactly from its left side, facing left'),
    eagle_head: bird('golden eagle head in profile, facing left'),
};
/** The glider: an invented beast of cliffs, four legs to walk on and a third pair of limbs that spread a skin to glide. First some ways it might be, then the one chosen. */
const beast = (what, seen) => ({ images: [], width: 1216, height: 832, prompt: `Wildlife photograph of an unknown animal that lives on sea cliffs, as heavy as a bear: ${what}. It has six limbs: four thick clawed legs that it stands on, and one pair of long thin arms growing from its shoulders, with a wide web of bare skin stretched from each arm to its flank. ${seen}. Sharp, the whole animal in the frame, every limb in clear view, cut out on a plain flat white background, no ground, no shadow.` });
const FOLDED = 'It stands still with its arms folded back along its sides, seen exactly from its left side, facing left', SPREAD = 'It is gliding, both arms spread wide, its four legs tucked up, seen from straight above, its head at the top of the picture';
const gliders = {
    glider_a: beast('a broad blunt head with a wide mouth, small eyes set far apart, a short thick neck, a deep chest, wrinkled slate-grey hide and a long heavy tail', FOLDED),
    glider_b: beast('a long narrow head with a horny beak-like snout, large amber eyes, loose folds of skin at its throat, dense short brown fur on its back and bare grey legs', FOLDED),
    glider_c: beast('a small flat head low between huge shoulders, a ridge of stiff quills down its spine, mottled green and grey hide like lichen on rock, and a short thick tail', FOLDED),
    glider_d: beast('a rounded head with a short muzzle and large dark forward-facing eyes, a thick mane of pale fur round its neck, dark wet-looking skin on its face and limbs', FOLDED),
    glider_a_top: beast('a broad blunt head, a short thick neck, wrinkled slate-grey hide and a long heavy tail', SPREAD),
    // (The fourth, led away from a bear: three ways its head and tail might go.)
    ...Object.fromEntries(Object.entries({
        e: 'Its head is now long, low and flat like a giant salamander\'s, with a very wide mouth and large dark eyes on its sides, no outer ears. It has a long thick tail, flattened from side to side',
        f: 'Its head is now short and broad with a blunt bony plate over its brow, two large amber eyes facing forward, slit nostrils and no outer ears. It has a long thin tail that ends in a flat leaf of skin',
        g: 'Its head is now narrow and deep with a smooth bony crest running back over its neck, small dark eyes, no outer ears. It has a long heavy tail',
    }).map(([k, change]) => [`glider_${k}`, { images: ['draw/glider_d.png'], prompt: `The same animal in the same pose, from the same side, on the same plain white background, with its pale mane, its dark bare skin, its four clawed legs and its long arm folded back along its flank with the wing skin hanging from it. ${change}. It is not a bear. Photograph, sharp, the whole animal in the frame.` }])),
    // (The salamander-headed one it is: that same animal seen from elsewhere, and in its moments.)
    ...Object.fromEntries(Object.entries({
        front: 'It stands still with its arms folded back, seen exactly from the front, facing the camera',
        above: 'It is gliding, both long arms stretched straight out to its sides, the wing skin spread wide from each arm to its flank and hind leg, its four legs tucked up, seen from straight above, its head at the top of the picture',
        glide: 'It is gliding toward the camera, both long arms stretched straight out to its sides, the wing skin spread wide, its four legs tucked up under it, seen exactly from the front',
        brake: 'It is landing, its body upright, both long arms raised and spread wide, the wing skin full of air, its four clawed feet stretched out in front of it, seen exactly from its left side, facing left',
        leap: 'It is jumping off a cliff edge, its hind legs stretched out behind it, its front legs reaching forward, its long arms just opening, seen exactly from its left side, facing left',
        climb: 'It is climbing straight up, its body upright, its four clawed feet gripping, its long arms folded along its sides, seen exactly from its left side',
        face: 'Only its head and neck, close, seen from its front left, filling the picture',
    }).map(([k, seen]) => [`glider_${k}`, /* (In words alone: shown itself, it is only drawn again as it stood.) */ beast('a long, low, flat, smooth grey head like a giant salamander\'s with a very wide mouth and large dark eyes on its sides, no outer ears, a thick pale mane round its neck and over its shoulders, and short black fur on its body and legs', seen)])),
    glider_c_top: beast('a small flat head low between huge shoulders, a ridge of stiff quills down its spine, mottled green and grey hide like lichen on rock, and a short thick tail', SPREAD),
};
/** The hunter: an invented pack beast of cold dark fens, as heavy as a man, that runs its prey down by ear. Some ways it might be. */
const runner = (what, seen) => ({ images: [], width: 1216, height: 832, prompt: `Wildlife photograph of an unknown four-legged animal that hunts in packs on dark cold moors, as heavy as a man, built to run: ${what}. It is not a dog, not a cat and not a hyena. ${seen}. Sharp, the whole animal in the frame, all four legs and feet in clear view, cut out on a plain flat white background, no ground, no shadow.` });
const STOOD = 'It stands still, seen exactly from its left side, facing left';
const hunters = {
    hunter_a: runner('a long narrow head with a high arched nose ridge, bare black skin on its face, large pale eyes, long narrow ears swept back along its neck, a deep narrow chest, a thin waist, short ash-grey fur with dark bars on its haunches, and a long thick stiff tail', STOOD),
    hunter_b: runner('a short deep wedge-shaped head with a very wide jaw, small eyes, no outer ears, wrinkled bare slate-grey hide, a crest of long pale quills from its nape to its hips, long thin legs with three blunt claws on each foot, and a short tail', STOOD),
    hunter_c: runner('a small flat narrow head on a long low neck, huge round dark eyes, wide scooped ears like a bat, very long hind legs, an arched back, sleek rust-black fur and a long whip tail with a white tuft', STOOD),
    hunter_d: runner('a long deep head like a bare horse skull covered in thin black skin, jaws that open back to under its eyes, amber eyes, a shaggy smoke-grey mane hanging under its neck, bare black legs, and a hooked claw like a thumb on the inside of each foreleg', STOOD),
    // (What was chosen from them: the first's nose ridge, ears and bars, the last's bare black face, low neck and thumbs, and a tail as heavy as a lizard's. On grey: white eats a pale coat's edge.)
    ...Object.fromEntries(Object.entries({
        side: STOOD, front: 'It walks toward the camera, seen from its front left', face: 'Only its head and neck, close, seen from its front left, filling the picture',
    }).map(([k, seen]) => { const r = runner('a long, narrow, deep head with a high arched keel of bone along its nose, its face bare black skin, long jaws whose lips run back under its amber eyes, long narrow pointed ears laid back, a long neck carried low and level, a deep narrow chest, an arched back and tucked waist, close charcoal fur, a crest of long pale hair along its spine, three dark bars on its haunches, bare black feet with three blunt claws, a hooked thumb claw inside each foreleg, and a very long, thick, heavy tail held straight out level behind it like a monitor lizard\'s', seen); return [`hunter_${k}`, { ...r, prompt: r.prompt.replace('plain flat white background', 'plain flat mid-grey background') }]; })),
};
/** The shoal: an invented solitary four-legged wader of wide open tidal mudflats, as heavy as a small horse, built to walk all day over soft mud, scoop prey from just under the water, and survive predators from the sky. */
const wader = (what, seen) => ({ images: [], width: 1216, height: 832, prompt: `Wildlife photograph of an unknown four-legged animal that lives alone on wide open grey tidal mudflats, as heavy as a small horse: ${what}. It is not a horse, not a deer, not a hippo, not a dinosaur and not a bird. ${seen}. Sharp, the whole animal in the frame, all four legs and broad flat feet in clear view, cut out on a plain flat mid-grey background, no ground, no shadow.` });
const shoals = {
    shoal_a: wader('four long lean wading legs ending in very broad flat circular webbed four-toed mud-shoe feet, a deep narrow chest, a smooth arched back covered from nape to hips in overlapping weathered shell-grey bony shingles mottled like wet rippled mud, a long supple low-slung neck carried forward, a wide flat crescent-spade skimmer head with no outer ears, high-set hooded amber eyes perched on the upper rear brow to watch the sky, a deep pleated pale rose-ochre throat pouch tucked under its lower jaw, bare wet slate-silver hide grading to oyster-pale flanks and dark mud-stained shins, and a long laterally flattened oar-like tail', STOOD),
    shoal_b: wader('four tall sinewy wading legs with broad saucer-shaped splayed webbed feet, a deep-chested body with a high smooth sweeping bony fin-keel of pale weathered horn over its shoulders, a long graceful arching neck reaching forward, a wide flat spoon-billed amphibious head with prominent high turret-eyes on top of its skull, a row of fine sensory barbels under its broad blunt lower jaw, smooth wet pearl-grey bare hide dappled with pale tidal ripples, dark charcoal lower legs, and a tapering rudder tail', STOOD),
    shoal_c: wader('four long slim endurance legs ending in wide spoked webbed mud-shoes, a broad low-slung flattened shield-like upper back patterned like wet silver mud with two smooth swept-back horn-ridges guarding its nape, a long muscular neck curving low, a broad flattened shovel-snout with slotted pale horn filtering edges and a deep expandable pleated throat sac, eyes perched high under overhanging bony sun-visors at the back of its skull, bare wet blue-grey hide with a pale bone belly, and a flat paddle-tipped tail', STOOD),
    shoal_d: wader('four tall lean powerful legs with wide splayed flat webbed four-toed snowshoe feet, high arched shoulders armoured in smooth beveled overlapping shell-grey plates, a sleek tapering barrel, a long cantilevered neck held forward and down, a wide crescent trowel-shaped head with a blunt slightly upturned scooping rim, no outer ears, high upward-watching pale gold eyes with horizontal pupils under bony brow-hoods, a deep pleated dusty-coral throat pouch beneath its jaw, bare wet slate-grey hide paler along its flanks and dark silt-black on its lower legs, and a strong laterally compressed balancing tail', STOOD),
    ...Object.fromEntries(Object.entries({
        side: 'It stands still, seen from its left side, facing left, all four legs slightly staggered so every one of its four legs and four broad flat webbed feet is clearly visible',
        front: 'It walks slowly toward the camera, seen from its front left, showing the broad flat crescent width of its skimmer snout, its high hooded eyes, its wide chest, and all four legs with broad splayed webbed feet',
        face: 'Only its head and upper neck, close up, seen from its front left, filling the picture, showing its broad flattened crescent scoop snout, its high-set hooded golden eyes with horizontal bar pupils on top of its brow, its recessed ear slits, and its pleated dusty-coral throat pouch',
        above: 'It stands still seen from straight above, its head at the top of the picture, showing its broad flat crescent snout, its shell-grey overlapping shingle-armoured back mottled like wet rippled mud, and its four splayed webbed mud-shoe feet',
    }).map(([k, seen]) => [`shoal_${k}`, wader('four sturdy muscular wading legs strong enough to carry a small horse, with lean sinewy shins stained dark charcoal with wet mud and ending in very broad flat splayed four-toed webbed mud-shoe feet, a deep muscular chest and rounded haunches, an arched upper back covered from nape to hips in smooth overlapping shell-grey horny shingle plates mottled like wet rippled mud, bare smooth wet slate-grey hide grading to pale oyster-grey along its lower flanks and belly, a long powerful supple neck carried low and sweeping forward, a wide flat slightly upturned crescent shovel-like skimmer snout with smooth pale horn edges, no outer ears, high-set hooded pale golden eyes perched on top of the rear brow to watch the sky, a deep pleated dusty-coral throat pouch hanging beneath its lower jaw and throat, and a strong laterally flattened oar-like tail held level behind it', seen)])),
};
/** The shear: an invented high-altitude flier as heavy as a grown person, living on narrow bare rock pillars above the clouds. */
const flier = (what, seen) => ({ images: [], width: 1216, height: 832, prompt: `Wildlife photograph of an unknown four-legged winged animal that lives on high bare rock pillars above the clouds, weighing about 70 kg, built for both strong wing-beats and effortless soaring: ${what}. It is not a dragon, not a bird, not a bat, not a cat, not a dog and not a griffin. ${seen}. Sharp, the whole animal in the frame, all four legs and feet in clear view, cut out on a plain flat mid-grey background, no ground, no shadow.` });
const shears = {
    shear_a: flier('a lean narrow-tracked alpine body with a very deep narrow keeled chest and tight tucked waist, four long sinewy rock-climbing legs with crisp tendons and compact dark two-toed hooked crampon paws, a graceful S-curved neck, a narrow sculpted wedge-helm head with a tall swept-back ivory-edged cranial wind-crest, heavy dark overhanging sun-visor brows over large pale glacier-gold eyes, a short chiselled blunt wind-snout with recessed lateral slit nostrils, sleek swept-back ear-flanges, a tucked pleated bright saffron-vermilion throat signal pouch under its lower jaw, dense wind-tight dark storm-slate alpine fleece over its back grading through smoke-taupe into warm frost-ivory wool on its breast and neck, long narrow high-aspect membrane wings folded high and tight along its upper flanks with dark slate arms and pale translucent ivory-amber membranes, and a long slender tail ending in an ivory-rimmed vertical rudder vane', 'It stands still on a flat surface, seen from its left side, facing left, all four legs slightly staggered so every leg is clearly visible'),
    shear_b: flier('an agile slender high-altitude body with high narrow shoulders, a deep lung-keel chest, compact muscular haunches, four tall lean legs ending in narrow rubber-padded gripping feet with curved slate claws, a long arching neck with a thick frost-white ruff, a sleek bare blue-slate head with twin swept-back horizontal brow-shields over forward-set pale amber eyes, a short sloped keratinous prow-snout with flared side air-intakes, small swept acoustic ear-cups, a bright burnt-orange inflatable chin-pouch tucked beneath its jaw, sleek dark basalt-indigo fleece down its back and flanks, long scythe-like high-aspect membrane wings folded neatly high against its sides with stark white leading-edge bars, and a long slender counterbalancing tail with a pale forked rudder tip', 'It stands still on a flat surface, seen from its left side, facing left, all four legs slightly staggered so every leg is clearly visible'),
    shear_c: flier('a proud upright lean high-mountain body with a deep vaulted breastbone, narrow waist, four sinewy narrow-set legs with sharp joints and compact three-clawed rock-gripping paws, a long curved neck, an original sculpted helm-shaped head with a double-ribbed backward-sweeping pale bone crest and stark white cheek-bars against dark charcoal-slate alpine wool, overhanging brow ridges shielding luminous pale gold eyes, a short downward-curved streamlined snout with high slit nostrils, no big floppy ears, an expandable golden-vermilion ribbed throat sac, thick dark slate-blue fleece on its upper body transitioning unevenly to pale silver-cream along its chest and inner thighs, very long pointed gull-proportioned dark-and-ivory membrane wings folded sleekly along its high flanks, and a long whip-supple tail tipped with a bold white diamond semaphore vane', 'It stands still on a flat surface, seen from its left side, facing left, all four legs slightly staggered so every leg is clearly visible'),
};
/** A thick-skinned one's clenched state: asked as hard muscle, its hide wrinkles; said to be thin-skinned and smooth, its muscles show. */
const taut = (a) => Object.fromEntries(Object.keys(VIEWS).map((v) => [`${a}_taut_${v}`, { images: [`maps/${a}_neutral_${v}.png`], prompt: `Keep this picture as it is: the same smooth grey clay sculpture, the same pose, outline, size, place in the frame, camera, light and pure black background, its head, eyes and feet untouched. Change only its body: it is now lean and powerfully muscled, like a racing greyhound. Its skin is thin, tight and perfectly smooth, with no wrinkles and no folds. Under it each big muscle stands out round and full: the shoulder, the upper arm, the forearm, the chest, the haunch, the thigh and the calf.` }]));
export const ZOO = {
    ...aloft,
    ...gliders,
    ...hunters,
    ...shoals,
    ...shears,
    ...taut('glider'), ...taut('hunter'), ...taut('breaker'), ...taut('dragon'), ...taut('sprite'), ...taut('drifter'), ...taut('lume'), ...taut('shag'), ...taut('giant'), ...taut('shoal'),
    ...robins,
    ...fliers,
    bee_wing: wing('a single clear front wing of a honeybee'), dragonfly_wing: wing('a single clear front wing of a dragonfly'), dragonfly_hindwing: wing('a single clear hind wing of a dragonfly, broad at its root'),
    butterfly_wing: wing('a single front wing of a monarch butterfly'), butterfly_hindwing: wing('a single hind wing of a monarch butterfly'),
    dragonfly_body: bug('a blue hawker dragonfly with its four long clear wings held out flat to its sides, resting, seen from straight above, its head at the top of the picture'),
    ...bugs,
    ...Object.assign({}, ...Object.keys(WHO).map(studies)),
    // (The small dragon is too thin for a depth map, its tail lost in the dark: its studies are from our own clay of it, cut out on black.)
    ...Object.fromEntries(Object.entries(VIEWS).map(([v, seen]) => [`sprite_n_${v}`, { images: [`maps/sprite_stand_${v}_cut.png`], prompt: `A rough clay sculpture of a tiny slender dragon without its wings, seen ${seen}. Finish it as a master sculptor would. Keep its pose, outline, camera, size, place in the frame, its light and its pure black background, every leg where it is, its whole long tail and the vane at the tail's end. Give it true anatomy: ${WHO.sprite[1]}. Smooth matt light grey clay, brightly and evenly lit from nose to tail tip.` }])),
    elephant_c_side: clay('an adult African elephant with its trunk hanging straight down', side),
    elephant_c_front: clay('an adult African elephant with its trunk hanging straight down, its ears held back', front),
    elephant_c_rear: clay('an adult African elephant', 'standing still, seen exactly from behind'),
    elephant_p_hindback: photo('an African elephant walking left. Its left hind leg is stretched back, the foot just leaving the ground'),
    elephant_p_forelift: photo('an African elephant walking left. Its left front leg is lifted and swinging forward, the wrist bent, the foot hanging just above the ground'),
    elephant_p_foreland: photo('an African elephant walking left. Its left front leg is straight and reaches forward, the foot just landing'),
    mouse_c_side: clay('a wood mouse', side + ', its long tail stretched straight out behind it'),
    mouse_c_front: clay('a wood mouse', front),
    mouse_c_top: clay('a wood mouse', top + ', its tail straight behind it'),
    mouse_p_gather: photo('a wood mouse running left at full speed. It is in the air, its back arched, its hind feet far forward beside its front feet'),
    mouse_p_stretch: photo('a wood mouse leaping left at full speed. It is stretched out long in the air, front feet reaching forward, hind feet straight out behind'),
    mouse_p_foreland: photo('a wood mouse running left. Its front feet are on the ground under its chest, its hind feet are in the air coming forward'),
    // (A red fox: its build from three sides in clay, then its coat, whole and at its head, photographed on mid-grey so that its red and its white keep their true tones.)
    fox_c_side: clay('an adult red fox in its full winter coat', side + ', its thick brush of a tail held out straight behind it, level'),
    fox_c_front: clay('an adult red fox in its full winter coat', front),
    fox_c_top: clay('an adult red fox in its full winter coat', top + ', its tail straight out behind it'),
    fox_p_coat: { images: [], width: 1216, height: 832, prompt: 'Wildlife photograph of a single adult red fox in its full winter coat, standing still, seen exactly from its left side, facing left, its tail held out behind it. Sharp and evenly lit, the whole fox in the frame, all four legs in clear view, on a plain flat mid-grey studio background, no ground, no shadow.' },
    // (What is under its coat, drawn over the photograph above: the same fox, pose, framing and size, so each lies exactly over it.)
    fox_a_bones: { images: ['draw/fox_p_coat.png'], prompt: 'Picture 1 is a photograph of a red fox. Draw the skeleton of exactly this fox as a precise scientific anatomical illustration: every bone where it truly lies inside this fox, in exactly its pose, seen from exactly the same side, at exactly the same size and place in the frame, so that it would lie exactly over picture 1. The skull, the jaw, the spine through the neck, back and tail, the ribs, the shoulder blade, the bones of each leg and every toe, with no fur, no skin and no flesh: clean pale bone drawn with fine shading on the same plain mid-grey background, nothing else in the picture.' },
    fox_a_flesh: { images: ['draw/fox_p_coat.png'], prompt: 'Picture 1 is a photograph of a red fox. Draw exactly this fox as a precise anatomical muscle study, with all of its fur and its skin taken away: its muscles and tendons, as they truly are under its coat, in exactly its pose, seen from exactly the same side, at exactly the same size and place in the frame, so that it would lie exactly over picture 1. Its body as thin as it truly is under the fur, its ears, its tail as the thin tail it is without its brush. Realistic muscle colour with fine shading, on the same plain mid-grey background, nothing else in the picture.' },
    fox_p_head: { images: [], width: 1024, height: 1024, prompt: 'Close wildlife photograph of the head of a single adult red fox in its winter coat, seen from its left front quarter, looking a little past the camera. Sharp from its nose to its ears: the fur round its eye and muzzle, its whiskers, the black backs of its ears, its amber eye with its slit pupil. Evenly lit, on a plain flat mid-grey background.' },
};
