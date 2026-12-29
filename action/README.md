# action/: seeing whether a blow is any good

The judges in `judge/` know how a creature carries itself. They say nothing of a blow: whether the whole body does it, whether it lands when it counts, whether what is hit answers. This folder measures that from a track (where every joint and the weapon was, moment by moment) and says it in words.

    bash tools/action.sh <track.json> <out.jpg>      the finds of every blow in it as text, and a sheet of the one with the most (or: a third word, which one, from 1)

`measure.js`: `measure(track)`; its head says what a track holds. `sheet.js`: `drawSheet(track, measured, pictures, canvas)` and `told(track, measured)`. A track file is one track or a list of them, one for each blow. Record at 120 a second: at 60 a blade that goes 45 m/s moves 75 cm between two moments.

## What it finds

Each find has a moment, a sentence, and how bad it is (1 is the limit of what passes). It is where to look, not a verdict.

| find | what it means |
|---|---|
| stop | the weapon all but stops on its way, other than where it turns back from the wind-up |
| dead hips, dead shoulders, no weight, planted | only the arm strikes |
| order, at once | hips, shoulders, hand and tip do not follow each other |
| no wind-up, cut short | nothing before it, or nothing after it |
| falls | its weight is outside its feet |
| slides | a foot goes over the ground without being lifted |
| jolt | a joint is not where the moments beside it say |
| miss, late | it counts as a hit and the weapon is not there, or not then |
| goes through, sinks in, lies in it | the weapon is inside what it hit: at the blow, at any time, after it. The last two ask the thing as it is drawn (`solid`) |
| meets nothing, no answer, wrong way | the weapon keeps its speed; what is hit does not move, or not the way it was struck |
| late to begin | nothing is seen to happen soon after the key |

## How to use it

1. Record the act and make two pictures: the sheet, and a strip of 16 to 32 stills over the act, each large enough to see the feet and the hands.
2. Look at the strip **before** reading the finds, and write down what is wrong. The finds pull the eye to themselves.
3. Read the finds. For each, look at the still nearest to it.
4. What was seen and not found is a find that is missing: write it, then **put the fault back and see that it is told**. One that has never spoken has not been tested.
5. When a joint will not come right after two tries, print where it is, moment by moment, before the third.
6. Look from the other side as well, then film it with whatever goes with it (trail, bits, sound) and look at stills of the film. Faults live in what is added last.
7. Joins are worse than blows: judge three in a row, on something and in the air.

## How each fault was found

From making a sword strike of a person, 2026-12. *Seen*: in stills. *Measured*: a number said so. *Read*: from the code. Nobody here has watched it move at speed: it is judged from stills and numbers.

| fault | how it was found | before | after |
|---|---|---|---|
| feet and hips do nothing | seen in the first strip, then measured | 0 cm | hips go 20 to 38 cm |
| stop and go: the blade halts at every pose it was given | read, after a person had called it "robotic"; then measured. Not seen in stills | 6 humps of speed | one draw-back, one strike |
| a heavy blow counts before the blade is there | measured | 208 ms | 9 ms |
| the blade goes into the post | measured | 15 cm | 3 cm |
| an elbow flips to its other side | measured (jolt), then seen in the still at that moment | 187 to 227 mm | gone |
| feet cross as the next blow begins | seen, and measured (falls: 36 cm outside its feet) | | gone |
| every second blow is the same cut | seen. Nothing measures it | | three different cuts |
| the trail lies over the head | seen, and only in the film | | drawn only ahead of the body |
| the post swings back into the resting blade | seen in the film; the measure said nothing | 8 cm | none |
| the overhead cut is sunk in the straw | in the first film's stills and **passed over**; measured once the measure was right | 16 cm | 2 cm |

`before.json` is the strike as it was, three blows on the post: `bash tools/action.sh action/before.json before.jpg` tells most of the above.

![the strike as it was](before_light.jpg)

### What was wrong in the looking

- **The measure asked the wrong post.** It was told a post 56 cm tall; the one drawn was 112 cm, as `Mesh.cylinder` takes half a height. Every contact find was right about a thing nobody saw. The shape struck at and the shape drawn now come from the same numbers.
- **A new find was silent on the fault it was written for.** Putting the fault back showed it within a minute, and that is how the wrong post came out.
- **Three tries at a jolt that was none.** An elbow told as 21 mm off its path at the start was mended by its thumb, by its easing and by where it starts from, and did not change. Printed moment by moment, the elbow goes back as the hand comes up, quickly. It is still told, and is left.
- **Too strict**: `planted` spoke of one who already stood ready to strike; `jolt` of any quick bend; `miss` of a blade 1 cm away from a post that was swinging. Each limit was changed after looking at the still, not before.

### What it cannot say

Whether it looks good, whether it is fit for who does it, whether the face goes with it, whether two blows are alike. It has been tried on one-handed sword cuts against a post that gives, and in the air: not on a partner, a parry, a grapple or a fall.
