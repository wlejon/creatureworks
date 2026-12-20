import { SINEW, SHELL, BLADE } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The warden: sinew under its plates; its legs and arms shell too, dark at their joints, black where it stands on them. (Its plates have their own: warden.js.)
export const coat = {
        rough: 0.4, parts: true,
        at([x, y, z], n, on) {
            const near = (Y, w) => smooth(w, 0.4 * w, Math.abs(y - Y)), low = on(/^leg\d\.[123]/), high = on(/^leg\d\.0/), arm = on(/^arm/), joint = Math.max(near(0.702, 0.03), near(0.224, 0.016), near(1.155, 0.045)), foot = smooth(0.19, 0.15, y);
            let c = over(SINEW, SHELL, Math.max(smooth(0.4, 0.8, low), smooth(0.5, 0.9, high) * smooth(1.42, 1.34, y), smooth(0.5, 0.9, arm) * smooth(1.2, 1.25, y) * (1 - near(1.56, 0.03))) * (1 - 0.95 * joint * Math.min(1, low + high))); return [...over(c, BLADE, foot * Math.min(1, low * 1.5)), 0];
        },
    };
