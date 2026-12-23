// creature.js — one of ours, alive in a world. The engine's creature rig (bro.creature) walks it
// over the ground where it is sent, sets each foot down and keeps it there, leans it with the land,
// shares its gaze along its neck and swings its tail; its own skin, drawn as the viewer draws it
// (look/furred.js), is carried by those bones, breathes, blinks and looks about; its feet are heard.
//   const horse = await creature(scene, 'horse', { at: [x, z], ground, audio });
//   each frame: horse.goTo(x, z) or horse.go(speed, turn), horse.lookAt(...), horse.pose('graze', 1); horse.step(dt, eye)
import { kindOf, described, posesOf } from "./kinds.js";
import { rigOf } from "./rig.js";
import { crawlOf } from "./crawl.js";
import { furred } from "./look/furred.js";
import { covered } from "./look/covered.js";
import { loadSkin } from "./skins.js";
import { steps } from "./sound/steps.js";
import { soundOf } from "./sound/heard.js";

const TAU = 2 * Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => a - TAU * Math.round(a / TAU);
/** What the engine's rig is told, by what a kind goes on. */
const RIGS = { 'four legs': rigOf, 'four legs out to its sides': crawlOf };
let shared = null;
/** One AudioContext for all of them, made when the first is heard. */
const audioOf = () => { if (!shared) { const ctx = new AudioContext(), out = ctx.createGain(); out.connect(ctx.destination); shared = { ctx, out }; } return shared; };

/**
 * A creature of kind `name` (kinds.js) in `scene`.
 * at: [x, z]; yaw: radians from +z toward +x; ground: a bro.creature.Ground (else y = 0);
 * size: of the size it was made at; underfoot: the ground its feet are heard on (matter.js's GROUNDS);
 * audio: { ctx, out } to be heard through (one is made if not), or false for none;
 * skins: { [skin name]: { about, lists } } already had (else each is loadSkin()'d: installed from bro-assets);
 * worn: a folder of skins as viewer/wear.js leaves them, in place of the installed ones (for whoever makes them).
 */
export async function creature(scene, name, { skins = {}, worn, ...more } = {}) {
    const kind = kindOf(name), had = { ...skins };
    if (!kind) described(name);   // (throws, naming those there are)
    if (!worn) for (const [skin] of kind.skins) had[skin] ??= await loadSkin(skin);
    return wearing(scene, name, { ...more, skins: had, worn });
}

/** The same at once, with its skins at hand: all of them in `skins`, or in the folder `worn`. */
export function wearing(scene, name, { at = [0, 0], yaw = 0, ground = null, size = 1, underfoot = 'earth', audio, skins = {}, worn } = {}) {
    const kind = kindOf(name);
    if (!kind) described(name);
    if (!RIGS[kind.goes]) throw new Error(`${name}: it goes on ${kind.goes}, and there is no rig for that (there are: ${Object.keys(RIGS).join(', ')})`);
    const looks = [], drawnAs = kind.covered ? covered : furred;
    for (const [skin, far] of kind.skins) {
        const had = worn ? null : skins[skin];
        looks.push({ skin, far: far * size, drawn: drawnAs(scene, worn ?? null, skin, had ? { skin: had } : {}, size) });
    }
    return new Creature(scene, name, kind, looks, { at, yaw, ground, size, underfoot, audio });
}

