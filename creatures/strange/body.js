import { skinned, GREY, both } from "../../bodies/body.js";
// A thing with no animal for a model: eyeless, its head a broad crescent carried low; two long
// fore limbs whose elbows stand over its back; one leg behind, in its middle; two small arms
// under its chest; three blades down its back; its tail forked. On bones, so it can be posed.
const bones = [
    ['pelvis', [0, 1.12, -0.5], -1], ['chest', [0, 1.3, 0.05], 0],
    ['neck', [0, 1.47, 0.6], 1], ['head', [0, 1.38, 1.05], 2],
    ['tail', [0, 1.05, -0.85], 0],
    ['thigh', [0, 1.0, -0.65], 0], ['shin', [0, 0.72, -0.25], 5], ['foot', [0, 0.4, -0.72], 6], ['toes', [0, 0.08, -0.6], 7],
];
for (const [k, s] of [['+', 1], ['-', -1]]) {
    const i = bones.length;
    bones.push([`arm${k}`, [0.2 * s, 1.5, 0.5], 1], [`fore${k}`, [0.62 * s, 1.95, 0.42], i], [`wrist${k}`, [0.72 * s, 0.95, 0.75], i + 1], [`hand${k}`, [0.74 * s, 0.1, 0.62], i + 2]);
    bones.push([`small${k}`, [0.16 * s, 1.2, 0.62], 1], [`claw${k}`, [0.24 * s, 0.92, 0.78], i + 4]);
}
export const STRANGE = { bones, at: bones.map(([, p]) => p), of: Object.fromEntries(bones.map(([n], i) => [n, i])) };

export function strangeParts() {
    const p = [], add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: STRANGE.of[bone], a, b, ra, rb, melt: 0.04, ...more });
    add('chest', [0, 1.45, 0.45], [0, 1.3, 0.05], 0.34, 0.33, { flat: 0.85, down: 1.15 });
    add('chest', [0, 1.3, 0.05], [0, 1.15, -0.35], 0.33, 0.25, { flat: 0.85, down: 1.15 });
    add('pelvis', [0, 1.15, -0.35], [0, 1.05, -0.8], 0.25, 0.19);
    add('neck', [0, 1.5, 0.55], [0, 1.45, 1.0], 0.24, 0.17);
    add('head', [0, 1.45, 1.0], [0, 1.12, 1.35], 0.17, 0.13);
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        const m = (x, y, z) => [x * s, y, z];
        add('head', m(0, 1.08, 1.42), m(0.3, 1.1, 1.36), 0.14, 0.11, { up: 0.7 });
        add('head', m(0.3, 1.1, 1.36), m(0.52, 1.2, 1.14), 0.11, 0.045, { up: 0.7 });
        add(`arm${k}`, m(0.2, 1.5, 0.5), m(0.62, 1.95, 0.42), 0.17, 0.09);
        add(`fore${k}`, m(0.62, 1.95, 0.42), m(0.72, 0.95, 0.75), 0.09, 0.055, { mid: 0.095 });
        add(`wrist${k}`, m(0.72, 0.95, 0.75), m(0.74, 0.1, 0.62), 0.055, 0.045);
        for (const d of [-0.1, 0, 0.1]) add(`hand${k}`, m(0.74, 0.1, 0.62), m(0.74 + d, 0.03, 0.86), 0.04, 0.02, { melt: 0.015 });
        add(`small${k}`, m(0.16, 1.2, 0.62), m(0.24, 0.92, 0.78), 0.06, 0.035);
        add(`claw${k}`, m(0.24, 0.92, 0.78), m(0.17, 0.82, 1.0), 0.035, 0.022);
        add('tail', m(0.03, 1.05, -0.85), m(0.2, 1.2, -1.35), 0.11, 0.05);
        add('tail', m(0.2, 1.2, -1.35), m(0.3, 1.5, -1.75), 0.05, 0.012);
    }
    add('thigh', [0, 1.0, -0.65], [0, 0.72, -0.25], 0.19, 0.11);
    add('shin', [0, 0.72, -0.25], [0, 0.4, -0.72], 0.11, 0.06);
    add('foot', [0, 0.4, -0.72], [0, 0.08, -0.6], 0.06, 0.06);
    for (const d of [-0.14, 0, 0.14]) add('toes', [0, 0.08, -0.6], [d, 0.035, -0.34], 0.05, 0.025, { melt: 0.015 });
    for (const [z, y, h] of [[0.3, 1.7, 0.42], [0, 1.52, 0.34], [-0.3, 1.34, 0.24]]) add(z < -0.2 ? 'pelvis' : 'chest', [0, y, z], [0, y + h, z - 0.16], 0.1, 0.02, { flat: 0.3, melt: 0.025 });
    return p;
}
export const make = (cell = 0.0125) => ({
        frame: STRANGE, ...skinned(STRANGE, strangeParts(), { cell, melt: 0.03, share: 0.06, coat: () => [...GREY, 0] }), mid: -0.15,
        tips: {
            head: [[0, 1.1, 1.42], ...both(0.52, 1.2, 1.14)], tail: both(0.3, 1.5, -1.75), toes: [[0, 0.035, -0.34]],
            'hand+': [[0.74, 0.03, 0.86]], 'hand-': [[-0.74, 0.03, 0.86]], 'claw+': [[0.17, 0.82, 1.0]], 'claw-': [[-0.17, 0.82, 1.0]],
        },
    });
