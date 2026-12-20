// Red deer, a hind and a stag: their pictures, to be measured (readout.js) and looked at.
const on = (what, seed, size = [1664, 928]) => ({ images: [], width: size[0], height: size[1], seed, prompt: what });
const HIND = 'a wild red deer hind (Cervus elaphus) without antlers, lean and long in the leg, its neck slender, its withers level with its hips, its belly tucked up behind, its ears large', STAG = 'a mature wild red deer stag (Cervus elaphus) in autumn, its neck thick and deep, its chest deep, its loins lean, its legs long and fine, its head carried without antlers (they are cast, two short bony stumps on its brow), its ears large';
const CLAY = 'as a master sculptor\'s anatomical study in smooth matt grey clay, true deer anatomy, its short coat not shown, every muscle, tendon and joint crisply modelled, small pointed cloven hooves', BLUE = 'In front of a plain flat bright blue screen, whole and in full view with room round it, seen straight on from far away, no perspective, sharp even light from the camera\'s side. No text, no shadow, no ground, no base.';
const side = (who, seed) => on(`Exactly from its left side, facing left: ${who}, ${CLAY}. It stands square and still, its neck raised at an easy angle, its mouth shut, all four legs straight under it and in clear view. ${BLUE}`, seed);
const FAWN = 'a red deer fawn two weeks old, its legs very long and thin with big knees and heels, its trunk short and slight, its neck slender, its head small with a short fine muzzle, a high round brow, very large dark eyes and very large ears';
export const DEERS = {
    fawn_side_3: side(FAWN, 3), fawn_side_7: side(FAWN, 7),
    fawn_front_3: on(`Exactly from the front, facing the camera: ${FAWN}, ${CLAY}. It stands square and still, its head straight ahead, both ears up and out. ${BLUE}`, 3, [928, 1216]),
    fawn_photo: on('Photograph of a red deer fawn two weeks old, its red-brown coat spotted with white in rows, standing square and still, exactly from its left side, facing left. Sharp, soft daylight, the whole animal in the frame, plain mid-grey background.', 3),
    fawn_face: on('Photograph of the head of a red deer fawn two weeks old, exactly from its left side, facing left, its mouth shut, its ears up. Sharp, soft daylight, plain mid-grey background.', 3, [1216, 928]),
    fawn_ahead: on('Photograph of the head of a red deer fawn two weeks old, facing the camera, its ears up and out. Sharp, soft daylight, plain mid-grey background.', 3, [1216, 928]),
    hind_side_3: side(HIND, 3), hind_side_7: side(HIND, 7), stag_side_3: side(STAG, 3), stag_side_7: side(STAG, 7),
    hind_front_3: on(`Exactly from the front, facing the camera: ${HIND}, ${CLAY}. It stands square and still, its head straight ahead, both ears up and out. ${BLUE}`, 3, [928, 1216]),
    stag_front_3: on(`Exactly from the front, facing the camera: ${STAG}, ${CLAY}. It stands square and still, its head straight ahead, both ears up and out. ${BLUE}`, 3, [928, 1216]),
    hind_rear_3: on(`Exactly from behind: ${HIND}, ${CLAY}. It stands square and still. ${BLUE}`, 3, [928, 1216]),
    hind_photo: on('Photograph of a wild red deer hind in its red summer coat, standing square and still, exactly from its left side, facing left. Sharp, soft daylight, the whole animal in the frame, plain mid-grey background.', 3),
    stag_photo: on('Photograph of a mature wild red deer stag in autumn, with a dark shaggy mane on its thick neck and great antlers, standing square and still, exactly from its left side, facing left. Sharp, soft daylight, the whole animal in the frame, plain mid-grey background.', 3),
    hind_face: on('Photograph of the head of a wild red deer hind, exactly from its left side, facing left, its mouth shut, its ears up. Sharp, soft daylight, plain mid-grey background.', 3, [1216, 928]),
    hind_ahead: on('Photograph of the head of a wild red deer hind, facing the camera, its ears up and out. Sharp, soft daylight, plain mid-grey background.', 3, [1216, 928]),
};
