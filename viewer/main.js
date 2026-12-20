// The creatures, live: pick one, pick what it does, look at it from anywhere, at any pace.
import { sceneViewport, orbitRotation } from "/kit/viewport3d.js";
import { HOME as BASE } from "../tools/home.js";
import { recorder } from "./record.js";
import { BUG } from "../bodies/bugs.js";
import { shell as found } from "./shell.js";
import { moth } from "./moth.js";
import { FLIER } from "../bodies/flies.js";
import { BIRD } from "../bodies/birds.js";
import { bough } from "../bodies/bough.js";
import { flight } from "../motion/flight.js";
import { FLY } from "../acts/flyspecs.js";
import { perch } from "../motion/perch.js";
import { PERCH, SOAR } from "../acts/birdspecs.js";
import { soar } from "../motion/soar.js"; import { sipping } from "../motion/sips.js"; import { trumpets } from "./trumpets.js";
import { trip } from "../motion/trip.js";
import { TRIP } from "../acts/tripspecs.js";
import { pieces } from "./pieces.js";
import { furred, gaited, live } from "../lib/look/furred.js";
import { HAIRED, mane } from "./mane.js";
import { DUO, duo } from "../motion/duo.js";
import { gone, fallen, stick, crust } from "./gone.js";
import { breaking, dusty } from "./breaks.js";
import { riding, standing } from "./ride.js";
import { egg } from "./egg.js";
import { fire } from "./fire.js";
import { place } from "./places.js"; import { canopy } from "./canopy.js"; import { meadow } from "./meadow.js"; import { starred } from "./starred.js"; import { hundred } from "../motion/hundred.js"; import { ROCK, sitting } from "../motion/rime.js"; import { snowfall } from "./snowfall.js"; import { smoke } from "./smoke.js"; import { heard } from "./heard.js"; import { marksOf } from "../sound/marks.js"; import { mirrored, REED } from "../motion/mirror.js"; import { pond } from "./pond.js"; import { brooding } from "../motion/brood.js"; import { young } from "./brood.js"; import { hatching } from "../motion/hatch.js"; import { shell } from "./hatch.js"; import { hive } from "./comb.js"; import { HIVE } from "../motion/hive.js";
import { cloudsea } from "./cloudsea.js";
import { lanterns } from "./lantern.js";
import { shore } from "./shore.js";
import { fen } from "./fen.js";
import { goo } from "./goo.js";
import { cloak } from "./cloak.js";
import { stones } from "./stones.js";
import { pips } from "./pips.js";
import { PIPS } from "../acts/pipacts.js";
import { flame } from "./flame.js";
import { foraging } from "../motion/forage.js";
import { worm } from "./worm.js";
import { paper } from "./paper.js";
import { rain } from "./rain.js";
import { isle } from "./isle.js";
import { shade } from "./shade.js"; import { sail } from "./sail.js"; import { sailing } from "../motion/sails.js";
import { STRUTTER } from "../bodies/strutter.js"; import { strutting, STRUTS } from "../motion/strut.js";
import { unseen } from "./unseen.js";
import { wire } from "./wire.js";
import { casts } from "./casts.js";
import { COLD, steam } from "./steam.js"; import { wisp } from "./wisp.js";
import { flock } from "./flock.js";
import { bones } from "./bones.js";
import { COURT, courted } from "../motion/court.js";
import { HUNT, into } from "../motion/hunt.js";
const fs = require('fs'), HOME = bro.app.dir ?? BASE, read = (f) => fs.readFileSync(`${HOME}/${f}`, 'utf8');
const PIECE = read('viewer/piece.bk'), FUR = { carry: read('lib/look/carry.bk'), hook: read('lib/look/furred.bk'), wing: read('lib/look/wing.bk') };

