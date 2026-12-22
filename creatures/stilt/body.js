import { STILT } from "../../bodies/stilt.js";
import { deer } from "../../bodies/body.js";
export const make = (cell = 0.02, real = false) => ({ ...STILT.bends(deer(STILT, cell, real)), eased() {}, evens: STILT.evens, mid: 0, look: [1.4, 0.4] });
