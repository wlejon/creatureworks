// Judges a flier's flight.   bro-headless --no-gpu <app> judgefly.js -- <creature>
import { FLIER } from "./app/flies.js"; import { judge } from "./flight.js"; import { FLY } from "./flyspecs.js";
import { BIRD } from "./app/birds.js"; import { judge as judgeBird } from "./perch.js"; import { PERCH, SOAR } from "./birdspecs.js"; import { judge as judgeSoar } from "./soar.js";
const [creature] = bro.app.argv, fails = (SOAR[creature] ? judgeSoar : BIRD[creature] ? judgeBird : judge)((BIRD[creature] ?? FLIER[creature])(), SOAR[creature] ? SOAR[creature] : BIRD[creature] ? PERCH[creature] : FLY[creature], (s) => console.log(`FLY ${creature}: ${s}`));
console.log(`FLY ${creature}: ${fails.length ? `${fails.length} FAILED` : 'ALL PASSED'}`);
