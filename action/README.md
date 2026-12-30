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
| hurts | a joint is turned further than anybody's goes (`joints.js`, `REACH`) |
| gives | a joint could be there, but not hold what the hit sends back through it (`HOLD`) |

| no brace, by the hand, by the tip | the pose is possible and would push nothing: feet under the hips, or the blow lands where the weapon has no swing (`force.js`) |
| lands before it stands, turns in the air | the fore foot is not down when the weapon lands, or when the hips turn fastest (`ground.js`) |
| dragged | with nothing in the way, the hips turn back while the weapon goes on: it leads him (`ground.js`) |
| swaps | the feet change places under a body that goes nowhere |
| floats | a foot hangs in the air for longer than a step takes |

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

### After somebody had watched the film

The one it was made for said: much better, but stiff, and at angles that would break bones; hands, feet and head bad. The measure had told none of it, and neither had the one looking at the stills. What came of it:

| fault | how it was found | before | after |
|---|---|---|---|
| wrist and forearm turned past what they can do | told by the person; then `joints.js` was written, and measured it | wrist 109 to 178°, forearm 169 to 180° | none past its limit as it hits; a wrist 8 to 10° past for a moment in two blows |
| an angle is out of limits in every pose tried by hand | measured | | `Grip`: elbow, slant of the haft and edge are left to the arm, which takes what is easiest |
| the forearm turns over as the elbow straightens | measured. Its cost was left out for an almost straight arm | 147° | none |
| the free elbow stays on the wrong side | measured. The search only went downhill | 89° across | none |
| **feet put up on their toes were bent the wrong way** | measured (`hurts: ankle`), and disbelieved: it grew when the heel was raised. Then read: the sign was wrong | 110° | none |
| **soles stayed where the feet had stood**, as pink strips on the ground | in every strip since the feet had toes, and **passed over as shadow**; seen when one foot was enlarged three times. 6250 places of the skin were held by no bone | | every place's weights come to 1 |
| muscles that swell tore the skin | seen; the same picture at no swelling at all showed it was not the swelling. The skin had been told of fewer bones than it named | | gone |
| the hinder foot hangs in the air as the heel comes up | seen in the film | 5 cm | on the ground |

Of the second film it said: the legs are limp, and an arm like that would have no impact. Every joint was within its limits by then; nobody had asked whether the pose could **carry** the blow.

| fault | how it was found | before | after |
|---|---|---|---|
| **legs that hold nothing** | told by the person; then `force.js` was written, and measured it | hinder foot 4 cm behind the hips, knees almost straight | 30 to 47 cm behind, fore knee bent 41 to 55° |
| **it lands by the hand** | told by the person, then measured | down to a fifth of the blade | 63 to 73 % of the way from hand to tip |
| dents before the elbow, a shelf at the hip | told by the person. Skin shared by two bones falls in as they turn apart | | a bone half way between them at each joint |
| he stands on one leg, the other hanging | seen, and only in the air: on the post the blow with the other foot ahead never came. It was a passing step by a body that is kept in its place, so both feet changed places on the spot, twice | | no such step; `swaps` tells it |
| the hinder knee snaps as the hips go by | measured (jolt), then printed moment by moment: two rules each lifted the heel, and between them it dropped | 93 mm | 51 mm in one blow in the air, none on the post |
| a foot tipped over past upright | measured (hurts) at the first run after a cure: what was held from the last moment was added to again at each | 180° | gone |

Of the third film it said: the sword lands before the foot is planted, and it is the planted foot that lets the core twist and the arm strike; the sword leads the character, who is limp behind it; the hand does not hold the haft; the face shows no focus. Every pose could carry a blow by then. Nobody had asked **when** each part did its share.

| fault | how it was found | before | after |
|---|---|---|---|
| **it lands before it stands** | told by the person; then `ground.js` was written, and measured it | fore foot down 25 ms before it lands in one blow, 25 ms after it in another | 84 to 359 ms before |
| **the hips are spent on the wind-up** | measured, once the moments of foot, hips, chest and tip were printed side by side | hips fastest 100 to 142 ms before the foot is down | with the foot down, or within 8 ms of it |
| **the weapon leads him** | told by the person, then measured, in the back cut in the air | hips turn back 12° while the blade goes on | 0° |
| the hand is a ring about the haft | told by the person; four ways of closing it drawn in rows from four sides, one chosen by eye. Nothing measures it | | fingers and thumb closed on it |
| the face says nothing of the blow | told by the person. Nothing measures it | one face | calm, set, teeth together, a cry as it lands, set |
| a light cut from overhead goes too far in its time | measured (goes through) | 60 m/s, 15 cm in | a shorter cut for the light blow, 37 m/s |
| the search was steered by a fault of the program | its numbers did not agree with those of the act; one was printed moment by moment, and was not a number | a free hand told as turned 179° | the hand had been right |

`third.json` is that strike, three blows on the post: `bash tools/action.sh action/third.json third.jpg` tells the first two.

What to take from it:

- **Ask first when the foot is down.** Then the hips, the chest, the hand, the tip, in that order; only then the joints. A right pose at the wrong moment is a wrong blow.
- **When a search and a picture disagree, doubt the search**: print what it sees before running it longer.

- **Possible is not strong.** Ask of every hit what stands behind it, and where on the weapon it lands.
- **A film shows only the acts that are in it.** Look at every blow in every order, not only the ones to be shown.
- **Two finds may have one cause.** The hanging foot of one blow and the floating foot of the next were the same swap.

