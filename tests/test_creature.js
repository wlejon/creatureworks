// lib/creature.js: a horse put in a bare world goes where it is sent, through its gaits, its
// feet set down on the ground and heard, its skin drawn where its bones are; it stops there,
// grazes and looks. Pictures of it standing, trotting and grazing go to film/lib_<moment>.png.
//   BRO_VK_DEVICE=1 bro-headless --width 960 --height 540 --grant files ../bro/tests/_smoke_app $PWD/tests/test_creature.js -- $PWD
//   (its skins: viewer/worn/, as made here; with `installed` after the folder, those of bro-assets, fetched if they are not here: --grant files,net)
import { creature, creatures, fetchSkins, missingSkins, skinsOf } from "../lib/index.js";

const [home, from] = bro.app.argv;
const canvas = document.createElement('canvas');
canvas.setAttribute('width', '960'); canvas.setAttribute('height', '540');
canvas.style.width = '960px'; canvas.style.height = '540px';
document.body.style.margin = '0';
document.body.appendChild(canvas);
flush();
const scene = canvas.getContext('scene');
scene.createLight({ type: 'directional', direction: [-0.55, -0.5, -0.45], color: [1, 0.97, 0.92], intensity: 128000, castsShadow: true });
scene.createLight({ type: 'directional', direction: [0, -0.45, -1], color: [0.8, 0.9, 1], intensity: 9000, castsShadow: false });
scene.setExposure({ mode: 'fixed', ev: 13.15 });
scene.createMesh({ name: 'ground', mesh: 'plane', halfW: 200, halfD: 200, color: '#59603f', roughness: 0.95 });

const all = creatures();
assert(all.some((c) => c.name === 'horse' && c.speeds.gallop > c.speeds.walk), `creatures() tells of the horse (${all.map((c) => c.name)})`);

if (from === 'installed') await fetchSkins(missingSkins(skinsOf('horse')));
const t0 = Date.now();
const horse = await creature(scene, 'horse', { at: [0, 0], yaw: 0, ...(from === 'installed' ? {} : { worn: `${home}/viewer/worn` }) });
console.log(`CREATURE made in ${Date.now() - t0} ms`);
let falls = 0; horse.on('footfall', () => falls++);
const shoot = async (name, eye, target) => {
    scene.setCamera({ fov: 30, near: 0.05, far: 500, position: eye, target });
    horse.draw(eye);
    flush(); await perf.settle?.();
    screenshot(`${home}/film/lib_${name}.png`);
};
const run = (seconds, eye, each) => { for (let t = 0; t < seconds; t += 1 / 60) { each?.(t); horse.step(1 / 60, eye); } };

await shoot('stand', [4.5, 1.6, 3], [0, 0.9, 0]);

// Sent 30 m ahead and to its right, at a trot: it turns, goes, slows and stops there.
horse.goTo(-12, 28, 2.6);
let most = 0, gaits = new Set();
run(12, null, () => { most = Math.max(most, horse.speed); gaits.add(horse.gait); });
const left = Math.hypot(horse.x + 12, horse.z - 28);
assert(most > 2.2, `it trots (at most ${most.toFixed(2)} m/s)`);
assert(gaits.has('trot'), `in its trot (${[...gaits]})`);
assert(falls > 20, `its feet come down and are told of (${falls})`);
console.log(`CREATURE at (${horse.x.toFixed(2)}, ${horse.z.toFixed(2)}), ${left.toFixed(2)} m from where it was sent, ${horse.speed.toFixed(2)} m/s, ${falls} footfalls`);
run(3);
assert(Math.hypot(horse.x + 12, horse.z - 28) < 0.6 && horse.speed < 0.2, `it gets there and stops (${Math.hypot(horse.x + 12, horse.z - 28).toFixed(2)} m off, ${horse.speed.toFixed(2)} m/s)`);
// (Stopped, it brings its feet under it one at a time; then it leaves them where they are.)
let settling = 0; while (settling < 3 && horse.feet.some((f) => f.lifted)) { run(0.1); settling += 0.1; }
const stood = horse.feet.map((f) => f.at); run(2);
assert(horse.feet.every((f, i) => !f.lifted && Math.hypot(f.at[0] - stood[i][0], f.at[2] - stood[i][2]) < 0.005), `settled in ${settling.toFixed(1)} s, it stands still`);
console.log(`CREATURE feet${JSON.stringify(horse.feet.map((f) => [f.lifted, f.at.map((v) => +v.toFixed(3)), +f.lift.toFixed(3), +f.stretch.toFixed(3)]))}`);
for (const f of horse.feet) assert(Math.abs(f.at[1]) < 0.01 && f.lift < 0.005, `standing, each foot is on the ground (${f.at[1].toFixed(3)} m, lifted ${f.lift.toFixed(3)})`);

// Trotting past the eye.
horse.place(-14, 20, Math.PI / 2); horse.go(2.6);
run(1.5);
await shoot('trot', [horse.x + 1.5, 1.4, horse.z - 6], [horse.x + 1.5, 0.9, horse.z]);
horse.go(7);
run(2.5);
await shoot('gallop', [horse.x + 2, 1.2, horse.z - 8], [horse.x + 2, 0.9, horse.z]);
assert(horse.gait === 'gallop', `faster, it gallops (${horse.gait}, ${horse.speed.toFixed(2)} m/s)`);

// Standing, it grazes; then it looks up at something to its left.
horse.stop(); run(2); horse.pose('graze', 1); run(3);
const grazing = horse.rig.boneWorld('head')[13];
await shoot('graze', [horse.x + 4, 1.3, horse.z + 2.5], [horse.x, 0.6, horse.z]);
horse.pose('graze', 0).pose('alert', 1).lookAt(horse.x - 5, 1.8, horse.z + 5); run(2.5);
const looking = horse.rig.boneWorld('head')[13];
assert(grazing < 0.9 && looking > 1.6, `its head down to graze and up to look (${grazing.toFixed(2)} m, ${looking.toFixed(2)} m)`);
await shoot('alert', [horse.x + 4, 1.6, horse.z + 3], [horse.x, 1.2, horse.z]);
console.log(`CREATURE state ${JSON.stringify({ ...horse.state, feet: undefined })}`);
console.log('CREATURE ok');
