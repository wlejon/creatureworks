// What is asked of the image model, by name: a prompt and its reference pictures, in order.
const LOOK = 'A master sculptor\'s finished study in matt grey clay, photographed in a studio against a plain mid-grey backdrop under one soft light from high on the left. True anatomy under the skin: the skeleton showing at the joints, shoulder blade and hip, distinct muscle groups stretched and bunched by this very movement, tendons taut in the limbs, skin creasing where joints fold.';
const HOLD = 'Follow the form, pose, silhouette, camera and proportions of the map exactly: every limb in the place and at the angle the map has it, no limb added or left out.';
// (Given a guide's pose to keep and its shapes to better.)
const FREE = {
    hind: 'Keep its pose, its camera and its place in the frame: the joints where they are, the curve of its back, every leg at its angle. Its shapes are only blocked in and are wrong in places: do not copy them. Redraw its whole outline as a real red deer\'s is: a refined wedge of a head, large leaf-shaped ears, a slender neck flowing into the withers, a deep narrow chest, a tucked-up belly, powerful haunches, fine dry legs with neat cloven hooves.',
    strange: 'Keep its pose, its camera and its place in the frame: the joints where they are, the curve of its back, every limb at its angle, the same number of limbs. Its shapes are only blocked in: do not copy them. Redraw its whole outline as a living animal of this build would have it, shaped by what it does: heavy shoulders and chest to swing those long arms, hard bony elbows, long hands with strong fingers and claws, a great haunch over its one hind leg, a head of bone and hide with its mouth under the crescent, horn blades growing out of its spine.',
};
const WHAT = {
    hind: 'a red deer hind at full gallop',
    strange: 'an invented creature: no eyes, a broad crescent-shaped head carried low, two very long fore limbs whose elbows stand over its back, one single hind leg in its middle, two tiny arms under its chest, three blades down its spine and a forked tail',
};
const job = (creature, pose, kind, more = {}) => {
    const at = `maps/${creature}_${pose}_side`, who = `out/s8_${creature}_cside.png`;
    const [images, says, how = HOLD] = {
        normal: [[`${at}_normal.png`], 'The picture is a surface normal map.'],
        depth: [[`${at}_depth.png`], 'The picture is a depth map, near is white and far is dark.'],
        both: [[`${at}_depth.png`, `${at}_normal.png`], 'Picture 1 is a depth map, near is white and far is dark. Picture 2 is the surface normal map of the same thing from the same camera.'],
        who: [[who, `${at}_normal.png`], 'Picture 2 is a surface normal map and gives the pose, the form and the camera. Picture 1 is the very same individual standing: take from it only its anatomy, its face and its clay, not its pose.'],
        free: [[`${at}_depth.png`], 'The picture is a rough depth map, near is white and far is dark.', FREE[creature]],
        soft: [[`${at}_soft.png`], 'The picture is a blurred, rough depth map, near is white and far is dark.', FREE[creature]],
        sticks: [[who, `${at}_sticks.png`], 'Picture 2 is a pose skeleton: coloured bones joined at white joints. Picture 1 is the very same individual standing: take from it only its anatomy, its face and its clay, not its pose.', FREE[creature]],
    }[kind];
    return { images, prompt: `${says} Make from it a photograph of ${WHAT[creature]}. ${how} ${LOOK} None of the map's or skeleton's colours or lines are in the photograph.`, ...more };
};
/** The individual in `from` (a picture made before), in another pose or from another side. */
const again = (creature, pose, view, from) => ({
    images: [`draw/${from}.png`, `maps/${creature}_${pose}_${view}_soft.png`],
    prompt: `Picture 1 is a clay study of ${WHAT[creature]}. Picture 2 is a blurred, rough depth map, near is white and far is dark, of the very same individual in another moment${view === 'side' ? '' : ', seen from another side'}. Make the clay study of that moment. From picture 2 take the pose, the camera, the place in the frame and every limb's angle. From picture 1 take who it is: the same head and face, the same muscles and bones, the same hands and feet, the same clay, light and backdrop, not its pose. ${FREE[creature]} ${LOOK}`,
});
/** The same, of one picture in two panels: who it is at the left, the map to be made into it at the right. */
const sheet = (creature, name, side = '') => ({
    images: [`maps/sheet_${name}.png`],
    prompt: `The picture has two panels side by side. The left panel is a finished clay study of ${WHAT[creature]}. The right panel is a blurred, rough depth map, near is white and far is dark, of the very same individual in another moment${side}. Keep the left panel as it is. Turn the right panel into a finished clay study too, by the same sculptor, of the same individual: the same head and face, the same muscles and bones, the same hands and feet, the same clay, light and grey backdrop. In the right panel ${FREE[creature][0].toLowerCase()}${FREE[creature].slice(1)} ${LOOK}`,
});
/** The same asks with black behind it, as its map has, so that its outline can be cut from the picture. */
const onBlack = (j) => ({ ...j, prompt: j.prompt.replace('photographed in a studio against a plain mid-grey backdrop under one soft light from high on the left', 'photographed on a pure black background, evenly and softly lit from the camera\'s side so that no part of it is lost in shadow').replace('light and grey backdrop', 'and light, on pure black') });
const standing = (prompt) => prompt.replaceAll('at full gallop', 'standing still').replaceAll('stretched and bunched by this very movement', 'at rest, carrying its weight').replaceAll('in another moment, seen', 'at the same moment, seen');
const stand = (j) => ({ ...j, prompt: standing(j.prompt) });
/** The neutral study again, nothing moved, its flesh in one of its two states. */
const STATE = {
    loose: 'every muscle in its body is completely slack, as in an animal asleep on its feet: the flesh hangs soft, heavy and smooth, the muscles are flat and run into one another with no line between them, the skin is loose over them with soft folds at the elbow, flank and throat, no tendon stands out',
    active: 'every muscle in its body is clenched as hard as it will go, at the peak of a leap: the triceps, shoulder, forearm, chest, neck, loin, haunch and gaskin muscles are all bunched, thick and bulging, with deep clean grooves between one and the next, the tendons of its legs and throat stand out like cords, the skin is stretched tight over them, the shoulder blade and hip bone are sharp',
};
const state = (creature, view, kind) => ({
    images: [`maps/${creature}_neutral_${view}.png`],
    prompt: `Keep this picture exactly as it is: the same clay study of ${standing(WHAT[creature])}, the same pose, outline, size, place in the frame, camera, light and pure black background, its head, ears, eyes and hooves untouched. Change only the state of its flesh: ${STATE[kind]}. It is still smooth matt grey clay.`,
});
const states = (creature) => Object.fromEntries(['side', 'front', 'rear'].flatMap((v) => ['loose', 'active'].map((k) => [`${creature}_${k}_${v}`, state(creature, v, k)])));
const CHAIN = {
    ...states('hind'),
    hind_stand_side: stand(onBlack({ ...job('hind', 'stand', 'soft'), images: ['maps/hind_stand_side_softer.png'] })),
    hind_stand_front: stand(onBlack(sheet('hind', 'hind_stand_front', ', seen from another side'))),
    hind_stand_rear: stand(onBlack(sheet('hind', 'hind_stand_rear', ', seen from another side, from behind'))),
    strange_rear_sheet2: sheet('strange', 'strange_rear_light'),
    strange_turn_sheet2: sheet('strange', 'strange_front_light', ', seen from another side'),
    hind_extend_alone: { ...job('hind', 'extend', 'soft'), images: ['maps/hind_extend_side_softer.png'] },
    hind_extend_sheet: sheet('hind', 'hind_extend_side'),
    hind_gather_sheet: sheet('hind', 'hind_gather_front', ', seen from another side'),
    strange_rear_sheet: sheet('strange', 'strange_rear_side'),
    hind_gather_softer: { ...job('hind', 'gather', 'soft'), images: ['maps/hind_gather_side_softer.png'] },
    hind_extend_again: again('hind', 'extend', 'side', 'hind_gather_soft'),
    hind_gather_turned: again('hind', 'gather', 'front', 'hind_gather_soft'),
    strange_rear_again: again('strange', 'rear', 'side', 'strange_reach_soft'),
    strange_reach_turned: again('strange', 'reach', 'front', 'strange_reach_soft'),
};
export const JOBS = Object.assign(CHAIN, Object.fromEntries(['hind_gather', 'hind_extend', 'strange_reach', 'strange_rear'].flatMap((which) => {
    const [creature, pose] = which.split('_');
    return ['normal', 'depth', 'both', 'who', 'free', 'soft', 'sticks'].map((kind) => [`${which}_${kind}`, job(creature, pose, kind)]);
})));
