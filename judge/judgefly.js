// Judges a flier's flight.   bro-headless --no-gpu <app> judge/judgefly.js -- <creature>
import { FLIER } from "../bodies/flies.js"; import { judge } from "../motion/flight.js"; import { FLY } from "../acts/flyspecs.js";
import { BIRD } from "../bodies/birds.js"; import { judge as judgeBird } from "../motion/perch.js"; import { PERCH, SOAR } from "../acts/birdspecs.js"; import { judge as judgeSoar } from "../motion/soar.js";
const [creature] = bro.app.argv, fails = (SOAR[creature] ? judgeSoar : BIRD[creature] ? judgeBird : judge)((BIRD[creature] ?? FLIER[creature])(), SOAR[creature] ? SOAR[creature] : BIRD[creature] ? PERCH[creature] : FLY[creature], (s) => console.log(`FLY ${creature}: ${s}`));
console.log(`FLY ${creature}: ${fails.length ? `${fails.length} FAILED` : 'ALL PASSED'}`);
