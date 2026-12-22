// More birds, made with plume.js, drawn to their pictures (draw/pigeon_*, hummer_*, eagle_*.png).
import { mix, smooth, over, gauss } from "./bugs.js";
import { across, points, bird, neck, trunk, fine, eyes, wings, tail, legs, finish } from "./plume.js";
import { PLAIN } from "./dress.js";

const shade = (c, g) => c.map((v) => v * (0.82 + 0.32 * g));
/** The eagle's feathers' dye (feathers.js's vane()). */
const EAGLE = `
    let r = abs(x) / max(half, 0.0001); let dark = vec3<f32>(0.026, 0.016, 0.010); let pale = vec3<f32>(0.19, 0.135, 0.085);
    let wave = n2(x * 160.0 + seed * 31.0, s * 130.0, seed * 77.0) - 0.5; var c = color;
    if (kind < 0.5) {
        // Its coat: dark in the middle, its rim worn paler.
        c = mix(color, dark, 0.55 * smoothstep(0.55, 0.05, r + 0.5 * wave) * smoothstep(0.1, 0.6, u)); c = mix(c, pale, 0.22 * tone * smoothstep(0.80, 1.0, max(u, r) + 0.2 * wave)); c = c * (0.72 + 0.56 * seed);
    } else if (kind < 1.5) {
        // A hackle: brown at its root, gold to its point, a dark line down it.
        c = mix(vec3<f32>(0.075, 0.040, 0.018), color * 1.12, smoothstep(0.25, 0.75, u + 0.3 * wave)); c = mix(c, dark, 0.45 * smoothstep(0.22, 0.02, r) * smoothstep(1.0, 0.7, u)); c = c * (0.70 + 0.60 * seed);
    } else if (kind < 2.5) {
        // A covert: brown, dark along its middle, a pale worn rim.
        c = mix(color, dark, 0.60 * smoothstep(0.60, 0.05, r + 0.5 * wave) * smoothstep(0.0, 0.5, u)); c = mix(c, pale, 0.75 * tone * smoothstep(0.84, 1.0, max(u * 1.02, r) + 0.16 * wave)); c = c * (0.76 + 0.48 * seed);
    } else if (kind < 3.5) {
        // A flight feather: near black, greyer toward its root and clouded there with broken bars.
        let bar = smoothstep(-0.2, 0.5, sin((s + 0.012 * wave + 0.25 * abs(x)) * 6.2832 / 0.036 + 6.0 * seed) + 0.8 * wave); let deep = smoothstep(0.72, 0.35, u) * tone;
        c = mix(color, vec3<f32>(0.13, 0.105, 0.08), 0.75 * deep * bar); c = mix(c, pale, 0.25 * smoothstep(0.93, 1.0, u)); c = c * (0.82 + 0.36 * seed);
    } else {
        // Its tail: grey-brown with dark bars, a broad dark band at its end.
        let bar = smoothstep(-0.1, 0.4, sin((s + 0.010 * wave + 0.2 * abs(x)) * 6.2832 / 0.050 + 1.2 * seed) + 0.6 * wave);
        c = mix(vec3<f32>(0.13, 0.098, 0.068), dark * 1.3, bar * 0.85); c = mix(c, dark, smoothstep(0.66, 0.74, u + 0.1 * wave)); c = mix(c, pale, 0.35 * smoothstep(0.955, 1.0, u)); c = c * (0.85 + 0.30 * seed);
    }
    return c;`;
/** A pigeon's neck (viewer/pieces.js's look.gloss): thin layers over its dye, green above and plum below, that go over into each other as they turn from us. */
const NECK = `
    if (kind > 7.5) {
        let to = abs(dot(normalize(s.normal), normalize(v.world_pos))); let high = clamp(v.v3.x + 0.9 * (to - 0.62) + 0.25 * (v.v0.w - 0.5), 0.0, 1.0); let lit = smoothstep(0.15, 0.75, u);
        o.base_color = vec3<f32>(0.026, 0.030, 0.040) + mix(vec3<f32>(0.052, 0.012, 0.050), vec3<f32>(0.004, 0.050, 0.026), smoothstep(0.20, 0.80, high)) * lit; o.metallic = 0.40 * lit; o.roughness = 0.44;
    }`;
/** A hummingbird's: its throat (8) flashes at whoever it is turned to, and is all but black from the side; its back (9) is green metal. */
const JEWEL = `
    if (kind > 7.5) {
        let to = abs(dot(normalize(s.normal), normalize(v.world_pos))); let lit = smoothstep(0.10, 0.60, u);
        if (kind < 8.5) { o.base_color = mix(vec3<f32>(0.05, 0.008, 0.014), vec3<f32>(1.0, 0.035, 0.11), smoothstep(0.35, 0.95, to + 0.16 * (v.v0.w - 0.5)) * mix(0.35, 1.0, lit)); o.metallic = 0.6; o.roughness = 0.36; }
        else { o.base_color = o.base_color * mix(vec3<f32>(0.8, 0.8, 1.2), vec3<f32>(1.9, 1.7, 1.0), smoothstep(0.3, 0.95, to) * lit); o.metallic = 0.45 * lit; o.roughness = 0.42; }
    }`;