const CROWD = {
    // (The great one first; those far off small in the dark.)
    lanterns: { time: 48, beat: 3.6, when: [12, 22, 29, 34], centre: [0, 2.6, 0], wide: 6.4, at: [[0.1, 3.0, 0, 0.8, 0.1], [-2.2, 2.4, -1.4, 0.5, 0.7], [2.3, 3.3, -1.8, 0.6, 0.3], [-1.1, 1.75, 1.3, 0.26, 0.95], [1.6, 2.0, 1.0, 0.3, 0.75], [-3.6, 3.9, -4, 0.7, 0.2], [3.9, 2.5, -4.6, 0.55, 0.98], [0.5, 4.9, -5, 0.6, 0.65], [-6.4, 3.4, -8, 0.8, 0.8], [6.8, 4.4, -9, 0.9, 0.15], [-1.8, 5.6, -11, 0.8, 0.35], [2.6, 3.3, -13, 0.8, 0.7], [-9.5, 5.2, -15, 1, 0.1], [10, 6.2, -17, 1, 0.6], [-4.5, 7.4, -19, 1, 0.9], [4.2, 7.6, -22, 1.1, 0.25]] },
};
/** What there is: each creature, and what each can do (how, and the name it has in its specs). */
const ALL = [
    ['Invented', [['Highland shear', 'shear', {
        'Leave its ledge, soar and land': ['course', 'shear_soars', { where: 'spires', light: 'alpine', from: [0.95, -0.08], wider: 1.25, aside: [0, -0.1, 0] }],
        'Make itself plain across the gap': ['course', ['shear_signals', 'shear_answers'], { where: 'spires', light: 'alpine', from: [1.18, -0.05], near: ['chest', [0, 1.1, 0.2], 3.8], wider: 1.55, aside: [0.55, -0.05, 3.0], stands: { at: [1.5, 9.2], turn: Math.PI - 0.16, scale: 0.96 }, eye: [[0, 1.0, 0, 0], [3.0, 1.08, 0.08, 1.0, [0.1, -0.4]], [7.4, 1.18, 0.08, 1.2, [0.35, 1.2]], [12.4, 1.05, 0.1, 1.0, [0.0, -0.3]], [17.8, 1.02, 0, 1.6, [0.2, 0.4]]] }],
        'Caught by a gust': ['course', 'shear_gust', { where: 'spires', light: 'alpine', from: [0.72, -0.06], wider: 1.18, aside: [0, -0.15, 0], eye: [[0, 0.96, 0.05, 0], [8.2, 0.92, 0.02, 0.9], [11.2, 1.38, 0.05, 0.7], [17.2, 0.98, -0.04, 1.4], [20.6, 0.84, 0.14, 1.0, [0, 0.15]], [23.8, 1.02, 0.05, 1.6]] }],
        Walk: ['stride', 'shear_walk', { where: 'spires', light: 'alpine', from: [1.05, -0.06] }],
        'Open and fold': ['opening', 'shear_walk', { where: 'spires', light: 'alpine', from: [1.05, -0.06] }],
    }], ['Tidal shoal', 'shoal', {
        'Skim the flat': ['course', 'shoal_feeds', { where: 'flats', light: 'tide', from: [0.85, -0.05], wider: 1.24, aside: [0, -0.62, 0.22], eye: [[0, 1.0, 0, 0], [5.0, 0.92, -0.12, 1.2, [0, 0.22]], [12.4, 0.98, 0.05, 1.2, [0, 0.1]], [18.5, 0.94, -0.1, 1.4, [0, 0.2]], [24.0, 1.02, 0, 1.6]] }],
        'Something in the sky': ['course', 'shoal_sky', { where: 'flats', light: 'tide', from: [0.64, -0.04], wider: 1.26, aside: [0, -0.66, 0.15], eye: [[0, 1.04, 0, 0], [6.0, 0.96, -0.04, 1.0, [0, 0.08]], [14.4, 0.94, 0.06, 1.0, [0, 0.1]], [20.5, 1.04, 0, 1.6], [25.4, 0.96, 0.06, 1.2, [0, 0.12]], [30.0, 0.92, 0.02, 1.0, [0, 0.15]]] }],
        Walk: ['stride', 'shoal_walk', { where: 'flats', light: 'tide', from: [1.05, -0.05] }],
    }], ['Cliff glider', 'glider', { 'At its cliff': ['cliff', 'glider_cliff', { where: 'shore' }], Leap: ['cliff', 'glider_cliff', { where: 'shore', part: [7.2, 14] }], Dance: ['course', 'glider_dances', { where: 'snow', light: 'snow', from: [0.8, -0.06], wider: 1.1 }], 'Meet its shadow': ['course', 'glider_shadowed', { where: 'snow', light: 'day', from: [-0.6, -0.3], wider: 1.25, eye: [[0, 1, -0.5, 0, [-0.5, -0.4]], [5.6, 1.08, -0.6, 1.6, [-0.95, -0.8]], [15.2, 1.6, -1.5, 1.9, [-1.5, -1.2]], [20.6, 1.1, -0.65, 1.9, [-0.9, -0.75]], [24.2, 0.86, -0.75, 4, [-0.8, -0.65]]] }], 'Put its wings on for a coat': ['course', 'glider_cold', { where: 'snow', light: 'dusk', from: [-0.6, -0.04], wider: 1.15 }], Walk: ['stride', 'glider_walk'], 'Open and fold': ['opening', 'glider_walk'] }], ['Fen hunter', 'hunter', { 'Hunt on its fen': ['fen', 'hunter_hunt'], 'Catch a scent': ['fen', 'hunter_scents'], 'Hunt its own tail': ['fen', 'hunter_tail'], 'Miss, and hope nobody saw': ['course', 'hunter_misses', { where: 'fen', light: 'low', from: [0.62, 0.0], wider: 1.0, eye: [[0, 1, -0.25], [5.5, 1, -0.35, 3, [0, 0.5]], [10.2, 1, -0.25, 1.5], [14.9, 0.56, -0.27, 1.2, [0.1, 0.95]], [21.6, 1.05, -0.2, 1.6]] }], Run: ['stride', 'hunter_run'], Walk: ['stride', 'hunter_walk'] }]]],
    ['Four legs', [['Horse', 'horse', { 'Roll on its back': ['course', 'horse_rolls', { where: 'plain', light: 'low', from: [0.95, -0.1], wider: 1.3, aside: [0.05, -0.5, 0], eye: [[0, 1, 0, 0], [9.5, 0.86, 0.12, 4], [24.6, 1, 0.05, 3]] }], 'Call for the others': ['course', 'horse_calls', { where: 'plain', light: 'low', from: [0.95, -0.04], wider: 1.35, aside: [0, -0.5, 0.2] }], 'Rear at something in the grass': ['course', 'horse_rears', { where: 'plain', light: 'low', from: [1.1, -0.04], wider: 1.5, aside: [0, -0.4, 0.2] }], 'Graze, and look at the evening': ['course', 'horse_grazes', { where: 'fen', light: 'low', from: [0.9, -0.05], wider: 1.35, aside: [0, -0.6, 0.25] }], Walk: ['stride', 'horse_walk'], Trot: ['stride', 'horse_trot'], Canter: ['stride', 'horse_canter'], Gallop: ['stride', 'horse_gallop'] }], ['Fawn', 'fawn', { 'Stand up for the first time': ['course', ['fawn_rises', 'hind_licks'], { where: 'fen', light: 'early', from: [0.75, -0.16], wider: 0.8, aside: [0, -0.25, 0.1], eye: [[0, 0.66, -0.15, 0, [0, 0.3]], [4.8, 0.78, -0.05, 2.2, [0, 0.3]], [18.8, 0.86, 0, 2, [0, 0.25]], [30, 0.98, 0.05, 4, [0, 0], 0.5], [43, 0.85, 0.05, 4, [0, 0], 0.75]] }], 'Dream': ['course', 'fawn_dreams', { where: 'fen', light: 'early', from: [1.0, -0.1], wider: 0.38, aside: [0, -0.08, 0.2] }], 'Wait where it was told to': ['course', ['fawn_waits', 'hind_returns'], { where: 'fen', light: 'low', from: [1.2, -0.1], wider: 0.86 }] }], ['Red deer', 'hind', { 'Hear something': ['course', 'hind_listens', { where: 'fen', light: 'low', from: [0.85, -0.05], wider: 1.1, aside: [0, -0.15, 0.2] }],'Leap, skid, turn': ['course', 'hind_flight'], Gallop: ['stride', 'hind_gallop'], Walk: ['stride', 'hind_walk'] }], ['Stag', 'stag_alone', { 'Roar, and be answered': ['course', ['stag_roars', 'stag_answers'], { where: 'fen', light: 'dawn', mist: 0.45, from: [-1.35, -0.02], near: ['chest', [0, 1.15, 0.75], 4.2] }] }],['Mouse', 'mouse', { 'Wash its face': ['course', 'mouse_washes', { where: 'garden', light: 'low', from: [0.7, -0.08], wider: 0.78, aside: [0, -0.1, 0] }],Bound: ['stride', 'mouse_bound', { where: 'garden', light: 'early', from: [0.95, -0.06] }], Trot: ['stride', 'mouse_trot', { where: 'garden', light: 'early', from: [0.95, -0.06] }] }], ['Elephant', 'elephant', { 'Come upon the bones of another': ['course', 'elephant_mourns', { where: 'plain', light: 'low', from: [1.1, -0.07], wider: 1.14, aside: [0, -0.42, 0.66] }],'Come upon somebody small': ['course', ['elephant_minds', 'mouse_minds'], { where: 'plain', light: 'low', from: [0.5, -0.07], wider: 1.0, aside: [0, -0.3, 0], stands: { at: [0, 1.79], turn: 0.5, scale: 0.06 }, eye: [[0, 0.85, -0.2, 0], [5.0, 0.34, -0.63, 2.6, [0, 0.8]], [10.5, 0.75, -0.25, 0.9, [0, 0.5]], [12.4, 0.36, -0.63, 1.8, [0, 1.25]], [17.6, 0.6, -0.48, 1.6, [0, 0.7]], [21.4, 0.8, -0.3, 1.2, [0, 0.6]], [24.2, 0.36, -0.6, 1.2, [0.05, 1.3]], [28.9, 0.85, -0.3, 2.4, [0, 0.4]]] }],'Throw dust on its back': ['course', 'elephant_dusts', { where: 'plain', light: 'low', from: [0.95, -0.06], wider: 1.2, aside: [0, -0.3, 0.12] }],Walk: ['stride', 'elephant_walk'] }]]],
    ['From words', [['Great dragon', 'dragon', {
        'Have the hiccups': ['course', 'dragon_hiccups', { where: 'ash', light: 'low', from: [0.85, 0.0], near: ['chest', [0, 1.65, 1.0], 2.7], eye: [[0, 1, 0, 0], [22.6, 1.05, -0.45, 1.6, [0, 0.2]], [26.5, 1, 0, 1.0], [30.8, 1.9, 0, 2.0, [0, 0.8]], [36.4, 0.85, 0.05, 2.4]] }], 'Wake and roar': ['course', 'dragon_roar', { where: 'ash', light: 'low' }], 'Warn you off': ['course', 'dragon_warns', { where: 'ash', light: 'low' }], 'Burn a line, from the air': ['course', 'dragon_strafes', { where: 'plain', light: 'dusk', wider: 1.35, from: [0.95, 0.03] }], 'Burn the field':['course', 'dragon_burns', { where: 'plain', light: 'dusk', wider: 1.0, aside: [0, -0.3, 1.3] }], 'Lie down to sleep': ['course', 'dragon_sleeps', { where: 'ash', light: 'low', from: [0.7, -0.12], wider: 0.66, aside: [0, -0.5, 0.5], eye: [[0, 1.08, 0.1, 0], [8, 0.84, -0.5, 6, [0.4, 0.4]]] }], 'Tend its egg': ['course', 'dragon_tends', { where: 'ash', light: 'low', from: [0.7, -0.16], wider: 0.64, aside: [0, -0.85, 1.1] }],
        'Take to the air': ['course', 'dragon_flies', { where: 'ash', light: 'low', wider: 1.25, from: [0.8, 0.02] }], Walk: ['stride', 'dragon_walk'], 'Open its wings': ['opening', 'dragon_walk'] }], ['Jewel dragon', 'sprite', {
        'Wonder at something': ['course', 'sprite_wonders', { where: 'garden' }], 'Ask to play': ['course', 'sprite_plays', { where: 'garden' }], 'Hide from something': ['course', 'sprite_hides', { where: 'garden' }],
        'Dart about': ['course', 'sprite_darts', { where: 'garden', wider: 1.3 }], Walk: ['stride', 'sprite_walk'], 'Open its wings': ['opening', 'sprite_walk'] }], ['Breaker', 'breaker', { 'Go through a stone': ['course', 'breaker_breaks', { where: 'plain', light: 'low', wider: 1.5, from: [1.35, -0.07] }], 'Hold its ground': ['course', 'breaker_dares', { where: 'plain' }], 'Sleep on its feet': ['course', 'breaker_weary', { where: 'plain', light: 'low' }], Walk: ['stride', 'breaker_walk'] }]]],
    ['Of the night, of the woods', [['Pendle', 'pendle', { 'Through the tops': ['course', 'pendle_swings', { where: 'canopy', light: 'tops', from: [1.2, -0.04], near: ['chest', [0, 3.75, 0], 7] }], 'Hang about': ['course', 'pendle_hangs', { where: 'canopy', light: 'tops', from: [0.55, -0.02], near: ['chest', [0, 3.6, 0], 5.6] }] }], ['Lanterns', 'lanterns', { 'Fall into step, take fright': ['crowd', 'lanterns', { where: 'garden', light: 'night', from: [0.5, 0.02] }] }],['Lume', 'lume', { 'Stalk and flash': ['course', 'lume_stalks', { where: 'garden', light: 'night', from: [0.9, -0.04] }], 'Find one another': ['course', ['lume_calls', 'lume_answers'], { where: 'garden', light: 'night', from: [1.45, -0.1], wider: 1.1, eye: [[0, 1, -0.1, 0], [7, 0.78, -0.22, 5], [21, 0.86, -0.22, 4]] }] }], ['Shag', 'shag', { 'Turn over, and over': ['course', 'shag_tips', { where: 'garden', from: [0.95, -0.16], wider: 1.1, aside: [0, -0.1, 0] }], 'Be glad of nothing at all': ['course', 'shag_frolics', { where: 'garden', from: [0.5, -0.03], wider: 1.45, aside: [0, -0.1, 0], eye: [[0, 0.85, -0.12], [5.6, 1.1, 0, 1.2, [0.4, 0]], [14.9, 0.8, -0.1, 1.6]] }], 'About to sneeze': ['course', 'shag_sneezes', { where: 'garden', from: [0.85, -0.05], wider: 1.12, aside: [0, -0.14, 0.1] }], 'Sulk': ['course', 'shag_sulks', { where: 'garden', from: [0.5, -0.05], wider: 1.1, aside: [0, -0.1, 0] }], 'Reach for something': ['course', 'shag_reaches', { where: 'garden', from: [1.1, -0.03], wider: 1.3 }], 'Trot past something': ['course', 'shag_trots', { where: 'garden', from: [1.1, -0.05], wider: 1.1, aside: [0, -0.12, 0] }] }]]],
    ['Of the ground', [['Giant', 'giant', { 'Go by, and greet you': ['course', 'giant_greets', { where: 'wood', light: 'low', from: [0.35, 0.02], wider: 1.15 }],
        'Laugh till it hurts': ['course', 'giant_laughs', { where: 'wood', light: 'left', from: [-0.35, 0.02], wider: 0.92, aside: [0, 0.35, 0] }], 'Boast to the hills': ['course', 'giant_boasts', { where: 'wood', light: 'left', from: [-0.3, 0.04], wider: 1.05 }], 'Grieve, with nobody by': ['course', 'giant_grieves', { where: 'wood', light: 'dusk', from: [0.75, 0.02], wider: 0.96, aside: [0, 0.25, 0] }],
        'Sit down for a moment': ['course', 'giant_sits', { where: 'wood', light: 'left', from: [-0.55, 0.02], wider: 1.3, aside: [0, -0.16, -0.2] }], 'Dance when nobody looks': ['course', 'giant_dances', { where: 'wood', light: 'low', from: [0.3, -0.02], wider: 1.2 }], 'Take fright at something small': ['course', 'giant_frights', { where: 'wood', light: 'low', from: [0.4, 0.0], wider: 1.1 }] }], ['Coil', 'coil', { 'Rise, sway and strike': ['course', 'coil_rises', { where: 'plain', light: 'low', from: [0.5, -0.03], wider: 0.62, aside: [0.1, 0.5, 0.2] }], 'Wind up and go to sleep': ['course', 'coil_rests', { where: 'plain', light: 'dusk', from: [0.5, -0.2], wider: 0.42, aside: [0, -0.6, 0] }] }]]],
    ['Of the marsh', [['Croon', 'croon', {
        'Swallow a light': ['course', 'croon_wisp', { where: 'fen', light: 'night', from: [0.5, -0.03], wider: 1.25, aside: [0, -0.2, 0.3], eye: [[0, 1.15, 0, 0], [9, 0.95, 0.1, 4], [14.5, 0.85, 0, 2], [20, 1.0, 0.1, 2], [32, 1.05, 0.25, 2], [37, 0.85, 0.2, 3]] }],
        'Sing, and be answered': ['course', 'croon_sings', { where: 'fen', light: 'dusk', mist: 0.5, from: [0.62, -0.05], wider: 1.32, aside: [0, -0.3, 0.15], eye: [[0, 1, 0, 0], [8.0, 0.92, 0.1, 3], [18.8, 0.9, 0.05, 3], [26.5, 0.84, 0.06, 3]] }],
        'Doze, and wake itself': ['course', 'croon_dozes', { where: 'fen', light: 'dusk', mist: 0.8, from: [0.45, -0.04], wider: 1.2, aside: [0, -0.25, 0.2], eye: [[0, 1.05, 0, 0], [12, 0.88, 0.04, 6]] }],
    }], ['Twain', 'twain', { 'Fall out, and make up': ['course', ['twain_quarrels', 'scold_quarrels_a', 'scold_quarrels_b'], { where: 'fen', light: 'low', from: [0.1, 0.0], wider: 0.74, aside: [0, 0.02, 0] }], 'Want to go two ways': ['course', ['twain_parts', 'scold_parts_a', 'scold_parts_b'], { where: 'fen', light: 'low', from: [0.25, 0.0], wider: 0.85 }], 'Be slept on': ['course', ['twain_dozes', 'scold_dozes_a', 'scold_dozes_b'], { where: 'fen', light: 'dusk', from: [0.2, 0.02], wider: 0.66, aside: [0, 0.1, 0] }] }]]],
    ['Of the moor', [['Tor', 'tor', { 'Have a lodger': ['course', ['tor_carries', 'mouse_lodges'], { where: 'moor', light: 'low', from: [1.95, 0.02], wider: 1.05, aside: [0, -0.42, 0.25], rides: { bone: 'loin', at: [0, 1.458, 0.3], up: [0, 0.95, 0.31], turn: 0, ahead: [0, -0.31, 0.95], scale: 0.17, sits: [[-9, 99]] }, eye: [[0, 0.84, 0.16, 0], [4.0, 0.88, 0, 3.5, [0, 0], -1.0], [10.6, 0.8, 0.0, 3, [0, 0], -1.0], [15, 0.84, 0.04, 4, [0, 0.1], -1.0], [20, 0.86, 0, 2, [0, 0.1], -0.8], [28.5, 0.95, 0, 5, [0, 0], -1.0]] }],
        'Sun itself': ['course', 'tor_suns', { where: 'moor', light: 'low', from: [1.25, -0.03], wider: 1.18, aside: [0, -0.25, 0.9], eye: [[0, 1.1, 0.05, 0], [6, 0.9, 0, 5, [0, 0.2]], [20, 0.85, -0.02, 6, [0, 0.3]]] }],
        'Be two stones': ['course', ['tor_meets', 'tor_met'], { where: 'moor', light: 'alpine', from: [-1.35, -0.05], wider: 1.8, aside: [0, -0.3, 0], stands: { at: [0, 2.25], turn: Math.PI, scale: 1 }, eye: [[0, 1.15, 0, 0], [2.5, 1.0, 0, 5], [15, 0.92, 0, 5], [24, 0.82, 0.05, 4], [30.4, 0.95, 0, 2], [36, 0.85, 0, 4]] }], 'Be a stone': ['course', 'tor_stone', { where: 'moor', light: 'alpine', from: [2.15, -0.04], wider: 1.25, aside: [0, -0.3, 0.1], eye: [[0, 1.2, 0.1, 0], [1.0, 0.8, 0, 7, [0, 0.3], -1.35], [13, 0.95, 0.1, 3, [0, 0], -1.25], [23.8, 0.95, 0.1, 1, [0, 0], -1.25], [28, 0.66, 0, 4, [0, 0.3], -1.35], [35, 0.85, 0.05, 2, [0, 0], -1.25], [39, 1.5, 0.2, 6, [0, 0], 0.1]] }] }]]],
    ['Of the tide', [['Stilt', 'stilt', {
        'Cross before anybody is up': ['course', 'stilt_crosses', { where: 'flats', light: 'dawn', from: [0.75, 0.04], wider: 2.5, aside: [0, -2.7, 0.6], eye: [[0, 1.05, 0, 0], [11, 0.62, 1.7, 5], [20.5, 0.62, 1.6, 2], [26, 0.95, 0.2, 4], [33, 1.15, -0.2, 4]] }],
        'Go by in a file, one of them asleep': ['course', ['stilt_leads', 'stilt_second', 'stilt_dozes', 'stiltling_along'], { where: 'flats', light: 'dawn', mist: 3, from: [1.25, 0.03], wider: 3.7, aside: [0, -2.7, -2.2], stands: [{ at: [0.15, -6.2], turn: 0, scale: 1 }, { at: [-0.05, -9.85], turn: 0, scale: 1 }, { at: [1.9, -0.6], turn: 0, scale: 0.42 }], eye: [[0, 1, 0, 0], [13.6, 0.6, 0.6, 4, [0, -2.2]], [22.5, 1, 0, 6, [0, 0]]] }],
        'Wait for its young one': ['course', ['stilt_waits', 'stiltling_follows'], { where: 'flats', light: 'dawn', from: [0.85, 0.03], wider: 2.7, aside: [0, -2.7, -0.6], stands: { at: [0, 0], turn: 0, scale: 0.42 }, eye: [[0, 1.05, 0, 0], [13, 0.95, -0.1, 4], [21.5, 0.72, 0.35, 5], [31.5, 0.95, 0.1, 5]] }] }]]],
    ['Of armour and blades', [['Warden', 'warden', { 'Wake after a long time': ['course', 'warden_wakes', { where: 'ash', light: 'low', from: [0.6, 0.02], wider: 1.1, aside: [0, -0.36, 0.1] }], 'Give one warning': ['course', 'warden_warns', { where: 'ash', light: 'left', from: [0.5, 0.04], wider: 1.2, aside: [0, -0.34, 0.3] }], 'Drill, with nobody there': ['course', 'warden_drills', { where: 'snow', light: 'low', from: [0.45, 0.03], wider: 1.25, aside: [0, -0.42, 0.2] }], 'Wait for someone': ['course', ['warden_holds', 'sprite_perches'], { where: 'plain', light: 'low', from: [0.75, 0], near: ['chest', [0, 1.55, 0.75], 2.5], rides: { bone: 'arm+2', at: [0.12, 1.9, 0.962], up: [0, 0.415, -0.91], turn: Math.PI, ahead: [0, -0.91, -0.415], scale: 0.12, sits: [[8.3, 22.25]] } }] }]]],
    ['Of feathers', [['Suitor', 'suitor', { 'Court one who is hard to please': ['court', 'train', { where: 'garden', light: 'left', from: [-0.85, 0.0], aside: [0, 0.05, 0] }] }]]],
    ['Of cloth', [['Wraith', 'wraith', { 'Get up, and find nobody in it': ['wraith', 'wraith_rises', { where: 'ash', light: 'left', from: [0.25, 0.02], wider: 1.25, aside: [0, 0.08, 0] }], 'Dance with somebody who is not there': ['wraith', 'wraith_dances', { where: 'ash', light: 'dusk', from: [0.2, 0.02], wider: 1.2 }],
        'Stand up to the wind': ['wraith', 'wraith_wind', { where: 'ash', light: 'left', from: [0.5, 0.02], wider: 1.5 }] }]]],
    ['Many of them', [['Pips', 'pips', { 'Wake to a seed coming over': ['many', 'pips_seed', { where: 'snow', light: 'snow', from: [0.2, -0.2], wider: 1.15 }], 'Make one big one of themselves': ['many', 'pips_tower', { where: 'snow', light: 'snow', from: [0.15, -0.06], wider: 1.3 }], 'Whose fault was that': ['many', 'pips_line', { where: 'snow', light: 'snow', from: [0.1, -0.05], wider: 1.6 }] }]]],
    ['Of smoke', [['What the candle left', 'smoke', { 'Hold something': ['smoke', 'smoke_holds', { light: 'room', from: [0.12, -0.06], size: 4.6 }] }]]],
    ['Of nothing', [['Nobody', 'nobody', { 'Be seen': ['course', 'lume_unseen', { where: 'snow', light: 'snow', from: [0.75, -0.13], wider: 0.66, aside: [-0.05, -0.42, 0.1] }] }]]],
    ['Of the hills', [['Isle', 'isle', { 'Be leant on': ['isle', 'isle_wakes', { where: 'wood', light: 'low', from: [0.85, -0.1] }], 'Be followed by a cloud': ['isle', 'isle_rained', { where: 'wood', light: 'low', from: [0.85, -0.08] }] }]]],
    ['Of one mind', [['Bees', 'bees', { 'Say where the flowers are': ['hive', 'bees_tell', { light: 'hive', from: [0.12, -0.85], size: 6.4 }] }], ['Starlings', 'starlings', { 'See off a falcon, go to bed': ['flock', 'flock_minds', { where: 'fen', light: 'dusk', mist: 0.012, size: 42, from: [-1.2, 0.1] }] }]]],
    ['Of wire', [['Wire', 'wire', { 'Think of things to be': ['wire', 'wire_thinks', { where: 'plain', light: 'low', from: [0.35, -0.1] }] }]]],
    ['Of stars', [['Stag of stars', 'starstag', { 'Come down, and lose one': ['stars', 'stag_stars', { where: 'garden', light: 'night', from: [0.15, 0.02], size: 5 }] }]]],
    ['Of no light', [['Shadow', 'shadow', { 'Be tired of it': ['shade', 'pips_shade', { where: 'plain', light: 'wall', from: [0.12, -0.1] }] }]]],
    ['Of paper', [['Page', 'page', { 'Be rained on': ['paper', 'paper_rains', { where: 'plain', light: 'low', from: [0.9, -0.2], wider: 0.85, aside: [0, 0.05, 0] }],'Want to fly': ['paper', 'paper_flies', { where: 'plain', light: 'low', from: [0.9, -0.15], wider: 0.85, aside: [0, 0.12, 0] }] }]]],
    ['Of fire', [['Flame', 'flame', { 'Nearly go out': ['flame', 'flame_lives', { where: 'garden', light: 'night', from: [0.2, -0.05] }] }]]],
    ['Of stones', [['Cairn', 'cairn', { 'Make somebody': ['wraith', 'cairn_makes', { where: 'plain', light: 'low', from: [0.8, -0.12], wider: 0.88, aside: [0.0, 0, 0.3], up: -0.06, small: ['cairn_made', 0.42, -0.02, 0.74, 1.55] }],'Put itself together': ['wraith', 'cairn_gathers', { where: 'plain', light: 'left', from: [0.3, 0.03], wider: 1.2 }], 'Be a wheel': ['wraith', 'cairn_rolls', { where: 'plain', light: 'left', from: [0.66, 0.03], wider: 1.35 }], 'Sneeze': ['wraith', 'cairn_sneezes', { where: 'plain', light: 'left', from: [0.45, 0.03], wider: 1.3 }] }]]],
    ['Of no shape', [['Drop', 'ooze', { 'Swallow somebody': ['ooze', 'ooze_swallows', { where: 'plain', light: 'back', from: [0.6, -0.1], size: 1.7, eats: ['pips_drop', 0.5], look: [[0, 0.25, 0.32, 0.2, 0], [12, 0.12, 0.3, 0.1, 0, 0.8], [17, 0.1, 0.32, 0.1, 0, 0.85], [19.3, -0.2, 0.72, 0, 0, 1.45], [21.5, -0.35, 0.6, 0, 0, 1.4], [24, -0.35, 0.42, 0, 0, 1.15], [26.5, -0.05, 0.5, 0, 0, 1.3], [29.6, 0.15, 0.48, 0, 0, 1.25], [32, 0.25, 0.34, 0, 0], [36, 0, 0.32, 0, 1, 0.85], [39, 0, 0.34, 0, 1, 0.9], [42, 0, 0.52, 0, 1, 1.15], [46, 0, 0.5, 0, 1, 1.2]] }],'Fall, and gather itself': ['ooze', 'ooze_falls', { where: 'plain', light: 'back', from: [0.3, 0.0] }], 'Go by hops': ['ooze', 'ooze_hops', { where: 'plain', light: 'back', from: [0.75, 0.0], wider: 1.3 }],
        'Be somebody else': ['ooze', 'ooze_others', { where: 'plain', light: 'back', from: [0.2, 0.0], wider: 1.25, aside: [0, 0.12, 0] }], 'Go to pieces': ['ooze', 'ooze_parts', { where: 'plain', light: 'back', from: [0.15, 0.06], wider: 1.5 }] }]]],
    ['Of the garden', [['Bloom', 'bloom', { 'Wake with the sun': ['course', 'bloom_wakes', { where: 'garden', light: 'left', from: [0.25, 0], wider: 0.75, aside: [0, 0.12, 0] }], 'Steal into the light': ['course', 'bloom_steals', { where: 'garden', light: 'left', from: [0.3, 0.02], wider: 0.8, aside: [0, 0.1, 0] }],
        'Shut up in fright': ['course', 'bloom_frights', { where: 'garden', light: 'left', from: [0.3, 0], wider: 0.75, aside: [0, 0.1, 0] }], 'Dance': ['course', 'bloom_dances', { where: 'garden', light: 'dusk', from: [0.1, 0], wider: 0.8, aside: [0, 0.1, 0] }] }]]],
    ['Of the sea', [['Reef', 'reef', { 'Find a hat': ['course', 'reef_shell', { where: 'sea', light: 'sea', from: [0.3, -0.06], wider: 0.92, aside: [0, 0.06, 0], eye: [[0, 1, 0], [24.4, 0.64, 0.22, 1.5], [30.6, 1, 0, 2]] }], 'Dream in colours': ['course', 'reef_dreams', { where: 'sea', light: 'sea', from: [0.25, -0.04], wider: 0.8 }], 'Sulk': ['course', 'reef_sulks', { where: 'sea', light: 'sea', from: [0.1, -0.06], wider: 0.85 }], 'A stone wakes': ['course', 'reef_wakes', { where: 'sea', light: 'sea', from: [0.02, -0.06], wider: 0.9 }], 'Frightened white': ['course', 'reef_frights', { where: 'sea', light: 'sea', from: [0.3, -0.05], wider: 0.8 }], 'Make itself big': ['course', 'reef_rages', { where: 'sea', light: 'sea', from: [-0.35, 0.02], wider: 0.95 }],
        'Argue with its own arm': ['course', 'reef_argues', { where: 'sea', light: 'sea', from: [-0.45, -0.04], wider: 0.8 }], 'Go calling': ['course', 'reef_goes', { where: 'sea', light: 'sea', from: [0.7, -0.07], wider: 0.95 }] }]]],
    ['Of the sky', [['Drifter', 'drifter', { 'Rise through the clouds': ['course', 'drifter_rises', { where: 'clouds', light: 'low', from: [1.2, -0.1] }], 'Leap out of them': ['course', 'drifter_leaps', { where: 'clouds', light: 'low', wider: 1.3, from: [1.3, -0.08] }], 'Sing at dusk': ['course', 'drifter_sings', { where: 'clouds', light: 'dusk', from: [0.75, -0.06] }] }]]],
    ['Together', [['Lume and sprite', 'lume_sprite', { 'Hide and seek': ['course', ['lume_hides', 'sprite_seeks'], { where: 'garden', light: 'moon', from: [0.4, -0.06], near: ['pelvis', [0, 0.6, 1.3], 2.75], stands: { at: [0, 1.95], turn: 0, scale: 0.34 } }] }], ['All of them', 'everybody', { 'Catch a yawn': ['course', ['giant_yawns', 'breaker_yawns', 'shag_yawns', 'sprite_yawns', 'lume_yawns'], { where: 'wood', light: 'low', from: [-0.1, -0.05], near: ['pelvis', [0, 1.06, 0.9], 4.4], stands: [{ at: [-1.45, 0.4], turn: 0.5, scale: 0.8 }, { at: [0.75, 1.5], turn: -0.2, scale: 0.5 }, { at: [-0.5, 2.34], turn: 0.1, scale: 0.46 }, { at: [1.6, 0.5], turn: -0.55, scale: 0.8 }], eye: [[0, 1, 0, 0], [1.2, 0.5, 0.95, 1.8, [0, -0.4]], [6.8, 0.6, -0.05, 1.8, [-1.1, 0.1]], [11.2, 0.52, -0.82, 1.6, [0.8, 0.7]], [15.6, 0.52, -0.62, 1.4, [1.3, 0.3]], [19.6, 0.58, -0.75, 1.6, [-0.35, 0.7]], [29.0, 1, 0, 2.8]] }], 'Dance, till the end and after': ['course', ['giant_joins', 'breaker_drums', 'shag_dances', 'sprite_bops', 'lume_dances'], { where: 'wood', light: 'left', from: [-0.1, -0.05], near: ['pelvis', [0, 1.06, 0.9], 5.1], stands: [{ at: [-1.87, 0.3], turn: 0.55, scale: 0.8 }, { at: [0.8, 1.75], turn: -0.15, scale: 0.5 }, { at: [-0.75, 1.8], turn: 0.15, scale: 0.46 }, { at: [1.8, 0.5], turn: -0.6, scale: 0.8 }] }] }], ['Giant and pips', 'giant_pips', { 'Not dare to move': ['course', 'giant_nests', { where: 'wood', light: 'left', from: [-0.3, -0.26], near: ['pelvis', [0, 1.5, 0.55], 2.5], wider: 1.0, eye: [[0, 1.4, -0.36, 1], [8.5, 1.0, -0.08, 6], [23.8, 0.82, 0.2, 4], [35.5, 0.98, 0.14, 4], [56, 1.4, -0.12, 9]], pips: ['pips_giant', 0.4], held: { from: 17.5, on: [['hand+', [0.83, 0.75, -0.04]], ['hand-', [-0.83, 0.75, -0.04]]] } }] }], ['Dragon and pips', 'dragon_pips', { 'Wake it': ['course', 'dragon_woken', { where: 'plain', light: 'low', from: [1.5, -0.15], near: ['chest', [0, 1.5, 0.6], 2.0], wider: 1.1, aside: [0.6, -0.6, 0.5], pips: ['pips_dragon', 0.4, Array.from({ length: 16 }, (_, i) => ({ t: 30.16 + 0.012 * i, at: [0.95 + 0.05 * (i % 3), 0.1, 1.5 + 0.04 * (i % 5)], go: [1.2 + 1.6 * Math.sin(2.4 * i), 0.5 + 0.4 * (i % 3), 1.0 + 1.6 * Math.cos(2.4 * i)], size: 0.3 + 0.03 * (i % 4), lasts: 1.6 }))] }] }],['Two breakers', 'two_breakers', { 'Quarrel, and make it up': ['course', ['breaker_keeps', 'breaker_tries'], { where: 'plain', light: 'low', from: [1.35, -0.04], wider: 1.22, aside: [0, 0.05, 0], stands: { at: [0, 4.5], turn: Math.PI, scale: 0.86 } }] }], ['Giant and sprite','giant_sprite', { 'In the palm of its hand': ['course', ['giant_holds', 'sprite_perches'], { where: 'wood', light: 'left', from: [-0.8, -0.14], near: ['chest', [-0.16, 1.66, 0.5], 2.1], rides: { bone: 'hand-', at: [-0.818, 0.707, -0.02], up: [0.8, 0, -0.6], turn: Math.PI, ahead: [0, 1, 0], scale: 0.14, sits: [[8.3, 22.25]] } }],
        'Be comforted': ['course', ['giant_comforted', 'sprite_comforts'], { where: 'wood', light: 'left', from: [-0.5, -0.04], near: ['chest', [-0.1, 1.9, 0.3], 2.0], rides: { bone: 'chest', at: [-0.385, 2.075, 0.1], up: [-0.1, 0.95, 0.15], turn: 0.3, scale: 0.15, sits: [[8.3, 99]] } }] }], ['Bloom and sprite', 'bloom_sprite', { 'Make friends': ['course', ['bloom_meets', 'sprite_meets'], { where: 'garden', light: 'left', from: [1.05, 0.02], near: ['pelvis', [0, 0.86, 0.95], 3.7], stands: { at: [0, 0.95], turn: Math.PI, scale: 0.42 }, eye: [[0, 1, 0, 0], [14.5, 0.8, 0.04, 3, [0, -0.15]], [21.5, 1, 0, 1.5], [29.4, 0.8, 0.04, 1.5, [0, -0.15]], [31.8, 1, 0, 1]] }] }], ['Coil and sprite', 'coil_sprite', { 'Charmed, and sneezed at': ['course', ['coil_charms', 'sprite_charmed'], { where: 'plain', light: 'low', from: [-0.2, -0.04], near: ['loin', [0, 0.15, 0], 5.3], wider: 0.98, aside: [1.65, 0.98, 1.0], stands: { at: [2.32, 2.03], turn: 0.85 + Math.PI, scale: 0.5 } }] }], ['Great and small', 'two_dragons', { 'Teach it to roar': ['course', ['dragon_teaches', 'sprite_learns'], { where: 'ash', light: 'low', from: [0.75, -0.02], near: ['pelvis', [0.75, 0.62, 2.1], 2.75], stands: { at: [0.95, 2.55], turn: 0, scale: 0.3 }, eye: [[0, 1.06, 0.1], [9.6, 0.97, 0.13, 1.4], [14, 1.04, 0.1, 1.6], [17.6, 0.97, 0.13, 4.5], [22.7, 1.14, 0.26, 0.9]] }], 'A guest on its nose': ['course', ['dragon_visited', 'sprite_visits'], { where: 'ash', light: 'low', from: [1.0, -0.02], near: ['head', [0, 2.12, 1.85], 1.9], rides: { bone: 'head', at: [0, 1.947, 1.62], up: [0, 0.88, 0.47], turn: Math.PI, scale: 0.13, sits: [[4.4, 10.97], [17.5, 99]] } }] }], ['Two stags', 'stag', { 'Lock and shove': ['course', ['stag_a', 'stag_b'], { where: 'fen', light: 'dawn', mist: 0.3, from: [1.35, -0.03], wider: 1.3, aside: [0, 0.05, 0], eye: [[0, 1.5, 0.1, 0], [1, 1.05, 0, 4], [6.6, 0.85, -0.1, 1.2], [13.6, 0.95, -0.05, 6.4, [0, 0], 1.35], [22.6, 0.8, -0.1, 1.2, [0, 0], 1.45], [30, 1.25, 0.1, 3, [0, 0], 0.75]] }] }], ['Two pigeons', 'pigeons', { 'Squabble over a crust': ['duo', 'pigeons'] }], ['Eagle and mouse', 'hunt', { 'After the mouse': ['hunt', 'mouse'], 'The mouse, close': ['prey', 'mouse'] }]]],
    ['Crawlers', [['Hopper', 'hopper', { 'Dance for somebody': ['strut', 'strut_courts', { where: 'garden', light: 'left', from: [0.0, -0.22] }] }], ['Ant', 'ant', { 'Bring home a petal': ['sail', 'ant_sails', { where: 'garden', light: 'left', from: [0.12, -0.14] }], Run: ['crawl', 'ant_run', { where: 'garden', light: 'early', from: [0.8, -0.12] }] }], ['Spider', 'spider', { 'Count her young': ['brood', 'spider_counts', { where: 'garden', light: 'left', from: [0.1, -0.2], size: 3.0 }], Walk: ['crawl', 'spider_walk', { where: 'garden', light: 'early', from: [0.7, -0.12] }] }], ['Centipede', 'centipede', { 'Think about its legs': ['alone', 'centipede_thinks', { where: 'garden', light: 'left', from: [0.1, -0.22], size: 2.7 }], Run: ['crawl', 'centipede_run', { where: 'garden', light: 'early', from: [0.8, -0.2] }] }]]],
    ['Insects', [['Bee', 'bee', { Hover: ['fly', 'bee', { where: 'garden', light: 'early', from: [1.0, -0.06] }] }], ['Dragonfly', 'dragonfly', { 'Meet the one in the water': ['mirror', 'dragonfly_meets', { light: 'pond', from: [0, -0.11], size: 4.4 }], Fly: ['fly', 'dragonfly', { where: 'garden', light: 'early', from: [0.6, -0.04] }] }], ['Butterfly', 'butterfly', { 'Be new': ['hatch', 'hatch_first', { where: 'garden', light: 'new', from: [-2.5, -0.06], size: 2 }], Fly: ['fly', 'butterfly', { where: 'garden', light: 'early', from: [0.9, -0.06] }] }]]],
    ['Birds', [['Robin', 'robin', { 'Have a worm': ['forage', 'robin_worm', { where: 'garden', light: 'day', from: [0.95, -0.1] }], Forage: ['perch', 'robin'] }], ['Pigeon', 'pigeon', { 'Take off and land': ['trip', 'pigeon'], Strut: ['perch', 'pigeon'] }], ['Hummingbird', 'hummingbird', { 'Wait on a bud': ['sips', 'hummingbird_sips', { where: 'garden', light: 'early', from: [1.25, 0.02], size: 5.6 }], Hover:['soar', 'hummingbird'] }], ['Golden eagle', 'eagle', { 'Sit out the snow': ['snowed', 'eagle_snowed', { where: 'snow', light: 'snow', from: [0.62, -0.05], size: 2.0 }], 'Stoop and snatch': ['trip', 'eagle_snatch'], 'Take off and land': ['trip', 'eagle'], Soar: ['soar', 'eagle'] }]]],
];
const PACES = [['1×', 1], ['½', 0.5], ['¼', 0.25], ['1/10', 0.1], ['1/50', 0.02]], MOMENTS = 10;

