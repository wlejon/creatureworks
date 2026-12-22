// A creature of pieces (bugs.js, flies.js, birds.js) drawn by the graphics card: its bones are all that is sent each frame.
//   pieces(scene, body, sources) -> { pose(at, { fluff, shut, ghosts }), node (moves it all), count, destroy() }
import { facing } from "../bodies/skin.js";
import { KIND } from "../bodies/bugs.js";
import { fuzz } from "../bodies/fuzz.js";
import { sides as outOf } from "../bodies/plume.js";
import { vane } from "../bodies/feathers.js";

const MOST = 250, SIDES = 64;
/** The shader of a bird's real feathers (bodies/dress.js): feathers.js's, each laid and fluffed as every other piece of it is, and snowed on with it.  gloss: more of its fragment, where its `c` is what it is dyed (a neck that shines). */
const feathered = ({ dye, gloss = '' }, piece) => vane(dye, { with: piece.split('// ── ')[1].replace(/^.*\n/, ''), fragment: `${gloss}
    if (v.v4.w > 0.001) { let was = o.alpha; o = snowed(v, o, s.normal.y, v.v4.w); o.alpha = was; }
    // (A ghost's: how much of it is not there. What shines would shine where there is none of it, too.)
    if (params.turn1.w > 0.0) { o.alpha = o.alpha * (1.0 - params.turn1.w); o.specular = 0.0; o.metallic = 0.0; o.roughness = 1.0; }`, vertex: `
    if (now.len() > 0 && own.len() > 0) { let deep = fallen(v.rest); let l = laid(v, deep); o.world_pos = v.world_pos + l.pos - v.pos; o.pos = l.pos; o.normal = l.normal; o.v4.w = deep; }` });
