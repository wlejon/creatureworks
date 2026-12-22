// What each animal is covered in: the colour of every place on it (linear) and how hairy it is there,
// its coat of hair, and, of one with bare hide, how its hide is creased.
//   await dress(creature, body, P, N, whole) -> { colors (4n), hair?, crease? (n, m out), eye (which vertices), rough }
// Each creature's coat is its own: creatures/<name>/coat.js's `coat`, { at(place, normal, on, deep, laid) -> [r, g, b, hair], hair?, hangs?, rough?, parts?, crease?, laid?, sunk?, blurs? (how many times over its colours are evened, 4) }.
import { FURRED, HAIRY } from "./eared.js";
import { bodyOf, coatOf } from "./load.js";

export async function dress(creature, body, P, N, whole) {
    const coat = await coatOf(creature);
    const n = P.length / 3, { skin, frame } = body, W = skin.boneWeights, B = skin.boneIndices, names = frame.bones.map(([b]) => b);
    const eye = new Uint8Array(n), head = names.indexOf('head'), colors = new Float32Array(4 * n);
    for (let i = 0; i < n; i++) if (!whole[i] && B[4 * i] === head) eye[i] = 1;
    let crease = null;
    const own = (await bodyOf(creature))(body.cell, true).mesh.colors;
    // (`parts`: its head has lids, teeth too, in their own colours; its eyes are what was made black.)
    if (coat.parts) for (let i = 0; i < n; i++) if (own[4 * i] + own[4 * i + 1] + own[4 * i + 2] > 0) eye[i] = 0;
    if (coat.crease) crease = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        const at = [P[3 * i], P[3 * i + 1], P[3 * i + 2]], d = [N[3 * i], N[3 * i + 1], N[3 * i + 2]];
        if (eye[i]) { colors.set([0.004, 0.003, 0.003, 0], 4 * i); continue; }
        // (`laid`: what is laid on it on that bone, a dome of stone, is coloured and grown over as its skin is.)
        // (An ear made to be haired as its head is, pinna.js: its back in the coat its head has there, its inside in its own colour with some of that hair.)
        if (!whole[i] && own[4 * i + 3] >= HAIRY && names[B[4 * i]].startsWith('ear')) {
            const c = coat.at(at, d, (t) => +(t.test('head') || t.test(names[B[4 * i]])), 0, false); colors.set(own[4 * i + 3] >= FURRED ? c : [...own.subarray(4 * i, 4 * i + 3), c[3] * (own[4 * i + 3] - HAIRY)], 4 * i); continue;
        }
        const laid = !whole[i] && coat.laid?.test(names[B[4 * i]]); if (!whole[i] && !laid) { colors.set(own.subarray(4 * i, 4 * i + 4), 4 * i); if (coat.parts) colors[4 * i + 3] = 0; continue; }
        const on = (t) => { let s = 0; for (let k = 0; k < 4; k++) if (W[4 * i + k] && t.test(names[B[4 * i + k]])) s += W[4 * i + k]; return s; };
        let deep = 0;
        if (crease) [deep, crease[i]] = coat.crease(at, on, d[2]);
        colors.set(coat.at(at, d, on, deep, laid), 4 * i);
    }
    // (Its hairs stand in a grid over this, metres: along it, and round it from its back down, so its back has them as its sides do.)
    const uvs = new Float32Array(2 * n);
    // (Its first axis is the way its hair lies: along it, or down it if it hangs.)
    for (let i = 0; i < n; i++) { const along = P[3 * i + 2] + 0.35 * P[3 * i], down = P[3 * i + 1] - Math.abs(P[3 * i]); uvs.set(coat.hangs ? [down, along] : [along, down], 2 * i); }
    return { colors, uvs, hangs: coat.hangs, hair: coat.hair, crease, eye, rough: coat.rough, parts: coat.parts, sunk: coat.sunk, blurs: coat.blurs };
}
