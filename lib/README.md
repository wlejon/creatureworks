# lib: creatures for any bro app

What an app includes to put our creatures in its own world. Nothing here depends on the rest of this repository: `bodies/`, `acts/`, `motion/` and the viewer make creatures, and this is what uses them.

In the app's `bro.json`, with creatureworks checked out beside it:

    "mounts": { "creatureworks": "../creatureworks" },
    "permissions": ["files", "net"]

```js
import { creatures, creature, fetchSkins, missingSkins, skinsOf } from "/creatureworks/lib/index.js";

creatures();                                       // what there is: name, what it is, its size, speeds, poses, what it can be told
await fetchSkins(missingSkins(skinsOf('horse')));  // once per machine: its skins from the dataset wlejon/bro-assets
const horse = await creature(scene, 'horse', { at: [0, 0], yaw: 0, ground });

// each frame, from what the app decides
horse.goTo(x, z, 2.6).lookAt(x, y, z);             // or horse.go(speed, turn)
horse.pose('graze', 1);                            // graze, sway, alert, call
horse.on('footfall', ({ leg, at, speed }) => {});
horse.step(dt, eye);                               // eye: where it is seen from, which decides how finely it is drawn
horse.state;                                       // where it is, its speed and gait, its feet, its poses: numbers to decide by
```

`creature()` takes `ground` (a `bro.creature.Ground`; else y = 0), `size` (of the size it was made at), `underfoot` (the ground its feet are heard on: one of `sound/matter.js`'s `GROUNDS`), `audio` (`{ ctx, out }`, or `false` for none; else one AudioContext is made for all of them, heard from its `listener`), and `skins` (skins already read) or `worn` (a folder of skins as `viewer/wear.js` leaves them).

## How it is made

- `index.js`: what an app imports.
- `creatures.js`: what each creature says of itself, read from its folder's `creature.jsonc`. A creature without a `game` there is not put in worlds.
- `kinds.js`: every creature that goes in a world (the `game` of each): its skins near and far, its size and weight, and how it carries itself.
- `creature.js`: one alive. The engine's creature rig (`bro.creature`) moves its bones where it is sent: its feet set down and kept, its gaits by speed, its gaze along its neck, its tail swinging after it. Its own skin (`look/`) is carried by those bones on the GPU, its muscles pulling with its feet, and it breathes, blinks and looks about. Its footfalls are heard where they fall.
- `rig.js`: what the rig is told of one on four legs, from its skin's own bones: how they hang, its legs, its walk, trot and gallop, its poses.
- `look/`: a skin drawn as the viewer draws it (`furred.js`, `carry.bk`, `furred.bk`, what all skins share in `skins/` (each creature's own is its folder's `skin.bk`), wings of skin).
- `sound/`: what a footfall sounds like on each ground (`matter.js`), made once and played where a foot comes down (`steps.js`).
- `skins.js`: the skins as they are kept for other apps (packed, about a sixth of their size), their editions, and fetching them.

There is one kind so far, the horse. `tests/test_creature.js` sends one across a bare world and pictures it.
