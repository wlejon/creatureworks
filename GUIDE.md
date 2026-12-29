# Making a creature

A creature here is a body of our own, made in code, that moves because of what its feet and wings push on. Nothing is downloaded, and no picture is generated.

You cannot see motion in a still. Every motion is therefore measured by a judge, and the judge's word decides. Stills are for shape, colour and light.

Space: metres, y up, the creature faces +z, +x is its left. Legs: 0 left hind, 1 left fore, 2 right hind, 3 right fore. Turning about x, positive is nose down.

Every command is run from this folder in Git Bash. The `.sh` files pick the GPU and the time allowed; four GPU jobs at once, and four without a GPU at most. A tool below that is a `.js` is run by `bash tools/run.sh`, with `.` for its `<home>`:

    bash tools/run.sh cpu 100 judge/pushed.js . giant_frights 7.4
    bash tools/run.sh gpu 100 1280 800 viewer/frames.js giant film/frames Laugh 3 6

What is made goes to `film/` (pictures to look at), `maps/` (bodies, flesh, gaits), `viewer/worn/` (skins) and `viewer/gone/` (acts worked out).

**The round.** These few are used every day, on every kind of creature; the rest are for when one of these points at something.

| When | Run | It gives |
| --- | --- | --- |
| Its shape or its cover is changed | `tools/near.sh <name>` | it from near by, from every side, its eyes shut, its mouth open; name a stop and a place on it, and it says what is drawn there and takes that spot apart |
| Before a change to what is good already | `tools/before.sh <name>`, and `... after` | what else the change changed, before and after side by side |
| How it moves is changed | `tools/motion.sh <name> <act>` | the act over time on one sheet, and where it is strangest |
| Anything at all of one that stages itself is changed | `tools/round.sh <name>` | all of these at one go, in a few lines: whether it is borne, what goes through what, bare skin, strange moves, how loud; sixteen moments of its film |
| To know what to mend next | `tools/worst.sh <name>` | the worst moments of all it does, found and pictured, each from the side it shows from |
| A moment has to be seen | `tools/moments.sh`, or `tools/staged.sh <name> look` for one that stages itself | those moments, from any side |
| It is thought good | `tools/faults.sh <name>`, `tools/see.sh <name> judge`, `viewer/check.sh <name>` | faults of its making, the judges that fit it, and whether it runs live |

`tools/what.sh <word>` says which other tool does what: `tools/what.sh eye`, `tools/what.sh sound`.

A tool's find is where to look, not a verdict; and what no tool finds is not good for that. Whoever made a creature stops seeing it: have it looked at by one who has not been told what was meant.

**Which way, and what to read for it.** Sections 1, 2 and 6 are for all.

| It | How it is made | How it acts | Read |
| --- | --- | --- | --- |
| is met by itself, in one story of its own, in its own place | its own `body.js`, `look.js`, `motion.js`, `place.js`, `show.js`: scales, feathers, bare skin, whatever you can write | it stages itself | 3 Covered (all of it, whatever its cover is); 4 from "one that stages itself"; Its sound; What goes wrong |
| goes about, does many things, meets others | `body.js` and `coat.js`: muscles, bones, hair | gaits (4), and scores (5), judged for you | 3 Sculpted; 4; 5 |
| is a kind there is already: a deer, a stilt, a bird of `bodies/plume.js` | other numbers for a body that is made | as its kind does | the head of that body's file; 5 |

## 1. Decide what it is

Write down how heavy it is, where it lives, how it gets about and what it does there. The shape follows from that: write its proportions down as numbers (joints, lengths, how thick it is at each) before any of it is built. Judge it by its outline: can you tell at a glance what it is?

Some bodies are built to measurements kept in `maps/<name>_read.json` (`bodies/measured.js` reads them), and some say in pixels where their places are: their numbers were read off pictures that are not kept.

**The young of one that is made** is not a small one: its head, its shanks and its trunk are each at another size. `bodies/young.js` draws a measured body over into that, a warp for each of those, from a dozen numbers (how much its skull, its muzzle, its trunk, its legs and its joints are grown; the fawn, `SMALL` in `bodies/deer.js`). Its bones, its muscles, its mouth and its hooves come through the warp, and so do the marks of the grown one's coat (`grown(place)`: where on the grown one that is). Read the numbers off a picture of it beside hers. `tools/make.sh` needs a finer cell for it: `FINE=0.0046`.

## 2. Block it in

A creature is a folder, `creatures/<name>/`, and nothing outside it is touched to add one: every list a tool keeps is made from the folders (`lib/creatures.js`). Copy `creatures/glider/` to start. In it:

- `body.js`: a frame (spine, fore, hind joints), parts (round-ended limbs, each on a bone) and what is put on it (eyes, claws), and `export const make = (cell, real) => ...`, the body made of them
- `coat.js`: `export const coat`, its colour and hairiness at every place (from 0 to 1 of `hair.length`), its hair (drawn as strands; the head of `lib/look/strands.js` says what else `hair` takes, whiskers too). What is put on its head counts as eye, and is painted black and wet, unless the coat says `parts`: then only what was made black is, and teeth and lids keep their own colours. Without one it is coloured as its family is (below)
- `creature.jsonc` (JSON with `//` comments): `family`; `poses` (`{ "stand": {} }`); `rate`, how it breathes, blinks and looks about; `how`, its pace, its weight and its steps when it acts (`motion/act.js`); `who`, what it is and what must be seen of it, in words; `sound`, how it is heard, its voice too (§ Its sound); `looks`; later `skins`, `title`, `group` and `shows`
- `skin.bk`, once it is worn: its skin's fine detail

Its `family` (`lib/families.js`: hoofed, rodent, reptile, dragon, insect and the rest) stands in for whatever it does not make itself: how it is heard, the coat it is coloured with if it has no `coat.js` (`bodies/coats.js`: darker over the back, paler under, darker flecks, bare feet, spots or stripes), and whose `skin.bk` it is drawn with close up if it has none. `looks` in `creature.jsonc` changes only what it says (`{ "coat": { "back": [0.1, 0.05, 0.02] } }`), the rest still its family's. So a creature made in a hurry still looks and sounds like what it is; one that matters gets its own coat and skin. An invented creature that is like no family may have none, and then says it all itself.

`bash tools/creatures.sh <name>` says what is missing or wrong in the folder, and what each field is. Many of one kind share their making: the deer (`bodies/deer.js`) and the stilts (`bodies/stilt.js`) are each one body made with other numbers, and their folders only call it.

Draw a long body's sections out into many through a smooth curve, as the glider's trunk is. A few straight ones show their seams as folds of skin.

## 3. Shape it

