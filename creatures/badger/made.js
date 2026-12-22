// All that is drawn of it, as numbers, kept in maps/ until what it is made from changes. Run by itself it makes them
// with no picture, and says how long each took:   . tools/env.sh; cpu 580 creatures/badger/made.js -- run
import { kept } from '../../bodies/kept.js';
import { skinOf } from './body.js';
import { skinColours, strands } from './fur.js';
import { hardAndWet } from './head.js';

const FROM = ['body', 'groom', 'fur', 'head'].map((f) => `creatures/badger/${f}.js`).concat('bodies/pelt.js');
export const made = ({ hairs = 1, cell = 0.0034 } = {}) => {
    const T = [Date.now()], skin = kept('badger_skin', FROM.slice(0, 1), () => skinOf(cell), `${cell}`); T.push(Date.now());
    const it = kept('badger_made', FROM, () => { const { P, N, I, W, B } = skin, C = skinColours(skin); T.push(Date.now()); const fur = strands(skin, { hairs }); T.push(Date.now()); return { body: { P, N, C, I, W, B }, fur, ...hardAndWet() }; }, `${hairs} ${cell}`);
    T.push(Date.now()); console.log(`STAGE badger made: ${T.slice(1).map((t, i) => ((t - T[i]) / 1000).toFixed(1)).join(', ')} s; ${it.fur.count} hairs, ${it.body.P.length / 3} places`); return it;
};
if (globalThis.scriptArgs?.[0] === 'run') made();