export class Creature {
    constructor(scene, name, kind, looks, { at, yaw, ground, size, underfoot, audio }) {
        const first = looks[0].drawn, names = first.names, rest = names.map((n) => first.rest(n));
        this.name = name; this.kind = kind; this.size = size; this.looks = looks; this.time = 0;
        this.rest = rest.map((p) => p.map((v) => v * size));
        const rig = RIGS[kind.goes](names.map((n, i) => [n, this.rest[i]]), { ...kind, stride: kind.stride * size });
        // (The rig poses bones; what is seen is the skin it carries, so its own mesh is a speck, never drawn.)
        const nb = names.length, inverse = new Float32Array(16 * nb);
        for (let i = 0; i < nb; i++) for (const d of [0, 5, 10, 15]) inverse[16 * i + d] = 1;
        const speck = new Mesh({ positions: Float32Array.of(0, 0, 0, 0.001, 0, 0, 0, 0.001, 0), normals: Float32Array.of(0, 0, 1, 0, 0, 1, 0, 0, 1), indices: Uint32Array.of(0, 1, 2) });
        const skin = new SkinData({ boneWeights: Float32Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0), boneIndices: new Uint32Array(12), inverseBindMatrices: inverse, boneCount: nb });
        this.rig = scene.createCreature({ ...rig, mesh: speck, skin, ground, at, yaw, step: 'manual', castsShadow: false, name });
        this.rig.node.visible = false;
        // Each skin's bones by the rig's (a far one may keep them in another order).
        for (const l of looks) l.order = l.drawn.names.map((n) => { const i = names.indexOf(n); if (i < 0) throw new Error(`${l.skin} has a bone ${n} that ${looks[0].skin} has not`); return i; });
        this.at = new Float32Array(16 * nb);
        this.shown = 0;
        looks.forEach((l, i) => l.drawn.show(i === 0));
        this.heard = audio === false ? null : (({ feet, heavy }) => steps(audio ?? audioOf(), { weight: kind.weight * size ** 0.5, kg: heavy && heavy * size ** 3, ground: underfoot, foot: feet?.foot }))(soundOf(name));
        this.to = null; this.gaze = null; this.asked = 0; this.listeners = new Map();
        this.step(0);
    }

    get x() { return this.rig.x; }
    get z() { return this.rig.z; }
    get y() { return this.rig.y; }
    get yaw() { return this.rig.yaw; }
    /** m/s, as it is going. */
    get speed() { return this.rig.speed; }
    /** Which of its gaits it is in (walk, trot, gallop), by its speed. */
    get gait() { const g = this.rig.gait; return g < 0.5 ? 'walk' : g < 1.5 ? 'trot' : 'gallop'; }
    /** Its feet: { at, lifted }, each: left hind, left fore, right hind, right fore. */
    get feet() { return this.rig.feet; }
    /** Everything about it that is so now, as numbers: for whoever decides what it does. */
    get state() {
        return { name: this.name, at: [this.x, this.y, this.z], yaw: this.yaw, speed: this.speed, gait: this.gait, to: this.to, feet: this.feet.map((f) => ({ at: f.at, lifted: f.lifted })), poses: Object.fromEntries(posesOf(this.kind).map((p) => [p, this.rig.poseWeight(p)])), skin: this.looks[this.shown].skin };
    }
    /** What it is and what it can be told (kinds.js). */
    describe() { return described(this.name); }

    /** Go at `speed` m/s, turning `turn` rad/s (+: to its left). */
    go(speed, turn = 0) { this.to = null; this.asked = speed; this.rig.turn = turn; return this; }
    /** Go to (x, z) at `speed` and stop there. */
    goTo(x, z, speed = this.kind.speeds.walk) { this.to = { x, z, speed }; return this; }
    stop() { return this.go(0, 0); }
    /** Stand at (x, z) facing `yaw`, at once. */
    place(x, z, yaw = this.yaw) { this.to = null; this.asked = 0; this.rig.going = 0; this.rig.turn = 0; this.rig.place(x, z, yaw); return this; }
    /** Look at a place in the world, [x, y, z], as far as its neck turns; null: where it goes. */
    lookAt(x, y, z) { this.gaze = x === null || x === undefined ? null : [x, y, z]; return this; }
    /** Look `yaw` radians to its left and `pitch` up, from where it faces. */
    look(yaw, pitch = 0) { this.gaze = null; this.rig.lookYaw = yaw; this.rig.lookPitch = pitch; return this; }
    /** Take a pose by `weight` (0..1): graze, sway, alert, call. */
    pose(name, weight = 1) { this.rig.pose(name, weight); return this; }
    /** Call out, for `seconds`: its neck stretched and its head laid back. */
    call(seconds = 1.5) { this.calling = seconds; return this; }
    /** fn(event) for each of `kind`: 'footfall' { leg, at, speed, hit (m/s it came down at; 0 without a body) }. */
    on(kind, fn) { if (!this.listeners.has(kind)) this.listeners.set(kind, []); this.listeners.get(kind).push(fn); return this; }

    /** Go on `dt` s and pose it; `eye`: [x, y, z] it is seen from, which decides how finely it is drawn. */
    step(dt, eye) { this.advance(dt); this.draw(eye); return this; }

    /** Go on `dt` s, its skin left where it was: what step() does before it draws it. */
    advance(dt) {
        const c = this.rig;
        this.time += dt;
        if (this.to) {
            const dx = this.to.x - c.x, dz = this.to.z - c.z, far = Math.hypot(dx, dz), want = wrap(Math.atan2(dx, dz) - c.yaw);
            // (It slows as it comes, and turns no faster than a beast of its size can.)
            const near = 0.18 * this.kind.stride * this.size, arrive = clamp(far / (1.1 * this.kind.stride * this.size + 0.4 * this.to.speed), 0, 1);
            this.asked = far < near ? 0 : this.to.speed * arrive * clamp(1.2 - Math.abs(want) / 1.6, 0.25, 1);
            c.turn = clamp(2.2 * want, -1, 1) * (this.kind.turns ?? 1.4) * (far < near ? 0 : 1);
            if (far < near) this.to = null;
        }
        // (One that goes haltingly surges as each hind foot drives, twice a stride; it is longer about the slow of it, so it goes that much faster to go as fast on the whole.)
        // (Walking only: hurrying, it runs on evenly.)
        const halt = (this.kind.halting ?? 0) * clamp(1 - 2 * c.gait, 0, 1);
        c.going = this.asked * (1 - halt * Math.cos(2 * TAU * c.cycle)) / Math.sqrt(1 - halt * halt);
        if (this.gaze) {
            const head = c.boneWorld('head'), hx = head ? head[12] : c.x, hy = head ? head[13] : c.y + this.kind.high * this.size, hz = head ? head[14] : c.z;
            const [x, y, z] = this.gaze;
            c.lookYaw = clamp(wrap(Math.atan2(x - hx, z - hz) - c.yaw), -1.3, 1.3);
            c.lookPitch = clamp(Math.atan2(y - hy, Math.hypot(x - hx, z - hz)), -0.8, 0.8);
        }
        if (this.calling !== undefined) { this.calling -= dt; c.pose('call', this.calling > 0 ? 1 : 0); if (this.calling <= 0) this.calling = undefined; }
        c.step(dt);
        for (const f of c.footfalls()) {
            if (f.kind !== 'down') continue;
            const e = { leg: f.leg, at: f.at, speed: f.speed, hit: f.hit ?? 0 };
            // (With a body its feet's contacts say how hard each came down, 0.1-0.3 m/s a fox walking, ~1 trotting; without
            // one, its speed says.)
            this.heard?.fall(f.at, f.hit > 0 ? clamp(0.45 + 0.55 * f.hit, 0.4, 1.8) : clamp(0.6 + 0.15 * f.speed, 0.4, 1.5));
            for (const fn of this.listeners.get('footfall') ?? []) fn(e);
        }
        return this;
    }

    /** Its skin, carried to where its bones are: the one for how far off it is seen. */
    draw(eye) {
        const c = this.rig, looks = this.looks;
        if (eye) {
            const d = Math.hypot(eye[0] - c.x, eye[1] - c.y, eye[2] - c.z);
            let k = looks.findIndex((l) => d < l.far * (looks.indexOf(l) < this.shown ? 0.9 : 1.1));
            if (k < 0) k = looks.length - 1;
            if (k !== this.shown) { looks[this.shown].drawn.show(false); looks[k].drawn.show(true); this.shown = k; }
        }
        const look = looks[this.shown], at = this.at, s = this.size, ox = c.x, oz = c.z;
        for (const [j, i] of look.order.entries()) {
            const W = c.boneWorld(i), o = 16 * j;
            // (Its bone's turn, sized, and where its joint is: furred takes the skin from its rest about the joint itself.)
            for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) at[o + 4 * col + row] = s * W[4 * col + row];
            for (let row = 0; row < 3; row++) at[o + 12 + row] = W[12 + row];
            at[o + 12] -= ox; at[o + 14] -= oz;
            at[o + 3] = at[o + 7] = at[o + 11] = 0; at[o + 15] = 1;
        }
        const pulls = c.feet.map((f) => (f.lifted ? 0.12 : clamp(0.35 + 0.08 * c.speed, 0.35, 1)));
        look.drawn.pose(look.order.length === at.length / 16 ? at : at.subarray(0, 16 * look.order.length), pulls, undefined, this.time);
        look.drawn.move(ox, 0, oz, 0);
    }

    destroy() { for (const l of this.looks) l.drawn.destroy(); this.rig.node.destroy?.(); }
}