const vp = sceneViewport('#stage', { orbit: { target: [0, 0.6, 0], rot: orbitRotation(1.1, -0.14), dist: 5, fov: 28, near: 0.02, far: 40000 } }), { scene, cam } = vp;
const sun = scene.createLight({ type: 'directional', direction: [-0.55, -0.5, -0.45], color: [1, 0.97, 0.92], intensity: 128000, castsShadow: true, name: 'sun' });
const fill = scene.createLight({ type: 'directional', direction: [0, -0.45, -1], color: [0.8, 0.9, 1], intensity: 12000, castsShadow: false });
const LAND = { groundAlbedo: [0.1, 0.13, 0.05], mieScattering: [0.0011, 0.00122, 0.0014], mieAbsorption: [0.00002, 0.00002, 0.00003], mieScaleHeight: 90, mieG: 0.7 }; scene.setAtmosphere(LAND);
/** The light there is: which way the sun goes, how bright the eye takes it (ev), and against that how bright a flame is. */
const LIGHTS = { fair: { way: [-0.74, -0.34, -0.42], ev: 13.15, fill: 7500, bright: 0.75, shine: 1.5, color: [1, 0.96, 0.86] }, early: { way: [-0.72, -0.34, 0.5], ev: 13.2, fill: 6000, bright: 0.5, shine: 2, color: [1, 0.9, 0.76] }, tops: { way: [-0.74, -0.36, -0.42], ev: 12.6, fill: 9500, bright: 0.6, shine: 2, color: [1, 0.97, 0.86] }, alpine: { way: [-0.72, -0.34, -0.58], ev: 13.7, fill: 8500, bright: 0.95, shine: 1.5, color: [1, 0.99, 0.96] }, tide: { way: [-0.72, -0.18, -0.45], ev: 13.3, fill: 9500, bright: 0.65, shine: 2, color: [1, 0.96, 0.9] }, moon: { night: true, way: [0.45, -0.5, -0.55], ev: 16.1, fill: 75000, bright: 13, shine: 5, color: [0.5, 0.68, 1] }, room: { way: [0.36, -0.5, 0.79], ev: 14.6, fill: 1800, bright: 0.5, color: [0.62, 0.78, 1] }, pond: { way: [0.86, -0.17, 0.12], ev: 12.6, fill: 4200, bright: 0.5, color: [1, 0.8, 0.58] }, new: { way: [-0.72, -0.26, 0.34], ev: 13.2, fill: 5000, bright: 0.5, shine: 2 }, hive: { way: [0.8, -0.42, -0.36], ev: 13.1, fill: 5000, bright: 0.5, color: [1, 0.8, 0.56] }, dawn: { way: [-0.8, -0.14, 0.42], ev: 12.6, fill: 3500, bright: 0.4 }, wall: { way: [0.4, -0.2, -0.88], ev: 13.7, fill: 5000, bright: 0.8 }, sea: { way: [-0.4, -0.85, -0.42], ev: 12.6, fill: 2500, bright: 0.4, color: [0.3, 0.33, 0.27] }, left: { way: [0.8, -0.22, -0.42], ev: 13, fill: 5000, bright: 0.5, shine: 2 },night: { night: true, way: [0.72, -0.33, 0.5], ev: 16.4, fill: 12000, bright: 4, shine: 6, color: [0.5, 0.68, 1] }, day: { way: [-0.55, -0.5, -0.45], ev: 14, fill: 12000, bright: 1 }, low: { way: [-0.78, -0.2, -0.45], ev: 13, fill: 5000, bright: 0.5, shine: 2 }, back: { way: [-0.5, -0.3, 0.72], ev: 13.2, fill: 9000, bright: 0.6 }, snow: { way: [-0.78, -0.2, -0.45], ev: 13.9, fill: 5000, bright: 0.8 }, dusk: { way: [-0.8, -0.075, 0.5], ev: 12.4, fill: 1200, bright: 0.33, shine: 4 } };
let lit = LIGHTS.day, glassy = false; const lights = (name = 'fair') => { lit = LIGHTS[name]; sun.direction = lit.way; sun.color = lit.color ?? [1, 0.97, 0.92]; fill.intensity = lit.fill; scene.setExposure({ mode: 'fixed', ev: lit.ev }); }; lights(); scene.setBloom({ threshold: 1.1, intensity: 0.35 });
/** What breathes fire: the bone its mouth goes with, where in it and which way it comes out (as it was made), and what it is like. */
const BREATH = { dragon: { bone: 'head', at: [0, 1.79, 1.66], way: [0, -0.14, 0.99], kindles: 2.2, how: { speed: 6.6, burns: 0.85, wide: 0.72, bright: 15000, light: 420000 } },
    sprite: { bone: 'head', at: [0, 0.765, 1.5], way: [0, -0.1, 0.99], kindles: 0.8, how: { speed: 2.0, burns: 0.36, smokes: 0.7, wide: 0.2, narrow: 0.035, rises: 0.9, rate: 75, thick: 22, bright: 15000, light: 30000, catches: false } } };
