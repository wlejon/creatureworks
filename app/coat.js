// What each animal is covered in: the colour of every place on it (linear) and how hairy it is there,
// its coat of hair, and, of one with bare hide, how its hide is creased.
//   dress(creature, body, P, N, whole) -> { colors (4n), hair?, crease? (n, m out), eye (which vertices), rough }
import { BODY } from "./body.js";
import { hash, mottle as noise } from "./noise.js";
import { deerCoat } from "./deercoat.js";
import { ELEPHANT_EYE, ELEPHANT_MOUTH } from "./elephant.js";
import { GLIDER_COAT } from "./glidercoat.js";
import { SHEAR_COAT } from "./shearcoat.js";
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
    glider: GLIDER_COAT,
    shear: SHEAR_COAT,
    // The hunter: bare charcoal hide, near black down its back, paler under, barred over its haunches and ringed down its tail; a long pale crest from its
    // nape to its tail, pale plumes behind its thighs and at its tail's end, for those that run behind it in the dark.
    // (`parts`: its eyes have lids, its claws go with their toes' skin, all that is put on it is bare; `sunk`: how deep its eyes may lie, of their size.)
    hunter: {
        hair: { length: 0.12, shells: 64, density: 620, maxDist: 60, clump: 0.016 }, rough: 0.55, parts: true, sunk: 0.5,
        at([x, y, z], [nx, ny, nz], on) {
            const BACK = [0.024, 0.021, 0.02], SMOKE = [0.165, 0.118, 0.077], UNDER = [0.25, 0.2, 0.145], EMBER = [0.2, 0.05, 0.017], BAR = [0.006, 0.006, 0.007], PALE = [0.5, 0.44, 0.35], STRAW = [0.25, 0.19, 0.125], FACE = [0.03, 0.029, 0.032], BONE = [0.15, 0.125, 0.1], LIP = [0.12, 0.048, 0.042], SHANK = [0.032, 0.028, 0.027], TOE = [0.07, 0.06, 0.054];
            const n1 = noise(11 * x, 11 * y, 11 * z), n2 = noise(37 * x, 37 * y, 37 * z), limb = on(/^leg/), tail = on(/^tail/), low = on(/^leg\d\.2$/), foot = on(/^leg\d\.3$/), head = on(/^head/), mid = Math.abs(x);
            const turn = mix(ny, 0.1 - 0.5 * Math.max(0, -nx * Math.sign(x)), limb), shade = smooth(0.75, -0.15, turn + 0.12 * n1);
            let c = over(BACK, SMOKE, shade); c = over(c, UNDER, (1 - limb) * (1 - 0.6 * tail) * smooth(-0.35, -0.85, ny + 0.15 * n1) + 0.6 * limb * smooth(-0.35, -0.85, nx * Math.sign(x)));
            // (Its throat and the front of its breast: ember, for those who meet it.)
            c = over(c, EMBER, (1 - limb) * (1 - tail) * smooth(0.12, 0.34, z) * smooth(0.25, -0.35, ny + 0.2 * n1) * (0.85 + 0.15 * n2));
            // (Its bars: slanted over its haunch and its flank, wide above and running out to points below, no two as long; across its thighs and its upper arms; rings on its tail.)
            const s = (z + 0.22 * (y - 0.6) + 0.016 * n1 + 0.005 * n2) / 0.088, nth = Math.floor(s + 0.5), ends = 0.5 + 0.09 * Math.sin(nth * 2.4) + 0.1 * smooth(-0.1, 0.3, z), wide = smooth(ends, ends + 0.2, y), fade = smooth(0.34, 0.14, z) * 0.75 + 0.25 * smooth(0.5, 0.3, z);
            const bar = smooth(-0.1, 0.12, 0.34 * wide - Math.abs(s - nth) + 0.03 * n2) * smooth(0, 0.15, wide) * fade * (1 - tail) * (1 - limb), across = limb * on(/^leg\d\.[01]$/) * smooth(0.0, 0.25, Math.sin(2 * Math.PI * (y + 0.1 * z + 0.012 * n1) / 0.075) - 0.45) * smooth(0.3, 0.4, y) * smooth(0.66, 0.58, y) * smooth(-0.1, 0.4, nx * Math.sign(x));
            const ring = tail * smooth(0.0, 0.3, Math.sin(2 * Math.PI * (z + 0.01 * n1) / 0.13)) * smooth(-0.42, -0.5, z);
            c = over(c, BAR, 0.92 * Math.max(bar, 0.8 * across, 0.9 * ring));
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
        rough: 0.88, parts: true, sunk: 0.62,
        at([x, y, z], [nx, ny, nz], on, crease) {
            const HIDE = [0.066, 0.061, 0.058], WARM = [0.084, 0.07, 0.061], DUST = [0.14, 0.113, 0.088], DARK = [0.02, 0.018, 0.017], PINK = [0.2, 0.125, 0.105], a = Math.abs(x);
            const n1 = noise(5 * x, 5 * y, 5 * z), n2 = noise(16 * x, 16 * y, 16 * z), n3 = noise(60 * x, 60 * y, 60 * z), patch = 0.5 + 0.5 * n1, head = on(/^(head|jaw)$/), ear = on(/^(ear|flap|lobe)/), nose = on(/^trunk\d$/), foot = on(/^leg\d\.3$/);
            let c = over(HIDE, WARM, 0.6 * smooth(-0.2, 0.6, n1 + 0.4 * n2)); c = over(c, DUST, 0.5 * patch * smooth(-0.3, 0.8, ny) + 0.3 * smooth(0.3, 0, y));
            // (Darker under it and in its groins; stained down from the gland behind its eye; its trunk's root worn pale and freckled, and its ears' rims.)
            c = over(c, DARK, 0.35 * smooth(-0.2, -0.9, ny) * smooth(0.45, 0.6, y)); c = over(c, DARK, 0.45 * head * smooth(0.028, 0.01, Math.abs(z - 0.865 + 0.25 * (1.06 - y) + 0.01 * n2)) * smooth(1.07, 1.04, y) * smooth(0.86, 0.93, y) * smooth(0.08, 0.12, a));
            c = over(c, PINK, 0.4 * smooth(0.15, 0.45, n3 + 0.5 * n2) * Math.max(0.8 * nose * smooth(0.72, 0.95, y) * smooth(-0.1, 0.6, nz), head * smooth(0.9, 1.0, z), ear * smooth(0.45, 0.35, z + 0.03 * n2)));
            // (Its ear: thin, warmer before, where its blood comes near its skin.)
            c = over(c, over(WARM, PINK, 0.3), 0.55 * ear * smooth(0.0, 0.5, nx * Math.sign(x))); c = over(c, DUST, 0.25 * foot);
            c = over(c, DARK, Math.min(0.8, 0.62 * crease)); c = over(c, [0.26, 0.028, 0.03], on(/^(head|jaw)$/) * smooth(0.072, 0.056, a) * ELEPHANT_MOUTH.inside([x, y, z], ny));
            return [...c, 0];
        },
        /** How deep it is creased (0 to 1) and how far out it stands (m). */
        crease([x, y, z], on, nz) {
            const w = 0.5 * noise(7 * x, 7 * y, 7 * z), leg = on(/^leg\d\.[012]$/), foot = on(/^leg\d\.3$/), nose = on(/^trunk\d$/), ear = on(/^(ear|flap|lobe)/), head = on(/^(head|jaw)$/), flank = Math.max(0, 1 - leg - foot - nose - ear - 0.75 * head - on(/^tail/)) * smooth(0.9, 0.5, Math.abs(nz));
            // (Cracked small, its cells drawn out across its legs, and up and down its sides; deeper in some places than others.)
            const across = Math.min(1, leg + nose + foot), some = 0.55 + 0.45 * noise(8 * x, 8 * y, 8 * z), crack = (u, v) => 1 - smooth(0.02, 0.28, cells(52 * x + w, u * y + w, v * z));
            const plate = some * ((across < 1 ? (1 - across) * crack(38, 70) : 0) + (across > 0 ? across * crack(70, 42) : 0));
            const ring = (t) => smooth(0.35, 1, Math.sin(t)), patchy = (k) => smooth(-0.15, 0.5, noise(k * x + 5, k * y, k * z));
            // (Folds: across its legs and round its trunk; down its flank and neck, long, loose and uneven.)
            const fold = nose * ring(2 * Math.PI * y / 0.024 + 2 * w) + leg * ring(2 * Math.PI * y / 0.045 + 6 * w) * patchy(9) + flank * Math.max(ring(2 * Math.PI * (z + 0.12 * y) / 0.06 + 7 * w) * patchy(5), ring(2 * Math.PI * (z - 0.2 * y) / 0.035 + 9 * w) * 0.6 * patchy(8));
            // (Its ear is smooth, and drawn into soft folds that go out from where it leaves its head.)
            const out = Math.atan2(y - 1.0, 0.84 - z), far = Math.hypot(y - 1.0, 0.84 - z), drawnIn = ear * ring(26 * out + 5 * w) * smooth(0.1, 0.16, far) * smooth(0.42, 0.2, far);
            // (Round its eye, ring in ring.)
            const e = ELEPHANT_EYE, lid = Math.hypot(0.8 * (y - e.at[1]), z - e.at[2]), eyes = head * smooth(0.1, 0.13, Math.abs(x)) * ring(2 * Math.PI * lid / 0.017 + 3 * w) * smooth(0.028, 0.034, lid) * smooth(0.085, 0.05, lid);
            const deep = Math.min(1, (0.42 * plate + 0.85 * fold) * (1 - 0.85 * ear) + 0.4 * drawnIn + 0.45 * eyes) * (1 - 0.6 * foot);
            return [deep, (-0.0016 * plate - 0.0055 * fold) * (1 - ear) - 0.0028 * drawnIn - 0.002 * eyes];
        },
    },
};

