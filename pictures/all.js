// Every picture that may be asked for, by name: { prompt, images: [reference pictures, under the home folder, in order], width?, height? }.
// A job's prompt says what each of its pictures is; whoever draws it reads them in that order (ask.js, qwen.js).
import { JOBS as STUDIES } from "./jobs.js";
import { MOVES } from "./moves.js";
import { ZOO } from "./zoo.js";
import { WONDERS } from "./wonders.js";
import { WORDS } from "./words.js";
import { BLADES } from "./blades.js";
import { BLOOMS } from "./blooms.js";
import { DEERS } from "./deers.js";
import { BREAKERS } from "./breakers.js";
import { GIANTS } from "./giants.js";
import { HORSES } from "./horses.js";
import { PAINTS } from "./paints.js";
import { LEAPS } from "./leaps.js";
import { HANGERS } from "./hangers.js";
import { UNDERS } from "./unders.js";
export const JOBS = { ...UNDERS, ...DEERS, ...BREAKERS, ...GIANTS, ...HANGERS, ...PAINTS, ...LEAPS, ...HORSES, ...STUDIES, ...MOVES, ...ZOO, ...WORDS, ...WONDERS, ...BLOOMS, ...BLADES };
