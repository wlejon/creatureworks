// The wraith at what it does, as judge/workwraith.js kept it: its threads, its bones and what it feels where they are at a time (creatures/wraith/look.js draws all of it).
//   cloak(scene, home, name, { bright (nits) }) -> { time, count, draw(t), middle(t), destroy() }
import { FACE } from '../creatures/wraith/body.js';
import { played, wraith } from '../creatures/wraith/look.js';
export function cloak(scene, home, name, { bright }) {
    const act = played(home, name), it = wraith(scene, { bright }), face = (t) => act.on(t, 'head', FACE);
    const middle = (t) => { let w = 0; const p = [0, 0, 0]; for (let i = -10; i <= 10; i++) { const k = Math.exp(-((i / 5) ** 2)), v = face(t + 0.08 * i); w += k; p[0] += k * v[0]; p[2] += k * v[2]; p[1] += k * Math.max(0.4, Math.min(2.2, v[1])); } return p.map((v) => v / w); };
    // (Its flame leans back from where it is carried, and a little late.)
    const lags = (t) => { const a = act.on(t - 0.16, 'chest', FACE), b = act.on(t - 0.02, 'chest', FACE), c = (v) => Math.max(-0.75, Math.min(0.75, v)); return [c(2.6 * (a[0] - b[0])), c(2.6 * (a[2] - b[2]))]; };
    return { time: act.time, count: it.count, middle, draw(t) { const { threads, bones, told } = act.at(t); it.pose(bones); it.cloth(threads); it.feel(told, t, lags(t)); }, destroy: () => it.destroy() };
}
