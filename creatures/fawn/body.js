import { FAWN } from "../../bodies/deer.js";
import { deer } from "../../bodies/body.js";
export const make = (cell = 0.007, real) => ({ ...deer(FAWN, cell, real), mid: 0.02, look: [0.4, 0.02] });
