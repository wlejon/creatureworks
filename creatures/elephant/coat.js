import { mottle as noise, hash } from "../../bodies/noise.js";
import { ELEPHANT_MOUTH, ELEPHANT_EYE } from "./body.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function cells(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9;
    for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) {
        const u = i + p, v = j + q, w = k + r, d = (u + hash(u, v, w) - x) ** 2 + (v + hash(u + 57, v, w) - y) ** 2 + (w + hash(u, v + 91, w) - z) ** 2;
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return Math.sqrt(b) - Math.sqrt(a);
}
// Bare grey hide: cracked into small plates, folded across where it bends, dusted.
export const coat = {
        rough: 0.88, parts: true, sunk: 0.62,
        at([x, y, z], [nx, ny, nz], on, crease) {
            const HIDE = [0.066, 0.061, 0.058], WARM = [0.084, 0.07, 0.061], DUST = [0.128, 0.108, 0.089], DARK = [0.02, 0.018, 0.017], PINK = [0.17, 0.118, 0.1], a = Math.abs(x);
            const n1 = noise(5 * x, 5 * y, 5 * z), n2 = noise(16 * x, 16 * y, 16 * z), n3 = noise(60 * x, 60 * y, 60 * z), patch = 0.5 + 0.5 * n1, head = on(/^(head|jaw)$/), ear = on(/^(ear|flap|lobe)/), nose = on(/^trunk\d$/), foot = on(/^leg\d\.3$/);
            let c = over(HIDE, WARM, 0.6 * smooth(-0.2, 0.6, n1 + 0.4 * n2)); c = over(c, DUST, 0.5 * patch * smooth(-0.3, 0.8, ny) + 0.3 * smooth(0.3, 0, y));
            // (Darker under it and in its groins; stained down from the gland behind its eye; its trunk's root worn pale and freckled, and its ears' rims.)
            c = over(c, DARK, 0.35 * smooth(-0.2, -0.9, ny) * smooth(0.45, 0.6, y)); c = over(c, DARK, 0.45 * head * smooth(0.028, 0.01, Math.abs(z - 0.865 + 0.25 * (1.06 - y) + 0.01 * n2)) * smooth(1.07, 1.04, y) * smooth(0.86, 0.93, y) * smooth(0.08, 0.12, a));
            c = over(c, PINK, 0.2 * smooth(0.15, 0.45, n3 + 0.5 * n2) * Math.max(0.8 * nose * smooth(0.72, 0.95, y) * smooth(-0.1, 0.6, nz), head * smooth(0.9, 1.0, z), ear * smooth(0.45, 0.35, z + 0.03 * n2)));
            // (Its lip, dark round its tusk where that comes out.)
            if (z > 0.96 && y < 0.86) { const u = (z - 0.955) / 0.29; c = over(c, DARK, 0.75 * smooth(0.044, 0.028, Math.hypot(a - 0.1 - 0.055 * u, y - 0.845 + 0.25 * u - 0.15 * u * u)) * smooth(0.96, 0.985, z)); }
            // (Its ear: thin, warmer before, where its blood comes near its skin.)
            c = over(c, over(WARM, PINK, 0.15), 0.4 * ear * smooth(0.0, 0.5, nx * Math.sign(x))); c = over(c, DUST, 0.25 * foot);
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
            // (Shallow and broken where its trunk begins, whole and deep further down.)
            const fold = nose * (0.4 + 0.6 * smooth(0.95, 0.68, y)) * (1 - 0.6 * smooth(0.7, 0.9, y) * smooth(-0.2, 0.4, noise(9 * x, 4 * y, 9 * z))) * ring(2 * Math.PI * y / 0.024 + 2 * w) + leg * ring(2 * Math.PI * y / 0.045 + 6 * w) * patchy(9) + flank * Math.max(ring(2 * Math.PI * (z + 0.12 * y) / 0.06 + 7 * w) * patchy(5), ring(2 * Math.PI * (z - 0.2 * y) / 0.035 + 9 * w) * 0.6 * patchy(8));
            // (Its ear is smooth, and drawn into soft folds that go out from where it leaves its head.)
            const out = Math.atan2(y - 1.0, 0.84 - z), far = Math.hypot(y - 1.0, 0.84 - z), drawnIn = ear * ring(26 * out + 5 * w) * smooth(0.1, 0.16, far) * smooth(0.42, 0.2, far);
            // (Round its eye, ring in ring.)
            const e = ELEPHANT_EYE, lid = Math.hypot(0.8 * (y - e.at[1]), z - e.at[2]), eyes = head * smooth(0.1, 0.13, Math.abs(x)) * ring(2 * Math.PI * lid / 0.017 + 3 * w) * smooth(0.028, 0.034, lid) * smooth(0.085, 0.05, lid);
            // (Its small cracks are its skin's own, skin.bk: finer than its places lie, they would come out here as plates.)
            const deep = Math.min(1, (0.12 * plate + 0.85 * fold) * (1 - 0.85 * ear) + 0.4 * drawnIn + 0.7 * eyes) * (1 - 0.6 * foot);
            return [deep, (-0.0005 * plate - 0.0055 * fold) * (1 - ear) - 0.0028 * drawnIn - 0.0028 * eyes];
        },
    };
