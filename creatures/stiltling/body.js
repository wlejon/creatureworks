import { STILTLING } from "../../bodies/stilt.js";
import { deer } from "../../bodies/body.js";
export const make = (cell = 0.02, real = false) => ({ ...STILTLING.bends(deer(STILTLING, cell, real)), eased() {}, evens: STILTLING.evens, mid: 0, look: [1.4, 0.4] });
