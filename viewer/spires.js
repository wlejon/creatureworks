// High above the clouds: sheer craggy pillars of bare stratified rock rising straight out of a luminous sunlit sea of clouds.
//   spires(scene, read, way) -> { land, draw(t, slide?), destroy() }
// Automatically clusters every ground path in `way` into narrow bare-rock pillar ledges (hardly wider than the creature!),
// or builds a narrow high-altitude rock ridge when `way` is a single walk point, surrounded by dramatic neighboring rock spires
// piercing up out of the rolling cloud deck 15 metres below.
import { fine } from "../bodies/plume.js";
import { facing } from "../bodies/skin.js";

const TAU = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const made = (P, I, C) => {
    const p = new Float32Array(P), i = new Uint32Array(I);
    return new Mesh({ positions: p, normals: facing(p, i), indices: i, colors: new Float32Array(C) });
};

/** One craggy faceted sheer rock pillar rising from `baseY` (below the clouds) to a narrow weathered ledge at `topY`. */
function pillar({ cx, cz, rx, rz, topY = 0, baseY = -28, seed = 1, sharp = false }) {
    const M = 72, N = 36, P = [], C = [], I = [];
    const CROWN = 6;
    for (let j = 0; j <= N; j++) {
        for (let i = 0; i <= M; i++) {
            const a = TAU * (i % M) / M, ca = Math.cos(a), sa = Math.sin(a);
            // Angular faceted basalt columns: polygonal ribs + fractured edges (not smooth round cylinders!).
            const facet = 0.14 * Math.abs(Math.sin(3.5 * a + seed * 1.3)) + 0.08 * Math.cos(6 * a + seed * 2.7);
            const angN = facet + 0.14 * fine([ca * 2.4 + seed, seed * 0.7, sa * 2.4], 1) + 0.07 * fine([ca * 6.2 + seed, 3, sa * 6.2], 1);
            let rScale, y, wear = 0;
            if (j <= CROWN) {
                const u = j / CROWN;
                rScale = u * (1 + (sharp ? 0.34 : 0.12) * angN * smooth(0.35, 1.0, u));
                // Flat, true y = topY across the narrow landing ledge so paws stand squarely on solid rock; craggy drop at rim.
                y = topY - (sharp ? 0.48 * rx * u * u : 0.03 * smooth(0.84, 1.0, u) * (1 + angN));
                wear = smooth(1.0, 0.55, u);
            } else {
                const u = (j - CROWN) / (N - CROWN);
                y = mix(topY - (sharp ? 0.48 * rx : 0.03), baseY, u ** 1.22);
                // Craggy irregular rock buttresses and fractured natural strata (multi-octave noise, no regular sine ripples).
                const step = 0.09 * fine([ca * 2.1 + seed, y * 0.14, sa * 2.1], 1) + 0.055 * fine([ca * 4.5 + seed, y * 0.42, sa * 4.5], 1);
                const flare = 1.0 + 0.28 * u + 0.52 * u * u + (sharp ? 0.95 * u : 0.0);
                rScale = (1 + (sharp ? 0.30 : 0.14) * angN) * flare * (1.0 + step * smooth(0.0, 0.14, u));
            }
            P.push(cx + rx * rScale * ca, y, cz + rz * rScale * sa);
            C.push(wear, (seed % 17) / 17, 0, 1);
        }
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) {
        const a = j * (M + 1) + i;
        I.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1);
    }
    return made(P, I, C);
}

