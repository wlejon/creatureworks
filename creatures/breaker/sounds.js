// The breaker: when it drums, the dance has music besides its feet and its voice (acts/dances.js's music).
import { music } from "../../acts/dances.js";
export const also = (act, kit) => (act === 'breaker_drums' ? music(kit) : []);
