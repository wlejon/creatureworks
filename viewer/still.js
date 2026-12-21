// A creature drawn by its own look.js, at rest, from some sides, on plain grey under a low sun:  tools/still.sh <creature> <view>...
//   <view>: name[:shown[:part]]   the names are its look.js's VIEWS (name -> [eye, target, fov]); shown is how far its colours have gone over; part leaves only that node drawn
const [creature, out, ...views] = scriptArgs, scene = document.querySelector('canvas').getContext('scene');
const look = await import(`../creatures/${creature}/${'look'}.js`), { VIEWS } = await import(`../creatures/${creature}/${'views'}.js`), T = Date.now(), it = look[creature](scene), M = new Float32Array(16 * it.bones);
for (let i = 0; i < it.bones; i++) for (let k = 0; k < 4; k++) M[16 * i + 5 * k] = 1;
it.pose(M); console.log(`STILL ${it.count} pieces, made in ${Date.now() - T} ms`);
scene.createLight({ type: 'directional', direction: [-0.55, -0.55, -0.35], color: [1, 0.96, 0.9], intensity: 100000, castsShadow: true }); scene.setAtmosphere({ groundAlbedo: [0.3, 0.32, 0.25] }); scene.setExposure({ mode: 'fixed', ev: 14.3 }); scene.setMSAA(8);
for (const v of views) {
    const [name, shown = '0', part] = v.split(':'), [eye, target, fov] = VIEWS[name]; it.show?.(Number(shown)); for (const [k, n] of Object.entries(it.nodes)) if (k !== 'tongue') n.visible = !part || part === k;
    scene.setCamera({ eye, target, fov, near: 0.02, far: 500 }); advanceTime(17); perf.settle(); screenshot(`${out}_${views.indexOf(v)}.png`);
}
