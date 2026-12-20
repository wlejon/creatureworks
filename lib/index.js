// creatureworks — creatures for any bro app to put in its world: what there is (creatures()),
// one alive (creature()), and their skins (fetched from the dataset wlejon/bro-assets once).
//   bro.json: "mounts": { "creatureworks": "<path to creatureworks>" }, "permissions": ["files", "net"]
//   import { creatures, creature, fetchSkins, missingSkins, skinsOf } from "/creatureworks/lib/index.js";
//   await fetchSkins(missingSkins(skinsOf('horse')));
//   const horse = await creature(scene, 'horse', { at: [0, 0], ground });
//   each frame: horse.goTo(x, z, 2.6).lookAt(x, y, z); horse.step(dt, eye);
import { KINDS, described } from "./kinds.js";

export { creature, Creature } from "./creature.js";
export { SKINS, MissingSkins, fetchSkins, missingSkins, loadSkin, readSkin, skinFolder } from "./skins.js";
export { KINDS, described } from "./kinds.js";

/** Every creature there is, and what it is and can be told. */
export const creatures = () => Object.keys(KINDS).map(described);

/** The skins a kind wears, near to far: what fetchSkins must have had before creature() is made. */
export const skinsOf = (name) => described(name).skins;
