// Makes the sound of an act, beside the viewer (a worker): { id, name, how } -> { id, rate, left, right }, or { id, failed }.
import { soundtrack } from "../sound/sounds.js";
self.onmessage = ({ data: { id, name, how } }) => {
    try { const s = soundtrack(name, how); self.postMessage({ id, ...s }, [s.left.buffer, s.right.buffer]); } catch (e) { self.postMessage({ id, failed: `${e.message}` }); }
};