/** Narrow bare-rock ridge along z for walking (`stride`), sheer craggy drops into the clouds on both sides. */
function ridge({ halfW = 0.56, baseY = -28 }) {
    const X = [-7.5, -4.8, -3.1, -2.0, -1.35, -0.92, -0.68, -halfW, -0.32, 0, 0.32, halfW, 0.68, 0.92, 1.35, 2.0, 3.1, 4.8, 7.5];
    const Z = []; for (let z = -34; z <= 34; z += 1.0) Z.push(z);
    const w = X.length, h = Z.length, P = [], C = [], I = [];
    for (const z of Z) for (const x of X) {
        const ax = Math.abs(x);
        const flat = ax <= halfW + 1e-4;
        const drop = smooth(halfW, 7.5, ax);
        const crag = flat ? 0 : (0.45 * fine([x * 0.7, 2, z * 0.25], 1) + 0.22 * fine([x * 1.9, 5, z * 0.7], 1)) * smooth(halfW, 1.8, ax);
        const y = flat ? 0 : baseY * (drop ** 0.72) + crag;
        P.push(x, y, z);
        C.push(flat ? 1 : 0, 0.2, 1, 1);
    }
    for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) {
        const a = j * w + i;
        I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
    return made(P, I, C);
}

/** Expansive sunlit rolling sea of billowing cumulus clouds 15 m below the ledges. */
function cloudDeck(deckY = -15.5) {
    const steps = (a, b, least, far) => {
        const out = []; for (let v = a; v <= b; v += least) out.push(v);
        for (let d = least, v = out.at(-1); v < far;) { d *= 1.13; v += d; out.push(v); }
        for (let d = least, v = out[0]; v > -far;) { d *= 1.13; v -= d; out.unshift(v); }
        return out;
    };
    const X = steps(-30, 30, 4.0, 24000), Z = steps(-30, 30, 4.0, 24000);   // (so far that no ground shows between its edge and the sky)
    const w = X.length, h = Z.length, P = [], C = [], I = [];
    for (const z of Z) for (const x of X) {
        const d = Math.hypot(x, z);
        const h1 = 0.5 + 0.5 * fine([x * 0.015, 1.5, z * 0.015], 1);
        const h2 = 0.5 + 0.5 * fine([x * 0.044, 4.2, z * 0.044], 1);
        const billow = h1 * h1 * 5.2 + h2 * 2.1;
        const tower = 1.0 + 1.6 * smooth(50, 400, d);
        const y = deckY + billow * tower - 1.8 * smooth(24, 0, d);
        P.push(x, y, z);
        C.push(clamp((billow - 1.0) / 6.0), smooth(80, 900, d), 0, 1);
    }
    for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) {
        const a = j * w + i;
        I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
    return made(P, I, C);
}

/** Cluster ground points in `way` into distinct rock pillar tops (points > 3.5 m apart belong to separate pillars). */
function clusters(way) {
    const groups = [];
    for (const [x, z] of way) {
        const g = groups.find((c) => Math.hypot(c.cx - x, c.cz - z) < 3.5);
        if (g) {
            g.pts.push([x, z]);
            g.minX = Math.min(g.minX, x); g.maxX = Math.max(g.maxX, x);
            g.minZ = Math.min(g.minZ, z); g.maxZ = Math.max(g.maxZ, z);
            g.cx = (g.minX + g.maxX) / 2; g.cz = (g.minZ + g.maxZ) / 2;
        } else groups.push({ pts: [[x, z]], minX: x, maxX: x, minZ: z, maxZ: z, cx: x, cz: z });
    }
    return groups;
}

