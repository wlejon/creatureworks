// The open ground where no other place is asked for: turf with its earth showing, short grass stood on it, hills a long way off. It goes by under those that go on the spot, for ever: the grass is the
// same every TILE metres along its way and is moved back by that, unseen; what is bare and what is green is not.
//   meadow(scene, read, ground) -> { go(gone), show(yes), tall(k) }          ground: the plane it stands on (ground.bk)
import { tufts } from "./tufts.js";
import { hills } from "./places.js";
const TILE = 8, REACH = 16, COUNT = 13000;
export function meadow(scene, read, ground) {
    const modules = { grain: read('lib/look/skins/common.bk'), sward: read('viewer/sward.bk') }, rows = [];
    let seed = 11; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    // (Thick along its middle, where it is gone by from near, thin at its sides.)
    for (let i = 0; i < COUNT; i++) { const x = (random() - 0.5) * 2, z = random() * TILE, side = Math.sign(x) * REACH * Math.abs(x) ** 2, grown = 0.3 + 0.3 * random(); for (let k = -2; k <= 2; k++) rows.push([side, z + k * TILE, grown]); }
    const node = tufts(scene, read, modules, { count: rows.length, at: (i) => ({ p: [rows[i][0], 0, rows[i][1]], grown: rows[i][2] }), hook: 'meadow.bk', uniforms: { went: 0, off: 0, reach: REACH, tall: 1 }, stout: 2.2 }), far = hills(scene, read, { from: 470, to: 3200, tall: 62 });
    let shown = true, bent = 1;
    return {
        /** `gone`: how far it has gone by (m). */
        go(gone) { const turn = Math.floor(gone / TILE) * TILE, off = gone - turn; for (const n of [node, ground]) n.setPosition(0, 0, -off); node.setShaderUniform('went', turn % 10000); node.setShaderUniform('off', off); ground.setShaderUniform('slide', [0, turn % 10000]); },
        show(yes) { if (yes === shown) return; shown = yes; node.visible = yes; far.visible = yes; },
        /** How tall its grass is, for who is on it: 1 for one a metre high. */
        tall(k) { if (k !== bent) { bent = k; node.setShaderUniform('tall', k); } },
    };
}
