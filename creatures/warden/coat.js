import { SINEW } from "./armour.js";
// The warden: what shows of it between its armour is sinew, and a paler gristle at its joints. (Its armour has its own colours: armour.js.)
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const coat = {
    rough: 0.4, parts: true,
    at([, y], n, on) {
        const near = (Y, w) => smooth(w, 0.3 * w, Math.abs(y - Y)), limb = Math.min(1, on(/^leg/) + on(/^arm/)), joint = limb * Math.max(near(0.702, 0.035), near(0.224, 0.025), near(1.155, 0.045), near(1.217, 0.03));
        return [...SINEW.map((v, i) => v * (1 + [1.1, 0.8, 0.6][i] * joint)), 0];
    },
};