export function dress(creature, body, P, N, whole) {
    const coat = COATS[creature], n = P.length / 3, { skin, frame } = body, W = skin.boneWeights, B = skin.boneIndices, names = frame.bones.map(([b]) => b);
    const eye = new Uint8Array(n), head = names.indexOf('head'), colors = new Float32Array(4 * n);
    for (let i = 0; i < n; i++) if (!whole[i] && B[4 * i] === head) eye[i] = 1;
    let crease = null;
    const own = BODY[creature](body.cell, true).mesh.colors;
    // (`parts`: its head has lids, teeth too, in their own colours; its eyes are what was made black.)
    if (coat.parts) for (let i = 0; i < n; i++) if (own[4 * i] + own[4 * i + 1] + own[4 * i + 2] > 0) eye[i] = 0;
    if (creature === 'hind' || creature === 'stag') {
        // (What is not its skin, its ears, in its own colours, brighter and redder. Its hair closer down its legs.)
        for (let i = 0; i < n; i++) {
            const leg = /^leg\d\.[123]$/.test(names[B[4 * i]]) ? 0.45 : 1, on = (t) => { let s = 0; for (let k = 0; k < 4; k++) if (W[4 * i + k] && t.test(names[B[4 * i + k]])) s += W[4 * i + k]; return s; };
            const c = whole[i] ? deerCoat([P[3 * i], P[3 * i + 1], P[3 * i + 2]], [N[3 * i], N[3 * i + 1], N[3 * i + 2]], on, creature === 'stag') : [own[4 * i] * 1.8, own[4 * i + 1] * 1.6, own[4 * i + 2] * 1.5];
            colors.set([...c, own[4 * i + 3] * leg], 4 * i); if (eye[i]) colors.set([0.004, 0.003, 0.003, 0], 4 * i);
        }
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
            if (eye[i]) { colors.set([0.004, 0.003, 0.003, 0], 4 * i); continue; }
            if (!whole[i]) { colors.set(own.subarray(4 * i, 4 * i + 4), 4 * i); if (coat.parts) colors[4 * i + 3] = 0; continue; }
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
