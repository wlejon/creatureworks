// The dragons' wings (lib/look/wing.js's specs), from their pictures from above, and how long the arm is from the side, where the great one's is seen whole. In metres as they are built.
// (Shut, an elbow lies back along the flank, its wrist by the shoulder, its fingers back past the hips, and out far enough to clear them: judgeskin.js.)
const bone = (long, open, shut, when) => ({ long, open, shut, when });
export const DRAGON_WING = {
    // (Black red by its arm, fire at its edge where the light comes through.)
    look: { dark: [0.05, 0.01, 0.008, 0], pale: [0.11, 0.022, 0.013, 0], vein: [0.02, 0.004, 0.004, 0.75], edge: [0.045, 0.02, 0.014, 0.8], arm: [0.012, 0.01, 0.011, 0], limb: [0.06, 0.02, 0.013, 0], claw: [0.3, 0.25, 0.18, 0], glow: [0.34, 0.085, 0.022, 0.75], see: [1.1, 0.8, 0, 0] },
    carries: 'chest', shoulder: [0.2, 1.13, 0.43], root: [0.08, 1.0, 0.5], draws: 0.62, deep: 0.16,
    arm: [bone(0.76, [0.95, 0.24, -0.12], [0.2, 0.06, -0.97], [0, 0.6]), bone(0.8, [0.92, 0.06, 0.38], [0.05, 0.06, 0.99], [0.08, 0.75]), bone(0.88, [0.99, 0, 0.12], [0.03, -0.08, -1], [0.25, 0.95]), bone(0.88, [0.98, -0.03, -0.1], [0.02, -0.2, -0.98], [0.35, 1])],
    fingers: [bone(1.95, [0.97, -0.04, -0.24], [0.09, -0.2, -0.98], [0.3, 0.97]), bone(1.8, [0.82, -0.06, -0.57], [0.12, -0.29, -0.95], [0.29, 0.93]), bone(1.5, [0.3, -0.08, -0.95], [0.2, -0.38, -0.9], [0.28, 0.9])],
    flank: [[['chest'], [0.25, 1.1, 0.34]], [['loin'], [0.27, 1.08, 0.04]], [['pelvis'], [0.25, 1.1, -0.26]], [['pelvis'], [0.24, 1.08, -0.5]]],
    front: ['neck0', [0.17, 1.1, 0.76]],
    thick: { upper: [0.12, 0.14, 0.115, 0.084, 0.072], fore: [0.074, 0.086, 0.057, 0.048], hand: [0.048, 0.034, 0.036, 0.028, 0.018, 0.005], finger: [0.029, 0.018, 0.005], thumb: [0.032, 0.028, 0.018, 0.002] },
};
export const SPRITE_WING = {
    // (Clear green by its arm, gold and rose to its edge.)
    look: { dark: [0.04, 0.26, 0.16, 0], pale: [0.1, 0.42, 0.24, 0], vein: [0.01, 0.06, 0.07, 0.8], edge: [0.55, 0.05, 0.16, 0.85], arm: [0.012, 0.1, 0.07, 0], limb: [0.05, 0.2, 0.12, 0], claw: [0.3, 0.25, 0.18, 0], glow: [0.62, 0.25, 0.02, 0.85], see: [0.7, 1.5, 0, 0] },
    carries: 'chest', shoulder: [0.11, 0.83, 0.37], root: [0.05, 0.75, 0.42], draws: 0.7, deep: 0.09,
    arm: [bone(0.28, [0.94, 0.3, 0.05], [0.28, 0.16, -0.95], [0, 0.6]), bone(0.3, [0.86, 0.14, 0.48], [0.1, 0.06, 0.99], [0.08, 0.75]), bone(0.9, [0.99, 0.02, 0.1], [0.07, 0.02, -1], [0.25, 0.95]), bone(0.97, [0.98, 0, 0.06], [0.05, -0.02, -1], [0.35, 1])],
    fingers: [bone(1.87, [0.98, -0.02, -0.21], [0.09, -0.06, -1], [0.3, 0.97]), bone(1.56, [0.81, -0.04, -0.58], [0.12, -0.12, -0.99], [0.29, 0.95]), bone(1.22, [0.58, -0.05, -0.81], [0.16, -0.19, -0.97], [0.28, 0.92]), bone(0.96, [0.16, -0.06, -0.98], [0.2, -0.27, -0.94], [0.27, 0.9])],
    flank: [[['chest'], [0.15, 0.8, 0.31]], [['loin'], [0.19, 0.76, 0.05]], [['loin'], [0.2, 0.74, -0.15]], [['pelvis'], [0.17, 0.74, -0.34]]],
    front: ['neck0', [0.09, 0.77, 0.52]],
    thick: { upper: [0.055, 0.062, 0.05, 0.036, 0.032], fore: [0.033, 0.036, 0.026, 0.022], hand: [0.022, 0.016, 0.016, 0.013, 0.009, 0.003], finger: [0.013, 0.009, 0.003], thumb: [0.012, 0.01, 0.007, 0.001] },
};
/** The shear's high-aspect soaring wings (~2.42 m half-span -> ~4.84 m full span). Shut, upper arm hugs upper flank smoothly, wrist tucks beside shoulder, long hand/fingers sweep back clear of hips. */
export const SHEAR_WING = {
    carries: 'chest', shoulder: [0.138, 1.12, 0.22], root: [0.045, 1.04, 0.30], draws: 0.80, deep: 0.055,
    arm: [
        bone(0.54, [0.92, 0.14, -0.05], [0.17, -0.2, -0.96], [0, 0.6]),
        bone(0.76, [0.93, 0.05, 0.25], [0.02, 0.17, 0.98], [0.08, 0.75]),
        bone(0.70, [0.97, -0.02, -0.08], [0.07, -0.09, -0.99], [0.25, 0.95]),
        bone(0.64, [0.89, -0.05, -0.36], [-0.04, -0.24, -0.97], [0.35, 1]),
    ],
    // (Shut, each lies lower than the one before it: its skin hangs down its flank in folds.)
    fingers: [
        bone(1.18, [0.82, -0.05, -0.57], [0.05, -0.25, -0.97], [0.3, 0.97]),
        bone(0.96, [0.46, -0.07, -0.88], [0.08, -0.36, -0.93], [0.29, 0.93]),
        bone(0.72, [0.08, -0.08, -0.99], [0.12, -0.48, -0.87], [0.28, 0.9]),
    ],
    flank: [[['chest'], [0.150, 1.08, 0.14]], [['loin'], [0.135, 1.03, -0.14]], [['pelvis'], [0.138, 0.98, -0.38]], [['pelvis'], [0.145, 0.94, -0.49]]],
    front: ['chest', [0.132, 1.09, 0.35]],
    // Storm-slate furred arms (claw.w: 1), dark basalt wing-base melting seamlessly into the shoulder fleece and opening into translucent sunlit amber-ivory soaring sails with fine dark veins.
    look: {
        dark: [0.016, 0.020, 0.028, 0], pale: [0.14, 0.105, 0.065, 0],
        vein: [0.014, 0.015, 0.022, 0.65], edge: [0.26, 0.21, 0.15, 0.52],
        arm: [0.013, 0.016, 0.024, 0], limb: [0.032, 0.037, 0.048, 0],
        claw: [0.32, 0.28, 0.22, 1],
        glow: [0.46, 0.32, 0.15, 0.68],
        see: [1.45, 1.15, 0, 0],
    },
    thick: { upper: [0.048, 0.058, 0.048, 0.036, 0.030], fore: [0.030, 0.036, 0.024, 0.020], hand: [0.020, 0.016, 0.017, 0.013, 0.009, 0.003], finger: [0.012, 0.008, 0.003], thumb: [0.009, 0.008, 0.0055, 0.001] },
};