- **A body without shape hides its angles.** They could be seen only once it had an adult's build: shoulders, elbows, a wrist.
- **When a find gets worse as its cure grows, the sign is wrong.** Do not turn it down; read the line.
- **Enlarge hands and feet** three times or more, always. What is a few pixels on a sheet is taken for shadow.
- **Turn a thing off wholly before mending it.** If the fault stays, it is elsewhere.
- **Lay it beside a drawing of the same view.** Alone, a head looks passable; beside one, too wide, its eyes too far apart, no jaw.

`before.json` is the strike as it was, three blows on the post: `bash tools/action.sh action/before.json before.jpg` tells most of the above.

![the strike as it was](before_light.jpg)

### What was wrong in the looking

- **The measure asked the wrong post.** It was told a post 56 cm tall; the one drawn was 112 cm, as `Mesh.cylinder` takes half a height. Every contact find was right about a thing nobody saw. The shape struck at and the shape drawn now come from the same numbers.
- **A new find was silent on the fault it was written for.** Putting the fault back showed it within a minute, and that is how the wrong post came out.
- **Three tries at a jolt that was none.** An elbow told as 21 mm off its path at the start was mended by its thumb, by its easing and by where it starts from, and did not change. Printed moment by moment, the elbow goes back as the hand comes up, quickly. It is still told, and is left.
- **Too strict**: `planted` spoke of one who already stood ready to strike; `jolt` of any quick bend; `miss` of a blade 1 cm away from a post that was swinging. Each limit was changed after looking at the still, not before.

- **Turning is not sliding.** A foot that turns on its ball was told as one that slides; now the ball of the foot is asked as well. And a blow that comes straight down says nothing of which way a thing on a pole should lean, so `wrong way` speaks only of blows that go level.

### A new body under the same motion

The strikes were then given to a sculpted body, with other proportions, and shown in a landscape. What that taught:

- **A motion is tuned to one body.** On the new one the second cut missed by 2 cm and the heavy one landed before the foot. Tune again for each build, from every way the blow can begin: from standing at ease, from the stance, and hard upon the blow before it. A search that never began from ease left a shin that jumped 74 mm there.
- **"Late" and "goes through" were one fault.** The heavy cut scraped down the side of the post. It touched early, and coming off it went through the straw. Print, moment by moment, how far the blade is from the thing, and on which side: the cause is plain at once. The search had never been asked to come down on the middle.
- **Aim at where a thing stands, not at where it leans just now.** It has swung back by the time the blade is there.
- **Layers of clothing must bend by one rule.** Making only the outer one stiffer brought the shirt and the skin out through it. Take away what is wholly covered, and look at the hands and feet after each cut made by place: one such cut took the side of a foot.
- **If a fault does not change at all, the wrong part was mended.** Skin that showed through the chest belonged to the head's mesh, not the body's.
- **Judge stills before motion.** Eyes, mouth, hands and feet, large, from four sides, then every feeling side by side. Eyes stay on what is to be hit from the first moment; without that no strike looks meant.

### Getting about: walking, running, turning, riding

From people, animals and riders in a game's world, 2026-12-30. Nothing in `measure.js` speaks of these; each was seen in stills or by a person at the keys, and the number that settles it is given.

| fault | how it was found | what it was |
|---|---|---|
| legs trail when one steps sideways, "breaks the leg" | a person, in the first minutes | the legs walked where the *chest* looked. Hips and stride go where the body travels, the chest keeps looking ahead |
| jagged up and down on a slope | a person | the drawn height was the height of the ground under the middle. The body rides on a spring, each foot asks for its own ground |
| some figures shake as they move, others do not | a person; nobody could say which | those posed only every 2nd to 5th frame (far off, to save time) stood still between while the eye moved smoothly past them. What is not posed anew must still be carried along by as much as it has gone |
| a body folds up, a head goes missing, after a blow | a person, once; then a strip taken at 30 frames a second | springs stepped by adding (`v += a * dt`) run away when a frame takes about 30 ms or more. Step a spring by its exact solution |
| a head vanishes beside a crowd | stills in third person | the camera was pushed forward by people who stood behind, into the head. A camera passes people, and does not draw who is in between |
| cloth comes through the leg in a stride | stills at the widest step, from the side | a skirt cannot be a shape turned with the hips. Strings laid round *both* legs, longer than the straight way between two of them |
| two people hand something over into the air | stills at the moment of giving | they stood as far apart as the counter was deep plus a step. Measure hand to hand at the moment, and make the *furniture* fit the arms |

What it taught:

- **Look at the slowest frame rate that anybody has.** Most of what shook or folded did so only at 30 frames a second, and the stills had been taken at 60. Run each strip again with frames twice as long.
- **"It shakes" is a question of who, how far off and whose eye.** The one who sees it may not know. Near and far, one's own and others', animals and people take different ways through the code: compare those first.
- **Walking is solved by people who walked.** A cycle built from sines was mended for days and stayed stiff. Where a project may hold recordings, a recorded walk, run, side step, start and stop, with the feet then held to the ground, was better the same evening. What must still be made is what lies between: the push off the standing foot, the lean into it, hanging back over the heels to stop, small steps to turn about.
- **Speed belongs to the game, not to the clip.** How long two steps last goes with the speed (1.3 s at 0.84 m/s, 1.0 s at 1.65, 0.67 s at 4.1, 0.48 s at 7.2), how far they reach follows from it, and walk, brisk walk, jog and run are blended by the speed. The feet then stay where they are put.
- **Nobody walks alone.** Half of what looks wrong in a street is not the gait: people through each other, through a crate, wedged at a corner they only touch. Count, over a thousand people and a minute, how many are inside something; slide along what is touched instead of stopping.

### What it cannot say

Whether it looks good, whether it is fit for who does it, whether the face goes with it, whether two blows are alike. It has been tried on one-handed sword cuts against a post that gives, and in the air: not on a partner, a parry, a grapple or a fall.
