// What the three made from words alone are covered in (coat.js's COATS): scales, hide and bone, no hair. Colours linear; what is finer is each one's skin module (viewer/skins/).
import { BREAKER_MOUTH } from "./breaker.js";
import { COIL_MOUTH } from "./coil.js";
import { CROON_MOUTH, KNOBS } from "./croon.js";
import { STILT, STILTLING } from "./stilt.js";
import { TOR_EYE, TOR_MOUTH, slabs } from "./tor.js";
import { DRAGON_MOUTH } from "./dragon.js";
import { DRIFTER_MOUTH } from "./drifter.js";
import { GIANT_MOUTH } from "./giant.js";
import { HORSE_MOUTH, HORSE_NOSTRIL } from "./horse.js";
import { LUME_MOUTH } from "./lume.js";
import { mottle as noise } from "./noise.js";
import { PENDLE_MOUTH } from "./pendle.js";
import { SCOLD_MOUTH } from "./scold.js";
import { SPRITE_MOUTH } from "./sprite.js";
import { BLADE, SHELL, SINEW } from "./warden.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
/** The inside of a mouth: the skins know it by its red. */
const WET = [0.26, 0.028, 0.03];
export const WONDERCOATS = {
    // The giant: hung all over with hair like moss, green as a wet stone on its shoulders, dry as straw on its belly; its face, its ears, its hands and its feet bare, and like bark.
    giant: {
        hair: { length: 0.17, shells: 63, density: 300, maxDist: 40, clump: 0.04 }, hangs: 1, rough: 0.85, sunk: 0.12, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            // (Its hair is the brown of the earth under it; only what is turned to the sky is green, as on a stone. Its skin is a beast's, grey and brown, a little warmer where the blood is near.)
            const MOSS = [0.036, 0.048, 0.015], DEEP = [0.017, 0.014, 0.009], OLIVE = [0.048, 0.038, 0.024], STRAW = [0.115, 0.093, 0.058], BARK = [0.125, 0.1, 0.08], WARM = [0.185, 0.125, 0.1], DARK = [0.048, 0.038, 0.032];
            const n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), head = on(/^head|^jaw|^nose|^brow|^smile/), nose = on(/^nose/), ear = on(/^ear/), hand = on(/^hand/), finger = on(/^[abc]1?[+-]|^thumb/), toe = on(/^leg\d\.3$/), foot = on(/^leg\d\.2$/), fore = on(/^fore|^leg\d\.1$/), a = Math.abs(x);
            let c = over(OLIVE, DEEP, smooth(-0.1, 0.5, n1 + 0.5 * n2) * 0.75); c = over(c, MOSS, 0.85 * smooth(0.05, 0.75, ny + 0.45 * n1 + 0.25 * n2 - 0.25 * nz) * smooth(0.9, 1.5, y)); c = over(c, STRAW, 0.45 * smooth(0.1, 0.4, z) * smooth(1.75, 1.2, y) * smooth(0.35, 0.95, nz + 0.3 * n2) * (1 - head)); c = over(c, STRAW, 0.35 * fore);
            // Bare: its face inside a ring of hair, its ears, the palms and fingers, the toes and the front of its feet.
            // (Its face by its picture's pixels: X back, Y down, O out. Its hair comes down to its temples and before its ears; its beard from there round under its lip.)
            const X = 525 - z / 0.00235, Y = 1046 - y / 0.00235, O = a / 0.00235, face = head * smooth(412, 400, X + 6 * n2) * smooth(90, 101, Y - 0.011 * O * O + 5 * n2) * smooth(264, 254, Y + 1.7 * Math.max(0, O - 37) + 5 * n2), palm = hand * smooth(0.765, 0.7, y + 0.05 * n2), sole = foot * Math.max(smooth(0.13, 0.22, z) * smooth(0.16, 0.12, y), smooth(0.05, 0.03, y));
            const bare = Math.max(face, nose, smooth(0.3, 0.7, ear), smooth(0.2, 0.6, finger), palm, smooth(0.15, 0.5, toe), sole); let b = over(BARK, WARM, 0.55 * Math.max(nose, finger) + 0.3 * smooth(-0.2, 0.5, n1)); b = over(b, DARK, 0.45 * smooth(0.1, 0.6, n2) * (1 - 0.7 * face));
            // (Blood near the skin: the end of its nose, its cheeks, the rims of its ears, its lips. Grey about its eyes.)
            b = over(b, [0.26, 0.125, 0.095], face * (0.5 * smooth(52, 40, Math.hypot(X - 372, Y - 196, O - 48) * 2.2) + 0.55 * nose * smooth(188, 204, Y))); b = over(b, [0.17, 0.086, 0.074], 0.7 * face * smooth(8, 4, Math.abs(Y - 249)) * smooth(38, 33, O) * smooth(372, 362, X)); b = over(b, [0.085, 0.06, 0.052], 0.6 * face * smooth(26, 15, Math.hypot(Y - 167, O - 32))); c = over(c, b, bare);
            c = over(c, [0.26, 0.05, 0.045], smooth(0.5, 0.95, Math.abs(ny)) * (head ? 1 : 0) * GIANT_MOUTH.inside([x, y, z], ny) * smooth(2, 7, X - 338 - 22 * (O / 35) ** 2));
            // (Longest under its jaw, on its forearms and its shins; short on its crown and its shoulders, as moss is.)
            const beard = 0.5 * head * smooth(1.95, 1.84, y), crown = head * smooth(2.0, 2.12, y); return [...c, Math.max(0, Math.min(1, (1 - bare) * (1 - 0.6 * crown) * (1 - 0.5 * head) * (0.62 + 0.38 * Math.max(beard, fore) + 0.1 * n1) * (1 - 0.45 * foot) * (1 - 0.5 * hand)))];
        },
    },
    // The twain: umber hair to its shins, ochre where the sun has it, black and matted at its hem; a ruff about its shoulders, longest of all, that its necks stand up out of. Its feet bare horn.
    twain: {
        hair: { length: 0.3, shells: 63, density: 260, maxDist: 40, clump: 0.06 }, hangs: 1, rough: 0.85, sunk: 0.1, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const UMBER = [0.085, 0.045, 0.02], DEEP = [0.026, 0.014, 0.008], OCHRE = [0.26, 0.135, 0.04], HORN = [0.13, 0.1, 0.085], n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), foot = on(/^leg\d\.3$/), shin = on(/^leg\d\.2$/), limb = on(/^leg/);
            let c = over(UMBER, DEEP, smooth(-0.05, 0.55, n1 + 0.4 * n2)); c = over(c, OCHRE, 0.8 * smooth(0.1, 0.75, ny + 0.5 * n1) * smooth(0.5, 0.75, y)); c = over(c, OCHRE, 0.35 * smooth(0.2, 0.5, n2)); c = over(c, DEEP, 0.7 * smooth(0.45, 0.25, y));
            const bare = Math.max(foot, 0.9 * shin * smooth(0.22, 0.12, y)); c = over(c, HORN, bare); const ruff = smooth(0.12, 0.3, z) * smooth(0.55, 0.75, y) * (1 - Math.min(1, limb));
            return [...c, Math.max(0, Math.min(1, (1 - bare) * (0.62 + 0.38 * ruff + 0.12 * n1) * (1 - 0.35 * Math.min(1, limb))))];
        },
    },
    // One of its heads: bare skin, dusky rose going to slate behind, wrinkled; a cream muzzle; red hair standing on its crown, down its nape, in a beard under its jaw and on its brows.
    scold: {
        hair: { length: 0.13, shells: 48, density: 420, maxDist: 20, clump: 0.018 }, rough: 0.6, sunk: 0.1, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const ROSE = [0.29, 0.135, 0.115], SLATE = [0.11, 0.085, 0.09], CREAM = [0.56, 0.4, 0.27], RUST = [0.42, 0.115, 0.022], PINK = [0.42, 0.18, 0.16], n1 = noise(7 * x, 7 * y, 7 * z), n2 = noise(26 * x, 26 * y, 26 * z), head = on(/^head|^jaw|^brow/), neck = on(/^neck|^pelvis/), a = Math.abs(x);
            let c = over(ROSE, SLATE, smooth(-0.35, 0.55, n1 * 0.8 - nz * 0.6)); c = over(c, CREAM, head * smooth(0.1, 0.24, z + 0.04 * n1 + 0.25 * (0.93 - y))); c = over(c, PINK, 0.6 * smooth(0.3, 0.37, z)); c = over(c, [0.2, 0.09, 0.09], 0.6 * smooth(0.055, 0.04, Math.abs(Math.hypot(a - 0.065, y - 0.973, z - 0.09) - 0.02)));
            const mouth = (head ? 1 : 0) * smooth(0.5, 0.9, Math.abs(ny)) * SCOLD_MOUTH.inside([x, y, z], ny); c = over(c, [0.26, 0.035, 0.035], mouth);
            // (Hair: its crown, its nape all the way down, its beard, its brows.)
            const crown = head * smooth(1.015, 1.045, y + 0.1 * n2) * smooth(0.055, 0.03, a) * smooth(0.06, 0.02, z), nape = smooth(0.045, 0.02, a) * smooth(-0.35, -0.75, nz) * smooth(0.0, -0.03, z) * smooth(1.04, 0.98, y), beard = smooth(0.86, 0.83, y) * smooth(0.7, 0.78, y) * smooth(0.0, 0.5, nz) * smooth(0.055, 0.025, a) * smooth(0.16, 0.1, z), brow = on(/^brow/) * smooth(0.45, 0.8, on(/^brow/)) * smooth(0.0, 0.5, ny), long = Math.max(crown, 0.5 * nape, 0.75 * beard * (1 - mouth), 0.17 * brow);
            c = over(c, over(RUST, [0.2, 0.04, 0.012], smooth(0, 0.5, n2)), smooth(0.04, 0.12, long)); return [...c, Math.max(0, Math.min(1, Math.max(0.028 * (1 - mouth), long * (0.85 + 0.3 * n2))))];
        },
    },
    // The warden: sinew under its plates; its legs and arms shell too, dark at their joints, black where it stands on them. (Its plates have their own: warden.js.)
    warden: {
        rough: 0.4, parts: true,
        at([x, y, z], n, on) {
            const near = (Y, w) => smooth(w, 0.4 * w, Math.abs(y - Y)), low = on(/^leg\d\.[123]/), high = on(/^leg\d\.0/), arm = on(/^arm/), joint = Math.max(near(0.702, 0.03), near(0.224, 0.016), near(1.155, 0.045)), foot = smooth(0.19, 0.15, y);
            let c = over(SINEW, SHELL, Math.max(smooth(0.4, 0.8, low), smooth(0.5, 0.9, high) * smooth(1.42, 1.34, y), smooth(0.5, 0.9, arm) * smooth(1.2, 1.25, y) * (1 - near(1.56, 0.03))) * (1 - 0.95 * joint * Math.min(1, low + high))); return [...over(c, BLADE, foot * Math.min(1, low * 1.5)), 0];
        },
    },
    // The bloom: a bulb the colour of an onion, twigs of roots, a green stalk; its thin parts have their own (bloom.js).
    bloom: {
        rough: 0.6, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const ONION = [0.34, 0.19, 0.085], BARK = [0.16, 0.105, 0.06], GREEN = [0.12, 0.2, 0.045], CUP = [0.2, 0.26, 0.07], n1 = noise(6 * x, 6 * y, 6 * z), root = on(/^arm/);
            let c = over(ONION, [0.24, 0.08, 0.05], smooth(-0.2, 0.5, n1)); c = over(c, GREEN, smooth(0.38, 0.5, y) * (1 - root)); c = over(c, BARK, smooth(0.2, 0.7, root)); c = over(c, CUP, smooth(1.1, 1.15, y)); c = over(c, [0.012, 0.002, 0.004], smooth(1.185, 1.2, y + 0.02 * ny)); return [...c, 0];
        },
    },
    // The old one of the reef: wine red; all the rest is its skin module's, for it changes as it feels.
    reef: {
        rough: 0.4, parts: true, sunk: -0.1,
        at([x, y, z], [nx, ny, nz], on) {
            const WINE = [0.2, 0.018, 0.026], CORAL = [0.46, 0.055, 0.028], n1 = noise(4 * x, 4 * y, 4 * z), muzzle = smooth(0.1, 0.24, z) * smooth(0.74, 0.62, y) * smooth(0.2, 0.08, Math.abs(x)) * smooth(0.42, 0.5, y);
            let c = over(WINE, CORAL, 0.35 + 0.45 * n1 + 0.5 * muzzle); c = over(c, [0.5, 0.11, 0.08], 0.5 * on(/^ear/)); return [...c, 0];
        },
    },
    // The coil: its scales' colours are its skin module's (each scale one colour); here only how dark it is above and how pale beneath, and its mouth.
    coil: {
        rough: 0.34, parts: true, sunk: 0.25,
        at([x, y, z], [nx, ny, nz], on) {
            const BACK = [0.012, 0.03, 0.03], SIDE = [0.02, 0.062, 0.055], BELLY = [0.42, 0.4, 0.26], n1 = noise(3 * x, 3 * y, 3 * z), head = on(/^head|^jaw/);
            let c = over(BACK, SIDE, smooth(0.8, -0.1, ny + 0.2 * n1)); c = over(c, BELLY, smooth(-0.5, -0.72, ny));
            c = over(c, [0.36, 0.09, 0.1], (head ? 1 : 0) * smooth(0.6, 0.9, Math.abs(ny)) * COIL_MOUTH.inside([x, y, z], ny));
            return [...c, 0];
        },
    },
    // The great dragon: black as iron down its back, the dark red of a banked fire along its flanks; broad plates of old gold down its throat and belly; its face worn, its feet near black.
    dragon: {
        rough: 0.5, parts: true, sunk: 0.35,
        at([x, y, z], [nx, ny, nz], on) {
            const IRON = [0.012, 0.011, 0.013], EMBER = [0.085, 0.016, 0.009], RUST = [0.15, 0.045, 0.016], GOLD = [0.3, 0.185, 0.075], PALE = [0.42, 0.3, 0.15], SHANK = [0.02, 0.015, 0.015];
            const n1 = noise(4 * x, 4 * y, 4 * z), n2 = noise(15 * x, 15 * y, 15 * z), n3 = noise(45 * x, 45 * y, 45 * z), neck = on(/^neck/), head = on(/^head|^ear|^jaw/), limb = on(/^leg/), low = on(/^leg\d\.[23]$/), tail = on(/^tail/);
            const down = mix(-ny, 0.75 * nz - 0.66 * ny, neck), out = nx * Math.sign(x);
            let c = over(IRON, EMBER, smooth(0.75, -0.2, ny + 0.2 * n1) * (0.75 + 0.25 * n2) * (1 - 0.5 * tail)); c = over(c, RUST, 0.5 * smooth(0.25, -0.45, ny + 0.25 * n2) * (1 - limb) * (1 - neck * 0.4));
            c = over(c, RUST, 0.55 * limb * smooth(-0.1, -0.8, out + 0.2 * n1));
            const plates = (1 - limb) * (1 - head) * smooth(0.6, 0.74, down + 0.02 * n2) * smooth(-2.6, -1.4, z); c = over(c, over(GOLD, PALE, 0.5 + 0.5 * n1), plates);
            c = over(c, SHANK, 0.9 * low); c = over(c, IRON, 0.35 * smooth(0.2, 0.75, n2) * (1 - plates));
            // (Its face: scarred and paler along its brow and its nose, its lips dark; its jaw gold beneath.)
            const face = head * smooth(1.36, 1.46, z), lip = smooth(0.028, 0.01, Math.abs(y - (1.806 + 0.02 * smooth(1.7, 1.5, z)))) * smooth(1.49, 1.54, z);
            c = over(c, over(IRON, [0.1, 0.05, 0.03], 0.45 + 0.4 * n3), 0.8 * face); c = over(c, over(GOLD, RUST, 0.5), 0.75 * head * smooth(0.45, 0.8, -ny) * smooth(1.82, 1.78, y)); c = over(c, [0.03, 0.01, 0.008], 0.85 * lip * face);
            c = over(c, WET, (head || on(/^jaw/) ? 1 : 0) * DRAGON_MOUTH.inside([x, y, z], ny));
            return [...c, 0];
        },
    },
    // The small one: a jewel, green as a beetle down its back and blue along its sides, freckled gold, its belly cream, its toes copper.
    sprite: {
        rough: 0.34, parts: true, sunk: 0.1,
        at([x, y, z], [nx, ny, nz], on) {
            const GREEN = [0.012, 0.15, 0.07], TEAL = [0.008, 0.1, 0.13], BLUE = [0.02, 0.04, 0.2], CREAM = [0.6, 0.43, 0.2], COPPER = [0.3, 0.11, 0.035], GOLD = [0.75, 0.48, 0.09];
            const n1 = noise(6 * x, 6 * y, 6 * z), n2 = noise(24 * x, 24 * y, 24 * z), n3 = noise(60 * x, 60 * y, 60 * z), head = on(/^head|^ear|^jaw/), limb = on(/^leg/), low = on(/^leg\d\.[23]$/), tail = on(/^tail/), far = smooth(-0.7, -2.4, z);
            let c = over(GREEN, TEAL, smooth(0.75, 0.15, ny + 0.25 * n1)); c = over(c, BLUE, 0.85 * smooth(0.3, -0.25, ny + 0.2 * n1) * (1 - 0.5 * limb));
            c = over(c, CREAM, (1 - limb) * (1 - 0.8 * far) * smooth(0.35, 0.75, -ny + 0.12 * n2)); c = over(c, CREAM, 0.5 * limb * smooth(0.3, 0.9, -nx * Math.sign(x)));
            // (A line of gold along each side from its eye to its tail, broken into drops; freckles over its back.)
            const line = smooth(0.2, 0.05, Math.abs(ny - 0.22 + 0.1 * n1)) * smooth(0.0, 0.5, Math.sin(2 * Math.PI * (z + 0.02 * n2) / 0.115)) * (1 - limb) * (1 - head); c = over(c, GOLD, 0.9 * line); c = over(c, GOLD, 0.8 * smooth(0.5, 0.62, n2) * smooth(0.1, 0.5, ny) * (1 - tail));
            c = over(c, COPPER, 0.85 * low); c = over(c, over(COPPER, [0.1, 0.03, 0.12], 0.5 + 0.5 * n1), far);
            // (Its face: a dark mask through its eyes, its lips and throat cream.)
            const mask = head * smooth(0.16, 0.09, Math.hypot((y - 0.852) * 1.5, (z - 1.32) * 0.75)) ; c = over(c, [0.012, 0.03, 0.05], 0.75 * mask); c = over(c, CREAM, 0.9 * head * smooth(0.762, 0.742, y + 0.004 * n3)); c = over(c, GOLD, 0.7 * head * smooth(1.46, 1.58, z) * smooth(0.75, 0.78, y)); c = over(c, WET, (head || on(/^jaw/) ? 1 : 0) * SPRITE_MOUTH.inside([x, y, z], ny));
            return [...c, 0];
        },
    },
    // (Of the two that glow, what a coat keeps of hair is how much light there is in the skin.)
    // The drifter: the blue of deep evening down its back, pearl beneath; pale rings and scars; lights down its sides like a map of stars.
    drifter: {
        rough: 0.42, parts: true, sunk: 0.3,
        at([x, y, z], [nx, ny, nz], on) {
            const NIGHT = [0.012, 0.03, 0.085], SLATE = [0.045, 0.095, 0.19], PEARL = [0.5, 0.55, 0.58], ROSE = [0.4, 0.27, 0.28], n1 = noise(2.6 * x, 2.6 * y, 2.6 * z), n2 = noise(9 * x, 9 * y, 9 * z), n3 = noise(30 * x, 30 * y, 30 * z), fin = on(/^leg|^fluke/), head = on(/^head|^jaw/);
            let c = over(NIGHT, SLATE, smooth(0.95, 0.15, ny + 0.25 * n1 + 0.1 * n2)); const low = smooth(0.12, -0.5, ny + 0.16 * n1 + 0.12 * n2); c = over(c, PEARL, low * (1 - 0.45 * fin)); c = over(c, ROSE, 0.3 * low * smooth(0.1, 0.6, n1));
            c = over(c, SLATE, 0.5 * smooth(0.3, 0.7, n2) * (1 - low)); c = over(c, PEARL, 0.4 * fin * smooth(0.4, 0.9, Math.abs(x) / 1.5)); c = over(c, [0.25, 0.35, 0.45], 0.35 * smooth(0.55, 0.7, n3) * (1 - low));
            c = over(c, WET, (head ? 1 : 0) * DRIFTER_MOUTH.inside([x, y, z], ny));
            // (Lit: a band along each side from behind its eyes to its tail, spreading over its shoulders; its fins' front edges; its throat's pleats, less.)
            const band = Math.exp(-(((ny - 0.35 - 0.2 * n1) / 0.42) ** 2)) * (1 - fin) * smooth(1.12, 0.8, z), edge = fin * 0.7;
            return [...c, Math.max(0, Math.min(1, Math.max(band, edge, 0.25 * low) * smooth(-0.6, 0.2, n1 + 0.4)))];
        },
    },
    // The lume: black, with the violet a starling has; light in rows from its face to its tail's tip, down its legs, along its crest.
    lume: {
        rough: 0.4, parts: true, sunk: 0.2,
        at([x, y, z], [nx, ny, nz], on) {
            const BLACK = [0.008, 0.008, 0.014], VIOLET = [0.03, 0.016, 0.06], ASH = [0.05, 0.05, 0.07], n1 = noise(4 * x, 4 * y, 4 * z), n2 = noise(16 * x, 16 * y, 16 * z), head = on(/^head|^jaw|^neck2/), limb = on(/^leg/), low = on(/^leg\d\.[23]$/), tail = on(/^tail/);
            let c = over(BLACK, VIOLET, smooth(0.8, -0.1, ny + 0.3 * n1)); c = over(c, ASH, 0.6 * smooth(-0.1, -0.8, ny + 0.2 * n2) * (1 - limb)); c = over(c, VIOLET, 0.6 * low);
            c = over(c, WET, (head ? 1 : 0) * smooth(0.7, 0.92, Math.abs(ny)) * LUME_MOUTH.inside([x, y, z], ny));
            const line = Math.exp(-(((ny - 0.2) / 0.5) ** 2)) * (1 - limb), leg = limb * smooth(0.1, 0.8, nx * Math.sign(x)) * 0.9, face = on(/^head/) * smooth(-0.3, 0.3, ny);
            return [...c, Math.max(0, Math.min(1, Math.max(line, leg, 0.8 * face, tail)))];
        },
    },
    // The horse: a bay. Red brown, darker along its back, golden at its flanks and inside its legs; black from its knees and hocks down, round its muzzle and at its ears' rims; a star on its brow, and one white sock.
    horse: {
        hair: { length: 0.009, shells: 16, density: 1300, maxDist: 25 }, rough: 0.5, parts: true, sunk: 0.15,
        at([x, y, z], [nx, ny, nz], on) {
            const BAY = [0.072, 0.025, 0.0105], DEEP = [0.028, 0.0105, 0.006], GOLD = [0.14, 0.06, 0.025], BLACK = [0.013, 0.01, 0.009], GREY = [0.045, 0.037, 0.034], WHITE = [0.68, 0.63, 0.56], n1 = noise(3.5 * x, 3.5 * y, 3.5 * z), n2 = noise(16 * x, 16 * y, 16 * z), n3 = noise(60 * x, 60 * y, 60 * z);
            const head = on(/^(head|jaw)$/), limb = on(/^leg\d\.[123]$/), hind = on(/^leg[02]/), tail = on(/^tail\d?$/);
            let c = over(BAY, DEEP, 0.75 * smooth(0.25, 0.95, ny + 0.25 * n1)); c = over(c, GOLD, 0.6 * smooth(0.1, -0.75, ny + 0.25 * n1) * (1 - limb)); c = over(c, GOLD, 0.35 * smooth(0.2, 0.8, -nx * Math.sign(x)) * on(/^leg/) * smooth(0.6, 0.8, y));
            // (Dapples, hardly to be seen, over its haunches and its barrel.)
            c = over(c, GOLD, 0.16 * smooth(0.15, 0.5, noise(19 * x, 19 * y, 19 * z)) * (1 - head) * (1 - limb) * smooth(0.95, 1.05, y));
            const knee = hind > 0.5 ? 0.64 : 0.6, points = smooth(knee + 0.16, knee - 0.06, y + 0.05 * n1 + 0.03 * n2) * on(/^leg/); c = over(c, BLACK, 0.96 * points);
            c = over(c, BLACK, 0.85 * tail); c = over(c, BLACK, 0.5 * smooth(0.035, 0.012, Math.abs(x) + 0.01 * n2) * smooth(0.6, 0.95, ny) * (1 - head));   // a dark line down its back
            const sock = on(/^leg0/) * smooth(0.25, 0.2, y + 0.025 * n2 + 0.02 * n1); c = over(c, WHITE, sock);
            if (head > 0.3) {
                // (Places on its head, in metres from the tip of its nose, up along its face.)
                const dy = y - 1.65, dz = z - 1.49, up = 0.77 * dy - 0.64 * dz, e = Math.hypot((Math.abs(x) - 0.1) * 0.7, y - 1.896, z - 1.22);
                const muzzle = smooth(0.2, 0.06, up + 0.02 * n1 + 0.015 * n2); c = over(c, GREY, 0.9 * muzzle * head); c = over(c, BLACK, 0.7 * smooth(0.06, 0.03, e)); c = over(c, GOLD, 0.35 * smooth(0.1, 0.06, e) * smooth(0.04, 0.06, e) * (1 - muzzle));
                // (A star that runs out downward in a narrow snip, its edge ragged.)
                const star = Math.min(Math.abs(x - 0.004) / Math.max(0.004, 0.026 * smooth(0.2, 0.4, up) * smooth(0.455, 0.405, up)), 9) + 0.5 * n2 + 0.3 * n3; c = over(c, WHITE, smooth(1.1, 0.8, star) * smooth(0.22, 0.26, up) * smooth(0.46, 0.44, up) * smooth(0.1, 0.4, nz));
                // (Its nostril: dark, and darker in it.)
                const [A, B] = HORSE_NOSTRIL, ab = B.map((v, i) => v - A[i]), p = [0.4 * (Math.abs(x) - A[0] + 0.015), y - A[1] - 0.008, z - A[2] + 0.012], k = Math.max(0, Math.min(1, (p[0] * ab[0] + p[1] * ab[1] + p[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2))), hole = Math.hypot(...p.map((v, i) => v - k * ab[i])); c = over(c, [0.006, 0.004, 0.004], 0.95 * smooth(0.024, 0.014, hole));
                const wet = HORSE_MOUTH.inside([x, y, z], ny) * head; c = over(c, [0.09, 0.03, 0.028], wet);
                return [...c, Math.max(0, (1 - wet) * mix(0.75, 0.15, muzzle) * (1 - 0.8 * smooth(0.045, 0.025, e)) * smooth(0.02, 0.035, hole))];
            }
            return [...c.map((v) => v * (1 + 0.12 * n2)), mix(1, 0.75, limb)];
        },
    },
    // The shag: russet locks going cream at its breast, its feet and its ears' tips; its snout and lips bare, the pink of a tongue gone grey.
    shag: {
        hair: { length: 0.34, shells: 63, density: 240, maxDist: 40, clump: 0.055 }, hangs: 1, rough: 0.8, sunk: 0.1,
        at([x, y, z], [nx, ny, nz], on) {
            const RUST = [0.27, 0.095, 0.026], DEEP = [0.12, 0.038, 0.012], CREAM = [0.62, 0.43, 0.24], PINK = [0.34, 0.2, 0.185], n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), head = on(/^head/), nose = on(/^trunk/) + on(/^jaw/), ear = on(/^ear|^lobe|^flap/), tip = on(/^flap/), limb = on(/^leg\d\.[123]$/), foot = on(/^leg\d\.3$/);
            let c = over(RUST, DEEP, 0.75 * smooth(0.0, 0.6, n1 + 0.4 * n2)); c = over(c, CREAM, smooth(0.2, -0.65, ny + 0.3 * n1) * 0.8); c = over(c, CREAM, 0.85 * limb * smooth(0.5, 0.15, y)); c = over(c, CREAM, 0.75 * tip + 0.2 * ear); c = over(c, CREAM, 0.55 * smooth(0.75, 0.98, z) * head * (1 - nose));
            // (About its eyes and down its snout it is bare.)
            const e = Math.hypot((Math.abs(x) - 0.21) * 0.9, y - 0.68, z - 0.94), bare = Math.max(smooth(0.35, 0.8, nose), smooth(0.125, 0.085, e), smooth(0.93, 1.0, z) * smooth(0.75, 0.66, y) * smooth(0.19, 0.12, Math.abs(x)) * head); c = over(c, PINK, bare); c = over(c, [0.2, 0.11, 0.1], 0.5 * bare * smooth(0, 0.5, n2));
            const long = (1 - bare) * (head ? mix(0.42, 1, smooth(0.95, 0.7, z)) : 1) * (1 - 0.55 * limb) * (1 - 0.6 * foot) * (1 - 0.5 * Math.min(1, ear)); return [...c, Math.max(0, Math.min(1, long * (0.85 + 0.15 * n1)))];   // (its ears are thin: hair as long as its body's would come through them)
        },
    },
    // The pendle: fur the blue green of the lichen it hangs among, darker to its back, straw at its throat; a pale heart of a face with a plum-dark mask; its long arms plum, ringed pale as a birch is.
    pendle: {
        hair: { length: 0.2, shells: 63, density: 330, maxDist: 60, clump: 0.035 }, hangs: 1, rough: 0.85, sunk: 0.35, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const TEAL = [0.035, 0.095, 0.085], DEEP = [0.012, 0.03, 0.034], STRAW = [0.36, 0.29, 0.15], PALE = [0.6, 0.5, 0.34], PLUM = [0.055, 0.02, 0.04], DARK = [0.02, 0.011, 0.016], n1 = noise(3 * x, 3 * y, 3 * z), n2 = noise(11 * x, 11 * y, 11 * z), h = y / 4 - 0.56, f = z / 4, a = Math.abs(x) / 4;
            const arm = on(/^(arm|fore)/), hand = on(/^(hand|[abc]1?)[+-]$/), limb = on(/^(shin|foot)/), foot = on(/^foot/), tail = on(/^tail/), far = smooth(0.4, 0.46, h), head = on(/^(head|jaw)/);
            let c = over(TEAL, DEEP, 0.85 * smooth(0.05, -0.1, f + 0.03 * n1) + 0.3 * smooth(0.1, 0.5, n2)); c = over(c, STRAW, 0.75 * smooth(0.19, 0.13, h + 0.02 * n1) * smooth(0.0, 0.07, f)); c = over(c, [0.07, 0.16, 0.11], 0.5 * smooth(0.28, 0.36, h + 0.02 * n2) * smooth(-0.08, 0.02, f));
            // (Its face: two lobes over its eyes that come together under its mouth.)
            const face = smooth(0.0, 0.035, f) * Math.max(smooth(0.066, 0.05, Math.hypot(a - 0.044, (h - 0.265) * 0.95) + 0.005 * n2), smooth(0.056, 0.042, Math.hypot(a, (h - 0.215) * 0.95) + 0.004 * n2)), e = Math.hypot(a - 0.047, h - 0.264), mask = face * Math.max(smooth(0.043, 0.032, e), smooth(0.02, 0.012, Math.abs(a - 0.03 + 0.55 * (h - 0.245))) * smooth(0.222, 0.232, h) * smooth(0.262, 0.25, h));
            c = over(c, PALE, face); c = over(c, PLUM, 0.92 * mask); const nose = smooth(0.017, 0.012, Math.hypot(a * 0.8, h - 0.236)) * smooth(0.115, 0.13, f), lips = smooth(0.009, 0.004, Math.abs(h - 0.2035 - 0.6 * a * a / 0.04)) * smooth(0.05, 0.04, a) * smooth(0.085, 0.1, f); c = over(c, DARK, Math.max(nose, 0.8 * lips));
            // (Its arms: rings where they are longest, its hands bare and dark.)
            const ring = smooth(0.35, 0.75, Math.sin(h * 62 + 0.5 * n2)) * smooth(0.47, 0.56, h) * smooth(1.06, 1.0, h); c = over(c, over(PLUM, STRAW, 0.7 * ring), Math.max(arm * far, limb)); c = over(c, DARK, Math.max(smooth(0.2, 0.7, hand), smooth(0.4, 0.9, foot)));
            c = over(c, over(PLUM, STRAW, smooth(-0.12, -0.42, h)), tail); c = over(c, WET, (head ? 1 : 0) * PENDLE_MOUTH.inside([x, y, z], ny));
            const bare = Math.max(nose, lips, smooth(0.3, 0.8, hand), smooth(0.5, 0.9, foot)), long = mix(1, 0.2, Math.max(arm * far, limb, tail)) * mix(1, 0.3, face) * mix(1, 0.35, smooth(0.04, 0.032, e) * (head ? 1 : 0)) * mix(1, 0.45, smooth(0.17, 0.4, h - 0.2) * arm); return [...c, Math.max(0, Math.min(1, (1 - bare) * long * (0.86 + 0.14 * n1)))];
        },
    },
    // The stilt: the blue of slate at dusk, gone to cream beneath, with snow on its haunches; bone white from the knees down, ringed above them; a rose muzzle, a white crest down its neck.
    // (And its young one: paler, in the down it was born in, spotted all over.)
    ...Object.fromEntries([['stilt', STILT], ['stiltling', STILTLING]].map(([name, D]) => [name, {
        hair: { length: D.calf ? 0.3 : 0.16, shells: 44, density: D.calf ? 260 : 420, maxDist: 60, clump: D.calf ? 0.09 : 0.04 }, hangs: 0.3, rough: 0.62, sunk: 0.2, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const K = 0.0055, X = 590 - z / K, Y = 1132 - y / K, O = Math.abs(x) / K, n1 = noise(0.9 * x, 0.9 * y, 0.9 * z), n2 = noise(3.4 * x, 3.4 * y, 3.4 * z), n3 = noise(11 * x, 11 * y, 11 * z);
            const SLATE = D.calf ? [0.1, 0.14, 0.235] : [0.026, 0.05, 0.135], NIGHT = D.calf ? [0.045, 0.062, 0.12] : [0.01, 0.016, 0.05], CREAM = [0.62, 0.5, 0.35], BONE = [0.6, 0.53, 0.42], ROSE = [0.42, 0.15, 0.135], DUSK = [0.12, 0.075, 0.12], SNOW = [0.75, 0.76, 0.78];
            const head = on(/^head|^jaw/), leg = on(/^leg/), fore = on(/^leg[13]/) > 0.2, foot = on(/^leg\d\.3$/), tail = on(/^tail/);
            // (How high on it: its blue comes down over its ribs to a ragged edge, lower on its haunches and its shoulder.)
            const edge = 268 + 26 * n1 + 12 * n2 + 34 * smooth(640, 720, X) + 40 * smooth(500, 440, X) * smooth(380, 430, X) - 34 * smooth(400, 330, X), back = smooth(edge + 24, edge - 26, Y + 7 * n3);
            let c = over(CREAM, over(SLATE, NIGHT, smooth(0.1, 0.6, ny * 0.5 + 0.5 * n1 + 0.3 * n2)), back);
            // (Snow: round spots, each in a cell of its own, thick on its haunches and few before its shoulder.)
            const cell = 23, U = (Y - 60) / cell, V = X / cell + 0.5 * (Math.floor(U) % 2), iu = Math.floor(U), iv = Math.floor(V), h = (k) => { const s = Math.sin(iu * 127.1 + iv * 311.7 + k * 74.7 + (x > 0 ? 5 : 0)) * 43758.5453; return s - Math.floor(s); };
            const some = (D.calf ? 0.4 : 0.1) + 0.62 * smooth(560, 690, X) + 0.3 * smooth(480, 420, X) * smooth(380, 420, X), r = 0.13 + 0.14 * h(1), far = Math.hypot(U - iu - 0.5 - 0.4 * (h(2) - 0.5), V - iv - 0.5 - 0.4 * (h(3) - 0.5)); if (h(0) < some && !head) c = over(c, SNOW, 0.92 * back * smooth(r, r * 0.6, far) * (1 - smooth(0.5, 0.9, ny)));
            // (Its legs: blue runs down before and behind to the first knob; two dark rings above the lower one, one above and under it; bone from there down; its toes' ends dark.)
            if (leg > 0.02) {
                const T = fore ? [470, 648] : [482, 678], down = Y + 6 * n2; let l = over(CREAM, BONE, smooth(T[1], T[1] + 60, Y)); l = over(l, SLATE, smooth(T[0] - 60, T[0] - 130, down + 30 * n1));
                for (const [a, b] of [[T[0] + 2, 19], [T[0] + 62, 7], [T[0] + 92, 5], [T[1] + 4, 17]]) l = over(l, NIGHT, 0.9 * smooth(b + 4, b - 4, Math.abs(down - a)));
                l = over(l, DUSK, 0.75 * foot * smooth(1104, 1122, Y)); c = over(c, l, leg * smooth(380, 470, Y));
            }
            // (Its face: blue down to its eyes, over its long nose rose, its cheeks and throat cream; the skin about its eyes bare and dark.)
            let long = D.calf ? 0.6 + 0.3 * n2 : 0.24, bare = 0; if (head > 0.02) {
                const [px, py] = D.back(X, Y), front = px - (250 - 0.36 * (py - 250)), nose = smooth(350, 440, py + 0.5 * front + 10 * n2), under = smooth(6, 26, front + 8 * n2); let f = over(over(SLATE, NIGHT, smooth(-0.2, 0.5, n1 + ny * 0.4)), CREAM, under); f = over(f, over(ROSE, DUSK, 0.35 * smooth(0, 0.5, n2)), nose * (1 - 0.35 * under));
                f = over(f, over(ROSE, [0.6, 0.3, 0.27], 0.5), smooth(470, 500, py)); const E = D.eye.at, e = Math.hypot(Math.abs(x) - E[0], y - E[1], z - E[2]) / D.eye.r; f = over(f, DUSK, 0.85 * smooth(1.9, 1.3, e + 0.2 * n3)); f = over(f, CREAM, 0.7 * smooth(0.5, 0.2, Math.abs(e - 2.15 - 0.2 * n2)) * smooth(0.2, -0.3, ny));
                bare = Math.max(nose, smooth(1.9, 1.4, e)); const inside = D.mouth.inside([x, y, z], ny); f = over(f, WET, inside); bare = Math.max(bare, inside); c = over(c, f, smooth(0.2, 0.75, head)); bare *= smooth(0.2, 0.75, head);
            }
            // (Its crest: from its brow to its withers, along the top.)
            const crest = smooth(8, 3, O + 2 * n3) * smooth(0.45, 0.8, ny * 0.8 + nz * 0.5 + 0.1) * smooth(470, 430, X) * (1 - leg) * smooth(205, 225, X); c = over(c, SNOW, 0.95 * crest);
            c = over(c, over(SLATE, NIGHT, 0.4 + 0.6 * smooth(480, 520, Y)), smooth(0.1, 0.5, tail));
            long = mix(long, 0.07, smooth(440, 520, Y) * leg); long = mix(long, 0.13, smooth(0.2, 0.8, head)); long = mix(long, 0.08 + 0.85 * smooth(490, 530, Y), tail); long = mix(long, 1, crest) * (1 - 0.95 * bare) * (1 - 0.9 * foot * smooth(1100, 1120, Y));
            return [...c, Math.max(0, Math.min(1, long * (0.88 + 0.12 * n2)))];
        },
    }])),
    // The tor: granite, each slab its own grey, ringed with lichen, sage and white and orange; moss (its only long hair) deep in the seams and over the top of it, where rain lies; under it an old soft hide, brown as peat, with down on its cheeks.
    tor: {
        hair: { length: 0.075, shells: 40, density: 520, maxDist: 34, clump: 0.05 }, hangs: 0.2, rough: 0.8, sunk: 0.2, parts: true, laid: /^loin$/,
        at([x, y, z], [nx, ny, nz], on, deep, laid) {
            const n1 = noise(2.2 * x, 2.2 * y, 2.2 * z), n2 = noise(8 * x, 8 * y, 8 * z), n3 = noise(30 * x, 30 * y, 30 * z), n4 = noise(74 * x, 74 * y, 74 * z), HIDE = [0.17, 0.112, 0.07], DARK = [0.06, 0.04, 0.03], PALE = [0.33, 0.24, 0.165];
            const S = laid && slabs([x, y, z]); if (S) {
                const h = (k) => { const s = Math.sin(S.which * 12.9 + k * 78.2) * 43758.5; return s - Math.floor(s); }, g = 0.1 + 0.075 * h(1), warm = 0.03 * (h(2) - 0.5); let c = [g + warm, g, g - 0.6 * warm - 0.012].map((v) => v * (0.86 + 0.5 * n3 * n2 + 0.16 * n4));
                if (nx * x + ny * 0.4 + nz * z < -0.05 && ny < 0.2) return [...[0.05, 0.045, 0.035], 0];   // (under its rim)
                // (Lichen: rounds of it, paler or darker at their edge, where two sizes of noise rise together; each kind has its own places.)
                const spot = (f, o, at) => smooth(at, at + 0.07, noise(f * x + o, f * y - o, f * z + 2 * o) * 0.72 + 0.28 * n3), sage = spot(6.5, 3.1, 0.1), white = spot(11, 7.7, 0.32), rust = spot(5.2, 12.4, 0.26) * smooth(0.3, 0.9, h(3) + 0.3 * n1);
                c = over(c, [0.175, 0.195, 0.13], 0.7 * sage); c = over(c, [0.33, 0.33, 0.275], 0.6 * white); c = over(c, over([0.3, 0.125, 0.022], [0.4, 0.2, 0.04], smooth(-0.2, 0.4, n3)), 0.6 * rust);
                // (Moss: a cushion down each seam, broad on top and thin at its sides; over whole slabs along its back.)
                const wet = smooth(0.35, 0.95, ny), moss = Math.max(smooth(8 + 26 * wet + 12 * n2, 3 + 8 * wet, S.seam) * smooth(-0.15, 0.35, ny + 0.4 * n1), smooth(0.2, 0.42, n1 * 0.8 + 0.35 * n2 + 0.34 * wet - 0.2));
                c = over(c, over([0.03, 0.05, 0.01], [0.085, 0.105, 0.02], smooth(-0.3, 0.5, n2 + n3)), smooth(0.2, 0.6, moss));
                c = c.map((v) => v * (1 - 0.6 * smooth(9, 1, S.seam)));
                return [...c, Math.max(0, Math.min(1, moss * (0.62 + 0.3 * n2 + 0.25 * n3)))];
            }
            const head = on(/^head|^jaw|^ear/), leg = on(/^leg/), foot = on(/^leg\d\.3$/), K = 0.00235, px = 690 - z / K, py = 826 - y / K; let c = over(over(HIDE, DARK, smooth(0.0, 0.5, n2 + 0.4 * n1)), PALE, 0.5 * smooth(0.1, 0.6, n1 - 0.5 * ny)), long = 0.05, bare = 0;
            if (head > 0.02) {
                // (Its nose dark and wet; a pale ring round its eye and a dark one within; its muzzle and its chin pale.)
                const nose = smooth(126, 104, px + 0.25 * (py - 640)) * smooth(676, 664, py), E = TOR_EYE.at, e = Math.hypot(Math.abs(x) - E[0], y - E[1], z - E[2]) / TOR_EYE.r; c = over(c, PALE, 0.75 * smooth(0, 40, py - 640 + 14 * n2)); c = over(c, [0.4, 0.3, 0.21], 0.55 * smooth(0.6, 0.2, Math.abs(e - 2.1 - 0.25 * n2)));
                c = over(c, [0.035, 0.024, 0.02], 0.85 * smooth(1.7, 1.25, e)); c = over(c, [0.022, 0.018, 0.017], nose); bare = Math.max(nose, smooth(1.8, 1.3, e)); const inside = TOR_MOUTH.inside([x, y, z], ny); c = over(c, WET, inside); bare = Math.max(bare, inside); long = 0.2;
            }
            // (Its feet and its knees dusted with what it walks in; its nails horn.)
            c = over(c, [0.1, 0.074, 0.052], 0.5 * leg * smooth(740, 800, py)); c = over(c, [0.26, 0.22, 0.17], 0.8 * foot * smooth(0.45, 0.8, nz) * smooth(780, 796, py));
            return [...c, Math.max(0, long * (1 - bare) * (1 - foot) * (0.8 + 0.3 * n3))];
        },
    },
    // The croon: wet moss green and bronze on its back, with moss that has taken root between its knobs; its flanks and belly old cream, marbled; its legs barred; the bag under its chin the orange of a lamp.
    croon: {
        hair: { length: 0.075, shells: 40, density: 420, maxDist: 30, clump: 0.03 }, hangs: 0.35, rough: 0.4, sunk: 0.25, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const K = 0.0023, X = 700 - z / K, Y = 856 - y / K, O = Math.abs(x) / K, n1 = noise(2.6 * x, 2.6 * y, 2.6 * z), n2 = noise(9 * x, 9 * y, 9 * z), n3 = noise(26 * x, 26 * y, 26 * z);
            const GREEN = [0.052, 0.082, 0.018], BRONZE = [0.095, 0.062, 0.02], DEEP = [0.012, 0.018, 0.008], CREAM = [0.5, 0.36, 0.14], PALE = [0.62, 0.5, 0.27], AMBER = [0.72, 0.24, 0.03], BAR = [0.014, 0.014, 0.009];
            const head = on(/^head|^jaw|^sac/), jaw = on(/^jaw/), sac = on(/^sac/), foot = on(/^leg\d\.3$/), hind = on(/^leg[02]/) > 0.2, limb = Math.max(on(/^leg\d\.[123]$/), on(/^leg\d\.0$/) * smooth(120, 185, O));
            // (How far it is turned to its back: its trunk lies aslant, its head level.)
            const up = head ? 0.75 * ny + 0.004 * (330 - Y) : 0.8 * ny - 0.6 * nz, back = smooth(-0.3, 0.2, up + 0.28 * n1 + 0.14 * n2);
            let top = over(GREEN, BRONZE, smooth(-0.15, 0.5, n1 + 0.4 * n2)); top = over(top, DEEP, 0.8 * smooth(0.2, 0.5, n2 + 0.5 * n3 + 0.2 * up));
            let under = over(CREAM, PALE, smooth(0.1, -0.7, up)); under = over(under, BRONZE, 0.62 * smooth(0.02, 0.11, Math.abs(n2 + 0.4 * n3)) * smooth(-0.9, -0.1, up) * smooth(0.12, 0.3, n1 + 0.45));
            let c = over(under, top, back);
            // (A dark line from its nostril through its eye and back over its drum; its lips pale, barred; a pale line along its brow's outside.)
            const lip = CROON_MOUTH.lip(z), d = y - lip; if (head) {
                c = over(c, CREAM, 0.75 * smooth(0.055, 0.03, Math.abs(d)) * smooth(0.6, 1.0, Math.hypot(nx, nz)) * (1 - sac)); c = over(c, BAR, 0.8 * smooth(0.35, 0.6, Math.sin(X * 0.118 + 2.4 * n1)) * smooth(0.085, 0.04, Math.abs(d + 0.01)) * smooth(60, 90, O) * (1 - sac));
                c = over(c, BAR, 0.75 * smooth(20, 10, Math.abs(Y - 290 - 0.22 * (X - 330) + 7 * n2)) * smooth(360, 400, X) * smooth(70, 100, O)); c = over(c, BAR, 0.7 * smooth(13, 5, Math.abs(Y - 262 - 5 * n2)) * smooth(222, 240, X) * smooth(320, 300, X));
            }
            // (Its legs, over their outsides, barred.)
            const along = hind ? Math.hypot(X - 900, Y - 680) : Y; if (limb > 0) { const u = smooth(-0.35, 0.15, ny + 0.5 * Math.sign(x) * nx + 0.25 * n2); let l = over(over(CREAM, BRONZE, 0.35), over(GREEN, BRONZE, 0.55 + 0.45 * n1), u); l = over(l, BAR, 0.85 * u * smooth(0.25, 0.62, Math.sin(along * (hind ? 0.135 : 0.1) + 1.8 * n1 + 0.5 * n2))); l = over(l, CREAM, 0.6 * foot * smooth(0.3, -0.5, ny)); c = over(c, l, smooth(0.08, 0.7, limb)); }
            // (Its knobs: bronze, pale at their crowns.)
            let knob = 0; if (limb < 0.3 && !head) for (const [a, b, o, r] of KNOBS) knob = Math.max(knob, smooth(1.35 * r, 0.8 * r, Math.hypot(X - a, Y - b, O - o))); c = over(c, over(BRONZE, CREAM, 0.45 * smooth(0.4, 1, up)), 0.9 * knob);
            c = over(c, over(AMBER, [0.85, 0.42, 0.08], smooth(-0.3, 0.5, n2)), sac); c = over(c, AMBER, 0.5 * jaw * smooth(-0.2, -0.8, ny) * smooth(-0.03, -0.06, d));
            const inside = (head ? 1 : 0) * CROON_MOUTH.inside([x, y, z], ny); c = over(c, WET, inside);
            // (Moss: in patches down the middle of its back and over its shoulders; none on its knobs, none where it bends.)
            const bed = smooth(0.35, 0.7, up) * (1 - head) * (1 - limb) * (1 - knob) * smooth(0.02, 0.22, n1 + 0.35 * n2 + 0.28) * smooth(470, 520, X) * smooth(1010, 960, X); c = over(c, over([0.05, 0.1, 0.012], [0.13, 0.17, 0.025], smooth(-0.3, 0.5, n3)), bed);
            return [...c, bed * (0.55 + 0.45 * smooth(-0.4, 0.4, n2))];
        },
    },
    // The breaker: hide like wet slate, folded, dusted with the ground it goes over; its shield old bone, stained in its seams, chipped pale.
    breaker: {
        rough: 0.82, parts: true, sunk: 0.45,
        at([x, y, z], [nx, ny, nz], on) {
            const SLATE = [0.05, 0.046, 0.045], DARK = [0.02, 0.018, 0.018], DUST = [0.19, 0.14, 0.09], CLAY = [0.11, 0.07, 0.048], BONE = [0.43, 0.34, 0.22], STAIN = [0.14, 0.085, 0.045], CHALK = [0.62, 0.54, 0.4];
            const n1 = noise(4 * x, 4 * y, 4 * z), n2 = noise(13 * x, 13 * y, 13 * z), n3 = noise(45 * x, 45 * y, 45 * z), head = on(/^head|^neck|^jaw/), limb = on(/^leg/), foot = on(/^leg\d\.3$/), tail = on(/^tail/);
            let c = over(SLATE, DARK, smooth(-0.1, 0.6, n1 + 0.4 * n2)); c = over(c, DUST, 0.55 * smooth(0.1, 0.9, ny + 0.35 * n2)); c = over(c, CLAY, 0.6 * smooth(0.1, -0.7, ny + 0.2 * n1) * (1 - limb)); c = over(c, DUST, 0.7 * smooth(0.5, 0.05, y + 0.12 * n2) * limb); c = over(c, over(DARK, DUST, 0.5), 0.5 * foot);
            // (Its shield: its crown, its forehead, its brow, and the lumps of bone under its eyes, as its face's picture has it, px of it here. Its muzzle, and what its eyes lie in, are bare and dark.)
            const [py, half] = [800 - y / 0.0029, Math.abs(x) / 0.0029], wide = Math.min(83, 60 + 0.3 * (py - 232)), under = smooth(-3, 3, py - 336 - 0.85 * (62 - half)), lump = smooth(19, 5, Math.hypot(half - 54 + 0.3 * (py - 374), 0.7 * (py - 374)) + 8 * n2 + 3 * n3) * smooth(0.45, 0.52, z);
            const way = 0.5 * ny + 0.87 * nz, shield = head * Math.max(smooth(4, -4, half - wide + 5 * n2) * smooth(367, 355, py + 5 * n2) * (1 - under) * smooth(0.36, 0.44, z + 0.35 * Math.max(0, y - 1.5)) * smooth(0.1, 0.3, way), 0.75 * lump), edge = shield * smooth(14, 2, wide - half);
            let b = over(BONE, STAIN, 0.35 + 0.5 * n1); b = over(b, CHALK, 0.75 * smooth(0.15, 0.6, n2 + 0.35 * smooth(0.05, 0.0, Math.abs(x)))); b = over(b, STAIN, 0.7 * edge);
            c = over(c, over(DARK, CLAY, 0.4), 0.6 * head * (1 - shield)); c = over(c, b, shield);
            const d = y - BREAKER_MOUTH.lip(z); c = over(c, [0.03, 0.018, 0.016], 0.8 * head * smooth(0.02, 0.006, Math.abs(d)) * smooth(0.82, 0.86, z)); c = over(c, over([0.035, 0.01, 0.01], [0.11, 0.028, 0.026], smooth(0.68, 0.88, z)), head * smooth(45, 39, half) * smooth(0.955, 0.93, z) * smooth(0.64, 0.68, z) * smooth(0.055, 0.04, Math.abs(d)));
            return [...c, 0];
        },
    },
};
