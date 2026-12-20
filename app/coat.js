// What each animal is covered in: the colour of every place on it (linear) and how hairy it is there,
// its coat of hair, and, of one with bare hide, how its hide is creased.
//   dress(creature, body, P, N, whole) -> { colors (4n), hair?, crease? (n, m out), eye (which vertices), rough }
import { BODY } from "./body.js";
import { hash, noise } from "./noise.js";
import { SHOAL_MOUTH } from "./shoal.js";
import { WONDERCOATS } from "./wondercoats.js";

const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
/** How near (x, y, z) is to the edge between two cells of scattered points: 0 on it, about 1 in a cell's middle. */
function cells(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9;
    for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) {
        const u = i + p, v = j + q, w = k + r, d = (u + hash(u, v, w) - x) ** 2 + (v + hash(u + 57, v, w) - y) ** 2 + (w + hash(u, v + 91, w) - z) ** 2;
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return Math.sqrt(b) - Math.sqrt(a);
}

const COATS = {
    hind: { hair: { length: 0.015, shells: 24, density: 900, maxDist: 60 }, rough: 0.75 },
    stag: { hair: { length: 0.015, shells: 24, density: 900, maxDist: 60 }, rough: 0.75 },
    // A wood mouse: warm brown over, sandier down its sides, white beneath; ears, feet, nose and tail bare and pink.
    mouse: {
        hair: { length: 0.05, shells: 40, density: 420, maxDist: 60 }, rough: 0.7,
        at([x, y, z], [nx, ny], on) {
            const BROWN = [0.07, 0.04, 0.021], SAND = [0.15, 0.085, 0.042], WHITE = [0.42, 0.38, 0.33], PINK = [0.3, 0.16, 0.135], DARK = [0.03, 0.02, 0.013];
            const fleck = 0.5 + 0.5 * noise(90 * x, 90 * y, 40 * z), foot = on(/^leg\d\.3$/), shank = on(/^leg\d\.2$/), tail = on(/^tail/);
            const limb = on(/^leg/), top = mix(ny, -0.1, Math.min(1, 1.5 * limb));
            let c = over(BROWN, SAND, smooth(0.35, -0.35, top) * 0.85);
            c = over(c, DARK, 0.45 * fleck * smooth(0, 0.6, top));
            // (White along its belly and throat, and down the insides of its legs: not up the backs of its thighs.)
            const leg = on(/^leg/), ragged = 0.1 * noise(14 * x, 14 * y, 14 * z);
            c = over(c, WHITE, (1 - leg) * smooth(-0.45, -0.8, ny + ragged) * smooth(-0.42, -0.25, z) + leg * smooth(-0.3, -0.8, nx * Math.sign(x) + ragged));
            const nose = smooth(0.755, 0.77, z), bare = Math.min(1, foot + 0.6 * shank + smooth(0.3, 0.8, tail) + nose);
            c = over(c, PINK, Math.min(1, foot + 0.5 * shank + nose));
            c = over(c, over([0.24, 0.155, 0.13], [0.1, 0.066, 0.053], smooth(-0.5, 0.7, ny)), smooth(0.3, 0.8, tail));
            // (Short on its face, shorter to its nose and about its eyes, and on its legs.)
            const face = smooth(0.42, 0.7, z), eye = smooth(0.03, 0.075, Math.hypot(Math.abs(x) - 0.094, y - 0.53, z - 0.6)), legs = on(/^leg\d\.[12]$/);
            return [...c, (1 - bare) * mix(1, 0.3, face) * (0.12 + 0.88 * eye) * mix(1, 0.35, legs)];
        },
    },
    // The glider: near-black close fur; a long straw mane from its nape over its shoulders, running out down its back; a bare slate face, wet-looking, pink along its lips; bare pale feet.
    glider: {
        hair: { length: 0.1, shells: 60, density: 620, maxDist: 60, clump: 0.022 }, rough: 0.62,
        at([x, y, z], [nx, ny, nz], on) {
            const BLACK = [0.011, 0.0105, 0.013], SOOT = [0.032, 0.026, 0.025], STRAW = [0.2, 0.135, 0.07], PALE = [0.47, 0.38, 0.26], SLATE = [0.075, 0.085, 0.105], DEEP = [0.026, 0.03, 0.04], LIP = [0.24, 0.1, 0.085], FOOT = [0.15, 0.125, 0.11];
            const n1 = noise(9 * x, 9 * y, 9 * z), n2 = noise(31 * x, 31 * y, 31 * z), foot = on(/^leg\d\.3$/), shank = on(/^leg\d\.2$/), limb = on(/^leg/), tail = on(/^tail/);
            let c = over(BLACK, SOOT, 0.5 + 0.5 * n1);
            // (The mane: how far back it goes is further along its spine than down its sides, and ragged.)
            const high = smooth(0.75, 1.3, y), back = mix(0.42, -0.12, high * high) + 0.05 * n1 + 0.02 * n2, mane = smooth(back - 0.1, back + 0.1, z) * (1 - Math.min(1, 1.4 * limb)) * smooth(0.7, 0.86, y + 0.04 * n1);
            const ridge = 0.55 * smooth(0.06, 0.015, Math.abs(x)) * smooth(0.2, 0.7, ny) * smooth(-0.75, -0.2, z) * (1 - tail);
            c = over(c, over(STRAW, PALE, Math.max(0, Math.min(1, 0.45 + 0.5 * n2 + 0.35 * n1 + 0.3 * smooth(0.45, 0.85, z) - 0.35 * smooth(0.2, -0.6, ny)))), Math.max(mane, ridge));
            // (Its face, bare from behind its eye; darker above, mottled; its lips where its mouth runs, back under its eye.)
            const face = smooth(0.955, 1.0, z + 0.012 * n1 + 0.006 * n2 - 0.1 * Math.max(0, 1.02 - y)), mouth = 1.072 - 0.03 * smooth(1.2, 1.05, z) + 0.012 * smooth(1.4, 1.5, z), lip = smooth(0.016, 0.004, Math.abs(y - mouth)) * smooth(1.04, 1.1, z);
            let f = over(SLATE, DEEP, 0.55 * smooth(0.1, 0.8, ny) + 0.3 * smooth(0.05, 0.5, n2)); f = over(f, [0.15, 0.14, 0.145], 0.6 * smooth(-0.2, -0.8, ny)); f = over(f, LIP, 0.85 * lip);
            f = over(f, [0.01, 0.01, 0.012], smooth(0.011, 0.006, Math.hypot(Math.abs(x) - 0.062, (z - 1.478) * 0.8, y - 1.115)));
            c = over(c, f, face);
            const bare = Math.min(1, foot + 0.35 * shank + face); c = over(c, over(FOOT, SOOT, 0.35 + 0.35 * n2), Math.min(1, foot + 0.25 * shank));
            const length = Math.max(0.17, 0.95 * mane * mix(0.75, 1, high), 0.5 * ridge) * mix(1, 0.6, limb);
            return [...c, (1 - bare) * length * mix(0.35, 1, smooth(0.0, 0.09, 0.98 - z))];
        },
    },
    // The hunter: bare charcoal hide, near black down its back, paler under, barred over its haunches and ringed down its tail; a long pale crest from its
    // nape to its tail, pale plumes behind its thighs and at its tail's end, for those that run behind it in the dark.
    // (`parts`: its eyes have lids, its claws go with their toes' skin, all that is put on it is bare; `sunk`: how deep its eyes may lie, of their size.)
    hunter: {
        hair: { length: 0.12, shells: 64, density: 620, maxDist: 60, clump: 0.016 }, rough: 0.55, parts: true, sunk: 0.5,
        at([x, y, z], [nx, ny, nz], on) {
            const BACK = [0.019, 0.019, 0.021], SMOKE = [0.078, 0.07, 0.065], UNDER = [0.12, 0.1, 0.088], BAR = [0.006, 0.006, 0.007], PALE = [0.5, 0.44, 0.35], STRAW = [0.25, 0.19, 0.125], FACE = [0.03, 0.029, 0.032], BONE = [0.15, 0.125, 0.1], LIP = [0.12, 0.048, 0.042], SHANK = [0.032, 0.028, 0.027], TOE = [0.07, 0.06, 0.054];
            const n1 = noise(11 * x, 11 * y, 11 * z), n2 = noise(37 * x, 37 * y, 37 * z), limb = on(/^leg/), tail = on(/^tail/), low = on(/^leg\d\.2$/), foot = on(/^leg\d\.3$/), head = on(/^head/), mid = Math.abs(x);
            const turn = mix(ny, 0.1 - 0.5 * Math.max(0, -nx * Math.sign(x)), limb), shade = smooth(0.75, -0.15, turn + 0.12 * n1);
            let c = over(BACK, SMOKE, shade); c = over(c, UNDER, (1 - limb) * (1 - 0.6 * tail) * smooth(-0.35, -0.85, ny + 0.15 * n1) + 0.6 * limb * smooth(-0.35, -0.85, nx * Math.sign(x)));
            // (Its bars: slanted over its haunch, broken at their edges, fainter forward; rings on its tail.)
            const s = z + 0.22 * (y - 0.6) + 0.014 * n1 + 0.006 * n2, bar = smooth(0.1, 0.55, Math.sin(2 * Math.PI * s / 0.1)) * smooth(0.16, -0.04, z) * smooth(0.42, 0.56, y) * (1 - tail), ring = tail * smooth(0.1, 0.5, Math.sin(2 * Math.PI * (z + 0.01 * n1) / 0.13)) * smooth(-0.42, -0.55, z);
            c = over(c, BAR, 0.88 * Math.max(bar, 0.8 * ring));
            // (Its crest, highest over its shoulders; thin on its tail.)
            const line = smooth(0.05, 0.012, mid + 0.008 * n2) * smooth(0.15, 0.65, ny), tall = smooth(-0.62, -0.3, z) * smooth(0.87, 0.78, z) * (0.42 + 0.58 * smooth(-0.1, 0.3, z) * smooth(0.82, 0.5, z)), crest = line * tall * (1 - limb);
            const plume = smooth(-0.2, -0.75, nz + 0.1 * n1) * on(/^(leg[02]\.[01]|pelvis)$/) * smooth(0.34, 0.46, y) * smooth(0.71, 0.61, y) * smooth(-0.2, -0.27, z) * (1 - tail), flag = smooth(-1.04, -1.3, z + 0.03 * n2);
            c = over(c, over(STRAW, PALE, Math.max(0, Math.min(1, 0.6 + 0.45 * n2 + 0.3 * n1))), Math.min(1, 1.15 * Math.max(crest, 0.95 * plume, flag)));
            // (Its face from behind its eyes: the keel of its nose worn pale, its lips dark flesh.)
            const v = (z - 0.81) / 1.2, face = head * smooth(0.0, 0.09, v + 0.012 * n1), mouth = 0.697 + 0.177 * (1.182 - z);
            let f = over(FACE, SHANK, 0.5 + 0.5 * n1); f = over(f, BONE, 0.55 * smooth(0.02, 0.006, mid + 0.004 * n2) * smooth(0.1, 0.5, ny) * smooth(0.1, 0.16, v)); f = over(f, LIP, 0.7 * smooth(0.011, 0.003, Math.abs(y - mouth)) * smooth(0.9, 0.96, z));
            c = over(c, f, face);
            const shank = Math.min(1, low + foot + on(/^leg\d\.1$/) * smooth(0.3, 0.2, y)), bare = Math.min(1, face + shank); c = over(c, over(SHANK, TOE, foot * (0.5 + 0.4 * n2)), shank);
            return [...c, (1 - bare) * Math.max(crest * (0.82 + 0.18 * n2), 0.75 * plume, 0.4 * flag * (1 - 0.7 * smooth(-1.31, -1.385, z)))];
        },
    },
    ...WONDERCOATS,
    // The shoal: bare tidal-flat hide — weathered blue-slate over its arched shingle-armoured back mottled like rippled wet mud,
    // warm oyster-chalk flanks and belly, dark charcoal tidal silt staining its lower wading shins and broad webbed mud-shoes,
    // weathered ivory-horn along the crescent skimmer rim, and a muted dusty-rose pleated throat pouch tucked beneath its jaw.
    shoal: {
        rough: 0.68, parts: true, sunk: 0.12,
        at([x, y, z], [nx, ny, nz], on) {
            const SLATE = [0.068, 0.084, 0.098], DEEP = [0.022, 0.029, 0.038], SILVER = [0.18, 0.20, 0.215];
            const SHELL = [0.11, 0.12, 0.125], OYSTER = [0.29, 0.28, 0.25], SILT = [0.018, 0.019, 0.022];
            const RIM = [0.34, 0.315, 0.27], CORAL = [0.24, 0.092, 0.078], BLUSH = [0.12, 0.068, 0.066], WET = [0.26, 0.028, 0.03];
            const n1 = noise(4.5 * x, 4.5 * y, 4.5 * z), n2 = noise(17 * x, 17 * y, 17 * z), n3 = noise(48 * x, 48 * y, 48 * z);
            const limb = on(/^leg/), low = on(/^leg\d\.[23]$/), foot = on(/^leg\d\.3$/), head = on(/^head|^jaw/), tail = on(/^tail/), neck = on(/^neck/);
            const mid = Math.abs(x);
            // Richer countershaded tidal camouflage: dark weathered blue-slate above, dappled slate-grey mid-flank, warm oyster belly.
            let c = over(SLATE, DEEP, 0.58 * smooth(-0.05, 0.72, ny + 0.22 * n1));
            // Organic tidal-ripple & salt-silt mottling sweeping down the shoulders, back, and upper flanks.
            const upper = (1 - limb) * (1 - head) * smooth(-0.1, 0.55, ny + 0.15 * n1);
            const ripple = smooth(-0.15, 0.85, Math.sin(13 * z + 5.5 * n1 + 2.8 * n2 + 4 * y)) * (0.4 + 0.6 * smooth(-0.2, 0.6, n2));
            c = over(c, SILVER, 0.26 * upper * ripple);
            // Weathered mussel-shell dorsal carapace saddle with subtle darker margin so it integrates smoothly into the shoulders.
            const back = (1 - limb) * (1 - head) * (1 - neck) * smooth(0.22, 0.68, ny) * smooth(-0.68, -0.44, z) * smooth(0.48, 0.26, z);
            const margin = smooth(0.24, 0.17, mid) * smooth(0.11, 0.17, mid) * back;
            c = over(c, over(SHELL, DEEP, 0.45 + 0.35 * n2), 0.75 * back);
            c = over(c, DEEP, 0.55 * margin);
            // Warm oyster-chalk flanks, belly, chest underside, and inner thighs.
            const under = (1 - limb) * (1 - 0.35 * tail) * smooth(-0.14, -0.76, ny + 0.18 * n1) * smooth(1.26, 0.94, z);
            const flank = (1 - limb) * (1 - head) * smooth(0.12, -0.48, ny + 0.16 * n1) * smooth(1.22, 0.90, y);
            c = over(c, OYSTER, Math.min(1, 0.82 * under + 0.36 * flank));
            c = over(c, OYSTER, 0.48 * limb * smooth(-0.1, -0.75, nx * Math.sign(x) + 0.12 * n1) * smooth(0.38, 0.68, y));
            // Mud-stained dark charcoal shins and broad webbed mud-shoes, splashed organically up the wading legs.
            const mud = Math.min(1, foot + 0.9 * low + limb * smooth(0.56, 0.20, y + 0.08 * n1 + 0.03 * n2));
            c = over(c, over(SILT, [0.055, 0.054, 0.050], 0.28 + 0.48 * n2 + 0.22 * foot), mud * 0.92);
            // Tail: dark slate dorsal ridge & rudder tip, pale oyster lower edge.
            c = over(c, DEEP, 0.65 * tail * smooth(-0.1, 0.55, ny));
            c = over(c, DEEP, 0.55 * tail * smooth(-1.15, -1.70, z));
            c = over(c, OYSTER, 0.55 * tail * smooth(-0.2, -0.75, ny) * smooth(-1.55, -0.95, z));
            // Head: dark wet slate over the brow & eye-hoods, pale weathered horn along the broad flat crescent skimmer rim.
            const hood = head * smooth(1.35, 1.43, y) * smooth(1.18, 1.28, z) * smooth(1.42, 1.32, z);
            c = over(c, DEEP, 0.62 * hood);
            const rim = head * smooth(1.48, 1.62, z + 0.015 * n2) * smooth(1.29, 1.235, y);
            c = over(c, over(RIM, SILVER, 0.32 + 0.35 * n3), 0.88 * rim);
            // Pleated dusty-coral throat / gular pouch tucked beneath the rear jaw & throat, blending softly into slate at its edge.
            const pouch = smooth(1.42, 1.32, z) * smooth(1.04, 1.15, z) * smooth(1.225, 1.155, y) * smooth(0.068, 0.022, mid + 0.008 * n2);
            c = over(c, over(BLUSH, CORAL, 0.35 + 0.55 * smooth(1.20, 1.12, y) + 0.18 * n2), 0.86 * pouch);
            // Wet dark-red strictly on the INWARD-facing roof (d > 0, ny < 0) and floor (d < 0, ny > 0) inside the mouth cavity — never on the outer underside of the lower jaw!
            const md = y - SHOAL_MOUTH.lip(z);
            const roof = md > -0.003 && md < 0.024 ? smooth(-0.48, -0.84, ny) : 0;
            const floor = md < 0.003 && md > -0.024 ? smooth(0.48, 0.84, ny) : 0;
            const mouthIn = (head ? 1 : 0) * Math.max(roof, floor) * smooth(0.115, 0.04, mid) * smooth(1.26, 1.38, z) * smooth(1.60, 1.48, z);
            c = over(c, WET, mouthIn);
            return [...c, 0];
        },
    },
    // Bare grey hide: cracked into small plates, folded across where it bends, dusted.
    elephant: {
        rough: 0.88,
        at([x, y, z], [, ny], on, crease) {
            const HIDE = [0.105, 0.092, 0.08], DUST = [0.2, 0.155, 0.11], DARK = [0.035, 0.03, 0.026];
            const patch = 0.5 + 0.5 * noise(5 * x, 5 * y, 5 * z);
            let c = over(HIDE, DUST, 0.5 * patch * smooth(-0.3, 0.8, ny) + 0.25 * smooth(0.3, 0, y));
            c = over(c, DARK, Math.min(0.8, 0.62 * crease));
            return [...c, 0];
        },
        // (Its ear thin and veined, paler and pinker to its rim, mottled.)
        ear: (inner, [x, y, z]) => { const m = 0.5 + 0.5 * noise(13 * x, 13 * y, 13 * z), vein = 1 - smooth(0.02, 0.14, Math.abs(noise(7 * z + 2, 9 * y, 3))), rim = smooth(0.46, 0.34, z); return [...over(over([0.1, 0.087, 0.076], [0.19, 0.135, 0.112], Math.min(1, 0.4 * m + 0.6 * rim * m)), [0.06, 0.05, 0.044], 0.45 * vein + 0.25 * (0.5 + 0.5 * noise(70 * x, 50 * y, 70 * z))), 0]; },
        tusk: [0.5, 0.42, 0.3],
        /** How deep it is creased (0 to 1) and how far out it stands (m). */
        crease([x, y, z], on, nz) {
            const w = 0.5 * noise(7 * x, 7 * y, 7 * z), leg = on(/^leg\d\.[012]$/), foot = on(/^leg\d\.3$/), nose = on(/^trunk\d$/), flank = Math.max(0, 1 - leg - foot - nose - on(/^tail/)) * smooth(0.9, 0.5, Math.abs(nz));
            // (Cracked small, its cells drawn out across its legs, and up and down its sides; deeper in some places than others.)
            const across = leg + nose + foot, some = 0.55 + 0.45 * noise(8 * x, 8 * y, 8 * z), q = (k) => mix(k * 1.25, k * 0.75, across);
            const plate = some * (1 - smooth(0.02, 0.28, cells(52 * x + w, mix(38, 70, across) * y + w, q(56) * z)));
            const ring = (t) => smooth(0.35, 1, Math.sin(t)), patchy = (k) => smooth(-0.15, 0.5, noise(k * x + 5, k * y, k * z));
            // (Folds: across its legs and round its trunk; down its flank and neck, long, loose and uneven.)
            const fold = nose * ring(2 * Math.PI * y / 0.024 + 2 * w) + leg * ring(2 * Math.PI * y / 0.045 + 6 * w) * patchy(9) + flank * Math.max(ring(2 * Math.PI * (z + 0.12 * y) / 0.06 + 7 * w) * patchy(5), ring(2 * Math.PI * (z - 0.2 * y) / 0.035 + 9 * w) * 0.6 * patchy(8));
            const deep = Math.min(1, 0.42 * plate + 0.85 * fold) * (1 - 0.6 * foot);
            return [deep, -0.0016 * plate - 0.0055 * fold];
        },
    },
};