export const FLOCK = {
    // A rock pigeon, 1.4 m from bill to tail (it is 33 cm).
    pigeon() {
        const m = bird(), { hang, turned } = m, GREY = [0.072, 0.086, 0.112], PALE = [0.098, 0.115, 0.142], HEAD = [0.05, 0.062, 0.085], GREEN = [0.02, 0.085, 0.05], PLUM = [0.085, 0.035, 0.085], BLACK = [0.022, 0.023, 0.028], PINK = [0.36, 0.085, 0.075];
        hang('body', [0, 0.6, 0.08]); neck(m, [0, 0.84, 0.31], [0, 1.12, 0.46]); hang('jaw', [0, 1.125, 0.58], 'head'); hang('tail', [0, 0.4, -0.36], 'body');
        const R = [[0, 0.365, -0.46, 0.035, 0.025], [0, 0.39, -0.37, 0.095, 0.065, 0.07], [0, 0.45, -0.22, 0.195, 0.145, 0.16], [0, 0.53, -0.05, 0.27, 0.235, 0.25], [0, 0.62, 0.11, 0.3, 0.275, 0.285], [0, 0.74, 0.25, 0.275, 0.26, 0.25], [0, 0.88, 0.345, 0.2, 0.19, 0.19], [0, 1.0, 0.405, 0.14, 0.135, 0.135], [0, 1.095, 0.445, 0.112, 0.108, 0.11], [0, 1.15, 0.49, 0.098, 0.09, 0.098], [0, 1.15, 0.55, 0.07, 0.064, 0.07], [0, 1.138, 0.605, 0.012, 0.01, 0.012]];
        const E = [0, 1.172, 0.508], body = trunk(m, R, [0.44, 0.83], (t, a, p, out) => {
            const f = fine(p, 8), g = 0.5 + 0.5 * fine(p, 60), up = Math.sin(a), neck = smooth(0.43, 0.52, t + 0.015 * f) * smooth(0.76, 0.68, t + 0.01 * f);
            let c = over(GREY, PALE, 0.75 * smooth(0.0, 0.5, up) * smooth(0.45, 0.3, t)); c = over(c, [0.42, 0.43, 0.44], smooth(0.2, 0.5, up) * gauss(t - 0.13, 0.06)); c = over(c, HEAD, smooth(0.6, 0.7, t));
            // (Its neck's sheen: green above, plum below, going over into each other as it turns from us.)
            c = over(c, over(PLUM, GREEN, smooth(0.5, 0.62, t + 0.05 * f + 0.07 * out[0])), 0.85 * neck); const near = Math.hypot(Math.abs(p[0]) - 0.09, p[1] - E[1], p[2] - E[2]), bare = smooth(0.042, 0.03, near); c = over(c, [0.2, 0.17, 0.16], 0.7 * bare);
            return { c: shade(c, g), h: t > 0.985 ? 0.05 : (1 - bare) * mix(1, 0.3, smooth(0.6, 0.85, t)) * smooth(0, 0.08, t) };
        });
        turned('head', [[0, 1.14, 0.575, 0.034, 0.026, 0.014], [0, 1.138, 0.61, 0.025, 0.02, 0.008], [0, 1.13, 0.645, 0.018, 0.018, 0.007], [0, 1.118, 0.675, 0.01, 0.012, 0.006], [0, 1.106, 0.689, 0.002, 0.003, 0.002]], () => ({ c: [0.05, 0.045, 0.045] }), { n: 30, m: 24 });
        turned('jaw', [[0, 1.126, 0.575, 0.03, 0.01, 0.018], [0, 1.126, 0.62, 0.02, 0.004, 0.012], [0, 1.12, 0.65, 0.011, 0.005, 0.008], [0, 1.113, 0.675, 0.003, 0.002, 0.002]], () => ({ c: [0.06, 0.052, 0.05] }), { n: 30, m: 24 });
        for (const s of [1, -1]) turned('head', [[0.008 * s, 1.156, 0.592, 0.008, 0.006], [0.012 * s, 1.163, 0.61, 0.016, 0.012], [0.011 * s, 1.156, 0.634, 0.01, 0.008]], (t, a, p) => ({ c: [0.5, 0.48, 0.46], d: 0.0015 * fine(p, 120) }), { n: 16, m: 16 });
        eyes(m, body, { y: E[1], z: E[2], r: 0.041, open: 0.02, rise: 0.0005, wide: 0.0065, ring: [0.5, 0.12, 0.012], pupil: 0.5, lid: [0.17, 0.15, 0.15] });
        const F = [], put = (f, kind, color, tone) => F.push({ ...f, kind, color, tone }); // (kinds: as dress.js's PLAIN has them)
        for (let i = 9; i >= 0; i--) { const low = 0.035 + 0.007 * i, long = [0.55, 0.575, 0.6, 0.625, 0.65, 0.675, 0.7, 0.725, 0.745, 0.73][i]; put({ on: 'hand', u: (i + 0.5) / 10, shut: points(low, long, mix(-0.06, -0.035, i / 9)), spread: mix(-80, -10, (i / 9) ** 1.1), up: 0, low, rise: 0.012, long, wide: 0.135, lead: mix(0.4, 0.22, i / 9), tip: 0.5, bends: 1 }, 3, over(GREY, BLACK, 0.45), 0.35); }
        // (Two dark bars, over the long ones of its forearm and over the row above.)
        for (let i = 0; i < 11; i++) put({ on: 'fore', u: i / 11, shut: -101 - 0.8 * i, spread: -84 - 3 * i, up: 0.006, low: mix(0.1, -0.035, i / 10), rise: 0.028, long: i < 7 ? 0.5 - 0.004 * i : mix(0.48, 0.38, (i - 7) / 3), wide: i < 7 ? 0.1 : 0.13, lead: 0.42, tip: 0.4 }, 4, i < 7 ? GREY : PALE, 0.3);
        for (const [n, long, rise, back, barred, from, round] of [[10, 0.31, 0.033, 0.0, true, 40, 0], [11, 0.215, 0.035, 0.02, false, 60, 0.04], [11, 0.17, 0.036, 0.052, false, 80, 0.12], [10, 0.145, 0.034, 0.09, false, 100, 0.24], [9, 0.13, 0.031, 0.126, false, 120, 0.4], [7, 0.11, 0.027, 0.158, false, 140, 0.6]]) for (let i = 0; i < n; i++) put({ on: 'cover', u: 0.1 + 0.5 * i / n, shut: -100 - i, spread: -76 - 3 * i, up: 0.012, back, low: across(i, n, 0.5 * (from / 20 % 2), 0.105, -0.06, round), rise, long: long * (1 - 0.015 * i), wide: 0.1, lead: 0.5, tip: 0.55 }, barred ? 4 : 2, PALE, 0.35);
        // (What only shows as it flies: the row over its long ones' roots, those at its elbow that close it to its body, the pale ones under it, and the flesh along its front.)
        for (let i = 0; i < 10; i++) put({ on: 'hand', u: (i + 0.3) / 10, shut: -103 + 0.5 * i, spread: mix(-80, -14, i / 9), up: 0.016, lift: 2, low: 0.03 + 0.005 * i, inside: 0.03, long: mix(0.3, 0.24, i / 9), wide: 0.11, lead: 0.42, tip: 0.45 }, 2, over(GREY, BLACK, 0.2), 0.3);
        for (let i = 0; i < 7; i++) put({ on: 'upper', u: i / 6.5, shut: -106 - i, spread: -97 + 2 * i, up: 0.01, low: 0.03 - 0.004 * i, inside: 0.03, long: 0.42 - 0.018 * i, wide: 0.13, lead: 0.45, tip: 0.45 }, 4, PALE, 0.3);
        for (let i = 0; i < 7; i++) put({ on: 'upper', u: i / 6.5, shut: -106 - i, spread: -97 + 2 * i, up: 0.024, lift: 3, low: 0.03 - 0.004 * i, inside: 0.03, long: 0.2, wide: 0.11, lead: 0.5, tip: 0.55 }, 2, PALE, 0.3);
        for (const [on, n, from, to, long] of [['fore', 12, -84, -110, 0.26], ['hand', 9, -78, -16, 0.22], ['upper', 6, -97, -87, 0.24]]) for (let i = 0; i < n; i++) put({ on, u: i / n, shut: -101, spread: mix(from, to, i / n), up: -0.032, lift: -3, low: 0.03, inside: 0.03, long, wide: 0.11, lead: 0.5, tip: 0.5, cup: 0, droop: -0.04 }, 2, [0.27, 0.28, 0.3], 0.2);
        wings(m, { feathers: F, skin: (t, a, p) => ({ c: shade(PALE, 0.5 + 0.5 * fine(p, 50)), h: 0.5 }), pads: {
            upper: [[-0.15, 0, -0.02, 0.07, 0.03, 0.034], [-0.05, 0.002, -0.02, 0.06, 0.028, 0.03], [0.06, 0.002, -0.01, 0.05, 0.024, 0.024], [0.13, 0, 0, 0.032, 0.018, 0.018]],
            arm: [[-0.155, 0, 0, 0.032, 0.018, 0.018], [-0.06, 0.002, -0.004, 0.044, 0.023, 0.022], [0.06, 0.002, -0.006, 0.038, 0.019, 0.018], [0.145, 0, -0.004, 0.026, 0.014, 0.013]],
            hand: [[-0.105, 0, -0.004, 0.027, 0.014, 0.013], [-0.02, 0.001, -0.008, 0.029, 0.013, 0.012], [0.06, 0, -0.006, 0.018, 0.008, 0.008], [0.105, 0, -0.002, 0.006, 0.004]],
        } });
        const rump = turned('tail', [[0, 0.4, -0.2, 0.03, 0.02], [0, 0.4, -0.3, 0.12, 0.06, 0.085], [0, 0.4, -0.44, 0.105, 0.035, 0.065], [0, 0.4, -0.56, 0.075, 0.018, 0.035], [0, 0.398, -0.66, 0.01, 0.006]], (t, a, p) => ({ c: shade(GREY, 0.5 + 0.5 * fine(p, 50)), h: smooth(1, 0.7, t) }), { n: 50, m: 40 });
        const T = tail(m, { n: 12, at: [0, 0.4, -0.36], slope: -0.42, long: (q) => 0.46 - 0.006 * q, wide: 0.1, tip: 0.14, wear: () => ({ kind: 5, color: GREY }) });
        const hip = [0.12, 0.44, 0.05], foot = [0.105, 0.028, 0.08], leg = [0.27, 0.25], toes = [{ turn: 0, long: 0.2 }, { turn: 27, long: 0.165 }, { turn: -27, long: 0.165 }, { turn: 4, long: 0.11, back: true }];
        const thighs = legs(m, { hip, foot, leg, toes, thick: 0.0155, thigh: [[0, 0.1], [0.3, 0.105], [0.6, 0.07], [0.85, 0.036], [1, 0.026]], down: (t, a, p) => ({ c: shade(GREY, 0.5 + 0.5 * fine(p, 40)), h: 0.75 * smooth(0.97, 0.75, t) }), color: PINK, dark: [0.2, 0.04, 0.04], nail: 0.9 });
        const coat = (t, up, p) => {
            const near = Math.hypot(Math.abs(p[0]) - 0.09, p[1] - E[1], p[2] - E[2]); if (t < 0.03 || near < 0.0275) return null; if (p[2] > 0.565) return { long: 0.024, wide: 0.36, rise: 0.0016, sink: 0.0008, kind: 0, tone: 0.2, soft: 0.3 };
            const head = smooth(0.6, 0.76, t), low = smooth(0.1, -0.7, up), sheen = smooth(0.43, 0.52, t) * smooth(0.76, 0.68, t) > 0.5, long = mix(mix(0.09, 0.125, low * smooth(0.6, 0.4, t)), 0.034, head);
            return { ...(near < 0.06 ? { color: HEAD } : {}), long: near < 0.045 ? 0.022 : long, wide: mix(0.54, 0.44, head), rise: mix(0.1, 0.08, head) * long, sink: 0.05 * long, tip: 0.6, kind: sheen ? 8 : 0, tone: sheen ? smooth(0.5, 0.63, t) : 0.3, soft: sheen ? 0.35 : mix(mix(0.6, 1, low), 0.55, head) };
        };
        return finish(m, body, { y: 0.62, z: -0.03, fov: 11, rough: 0.62, dye: PLAIN, gloss: NECK }, { hip, foot, leg, toes, toesIn: -0.06, level: 24, middle: [0, 0.62, 0.1], round: [[0, 0.45, -0.2], [0, 0.74, 0.25], 0.13], tuck: [52, 80, 100], stand: 0.412, ahead: 0.02, flies: true, bill: [0, -0.03, 0.24], folds: { throat: [[0, 1.07, 0.54], [0, 0.78, 0.49]], nape: [[0, 1.17, 0.36], [0, 0.88, 0.1]] }, lids: [1.1, 0], tail: T, wing: { at: [0.18, 0.76, 0.24], shutAt: [0.3, 0.75, 0.17], arm: [0.22, 0.26, 0.18], lie: [78, 37, 2], pads: ['upper', 'arm', 'hand'], feathers: F } }, { wears: { name: 'pigeon', body: coat, arm: () => ({ long: 0.06, wide: 0.55, rise: 0.005, kind: 2, color: PALE, tone: 0.3 }), pieces: [...thighs.map((q) => [q, (t) => (t < 0.95 ? { long: mix(0.075, 0.04, t), wide: 0.48, rise: 0.006, sink: 0.002, soft: 1 } : null)]), [rump, (t) => (t < 0.85 ? { long: 0.1, wide: 0.5, rise: 0.007, tone: 0.3, soft: 0.6 } : null)]] }, over: 0.006, much: 0.06, share: (t) => mix(1, 0.2, smooth(0.6, 0.8, t)) * smooth(0, 0.12, t) });
    },
    // A ruby-throated hummingbird, 1.3 m from bill to tail (it is 9 cm), built level as it flies on.
    hummingbird() {
        const m = bird(), { hang, turned } = m, Y = 1.4, GREEN = [0.034, 0.08, 0.016], RUBY = [0.17, 0.004, 0.018], WHITE = [0.33, 0.32, 0.28], DUSK = [0.05, 0.043, 0.04];
        hang('body', [0, Y, 0]); neck(m, [0, Y, 0.17], [0, Y + 0.01, 0.295]); hang('jaw', [0, Y + 0.002, 0.4], 'head'); hang('tail', [0, Y, -0.27], 'body');
        const R = [[0, Y, -0.36, 0.02, 0.018], [0, Y, -0.28, 0.06, 0.05], [0, Y - 0.005, -0.15, 0.092, 0.08, 0.09], [0, Y - 0.01, -0.01, 0.112, 0.1, 0.12], [0, Y - 0.005, 0.11, 0.107, 0.104, 0.118], [0, Y, 0.2, 0.082, 0.085, 0.09], [0, Y + 0.008, 0.27, 0.082, 0.085, 0.083], [0, Y + 0.012, 0.33, 0.073, 0.073, 0.07], [0, Y + 0.01, 0.38, 0.047, 0.046, 0.045], [0, Y + 0.006, 0.415, 0.022, 0.02, 0.02]], E = [Y + 0.022, 0.338];
        const body = trunk(m, R, [0.48, 0.80], (t, a, p) => {
            const f = fine(p, 14), g = 0.5 + 0.5 * fine(p, 75), up = Math.sin(a), near = Math.hypot(Math.abs(p[0]) - 0.07, p[1] - E[0], p[2] - E[1]), bare = smooth(0.034, 0.022, near);
            const throat = smooth(0.1, -0.12, up + 0.1 * f - 0.15 * smooth(0.3, 0.38, p[2])) * smooth(0.6, 0.66, t + 0.015 * f); let c = over(WHITE, over(WHITE, GREEN, 0.6), smooth(0.6, 0.95, Math.abs(Math.cos(a))) * smooth(0.62, 0.5, t)); c = over(c, GREEN, smooth(-0.25, 0.2, up + 0.15 * f)); c = over(c, RUBY, throat); c = over(c, [0.015, 0.014, 0.012], Math.max(smooth(0.031, 0.026, near), smooth(0.397, 0.404, p[2]))); // (dark skin about its eyes and at its bill)
            // (Scales, each brighter at its middle.)
            const q = 0.5 + 0.5 * Math.sin(150 * p[2]) * Math.sin(11 * a + (Math.floor(150 * p[2] / Math.PI) % 2) * 1.6); return { c: shade(c, 0.4 * g + 0.8 * q), h: t > 0.985 ? 0.05 : (1 - bare) * mix(1, 0.4, smooth(0.6, 0.85, t)) * smooth(0, 0.08, t) };
        });
        turned('head', [[0, Y + 0.008, 0.4, 0.013, 0.011, 0.005], [0, Y + 0.007, 0.5, 0.0085, 0.008, 0.003], [0, Y + 0.003, 0.64, 0.007, 0.007, 0.003], [0, Y - 0.006, 0.755, 0.002, 0.002]], () => ({ c: [0.016, 0.014, 0.013] }), { n: 40, m: 16 });
        turned('jaw', [[0, Y + 0.005, 0.4, 0.012, 0.003, 0.009], [0, Y + 0.005, 0.5, 0.008, 0.003, 0.006], [0, Y + 0.002, 0.64, 0.0065, 0.003, 0.005], [0, Y - 0.007, 0.745, 0.002, 0.002]], () => ({ c: [0.02, 0.017, 0.015] }), { n: 40, m: 16 });
        eyes(m, body, { y: E[0], z: E[1], r: 0.022, open: 0.0128, rise: 0.0016, wide: 0.004, lid: [0.022, 0.02, 0.018] });
        const F = [], BROWN = [0.075, 0.062, 0.056];
        for (let i = 9; i >= 0; i--) F.push({ on: 'hand', u: 0.1 + 0.9 * i / 9, shut: -99 + i, spread: mix(-82, -10, (i / 9) ** 0.95), up: 0, long: mix(0.2, 0.46, (i / 9) ** 1.1), wide: 0.088, lead: mix(0.45, 0.25, i / 9), tip: 0.5, bends: 1, kind: 3, color: BROWN, tone: 0.4 });
        for (let i = 0; i < 6; i++) F.push({ on: 'fore', u: i / 6, shut: -99, spread: -86 - 4 * i, up: 0.002, long: 0.165 - 0.016 * i, wide: 0.065, lead: 0.45, tip: 0.5, kind: 3, color: BROWN, tone: 0.4 });
        for (let i = 0; i < 9; i++) F.push({ on: i < 4 ? 'fore' : 'hand', u: i < 4 ? 0.9 - i / 4 : (i - 3) / 5.5, shut: -99, spread: i < 4 ? -95 + 4 * i : mix(-80, -25, (i - 4) / 4), up: 0.01, lift: 3, long: 0.1, wide: 0.06, lead: 0.5, tip: 0.6, kind: 9, color: over(GREEN, DUSK, 0.4) });
        wings(m, { feathers: F, pads: {} });
        const T = tail(m, { n: 10, at: [0, Y, -0.27], slope: 0, long: (q) => 0.27 + 0.008 * q, wide: 0.06, tip: 0.35, wear: (i, q) => (Math.abs(q) < 1 ? { kind: 9, color: GREEN } : { kind: 3, color: DUSK, tone: 0.3 }) });
        const hip = [0.035, Y - 0.1, -0.08], leg = [0.05, 0.035], toes = [{ turn: 0, long: 0.045 }, { turn: 25, long: 0.04 }, { turn: -25, long: 0.04 }, { turn: 4, long: 0.035, back: true }];
        const thighs = legs(m, { hip, foot: hip, leg, toes, thick: 0.004, thigh: [[0, 0.022], [0.6, 0.016], [1, 0.007]], down: () => ({ c: WHITE, h: 0.5 }), color: [0.03, 0.026, 0.024], dark: [0.015, 0.013, 0.012] });
        const coat = (t, up, p, c) => {
            const near = Math.hypot(Math.abs(p[0]) - 0.07, p[1] - E[0], p[2] - E[1]); if (t < 0.03 || p[2] > 0.412 || near < 0.017) return null;
            const front = p[2] > 0.39, head = smooth(0.6, 0.78, t), red = front ? up < 0 : c[0] > 3 * Math.max(c[1], c[2]) && c[0] > 0.02, green = front ? !red : c[1] > 1.4 * c[0], long = near < 0.032 ? 0.013 : mix(mix(0.05, 0.021, head), 0.013, smooth(0.33, 0.4, p[2]));
            return { long, wide: mix(0.56, 0.7, head), rise: 0.09 * long, sink: 0.05 * long, tip: 0.6, kind: red ? 8 : green ? 9 : 0, color: red ? RUBY : front ? GREEN : c, tone: 0.3, soft: red ? 0.15 : green ? 0.3 : 0.9 };
        };
        return finish(m, body, { y: Y, z: 0.05, fov: 10.5, rough: 0.62, dye: PLAIN, gloss: JEWEL }, { hip, leg, toes, middle: [0, Y, 0.02], round: [[0, Y, -0.2], [0, Y, 0.2], 0.07], tuck: [60, 20, 70], lids: [1.1, 0], bill: [0, 0, 0.46], tail: { ...T, fly: 0.0 }, wing: { at: [0.1, Y + 0.05, 0.1], arm: [0.045, 0.06, 0.16], spread: [-10, 20, -2], lie: [0, 0, 0], pads: [], feathers: F } }, { wears: { name: 'hummingbird', body: coat, pieces: thighs.map((q) => [q, (t) => (t < 0.9 ? { long: 0.022, wide: 0.5, rise: 0.002, sink: 0.001, soft: 1 } : null), 1, 0.006]), beats: true, r: 0.009 }, much: 0.02, share: () => 1, shuts: false });
    },
    // A golden eagle, its own size: 2.2 m across.
    eagle() {
        const m = bird(), { hang, turned } = m, Y = 2.2, DARK = [0.036, 0.022, 0.013], BROWN = [0.07, 0.041, 0.021], GOLD = [0.24, 0.115, 0.035], PALE = [0.16, 0.115, 0.07], YELLOW = [0.5, 0.3, 0.02];
        hang('body', [0, Y, 0]); neck(m, [0, Y + 0.005, 0.19], [0, Y + 0.025, 0.325]); hang('jaw', [0, Y + 0.015, 0.395], 'head'); hang('tail', [0, Y, -0.29], 'body');
        const R = [[0, Y, -0.4, 0.02, 0.015], [0, Y, -0.31, 0.065, 0.045, 0.05], [0, Y - 0.005, -0.17, 0.1, 0.08, 0.085], [0, Y - 0.01, 0, 0.126, 0.1, 0.115], [0, Y - 0.005, 0.12, 0.122, 0.1, 0.115], [0, Y + 0.005, 0.21, 0.092, 0.085, 0.09], [0, Y + 0.018, 0.28, 0.061, 0.063, 0.068], [0, Y + 0.028, 0.335, 0.047, 0.046, 0.054], [0, Y + 0.028, 0.385, 0.0365, 0.034, 0.04], [0, Y + 0.022, 0.415, 0.026, 0.027, 0.026]], E = [Y + 0.04, 0.373], EX = 0.037;
        // (Its head's colours, front to back, with no step in them: dusky at its bill, brown over its eyes, gold from there down its nape.)
        const aged = (z, f, g) => over(over(over([0.075, 0.068, 0.055], DARK, 0.6), BROWN, smooth(0.415, 0.36, z + 0.008 * f)), over(GOLD, BROWN, 0.45 * g), smooth(0.4, 0.29, z + 0.012 * f));
        /** How far forward its feathers go, at a height: to the yellow root of its bill, farther back by its mouth. */
        const ends = (y) => 0.411 - 0.012 * smooth(0.042, 0.012, y - Y);
        const body = trunk(m, R, [0.48, 0.81], (t, a, p) => {
            const f = fine(p, 16), g = 0.5 + 0.5 * fine(p, 70), up = Math.sin(a), nape = smooth(0.5, 0.68, t + 0.03 * f) * smooth(-0.75, 0.1, up + 0.25 * f), near = Math.hypot(Math.abs(p[0]) - EX, p[1] - E[0], p[2] - E[1]), bare = smooth(0.021, 0.015, near), high = p[1] - (Y + 0.055), crown = high > 0 ? high * high / (high + 0.006) * smooth(0.27, 0.33, p[2]) : 0; // (its crown is flat)
            let c = over(DARK, BROWN, 0.3 + 0.7 * g); c = over(c, aged(p[2], f, g), 0.9 * Math.max(nape, smooth(0.31, 0.37, p[2]))); c = over(over(c, DARK, 0.5 * smooth(0.03, 0.016, near)), [0.014, 0.01, 0.007], smooth(0.021, 0.017, near)); const q = 0.5 + 0.5 * Math.sin(95 * p[2]) * Math.sin(9 * a + (Math.floor(95 * p[2] / Math.PI) % 2) * 1.6);
            // (Ahead of its feathers it goes in under its bill.)
            const under = smooth(0, 0.007, p[2] - ends(p[1])); return { c: shade(over(c, [0.03, 0.016, 0.01], under), 0.5 * g + 0.6 * q), d: -0.75 * crown - 0.0085 * under, h: t > 0.985 ? 0.05 : (1 - bare) * mix(1, 0.75, smooth(0.6, 0.85, t)) * smooth(0, 0.08, t) };
        });
        // Its bill: deep, hooked, horn blue out of yellow.
        // (Soft yellow skin over its root, with its nostrils in it and a step where that ends; the horn grown forward in layers, near black at its hook; its gape yellow, back to under its eye.)
        const horn = (t, a, p) => {
            const edge = 0.434 + 0.006 * Math.sin(a) + 0.0012 * fine(p, 160), cere = smooth(edge + 0.0012, edge - 0.0012, p[2]), y = p[1] - Y, hole = cere * smooth(0.0042, 0.0022, Math.hypot((p[2] - 0.4265) / 0.8, (y - 0.0325 - 0.5 * (p[2] - 0.4265)) / 1.25)), grown = Math.sin(900 * (p[2] - 0.35 * y) + 4 * fine(p, 60)), lip = smooth(0.0035, 0.0005, Math.abs(y - 0.0125 + 0.9 * Math.max(0, p[2] - 0.462))) * smooth(0.45, 0.42, p[2]);
            let c = over([0.115, 0.125, 0.14], [0.012, 0.012, 0.014], smooth(0.437, 0.478, p[2] + 0.004 * fine(p, 90))); c = over(c, c.map((v) => 1.4 * v), 0.3 + 0.1 * grown + 0.3 * fine(p, 70)); c = over(c, over(YELLOW, [0.34, 0.17, 0.012], 0.4 + 0.5 * fine(p, 140)), Math.max(cere, 0.9 * lip)); c = over(c, [0.01, 0.006, 0.004], hole);
            return { c, d: 0.0011 * cere - 0.0032 * hole + 0.00004 * (1 - cere) * grown };
        };
        turned('head', [[0, Y + 0.023, 0.388, 0.029, 0.0275, 0.013], [0, Y + 0.025, 0.41, 0.0272, 0.0272, 0.013], [0, Y + 0.0255, 0.433, 0.0192, 0.0245, 0.012], [0, Y + 0.02, 0.454, 0.0128, 0.021, 0.012], [0, Y + 0.009, 0.472, 0.0085, 0.0145, 0.0125], [0, Y - 0.004, 0.482, 0.0055, 0.0085, 0.01], [0, Y - 0.016, 0.4855, 0.003, 0.0045, 0.005], [0, Y - 0.0245, 0.4845, 0.0008, 0.0012, 0.0012]], horn, { n: 260, m: 150, up: [0, 0.7, 0.7] });
        // (The yellow edges of its mouth, soft: the upper from its bill's corner back to under its eye, the lower along the top of its jaw, which is feathered under that.)
        for (const s of [1, -1]) turned('head', [[0.015, 0.017, 0.427, 0.001], [0.0198, 0.0154, 0.417, 0.0026], [0.0234, 0.014, 0.407, 0.0032], [0, 0.0128, 0.396, 0.003], [0, 0.0116, 0.383, 0.0026], [0, 0.0098, 0.371, 0.002], [0, 0.0072, 0.36, 0.0008]].map(([x, y, z, r]) => [s * (x || m.face(body, [0.01, Y + y, z], [1, 0, 0])[0] - (x ? 0.35 * r : 0.85 * r) /* (set into its cheek, not laid on it as a cord) */), Y + y, z, r, 0.95 * r]), (t, a, p) => ({ c: over(YELLOW, [0.34, 0.17, 0.012], 0.4 + 0.5 * fine(p, 140)), d: 0.00025 * fine(p, 300) }), { n: 60, m: 16 });
        const chin = turned('jaw', [[0, Y + 0.012, 0.36, 0.02, 0.003, 0.002], [0, Y + 0.009, 0.395, 0.0236, 0.0065, 0.0105], [0, Y + 0.008, 0.43, 0.0165, 0.0072, 0.0105], [0, Y + 0.006, 0.466, 0.006, 0.0042, 0.005]] /* (its edge goes up inside the upper's: shut, no light comes between them) */, (t, a, p) => { const it = horn(t, a, p), down = smooth(0.35, 0.2, Math.sin(a)) * smooth(0.421, 0.417, p[2]); return { c: over(it.c, aged(p[2], fine(p, 16), 0.5), down), d: it.d - 0.0012 * down }; }, { n: 90, m: 60 });
        eyes(m, body, { y: E[0], z: E[1], r: 0.0155, open: 0.0102, rise: 0.0008, wide: 0.0022, ring: [0.42, 0.16, 0.014], pupil: 0.48, lid: [0.05, 0.035, 0.022] });
        // (Its brow: a ridge of bone over each eye, out of its forehead and back into its crown, that gives it its frown.)
        const brows = [1, -1].map((s) => turned('head', [[0.014 * s, Y + 0.0445, 0.407, 0.004, 0.004, 0.003], [0.0205 * s, Y + 0.049, 0.394, 0.0135, 0.0055, 0.004], [0.0255 * s, Y + 0.053, 0.375, 0.0185, 0.0055, 0.0045], [0.026 * s, Y + 0.055, 0.35, 0.018, 0.0065, 0.007], [0.025 * s, Y + 0.0545, 0.32, 0.014, 0.0075, 0.008], [0.024 * s, Y + 0.052, 0.3, 0.004, 0.003, 0.003]], (t, a, p) => ({ c: shade(over(aged(p[2], fine(p, 16), 0.5 + 0.5 * fine(p, 70)), DARK, 0.8 * smooth(-0.1, -0.5, Math.sin(a))), 0.5 + 0.5 * fine(p, 150)), d: 0.0007 * fine(p, 190) }), { n: 60, m: 36 }));
        // (Its feathers' kinds, as EAGLE has them: 0 its coat, 1 a hackle, 2 a covert, 3 a flight feather, 4 its tail's.)
        const LONG = [0.37, 0.39, 0.42, 0.46, 0.51, 0.55, 0.57, 0.56, 0.52, 0.45], F = [], flight = (color, tone) => ({ kind: 3, color, tone }), covert = (color, tone) => ({ kind: 2, color, tone });
        for (let i = 9; i >= 0; i--) F.push({ on: 'hand', u: 0.06 + 0.94 * i / 9, shut: points(0.016 + 0.0032 * i, LONG[i], mix(-0.07, -0.08, i / 9)), spread: mix(-82, 2, (i / 9) ** 1.05), up: 0, long: LONG[i], wide: 0.094, lead: mix(0.42, 0.26, i / 9), notch: i > 3 ? 0.42 : 0, tip: 0.3, bends: mix(0.35, 1, i / 9), droop: 0.05, ...flight(DARK, 0.7) });
        for (let i = 0; i < 13; i++) F.push({ on: 'fore', u: i / 13, shut: -99 - i, spread: -84 - 1.2 * i, up: 0.004, long: 0.355 - 0.002 * i, wide: 0.082, lead: 0.42, tip: 0.25, bends: 0.45, droop: 0.06, ...flight(over(DARK, BROWN, 0.3), 0.8) });
        for (let i = 0; i < 6; i++) F.push({ on: 'upper', u: i / 5.5, shut: -110 - i, spread: -97 + 2 * i, up: 0.02, lift: 1, long: 0.32 - 0.014 * i, wide: 0.08, lead: 0.45, tip: 0.3, bends: 0.3, ...flight(BROWN, 0.5) });
        for (const [n, long, up] of [[13, 0.2, 0.012], [13, 0.135, 0.022], [13, 0.085, 0.033]]) for (let i = 0; i < n; i++) F.push({ on: 'cover', u: -0.04 + i / (n - 1) * 1.04, shut: -99 - i, spread: -82 - 1.4 * i, up, lift: 3, long, wide: 0.066, lead: 0.5, tip: 0.5, ...covert(over(BROWN, PALE, long < 0.15 ? 0.22 : 0.12), long < 0.15 ? 0.7 : 0.45) });
        for (let i = 0; i < 6; i++) F.push({ on: 'upper', u: i / 5.5, shut: -110, spread: -97 + 2 * i, up: 0.03, lift: 3, long: 0.17, wide: 0.075, lead: 0.5, tip: 0.5, ...covert(BROWN, 0.5) });
        for (let i = 0; i < 9; i++) F.push({ on: 'hand', u: 0.04 + 0.9 * i / 8, shut: -99, spread: mix(-82, -8, i / 8), up: 0.018, lift: 3, long: mix(0.19, 0.15, i / 8), wide: 0.055, lead: 0.45, tip: 0.5, ...covert(DARK, 0.25) });
        // (And a row under them all, pale at its roots.)
        for (let i = 0; i < 13; i++) F.push({ on: 'cover', u: -0.04 + i / 12 * 1.04, shut: -99 - i, spread: -82 - 1.4 * i, up: -0.03, lift: -3, long: 0.17, wide: 0.066, lead: 0.5, tip: 0.5, cup: 0, droop: -0.05, ...covert(BROWN, 0.4) });
        for (let i = 0; i < 9; i++) F.push({ on: 'hand', u: i / 9, shut: -99, spread: mix(-80, -12, i / 8), up: -0.024, lift: -3, inside: 0.02, long: mix(0.19, 0.14, i / 8), wide: 0.066, lead: 0.5, tip: 0.5, cup: 0, droop: -0.05, ...covert(BROWN, 0.4) });
        // (Shut: how far down its side each row lies, and how far out over the rows under it. F is in the order they were made in above.)
        { const rows = [[10, (i) => ({ low: 0.016 + 0.0032 * (9 - i), rise: 0.012 })], [13, (i) => ({ low: mix(0.05, -0.02, i / 12), rise: 0.016 })], [6, (i) => ({ low: mix(-0.02, -0.04, i / 5), rise: 0.019 })], [13, (i) => ({ low: across(i, 13, 0, 0.05, -0.035), rise: 0.021 })], [13, (i) => ({ low: across(i, 13, 0.5, 0.05, -0.035, 0.1), back: 0.03, rise: 0.023 })], [13, (i) => ({ low: across(i, 13, 0, 0.048, -0.035, 0.25), back: 0.062, rise: 0.023 })], [6, (i) => ({ low: mix(0, -0.045, i / 5), rise: 0.022 })], [9, (i) => ({ low: 0.02 + 0.002 * i, rise: 0.014 })], [13, (i) => ({ low: mix(0.03, -0.02, i / 12), rise: 0.004 })]]; let k = 0; for (const [n, f] of rows) for (let i = 0; i < n; i++) Object.assign(F[k++], f(i)); }
        const fuzz = (t, a, p) => ({ c: shade(over(BROWN, GOLD, 0.25 * smooth(0, 0.8, fine(p, 25))), 0.5 + 0.5 * fine(p, 60)), h: 0.8 });
        wings(m, { feathers: F, skin: fuzz, pads: {
            upper: [[-0.13, 0.0, -0.02, 0.07, 0.03, 0.035], [-0.05, 0.004, -0.02, 0.07, 0.03, 0.03], [0.05, 0.004, -0.012, 0.058, 0.026, 0.024], [0.12, 0.002, 0.0, 0.035, 0.02, 0.018]],
            arm: [[-0.15, 0.002, 0.0, 0.035, 0.018, 0.018], [-0.06, 0.004, -0.004, 0.048, 0.024, 0.022], [0.06, 0.004, -0.006, 0.042, 0.02, 0.018], [0.14, 0.002, -0.004, 0.028, 0.014, 0.013]],
            hand: [[-0.1, 0.002, -0.004, 0.028, 0.014, 0.013], [-0.02, 0.002, -0.008, 0.03, 0.013, 0.012], [0.06, 0.001, -0.006, 0.018, 0.008, 0.008], [0.1, 0, -0.002, 0.006, 0.004]],
        } });
        const rump = turned('tail', [[0, Y, -0.2, 0.03, 0.02], [0, Y, -0.27, 0.075, 0.04, 0.045], [0, Y, -0.36, 0.065, 0.024, 0.032], [0, Y, -0.43, 0.04, 0.012, 0.018], [0, Y, -0.48, 0.006, 0.004]], (t, a, p) => ({ c: shade(over(BROWN, PALE, 0.35 * smooth(0, -0.5, Math.sin(a))), 0.5 + 0.5 * fine(p, 60)), h: smooth(1, 0.7, t) }), { n: 40, m: 36 });
        const T = tail(m, { n: 12, at: [0, Y, -0.29], slope: 0, long: (q) => 0.39 - 0.004 * q, wide: 0.08, tip: 0.2, cup: 0.12, wear: () => ({ kind: 4, color: BROWN, tone: 0.5 }) });
        const hip = [0.05, Y - 0.075, -0.08], leg = [0.15, 0.11], toes = [{ turn: 0, long: 0.075 }, { turn: 28, long: 0.062 }, { turn: -28, long: 0.062 }, { turn: 4, long: 0.055, back: true }];
        const thighs = legs(m, { hip, foot: hip, leg, toes, thick: 0.0105, thigh: [[0, 0.052], [0.35, 0.06], [0.75, 0.042], [1, 0.022]], down: (t, a, p) => ({ c: shade(BROWN, 0.5 + 0.5 * fine(p, 60)), h: 0.8 }), color: YELLOW, dark: [0.25, 0.13, 0.015], claw: [0.01, 0.01, 0.011], nail: 1.8, booted: true });
        const coat = (t, up, p, c) => {
            const near = Math.hypot(p[1] - E[0], p[2] - E[1]), side = Math.abs(p[0]) > 0.02, z = p[2]; if ((side && near < (z > E[1] ? 0.0125 : 0.0105)) || z > ends(p[1]) + 0.0015 || z < (up > 0 ? -0.345 : -0.385)) return null;
            if (z > ends(p[1]) - 0.012) return { long: 0.013, wide: 0.28, rise: 0.0013, sink: 0.0008, kind: 0, tone: 0.3 }; // (bristles over the skin at its bill)
            const head = smooth(0.325, 0.375, z), nape = smooth(0.17, 0.27, z), long = mix(mix(0.062, 0.046, nape), 0.0135, head), gold = smooth(0.09, 0.15, c[0]);
            return { long, wide: mix(0.5, 0.3, nape * (1 - 0.4 * head)), rise: mix(0.12, 0.09, head) * long, sink: 0.05 * long, kind: gold > 0.4 ? 1 : 0, tone: 0.5, soft: mix(mix(1, 0.7, smooth(-0.3, 0.4, up)), 0.6, nape), tip: mix(0.55, 0.75, nape), point: mix(2, 1.3, nape) };
        }, legging = (long) => (t) => (t > 0.97 ? null : { long, wide: 0.42, rise: 0.09 * long, sink: 0.002, kind: 0, color: over(BROWN, PALE, long < 0.04 ? 0.45 : 0.15), tone: 0.4, soft: 1 });
        return finish(m, body, { y: Y, z: -0.05, fov: 13.5, rough: 0.85, dye: EAGLE }, { hip, leg, toes, middle: [0, Y, 0.03], round: [[0, Y, -0.25], [0, Y, 0.2], 0.07], tuck: [78, 96, 120], flies: true, level: 0, foot: [0.058, 0.02, 0], stand: 0.225, ahead: 0.012, lay: { y: Y - 0.5, z: -0.65, long: 1.0, least: 0.045 }, lids: [1.1, 0], bill: [0, 0, 0.16], tail: { ...T, fly: 0.03 }, wing: { at: [0.085, Y + 0.045, 0.12], shutAt: [0.09, Y + 0.02, 0.12], arm: [0.2, 0.25, 0.17], spread: [-16, 22, -6], lie: [78, 10, 2], pads: ['upper', 'arm', 'hand'], feathers: F } }, { wears: { name: 'eagle', body: coat, arm: () => ({ long: 0.042, wide: 0.55, rise: 0.004, kind: 2, color: over(BROWN, GOLD, 0.2), tone: 0.6 }), pieces: [...thighs.map((q) => [q, legging(0.055)]), ...thighs.shanks.map((q) => [q, legging(0.024)]), [rump, (t, up, p) => (t > 0.8 || p[2] > -0.235 ? null : { long: 0.075, wide: 0.5, rise: 0.005, kind: 0, tone: 0.5, soft: 0.6 })], [chin, (t, up, p) => (up > 0.15 || p[2] > 0.419 ? null : { long: 0.012, wide: 0.34, rise: 0.0011, sink: 0.0006, kind: 0, color: aged(p[2], fine(p, 16), 0.5), tone: 0.3, soft: 0.4 }), -1, 0.005], ...brows.map((q) => [q, () => ({ long: 0.0125, wide: 0.42, rise: 0.0012, sink: 0.0006, kind: 0, tone: 0.3 }), 1, 0.005])] }, much: 0.02, share: (t) => mix(1, 0.4, smooth(0.6, 0.8, t)), over: 0.003 });
    },
};
