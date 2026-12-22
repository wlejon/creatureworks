// covered.js — a creature whose skin is covered in real shapes (scales, thorns), drawn: its plain skin, all that grows
// on it, its eyes and their lids, on one set of bones. It takes the same calls as furred.js, so a creature in a world
// (../creature.js) or a stage can wear either.
//   const it = covered(scene, dir, name)     dir/name.{json,bin}, as bodies/cover.js writes them (tools/cover.sh)
//   it.pose(matrices, _, _, time)  it.show(yes)  it.move(x, y, z)  it.warm(0..1)  it.shut(0..1)  it.destroy()
// Its colours are made in covered.bk, or in its own creatures/<name>/cover.bk where there is one.
import { HOME, whose } from "../creatures.js";
const fs = require('fs');

export function covered(scene, dir, name, { skin: given } = {}, scale = 1) {
    const about = given ? given.about : JSON.parse(fs.readFileSync(`${dir}/${name}.json`, 'utf8')), has = given ? given.lists : {};
    if (!given) { const raw = fs.readFileSync(`${dir}/${name}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); let from = 0; for (const [k, [kind, count]] of Object.entries(about.lists)) { has[k] = new ({ Float32Array, Uint32Array })[kind](all, from, count); from += 4 * count; } }
    const names = about.bones.map(([n]) => n), rest = about.bones.map(([, p]) => p), nb = names.length, bind = new Float32Array(16 * nb); for (let i = 0; i < 16 * nb; i++) bind[i] = i % 16 % 5 === 0 ? 1 : 0;
    const own = `${HOME}/creatures/${whose(name).name}/cover.bk`, module = fs.readFileSync(fs.existsSync(own) ? own : `${HOME}/lib/look/covered.bk`, 'utf8');
    const tones = bro.kernel.createBuffer(has.tones), nodes = [], node = (part, what, more) => {
        const n = scene.createSkinnedMesh({ name: `${name} ${part}`, mesh: new Mesh({ positions: has[`${part}P`], normals: has[`${part}N`], ...(has[`${part}U`] ? { uvs: has[`${part}U`] } : {}), ...(has[`${part}C`] ? { colors: has[`${part}C`] } : {}), indices: has[`${part}I`] }),
            skin: new SkinData({ boneWeights: has[`${part}W`], boneIndices: has[`${part}B`], inverseBindMatrices: bind, boneCount: nb }), metallic: 0, color: [1, 1, 1], vertexColorTint: true, ...more });
        n.setShader({ module, file: `${name}_cover.bk`, uniforms: { what, warm: 1, size: scale } }); n.setShaderBuffer('tones', tones); n.frustumCulled = false; nodes.push(n); return n; };
    node('skin', 0, { roughness: 0.8 }); node('hide', 1, { roughness: 0.5, twoSided: true }); node('eyes', 2, { roughness: 0.04, castsShadow: false });
    const M = new Float32Array(16 * nb), breath = about.breath && { ...about.breath, i: about.breath.bones.map((b) => names.indexOf(b)) }, lids = Object.entries(about.lid?.axes ?? {}).map(([n, axis]) => [names.indexOf(n), axis]); let shut = 0, next = 2;
    return {
        names, rest: (n) => rest[names.indexOf(n)], count: about.count, nodes,
        /** Each bone's turn (sized) and where its joint is, as creature.js has them. */
        pose(at, _pulls, _more, time = 0) {
            // (It blinks now and then; quickly shut, slower open.)
            if (time > next + 0.45 || time < next - 9) next = time + 1.8 + 3.7 * Math.abs(Math.sin(12.9898 * time + nb)); const b = time - next, lid = Math.max(shut, b < 0 ? 0 : b < 0.09 ? b / 0.09 : Math.max(0, 1 - (b - 0.09) / 0.26));
            M.set(at.subarray(0, 16 * nb));
            // (Each lid turns about its own axis, as it was made, on top of its head's turn.)
            for (const [i, [x, y, z]] of lids) { const a = about.lid.turn * lid, c = Math.cos(a), s = Math.sin(a), d = 1 - c, o = 16 * i, T = [c + x * x * d, x * y * d + z * s, x * z * d - y * s, x * y * d - z * s, c + y * y * d, y * z * d + x * s, x * z * d + y * s, y * z * d - x * s, c + z * z * d]; for (let r = 0; r < 3; r++) { const p = [M[o + r], M[o + 4 + r], M[o + 8 + r]]; for (let e = 0; e < 3; e++) M[o + 4 * e + r] = p[0] * T[3 * e] + p[1] * T[3 * e + 1] + p[2] * T[3 * e + 2]; } }
            if (breath) { const k = breath.much * Math.sin(2 * Math.PI * breath.rate * time); for (const i of breath.i) for (let r = 0; r < 3; r++) { M[16 * i + r] *= 1 + k; M[16 * i + 4 + r] *= 1 + 0.5 * k; } }
            for (let i = 0; i < nb; i++) { const o = 16 * i, [x, y, z] = rest[i]; for (let r = 0; r < 3; r++) M[o + 12 + r] -= M[o + r] * x + M[o + 4 + r] * y + M[o + 8 + r] * z; }
            for (const n of nodes) n.setSkinningMatrices(M);
        },
        /** 0 as it is cold, 1 warm. */ warm(k) { for (const n of nodes) n.setShaderUniform('warm', k); },
        /** How far its eyes are held shut. */ shut(k) { shut = k; },
        show(yes) { for (const n of nodes) n.visible = yes; }, move(x, y, z) { for (const n of nodes) n.setPosition(x, y, z); },
        destroy() { for (const n of nodes) n.destroy(); tones.destroy?.(); },
    };
}
