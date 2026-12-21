// looks.js — how a creature looks where it has made nothing of its own: its creature.jsonc's `looks`, laid down its family's tree (families.js).
//   looksOf(name) -> { kin, coat }      skinOf(skin) -> the skin.bk a worn skin is drawn with close up: its creature's own, its `kin`'s, its family's kin's, or null (plain)
import { CREATURES, manifest, whose } from "../creatures.js";
import { resolved } from "../families.js";
const fs = require('fs');
const manifestOr = (name) => { try { return manifest(name); } catch { return { name }; } };
/** How creature `name` looks where it says nothing (one with no folder looks as any creature does). */
export const looksOf = (name) => resolved(manifestOr(name), 'looks');
/** Where the skin.bk is that a worn skin (horse_mid: the horse's) is drawn with close up. */
export function skinOf(skin) {
    const m = (() => { try { return whose(skin); } catch { return manifestOr(skin.split('_')[0]); } })(), at = (c) => `${CREATURES}/${c}/skin.bk`;
    for (const c of [m.kin, m.name ?? skin.split('_')[0], m.name && looksOf(m.name).kin]) if (c && fs.existsSync(at(c))) return at(c);
    return null;
}
