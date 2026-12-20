// Makes the sound of an act, beside the viewer (a worker): { id, name, how } -> { id, rate, left, right }, or { id, failed }.
import { soundtrack } from "../sound/sounds.js";
self.onmessage = async ({ data: { id, name, how } }) => {
    try { const s = await soundtrack(name, how); self.postMessage({ id, ...s }, [s.left.buffer, s.right.buffer]); } catch (e) { self.postMessage({ id, failed: `${e.message}` }); }
};
