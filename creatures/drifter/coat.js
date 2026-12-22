import { mottle as noise } from "../../bodies/noise.js";
import { DRIFTER_MOUTH, DRIFTER_RIM, mouthFloor } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
const WET = [0.26, 0.028, 0.03];
// (Of the two that glow, what a coat keeps of hair is how much light there is in the skin.)
// The drifter: the blue of deep evening down its back, pearl beneath; pale rings and scars; lights down its sides like a map of stars.
export const coat = {
        rough: 0.42, parts: true, sunk: 0.3, laid: /^(snout|gumj)$/ /* (its lips are coloured as the skin they are laid on) */,
        at([x, y, z], [nx, ny, nz], on) {
            const NIGHT = [0.012, 0.03, 0.085], SLATE = [0.045, 0.095, 0.19], PEARL = [0.5, 0.55, 0.58], ROSE = [0.4, 0.27, 0.28], n1 = noise(2.6 * x, 2.6 * y, 2.6 * z), n2 = noise(9 * x, 9 * y, 9 * z), n3 = noise(30 * x, 30 * y, 30 * z), fin = on(/^leg|^fluke/), head = on(/^head|^jaw|^snout|^gumj/);
            const off = y - DRIFTER_MOUTH.lip(z), mine = head > 0 && z > 0.8, deep = mine ? DRIFTER_RIM.within([x, y, z]) : -1, side = Math.hypot(x, z - 1.009) || 1, out = (nx * x + nz * (z - 1.009)) / side;
            // (What of it is in its mouth: within its lips, between its roof and its floor, and facing into it.)
            const wet = mine ? smooth(0.007, 0.012, deep) * smooth(0.82, 0.84, z) * smooth(0.05, 0.4, Math.max(off < 0 ? ny : -ny, -out)) * (off < 0 ? smooth(-0.0026 * (mouthFloor((1.456 - z) / 0.0026) + 5), -0.0026 * (mouthFloor((1.456 - z) / 0.0026) + 2.5), off) : smooth(0.03, 0.022, off)) : 0;
            const lip = mine ? smooth(-0.012, -0.004, deep) * smooth(0.019, 0.006, Math.abs(off)) * smooth(0.89, 0.91, z) : 0;
            // (Its face goes from dark to pale by how high it is over its lips, not by how it faces, which has the grain of its cells in it.)
            if (head) ny = mix(ny, off < 0 ? -0.55 : Math.min(1, (off - 0.055) / 0.1), head * smooth(0.9, 1.0, z));
            let c = over(NIGHT, SLATE, smooth(0.95, 0.15, ny + 0.25 * n1 + 0.1 * n2)); const low = smooth(0.12, -0.5, ny + 0.16 * n1 + 0.12 * n2); c = over(c, PEARL, low * (1 - 0.45 * fin)); c = over(c, ROSE, 0.3 * low * smooth(0.1, 0.6, n1));
            c = over(c, SLATE, 0.5 * smooth(0.3, 0.7, n2) * (1 - low)); c = over(c, PEARL, 0.4 * fin * smooth(0.4, 0.9, Math.abs(x) / 1.5)); c = over(c, [0.25, 0.35, 0.45], 0.35 * smooth(0.55, 0.7, n3) * (1 - low));
            // (Its lips, dark all along, where its face ends and its mouth begins.)
            c = over(c, [0.016, 0.03, 0.055], lip);
            c = over(c, WET, wet);
            // (Lit: a band along each side from behind its eyes to its tail, spreading over its shoulders; its fins' front edges; its throat's pleats, less.)
            const band = Math.exp(-(((ny - 0.35 - 0.2 * n1) / 0.42) ** 2)) * (1 - fin) * smooth(1.12, 0.8, z), edge = fin * 0.7;
            return [...c, Math.max(0, Math.min(1, Math.max(band, edge, 0.25 * low) * smooth(-0.6, 0.2, n1 + 0.4)))];
        },
    };