export function dress(creature, body, P, N, whole) {
    const coat = COATS[creature], n = P.length / 3, { skin, frame } = body, W = skin.boneWeights, B = skin.boneIndices, names = frame.bones.map(([b]) => b);
    const eye = new Uint8Array(n), head = names.indexOf('head'), colors = new Float32Array(4 * n);
    for (let i = 0; i < n; i++) if (!whole[i] && B[4 * i] === head) eye[i] = 1;
    let crease = null;
    const own = coat.crease ? null : BODY[creature](body.cell, true).mesh.colors;
    // (`parts`: its head has lids, teeth too, in their own colours; its eyes are what was made black.)
    if (coat.parts) for (let i = 0; i < n; i++) if (own[4 * i] + own[4 * i + 1] + own[4 * i + 2] > 0) eye[i] = 0;
    if (creature === 'hind' || creature === 'stag') {
        // (Brighter and redder than the herd's: this is lit by one low sun. Its hair closer down its legs.)
        for (let i = 0; i < n; i++) { const leg = /^leg\d\.[123]$/.test(names[B[4 * i]]) ? 0.45 : 1; colors.set([own[4 * i] * 2.1, own[4 * i + 1] * 1.75, own[4 * i + 2] * 1.5, own[4 * i + 3] * leg], 4 * i); if (eye[i]) colors.set([0.004, 0.003, 0.003, 0], 4 * i); }
        // Its face: a bare black nose, pale about it and under its chin, a dark line along its lips, close hair.
        let tip = 0; const balls = [[0, 0, 0, 0], [0, 0, 0, 0]];
        for (let i = 0; i < n; i++) { if (whole[i] && P[3 * i + 2] > P[3 * tip + 2]) tip = i; if (eye[i]) { const b = balls[P[3 * i] > 0 ? 0 : 1]; for (let a = 0; a < 3; a++) b[a] += P[3 * i + a]; b[3]++; } }
        const [, ty, tz] = P.subarray(3 * tip, 3 * tip + 3), eyes = balls.filter((b) => b[3]).map((b) => b.slice(0, 3).map((v) => v / b[3]));
        for (let i = 0; i < n; i++) if (whole[i] && W[4 * i] && /^(head|jaw)$/.test(names[B[4 * i]])) {
            const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2], back = tz - z, up = y - ty, ny = N[3 * i + 1];
            let c = [colors[4 * i], colors[4 * i + 1], colors[4 * i + 2]];
            const pale = Math.max(smooth(0.085, 0.045, back), smooth(-0.3, -0.75, ny) * smooth(0.28, 0.2, back)), near = Math.min(...eyes.map((e) => Math.hypot(x - e[0], y - e[1], z - e[2])));
            c = over(c, [0.36, 0.27, 0.19], 0.75 * pale); c = over(c, [0.3, 0.21, 0.14], 0.5 * smooth(0.05, 0.03, near));
            const nose = smooth(0.036, 0.026, back) * smooth(-0.022, -0.012, up), lip = smooth(0.005, 0.002, Math.abs(up + 0.024 + 0.12 * back)) * smooth(0.13, 0.1, back);
            c = over(c, [0.008, 0.007, 0.007], Math.max(nose, 0.8 * lip, smooth(0.029, 0.023, near)));
            // (In his mouth: dark, wet, red. Its places are his as he was built, before his neck was drawn in.)
            const wet = body.mouth ? body.mouth.inside([x, y + body.mouth.hinge[1] - frame.at[frame.of.jaw][1], z + body.mouth.hinge[2] - frame.at[frame.of.jaw][2]], ny) : 0; c = over(c, [0.07, 0.016, 0.014], wet);
            colors.set([...c, colors[4 * i + 3] * (1 - wet) * (1 - nose) * mix(0.15, 0.6, smooth(0.05, 0.3, back))], 4 * i);
        }
    } else {
        if (coat.crease) crease = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            const at = [P[3 * i], P[3 * i + 1], P[3 * i + 2]], d = [N[3 * i], N[3 * i + 1], N[3 * i + 2]];
            if (eye[i]) { colors.set(coat.tusk && at[1] < 0.95 ? [...coat.tusk.map((v) => v * (0.8 + 0.2 * noise(40 * at[0], 40 * at[1], 12 * at[2]))), 0] : [0.004, 0.003, 0.003, 0], 4 * i); continue; }
            if (!whole[i] && own) { colors.set(own.subarray(4 * i, 4 * i + 4), 4 * i); if (coat.parts) colors[4 * i + 3] = 0; continue; }
            if (!whole[i]) { const b = frame.at[B[4 * i]]; colors.set(coat.ear(d[2] + 0.3 * d[0] * Math.sign(b[0]) > 0, at), 4 * i); continue; }
            const on = (t) => { let s = 0; for (let k = 0; k < 4; k++) if (W[4 * i + k] && t.test(names[B[4 * i + k]])) s += W[4 * i + k]; return s; };
            let deep = 0;
            if (crease) [deep, crease[i]] = coat.crease(at, on, d[2]);
            colors.set(coat.at(at, d, on, deep), 4 * i);
        }
    }
    // (Its hairs stand in a grid over this, metres: along it, and round it from its back down, so its back has them as its sides do.)
    const uvs = new Float32Array(2 * n);
    // (Its first axis is the way its hair lies: along it, or down it if it hangs.)
    for (let i = 0; i < n; i++) { const along = P[3 * i + 2] + 0.35 * P[3 * i], down = P[3 * i + 1] - Math.abs(P[3 * i]); uvs.set(coat.hangs ? [down, along] : [along, down], 2 * i); }
    return { colors, uvs, hangs: coat.hangs, hair: coat.hair, crease, eye, rough: coat.rough, parts: coat.parts, sunk: coat.sunk };
}
