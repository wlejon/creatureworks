// The deer's coats. A red summer coat, flecked; a dark line down its back from its nape; greyer on its neck and down its legs, pale under and inside them; a cream patch about its tail
// with a dark rim; its face grey, pale about its eyes and its chin, its nose bare and black. The stag in his rut: a mane to his breast, near black, his belly dark, his haunches the reddest.
// (Places are metres on it as it is built, bodies/deer.js.)
import { FAWN, HIND, STAG } from "./deer.js";
import { hash, mottle as noise } from "./noise.js";
const mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], clamp(t)));
const RED = [0.138, 0.064, 0.029], RUST = [0.074, 0.032, 0.0145], SAND = [0.25, 0.13, 0.058], GREY = [0.092, 0.062, 0.041], PEAT = [0.018, 0.0105, 0.0065], CREAM = [0.5, 0.39, 0.25], ASH = [0.2, 0.155, 0.11], BLACK = [0.008, 0.007, 0.007], WET = [0.26, 0.028, 0.03];
/** How far along its neck a place is, from its shoulders (0) to its head (1). */
const N0 = HIND.frame.at[HIND.frame.of.neck0], N1 = HIND.frame.at[HIND.frame.of.head], D = N1.map((v, i) => v - N0[i]), DD = D[1] ** 2 + D[2] ** 2, along = (y, z) => ((y - N0[1]) * D[1] + (z - N0[2]) * D[2]) / DD;
const TIP = 0.994;
const coat = (stag, long) => ([x, y, z], [nx, ny, nz], on) => {
    const { mouth, eye, nose: pad } = stag ? STAG : HIND, X = Math.abs(x), out = nx * Math.sign(x), n1 = noise(5 * x, 5 * y, 5 * z), n2 = noise(17 * x, 17 * y, 12 * z), n3 = noise(70 * x, 60 * y, 24 * z);
    const leg = on(/^leg/), shin = on(/^leg\d\.[23]$/), neck = on(/^neck/), head = on(/^(head|jaw|ear)/), trunk = clamp(1 - leg - neck - head), up = along(y, z);
    // Its body: reddest over its haunches and sides, sandier where its flank turns under, streaked all over with darker hairs.
    let c = over(RED, RUST, 0.42 + 0.4 * n1 + 0.22 * smooth(0.2, 0.9, ny)); c = over(c, SAND, 0.55 * smooth(0.15, -0.45, ny + 0.15 * n2) * (1 - neck)); c = over(c, PEAT, 0.28 * smooth(0.1, 0.8, n3) + 0.1 * smooth(0.2, 0.7, n2));
    // (Darker along its back, and where its blade, its ribs and its haunch go in; the hollow of its flank.)
    c = over(c, RUST, 0.55 * trunk * smooth(0.95, 1.06, y + 0.02 * n1)); c = over(c, PEAT, 0.3 * trunk * (Math.exp(-(((z - 0.19 - 0.25 * (y - 0.85)) / 0.035) ** 2)) + Math.exp(-(((z + 0.3 + 0.2 * (y - 0.85)) / 0.04) ** 2))) * smooth(0.7, 0.8, y) * smooth(1.08, 0.98, y));
    // Its neck and shoulders greyer, its legs too, darker down their fronts; pale inside them.
    c = over(c, over(GREY, PEAT, 0.25 * smooth(0, 0.7, n3)), clamp(0.62 * neck + 0.35 * trunk * smooth(0.18, 0.42, z + 0.05 * n1)));
    c = over(c, over(GREY, ASH, 0.4 + 0.3 * n2), clamp(0.8 * shin + 0.35 * leg * smooth(0.75, 0.5, y))); c = over(c, PEAT, 0.5 * shin * smooth(0.3, 0.9, nz) * (0.6 + 0.4 * n2));
    c = over(c, ASH, 0.75 * leg * smooth(-0.2, -0.75, out + 0.12 * n2) * smooth(0.35, 0.6, y));
    // Under it pale (his dark: he has lain in peat); its line down its back, broken at its edges.
    const under = trunk * smooth(-0.5, -0.88, ny + 0.12 * n2); c = over(c, stag ? PEAT : over(ASH, CREAM, 0.35), (stag ? 0.75 : 0.7) * under);
    const line = smooth(0.034 + 0.016 * n2, 0.008, X) * smooth(0.25, 0.75, ny) * (trunk + 0.9 * neck * smooth(0.95, 0.75, up)); c = over(c, PEAT, 0.72 * line * smooth(-0.6, -0.48, z));
    // About its tail: cream, its rim dark, its edge in hairs.
    const from = Math.hypot(1.15 * X, 0.8 * (y - 0.915)) + 0.012 * n2 + 0.008 * n3, behind = smooth(-0.49, -0.565, z) * smooth(0.5, 0.0, ny);
    c = over(c, PEAT, 0.6 * behind * smooth(0.175, 0.14, from) * smooth(0.6, 0.68, y)); c = over(c, over(CREAM, SAND, 0.25 * smooth(0, 0.8, n3)), behind * smooth(0.148, 0.118, from) * smooth(0.64, 0.74, y));
    c = over(c, over(SAND, RUST, 0.4 + 0.4 * n3), on(/^tail/) * smooth(-0.1, 0.5, ny - 0.4 * nz));
    let hair = (1 - 0.55 * shin) * (1 - 0.15 * head) * (1 + 0.35 * neck * smooth(0.2, -0.6, nz - ny));
    if (stag) {
        // His mane: long and wet, darkest down his throat and before his shoulders, short again behind his jaw.
        const front = smooth(-0.35, 0.75, 0.8 * nz - 0.7 * ny), mane = clamp((neck + trunk * smooth(0.27, 0.46, z + 0.06 * n1) * smooth(0.64, 0.74, y)) * smooth(1.02, 0.84, up)) * (0.35 + 0.65 * front);
        c = over(c, over([0.05, 0.029, 0.018], PEAT, clamp(0.35 + 0.5 * n3 + 0.45 * front)), 0.95 * clamp(1.4 * mane)); hair = mix(hair, long, mane);
    }
    if (head > 0.02) {
        // Its face: darker down its brow and its nose, greyer on its cheeks; pale round its eye, behind its nose and on its chin; a dark spot at its lip's corner, where its teeth hold.
        const back = TIP - z, lip = y - mouth.lip(z), e = Math.hypot(X - eye.at[0], y - eye.at[1], z - eye.at[2]), h = (v) => head * v;
        c = over(c, over(GREY, RED, 0.4 + 0.2 * n2), h(0.8)); c = over(c, over(PEAT, RUST, 0.5), h(0.62 * smooth(0.25, 0.7, ny) * smooth(0.05, 0.02, X + 0.01 * n2) * smooth(0.02, 0.08, back)));
        c = over(c, [0.2, 0.075, 0.03], h(0.6 * smooth(0.25, 0.31, back) * smooth(0.1, 0.6, ny)));   // the red tuft on its crown
        c = over(c, over(ASH, CREAM, 0.3), h(0.36 * smooth(0.056, 0.026, e + 0.008 * n2) + 0.75 * smooth(-0.25, -0.75, ny) * smooth(0.28, 0.2, back) + 0.6 * smooth(0.07, 0.045, back)));
        c = over(c, CREAM, h(0.8 * smooth(0.004, -0.004, lip) * smooth(0.075, 0.05, back))); c = over(c, PEAT, h(0.85 * smooth(0.026, 0.012, Math.hypot(back - 0.107, lip + 0.011))));
        // (The dark slit before its eye; its eye's rim.)
        const t = clamp((z - 0.79) / 0.03), slit = Math.hypot(z - mix(0.79, 0.818, t), y - mix(1.365, 1.342, t)); c = over(c, BLACK, h(0.8 * smooth(0.007, 0.003, slit) * smooth(0.2, 0.6, out)));
        // (Its hair stops at its nose's pad, bodies/nose.js; the skin under that is black.)
        const nose = h(pad.on([x, y, z])), lips = h(smooth(0.005, 0.002, Math.abs(lip)) * smooth(0.12, 0.1, back) * (1 - 0.75 * on(/^jaw/))), rim = h(smooth(1.45, 1.2, e / eye.r)), w = mix(0.018, 0.031, smooth(0.015, 0.08, back)) * smooth(0.112, 0.09, back), wet = h(mouth.inside([x, y, z], ny) * smooth(0.82 * w, 0.6 * w, X));
        c = over(c, BLACK, Math.max(nose, 0.8 * lips, rim)); c = over(c, WET, wet);
        hair *= 1 - head * (1 - mix(0.18, 0.75, smooth(0.04, 0.28, back))); hair *= (1 - wet) * (1 - nose) * (1 - 0.7 * lips) * (1 - rim);
    }
    return [...c, clamp(hair * smooth(0.05, 0.062, y) / long)];
};
/** A fawn's: hers, each place of it coloured as that place is on her, redder and paler beneath, and spotted white, in two rows along each side of its back and strewn below them. (A spot: the nearest of one put somewhere in each box of a net, most boxes having one.) */
const hers = coat(false, 1.3), BOX = 0.078;
const spots = (u, v) => { let far = 9; const i = Math.floor(u / BOX), j = Math.floor(v / BOX); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const p = i + a, q = j + b; if (q < 0 || (q > 1 && hash(p, q, 7) < 0.2)) continue; const loose = q < 2 ? 0.25 : 0.75, x = (p + 0.5 + loose * (hash(p, q, 1) - 0.5) + 0.5 * (q & 1)) * BOX - u, y = (q + 0.5 + loose * (hash(p, q, 2) - 0.5)) * BOX - v, r = 0.75 + 0.5 * hash(p, q, 3); far = Math.min(far, Math.hypot(0.62 * (x + 0.45 * y), y - 0.2 * x) / r); } return far; };
const fawns = ([x, y, z], n, on) => {
    const p = FAWN.grown([x, y, z], on), [X, Y, Z] = p, c = hers(p, n, on), leg = on(/^leg/), neck = on(/^neck/), head = on(/^(head|jaw|ear)/), thigh = on(/^leg\d\.0$/), side = clamp(1 - neck - head - leg + 0.85 * thigh), rough = noise(60 * X, 60 * Y, 24 * Z);
    let k = over(c.slice(0, 3), [0.21, 0.08, 0.026], 0.42 * clamp(1 - head - 0.8 * leg + 0.6 * thigh) * smooth(-0.5, 0.2, n[1])); k = over(k, [0.3, 0.2, 0.115], 0.4 * leg * (1 - thigh) + 0.3 * smooth(0.0, -0.6, n[1]) * (1 - head));
    // (How far down from its back's line, over the round of it.)
    const top = 1.125 - 0.35 * Math.max(0, Z - 0.25) - 0.5 * Math.max(0, -Z - 0.38), down = Math.max(0, top - Y) + 0.65 * Math.abs(X) * smooth(0.2, 0.02, top - Y) - 0.022, spot = smooth(0.0205, 0.0125, spots(Z + 0.02 * rough * 0.3, down) + 0.004 * rough);
    k = over(k, [0.62, 0.52, 0.4], 0.9 * spot * side * smooth(0.005, 0.02, down) * smooth(0.5, 0.4, down + 0.05 * rough) * smooth(0.5, 0.4, Z) * smooth(-0.6, -0.53, Z));
    return [...k, c[3]];
};
/** (Its hair as it lies on it, m; his mane four times as long: `hair.length` is the longest, and what `at` gives is of that.) */
const LIES = 0.016;
export const FAWN_COAT = { rough: 0.8, parts: true, sunk: 0.5, hair: { length: LIES, shells: 28, density: 1300, maxDist: 60 }, at: fawns };
export const HIND_COAT = { rough: 0.75, parts: true, sunk: 0.5, hair: { length: LIES * 1.3, shells: 26, density: 900, maxDist: 60 }, at: coat(false, 1.3) }, STAG_COAT = { rough: 0.75, parts: true, sunk: 0.5, hair: { length: LIES * 6, shells: 44, density: 620, maxDist: 60 }, at: coat(true, 6) };
