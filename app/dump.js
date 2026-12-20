// Writes a body's bones and a coarse skin, seen from its side, for posefit.js.
//   bro-headless demos/menagerie app/dump.js -- <out.json> <creature> <cell>
import { BODY, necked } from "./body.js";
const fs = require('fs');
const [out, creature, cell] = bro.app.argv, body = necked(creature, BODY[creature](Number(cell))), { frame, skin, mesh } = body, n = mesh.positions.length / 3;
const round = (a) => Array.from(a, (v) => Math.round(v * 1e5) / 1e5);
fs.writeFileSync(out, JSON.stringify({
    bones: frame.bones.map(([name, at, parent]) => ({ name, at: round(at), parent })),
    legs: frame.legs.map(({ bone, fore, side, at }) => ({ bone, fore: !!fore, side, tip: round(at[4]) })),
    x: round(Array.from({ length: n }, (_, i) => mesh.positions[3 * i])),     y: round(Array.from({ length: n }, (_, i) => mesh.positions[3 * i + 1])), z: round(Array.from({ length: n }, (_, i) => mesh.positions[3 * i + 2])),
    w: round(skin.boneWeights), b: Array.from(skin.boneIndices),
}));
// (What its flesh is made of, for solid.js.)
if (creature === 'giant') { const { giantParts } = await import('./giant.js'); fs.writeFileSync(out.replace('_body', '_solid'), JSON.stringify({ bones: frame.bones.map(([name, at]) => [name, round(at)]), parts: giantParts().filter((p) => !p.cut).map(({ bone, a, b, ra, rb, flat, flatb }) => ({ bone, a: round(a), b: round(b), ra, rb, flat, flatb })) })); }
// (And its long hair's guides, for viewer/mane.js.)
if (creature === 'horse') { const { horseParts, HORSE_HAIR } = await import('./horse.js'); fs.writeFileSync(out.replace('_body', '_solid'), JSON.stringify({ bones: frame.bones.map(([name, at]) => [name, round(at)]), parts: horseParts().filter((p) => !p.cut).map(({ bone, a, b, ra, rb, flat, flatb }) => ({ bone, a: round(a), b: round(b), ra, rb, flat, flatb })), hair: HORSE_HAIR })); }
console.log(`DUMP${n} vertices, ${frame.bones.length} bones: ${frame.bones.map(([b]) => b).join(' ')}`);
