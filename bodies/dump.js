// Writes a body's bones and a coarse skin, for the motion tools and judges (motion/, judge/).
//   bro-headless demos/menagerie bodies/dump.js -- <out.json> <creature> <cell>
import { bodyOf } from "./load.js";
const fs = require('fs');
const [out, creature, cell] = bro.app.argv, body = (await bodyOf(creature))(Number(cell)), { frame, skin, mesh } = body, P = mesh.positions /* (copied out each time it is read: once) */, n = P.length / 3;
const round = (a) => Array.from(a, (v) => Math.round(v * 1e5) / 1e5);
fs.writeFileSync(out, JSON.stringify({
    bones: frame.bones.map(([name, at, parent]) => ({ name, at: round(at), parent })),
    legs: frame.legs.map(({ bone, fore, side, at }) => ({ bone, fore: !!fore, side, tip: round(at[4]) })),
    x: round(Array.from({ length: n }, (_, i) => P[3 * i])), y: round(Array.from({ length: n }, (_, i) => P[3 * i + 1])), z: round(Array.from({ length: n }, (_, i) => P[3 * i + 2])),
    w: round(skin.boneWeights), b: Array.from(skin.boneIndices),
}));
// (What its flesh is made of, for solid.js; and its long hair's guides, for viewer/mane.js.)
const flesh = (parts, hair) => fs.writeFileSync(out.replace('_body', '_solid'), JSON.stringify({ bones: frame.bones.map(([name, at]) => [name, round(at)]), parts: parts.filter((p) => !p.cut).map(({ bone, a, b, ra, rb, flat, flatb }) => ({ bone, a: round(a), b: round(b), ra, rb, flat, flatb })), hair }));
if (creature === 'giant') { const { giantParts, GIANT_HAIR } = await import('../creatures/giant/body.js'); flesh(giantParts(), GIANT_HAIR); }
if (creature === 'horse') { const { horseParts, HORSE_HAIR } = await import('../creatures/horse/body.js'); flesh(horseParts(), HORSE_HAIR); }
console.log(`DUMP${n} vertices, ${frame.bones.length} bones: ${frame.bones.map(([b]) => b).join(' ')}`);
