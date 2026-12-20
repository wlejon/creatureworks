// What the image model makes of a body's own clay (tools/clay.sh's pictures) in full colour: what to aim its skin at, and what its shape still lacks.
const HOW = {
    glider: {
        is: 'an invented wild beast of sea cliffs. Its face is furred: blue-black over its crown, a dark stripe through its amber eye, its muzzle short silver-grey fur, its nose black and wet, its round ears thin and leathery. A deep soft ruff of long cream and straw fur begins at its cheeks, covers its neck and shoulders, and thins into short sleek blue-black fur on its body, through which its muscles show. Its legs and feet are black-furred to the toes, with pale hooked claws. Its folded wings are dark bat\'s wings, their arms sleek with short black fur. Its tail is furred',
    },
    shear: {
        is: 'an invented high-altitude wild flier (~72 kg) that lives on narrow bare rock pillars above the clouds. Its head has a sleek dark slate-black furred face-mask, a pale frost-ivory cheek-bar, a bare chiselled dark wind-snout with recessed slit nostrils, a stark glacier-ivory swept-back cranial wind-crest, heavy brow-visors shading large pale glacier-gold eyes, sleek swept-back acoustic ear-flanges, and a tucked pleated bright saffron-vermilion throat signal pouch beneath its jaw. Dense wind-tight dark storm-slate alpine fleece covers its back, shoulders and flanks with frosted silver highlights, transitioning unevenly through smoke-taupe into thick warm frost-ivory wool down its neck, deep breast-keel and belly. Its athletic sinewy lower shins and 3-toed rock-gripping paws are bare weathered dark granite-grey plated skin with dark curved crampon claws worn pale at their tips. Its folded long high-aspect wings have sleek dark slate-furred arms and pale translucent glacier-ivory and warm sunlit amber-ochre membranes with dark veins. Its slender dark tail ends in an ivory-rimmed vertical rudder vane',
    },
};
export const PAINTS = Object.fromEntries(Object.entries(HOW).flatMap(([a, { is }]) => ['side', 'quarter', 'rear', 'head', 'mouth'].map((v) => [`${a}_paint_${v}`, {
    // (Its clay alone: shown the old picture of it beside that, it only draws the old picture again.)
    images: [`film/clay/clay_${v}.png`],
    prompt: `This is a clay model of ${is}. Turn it into a wildlife photograph of the living animal, in soft daylight on a plain mid-grey background. Keep its pose, its camera, its outline and its place in the frame exactly.`,
}])));
