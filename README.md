# creatureworks

Living things built in code by coding agents, real and invented, with how they move, act and sound. Every body is our own: nothing is downloaded, no motion is captured, and no generated picture ships. An image model's pictures are only looked at and measured as a guide to shape and coat. An agent cannot watch motion or hear sound, so every motion and every sound is measured by a judge, and stills are looked at for shape, colour and light.

It runs on [bro](https://github.com/wlejon/bro), a native runtime for apps and games in HTML, CSS and JavaScript, and is plain JavaScript and GPU programs (`.bk`) compiled by bro's own compiler.

![Twelve of them in their places](docs/creatures.jpg)

## What there is

- **Creatures:** some 65, in the viewer's groups: real animals on four legs (horse, red deer, fawn, mouse, elephant), invented beasts (a cliff glider, a fen hunter, a highland shear, a tidal shoal), and creatures made from words alone (two dragons, a giant, the tor, the croon, the stilt, the warden, the twain, the coil, the lume). There are also insects, birds and crawlers, and things that are not animals at all (cloth, smoke, paper, wire, fire, stones, a drop of goo, a murmuration).
- **Acts:** about 180 things they do, alone and together, each worked out from what it means rather than from poses. Their weight is real: feet push the ground and wings push the air.
- **Sound:** made from the motion itself, with no recordings: footfalls on each ground, wingbeats, breath and throats.
- **Judges:** tools that measure what cannot be watched. They find feet that slip, skin that passes through itself or is stretched, motion that is stiff or dead, things heard too loud, too quiet or out of place, and creatures lost in their picture.

## The library

`lib/` is what any bro app includes to put the creatures in its own world, alive and going where the world sends them. They are steered from moment to moment, not played from a recording. Mount the folder in the app's `bro.json` and import it:

```js
import { creatures, creature, fetchSkins, missingSkins, skinsOf } from "/creatureworks/lib/index.js";

await fetchSkins(missingSkins(skinsOf('horse')));
const horse = await creature(scene, 'horse', { at: [0, 0], ground });
// each frame
horse.goTo(x, z, 2.6).lookAt(x, y, z);
horse.step(dt, eye);
```

The engine's creature rig moves its bones and the creature's own skin is drawn on them. It breathes and blinks, and its feet are heard where they land. The horse is the first creature in it. See [lib/README.md](lib/README.md).

## The viewer

Every creature and act, to look at and listen to. From this folder:

    ../bro/build/Release/bro.exe . -- <creature>

## Making a creature

[GUIDE.md](GUIDE.md) takes one from a few words to the viewer: deciding what it is, blocking in its body, its skin and coat, its gaits and acts, its sound, and judging all of it. [AGENTS.md](AGENTS.md) says what holds for any agent working here.

| Folder | What is in it |
| --- | --- |
| `creatures/` | one folder each: what it is (`creature.jsonc`), its body, coat and skin. A creature is added by adding its folder |
| `lib/` | what other apps include (it imports nothing from the rest) |
| `bodies/` | what bodies are made with (mouths, lids, ears, measured parts), and the bodies of families |
| `acts/` | what they do: scores, courses and gaits |
| `motion/` | what makes motion of those: courses, upright, swimming, flight, crowds, cloth, goo |
| `sound/` | what they and what they touch sound like |
| `pictures/` | what the image model is asked for |
| `judge/` | the measuring tools |
| `tools/` | the shell scripts that run everything |
| `viewer/` | the app they are seen and heard in |
| `tests/` | the library's tests |

## Needs

[bro](https://github.com/wlejon/bro), built, and [broworkshop](https://github.com/wlejon/broworkshop), checked out beside this folder; Git Bash; and `ffmpeg`. Making a new creature's pictures needs an image model of some kind: by default the `agy` agent, or any other that can be given a written brief and its reference pictures (`PICTURES` in `tools/env.sh`; Qwen-Image 2.1 on a 24 GB GPU is one choice). Fitting a skin to pictures reads their surfaces with DSINE (`../brovisionml/weights/dsine`).

What is made here (skins, motion worked out, pictures) is not kept in git. The finished skins are in the dataset [wlejon/bro-assets](https://huggingface.co/datasets/wlejon/bro-assets), from which `lib/` fetches them.

## License

MIT: see [LICENSE](LICENSE). The skins in wlejon/bro-assets are MIT as well.