/** What casts the shade of a bird's real feathers stands so far behind them, from the sun: so a wing shades its body and the ground, and no feather, which light comes through, the one it lies on. (In how near its feathers feel for each other: dress.js's r.) */
const BEHIND = 8;
/** The triangles of one kind, as few lots as their bones allow: no lot on more than MOST, no feather parted from its own bones. */
function lots(I, kind, k, bone, bone2, blend, bones) {
    const tris = [], used = new Set(); for (let t = 0; t < I.length; t += 3) if (kind[I[t]] === k) { tris.push(t); for (let e = 0; e < 3; e++) { const i = I[t + e]; used.add(bone[i]); if (blend?.[i]) used.add(bone2[i]); } }
    if (used.size <= MOST) return tris.length ? [tris] : [];
    const root = Int32Array.from({ length: bones }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
    for (const t of tris) for (let e = 0; e < 3; e++) { const i = I[t + e]; root[find(bone[i])] = find(bone[I[t]]); if (blend?.[i]) root[find(bone2[i])] = find(bone[I[t]]); }
    const size = new Map(); for (const b of used) size.set(find(b), (size.get(find(b)) ?? 0) + 1);
    const of = new Map(); let lot = 0, full = 0; for (const [r, n] of size) { if (full + n > MOST) { lot++; full = 0; } of.set(r, lot); full += n; }
    const out = Array.from({ length: lot + 1 }, () => []); for (const t of tris) out[of.get(find(bone[I[t]]))].push(t); return out;
}

export function pieces(scene, made, module) {
    const body = made.look.hair ? fuzz(made, facing(made.positions, made.indices)) : made;
    const { positions: P, indices: I, colors, uvs, bone, bone2, blend, kind, bones, look, puff, drape, plumed, rig, trunk } = body, n = P.length / 3, N = body.normals ?? facing(P, I), R = bones.map((b) => b.at), to = new Int32Array(n);
    if (plumed) for (let k = 3 * plumed.from; k < 3 * n; k++) N[k] = plumed.soft[k];
    const top = scene.createMesh({ mesh: 'box', halfW: 1e-4, halfH: 1e-4, halfD: 1e-4, castsShadow: false }), state = new Float32Array(32), now = bro.kernel.createBuffer(state);
    let sides = null;
    if (drape) {
        const { y = 0.15, z = -0.95, long = 1.792 } = rig.lay ?? {}, G = new Float32Array(3 * SIDES * SIDES), up = P.map((v, k) => v + (puff ? puff.much * (puff.share[Math.floor(k / 3) - puff.from] ?? 0) : 0) * N[k]), full = trunk && outOf({ positions: up }, trunk, rig.lay), ways = [drape.side, full ? drape.over?.(full) ?? full : drape.side, drape.dy ?? (() => 0)];
        for (const [k, side] of ways.entries()) for (let j = 0; j < SIDES; j++) for (let i = 0; i < SIDES; i++) G[(k * SIDES + j) * SIDES + i] = side(y + long * j / (SIDES - 1), z + long * i / (SIDES - 1));
        sides = bro.kernel.createBuffer(G); state.set([y, z, long, SIDES], 24); state.set([...R[drape.bone], 0.4 * (puff?.much ?? 0)], 16);
        const w = rig.wing; if (w?.shutAt && w.arm) state.set([w.shutAt[2] + 0.5 * w.arm[1], 2.4 * w.arm[1]], 28); // (A shut wing's front, and how far back from it it hinges.)
    }
    const parts = [], worn = body.worn, tags = worn && bro.kernel.createBuffer(worn.tags), quills = worn && feathered(look, module);
    for (const [k, name] of [...KIND.entries(), [255, 'hair']]) for (const tris of lots(I, kind, k, bone, bone2, blend, bones.length)) {
        to.fill(-1); const from = [], tri = [];
        for (const t of tris) for (let e = 0; e < 3; e++) { const i = I[t + e]; if (to[i] < 0) { to[i] = from.length; from.push(i); } tri.push(to[i]); }
        const pick = (A, m) => { const o = new Float32Array(m * from.length); for (let i = 0; i < from.length; i++) for (let a = 0; a < m; a++) o[m * i + a] = A[m * from[i] + a]; return o; };
        // (Its own bones, numbered afresh.)
        const mine = new Map(), as = (b) => { if (!mine.has(b)) mine.set(b, mine.size); return mine.get(b); }, W = new Float32Array(4 * from.length), B = new Uint32Array(4 * from.length), own = new Float32Array(4 * from.length);
        for (let j = 0; j < from.length; j++) {
            const i = from[j], w = blend?.[i] ?? 0; B[4 * j] = as(bone[i]); W[4 * j] = 1 - w; if (w > 0) { B[4 * j + 1] = as(bone2[i]); W[4 * j + 1] = w; }
            own[4 * j] = drape ? drape.lies[i] : -1; own[4 * j + 1] = plumed && i >= plumed.from ? plumed.over[i] : 0; own[4 * j + 2] = puff && i >= puff.from && i < puff.from + puff.count ? puff.much * puff.share[i - puff.from] : 0;
        }
        const list = Int32Array.from(mine.keys()), bind = new Float32Array(16 * list.length); list.forEach((b, j) => { const o = 16 * j; bind[o] = bind[o + 5] = bind[o + 10] = bind[o + 15] = 1; for (let a = 0; a < 3; a++) bind[o + 12 + a] = -R[b][a]; });
        const feather = name === 'vane', rough = { shell: look.rough, wet: look.facets ? 0.24 : 0.1, bristle: 0.55, hair: 0.5, clear: look.wing, scales: look.wing, vane: look.vane, plume: 0.9 }[name];
        const real = name === 'quill' || name === 'beat', data = new Mesh({ positions: pick(P, 3), normals: pick(N, 3), indices: new Uint32Array(tri), uvs: pick(uvs, 2), ...(real ? { tangents: Float32Array.from({ length: 4 * from.length }, (_, k) => worn.T[4 * (from[k >> 2] - worn.from) + k % 4]) } : { colors: pick(colors, 4) }) }), skin = new bro.rigging.SkinData({ boneWeights: W, boneIndices: B, inverseBindMatrices: bind, boneCount: list.length });
        const about = bro.kernel.createBuffer(own);
        /** One of it; `ghost`: one of `many` moments it is seen at together, each as faint as its share of the time. */
        const make = (many = 1, casts = false) => {
            if (real) {
                const share = many > 1 ? Math.min(0.99, 1.5 / many) : 1, node = scene.createSkinnedMesh({ name, mesh: data, skin, roughness: 0.8, metallic: 0, cullMargin: 4, castsShadow: casts, shadowOnly: casts, twoSided: true, ...(many > 1 ? { color: [1, 1, 1, share] } : { color: [1, 1, 1], alphaCutoff: 0.35, alphaToCoverage: true, flesh: true, subsurface: 0.45 }) });
                node.setShader({ module: quills, file: 'feathered.bk', uniforms: { fluff: 0, shut: 0, snow: 0, turn0: [1, 0, 0, 0], turn1: [0, 1, 0, 1 - share], turn2: [0, 0, 1, 0] } });
                node.setShaderBuffer('tags', tags); node.setShaderBuffer('now', now); node.setShaderBuffer('own', about); if (sides) node.setShaderBuffer('sides', sides); return node;
            }
            const thin = many > 1, node = scene.createSkinnedMesh({ name, mesh: data, skin, roughness: thin ? 0.6 : rough, metallic: 0, cullMargin: 4, ...(name === 'shell' && look.coat ? { coat: look.coat } : {}),
                ...(name === 'clear' || thin ? { color: [1, 1, 1, thin ? Math.min(0.99, 1.5 / many) : 0.99], vertexColorTint: true, castsShadow: !thin && name === 'scales', twoSided: true } : name === 'plume' ? { castsShadow: false } : feather ? { twoSided: true, alphaCutoff: 0.5 } : {}) });
            node.setShader({ module, file: 'piece.bk', uniforms: { feather: feather ? 1 : 0, thin: 0.15, gloss: 0.72, ghost: thin ? 1 : 0, sheen: look.sheen ?? 0, hair: name === 'hair' ? 1 : 0, facets: name === 'wet' ? look.facets ?? 0 : 0, grain: name === 'shell' ? look.grain ?? 0 : 0, wing: name === 'clear' ? 1 : name === 'scales' ? 2 : 0 } });
            node.setShaderBuffer('now', now); node.setShaderBuffer('own', about); if (sides) node.setShaderBuffer('sides', sides);
            return node;
        };
        for (const casts of real ? [false, true] : [false]) parts.push({ wing: name === 'clear' || name === 'scales' || name === 'beat', list, mats: new Float32Array(16 * list.length), make, casts, node: make(1, casts), ghosts: [] });
    }
    // (Not yet posed, it casts nothing: a shade once cast as it was made stayed on the ground.)
    for (const p of parts) if (p.casts) p.node.visible = false;
    let sun = null, was = '', aside = [0, 0, 0], at0 = [0, 0, 0]; const casting = parts.filter((p) => p.casts);
    /** (The sun may be moved, and another be lit.) */
    const shade = () => {
        if (!sun?.visible || !sun.castsShadow) sun = top.parent.children.find((n) => n.type === 'light' && n.castsShadow && n.visible) ?? null;
        const d = sun ? Array.from(sun.direction) : [0, -1, 0], now = d.join(); if (now === was) return; was = now;
        const s = BEHIND * worn.r / Math.hypot(...d); aside = d.map((v) => v * s); for (const p of casting) place(p);
    }, place = (p) => { const [x, y, z] = p.casts ? at0.map((v, a) => v + aside[a]) : at0; for (const q of [p.node, ...p.ghosts]) q.setPosition(x, y, z); };
    const set = (part, node, at) => {
        const { list, mats } = part; // (Each bone as it is, from where it is in the mesh.)
        for (let j = 0; j < list.length; j++) { const o = 16 * j, b = 16 * list[j], r = R[list[j]]; for (let a = 0; a < 12; a++) mats[o + a] = at[b + a]; for (let a = 0; a < 3; a++) mats[o + 12 + a] = at[b + 12 + a] - at[b + a] * r[0] - at[b + 4 + a] * r[1] - at[b + 8 + a] * r[2]; mats[o + 15] = 1; }
        node.setSkinningMatrices(mats);
    };
    return {
        count: n, get parts() { return parts; },
        /** at: 16 numbers a bone. ghosts: the same at moments a wing too fast to see is seen at. */
        // (young, 0..1: its wings wet and creased, not yet filled.)
        // (snow: how deep it lies on its back and on its head, 0..1 each, and how high and how far forward its eyes are, as made.)
        pose(at, { fluff = 0, shut = [0, 0], ghosts = [], young = 0, snow = [0, 0] } = {}) {
            state[23] = young; state[3] = snow[0]; state[7] = snow[1]; state[11] = snow[2] ?? 0; state[15] = snow[3] ?? 0;
            if (drape) for (let c = 0; c < 4; c++) for (let a = 0; a < 3; a++) state[4 * c + a] = at[16 * drape.bone + 4 * c + a];
            state[20] = shut[0]; state[21] = shut[1]; state[22] = fluff; now.write(state); if (casting.length) shade();
            for (const p of parts) {
                if (p.casts && p.wing && ghosts.length) { p.node.visible = false; continue; } // (So fast, it casts none.)
                const many = p.wing ? ghosts.length : 0; if (p.many !== many) { for (const g of p.ghosts.splice(0)) g.destroy(); p.many = many; for (let k = 0; k < many; k++) { const g = p.make(many); g.setPosition(...at0); p.ghosts.push(g); } if (many) p.node.visible = false; }
                if (many) ghosts.forEach((g, k) => set(p, p.ghosts[k], g)); else { set(p, p.node, at); if (!p.node.visible) p.node.visible = true; }
            }
        },
        move(x, y, z) { at0 = [x, y, z]; for (const p of parts) place(p); },
        destroy() { for (const p of parts) for (const q of [p.node, ...p.ghosts]) q.destroy(); top.destroy(); },
    };
}
