// A horse: its pictures, to be measured (readout.js) and looked at. Clipped, so that its neck and its haunch are seen; its mane and its tail are our own.
const on = (what, seed, size = [1664, 928]) => ({ images: [], width: size[0], height: size[1], seed, prompt: what });
const WHO = 'a fit Andalusian stallion, its mane shaved off and its tail clipped to the short bare dock, so that its whole neck and haunches are seen', CLAY = 'as a master sculptor\'s anatomical study in smooth matt grey clay, true equine anatomy, every muscle, tendon and joint crisply modelled, small neat hooves', BLUE = 'In front of a plain flat bright blue screen, whole and in full view with room round it, seen straight on from far away, no perspective, sharp even light from the camera\'s side. No text, no shadow, no ground, no base.';
export const HORSES = {
    horse_side_3: on(`Exactly from its left side, facing left: ${WHO}, ${CLAY}. It stands square and still, its neck raised at an easy angle, its mouth shut, all four legs straight under it and in clear view. ${BLUE}`, 3),
    horse_side_7: on(`Exactly from its left side, facing left: ${WHO}, ${CLAY}. It stands square and still, its neck raised at an easy angle, its mouth shut, all four legs straight under it and in clear view. ${BLUE}`, 7),
    horse_front_3: on(`Exactly from the front, facing the camera: ${WHO}, ${CLAY}. It stands square and still, its head straight ahead, both ears up. ${BLUE}`, 3, [928, 1216]),
    horse_rear_3: on(`Exactly from behind: ${WHO}, ${CLAY}. It stands square and still. ${BLUE}`, 3, [928, 1216]),
    horse_photo: on('Photograph of a bay Andalusian stallion with a long black mane and tail, standing square and still, exactly from its left side, facing left. Sharp, soft daylight, the whole animal in the frame, plain mid-grey background.', 3),
    horse_face: on('Photograph of the head of a bay Andalusian stallion, exactly from its left side, facing left, its mouth shut, its ears up. Sharp, soft daylight, plain mid-grey background.', 3, [1216, 928]),
};
