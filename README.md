# creatureworks

![Keen, an invented creature that sails over frozen lakes on runners of its own horn](docs/keen.jpg)

Living things built in code by coding agents, real and invented, with how they move, act and sound. Every body is our own: nothing is downloaded, no motion is captured, and no picture is generated. An agent cannot watch motion or hear sound, so motion and sound are measured by judges, and pictures are looked at for shape, colour, light and how one moment follows another.

It runs on [bro](https://github.com/wlejon/bro), a native runtime for apps and games in HTML, CSS and JavaScript, and is plain JavaScript and GPU programs (`.bk`) compiled by bro's own compiler.

![Twelve moments: Scoria flies, a chameleon with a fly on its nose, a fox, a great grey owl, an octopus, two Brims, a pangolin unrolls, a badger, Beck dances, Lull drinks, a thorny devil, Scoria breathes fire](docs/creatures.jpg)

Every picture here is a frame of a film the creature's own code makes, rendered by bro.

## What there is

- **Creatures:** 78 in the viewer.
  - **Real:** a fox, a badger, a pangolin, a great grey owl, a chameleon, an octopus, a thorny devil, a horse, red deer, an elephant, a lynx, and insects, birds and crawlers.
  - **Invented:** Keen, that is blown over frozen lakes; Beck, that dances and calls over the water; Brim, that lives on light in a cave; Lull, that drinks the stars out of a still lake; Scoria, a dragon asleep at the edge of a crater; a giant, the wraith, the twain, the coil and others.
  - **Not animals at all:** cloth, smoke, paper, wire, fire, stones, a drop of goo, a murmuration.
- **Acts:** 218 things they do, alone and together, each worked out from what it means rather than from poses. Their weight is real: feet push the ground and wings push the air.
- **Sound:** made from the motion itself: what touches what, how heavy and how fast, on which ground; wings, cloth, wind, water and fire; breath and throats. No recording is ever played. Recordings of real things only tuned the numbers, and judge them: gravel, wind, rain, fire and water are recognised about as often as real ones or more; rock, snow and scraped wood about half as often; grass that is struck or scraped hardly ever yet.
- **Tools to see with:** any moment in under a second once a creature is loaded, from any side, in its place or in clay; a tour of it from close by; the same part of every creature on one sheet; what a change changed; and its worst moments, found and pictured.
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

The engine's creature rig moves its bones and the creature's own skin is drawn on them. It breathes and blinks, and its feet are heard where they land. The horse and the thorny devil are in it. See [lib/README.md](lib/README.md).

## The viewer

Every creature and act, to look at and listen to. From this folder:

    ../bro/build/Release/bro.exe . -- <creature>

One that stages itself is filmed too, in 4K with its sound, to `film/<creature>.mp4`:

    bash tools/staged.sh <creature> film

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
| `judge/` | the measuring tools |
| `action/` | whether a blow is any good: contact, weight, timing; and how each fault in one was found |
| `tools/` | the shell scripts that run everything |
| `viewer/` | the app they are seen and heard in |
| `tests/` | the library's tests |

## Needs

[bro](https://github.com/wlejon/bro), built, and [broworkshop](https://github.com/wlejon/broworkshop), checked out beside this folder; Git Bash; and `ffmpeg`.

What is made here (skins, motion worked out, pictures) is not kept in git. The finished skins are in the dataset [wlejon/bro-assets](https://huggingface.co/datasets/wlejon/bro-assets), from which `lib/` fetches them.

## License

MIT: see [LICENSE](LICENSE). The skins in wlejon/bro-assets are MIT as well.
