// Creatures that begin as words alone: no body of ours is shown, and none exists yet. What it is drawn as is what is measured and built.
// Each is first a sheet: the one animal from its side, its front and above, in one picture, so that its views agree.
// (Flat blue behind: white and black both run into thin legs. No real animal is named: each named one is what it turns into.)
const sheet = (what, seed = 7) => ({ images: [], width: 1664, height: 928, seed, prompt: `Turnaround sheet of one invented creature, the very same creature three times side by side at the same scale, standing still in the same pose, in front of a plain flat bright blue screen. Left: exactly from its left side, facing left. Middle: exactly from the front. Right: from straight above, its head at the top. ${what} Body, neck, head and legs all modelled in the same smooth matt dark grey clay, with muscles, joints and skin folds. Sharp, bright even light. Every leg and foot in clear view against the blue, room round each view. No text, no shadow, no ground.` });
export const GRAZERS = {
    six: 'It has six legs: three pairs of very long slender legs with thick knobbed joints and broad round feet, one pair at the front, one in the middle, one at the back of its short, deep, high-carried body. A long thick neck hangs from the front of its body down to a low, very broad, flat head like a shovel, with a wide mouth, near the ground. A row of three small eyes on each side of the head. No ears, no tail.',
    arch: 'Its body is one high narrow arch, like a bridge. It stands on two thick pillar legs at the back end and two very long thin legs at the front end. From under the middle of the arch, between its legs, its neck hangs down to a small flat head with a broad mouth near the ground. No ears, no tail.',
    tripod: 'It has only three legs: two very long legs at the front, side by side, and one single thick leg at the back, in its middle. Its narrow body slopes down into that one back leg. A long neck hangs forward and down from its high shoulders to a long flat head with a wide shovel mouth near the ground. No ears, no tail.',
};
/** One view cut from the sheet chosen, made plain to measure: the same thing in pale grey on black. */
const plain = (view, change = '') => ({ images: [`maps/grazer_${view}.png`], prompt: `Keep this picture exactly as it is: the same clay creature, the same pose, outline, size, place in the frame and camera, every leg, joint and foot where it is.${change} Change only its colour and what is behind it: it is now smooth matt light grey clay with no blue in it, evenly and brightly lit from the camera's side so that no part of it is lost in shadow, on a pure black background. No ground, no shadow.` });
export const WORDS = {
    ...Object.fromEntries(Object.entries(GRAZERS).flatMap(([k, v]) => [3, 7].map((seed) => [`grazer_${k}_${seed}`, sheet(v, seed)]))),
    grazer_grey_side: plain('side'), grazer_grey_front: plain('front'),
    grazer_grey_near: plain('side', ' Only take away the three legs on its far side, the darker ones behind: the three legs on its near side stay, and black shows between them.'),
};
