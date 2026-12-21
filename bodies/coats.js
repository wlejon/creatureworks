// The coat of one that has no coat.js: made from its looks (lib/look/looks.js), its family's laid under what its creature.jsonc says.
// Darker over its back, paler beneath it, with darker hairs or specks through it, bare feet in their own colour, and spots or stripes if it has them.
//   coatFrom(coat) -> { at(place, normal, on) -> [r, g, b, hair], hair, rough }       (coat: lib/families.js says what is in one)
import { mottle } from "./noise.js";
const mix = (a, b, t) => a + (b - a) * t, over = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function coatFrom({ back, side, belly, counter = 0.8, flecks, fleck = 0.35, grain = 0.02, feet, feetOn, marks, hair, rough = 0.7 }) {
    const foot = feetOn ? new RegExp(feetOn) : null, k = 1 / Math.max(1e-3, grain), dark = flecks ?? side.map((v) => 0.35 * v);
    return {
        hair: hair ?? undefined, rough,
        at([x, y, z], [, ny], on) {
            let c = ny >= 0 ? over(side, back, smooth(0, 0.75, ny)) : over(side, belly, counter * smooth(0, -0.75, ny + 0.08 * mottle(9 * x, 9 * y, 9 * z)));
            c = over(c, dark, fleck * smooth(0.1, 0.9, 0.5 + 0.5 * mottle(k * x, k * y, k * z)));
            if (marks) {
                const s = 1 / Math.max(1e-3, marks.size), much = marks.much ?? 0.5;
                const m = marks.kind === 'stripes' ? smooth(0.55, 0.8, Math.abs(Math.sin(s * Math.PI * z + 1.5 * mottle(0.5 * s * x, 0.5 * s * y, 0.5 * s * z)))) : smooth(0.35, 0.6, mottle(s * x, s * y, s * z));
                c = over(c, marks.c, much * m * smooth(-0.5, 0.2, ny));
            }
            const bare = foot && feet ? on(foot) : 0;
            if (bare) c = over(c, feet, bare);
            return [...c, hair ? 1 - bare : 0];
        },
    };
}
