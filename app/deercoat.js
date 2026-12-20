// The deer's colours, hind and stag: a red summer coat, flecked; a dark line down its back from its nape; greyer on its neck and down its legs, pale under and inside them;
// a cream patch about its tail with a dark rim. The stag in his rut: his neck and mane near black at their ends, his belly dark, his haunches the reddest.
//   deerCoat([x, y, z], [nx, ny, nz], on, stag) -> [r, g, b]     (on(/bone/): how much of it goes by those bones)
import { mottle as noise } from "./noise.js";
const mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], clamp(t)));
const RED = [0.142, 0.064, 0.028], RUST = [0.088, 0.036, 0.0155], HOOF = [0.011, 0.0095, 0.009], SAND = [0.26, 0.135, 0.06], GREY = [0.085, 0.056, 0.036], PEAT = [0.018, 0.0105, 0.0065], CREAM = [0.5, 0.39, 0.25], ASH = [0.2, 0.155, 0.11];
export function deerCoat([x, y, z], [nx, ny], on, stag) {
    const X = Math.abs(x), out = nx * Math.sign(x), n1 = noise(5 * x, 5 * y, 5 * z), n2 = noise(17 * x, 17 * y, 12 * z), n3 = noise(70 * x, 60 * y, 24 * z);
    const leg = on(/^leg/), shin = on(/^leg\d\.[23]$/), neck = on(/^neck/), head = on(/^(head|jaw|ear)/), trunk = clamp(1 - leg - neck - head), fore = smooth(0, 0.15, z);
    // Its body: reddest over its haunches and sides, sandier where its flank turns under, streaked all over with darker hairs.
    let c = over(RED, RUST, 0.42 + 0.4 * n1 + 0.22 * smooth(0.2, 0.9, ny)); c = over(c, SAND, 0.55 * smooth(0.15, -0.45, ny + 0.15 * n2) * (1 - neck)); c = over(c, PEAT, 0.28 * smooth(0.1, 0.8, n3) + 0.1 * smooth(0.2, 0.7, n2));
    // Its neck and shoulders greyer, its legs too, darker down their fronts; pale inside them.
    c = over(c, over(GREY, PEAT, 0.25 * smooth(0, 0.7, n3)), clamp(0.6 * neck + 0.35 * trunk * smooth(0.18, 0.42, z + 0.05 * n1)));
    c = over(c, over(GREY, ASH, 0.4 + 0.3 * n2), clamp(0.8 * shin + 0.35 * leg * smooth(0.75, 0.5, y))); c = over(c, PEAT, 0.45 * shin * smooth(0.02, 0.05, X) * smooth(0.5, 0.05, Math.abs(out)) * (0.6 + 0.4 * n2));
    c = over(c, ASH, 0.75 * leg * smooth(-0.2, -0.75, out + 0.12 * n2) * smooth(0.35, 0.6, y));
    // Under it pale (his dark: he has lain in peat); its line down its back, broken at its edges.
    const under = (1 - leg) * (1 - head) * smooth(-0.5, -0.88, ny + 0.12 * n2); c = over(c, stag ? PEAT : over(ASH, CREAM, 0.35), (stag ? 0.75 : 0.7) * under * (1 - 0.6 * neck));
    const line = smooth(0.034 + 0.016 * n2, 0.008, X) * smooth(0.25, 0.75, ny) * (trunk + 0.9 * neck); c = over(c, PEAT, 0.72 * line * smooth(-0.62, -0.5, z));
    // About its tail: cream, its rim dark, its edge in hairs.
    const from = Math.hypot(1.25 * X, 0.8 * (y - 0.93)) + 0.012 * n2 + 0.008 * n3, behind = smooth(-0.5, -0.585, z + 0.25 * Math.max(0, y - 1.0)) * smooth(0.5, 0.0, ny);
    c = over(c, PEAT, 0.6 * behind * smooth(0.175, 0.14, from) * smooth(0.6, 0.68, y)); c = over(c, over(CREAM, SAND, 0.25 * smooth(0, 0.8, n3)), behind * smooth(0.145, 0.115, from) * smooth(0.64, 0.74, y));
    if (stag) {
        // His mane: long and wet, darkest down his throat and at his shoulders.
        const mane = clamp(neck + trunk * smooth(0.3, 0.5, z)); c = over(c, over([0.045, 0.027, 0.017], PEAT, clamp(0.35 + 0.5 * n3 + 0.4 * smooth(0.2, -0.6, ny))), 0.85 * mane);
    }
    c = over(c, HOOF, shin * smooth(0.062, 0.05, y + 0.004 * n3));
    // Its face: darker down its brow, greyer on its cheeks.
    c = over(c, over(GREY, RED, 0.45), 0.7 * head); c = over(c, over(PEAT, RUST, 0.45), 0.6 * head * smooth(0.3, 0.75, ny) * smooth(0.045, 0.02, X + 0.01 * n2) * fore);
    return c;
}
