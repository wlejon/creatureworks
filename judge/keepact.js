// Works out the act of a creature that is alive in it (its motion.js: export const ALIVE = true) where there is a scene, and keeps it: the judges, which have none, read it from there. Kept already, it is only looked up.
//   . tools/env.sh; bare 110 320 180 judge/keepact.js <act>          (tools/staged.sh <creature> keep; through.sh and staged.sh's judge ask for it themselves)
import { stagedAct } from './stagedact.js';
const A = await stagedAct(scriptArgs[0]); console.log(A ? `KEPT ${A.name}: ${A.count} moments, ${A.names.length} bones, ${JSON.stringify(A.act.judge ?? {})}` : `KEPT FAIL: ${scriptArgs[0]} has no motion.js`);
