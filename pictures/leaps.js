// How a creature would carry itself at one instant of something it does: the moments of an act asked for one at a time, as photographs. What is taken from them is a posture (posed.js), never a picture.
//   <creature>_<act>_<moment>      the creature as our own picture shows it, only its looks to be kept;
//   <creature>_<act>_<moment>_w    from words alone: nothing to copy a stance from
const LOOKS = {
    glider: 'a wild beast as heavy as a bear: blue-black short fur, a deep ruff of long cream fur round its neck and shoulders, a dark furred face with a short muzzle and round ears, four thick strong legs with clawed feet, a long heavy tail, and one pair of great bat\'s wings that grow from behind its shoulders',
};
const ACTS = {
    glider_leap: {
        shown: 'film/glider_stands.png', where: 'at the very edge of a sea cliff, the sea far below',
        moments: {
            crouch: 'It crouches to leap. Its hind feet are drawn far forward under its belly, hocks and knees folded tight, its haunches low, its back rounded like a drawn bow, its chest almost on the rock between its bent forelegs, its head low and reaching forward, its eyes fixed on the drop. Its wings are half open, lifted behind it',
            push: 'It drives itself off the edge. Its hind legs push back against the rock, nearly straight, only their toes still touching; its whole body rises in one long line from its hind toes to its nose; both forelegs are off the ground, bent and lifting before its chest. Its wings are swept high above its back, wide open, about to beat',
            stretch: 'It has just left the rock and is in the air over the drop, stretched to its longest. Its forelegs reach straight out ahead of it, its hind legs trail straight out behind it, its back is slightly hollow, its neck long, its tail streaming out behind. Its wings are raised wide open above it at the top of their stroke',
            beat: 'It is in the air, at the middle of its first great downstroke. Its wings are spread wide and level, their skin bellied full of air, their tips bent up; its chest is thrown up and forward by them, its haunches and tail hang lower, its forelegs are folding under its chest, its hind legs trail loose',
            folds: 'It is in the air, its wings at the bottom of their stroke, curved down round it on both sides. Its back is rounded, its forelegs are folded up against its chest, its hind legs drawn up and bent under its belly, its head held level and steady, looking where it goes',
            glides: 'It glides out over the sea. Its wings are spread wide, still and arched; its body is one smooth long line; its forelegs are tucked neatly up under its chest, its hind legs stretched back together beneath its tail, its neck long, its head level',
        },
    },
};
const asked = (who, where, words) => `High-speed wildlife photograph, sharp, frozen at 1/4000 second, of ${who}, ${where}, seen exactly from its left side in profile, facing left, the camera at the height of its chest and far off with a long lens. At this instant: ${words}. It moves as a real heavy animal does, with true joints, true weight and true balance. Four legs and two wings, each whole and in clear view. The whole animal in the frame, with room round it.`;
export const LEAPS = Object.fromEntries(Object.entries(ACTS).flatMap(([act, { shown, where, moments }]) => Object.entries(moments).flatMap(([m, words]) => {
    const who = act.split('_')[0];
    return [
        [`${act}_${m}`, { images: [shown], prompt: `The picture shows the animal standing: use it only for what the animal looks like, not for how it stands. ${asked('this same animal', where, words)}` }],
        [`${act}_${m}_w`, { images: [], width: 1216, height: 832, prompt: asked(LOOKS[who], where, words) }],
    ];
})));
