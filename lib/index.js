// creatureworks — creatures for any bro app to put in its world: what there is (creatures()),
// one alive (creature()), and their skins (fetched from the dataset wlejon/bro-assets once).
//   bro.json: "mounts": { "creatureworks": "<path to creatureworks>" }, "permissions": ["files", "net"]
//   import { creatures, creature, fetchSkins, missingSkins, skinsOf } from "/creatureworks/lib/index.js";
//   await fetchSkins(missingSkins(skinsOf('horse')));
//   const horse = await creature(scene, 'horse', { at: [0, 0], ground });
//   each frame: horse.goTo(x, z, 2.6).lookAt(x, y, z); horse.step(dt, eye);
import { kinds, described } from "./kinds.js";

export { creature, Creature } from "./creature.js";
export { skins, MissingSkins, fetchSkins, missingSkins, loadSkin, readSkin, skinFolder } from "./skins.js";
export { kindOf, kinds, described } from "./kinds.js";

/** Every creature there is for a world, and what it is and can be told (each one's creature.jsonc is read). */
export const creatures = () => kinds().map(described);

/** The skins a kind wears, near to far: what fetchSkins must have had before creature() is made. */
export const skinsOf = (name) => described(name).skins;