There are two ways. **Covered**: a plain skin with real shapes grown on it, scales and spines; the chameleon, the thorny devil and Lull are made so. **Sculpted**: a body of muscles and bones with a coat of hair or a shaded skin; the glider is made so. (Some older creatures' skins were fitted to pictures. Those skins are kept, in `maps/<name>_flesh.bin`, and cannot be fitted again: a new body for one of them is sculpted, with `own`.) The fox is a third: sculpted, but it stages its own act as a covered one does, and every hair of it is grown and combed by its own `groom.js`.

### Covered

The body is a plain smooth skin. What is seen is what grows on it: scales, granules, plates, spines, each a small solid with edges, fitted between its neighbours and carried by the bones under it. The creature draws itself and stages its own act, in files of its own (`creatures/chameleon/` and `creatures/lull/` are the two to read; for one in fur, see "In fur" below; for one with no bones to speak of, `creatures/octopus/`):

| File | What it says |
| --- | --- |
| `body.js` | its bones, and its plain skin with their weights |
| `hide.js` | what grows where: `say(p, n)` gives each place's width, way, height, flatness and point to `covered()` (`bodies/hide.js`, which lists them all) |
| `look.js` | the colours and light of all of it |
| `motion.js` | `bake()`: its whole act, frame by frame |
| `place.js` | where it is, and its light |
| `show.js` | `stage(scene, opts)`: all of that together, and its film's cameras |

`kept(name, files, make)` (`bodies/kept.js`) keeps what takes long to work out in `maps/`, until a file it is made from changes.

What the tools ask of each by name. The act is worked out once for the film and for every judge, if `show.js` keeps it as `<name>_act` from the same `FROM`:

| File | It exports |
| --- | --- |
| `body.js` | `NAMES`, `AT`, `UP`: its bones, where each is, and which carries it (−1: none); `skinOf(cell)` → `{ P, N, I, W, B }`; `make` (`making()` in `bodies/plain.js`); `EYE` |
| `motion.js` | `bake()` → `{ count, bones, rate, all }`, `all` being 16 numbers a bone a moment, column by column; `FROM`: the files it is made from; `RATE`. If it has them: `GROUND(x, z)`, how high its ground is; `ACTS`; `ALIVE`; `BLOWN` |
| `look.js` | `<name>(scene, opts)` → `{ nodes, count, bones, pose(M), destroy() }`, `bones` a number; for stills also `show(shown)` and `stand({ lid, jaw })` |
| `views.js` | `VIEWS`: `{ name: [eye, target, fov] }` |
| `show.js` | `stage(scene, { act })` → `{ time, film: [[t, camera]...], act, it, nodes, count, middle(t), wide, eye(t, camera), draw(t), destroy() }`; `eye` gives `[from, to, fov, how far off it is sharp, how deep, how soft the rest]` |
| `sounds.js` | `VOICES`: `{ <act>: (time, kit) => [{ at, graph, gain, pan, far, seed }...] }`, what comes out of the creature itself: breath, voice, a wet mouth. What it touches is read off its motion. (`SOUNDS`, the same shape, is an act's whole sound written by hand) |

- What is meant, and so no fault, is told to the judges by the creature itself: `MEANT` in `body.js`, `{ web: (place, bone) => is it a web, there to be drawn out, thin: /a pattern of bones/ }`, and by such patterns too `seen` (an eye behind a hole that the look cuts by alpha), `open` (lips parted: open edges), `apart` (a wing's web: a skin of its own); `UNBORNE` in `motion.js`, `[[from, to]...]`, when it swims or flies and nothing bears it.
- A film that leaves out some of its act says so in `motion.js`, `CUTS`, `[[from, to]...]`: `show.js` leaves it out of its `film`, `judge/worksound.js` out of the film's sound. Cut in `show.js` alone, all that is heard after it comes late.
- What goes through what is told part by part, and a part is what its bones' names have before their number: `leg0.1` and `leg1.1` are two, and so are `arm0.1` and `arm1.1`, but `tail0` and `tail1` are one. Name eight limbs `limba0`, `limbb0`...
- A mesh with an `alphaCutoff` is cut by the fourth number of its vertex colour: keep nothing else in it.
- In the engine's shaders `select(when, a, b)` gives `a` when it is so: the condition comes first. `sun_visibility`, given back from `light`, is a share: over 1 it is 1, so light drawn together by waves needs a brighter sun and less of it everywhere else.

    bash tools/still.sh <name> <view[:shown[:part]]>...       it at rest, from the sides its views.js names
    bash tools/staged.sh <name> look <sheet> <t[:camera[:part]],...>       moments of its act on one sheet
    bash tools/staged.sh <name> clay <sheet> <t[:side],...> [bones]     its act in clay on its bare ground, in seconds: for while its motion is worked on, before its coat and its place are there; those bones drawn over it
    bash tools/staged.sh <name> limb <bones> <from> <to> [moments]    what those bones do then, in numbers: how fast, how bent, how long, how turned. A judge says when and which; look here for why, before guessing
    bash tools/staged.sh <name> draft [from] [to]       a small quick film of it, about a second for each of its own: see it move before the great one is made
    bash tools/staged.sh <name> film       its film, 4K and 1080 lines, with its sound (sound: that alone made afresh and laid under the films it has). In VP9, by the processor: the card's own AV1 encoder lays squares of green and red into moving fur, and only the film shows them, no still. So look at frames cut from the film too, late in a second
    bash tools/staged.sh <name> judge [from s] [to s]       whether what it touches bears it: hangs, topples, glides, sinks, jumps
    bash tools/bald.sh <name> [from s] [to s] [every s]       where a feathered one shows bare skin as it moves: how much, when, where that is at rest, how far it is drawn out
    . tools/env.sh; cpu 90 judge/veils.js <name> [from s] [to s]       whether long thin things sweep or shake, and how fast the bones they hang from turn
    . tools/env.sh; cpu 110 judge/writhes.js <act> [from s] [to s]       which of what trails (chains, cloth, a tail of several bones) writhes by itself, when, how far and how often, what its root does taken off; and what folds up in a zigzag, and how deep (under 3 mm it is hardly seen); `worst.sh` and `round.sh` ask it too
    . tools/env.sh; cpu 110 judge/stretched.js <act>       where its skin is drawn out thin (a groin as the leg trails, an armpit), how far, how much of it and when: what it wears comes apart there. `worst.sh` pictures the worst. Let the skin's hold give over a wider way there (`evened()`, more rounds near the joint), and make the bare skin itself worth seeing (`creatures/scoria/look.js`, `pebble`)

In `creature.jsonc`, `"shows": { "<act>": ["staged", "<name>", {}] }` puts it in the viewer, and `{ "filmed": true }` shows it there by its film's cameras.

**In fur.** Every hair is a strand on the plain skin: `bodies/pelt.js` plants, combs, cuts and colours them by one function of yours, and `lib/look/pelt.js` draws them. They bend with the body, lie on the ground instead of in it, are lit as hair, and grow fewer with distance.

```js
// fur.js: kept() keeps it, in a file that is remade when this one or bodies/pelt.js changes
const coat = pelt(skinOf(cell), (p, n, bone, rnd) => bare(p) ? null : { long: 0.03, way: [0, -0.4, -1], tip: [0.3, 0.2, 0.1] });
// look.js: hold = heldBy(AT.length), as for its skin; then fur.setSkinningMatrices(M) with the rest of it
const fur = pelted(scene, coat, hold(coat.W, coat.B), { band: { color: [0.02, 0.016, 0.014] } });
fur.setShaderUniform('sway', [x, y, z]);      // how far its hair lags what carries it: follow() in motion/weight.js
```

`say(p, n, bone, rnd, v)` is asked for each hair: the place on the skin as made (m), how the skin faces there, the number of the bone that holds it most, `rnd()` for what differs from hair to hair, and the nearest of the skin's places. It gives `null` (bare), or:

| | What | If not said |
| --- | --- | --- |
| `long` | how long (m); none: bare just there | |
| `way` | which way it is combed (any length) | |
| `tip`, `root` | its colour at its end and at its foot (linear) | `root`: half of `tip` |
| `many` | cards to a square millimetre, each of four hairs: 1 on a body, 4 to 6 on a face | 1 |
| `lift` | how far it stands off the skin (rad): 0.22 sleek, 0.4 shaggy | 0.30 |
| `wide` | how thick: 1 a guard hair of the body, 0.3 on a face | 1 |
| `band` | 0 to 1: how plainly it is banded across its middle (the colour is `pelted()`'s `band`) | 0 |
| `draw` | 0 to 1: how far the ends of a lock are drawn together: 0.3 sleek, 0.7 in points | 0.5 |
| `mess` | how far hairs and locks stray from how they are combed: 0.3 sleek, 1 shaggy | 0.5 |
| `curl` | how far it winds about its own way: 0.1 wavy, 0.3 woolly | 0 |
| `under` | 0 to 1: the share that is undercoat, half as long and not banded | 0.2 |

- Hairs that are wanted in one place (an ear's rim, a tuft, whiskers, lids) are given by `more(rnd)`, each as above with its own `p`, `n` and `bone`. A narrow tuft's want an `n` square to its `way` and a small `lift`, or they fan out as the skin under it faces (`creatures/lynx/pelt.js`).
- White hair wants a pale foot (`root`: 0.85 of its tip), or it is streaked with grey; no dark hair of a lip's edge beside it.
- Paint the skin under it with `skinUnder(say(...))`: it is seen where the coat parts. Keep hair off the nose, the soles, the inside of the mouth and `1.2 r` round each eye.
- Hair is shortest on the muzzle and round the eyes, and is combed from the nose back over the face, down the cheeks, back over the trunk and down the legs. Change `long` and `way` over a hand's breadth (`smooth()`), or a seam is seen. Let `rnd()` decide which side of a line a hair belongs to: an edge between two colours is then hair over hair.
- A coat dark and pale in bands turns to blotches from afar: `evens: { to, much }` lets it go over into one colour with distance.
- 800,000 cards take about a minute to grow and 900 MB in `maps/`; `hairs: 0.2` is enough while the comb is being worked out. `many` is by area: for one much bigger than a badger say how many in all, `cards: 800000`.
- What else changes its colour (earth on a paw, wet) is `own: { params, code }`, as the head of `lib/look/pelt.js` says; `creatures/badger/look.js` does it.

What such bodies and acts share is made already:

| File | What it makes |
| --- | --- |
| `bodies/pelt.js`, `lib/look/pelt.js` | a coat of hair, every hair a strand, and how it is drawn (the badger) |
| `bodies/hide.js` | the scales, spines and granules on a skin |
| `bodies/feathers.js` | feathers as real shapes: small ones grown over a skin, `quill()` for a wing's and a tail's, each on its own bone, and the shader that draws their barbs (the owl) |
| `bodies/dress.js` | those feathers on a bird of `bodies/plume.js`, in all its acts: a bird says only what grows where, and its colours (the eagle, the robin, the pigeon, the hummingbird) |
| `bodies/plain.js` | a skin's hold on its bones, and the plain body the tools take |
| `bodies/eyes.js` | eyeballs, and lids that shut over them |
| `motion/ways.js` | a way through places, by length, that a spine follows: each link where the nose was |
| `motion/weight.js` | where its weight goes, from when and where each foot comes down (below); and what comes after something else as on a spring, `follow()` |
| `motion/blend.js` | a limb between several ways of being held, by whole turns |
| `motion/chains.js` | veils, feelers and anything thin that trails: rows of chains held at their roots. What has a spring of its own, a plume, is given `whole` too, or its end comes seconds late |
| `lib/look/sheets.js` | those chains drawn as webs and ribbons, laid by the card |
| `motion/grip.js` | a leg of two bones to where its foot has hold, and a foot that closes round a bough |
| `motion/legs.js` | a leg of three bones from hip to foot, its knee held out to a side you say (`folding()`), and its foot from heel down to toes off through a step (`footing()`) |
| `motion/neck.js` | a long neck from its root to where the head is to be, as one curve, no link bent more than the next (`necked()`) |
| `bodies/webs.js` | skin between fingers, arm and flank: laid anew each frame between its ribs, taut when they part, in pleats when they shut, full of air when it is pressed; its free edge draws in. The mesh needs `cullMargin` (m), for the card moves it: `frustumCulled` is nothing to the engine |

**A quadruped that lies, gets up, walks, opens its wings and goes** is `creatures/scoria/motion.js`: every step is said as a footfall, the trunk comes from `weigh()`, and the rest are keys. Where a leg lies folded under a body is found by looking from above with the wings hidden, not by moving the body.

**An act on two feet, from its footfalls.** `creatures/beck/motion.js` is the one to read. Do not pose the trunk. Say when each foot is lifted, when it is down again and where (`footfalls()`), and how high the body is to be; `weigh()` works out all at once how it must sway over one foot before it lifts the other, lean into a start and out of a stop, and rise and fall in a leap. `heft()` weighs the whole body by its rods, neck and legs too (Beck's own `weighed()` does it by its skin, which is nearer where the rods lie in one another), and `balanced()` puts the middle of all that where the trunk alone was: without it Beck toppled five times in its dance, with it never. The trunk then leans the way it is pushed (`push(t)`), and head, arms and tail are said as keys and come through `follow()`: how quick, how loose. What the feet do in the air, and which gesture falls on which step, is what there is to make up.

- A foot leaves the ground before its time when the leg cannot reach: `judge` says it hangs. Carry the body lower there, or set the steps closer.
- A limb blended by the way it points and the way it faces, each by itself, turns inside out somewhere between; `between()` does not.

**Limbs without bones** (arms with suckers, a trunk, a tentacle): `creatures/octopus/motion.js` is the one to read. Say only where its trunk goes, and what an arm is for when it is for something. `motion/boneless.js` is their matter: each limb goes after the shape it means to have, late, as in water; it holds by its suckers where it touches, without sliding; it keeps out of the ground, the body, itself and the others; and it is torn off where it is pulled too far. `motion/arms.js` walks on them: which lets go next, where it is laid down again, of many ways the one that crosses no other; `reaching()` is an arm that goes through places you say, its end rolled up and let out. `tuck` winds all of them about the body. For arms that walk and do not stride: `unroll` (an arm set down ahead unrolls along the ground, root to end, and takes hold sucker by sucker), `low` (what is too long bows out to a side, not up into a knee), `creep` (a wave goes out along an arm that lies), `favour` (whether those behind or those ahead go first), `feel` (how far a free end goes to and fro). A web between two arms is laid by the card from both (`creatures/octopus/look.js`, `laid()`): what is too long hangs in a bag and in folds, what is drawn out is hollow at its edge, and it comes after its arms by the mean of their last fifth of a second (`pose(M, L)`). The body goes no faster than its arms can be laid ahead: at 0.12 m/s with arms of half a metre and three off at once, nearly all trailed behind it; with `spread` drawing their ways a third toward ahead (0.64), 0.09 m/s and one let go every 0.38 s (`apart`), three off at once are enough. Limbs drawn into one bundle, as in flight, press each other thin: tell `boneless.js` so (`thin`), draw their links as thin, and fold their roots back into the line of the body, or the bundle is wider than the head it hangs from.

    . tools/env.sh; cpu 110 judge/boneless.js <creature> [each]      how far two were in each other, what was drawn out or torn off, and when; each: a line for every second

- One arm steps every three seconds if eight take turns three at a time, each for a second. If it goes further in that time than half an arm's length, its arms only trail: take shorter steps or let more go at once.
- `torn off N times` tells whether suckers hold. Hundreds: arms are dragged over the ground, let go and caught again each moment, and are seen to slide. A walk whose arms stand still while the body is drawn over them came to 11.
- Eight arms wound flat about a body need room: as a spiral of 65° off straight out (`tuck: 1.14`) they just fit side by side. Wound tighter they push each other apart.
- What the body lies on includes its own arms. Hold the body up by their thickness, measured by the same balls that push them away, or it presses them out from under it, drawn out many times their length.
- `caught in each other and let through` should be 0: two arms so wound about each other that one was being pulled in two. Lift an arm higher than two are thick where it goes over its neighbours.

**One that goes in worlds** (`creatures/moloch/`, the thorny devil, is the one to read) has no act worked out beforehand: the engine's rig walks it where it is sent. What it is told in its show is in its `motion.js`, which says `ALIVE`, and how high its ground is (`GROUND`); its `bake()` plays that once where there is a scene and writes it down, so that `through.sh`, `worst.sh` and `staged.sh <name> judge` can judge it like the others. Its bones are named as `lib/rig.js` has them, its `hide.js` exports `make(level)`, and its `creature.jsonc` has a `game`, with `"covered": true` and what it `goes` on (`four legs`, or `four legs out to its sides`). Its look is `creatures/<name>/cover.bk`.

    bash tools/cover.sh <name> 0        its skin for near by, into viewer/worn/ (1: the one for far off)

Its `show.js` stages it, told where to go as the time comes. `"<act>": ["steered", "<name>", {}]` in `shows` lets whoever looks at it send it about: `stage(scene, { steered: true })` then gives `send(x, z, fast)`, `poses`, `does(pose)` and `high(x, z)` as well. `. tools/env.sh; gpu 100 1280 720 viewer/steered.js <name> film/view` clicks it about in the viewer and says whether it went.

**Look at it** with one command, whichever kind it is:

    bash tools/see.sh <name>                      it from all round and close, what it does in strips, and the judges that fit it
    bash tools/see.sh <name> walk@2..3/6:all/side rest:head        only these: six moments of its walk from 2 s to 3 s, from its side; its head
    bash tools/see.sh <name> judge                only the judges

- Look from as near as the film goes, and nearer. Scales have to grow smaller toward the lips, the eyes and the toes, and lie along the body; all of one size they read as beads.
- A piece is as wide as its place allows. Where two parts of the skin nearly touch and are not one (two lips), `apart(g, h)` keeps their pieces from pressing on each other.
- Let what is thin be laid by its vertex hook from joints worked out beforehand, as Lull's veils are. Laid in script each frame, they took twenty times as long. The mesh's resting places must span all the room it moves in, or it is not drawn when they are out of sight.
- A veil that shakes mostly hangs from a body that turns too fast: look at the bones' line of `judge/veils.js` first, and widen the path there. One that writhes several times a second after every start and turn does it by itself: give `chains()` its `steady: 0.9` (Beck's train went 62 cm to and fro six times a second without it). A plume that crinkles up in a zigzag when its root is thrust at it wants `quill: 0.95` too.
- What trails is let go for a while before its show begins, to hang as it will: step that run-up by the same `dt` as the show. At a fifth of the rate the body rushes past its veils five times too fast, and they are still wild when the show begins.
- What waves in the wind waves at the wind's pace: add up its phase step by step (`waved += (2 + 0.7 * wind) * dt`). `sin(t * wind)` runs wild as the wind changes, and a fixed beat looks like a machine.
- Cloth in even ribs like a hose is mostly too long for what it lies on: cut each thread to the shape there (`cut()` in `creatures/wraith/motion.js`) before you make it stiffer.

### Sculpted

Work in plain clay until the shape is right with no colour to help it. It takes about twenty seconds a look:

    bash tools/clay.sh <name> 0.0085 0 side,quarter,head,mouth       (views: side quarter front rear top head mouth, face and cheek for one that is tall, skull skullside skullfront its head alone as large as the picture; the 0 leaves its wings off)

- Build what lies under the skin: the muscle that shuts the jaw, the brow, the cheek's bone, the shoulder blade, the knee's cap. `melt` is how softly a part runs into the rest, `flat` and `square` its section, `cut` takes away. The head is what is looked at most: give it half of the work.
- What is finer than the cell (8.5 mm) cannot be built of parts. Ears are thin sheets laid on (`bodies/pinna.js`). A bare nose, its nostrils and their rims are a fine sheet too, laid on the muzzle's end (`bodies/nose.js`; a deer's goes down to its lip, pendle's is a small knob: `onLip: false`). Lids are grown over its eyes as it is drawn, of its own skin, and shut over them (`lib/look/lids.js`): `lids` in `creature.jsonc` says how far open they are and how they slant. A body with lids of its own (`bodies/lids.js`) keeps those unless it says `lids`.
- One animal, one covering. A bare reptile's head on a furred body does not hold together, however good each is. Carry the coat over the face and down to the toes, thinning; let an edge between two colours be uneven, and pass through a third.

When the clay is right:

    bash tools/make.sh <name> bones own skin

`own` works out how its muscles swell from the parts that have a belly (`mid`). Its colours and its hair are a coat (`creatures/glider/coat.js`), and what is seen from near by is its skin, `creatures/<name>/skin.bk`: the eye, the nose, the lids, the soles, how the fur lies.

    bash tools/run.sh cpu 60 viewer/blinks.js <name>                          when it blinks and looks aside: look at its eye then
    bash tools/run.sh gpu 60 1280 800 viewer/eyes.js <name> film/eyes.png <act's first word> <at s>      how it is lit, its colours, light and dark, as numbers
    bash tools/run.sh cpu 60 viewer/eyesat.js . <name>                        where its eyes, lids, teeth and ears lie, against the skin there: an eye that is not seen
    bash tools/run.sh gpu 60 2560 1440 viewer/actcost.js <name> <act's first word>                        what a frame of it costs

`bones` may print an unhandled `setCamera` error even when all is well; what counts is its `DUMP` line. `FINE=0.006` before `own` makes the skin finer than its usual 8 mm, for a small creature. Whenever the body changes, make all of `bones own skin` again. Then look at it:

    bash viewer/look.sh <name> <act's first word> <times, comma between> [turn] [nearer] [aim x,y,z]

Turn 0 looks it in the face, 1.57 at its left side, 3.14 from behind.

Ears, lids or hooves made otherwise on a creature whose skin was fitted to pictures: `bash tools/run.sh body 100 bodies/refit.js maps/<name>_flesh.bin <name>` keeps the fitted skin and lays the new ones on it. "Flesh ... is of another mesh" is what is said until then.

Its skin's fine detail (pores, scales, lips, eyes) is `creatures/<name>/skin.bk`; a creature that says `"kin"` uses its kin's, one with neither its family's kin's, and `lib/look/skins/plain.bk` is used if there is none of those (`lib/look/looks.js` skinOf). Long hair is shaded by `grain::strands(p, at.n, close, long)`, one sheet for each way the skin faces: noise drawn through the body instead cuts every strand on a slope into bricks. Colours in a coat use `mottle` (`bodies/noise.js`), never `noise`, whose upright boxes show.

## 4. Make it go

A creature's acts are in its folder, `creatures/<name>/acts.js`: one table for each kind it has (`SPECS`, `COURSES`, `SCORES`, ...; `acts/load.js` names them all, and the judges find them there). An act's name begins with its creature's: `<name>_<what it does>`. `creatures/horse/acts.js` is one whole: its gaits and its scores. (Older creatures' acts are still in the shared files under `acts/`; the judges read both.)

**A gait that repeats** is an entry `<name>_<gait>` in its `SPECS`: how long a step is, when each foot is down, how high it lifts, how the back and neck follow (`four`, `bend` and `tail` from `acts/specs.js` help).

    bash tools/make.sh <name> gait

The head of `motion/gait.js` says what each setting is. If hinds and fores meet under a galloping body, put the hinds wider (`out`) and the fores narrower.

**Anything else** (a leap, a turn, a fall, a climb, a fight) is a course in its `COURSES` (`(body, change) => plan`; the shared ones are in `acts/courses.js`): say when and where each foot is put, and how it wants to head and how fast. `motion/course.js` works out the body from what those feet can push. In the air it only falls.

    bash tools/judge_all.sh <course>
    bash tools/tries.sh <course> '{"knob":1}' '{"knob":2}'      (several changes at once)

A course is called `<name>_<what it does>`, and can only be judged once the creature has its skin (`tools/make.sh <name> skin`). The head of `motion/course.js` says what a plan holds. `hind_flight` is a gallop, leap, skid and turn; `hunter_hunt` (`acts/huntcourse.js`) has a stalk before them, its footfalls made by `stepping`. A stance's `after` says how the foot goes when it leaves: `lift`, `peak`, `follow`, and `swing`, how far out to its side it is carried on the way. `log` puts a fallen trunk under a leap. (In `also`, a tail's positive turn lifts it.)

Do not pose a body through a motion by hand. If the judge says a foot cannot push that hard, give it more time, another step or a nearer foothold. Do not loosen the judge.

- **Walls and slopes:** give `tilt(t)`, and stances with `up`, `lies` and `cling` (`acts/cliffcourse.js`). The feet and the drawn ground must ask the same function where the surface is (`bodies/cliff.js`).
- **Gliding:** `motion/glide.js` finds the whole path at once, held at both ends. Shooting it forward from the start does not arrive.
- **Wings of skin:** `lib/look/wing.js`; `bodies/webs.js` for one that stages itself and folds them. **Feathers:** `bodies/feathers.js`, each a shape of its own, for one seen from near; `bodies/plume.js`, painted; with `motion/perch.js` (on the ground), `motion/soar.js` (flying) and `motion/trip.js` (from place to place).
- **Hand over hand:** `motion/hung.js`, its scores in `acts/swings.js` (`pendle_swings`). Say only which boughs (`ways`); when it lets go and where it flies come out of its weight on its arm. What it costs to reach each is printed: over 5, move the bough. What hangs straight down by itself is `slack` in its chain, or it stands out sideways.
- **Many legs:** `motion/crawl.js`. **Insects that fly:** `motion/flight.js`. Their bodies are pieces, each on a bone (`bodies/bugs.js`, `bodies/flies.js`). Of its `look`, `hair` grows hairs wherever its colours say it is hairy (`bodies/fuzz.js`), `facets` is how wide the small eyes in its eyes are, and `grain` how pitted its shell is.
- **Two creatures:** judge each alone, then together: `tools/judge_pair.sh`, `judge/judgeduo.js`, `judge/judgehunt.js`.
- **Several stretches as one that goes on for ever:** `motion/join.js` (`tools/cliff.sh` shows how).

**Nothing may go through anything, or slide over it.** A still does not show this; look at it in frames a sixtieth of a second apart:

    bash tools/judgeskin.sh <act> <act>...            where its skin goes through itself, and its shut wings through its body (three at once)
    bash tools/judgehair.sh <act>...                  whether long hair hangs by the world's down, on a body and on its heads: what stands up against its pull, has gone over with a fold of its skin, or goes in through it (FROM, TO: a stretch of it, s; OFTEN=3: three moments a second, for a long act)
    cpu 60 judge/muzzle.js $H <who reaches> <the other, or -> <s,s,...> [of which bones] [with which bone]     where its muzzle is then, and how far ahead, to its left and up the other still is: read it, change `bow`, `lean`, `sink` and `look` by it, and a lick lands in three tries
    bash tools/judgetouch.sh <act> <act of the other> [moments a second] [from] [to] [y: every moment]     two of one act, skin to skin: when they touch and with what, how wide a gap is, when one is in the other (all: every two that are seen together)
    viewer/frames.js -- <creature> <out dir> <act's first word> <from s> <how many> [turn] [nearer] [aim]
    bash tools/trail.sh <creature> <act's first word> <at s> [turn] [nearer] [aim]     what trails behind what moves (a shadow, a smear): the moment as it is played beside the same moment stood still, and their difference, in film/trail_<creature>.jpg
    judge/judgeupright.js (by tools/judge_all.sh)           how deep each hand and arm is in its trunk, its head or its other arm, and when ("deepest in it")
    judge/pushed.js -- <home> <act> <at s>            where a hand was told to go, where it was put, and what it was pushed out of
    bash tools/heldby.sh <log> <program> <args>       what memory a run holds; it is stopped past its limit. Run a new script so, alone, before several at once.

- Ears and flaps, and fore paws used as hands, keep out of the rest of a body by themselves (`motion/clear.js`, `motion/course.js`, `motion/upright.js`), if `maps/<creature>_solid.json` is there: `tools/make.sh <creature> bones` writes it. An act says how far each was turned.
- A pattern in a shader that is to stay on a place: `v.world_pos + scene::camera.eye_world.xyz`. `v.world_pos` alone is counted from the camera, and slides as it moves.
- A pattern that goes over from one scale to another along a body (plates, rings): make it whole at both and mix the two. Mix the scale itself and it is drawn out into streaks between them.
- What lies on a body (a shut wing) goes out by as much as the body under it does just there, not by one amount for all of it.
- Small hard pieces (nails) are not set on skin that muscles swell: they come off it, or go under. On toes they hold: `nail()` in `bodies/measured.js` (an ape's or giant's: a little free edge; an elephant's or the Shag's: `over: 0`, `down: 1.6`, so that it lies down the front of the toe). Hair over them is made short (`toward()` in `creatures/shag/body.js`).
- A tail, a mane or an ear that is *held* wants stiff springs (`trails` in `lib/crawl.js`): soft ones, each on the last, take up the beat of the walk and whip its tip about. `staged.sh <name> limb <its last bone>` shows it: tens of degrees from row to row.
- A wave, a ring or a crack is not whole when it begins: let its width, its length and its height grow from nothing at the place it starts from (Lull's rings, `creatures/lull/look.js`).
- Drops, dust and sparks against a bright sky are dark specks unless what is behind them is in them: give them the light they stand before (`MOTE` in `creatures/beck/place.js`).
- Long hair is combed in its shells' pattern (`lib/look/furred.bk`); its shells are not slid along the skin.
- A mesh's `positions`, `normals` and so on are copied out each time they are read: read them once, before the loop.

What makes motion look alive, as the user has judged it: muscles work hardest when the foot presses, not when it is lifted; small fast animals keep a flat back and let their legs do the moving; birds move quickly and are still between moves; a head is never quite still.

**Ways to see motion when you cannot see motion.** Each turns it into a still or a number; use them before you believe a still:

    bash viewer/onion.sh <creature> "<act's first word>" <from s> <to s> [how many] [turn] [nearer] [apart]     a stretch as many bodies in one picture: the arc a leap makes, feet that slide, a spin that stops half way
    bash tools/motion.sh <creature> "<act's first word>" [from s] [to s] [which of those in it]      how it moves over time, on one sheet (film/motion.jpg; five seconds are seen best). Look first at the words in colour at its foot: red (STRANGE) is what fewer than 2 in 100 stretches of other creatures' kept acts have as strongly, brown fewer than 10, green is usual. They name the moment and the part, with pictures from near by: a joint that jumps, a foot that slides, a stutter, a dead stop or start, both arms as twins, a tail that turns all at once, a walk out of time and which foot is late. Then see in the rows above whether it is so: a flat line is a stiff part, a spike a jump, a step in all of them a stutter; the bars are the feet on the ground, and a sound walk's are evenly spaced. It is where to look, not a verdict: a blow or a hop is strange and may be meant, and it says nothing of how heavy a creature looks
    bash tools/action.sh <track.json> <out.jpg> [which]       a blow, a hit, anything with contact: whether the whole body does it, whether it is there when it counts, how deep it goes, whether what is hit answers. motion.sh cannot tell that a blow is meant; this can. `action/README.md` says how to look and how each fault was found
    bash tools/lively.sh                      every kept act in a line of numbers: how much its back, neck, head, tail and legs do, how much of the time it stands still, which parts are dead, what lags, what folds too far. Read down a column: the worst is the next thing to mend
    bash viewer/survey.sh <ids,|-> [turn] [nearer] [across] [act's first word]       many creatures from one side on one sheet: which is the weakest
    gpu 110 640 360 viewer/torn.js <ids,> [act's first words] [times]               its skin as it is drawn, any act, walks too: how much has turned over or is pulled long, when, on which bones
    bash viewer/flicks.sh <ids,|-> [act's first words|-] [moments]                  what blinks: a shadow that comes and goes, two skins in one place, a speck. Under 5 of 10000 is nothing; above it look at film/flicks.jpg, the worst place of each act over three pictures
    bash viewer/framing.sh [ids,|-]     how every act is framed as the viewer opens it, all the way through it: a head out of the picture, a creature too small in it, a face never seen, a stone or another creature before its face (`hidden`: rays to its brow, its face and its nose). A list to look at, not a verdict: a close look at its partner is meant to leave it out
    bash viewer/tones.sh [ids,|-]       how it comes out in its picture against what is behind it: a creature lost in its ground, a face in the dark, colour burnt out to white. What is meant to be so is in `MEANT.tones` of judge/worst.js
    bash tools/judgestretch.sh <act>...|all   where its skin is pulled long, squeezed flat or wrung, worst first. It ranks the creatures; twice as long over a joint looks natural, and only looking tells
    bash tools/all.sh [creatures,] [how far through, 0..1]                          every creature in the viewer, named, twelve to a sheet
    bash tools/near.sh <name> [stops,] [nearer]          any skin of `viewer/worn`, insect, spider or bird, or one drawn its own way (`creatures/<name>/look.js`: the wraith, the fox; the wraith also at a moment of an act, `wraith@wraith_rises:18.5`), gone round from near by as it is made, in seconds: its head from four sides, its eye open, half shut and shut, its mouth open, its hide, each part of it by its bones' names
    bash tools/near.sh <name> <stop> <across> <down>     what is at a spot of one of those pictures (per cent across and down it): what it is drawn by, each piece under it and where that was made, and the picture taken apart: its colour, how it faces, how rough, it with no shadows, and without each thing drawn there. What is not in its colour is light or shadow; what goes with a part is that part
    bash tools/beside.sh <stop> [names]                  one stop of near.sh (head, face, eye, foot0 ...) of many creatures beside each other, named: the weakest shows at once
    bash tools/faults.sh [names]                         what is wrong with how a creature is made and that nothing else says: pieces inside out, unlit or buried, a skin with loose bits or holes right through it (and where), thinner than its cells, several balls taken for one eye, skin that goes with a bone of another part (TIED: a shoulder with an ear)
    bash tools/plates.sh <names>                         how the hard parts of a creature are joined as it stands: which hang free of it (FREE), only graze what carries them (LOOSE), or go through each other however thin (THROUGH), both named, and by how many mm (ALL=y: all that are joined)
    bash tools/platesmove.sh <name> [from s] [to s] [every s]      whether the plates of one that stages itself still cover it as it moves, from twelve sides and the film's camera: skin seen that they cover at rest (PARTS: where, how much, from which side), their roots seen (ROOTS), plates on edge or across each other (ON END), through each other more than at rest (THROUGH), bare skin while its motion.js says it is shut up, export const SHUT = [[from, to]] (OPEN); and what it has not judged (TABLE=y: every moment)
    bash tools/inside.sh [acts]                          whether a leg goes through the trunk in an act that is kept, which, when and how deep (nothing is worked out again; judge_all.sh asks it too)
    bash tools/worst.sh <creature> [how many]            START HERE. The worst of everything it does, on two sheets: what goes through what (film/worst_<creature>.jpg), each place from near by with a ring round it; and where it moves unlike everything else (film/worst_<creature>_moves.jpg), three moments each. `all`: every creature. It is where to look, not a verdict: a sneeze is on it too. (SEEN=1: pictured again, nothing worked out.) One that stages itself is judged as it is worked out and pictured on its own stage, a pair of sheets for each act (film/worst_<act>.jpg)
    bash tools/through.sh [acts or creatures]            what of it goes through what else of it, or of whoever it is with: any two parts of the skin as it is worn, how deep, over how much, when, and for how much of the act; each with what to give moments.sh to see it. Look before you mend: the root of an arm folding into a neck under a coat is told as 15 cm deep, and nobody sees it. Quick: a second or two an act
    bash tools/moments.sh <act:t,t,t>... [@bone:x,y,z,wide]     any moments of any acts, as worn, in one picture (film/moments.jpg); `@`: from near by, at a place on it. Seconds, not minutes: the coat is grown once
    bash tools/before.sh <creature>                      before a change; and `tools/before.sh <creature> after` once it is made: which acts are other now, by how much and in what bone, what goes through what better or WORSE, and the moments that differ most, before and after side by side
    bash viewer/lidded.sh <skins,> [how many eyes wide]                             an eye of each, very near: from before, from its side, half shut, shut
    bash viewer/faces.sh <ids,|-> [turn] [nearer] [when, 0..1] [act's first word]   every creature close in the face on one sheet: a head is what is looked at, and what is weakest longest
    viewer/wornat.js <home> <name> <from x,y,z> <to x,y,z> [many]                   what a wrong patch of a finished skin is: which way it faces, whose it is, its colour
    bash viewer/looks.sh "<what look.sh takes>" "..."                               several looks on one sheet, for what you are comparing
    bash tools/judge_many.sh <act>...         any number of acts, four at a time, and only what went wrong: after a change to what they share
    cpu 60 judge/worst.js $H [how many]       what to mend next: everything the tools above last said of every act, put together and ranked. What turns out to be meant goes into its `MEANT`
    cpu 60 judge/limbs.js $H <act> <leg> <from s> <to s> [moments a second]      one leg's knee, hock, swing and foot, moment by moment: for when a judge says that it flops, folds or snaps. Numbers that turn back on themselves are a shake
    bash tools/poses.sh [creature | acts and gaits,]      how it carries itself: how far each joint of its legs is bent as its foot bears it and as it pushes off, how its trunk pitches through a leap and its fore legs give after it, against what the others do. With nothing named, a line for each creature. Knees that stay folded under load are often built so: it says how far, as it stands
    bash tools/walks.sh [creatures or acts,]      how it goes, stride by stride: how far its trunk rises and rocks, whether its pace surges, whether its feet hang; or whether it is STIFF, drawn along over its legs. Against the others; those that stage themselves too

## 5. Make it act

An act is one creature meaning something for half a minute. It is a score: what each part does, and when. The body, its weight and its feet are worked out from that (`motion/act.js`; the head of the file names every channel). A score goes in a table of its creature's `acts.js`; how the creature carries itself through all of them is `how` in its `creature.jsonc`. Which table:

| The creature | Its table | Worked out by | Older ones, in `acts/` |
|---|---|---|---|
| stands on four legs, hops, flies | `SCORES` | `motion/act.js`, `motion/fly.js` | `scores.js` and the files it gathers (`moods.js`, `whims.js`, `lessons.js`...) |
| stands on two and has hands | `UPRIGHTS` | `motion/upright.js` | `uprights.js`, `tempers.js`, `rests.js` |
| has two heads | `DUETS` | `judge/necks.js` | `duets.js` |
| swims or slides | `SWUM` | `motion/swim.js`, `motion/slither.js` | `swims.js` |
| goes hand over hand | `SWUNG` | `motion/hung.js` | `swings.js` |
| is many-armed, or a plant | `REEFS` | `motion/reach.js`, `motion/limp.js` | `reefs.js`, `plants.js` |

For the postures of a great moment (a leap, a landing, a strike), write down where the feet, back, neck and toes are in five or six of its moments, and key those by the time from the event (`GOES` in `acts/cliffcourse.js`). Path, timing, weight and footfalls are still worked out.

Then:

    bash tools/judge_all.sh <score> <score>...                                (four at most; it keeps what it worked out for the viewer)
    (in its creatures/<name>/creature.jsonc, shows: { "What it does": ["course", "score", { "where": ..., "light": ..., "from": ..., "wider": ... }] })
    TO=<x> bash viewer/look.sh <creature> "<first words>" <times>       (film/<x>.jpg; it prints where the camera is and what it looks at)
    bash viewer/check.sh <creature>                                     (twice after an edit: the first run compiles)

### What to write

Write the thought before the keys: what it wants, what happens, what it makes of that, and what it does so as not to show it. Every act that works has a turn in it. Glad, then caught being glad. Solemn, then not.

- Its eyes go first, then its head, then the rest. `look` does that by itself; give `look` before anything it is the reason for.
- Hold still before and after what matters. A stare of a second and a half is as much a move as a leap is. Looking straight at the viewer is a beat, and should be used once.
- Breath carries the feeling: in and held before an effort, out long after it. The sound is made from it too.
- Every key winds up the other way first, by itself. Where that is wrong (a key that follows hard on another), its fourth number 0 turns it off: `[t, value, over, 0]`.
- Effort has to move something. A hard push that barely lifts it reads as a fault: give a leap its height and its way, or make the push smaller.
- It lies down and gets up by `lies: [[down, up]...]` (`motion/lying.js`): knees first, then haunches; haunches first, then off its knees. Its `HOW` says how far down its hips and its shoulders are then, `lies: { down: [hips, shoulders], slow }`: `cpu 60 motion/bears.js $H <creature>` reads them off its skin; a centimetre or three less, for the judge to have its belly a centimetre or two over the ground. Its neck and its chin are laid down by `bow` and `nod`. `first: 'fore'` is for a horse's kind, which gets up the other way about: fore feet out, sitting like a dog, then its haunches. A span's last, `{ quick, tries: [[when, until, how far up]...] }`, has it fail: its haunches come up, sway and drop, or its legs give way all at once (`fawn_rises`). One that is weak on its legs also wants `steps.aside` wide, `how.shifts` at 2 or more, `roll` and `lean` from one side to the other with each swing too far, and `tremble`. Where its legs lie is `feet` (how far ahead of its hips and its shoulders), `toe` and `clear` (how far off the ground): stretched along under a shell, where a hoofed one's are folded (`tor`). One asleep the whole act is `lies: [[-9, 80]]`: then sleep is told by its breath (`holds` 1, and `breath` slow and deep), its lids and ears that go as it dreams, and the place its chin rests, which the judge prints as how near its muzzle comes to the ground (`fawn_dreams`, `tor_suns`; the croon, which sits, dozes by the same keys without `lies`: `croon_dozes`).
- A head that is drawn in, as a tortoise's is, is `draw` (0..1) by its `HOW`'s `draws: [left, up, ahead, thinner]` (m; the last 0..1): each bone of its neck goes its share of the way, and gets that much thinner, or the skin that goes in under itself lies in itself and shows in strips. What it goes in under should be a thing of its own laid over the body (`hood` in `creatures/tor/body.js`), on one bone, with that bone as its body's `stiff` (`bodies/body.js`) so that it does not bend, with hips and shoulders set well in under it; `laid` in its coat says that it is coloured and grown over as skin is.
- One that sits, its weight on its rump behind its feet, has `sits` in its `HOW` (0..1: how much of it the ground bears; 0.92 for the croon), or it falls over backwards. About a leap it is let go of. Tipped nose up (`tip` −), its rump goes down: raise it by `sink` −, 0.5 m a radian or so.
- A bag under its chin that fills is a ball on a bone named `sac`: `throat` blows it up from its middle (`lib/look/life.js`). Breath goes from its ribs to the bag and back: `sings` in `acts/croons.js` makes all of that, and the sound, from one list of notes.
- It turns over on the ground by `turns: [[t, angle, over]...]` and `kicks` (`motion/rolling.js`; `horse_rolls`): on its side is 1.5, on its back 3.14, right over 6.28. `HOW`'s `turns: { hips, shoulders, neck }` is how high it lies at each angle, the numbers `motion/bears.js` prints. It goes sideways by what it has rolled, its legs fold and pedal in the air, its neck goes to the ground. Let it come back to its breast with its fore legs already out (the third number of `lies`), look about before it plants them, and not while: a look turns its chest over its feet. Its thuds and its rubbing are heard by themselves (`laid`); the dust is `marks.casts`, its colour and thickness `marks.dust`.
- Small hops are stances shorter than a walk's: `quick` and `short` in the act's `how` say how short one may be and still be one swell, `give` how far its joints ease (3 mm for one a hand high, 12 for most), `lower` how far it sinks to reach its feet. A leap's `late` puts its feet down after the rest of it.
- A joke wants its own close picture: `eye` in the entry moves the camera within an act. Its last number takes the eye round them (rad): two who turn about each other are seen from their side all the way if the eye goes round as fast as the line between them does (stag_a, stag_b).
- Dignity is funny, and so is something large being careful of something small. A small second thing (a moth, a hat, its own shadow) gives one creature somebody to play to.
- Big ones are slow and arrive late (`loose` low); small ones go in jumps and are still between them.
- The same pose on both sides at once looks like a machine. Let one ear, one wing, one brow be late.

### Off the ground

- **A hop or a pounce:** `leaps`. How high follows from how long it is in the air, by its own gravity, so a small one's hop is short: a sprite goes up 0.4 m in 0.11 s and 1.4 m in 0.2 s. Keep the push under about 4.5 g. Very short take-offs need `how: { rate: 240, quick: 0.5 }`.
- **Flying:** `fly`, with the way as places in time (`way`) and the height (`up`). A ring flown round something is a small function that returns keys.
- **Make it large first.** A great moment needs a way that climbs and drops by several of its own heights, a pitch that goes well past half a right angle between up and down, and wings that draw in and are flung open. Good postures on a small way still look stiff, and the judge cannot say so: look at it whole, from afar, beside the one before.
- **A bird that goes where it likes:** `motion/soar.js` takes `way(t)`, where it is and how it leans there. Take the lean from the way itself (its second difference): driven forward it tips nose down, sideways it banks. Keys that overlap are added up, so that it goes round a corner and does not stop in it.
- **Nothing hangs, and nothing flops:** in `fly` its legs and tail swing by their own weight while it is in the air, and each wingbeat goes through its back. In a course of your own, give `dangles` (`motion/dangle.js`) with `loose(t)`: 0 held as posed, 1 free. A tail is free at every bone. A leg swings from its hip and its joints hardly give (`gives: [1, 0.2, 0.1, 0]`): free at every bone it is a noodle. Let both be held again before it lands. `swing` steers with its tail.
- **Effort must carry it.** A great stroke throws it along and up there and then: in `fly`, a step in `speed` and in `up` with each beat; in `motion/glide.js`, `thrust`. From a spring to the end of its second stroke it should at least double its pace. A leap its legs cannot make is helped by a first stroke that begins before its feet let go.
- In the air carry its joints half open and its wrists nearly straight. After its way is changed, `judge/pastspires.js` says how near it comes to the rocks.
- Yaw keys are followed as numbers: after a full turn to the right go on from -6.28, and do not go back to 0.

### Two, or many

- Both scores are on one clock. Judge each alone; they do not know of each other, so look for yourself that they do not go through one another.
- `stands: { at, turn, scale }` sets the second down somewhere; a list sets down one for each after the first. `rides: { bone, at, up, turn, scale, sits }` puts it on the first one's skin. Which way one must look to see the other: the angle from it to the other, less its own `turn`.
- A young one is its parent made again, not its parent small: from the same numbers its head larger, its face shorter, its eyes larger, its joints knobblier, its down longer, its spots more (`made(calf)` in `bodies/stilt.js`). It is built, judged and scored as large as the other and set down by `scale`; its `HOW` is quicker, and its `gravity` the greater for it, or it goes like a large thing seen from afar (`stiltling` in `motion/act.js`). Places beside the other are divided by that scale (`by` in `acts/stilts.js`), and a score written for the wrong side of a picture is turned round whole (`turned`).
- `pips` puts the small ones about it, `held` gives them into its hands.
- A small light that is somebody is `marks.wisp: { way: [[t, x, y, z]...], within, sits, lit }` (`viewer/wisp.js`; `croon_wisp`): it goes its way, is inside a part of another for a time and lights that up, and sits down on it. Who watches it has its gaze made from the same way (`follows` in `acts/croons.js`), a little late.
- A crowd is not many scores. It is one rule that each goes by (`motion/pips.js`, `motion/flock.js`, `motion/hive.js`), or one mesh drawn many times with a different time for each.

### Where and in what light

- `where` gives the ground and what stands on it at a scale: 'wood' is a giant's, 'garden' a mouse's, 'fen' life size, 'plain', 'ash', 'snow', 'sea', 'clouds'. A life-sized animal in 'wood' is a toy. A garden does not go by: a gait or a flight that goes along, given it, has the plain's grass go by under it and is seen as closely, through a lens held near. With no `light` it is 'fair', a sun low enough to show its shape.
- Choose the light for the moment that matters. A low light from the side shows shape; from behind, outline, breath and thin wings; 'day' throws a shadow about one and a half times as far as the creature is high, along `[-0.55, -0.45]`, which an act can use as somebody else.
- 'moor' is moss, old grass and grey stones as big as a cow, life size, under long hills.
- 'flats' is shallow water to the horizon: it gives back whatever stands in it, and rings go out from every foot and from a bill, by the act's own footfalls (`stir` in `viewer/flats.js`). A creature that is nearly all outline, seen from low down (`from`'s second number about 0.03), belongs there.
- Where there is an atmosphere, fog does nothing: thicken its haze (`mist`).
- **A place of your own** (`place.js`; Brim's cave and Scoria's ledge are the ones to read) is lit by you alone:
  - Light is counted as a camera counts it. `scene.setExposure({ mode: 'fixed', ev })` and `white = 1.25 * 2 ** ev`: what sends `white` to the eye is drawn as white. So every intensity and every `emissive` is a number times `white` (a low sun 5 to 10, a sky that fills about 1, a flame a metre or two off 20 to 50). A lamp of intensity 5 with `ev` 13 does shine: ten thousand times too faintly to be seen.
  - What gives light off (`emissive`) lights nothing about it unless there is bounce: give it a `point` light as well, whose `range` ends near by.
  - `shadowNormalBias` is a length, in proportion to the scene: 0.05 for a dragon, 0.02 on a table top. Too great, hard black stripes lie over everything uneven.
  - In a mirror (still water, wet stone) what is seen is lit by the plain sun; a surface's `light` hook is not asked. A shaft of light that only the hook makes shines everywhere in the water: give it a real roof with a hole in it.
  - When something looks wrong, ask what it is of: `tools/staged.sh <name> look why "26,26:film:~shadows,26:film:~light0,26:film:-web,26:film:=albedo,26:film:=normals"` is one moment without its shadows, without its first light, without a part, its bare colour, its shape alone.
- Read the camera line that `look.sh` prints before aiming. `aside` and the second number of `eye` are in metres of what is looked at, not of the picture; a negative height puts the creature higher in the picture.

### Its sound

Sound is part of the motion. An act is not done until what is seen in it is heard, as the thing it is.

The world plays it and the creature says what it does. The world (`sound/world.js`, `sound/places.js`) owns the place: its own sound, who else is about, the ground underfoot, the echo, distance, water. A creature is told the ground it is on and nothing else of the world; it never names a ground, a wind or a rain as its own.

What a creature is heard as is its `sound` in `creature.jsonc`, laid down its family's tree (`lib/families.js`): how heavy it is, what its feet are (`pad`, `hoof`, `claw`, `talon`, `bare`, `chitin`), its wings (`feather`, `skin`, `insect`) or their hum, whether it is small (heard under its place) or quiet, and its voice (`throat`). Give it a `family` and write only what makes it itself: a new creature that says nothing more is heard as its family is, and sounds about right. Nothing anywhere says what a kind of creature sounds like by its name.

Most of it comes from the act by itself (`sound/heard.js`):

- **Voice and breath:** `throat`, `jaw` and `breath` in the score, through its sound's `throat`. A mouth opened without `throat` is a yawn, and with it a cry. One with no `throat` has no voice.
- **Feet, wings, landings:** read off the motion. A judged act and a walk are read whole, as a self-staged act is (`sound/keptact.js` brings what was kept into the form that `sound/contacts.js` reads; `judge/tellkept.js` says how many of the feet that are known to come down were found). The rest tell theirs as they are made (`sound/marks.js`), and `sound/goings.js` and `sound/perched.js` say when each comes, the same for any creature. A creature with a new way of going needs its touches there, or it is silent.
- **How loud all that is:** never what is written. A step, a wingbeat, a hum, feathers shaken or a bill in the soil is as loud as the creature's weight and its speed make it (`sound/touched.js`: `footed`, `beaten`, `hummed`; `sound/handled.js`), whatever `gain` stands with it. Say in `sound`, if its family's will not do: `heavy` (kg), `real` (how large it is in life against how it is made), `wears` (`{ of, size }`). An ant's steps are not heard from 3 m. That is so in life. One that goes about in a world (`lib/creature.js`) steps by the same rule (`lib/sound/steps.js`).
- **How loud a voice is:** by who calls (`sound/loud.js`): a full call is some 90 dB at 1 m for 1 kg, and 5 more for ten times that. The `gain` written with a cry says only how it stands beside that creature's others. A breath, a sniff and what is chewed are heard from close by. So a claw drawn along is under a step, and a step far under a call. `tools/judgeloud.sh [acts]` fails an act where that is not so.
- **Where it is heard from:** the camera (`viewer/heard.js`, through the engine's own 3D sound). Each sound is where it happens: a step where the foot came down, a voice at the jaw or the head, the rest at the body's middle. Twice as far is half as loud. Only the place's own sound is all about. `real` counts here too: one that is made eight times as large as it is, is heard from an eighth as far (but not one that is `small`: a wing held to the ear is a motor). Nothing under an open sky echoes but hills; a wood gives back a little; a room, a cave and the sea ring (`space` in `sound/scape.js`). `bro.json` turns off the listener's leveller and night mode for this app: they lift what is quiet, which undoes all of this.
- **What has no bones:** `sound/things.js` hears stones that fall (`stony`), a cloth (`clothed`), a fire by its height (`burning`), a flock's wings (`flocking`), each from the act as it was worked out. `sound/handled.js` has what is struck, paper bent, rain, and something flat going through the air.
- **What a self-staged act touches:** `sound/contacts.js` lays the creature's own surface on its bones, moment by moment, and finds each touch: where, how fast, how heavy, how wide, for how long, and what is dragged. `sound/touched.js` makes each the sound of what lies there, as loud as it is, from numbers found from recordings (`lib/sound/found.js`; `lib/sound/struck.js` says what they are). Write no footfalls. Its skins and sails, the air it goes through (`sound/moved.js`) and what it wears are heard from the same motion. What its `sounds.js` has as `VOICES` is heard besides. `judge/tellcontacts.js` (run with `body`) tells every touch it found and how loud it is; `judge/tellmoved.js` how fast it goes and what air that stirs. Say once in `motion.js` what is there, and only what is not so by itself:

  | in `motion.js` | what it says |
  | --- | --- |
  | `MADE(x, z, deep)` | what the ground is of there: `leaf`, `dirt`, `grass`, `gravel`, `rock`, `wood`, `snow`, `ice`, `water` |
  | `GROUND(x, z)`, or `GAP([x, y, z])` | how high the ground is; or how far a place is from a bough or a wall |
  | `HEAVY`, `REAL` | what it weighs (kg), if not as much as water; how large it is in life against how it is made |
  | `WEARS` | `{ of: 'plates' \| 'thorns' \| 'feathers' \| 'fur', size, soft }` |
  | `THINGS`, `ALSO`, `DROPS` | loose things it moves; who else goes by the same bones; what drips |
  | `PLACE`, `WIND`, `EAR` | the place, by its name in `sound/scape.js` or told whole; a wind of the act's own; where it is heard from, if that stands still |

  `sound/touched.js` says the shape of each at its top.
- **When it is heard:** the viewer makes an act's sound the first time it is shown: its place after a second or three, all of it some seconds later. It is kept in `maps/heard/` (`viewer/soundkept.js`; some 5 MB for 24 s of its place, and as much again or more for what it does) and is there at once from then on, until a file it is made from is changed. The folder may be emptied at any time.
- **A sound you cannot place:** `judge/listheard.js` says what is heard of an act between two times, and what made each. A judged act keeps its real footfalls (`falls`); without them they are guessed from a foot's height, and a creature pulling out of a dive is heard to land.
- **What is touched:** `lib/sound/matter.js`. A footfall takes a weight, the ground it is given and how hard. There are also a bill in soil, feathers shaken, wings beaten or humming, something pulled free, something soft that falls. Grounds, wind, trees, rain, fire, a stream, waves and wings are found from recordings by `judge/fit.js` (`lib/sound/found.js` keeps how often each is named right, beside a real one: `known`). Grass struck, and a stick drawn over grass, are not yet known for what they are; rock struck or scraped, wood scraped, and snow underfoot are named right about half as often as real ones.
- **Its own:** what only it makes is in its folder, `creatures/<name>/sounds.js`: `VOICES` (an act's voice, heard besides all that is read off it; `'a+b'` where two act together), `WIND` (an act's own wind, m/s), `ACTS` (how it is heard in one act, laid over the rest), `also` (heard besides, in every act), `stepped` (each footfall as it is to be heard instead), `SOUNDS` (the whole of an act that nothing can be read off: say only when each thing happens; `kit.given()` is what it would have had). A thing that is nowhere in the world (what bubbles in the ooze, the wire's twang) is a voice too, and is made up as one. `sound/kit.js` has what sounds are made of (`struck` takes its `modes` as `[ratio to freq, seconds it rings, gain]`). How long a self-staged act is heard is its show's `time` in `creature.jsonc`.

How to make a sound that is not there yet:

1. Say what touches what, how heavy, how fast, for how long. A step in grass is many blades bent and let go, with a little weight under them. It is not a thump.
2. Get recordings of the real thing, from many makers, and find its numbers with `judge/fit.js` (its top says how; `judge/fitwhat.js` lists what can be found). It fits to half of the makers and is judged by the other half: look at how every search is named and not only the one kept, for one good number may be luck, and run `cross`, or it is the place that is known and not the thing. Of a thing with few recordings, measure where its middle frequency is, how long it lasts, whether it has a pitch. A recording is only a guide and is never played. `sound/trace.js` reads a bird's notes off one; `sound/songs.js` has the robin's, made from what was read.
3. Make it out of what happens in it: many small bits, each at its own moment, few of them loud. Whatever has a pitch that dies away is heard as a drum or a bubble.
4. Let no two be alike: seed, weight, hardness.
5. Open the mouth on the notes. The robin's bill is keyed from its song (`SAID` in `motion/forage.js`), not beside it.

Then check, in this order:

    judge/judgematter.js -- <home> <recordings>       every ground, four weights: no pitch, and a person's step within what real ones measure (nothing real to lay beside for soil, earth, ash and mud)
    node judge/fit.js fit <subject,...> 0             what each of ours is taken for beside recordings that no fit has heard, and how often a real one is named right (the recordings first: node tools/refs.js hits, and clips; then telltexture.js learn)
    tools/judgeloud.sh [acts]                         each thing beside the others: scratches under steps under calls, no step that rings on, half as loud from twice as far, and on the side it is on
    tools/howloud.sh <acts, comma between>            how far each stands over its place, as an ear has it, and how much of the time it is heard
    tools/judgeheard.sh [acts]                        is it heard: steps over the place, on the right ground, none struck twice, nothing far too loud or lost; and what is small under its place (with no acts: all of them)
                                                an insect's wings are judged alone: very quiet, high and dry, with no beat to be heard in them
    judge/worksound.js -- <home> <act>                levels, quality, film/<act>.wav and its spectrogram, to be laid beside a recording's

How loud a small thing is is how far it stands over its place. A butterfly 14 dB under its place was heard as right; a bee 2 over it as a mower, a hummingbird 7 over as an aeroplane, a spider level with it as far too much. And what never stops is a motor, however quiet: small wings are heard as they do something. Feet are the other way about: the greater the foot, the more of it is the weight (under 250 Hz) and the less of it crumbs and leaves, or it is a man walking. A sound with nothing to be seen that makes it is heard as somebody else, near by: leave it out.

The last word is for somebody who can hear. None of these says that a sound is good, only that it is not wrong in a way that can be measured.

### Things with no body to judge

Smoke, flame, paper, cloth, stones, wire, a drop, a hill, a constellation: each has its own file that says where every bit is at any time, so it can be gone through both ways and stopped. Their feeling is in size, height, lag and light. A cloud that sinks is sad; one that is late is reluctant.

### What goes wrong

- The judge says not a number: a pair given as one number (`apart`), or a key with nothing in it. It spreads to everything.
- A foot out of reach as it lands: the body is still turning or tipping. Have it done turning 0.3 s before.
- Fores that cross in a turn: more time for the turn.
- A hand through the chest: `motion/upright.js` pushes each arm out of its body, its head and its other arm (`motion/solid.js`: the body as its round-ended parts, kept by `tools/make.sh <name> bones`). It can only push as far as there is room: big hands sent to one place are to be sent to two, one above the other or side by side.
- A hand that is pushed far from where it was told to go was told to go inside something. Ask `judge/pushed.js` what, and move the place outside it. `HIDES` (`acts/tempers.js`) is a face in two hands; `motion/facedepth.js` says how far forward a face is, across and up it, which is where to lay them.
- A forefoot used as a hand (the mouse at its wash) has to be told which way its palm is, or it stays turned as if to be put down, palm out: `palm: { f, n, share }` in what `air(t)` gives (`motion/course.js`); its forearm turns over with it.
- A skin that goes soft as it moves and sharp as it stops, with temporal antialiasing on (whoever looks may have it on; it is off in a headless run): `bash tools/trail.sh <creature> <act> <at> 0 1 0,0,0 30 taa` shows it. A hook that places its vertices from a buffer a kernel writes (`drawn`, `places`, `thread`) has to place them from the buffer's `_then` as well, where `v.before` is set.
- Long hair that swings (a mane, a tail) is `viewer/mane.js`: guides set on its bones in its body's own file (`HORSE_HAIR` in `creatures/horse/body.js`), kept in `maps/<name>_solid.json` by the `bones` stage, worked out for a whole act as it opens. `off` is how far a guide is held off the body's parts: the finished skin lies 1 to 3 cm outside them, so hair that goes in under it wants more. For one that is ridden or driven, so that nobody knows where it will be next, `swinging()` in the same file works it out as it goes (`step(dt, at, by, facing)`, `reset()`); `viewer/ridden.js` judges it.
- One that is also seen from far off: `tools/further.sh <creature> <name> <cell> <evens>` makes it again with a coarser skin, as it is sculpted. `viewer/costskins.js` tells what each costs the GPU, pass by pass, and pictures them. The shells of a coat are the most of it: `furred(..., { shells })` draws fewer.
- Before a new file is written: is there one of that name? `motion/solid.js` was once written over, and the robin's worm was broken by it; `motion/reach.js`, and the reef and the bloom could not be judged. `cpu 60 judge/whole.js $H` finds it in two seconds: every name that a file takes out of another is there, and every script this guide calls. After a file that many share is changed, `viewer/checkall.js` opens every act of every creature.
- Lips that gape at the corner of a shut mouth, or a line as straight as a cut: give `mouth()` (`bodies/jaw.js`) a curved `line`, and `meets: true`, which draws each lip's measured edge onto that line. Fat round lips have their edges far apart: lay a slim roll along each, widest close by the line, and give `groove: 7` (the croon). Without `meets` a jaw is swung shut about its hinge.
- A folded leg gets the corners of its bones by itself (`k_joints` in `lib/look/carry.bk`): knees, elbows, hocks and wrists of bones named `leg<n>.1` and `.2`. A limb named otherwise bends like a hose.
- Strands from lip to lip in an open mouth: the cut is thinner than a cell of the clay somewhere, mostly at the cheeks. Make `wide` or `gap` larger, and the jaw deeper if the cut then eats it. Look at the mouth open, from the side and from the front.
- A new creature with wings of skin: its wing's numbers go in `lib/look/wingspecs.js`, and its name in `WING` (`bodies/clay.js`), `WINGS` (`lib/look/furred.js`) and the list in `judge/judgeskin.js`. Left out of one, it has no wings there, and nothing says so.
- A leg folded into the body in the air: `cpu 60 judge/judgeskin.js $H <act> 1 <at> <at> '' '{"fore":[[upper,lower,out,foot], ...]}'` tries poses of that leg at one moment and prints the cm² each puts through it (`[[]]` is the pose it has now, with its angles).
- A curtain at the back of an opened mouth: the little there is of its back wall is drawn out. `deep: [x, half wide]` (`mouth()`) goes on in behind its lips' corner to a throat, whose floor is its jaw's.
- A face that says nothing: give it brows and the corners of its mouth as bones of their own (`brow±`, `smile±`, in `creatures/giant/head.js`), and score them by themselves (`acts/countenances.js`): a breath before the rest of it moves, and the last of it to go.
- An eye buried in its head, though by its pixels it lies on it: every big piece melts outward. Keep the skull's and the cheeks' fronts behind the eye, put what is round it there last with little `melt`, and cut a hollow for it.
- Lines drawn on a face with a pen: no wrinkle is as deep at its ends as at its middle, nor two alike. Give each its strength from noise stretched along it.
- Teeth through a shut mouth: there is no room in it. Hang them on `gums` (`bodies/jaw.js`), which draw them back as it shuts.
- A still picture from `screenshot()` is drawn anew and shows no lag. What is seen in play is `scene.toImageData()` after the frames before it have been drawn.
- A mirrored mesh lit inside out: build it with its corners the other way round; do not scale by -1.
- The inside of a mouth painted on the outside of a thin jaw: `inside` (`bodies/jaw.js`) goes by how far a place is from the lips and whether it faces up or down, and both faces of a thin jaw are near. Give `mouth()` its `lips: [[x, how far out]...]`, in pixels of its side drawing: nothing further out than that is painted as inside. `own.js` prints it, measured from the skin, when it is asked for `lips`.
- What hangs in a mouth (a baleen fringe, long fangs) and stands out through it shut: give it a bone of its own that is slid or folded away by how far the jaw is open, eased, as the drifter's `gum` is in `motion/swim.js` and the coil's `fang` in `motion/slither.js`. Tied to the jaw's angle straight, it snaps.
- Barbels, tassels, lappets that lift out of the skin by their roots: one bone for several turns them all about one place. A bone each, at its own root.
- Two things that must fit (a bill in a flower, a hand on a handle): work out where the one has to stand from where the other is, and key only how far apart they are. `motion/sips.js` keys its bird by which side of the cane it is on and how far its bill is from the flower's throat, and it cannot miss.
- It feeds, and its mouth never comes to the food: the judge prints how near its muzzle comes to the ground. That is the number to look at; from most sides a still hides it.
- Its feet cut off by the picture's edge: `aside` in an act's entry moves what is looked at, in metres. Read the `at` that `look.sh` prints, and leave its feet in.
- A back that looks stiff though it moves (the gait's judge says how many degrees `its trunk gives`; good walkers give 7 to 15): nothing on the skin shows it. Give it something that does: ribs, a fold at the flank, a pattern, plates that slide.
- A thing that belongs to one set down or carried and is drawn at the middle of the world: ask the creature's `carried(bone)`, which knows.
- A shell that bends with the spine under it: name its bone as the body's `stiff` (the tor's `loin`, in its `make`). What is laid on that bone alone goes with one sample of the chain, and does not bend.
- A trunk made of measured pieces that shows rings where they meet: more `melts` (`measured()`, `bodies/measured.js`); a big one wants 0.05 to 0.08.
- A wing of skin whose colour burns out to white against the light: its `look.see.x` (`lib/look/wing.bk`) is how much light comes through it. The shear's thin wings have 1.45; give less to a thick or dark one. `glow` is the hue it goes to along it, and how far.
- A creature with a light of its own: its coat's `at()` (`creatures/<name>/coat.js`) gives the light in its skin where it would give hair, as the drifter's and the lume's do.

## 6. Finish it

Give it a place to be that belongs to it (`viewer/shore.js`, `viewer/fen.js`; each is a kind of going in `MAKE` in `viewer/main.js`), with ground that has detail at the creature's own size. Then:

    bash viewer/check.sh <name>      (pictures of every act in film/view.jpg, and what a frame costs)

`viewer/cost.js` says what that cost is made of.

Look at every act from at least two sides, near and far. Look for: parts going through each other, dotted lines and shimmer in fine detail at a distance, feet off the ground, joints that pinch.

For other apps to have it: give it an edition in the `skins` of its `creature.jsonc` (the next one, if it was made anew), then `bash tools/pack.sh <name>`, which makes its skin about a sixth of the size and reads it back, and `viewer/sameskin.js`, which draws both and says whether they look alike. `film/assets/` is then what goes to the public dataset `wlejon/bro-assets`, by its owner's word only.

Keep to 16 ms a frame. Work done for every vertex belongs on the GPU; in JS, keep inner loops in small functions that take plain numbers.
