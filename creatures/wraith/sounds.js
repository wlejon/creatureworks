// Cloth, as it goes past itself and through the air (sound/things.js), in the wind of its act; nobody in it has any breath.
import { WRAITHS } from "../../acts/wraiths.js";
import { blowing, clothed } from "../../sound/things.js";
export const WIND = Object.fromEntries(Object.entries(WRAITHS).filter(([, S]) => S.wind).map(([name, S]) => [name, blowing(S.wind)]));
export const VOICES = Object.fromEntries(Object.keys(WRAITHS).map((name) => [name, () => clothed(name)]));
