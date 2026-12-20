// Prompts that ask for movement: a stride on one sheet, and its moments one at a time.
const CLAY = 'smooth matt grey clay, evenly lit from the camera\'s side so that its whole outline is clear against a pure black background';
const SEEN = 'seen exactly from its left side, at its own height, running to the left';
/** The moments of a deer's gallop, in their order, each in words. */
export const MOMENTS = {
    gathered: 'all four of its feet are off the ground and bunched together under its belly: its hind feet have swung forward past its fore feet, which have swung back, the legs cross under it, its knees and hocks are folded, its back is rounded and its croup tucked under',
    hindland: 'its two hind feet have just landed on the ground far forward under its belly, its hocks and stifles bent under its weight, its croup low, its forelegs are folded and lifted in front of its chest, its neck and head rise',
    drive: 'its hind legs push off the ground behind it and are almost straight, its body rises and stretches forward, its forelegs reach out ahead, knees unfolding, its neck long and forward',
    extended: 'all four of its feet are off the ground in a long flat leap: its forelegs stretched out straight ahead of it, its hind legs stretched out straight behind it, its back long and slightly hollow, its neck and head carried forward and up',
    foreland: 'one foreleg has landed and stands straight and upright under its shoulder, carrying its whole weight, the other foreleg reaches ahead about to land, its hind legs trail folded behind it and begin to swing forward, its neck and head dip',
    forepush: 'its fore feet push off the ground behind its shoulder, forelegs slanting back, its hind legs swing forward under its belly, folded, its back begins to round, its head still low',
};
const one = (moment) => ({
    images: ['maps/hind_neutral_side.png'],
    prompt: `The same animal as in this picture, the same individual, the same sculptor's clay, but now at full gallop, frozen at one instant as in a high-speed photograph, ${SEEN}. At this instant ${MOMENTS[moment]}. The true posture of a real galloping red deer hind, photographed at this instant of its stride: true joints, true balance, its spine, neck and head carried as a running deer carries them. Four legs, each whole, clear of one another. The whole animal in the frame with room round it. ${CLAY}.`,
});
const sheet = (images, seed) => ({
    images, seed,
    prompt: `A motion study sheet in the manner of chronophotography: eight pictures in two rows of four, read from left to right and top to bottom, of one galloping red deer hind, ${SEEN}, at eight evenly spaced instants of one single stride. In order: 1 gathered in the air with all feet bunched under the belly; 2 the hind feet landing under the belly; 3 the hind legs driving; 4 pushing off, body rising, forelegs reaching; 5 stretched long in the air, forelegs ahead and hind legs behind; 6 the first foreleg landing; 7 the weight passing over the upright forelegs, hind legs folding forward; 8 the forelegs pushing off behind as the hind legs swing under. The same animal, the same size, in every picture, each one whole, wholly apart from the others. The true posture of a real galloping deer at each instant. ${CLAY}. No text, no numbers, no lines, no frames.`,
});
/** The moment as a real animal is caught in it, from words alone: nothing to copy a stance from. */
const photo = (moment, seed = 7) => ({
    images: [], seed, width: 1216, height: 832,
    prompt: `High-speed wildlife photograph of a red deer hind at full gallop, sharp, frozen at 1/4000 second, exact side profile, running to the left, the camera at the height of its chest, far off with a long lens. At this instant ${MOMENTS[moment]}. Its spine, neck and head are carried as a running deer truly carries them. All four legs whole, in clear view down to the hooves. The whole animal in the frame with wide room round it, cut out on a plain flat white background, no ground, no shadow, no grass, even light.`,
});
const strip = (seed, width = 1536, height = 768, ground = 'a plain flat white background') => ({
    images: [], seed, width, height,
    prompt: `Chronophotography plate of one red deer hind galloping to the left in exact side profile: a grid of eight photographs, two rows of four, on ${ground}, eight evenly spaced instants of one stride in order. 1 gathered in the air, all feet bunched under the belly, back rounded; 2 hind feet landing far under the belly; 3 hind legs driving back; 4 hind legs pushing off, forelegs reaching; 5 stretched long in the air; 6 the first foreleg landing; 7 weight over upright forelegs, neck low; 8 forelegs pushing off, hind legs swinging under. The same animal, the same size in each, whole, wide apart. Its back, neck and head move as a real galloping deer's do. No text, no numbers, no lines.`,
});
export const MOVES = {
    ...Object.fromEntries(Object.keys(MOMENTS).map((m) => [`photo_${m}`, photo(m)])),
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`gait_${i}`, {
        images: [`maps/gait/p${i}.png`],
        prompt: 'Turn this small soft photograph of a galloping red deer hind into a sharp, finished sculptor\'s study of the same animal in dark slate-grey clay, on the same plain flat white background. Keep exactly its pose, its size and its place in the frame: the curve of its back, the slope of its neck, its head, and each of its four legs at the very angle it has, every joint bent as it is, every hoof where it is. Four legs, each whole and solid down to its neat cloven hoof, dark against the white. Two leaf-shaped ears, no antlers. No ground, no shadow.',
    }])),
    photo_strip: strip(7), photo_strip2: strip(21),
    ...Object.fromEntries([7, 21, 3, 11, 5].map((s) => [`blue_strip${s}`, strip(s, 1792, 896, 'one plain flat deep blue studio background that fills the whole plate, the animal brightly and evenly lit against it')])),
    ...Object.fromEntries(Object.keys(MOMENTS).map((m) => [`run_${m}`, one(m)])),
    run_sheet: sheet(['maps/hind_neutral_side.png'], 7),
    run_sheet_free: sheet(['maps/black.png'], 7),
};