export function spires(scene, read, way = [[0, 0]]) {
    const modules = { grain: read('lib/look/skins/common.bk') };
    const rockMod = read('viewer/spires.bk'), cloudMod = read('viewer/clouddeck.bk');
    const nodes = [], rocks = [];
    const addRock = (name, data, castsShadow = true) => {
        const n = scene.createMesh({ name, data, roughness: 0.88, metallic: 0, castsShadow });
        n.setShader({ module: rockMod, file: 'spires.bk', modules, uniforms: { slide: [0, 0], time: 0, pad: 0 } });
        nodes.push(n); rocks.push(n);
        return n;
    };

    const isWalk = way.length === 1;
    let land = null;
    const active = [];
    if (isWalk) {
        land = addRock('spire ridge', ridge({ halfW: 0.56 }), true);
        active.push([0, 0, 2.5]);
    } else {
        const gs = clusters(way);
        gs.forEach((g, idx) => {
            // Narrow bare-rock ledge hardly wider than the creature (~0.44 m side clearance).
            const rx = Math.max(0.56, (g.maxX - g.minX) / 2 + 0.44);
            const rz = Math.max(0.88, (g.maxZ - g.minZ) / 2 + 0.48);
            const m = addRock(`spire ${idx}`, pillar({ cx: g.cx, cz: g.cz, rx, rz, topY: 0, baseY: -30, seed: 3 + 19 * idx }), true);
            if (!land) land = m;
            active.push([g.cx, g.cz, Math.max(rx, rz) + 4.5]);
        });
    }

    // Dramatic surrounding rock spires & distant needles piercing the cloud sea — placed well back so the creature's silhouette reads sharply against sky & clouds!
    const neighbors = [
        { cx: -14.5, cz: 15.0, rx: 2.1, rz: 2.4, topY: 1.8, seed: 17, sharp: true },
        { cx: 15.5, cz: 19.0, rx: 2.2, rz: 1.9, topY: 0.4, seed: 29, sharp: true },
        { cx: -17.0, cz: -14.0, rx: 2.5, rz: 2.2, topY: 3.2, seed: 41, sharp: true },
        { cx: 18.0, cz: -15.5, rx: 2.4, rz: 2.6, topY: 2.0, seed: 53, sharp: true },
        { cx: -6.5, cz: 39.0, rx: 3.2, rz: 2.8, topY: 6.5, seed: 67, sharp: true },
        { cx: 26.0, cz: 32.0, rx: 3.8, rz: 3.2, topY: 9.2, seed: 79, sharp: true },
        { cx: -32.0, cz: 26.0, rx: 4.2, rz: 3.6, topY: 11.5, seed: 97, sharp: true },
        { cx: 36.0, cz: 6.0, rx: 4.5, rz: 3.8, topY: 13.0, seed: 113, sharp: true },
        { cx: -36.0, cz: -24.0, rx: 4.8, rz: 4.0, topY: 15.0, seed: 131, sharp: true },
        { cx: 18.0, cz: -42.0, rx: 4.2, rz: 4.6, topY: 10.8, seed: 149, sharp: true },
        // Distant towering mountain spires rising from the cloud horizon
        { cx: -78, cz: 92, rx: 12, rz: 10, topY: 38, seed: 173, sharp: true },
        { cx: 82, cz: 104, rx: 14, rz: 11, topY: 46, seed: 191, sharp: true },
        { cx: 135, cz: -48, rx: 16, rz: 13, topY: 50, seed: 211, sharp: true },
        { cx: -125, cz: -72, rx: 15, rz: 12, topY: 42, seed: 229, sharp: true },
        { cx: -22, cz: 168, rx: 17, rz: 14, topY: 56, seed: 251, sharp: true },
        { cx: 28, cz: -158, rx: 16, rz: 14, topY: 48, seed: 271, sharp: true },
    ];
    for (const [k, nb] of neighbors.entries()) {
        if (active.some(([ax, az, rad]) => Math.hypot(ax - nb.cx, az - nb.cz) < rad + Math.max(nb.rx, nb.rz) + 3.5)) continue;
        addRock(`needle ${k}`, pillar({ ...nb, baseY: -34 }), false);
    }

    // Luminous sunlit sea of clouds far below the spires.
    const deck = scene.createMesh({ name: 'clouddeck', data: cloudDeck(-15.5), roughness: 0.98, metallic: 0, castsShadow: false });
    deck.setShader({ module: cloudMod, file: 'clouddeck.bk', modules, uniforms: { time: 0, pad0: 0, pad1: 0, pad2: 0 } });
    nodes.push(deck);

    return {
        land,
        air: { groundAlbedo: [0.56, 0.60, 0.68], mieScattering: [0.00025, 0.00028, 0.00038], mieAbsorption: [0, 0, 0], mieScaleHeight: 90, mieG: 0.72 },
        haze: { mode: 'none' },
        draw(t, slide = null) {
            deck.setShaderUniform('time', t);
            for (const r of rocks) {
                r.setShaderUniform('time', t);
                if (slide) r.setShaderUniform('slide', slide);
            }
        },
        destroy() { for (const n of nodes) n.destroy(); },
    };
}
