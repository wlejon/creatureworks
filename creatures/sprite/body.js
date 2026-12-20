// The small dragon: from words alone (wonders.js: small_a). Its pictures from the side and from above, measured (maps/small_{side,above}_read.json), are this body.
// Places are pixels of its side picture. It is built large, as the mouse is, and shown at the size it is. Its wings are made apart (wing.js).
import { drawn, evened, horn, measured, read } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { skinned, GREY } from "../../bodies/body.js";
const S = read('small_side'), A = read('small_above').spine, UP = 1.72;
const WIDE = [[163, 10], [180, 18], [213, 27], [240, 28], [264, 25], [278, 23], ...A.filter(([, y]) => y >= 150 && y < 230).map(([, y, r]) => [163 + (y - 66) * UP, r * UP]), [470, 48], [520, 50], [560, 53], [600, 52], [640, 47], [680, 40], [715, 33], ...A.filter(([, y]) => y >= 400).map(([, y, r]) => [163 + (y - 66) * UP, r * UP * 0.9])];
const TRUNK = [...evened(S.neck, 2).reverse(), ...drawn([[412, 450, 31], [455, 450, 32], [505, 455, 33], [555, 460, 33], [600, 460, 29]], 10), ...evened(S.tail, 2)];
const m = measured({
    K: 0.0046, x0: 510, ground: 605, wide: WIDE, trunk: TRUNK,
    spine: { pelvis: [600, 460], loin: [530, 457], chest: [450, 450], neck0: [385, 451], neck1: [350, 452], neck2: [308, 446], head: [264, 425], tail: [655, 457], tail1: [710, 471], tail2: [770, 490], tail3: [835, 495], tail4: [905, 484], tail5: [975, 475], tail6: [1045, 468] },
    legs: {
        fore: { joints: [[404, 462], [447, 545], [430, 575], [412, 597], [388, 605]], out: [38, 60, 64, 66, 68], rows: [[404, 462, 20], ...evened(S.fore, 1, 1)], flat: [0.9, 0.95, 1, 1] },
        hind: { joints: [[596, 466], [607, 522], [650, 530], [649, 578], [628, 605]], out: [34, 60, 62, 66, 68], rows: [[596, 466, 22], ...evened(S.hind, 1, 1)], flat: [0.9, 0.95, 1, 1] },
    },
    more: [['ear+', [240, 400], 13, 'head'], ['ear-', [240, 400], -13, 'head'], ['jaw', [238, 436], 0, 'head']],
});
export const SPRITE_MOUTH = mouth({ at: m.at, K: m.K, line: [[158, 440], [176, 440.5], [196, 441], [212, 439], [222, 436]], hinge: [238, 436], wide: 30, gap: 1.9, meets: true, lips: [[161, 6], [168, 9.8], [174, 12.8], [187, 16.9], [200, 21.9], [212, 29.4], [225, 35]] });
const { at, piece, pair, K } = m, TOES = [[-0.62, 1], [0, 1.12], [0.62, 1], [Math.PI - 0.5, 0.8]];
export const SPRITE = m.frame;
const FEET = [[412, 599], [649, 589]], toe = (leg, [a, long], u, h) => { const [x] = FEET[leg.fore ? 0 : 1]; return at([x - u * long * Math.cos(a), h], leg.side * (66 + u * long * Math.sin(a))); };
const FLESH = (() => {
    // Its head: round, its muzzle short and blunt, its eyes standing out on its sides.
    piece('head', [262, 424], [236, 420], 17, 26, undefined, { flat: 1.1, melt: 0.016 }); piece('head', [236, 420], [208, 428], 26, 18.5, undefined, { flat: 1.1, melt: 0.012 }); piece('head', [208, 428], [177, 438], 17, 10, undefined, { flat: 1.3, melt: 0.012 });
    piece('jaw', [228, 440], [206, 443.5], 12, 9.5, undefined, { flat: 1.45, flatb: 1.35, melt: 0.01, run: 20 }); piece('jaw', [206, 443.5], [179, 445.5], 9.5, 6.5, undefined, { flat: 1.35, flatb: 1.3, melt: 0.01, run: 20 }); m.parts.push(...SPRITE_MOUTH.cuts); pair('head', [224, 420], [225, 420], 20, 20, [19, 19], { flat: 0.7, melt: 0.012 }); pair('head', [172, 433], [178, 431], 3, 3, [5, 6], { melt: 0.006 });
    pair('chest', [430, 432], [470, 432], 18, 16, [22, 20], { melt: 0.03 }); pair('chest', [420, 450], [405, 466], 22, 21, [26, 36], { melt: 0.02 }); pair('pelvis', [590, 455], [598, 470], 25, 23, [22, 34], { melt: 0.03 });
    for (const [n, leg] of SPRITE.legs.entries()) for (const t of TOES) { const y = FEET[leg.fore ? 0 : 1][1]; m.add(`leg${n}.3`, toe(leg, t, 0, y), toe(leg, t, 15, y - 3), 4.6, 3.6, { melt: 0.008 }); m.add(`leg${n}.3`, toe(leg, t, 15, y - 3), toe(leg, t, 30, 602), 3.4, 3, { melt: 0.004 }); }
    for (const [n, leg] of SPRITE.legs.entries()) { const p = leg.at; m.add(`leg${n}.3`, p[3], toe(leg, TOES[1], 0, FEET[leg.fore ? 0 : 1][1]), 5, 5, { melt: 0.006 }); }
    return m.parts;
})();
export const spriteParts = () => FLESH;
export const SPRITE_EYE = { at: at([223, 420], 25), r: 16.5 * K };
const DARK = () => [0.03, 0.025, 0.022];
/** Its feelers: [its root .. its tip] (x, y, how far out), and how wide the vane along it is. Each hangs from an ear's bone, and moves as one does. */
const FEELERS = [[[[240, 400, 13], [262, 388, 18], [300, 381, 25], [345, 372, 32], [393, 347, 38]], 8], [[[300, 381, 25], [335, 392, 30], [372, 388, 36], [414, 377, 42]], 7]];
export const spriteOpts = {
    melt: 0.012, share: 0.05,
    more: (t) => {
        const { of, legs } = SPRITE;
        for (const s of [-1, 1]) t.ball([SPRITE_EYE.at[0] * s, SPRITE_EYE.at[1], SPRITE_EYE.at[2]], [SPRITE_EYE.r * 0.8, SPRITE_EYE.r, SPRITE_EYE.r], [0, 0, 0]);
        SPRITE_MOUTH.tongue(t, horn, { of, from: 216, to: 182, r: 2.6, color: () => [0.4, 0.09, 0.1] });
        for (const s of [1, -1]) for (const [line, vane] of FEELERS) {
            const P = line.map(([x, y, out]) => at([x, y], out * s)), bone = of[s > 0 ? 'ear+' : 'ear-'], hue = (u) => [0.3, 0.16, 0.07].map((v) => v * (0.6 + 0.8 * u));
            horn(t, P, 2.6 * K, { bone, color: hue, sharp: 0.5 });
            // (Barbs both ways from it, fine and close, longest past its middle.)
            const Q = drawn(P, 44); for (let i = 12; i < 44; i++) for (const e of [1, -1]) { const u = i / 44, w = vane * 1.5 * K * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.7, d = Q[i + 1].map((v, k) => v - Q[i][k]), l = Math.hypot(...d), g = d.map((v) => v / l); horn(t, [Q[i], Q[i].map((v, k) => v + w * 0.6 * (0.7 * g[k] + (k === 0 ? 0.8 * e : 0.15 * e))), Q[i].map((v, k) => v + w * (1.1 * g[k] + (k === 0 ? 0.95 * e : 0.1 * e)))], 0.9 * K, { bone, color: hue, U: 4, V: 5, sharp: 0.6 }); }
        }
        // The vane at its tail's end, forked as a swallow's, lying flat; ribbed, thin, both its faces drawn.
        horn(t, [[1000, 473], [1050, 469.5], [1110, 469], [1170, 472]].map((p) => at(p)), 6 * K, { bone: of.tail6, color: (u) => [0.34 + 0.1 * u, 0.08 + 0.1 * u, 0.13 - 0.06 * u], sharp: 0.7, U: 18 });
        for (const s of [1, -1]) for (const face of [1, -1]) t.sheet(Array.from({ length: 41 }, (_, j) => Array.from({ length: 17 }, (_, i) => {
            // (Two long leaves, parted from their middle on, each to its own point; its outer edge scalloped by its ribs.)
            const u = j / 40, v = i / 16, outer = 2 + 70 * u ** 1.25 + 9 * Math.sin(Math.PI * u) + 1.6 * Math.abs(Math.sin(u * 26)) * u, inner = 72 * Math.max(0, (u - 0.42) / 0.58) ** 1.5, w = inner + (outer - inner) * v, x = 1050 + 235 * u, y = 470 + 5 * Math.sin(Math.PI * u) - 13 * u * v * v;
            const rib = Math.abs(Math.sin((v * 2.6 + u * 1.2) * Math.PI)) ** 6, e = Math.hypot((u - 0.66) / 0.12, (v - 0.52) / 0.3), eye = (a, b) => Math.max(0, Math.min(1, (b - e) / (b - a)));
            const mix = (a, b, k) => a.map((c, q) => c + (b[q] - c) * k); let c = mix([0.34, 0.09, 0.1], [0.5, 0.24, 0.03], Math.min(1, 1.5 * u)); c = mix(c, [0.04, 0.2, 0.16], Math.max(0, (u - 0.8) / 0.2) ** 0.7); c = mix(c, [0.6, 0.42, 0.08], eye(0.95, 1.1)); c = mix(c, [0.01, 0.1, 0.3], eye(0.7, 0.85)); c = mix(c, [0.004, 0.006, 0.02], eye(0.3, 0.42)); c = mix(c, [0.2, 0.05, 0.03], 0.6 * rib * (1 - eye(0.95, 1.1)));
            return t.vertex(at([x, y - face * (0.25 + 2.4 * Math.sin(Math.PI * Math.min(1, 0.04 + u * 0.96)) ** 0.4 * Math.sin(Math.PI * v) ** 0.5 + 0.7 * rib)], s * w), [0, face, 0], c, 0, of.tail6);
        })), s * face < 0);
        for (const leg of legs) for (const e of TOES) horn(t, [toe(leg, e, 29, 602), toe(leg, e, 35, 601), toe(leg, e, 41, 605)], 2.3 * K, { bone: leg.bone + 3, color: DARK, U: 6, V: 7 });
    },
};
export const make = (cell = 0.009, real = false) => ({ ...SPRITE_MOUTH.hang({ frame: SPRITE, ...skinned(SPRITE, spriteParts(), { ...spriteOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: SPRITE_MOUTH, mid: -0.96, tips: {}, look: [0.65, -0.96] });