const ground = scene.createMesh({ name: 'ground', mesh: 'plane', halfW: 500, halfD: 500, color: '#ffffff', roughness: 0.95 });
ground.setShader({ module: read('viewer/ground.bk'), file: 'ground.bk', modules: { sward: read('viewer/sward.bk') }, uniforms: { slide: [0, 0], burnt: 0, time: 0, glow: 0 } });
/** The open ground's grass; and who is so big that it is short beside them. */
const grass = meadow(scene, read, ground), HEAVY = { elephant: 0.4, breaker: 0.35, dragon: 0.35, giant: 0.3, horse: 0.7, stag: 0.85 };

/** The one shown: { draw(t), time, gone(t), middle(t), wide, destroy() }. */
let shown = null, t = 0, pace = 1, playing = true, followed = [0, 0, 0], wanted = null;
const made = new Map(), bodyOf = (name) => { if (!made.has(name)) { const b = (BUG[name] ?? STRUTTER[name] ?? FLIER[name] ?? BIRD[name])(); b.name = name; if (made.size > 2) made.delete(made.keys().next().value); made.set(name, b); } return made.get(name); };
const WORKED = { centipede: hundred };
const still = { middle: () => null, gone: () => 0 };
const MAKE = {
    stride(spec, name, { where } = {}) { const s = gaited(furred(scene, `${HOME}/viewer/worn`, name, FUR), JSON.parse(read(`maps/gait/${spec}.json`))), [y, z, wide = 2.6] = s.look ?? [0.82, 0];
        // (One with a mane: it streams in the wind of its going.)
        const hair = HAIRED.includes(name) && mane(scene, read, JSON.parse(read(`maps/${name}_solid.json`)), { pose: (u) => ({ at: s.at(u / s.time), by: [0, 0, 0] }), time: s.time, loops: true, wind: [0, 0, -s.long / s.time] });
        let around = null;
        // (A garden does not go by: what goes along has the plain's grass go by under it, and is only seen as closely.)
        if (where && where !== 'garden') { around = place(scene, read, where, [[0, 0]], 0.9 * 15000 * lit.bright); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze); }
        return { time: s.time, loops: true, draw: (u) => { s.pose(u / s.time); if (hair) hair.draw(u); if (around) around.draw(u, [0, (s.long * u / s.time) % 10000]); }, gone: (u) => s.long * u / s.time, centre: [0, y, z], wide: Math.max(wide, 1.15 * s.size), move: s.move, destroy() { s.destroy(); if (hair) hair.destroy(); if (around) { around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } }, count: s.count + (hair ? hair.count : 0) }; },
    /** A winged one standing, its wings opened, beaten a little, and folded again. */
    opening(spec, name, { where } = {}) {
        const d = furred(scene, `${HOME}/viewer/worn`, name, FUR), at = new Float32Array(16 * d.names.length), { bones } = JSON.parse(read(`maps/${name}_body.json`)); bones.forEach((b, i) => { for (const k of [0, 5, 10, 15]) at[16 * i + k] = 1; at.set(b.at, 16 * i + 12); });
        const ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
        let around = null;
        if (where) { around = place(scene, read, where, [[0, -0.35], [0, 0.35]], 0.9 * 15000 * lit.bright); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze); }
        return { time: 7, loops: true, centre: [0, 1, 0], wide: 5.6, count: d.count, destroy() { d.destroy(); if (around) { around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } }, draw(t) { const u = t % 7, open = ease(0.6, 2, u) * (1 - ease(5, 6.6, u)), beat = open * ease(2, 2.6, u) * (1 - ease(4.3, 5, u)), s = { fold: 1 - open, up: 0.25 * open + 0.4 * beat * Math.sin(2 * Math.PI * 0.8 * (u - 2)), load: open * (0.6 - 0.4 * beat * Math.cos(2 * Math.PI * 0.8 * (u - 2))), time: u }; d.pose(at, [0.4, 0.4, 0.4, 0.4], [s, s], t); around?.draw(t); } };
    },
    /** One or more creatures going courses (judgecourse.js's), together. */
    // (`rides`: the second goes on the first, ride.js's; `near`: [bone, place], a part of the first that is looked at, and not all of it.)
    // (`stands`: the second is set down somewhere else, ride.js's standing.)
    // (`pips`: [what they do, how long a metre of theirs is, the puffs of dust there are]: the small ones, about it.)
    course(specs, _, { where, rides, stands, near, from, pips: small, held, eye, mist = 1 } = {}) {
        // (`eye`: [[t, how far off it is seen from (times), how much higher it is looked at (m), over, how far to its side and ahead ([x, z], m), how far the eye has gone round it (rad)]...].)
        const seen = (u) => { let v = [...eye[0].slice(1, 3), 0, 0, 0]; for (const [t, z, y, over, [x, ahead] = [0, 0], round = 0] of eye.slice(1)) { if (u <= t) break; const k = Math.min(1, (u - t) / over), w = k * k * (3 - 2 * k); v = [z, y, x, ahead, round].map((to, i) => v[i] + (to - v[i]) * w); } return v; };
        const all = [], put = rides ?? stands; for (const spec of [specs].flat()) { /* (several of them, each after the first somewhere of its own) */ const its = all[0] && put && [put].flat()[all.length - 1]; all.push(gone(scene, HOME, spec, spec.endsWith('_unseen') ? { ...FUR, dress: 'unseen' } : FUR, undefined, its && (rides ? riding(all[0], its) : standing(its)), its ? its.scale : 1, 2 ** lit.ev * (lit.shine ?? 0.6))); }
        const time = Math.min(...all.map((g) => g.time)), things = all.flatMap((g) => g.over.map((o) => fallen(scene, o)));
        // (What is looked at goes after their middle evenly; a part of one, more slowly.)
        const part = near && all[0].carried(near[0]), slow = near ? 0.16 : 0.05;
        const middle = (u) => { let w = 0; const p = [0, 0, 0]; for (let i = -6; i <= 6; i++) { const k = Math.exp(-((i / 3) ** 2)); for (const g of near ? [all[0]] : all) { const s = Math.max(0, Math.min(time - 1e-3, u + slow * i)), q = near ? part(s, near[1]).at : g.where(s); w += k; for (let e = 0; e < 3; e++) p[e] += k * q[e]; } } return p.map((v) => v / w); };
        const size = near ? near[2] : Math.max(...all.map((g) => g.long * (g.wings ? 1.45 : 1))), up = !near && all.some((g) => g.high) ? all.find((g) => g.high).high /* (what stands up is kept by where it stands) */ : !near && all.some((g) => g.wings) ? 0.13 * size : 0;
        // (`held`: { on: [[bone, a place on it as it was made]...], from (s) }: from then on they go where the middle of those does.)
        const ons = held?.on.map(([b, p]) => { const f = all[0].carried(b); return (u) => f(Math.min(time - 1e-3, u), p).at; }), spot = (u) => ons.reduce((s, f) => f(u).map((v, e) => s[e] + v / ons.length), [0, 0, 0]).map((v) => v / small[1]), began = held && spot(held.from);
        const few = small && pips(scene, small[0], { read, small: small[1], carried: held && ((u) => (u < held.from ? null : { from: began, to: spot(u), q: [0, 0, 0, 1] })) }); if (few) { const blown = small[2] && dusty(scene, read, small[2], [0.3, 0.24, 0.18], 4); things.push({ draw(u) { few.draw(u); blown?.draw(u); }, destroy() { few.destroy(); blown?.destroy(); } }); const g = all[0], draw = g.draw, mine = things.at(-1); g.draw = (u) => { mine.draw(u); draw(u); }; }
        // (Where it is: places.js's, round the way they go; or the plain turf.)
        let here = ground, around = null;
        if (where) { const way = few ? [...few.way] : []; for (const g of all) for (let u = 0; u <= time; u += 0.1) { const q = g.where(u); if (u && q[1] > 1.9) continue; /* (not under what is high in the air) */ way.push([q[0], q[2]]); for (const e of [0.4, -0.5]) way.push([q[0] + e * g.long * Math.sin(q[3]), q[2] + e * g.long * Math.cos(q[3])]); } const spine = ['head', 'chest', 'loin', 'pelvis', 'tail', 'tail3', 'tail5'];
            around = where === 'clouds' ? cloudsea(scene, read, way.length > 1 ? way : [[0, 0], [0, 1]], { time, swimmers: all.map((g) => { const f = spine.map((b) => { const c = g.carried(b), r = g.rest(b); return (t) => c(Math.max(0, Math.min(time - 1e-3, t)), r).at; }); return (t) => f.map((q) => q(t)); }) }) : where === 'canopy' ? canopy(scene, read, all.flatMap((g) => g.marks?.boughs ?? [])) : place(scene, read, where, way, 0.9 * 15000 * lit.bright, lit.night && { moon: lit.way, white: 2 ** lit.ev * 1.2, shine: 2 ** lit.ev * 0.9 }, from?.[0]); here = around.land ?? ground; around.stir?.(all); ground.visible = false; scene.setAtmosphere(mist === 1 ? around.air : { ...around.air, mieScattering: around.air.mieScattering.map((v) => v * mist) }); scene.setFog(around.haze); things.push(around, { destroy() { ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } }); }
        // (What shines by itself lights what is round it: by its chest and by its hips.)
        for (const g of all) if (g.glows) {
            const some = ['chest', 'pelvis'].map((b) => { const c = g.carried(b), r = g.rest(b), l = scene.createLight({ type: 'point', position: [0, 1, 0], color: b === 'chest' ? [0.2, 0.75, 1] : [0.4, 0.35, 1], intensity: 0, range: 9, castsShadow: false }); return { c, r, l }; }), draw = g.draw;
            g.draw = (u) => { const k = g.glows(u) * 2 ** lit.ev * 4 * (lit.shine ?? 0.2); for (const { c, r, l } of some) { l.position = c(u, r).at; l.intensity = k; } draw(u); }; things.push({ destroy() { for (const { l } of some) l.destroy(); } });
        }
        // (What one breathes, if it does: marks.fire, [[from, to, how hard]...], each kindled in its throat first.)
        for (const g of all) if (g.marks?.fire) {
            const { bone, at, way, how, kindles } = BREATH[g.breathes], out = g.carried(bone), f = fire(scene, read, (t) => out(t, at, way), g.marks.fire, { ...how, bright: how.bright * lit.bright, light: how.light * lit.bright }); things.push({ destroy() { if (here === ground) ground.setShaderUniform('burnt', 0); } }, f);
            here.setShaderBuffer('fires', f.burnt); here.setShaderUniform('burnt', f.sites); here.setShaderUniform('glow', 0.9 * how.bright * lit.bright);
            const draw = g.draw; g.draw = (u) => { let on = f.glow(u), far = 1; for (const [a] of g.marks.fire) if (u < a && u > a - kindles) { const k = 1 - (a - u) / kindles; on = Math.max(on, k * k * 0.8); far = Math.min(far, 0.1 + 0.8 * k * k); } else if (u >= a) on = Math.max(on, 0.45 * Math.exp(-Math.max(0, u - g.marks.fire.filter((b) => b[0] <= u).at(-1)[1]) / 0.8)); g.own([on * 5 * how.bright * lit.bright, far, u, 0]); f.draw(u); here.setShaderUniform('time', u); draw(u); };
        }
        // (It cannot be seen, marks.unseen: its prints can, and its breath, and what snow lies on it.)
        for (const g of all) if (g.marks?.unseen) { const signs = unseen(scene, read, g, here, g.marks.unseen), draw = g.draw; things.push(signs); g.draw = (u) => { signs.draw(u); draw(u); }; }
        // (What is left of another: marks.bones.)
        for (const g of all) if (g.marks?.bones) { const b = bones(scene, read, g.marks.bones), draw = g.draw; things.push(b); g.draw = (u) => { b.draw(u); draw(u); }; }
        // (A shell it finds: marks.shell.)
        for (const g of all) if (g.marks?.shell) { const s = found(scene, read, g, g.marks.shell), draw = g.draw; things.push(s); g.draw = (u) => { s.draw(u); draw(u); }; }
        // (A moth about it: marks.moth.)
        for (const g of all) if (g.marks?.moth) { const s = moth(scene, read, g, g.marks.moth), draw = g.draw; things.push(s); g.draw = (u) => { s.draw(u); draw(u); }; }
        // (A light that goes about by itself, and may be swallowed: marks.wisp.)
        for (const g of all) if (g.marks?.wisp) { const s = wisp(scene, read, g, g.marks.wisp, 2 ** lit.ev), draw = g.draw; things.push(s); g.draw = (u) => { s.draw(u); draw(u); }; }
        // (Its breath, where it is cold: marks.steam.)
        for (const g of all) if (g.marks?.steam) { const d = steam(scene, read, g, g.marks.steam, COLD.stag), draw = g.draw; things.push(d); g.draw = (u) => { d.draw(u); draw(u); }; }
        // (Dust that it throws: marks.casts.)
        for (const g of all) if (g.marks?.casts) { const d = casts(scene, read, g, g.marks.casts, ...(g.marks.dust ?? [])), draw = g.draw; things.push(d); g.draw = (u) => { d.draw(u); draw(u); }; }
        // (A stone in its way, marks.breaks, that its head and shoulders go through.)
        for (const g of all) if (g.marks?.breaks) {
            const on = (b, r, half) => { const f = g.carried(b); return { ...(typeof half === 'number' ? { r: half } : { half }), at: (t) => f(Math.max(0, Math.min(time - 1e-3, t)), r).at }; }, hits = [on('head', [0, 1.36, 0.72], [0.36, 0.36, 0.2]), on('chest', [0.16, 1.16, 0.22], 0.5), on('chest', [-0.16, 1.16, 0.22], 0.5), on('pelvis', [0, 0.95, -0.25], 0.38), ...[0, 1, 2, 3].map((i) => on(`leg${i}.3`, [(i < 2 ? 1 : -1) * (i % 2 ? 0.377 : 0.284), 0.15, i % 2 ? 0.44 : -0.43], [0.17, 0.2, 0.22]))];
            const b = breaking(scene, read, g.marks.breaks, { time, scale: 3.4, hits }, { dark: [0.06, 0.024, 0.014, 1], light: [0.22, 0.095, 0.048, 1], top: [0.3, 0.17, 0.1, 0.6] }), draw = g.draw; things.push(b); g.draw = (u) => { b.draw(u); draw(u); };
        }
        // (Fire it keeps in its throat, marks.warm, [[from, to, how much]...]; an egg before it, marks.egg, which that warms.)
        const ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
        for (const g of all) if (g.marks?.warm) {
            const kept = (u) => g.marks.warm.reduce((s, [a, b, h]) => Math.max(s, h * ease(a - 0.7, a + 0.4, u) * (1 - ease(b - 0.3, b + 0.8, u))), 0), b = BREATH[g.breathes], draw = g.draw, glow = 5 * b.how.bright * lit.bright; g.draw = (u) => { g.own([glow * kept(u), 0.35 + 0.65 * ease(g.marks.warm[0][0] - 0.7, g.marks.warm[0][0] + 0.8, u), u, 0]); draw(u); };
            if (g.marks.egg) {
                const nose = g.carried('head'), tip = g.tip, warmth = (u) => { let w = 0.04; for (const [a, b, h] of g.marks.warm) w += h * ease(a, b, u) * (1 - 0.5 * ease(b, b + 9, u)); return w; }, e = egg(scene, read, { ...g.marks.egg, time, muzzle: (u) => nose(u, tip).at, warm: warmth, bright: 1.1 * b.how.bright * lit.bright }), d = g.draw; things.push(e); g.draw = (u) => { e.draw(u); d(u); };
            }
        }
        return { time, loops: false, cast: all /* (framing.js asks where they are) */, carried: all[0].carried, draw: (u) => { around?.draw(u); for (const g of all) g.draw(Math.min(u, time - 1e-3)); }, zoom: eye && ((u) => seen(u)[0]), round: eye?.some((e) => e[5]) && ((u) => seen(u)[4]), middle: (u) => { const m = middle(u); m[1] += up; if (eye) { const [, y, x, z] = seen(u); m[0] += x; m[1] += y; m[2] += z; } return m; }, wide: near ? size : Math.max(3.4, size) + 1.2 * (all.length - 1), destroy() { for (const g of [...all, ...things]) g.destroy(); }, count: all.reduce((v, g) => v + g.count, 0) };
    },
    /** Lanterns over a garden at night: each to its own beat; then in step; then something frightens them. */
    crowd(spec, _, { where }) {
        const S = CROWD[spec], white = 2 ** lit.ev, C = lanterns(scene, read, { ...S, glow: white * 1.1 }), P = place(scene, read, where, [[0, 0], [0.5, 0.5]], 0, { moon: lit.way, white: 1.2 * white, shine: 0.9 * white });
        ground.visible = false; scene.setAtmosphere(P.air); scene.setFog(P.haze);
        return { time: S.time, loops: false, draw(u) { C.draw(u); P.draw(u); }, centre: S.centre, wide: S.wide, count: C.count, destroy() { C.destroy(); P.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** The drop: it has no bones, only wishes. */
    ooze(spec, _, { where, size = 1.9, eats, look }) {
        const l = Math.hypot(...lit.way), g = goo(scene, HOME, spec, { read, sun: lit.way.map((v) => -v / l), bright: 2 ** lit.ev }), way = []; for (let u = 0; u <= g.time; u += 0.25) { const q = g.where(u); way.push([q[0], q[2]]); }
        const around = place(scene, read, where, way, 0.9 * 15000 * lit.bright, null); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        const middle = (u) => { let w = 0; const p = [0, 0, 0]; for (let i = -10; i <= 10; i++) { const k = Math.exp(-((i / 5) ** 2)), q = g.where(Math.max(0, Math.min(g.time, u + 0.06 * i))); w += k; for (let e = 0; e < 3; e++) p[e] += k * q[e]; } return [p[0] / w, Math.max(0.5, p[1] / w - 0.15), p[2] / w]; };
        // (`eats`: [who gets into it (pips.js), how big]: while it is in it (its act's `rides`), it goes where the drop goes, and turns over slowly, as things do in there.)
        let one = null; if (eats) {
            const [act, K] = eats, rides = PIPS[act].rides, soft = (v) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); }, smooth = (u) => { const p = [0, 0, 0]; for (let i = -2; i <= 2; i++) g.where(Math.max(0, Math.min(g.time, u + 0.05 * i))).forEach((v, e) => { p[e] += v / 5; }); return p; };
            const ride = (u) => { const r = rides.find((q) => u >= q.from && u < q.until); if (!r) return null; const k = soft((u - r.from) / 0.8), slow = k * soft((r.until - u) / 0.5), s = u - r.from, from = [r.seat[0], r.seat[1] + 0.25, r.seat[2]], up = (r.rise ?? []).reduce((v, [t, to, over]) => v + to * soft((u - t) / over), 0), a = 0.34 * slow * Math.sin(1.1 * s), b = 0.3 * slow * Math.sin(0.83 * s + 1) - 0.25 * slow, to = smooth(u).map((v, e) => v / K + [0.1 * Math.sin(0.9 * s), 0.05 * Math.sin(1.4 * s) + up, 0.08 * Math.cos(0.7 * s)][e] * slow + (e === 1 ? up * (1 - slow) : 0)); return { from, to: from.map((v, e) => v + (to[e] - v) * k), q: [Math.sin(b / 2) * Math.cos(a / 2), 0, Math.sin(a / 2) * Math.cos(b / 2), Math.cos(a / 2) * Math.cos(b / 2)], k }; };
            one = pips(scene, act, { read, small: K, carried: ride }); one.at = (u) => { const r = ride(u); one.draw(u); g.holds(r && r.k > 0.02 ? one.core(0) : null, 0.175 * K * Math.min(1, 3 * (r?.k ?? 0))); };
        }
        const L = look, seen = L ? (u) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const w = Math.max(0, Math.min(1, (u - L[i][0]) / (L[i + 1][0] - L[i][0]))), k = w * w * (3 - 2 * w); return [1, 2, 3, 4, 5].map((e) => (L[i][e] ?? 1) + ((L[i + 1][e] ?? 1) - (L[i][e] ?? 1)) * k); } : null;
        return { ...g, loops: false, zoom: seen && ((u) => seen(u)[4]), middle: seen ? (u) => { const m = middle(u), s = seen(u); return [m[0] * s[3] + s[0], s[1], m[2] * s[3] + s[2]]; } : middle, wide: size, draw(u) { around.draw(u); one?.at(u); g.draw(u, cam.pos); }, destroy() { one?.destroy(); g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** A cloth with nobody in it (cloak.js); or one that is nothing but stones (stones.js). */
    wraith(spec, _, { where, from, size = 2.5, small, up = 0 }) {
        // (`small`: another of stones beside it, [its act, its size, x, z, its pace].)
        const little = small && stones(scene, HOME, small[0], { read, small: small.slice(1) }), g = spec.startsWith('cairn') ? stones(scene, HOME, spec, { read }) : cloak(scene, HOME, spec, { read, bright: 2 ** lit.ev }), way = []; for (let u = 0; u <= g.time; u += 0.25) { const q = g.middle(u); way.push([q[0], q[2]]); }
        const around = place(scene, read, where, way, 0.9 * 15000 * lit.bright, lit.night ? { moon: lit.way, white: 2 ** lit.ev * 1.2, shine: 2 ** lit.ev * 0.9 } : null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, middle: (u) => { const p = g.middle(u); return [p[0], spec.startsWith('cairn') ? 0.36 + 0.47 * p[1] + up : 0.45 + 0.32 * p[1], p[2]]; }, wide: spec.startsWith('cairn') ? 3 : size, draw(u) { around.draw(u); g.draw(u); little?.draw(u); }, destroy() { g.destroy(); little?.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** A shadow on a wall, with a mind of its own (shade.js); and when a cloud goes over, none. */
    shade(spec, _, { where, from, size = 3.0 }) {
        const g = shade(scene, spec, { read, way: lit.way }), around = place(scene, read, where, [[-3, 0], [0, 0], [3, 0]], 0.9 * 15000 * lit.bright, null, from?.[0]), full = sun.intensity, filled = fill.intensity; ground.visible = false; around.land.position = [0, -0.08, 0]; let was = 1; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, wide: size, draw(u) { const k = g.sun(u); if (k !== was) { was = k; sun.intensity = full * (0.1 + 0.9 * k); fill.intensity = filled * (1.6 - 0.6 * k); } around.draw(u); g.draw(u); }, destroy() { sun.intensity = full; fill.intensity = filled; g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** Many small ones, each with a mind of its own (pips.js). */
    many(spec, _, { where, from, size = 1.9 }) {
        const g = pips(scene, spec, { read }), around = place(scene, read, where, g.way, 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, wide: size, draw(u) { around.draw(u); g.draw(u); }, destroy() { g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** One as big as a hill (isle.js). */
    isle(spec, _, { where, from, size = 15 }) {
        const g = isle(scene, spec, { read, white: 2 ** lit.ev * 1.2, sun: lit.way }), around = place(scene, read, where, g.way, 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, wide: size, draw(u) { around.draw(u); g.draw(u); }, destroy() { g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** Thousands that are one (flock.js). */
    flock(spec, _, { where, from, size = 30, mist = 1 }) {
        const g = flock(scene, spec, { read, home: HOME }), around = place(scene, read, where, g.way, 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere({ ...around.air, mieScattering: around.air.mieScattering.map((v) => v * mist) }); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, wide: size, draw(u) { around.draw(u); g.draw(u); }, destroy() { g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** One that is a length of wire (wire.js). */
    wire(spec, _, { where, from, size = 2.2 }) {
        const g = wire(scene, spec, { read }), around = place(scene, read, where, g.way, 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, wide: size, draw(u) { around.draw(u); g.draw(u); }, destroy() { g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** One that is a sheet of paper (paper.js). */
    paper(spec, _, { where, from, size = 2.6 }) {
        const g = paper(scene, spec, { read }), around = place(scene, read, where, g.way, 0.9 * 15000 * lit.bright, null, from?.[0]), wet = g.rain && rain(scene, read, around.land, g.rain, { middle: g.middle, place: g.landing, sun: lit.way, white: 2 ** lit.ev, eye: () => cam.pos }); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, wide: size, draw(u) { around.draw(u); wet?.draw(u); g.draw(u); }, destroy() { g.destroy(); wet?.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** One that is a fire (flame.js), on what it burns. */
    flame(spec, _, { where, from, size = 1.35 }) {
        const white = 2 ** lit.ev * 1.2, g = flame(scene, spec, { read, bright: white }), around = place(scene, read, where, g.way, 0.9 * 15000 * lit.bright, { moon: lit.way, white, shine: 2 ** lit.ev * 0.5 }, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...g, loops: false, wide: size, draw(u) { around.draw(u); g.draw(u); }, destroy() { g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** One going a course on the fen it hunts on. */
    fen(spec) {
        const c = MAKE.course(spec), way = []; for (let u = 0; u <= c.time; u += 0.08) { const q = c.middle(u); way.push([q[0], q[2]]); }
        const place = fen(scene, read, way); ground.visible = false; scene.setAtmosphere({ groundAlbedo: [0.035, 0.035, 0.02] });
        return { ...c, draw(u, dt) { c.draw(u, dt); place.draw(u); }, destroy() { c.destroy(); place.destroy(); ground.visible = true; scene.setAtmosphere(LAND); } };
    },
    /** One at its own cliff over the sea, round and round: on its top, off it, through the air, up its face. */
    /** (`part`: [from, to] (s): only that of it, over and over.) */
    cliff(spec, _, { part } = {}) {
        if (part) { const all = MAKE.cliff(spec), long = part[1] - part[0], then = (u) => part[0] + u % long; return { ...all, time: long, hears: { time: all.time, at: then }, carried: (b) => { const at = all.carried(b); return (u, ...p) => at(then(u), ...p); }, draw: (u) => all.draw(then(u)), middle: (u) => all.middle(then(u)) }; }
        const g = gone(scene, HOME, spec, FUR), place = shore(scene, read), time = g.time - 1e-3, at = (u) => g.where(((u % time) + time) % time);
        ground.visible = false; scene.setAtmosphere({ groundAlbedo: [0.012, 0.035, 0.045] }); /* (the sea, as far as there is) */
        // (What is looked at goes after it evenly: more so the faster it goes.)
        const middle = (u) => { let w = 0; const p = [0, 0, 0]; for (let i = -6; i <= 6; i++) { const k = Math.exp(-((i / 3) ** 2)), q = at(u + 0.04 * i); w += k; for (let e = 0; e < 3; e++) p[e] += k * q[e]; } return p.map((v) => v / w); };
        return { time, loops: true, cast: [g], carried: g.carried, draw(u) { g.draw(u % time); place.draw(u); }, middle, wide: 5, destroy() { g.destroy(); place.destroy(); ground.visible = true; scene.setAtmosphere(LAND); }, count: g.count, marks: g.marks };
    },
    /** Two birds over one thing. */
    duo(spec) {
        const S = DUO[spec](), body = bodyOf(S.birds), D = duo(body, S), two = D.birds.map(() => pieces(scene, body, PIECE)), thing = crust(scene, S.half);
        return { time: D.time, loops: true, draw(u) { const v = u % D.time; D.birds.forEach((b, k) => two[k].pose(b.at(v), { fluff: b.fluff(v), shut: b.shut(v) })); const w = D.thing(v); thing.put(w.at, w.yaw, w.tip); }, centre: [0, 0.75 * body.look.y, 0.35], wide: 5, destroy() { for (const d of two) d.destroy(); thing.destroy(); }, count: 2 * two[0].count };
    },
    /** One that courts and one that is courted (court.js). */
    court(spec, _, { where, from, size = 4.2 }) {
        const S = COURT[spec], bodies = S.birds.map(bodyOf), C = courted(bodies, S), two = bodies.map((b) => pieces(scene, b, PIECE)), way = [[0, -1.6], [0, 1.6]], around = where && place(scene, read, where, way, 0.9 * 15000 * lit.bright, null, from?.[0]);
        if (around) { ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze); }
        return { time: C.time, loops: false, draw(u) { const v = Math.min(u, C.time - 1e-3); around?.draw(v); C.birds.forEach((b, k) => two[k].pose(b.at(v), { fluff: b.fluff(v), shut: b.shut(v) })); }, centre: [0, 0.95, 0.7], wide: size, destroy() { for (const d of two) d.destroy(); if (around) { around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } }, count: two[0].count + two[1].count };
    },
    /** A robin and a worm (forage.js), on a lawn. */
    forage(spec, name, { where, from, size = 2.3 }) {
        const body = bodyOf(name), F = foraging(body, HOME), d = pieces(scene, body, PIECE), w = worm(scene, read, F), around = place(scene, read, where, [[0, -0.4], [0, 1.5], [0, 4.2]], 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { time: F.time, loops: false, draw(u) { const v = Math.min(u, F.time - 1e-3), a = F.bird.at(v), z = F.bird.gone(v); for (let o = 14; o < a.length; o += 16) a[o] += z; around.draw(v); w.draw(v); d.pose(a, { fluff: F.bird.fluff(v), shut: F.bird.shut(v) }); }, middle: F.middle, wide: size, destroy() { d.destroy(); w.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: d.count };
    },
    /** One that is stars (starred.js, ../stars.js): seen from one place, from the ground. */
    stars(spec, _, { where, from, size = 5 }) {
        const white = 2 ** lit.ev, g = starred(scene, HOME, spec, read, { eye: [8 * Math.sin(from[0]), 1.3, 8 * Math.cos(from[0])], white }), around = place(scene, read, where, [[-4, 0], [-2, 0], [0, 0], [2, 0]], 0, { moon: lit.way, white: 1.2 * white, shine: 0.9 * white }, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { time: g.time, loops: false, draw(u) { around.draw(u); g.draw(u); }, middle: (u) => { const { up, near, at } = g.looks(u); return [at[0] * near, (1.2 + 1.5 * up) * (1 - near) + 0.5 * near, at[2] * near]; }, gaze: (u) => { const { up, near } = g.looks(u); return 0.185 * up - 0.1 * near; }, zoom: (u) => { const { up, near } = g.looks(u); return 1 + 0.12 * up - 0.35 * near; }, wide: size, destroy() { g.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: g.count };
    },
    /** A butterfly out of its case (hatch.js, ../hatch.js). */
    hatch(spec, name, { where, from, size = 2 }) {
        const body = bodyOf(name), F = hatching(body, spec), d = pieces(scene, body, PIECE), c = shell(scene, read), around = place(scene, read, where, [[0, 0], [0.5, 0.5]], 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { time: F.time, loops: false, draw(u) { around.draw(u); const s = F.shell(u); d.pose(F.at(u), { young: F.young(u) }); d.move(0, s.open > 0.3 ? 0 : -50, 0); c.put(s, u); }, zoom: (u) => F.view(u)[0], middle: (u) => { const [, x, y, z] = F.view(u); return [x, y + 2.55, z]; }, wide: size, destroy() { d.destroy(); c.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: d.count };
    },
    /** Bees on their comb, in the dark of their hive with a light let into it (comb.js, ../hive.js). */
    hive(spec, _, { size = 5 }) {
        const bodies = {}, full = sun.intensity, g = hive(scene, spec, { read, body: (n) => bodies[n] ??= HIVE[n](), draw: (b) => pieces(scene, b, PIECE) }); ground.visible = false; scene.setFog({ mode: 'exponential', density: 0.02, color: [0.02, 0.008, 0.002] });
        return { ...g, loops: false, wide: size, destroy() { g.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); sun.intensity = full; } };
    },
    /** Two that hop, one with a fan (../strut.js). */
    strut(spec, _, { where, from, size = 3.0 }) {
        const score = STRUTS[spec], who = [['strutter', 'he'], ['chooser', 'she']].map(([name, part]) => { const body = bodyOf(name); return { S: strutting(body, score[part]), d: pieces(scene, body, PIECE) }; }), around = place(scene, read, where, [[-3.4, -1], [-1, 0], [0, 0], [1, 0]], 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        const view = (t) => { let v = score.view[0].slice(1, 4); for (const [a, ...k] of score.view.slice(1)) { if (t <= a) break; const u = Math.min(1, (t - a) / k[3]), w = u * u * (3 - 2 * u); v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
        return { time: score.time, loops: false, draw(u) { around.draw(u); for (const { S, d } of who) d.pose(S.at(u)); }, zoom: (u) => view(u)[0], middle: (u) => { const [, x, y] = view(u); return [x, y, 0]; }, wide: size, destroy() { for (const { d } of who) d.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: who.reduce((n, { d }) => n + d.count, 0) };
    },
    /** What goes up from a candle that has gone out (smoke.js, ../smoke.js). */
    smoke(spec, _, { size = 4.6 }) {
        scene.setAtmosphere(null); scene.setFog({ mode: 'none' }); ground.visible = false; const g = smoke(scene, spec, { read, white: 2 ** lit.ev * 1.2, way: lit.way });
        return { ...g, loops: false, zoom: (u) => g.view(u)[0], middle: (u) => g.view(u).slice(1), wide: size, destroy() { g.destroy(); ground.visible = true; scene.setAtmosphere(LAND); } };
    },
    /** A great bird on a rock in falling snow (../rime.js, snowfall.js). */
    snowed(spec, name, { where, from, size = 1.9 }) {
        const body = bodyOf(name), S = sitting(body, spec), d = pieces(scene, body, PIECE), snow = snowfall(scene, read, { top: ROCK, ...S }), around = place(scene, read, where, [[0, -1], [0, 0], [0, 1.5]], 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); let said = -1;
        // (Thick as it snows, the mountains gone and no sun; then it thins and they are there.)
        const air = (t) => { const c = S.clear(t), k = (1 - c) ** 3; if (Math.abs(c - said) < 0.004) return; said = c; scene.setAtmosphere({ ...around.air, mieScattering: around.air.mieScattering.map((v) => v + 0.014 * k), mieScaleHeight: 60 + 45 * k, mieG: 0.7 - 0.35 * k }); fill.intensity = lit.fill * (1 + 3 * k); };
        return { time: S.time, loops: false, draw(u) { const t = Math.min(u, S.time - 1e-3); around.draw(u); air(t); snow.draw(t); d.pose(S.at(t), { fluff: S.fluff(t), shut: S.shut(t), snow: S.snow(t) }); }, zoom: (u) => S.view(u)[0], middle: (u) => { const [, x, h] = S.view(u); return [x, ROCK + 0.22 + h, 0.02 + 0.4 * h]; }, wide: size, destroy() { fill.intensity = lit.fill; d.destroy(); snow.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: d.count };
    },
    /** One of pieces alone somewhere, its act worked out by `WORKED` (here: the centipede that thinks, ../hundred.js). */
    alone(spec, name, { where, from, size = 3.0, way = [[-4, 0], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [1.5, -0.8], [1.5, -1.6]] }) {
        const body = bodyOf(name), F = WORKED[name](body, spec), d = pieces(scene, body, PIECE), V = F.score.view, around = place(scene, read, where, way, 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        const view = (t) => { let v = [...V[0].slice(1, 4), 0]; for (const [a, near, x, h, over, z = 0] of V.slice(1)) { if (t <= a) break; const u = Math.min(1, (t - a) / over), w = u * u * (3 - 2 * u), k = [near, x, h, z]; v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
        return { motion: F, time: F.time, loops: false, draw(u) { const t = Math.min(u, F.time - 0.01); around.draw(u); d.pose(F.at(t)); }, zoom: (u) => view(u)[0], middle: (u) => view(u).slice(1), wide: size, destroy() { d.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: d.count };
    },
    /** One over still water, and the one in it (../mirror.js, pond.js). */
    mirror(spec, name, { size = 4.4 }) {
        const body = bodyOf(name), F = mirrored(body, spec), over = pieces(scene, body, PIECE), under = pieces(scene, body, PIECE), P = pond(scene, read, { white: 2 ** lit.ev * 1.0, way: lit.way, rings: F.score.rings, reed: REED }), V = F.score.view; ground.visible = false; scene.setAtmosphere(null);
        const view = (t) => { let v = V[0].slice(1, 4); for (const [a, near, x, h, time] of V.slice(1)) { if (t <= a) break; const u = Math.min(1, (t - a) / time), w = u * u * (3 - 2 * u), k = [near, x, h]; v = v.map((q, i) => q + (k[i] - q) * w); } return v; }, fast = () => playing && F.F.rate * pace > 12;
        return { motion: F, time: F.time, loops: false, draw(u, dt) { const t = Math.min(u, F.time - 0.01), many = fast() ? Array.from({ length: MOMENTS }, (_, i) => t + (i + 0.5) / MOMENTS * Math.min(dt ?? 1 / 60, 1 / 60) * pace) : []; P.draw(t, F.bends(t)); over.pose(F.at(t), { ghosts: F.channels.his('beat', t) > 0.02 ? many.map((w) => F.at(t, w)) : [] }); under.pose(F.other(t), { ghosts: F.channels.its('beat', t) > 0.02 ? many.map((w) => F.other(t, w)) : [] }); }, zoom: (u) => view(u)[0], middle: (u) => { const [, x, h] = view(u); return [x, h, 0]; }, wide: size, destroy() { over.destroy(); under.destroy(); P.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: 2 * over.count };
    },
    /** A spider with her young on her back (../brood.js). */
    brood(spec, name, { where, from, size = 3.0 }) {
        const body = bodyOf(name), F = brooding(body, spec), d = pieces(scene, body, PIECE), y = young(scene, F.n, read), V = F.score.view, around = place(scene, read, where, [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]], 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        const view = (t) => { let v = [...V[0].slice(1, 4), 0]; for (const [a, near, x, h, over, z = 0] of V.slice(1)) { if (t <= a) break; const u = Math.min(1, (t - a) / over), w = u * u * (3 - 2 * u), k = [near, x, h, z]; v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
        return { motion: F, time: F.time, loops: false, draw(u) { const t = Math.min(u, F.time - 0.01), A = F.at(t); around.draw(u); d.pose(A); y.pose(F.young(t, A).rows); }, zoom: (u) => view(u)[0], middle: (u) => view(u).slice(1), wide: size, destroy() { d.destroy(); y.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: d.count };
    },
    /** An ant with a petal (../sails.js), followed where the wind takes it. */
    sail(spec, name, { where, from, size = 3.0 }) {
        const body = bodyOf(name), F = sailing(body, spec), d = pieces(scene, body, PIECE), p = sail(scene, read), V = F.score.view, around = place(scene, read, where, Array.from({ length: 14 }, (_, i) => [i - 4, 0]), 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        const view = (t) => { let v = V[0].slice(1, 4); for (const [a, ...k] of V.slice(1)) { if (t <= a) break; const u = Math.min(1, (t - a) / k[3]), w = u * u * (3 - 2 * u); v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
        // (What is looked at comes after it, evenly.)
        const middle = (t) => { const [, x, y] = view(t); let w = 0; const c = [0, 0, 0]; for (let i = -10; i <= 10; i++) { const k = Math.exp(-((i / 5) ** 2)), u = Math.max(0, Math.min(F.time, t + 0.16 * i)), q = F.S.place(u); w += k; c[0] += k * Math.max(-1.3, q[0]); c[1] += k * 0.85 * Math.max(0, F.S.ch.high(u)); c[2] += k * q[1]; } return [c[0] / w + x, c[1] / w + y, c[2] / w]; };
        return { motion: F, time: F.time, loops: false, draw(u) { const t = Math.min(u, F.time - 0.01), A = F.S.at(t), q = F.petal(t, A); around.draw(u); d.pose(A); p.put(q, t, 1 - Math.min(1, Math.max(0, (t - 14.1) / 1.7))); }, zoom: (u) => view(u)[0], middle, wide: size, destroy() { d.destroy(); p.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: d.count };
    },
    /** A bird and what it is after: the bird followed, coming down to where it strikes. */
    hunt(spec) {
        const H = HUNT[spec], bird = MAKE.trip(H.flight, H.bird), about = JSON.parse(read(`viewer/gone/${H.prey}.json`)), prey = gone(scene, HOME, H.prey, FUR, into(H, about.scale)), time = Math.min(bird.time, prey.time);
        return { ...bird, time, prey, draw(u, dt) { bird.draw(u, dt); prey.draw(Math.min(u, time - 1e-3)); }, destroy() { bird.destroy(); prey.destroy(); }, count: bird.count + prey.count };
    },
    /** The same, what it is after followed, near. */
    prey(spec) {
        const S = MAKE.hunt(spec), middle = (u) => { let w = 0; const p = [0, 0, 0]; for (let i = -6; i <= 6; i++) { const k = Math.exp(-((i / 3) ** 2)), q = S.prey.where(Math.max(0, Math.min(S.time, u + 0.02 * i))); w += k; for (let e = 0; e < 3; e++) p[e] += k * q[e]; } return p.map((v) => v / w); };
        return { ...S, middle, wide: 0.24 };
    },
    crawl(spec, name) {
        const body = bodyOf(name), d = pieces(scene, body, PIECE), { steps, long, time, names } = JSON.parse(read(`maps/gait/${spec}.json`)); if (names.join() !== body.bones.map((b) => b.name).join()) throw new Error(`${spec} is of other bones`);
        const frames = steps.map((s) => Float32Array.from(s.at)), at = new Float32Array(frames[0].length);
        return { time, loops: true, draw(u) { const f = (u / time % 1) * frames.length, a = Math.floor(f) % frames.length, k = f - Math.floor(f), A = frames[a], B = frames[(a + 1) % frames.length]; for (let i = 0; i < at.length; i++) at[i] = A[i] + (B[i] - A[i]) * k; d.pose(at); }, gone: (u) => long * u / time, centre: [0, body.look.y, body.look.z], wide: 2.6, move: d.move, destroy: d.destroy, count: d.count };
    },
    live(F, d, body, spec) {
        // (How fast its wings go over a frame of the screen decides how many moments of them are seen at once.)
        const fast = () => playing && (F.rate ?? 0) * pace > 12 && F.wings;
        return { motion: F, time: F.time, loops: true, draw(u, dt) { const v = u % F.time, ghosts = fast() ? Array.from({ length: MOMENTS }, (_, i) => F.wings((u + (i + 0.5) / MOMENTS * Math.min(dt, 1 / 60) * pace) % F.time, v)) : []; d.pose(F.at(v), { fluff: F.fluff?.(v) ?? 0, shut: F.shut?.(v) ?? [0, 0], ghosts }); }, gone: (u) => F.far * Math.floor(u / F.time) + F.gone(u % F.time), centre: [0, body.look.y, body.look.z], wide: spec === 'eagle' ? 3.2 : 2.4, move: d.move, destroy: d.destroy, count: d.count };
    },
    // (`where`: for one that hangs where it is. One that goes along keeps the grass that goes by.)
    fly(spec, name, { where, from } = {}) {
        const body = bodyOf(name), L = MAKE.live(flight(body, FLY[spec]), pieces(scene, body, PIECE), body, spec); if (!where || L.motion.far > 0.5) return L; const around = place(scene, read, where, [[0, 0], [0.6, 0.6]], 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        return { ...L, draw(u, dt) { around.draw(u); L.draw(u, dt); }, destroy() { L.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); } };
    },
    /** A hummingbird at the flowers of a vine (../sips.js, trumpets.js). */
    sips(spec, name, { where, from, size = 3.2 }) {
        const body = bodyOf(name), F = sipping(body, spec), d = pieces(scene, body, PIECE), v = trumpets(scene, read, F), around = place(scene, read, where, [[0, 0], [0.6, 0.6]], 0.9 * 15000 * lit.bright, null, from?.[0]); ground.visible = false; scene.setAtmosphere(around.air ?? LAND); if (around.haze) scene.setFog(around.haze);
        const last = F.time - 1e-3, fast = () => playing && F.rate * pace > 12;
        return { motion: F, time: F.time, loops: false, draw(u, dt) { const t = Math.min(u, last), many = fast() ? Array.from({ length: MOMENTS }, (_, i) => F.wings(Math.min(last, t + (i + 0.5) / MOMENTS * Math.min(dt ?? 1 / 60, 1 / 60) * pace), t)) : []; around.draw(t); v.draw(t); d.pose(F.at(t), { fluff: F.fluff(t), shut: [F.val('blink', t), F.val('blink', t)], ghosts: many }); }, zoom: (u) => F.zoom(Math.min(u, last)), middle: (u) => F.middle(Math.min(u, last)), wide: size, destroy() { d.destroy(); v.destroy(); around.destroy(); ground.visible = true; scene.setAtmosphere(LAND); scene.setFog({ mode: 'none' }); }, count: d.count };
    },
    soar(spec, name) { const body = bodyOf(name); return MAKE.live(soar(body, SOAR[spec]), pieces(scene, body, PIECE), body, spec); },
    perch(spec, name) { const body = bodyOf(name); return MAKE.live(perch(body, PERCH[spec]), pieces(scene, body, PIECE), body, spec); },
    trip(spec, name) {
        const body = bodyOf(name), S = TRIP[spec], F = trip(body, S), d = pieces(scene, body, PIECE), big = F.span, load = F.carried ? stick(scene) : null, limbs = S.perches.map((p) => (p.round && !p.away ? bough(scene, { y: p.at[0], z: p.at[1], round: p.round, from: -2.1 * big, to: 0.75 * big, trunk: 0.22 * big }) : null));
        // (What is looked at goes after it evenly: its place over the moments about now.)
        const s = Math.min(0.3, 0.16 * (S.flights[0].air + 0.6)), middle = (u) => { let w = 0; const p = [0, 0, 0]; for (let i = -8; i <= 8; i++) { const k = Math.exp(-((i / 4) ** 2)), q = F.middle(Math.max(0, Math.min(F.time, u + i / 4 * s))); w += k; for (let e = 0; e < 3; e++) p[e] += k * q[e]; } return p.map((v) => v / w); };
        return { motion: F, time: F.time, loops: false, draw(u) { const v = Math.min(F.time - 1e-3, u); d.pose(F.at(v), { fluff: F.fluff(v), shut: F.shut(v) }); limbs.forEach((l, k) => l?.bend(-F.dip(k, v))); if (load) { const c = F.carried(v); load.put(c.at, c.tip); } }, middle: (u) => middle(Math.min(F.time - 1e-3, u)), wide: 2.0 * big, move: d.move, destroy() { d.destroy(); load?.destroy(); for (const l of limbs) l?.destroy(); }, count: d.count };
    },
};

const $ = (id) => document.getElementById(id), button = (text, parent, on) => { const b = document.createElement('button'); b.textContent = text; b.onclick = on; parent.append(b); return b; };
// (Over clouds the eye stays above them: what goes down into them is watched going.)
const picks = [], centre = () => { const c = shown.middle ? shown.middle(t) : shown.centre; return shown.over ? [c[0], Math.max(c[1], 1.1), c[2]] : c; };
/** Shows creature `c` doing `act`; the camera set afresh when it is another creature or another kind of going. */
function show(c, act = Object.keys(c.acts)[0]) {
    wanted = { c, act }; for (const p of picks) { p.button.className = p.c === c ? 'on' : ''; if (p.c === c) { turned(p.tab); p.button.scrollIntoView?.({ block: 'nearest' }); } }
    $('name').textContent = c.name; const acts = $('acts'); acts.replaceChildren(); for (const a of Object.keys(c.acts)) button(a, acts, () => show(c, a)).className = a === act ? 'on' : '';
    $('wait').style.display = 'block';
}
const sound = heard(); $('sound').onclick = () => { sound.on = !sound.on; $('sound').className = sound.on ? 'on' : ''; };
/** What is looked at, saved to a file (record.js): Record, or R, and again to stop. */
const film = recorder(scene, {
    sound, name: () => (shown ? `${shown.of.name} - ${shown.act}` : 'Creature'),
    said({ on, seconds, path, why }) {
        const clock = `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`, text = on ? `Stop ${clock}` : 'Record', label = $('record').querySelector('span'); if (label.textContent !== text) label.textContent = text; $('record').className = on ? 'on' : '';
        clearTimeout(film.hide); $('saved').style.display = on ? 'none' : 'flex'; if (on) return;
        $('saved').querySelector('span').textContent = [path ? `Saved ${seconds.toFixed(1)} s` : 'Nothing was saved', why].filter(Boolean).join(': '); const b = $('saved').querySelector('button'); b.style.display = path ? '' : 'none'; b.onclick = () => bro.app.revealPath(path); film.saved = path;
        film.hide = setTimeout(() => { $('saved').style.display = 'none'; }, 12000);
    },
}), filming = () => { if (film.on) film.stop(); else film.start(); };
$('record').onclick = filming; window.addEventListener('beforeunload', () => film.stop());
let framed = false;   // (whether what is shown was framed its own way)
/** (Made the frame after it is asked for, so that what was pressed shows at once.) */
function making() {
    const { c, act } = wanted, [how, spec, also = {}] = c.acts[act], { light, wider = 1, aside = [0, 0, 0] } = also; wanted = null; lights(light); const t0 = Date.now(), same = shown?.of === c && shown.how === how;
    shown?.destroy(); shown = { ...MAKE[how](spec, c.id, also), of: c, how, act, close: also.where === 'garden' && how !== 'crowd' && how !== 'flame' && how !== 'stars' /* (what is seen through is blurred as what is behind it) */, over: also.where === 'clouds' }; if (!shown.close) scene.setDepthOfField(null); if ((also.where === 'flats') !== glassy) { glassy = !glassy; scene.setSSR({ enabled: glassy,maxDistance: 40, steps: 96, thickness: 0.4 }); }   /* (shallow water gives back what stands in it) */ shown.wide *= wider; t = 0; { /* (the same one at something else: looked at from the same side, where it is now) */ const c = centre(); for (const k of ['pivot', 'pos']) cam[k] = cam[k].map((v, e) => v + c[e] - followed[e]); followed = c; } $('time').max = String(shown.time); $('wait').style.display = 'none';
    const own = wider !== 1 || how === 'prey'; if (!same || own || framed) vp.reframe(followed.map((v, e) => v + aside[e]), 0.4 * shown.wide / Math.tan(cam.fov * Math.PI / 360)); framed = own;
    // (Seen from its own side: `from`, [how far about it, how far down on it], rad.)
    shown.tilt = also.from?.[1]; if (also.from) { cam.rot = orbitRotation(...also.from); const [x, y, z, w] = cam.rot, d = cam.dist; cam.pos = [cam.pivot[0] + 2 * (x * z + w * y) * d, cam.pivot[1] + 2 * (y * z - w * x) * d, cam.pivot[2] + (1 - 2 * (x * x + y * y)) * d]; framed = true; }
    sound.of([spec, also.pips?.[0] ?? []].flat().join('+'), { home: HOME, where: also.where ?? 'plain', light, kind: how, marks: marksOf(shown.motion), time: shown.hears?.time ?? shown.time, loops: shown.loops === true && !shown.hears });
    console.log(`VIEW ${c.name}, ${act}:${shown.count} vertices, made in ${Date.now() - t0} ms`);
}
// (By tabs: what there is in each is seen at once. A heading where there is more than one under it.)
const TABS = { Animals: ['Four legs', 'Birds', 'Insects', 'Crawlers'], Invented: ['Invented', 'From words', 'Of the night, of the woods', 'Of the ground', 'Of the marsh', 'Of the tide', 'Of the moor', 'Of the garden', 'Of the sea', 'Of the sky', 'Of armour and blades', 'Of feathers'], Together: ['Together', 'Many of them', 'Of one mind'] }; TABS.Strange = ALL.map(([g]) => g).filter((g) => !Object.values(TABS).flat().includes(g));
let tab = null; const heads = [], tabs = Object.keys(TABS).map((k) => [k, button(k, $('tabs'), () => turned(k))]), turned = (k) => { if (tab === k) return; tab = k; for (const [q, b] of tabs) b.className = q === k ? 'on' : ''; for (const [h, q] of heads) h.style.display = q === k ? '' : 'none'; for (const p of picks) p.button.style.display = p.tab === k ? '' : 'none'; };
for (const [k, groups] of Object.entries(TABS)) for (const group of groups) { const of = ALL.find(([g]) => g === group)[1]; if (of.length > 1 && groups.length > 1) { const h = document.createElement('h2'); h.textContent = group; $('list').append(h); heads.push([h, k]); } for (const [name, id, acts] of of) { const c = { name, id, acts }; picks.push({ c, tab: k, button: button(name, $('list'), () => show(c)) }); } }
/** Everything there is, one act after another, from the one that is shown. */
let tour = false; $('tour').onclick = () => { tour = !tour; $('tour').className = tour ? 'on' : ''; if (tour) play(true); };
const onward = () => { const i = picks.findIndex((p) => p.c === shown.of), acts = Object.keys(shown.of.acts), j = acts.indexOf(shown.act) + 1; if (j < acts.length) show(shown.of, acts[j]); else show(picks[(i + 1) % picks.length].c); };
const paces = PACES.map(([text, v]) => [v, button(text, $('paces'), () => set(v))]), set = (v) => { pace = v; for (const [q, b] of paces) b.className = q === v ? 'on' : ''; };
const play = (on) => { playing = on; $('play').textContent = on ? 'Pause' : 'Play'; };
$('play').onclick = () => play(!playing);
$('time').oninput = () => { play(false); t = Number($('time').value); };
document.addEventListener('keydown', (e) => {
    const at = picks.findIndex((p) => p.c === shown?.of);
    if (e.key === ' ') { play(!playing); e.preventDefault(); } else if ((e.key === 'r' || e.key === 'R') && !e.repeat && !e.ctrlKey) { filming(); e.preventDefault(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { play(false); t = Math.max(0, t + (e.key === 'ArrowRight' ? 1 : -1) * Math.max(0.002, pace / 60)); e.preventDefault(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { show(picks[(at + (e.key === 'ArrowDown' ? 1 : -1) + picks.length) % picks.length].c); e.preventDefault(); }
});
let asked = false;
vp.onFrame((went) => {
    const dt = film.step(went); if (dt === null) return;
    if (wanted) { if (asked) { asked = false; try { making(); } catch (e) { shown = null; viewer.failed = e; $('wait').textContent = `It could not be made: ${e.message}`; throw e; } } else { asked = true; return; } }
    if (!shown) return;
    if (playing) t += dt * pace;
    if (tour && playing && t >= (shown.loops === true || shown.time < 12 ? Math.max(9, Math.min(16, shown.time)) : shown.time)) { onward(); return; }
    if (!shown.loops && t >= shown.time) t = 0;
    sound.go(shown.hears?.at(t) ?? t, playing, pace); const start = performance.now(); shown.draw(t, dt); viewer.spent = performance.now() - start;
    // Those that go on the spot have the ground go by under them; the others go, and the camera with them.
    grass.show(ground.visible); if (ground.visible) { grass.tall(HEAVY[shown.of.id] ?? 1); grass.go(shown.gone ? shown.gone(t) : 0); }
    // (Something this small is seen as through a lens held close: what is far before or behind it is soft.)
    if (shown.close) { const d = Math.hypot(...cam.pos.map((v, e) => v - followed[e])); scene.setDepthOfField({ focusDistance: d, focalLength: 0.45 * d + 1.2, maxBlur: lit.night ? 1.6 : 7 });   /* (by night: its stars are to be seen) */ }
    // (`zoom`: an act that goes from something small to something big is seen from as far off as it needs; the one who looks may still go nearer.)
    // (`gaze`: how far it is looked up (rad) from how it was first looked at: at what is in the sky.)
    if (shown.gaze) { const g = shown.gaze(Math.min(t, shown.time)), d = g - (shown.gazed ?? 0); if (Math.abs(d) > 1e-7) { const [x, y, z, w] = cam.rot, s = Math.sin(d / 2), c = Math.cos(d / 2), r = cam.rot = [x * c + w * s, y * c + z * s, z * c - y * s, w * c - x * s], far = cam.dist; cam.pos = [cam.pivot[0] + 2 * (r[0] * r[2] + r[3] * r[1]) * far, cam.pivot[1] + 2 * (r[1] * r[2] - r[3] * r[0]) * far, cam.pivot[2] + (1 - 2 * (r[0] * r[0] + r[1] * r[1])) * far]; } shown.gazed = g; }
    // (`round`: how far the eye has gone about it (rad), over whatever the one who looks has turned it.)
    if (shown.round) { const g = shown.round(Math.min(t, shown.time)), d = g - (shown.rounded ?? 0); if (Math.abs(d) > 1e-7) { const [x, y, z, w] = cam.rot, s = Math.sin(d / 2), c = Math.cos(d / 2), S = Math.sin(d), C = Math.cos(d), [a, , b] = cam.pos.map((v, e) => v - cam.pivot[e]); cam.rot = [c * x + s * z, c * y + s * w, c * z - s * x, c * w - s * y]; cam.pos = [cam.pivot[0] + C * a + S * b, cam.pos[1], cam.pivot[2] + C * b - S * a]; } shown.rounded = g; }
    if (shown.zoom) { const z = shown.zoom(Math.min(t, shown.time)), k = z / (shown.zoomed ?? 1); if (Math.abs(k - 1) > 1e-6) { cam.pos = cam.pos.map((v, e) => cam.pivot[e] + (v - cam.pivot[e]) * k); cam.dist *= k; } shown.zoomed = z; }
    const c = centre(); for (const k of ['pivot', 'pos']) cam[k] = cam[k].map((v, e) => v + c[e] - followed[e]); followed = c;
    if (playing || document.activeElement !== $('time')) $('time').value = String(t % shown.time);
    $('clock').textContent = `${(t % shown.time).toFixed(2)} s`; film.drew(t, pace, playing);
});
// (What the sky gives back, from the eye's side: the way it looks, (0, 0, -1) turned by where it is.)
vp.onView(() => { const [x, y, z, w] = cam.rot; fill.direction = [-2 * (x * z + w * y), -0.45, -(1 - 2 * (x * x + y * y))]; });
globalThis.viewer = { film, sound, picks, show, set, play, get shown() { return shown; }, get waiting() { return !!wanted; }, seek(v) { t = v; }, cam, vp, scene, ground, skins: live, spent: 0 };
set(1); show(picks.find((p) => p.c.id === (bro.app.argv?.find((a) => a !== '--') ?? 'pigeon'))?.c ?? picks[0].c);
