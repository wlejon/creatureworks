// Runs one of the viewer's looking tools on a copy of an act with a known fault in it: to try out whether what the tool shows is enough to find it. The fault is laid over the act as it is read, and nothing kept is written to.
//   bro-headless . viewer/planted.js -- <fault.json> <look|onion|motion> <what that takes>...
//   (fault.json: { act: 'hind_listens', fault: { kind: 'pop', ... } } as judge/plant.js has them; or { act: 'hind_walk', gait: <a path to it made otherwise> }; or {} for the act as it is)
import { planted } from "../judge/plant.js";
const fs = require('fs'), [path, tool] = bro.app.argv, { act, fault, gait } = JSON.parse(fs.readFileSync(path, 'utf8')), HOME = bro.app.dir, read = fs.readFileSync; let raw = null, laid = 0;
bro.app.argv.splice(0, 2);
if (fault) fs.readFileSync = (p, ...how) => { if (!String(p).endsWith(`viewer/gone/${act}.bin`)) return read(p, ...how); laid++; raw ??= planted(HOME, act, read(p), fault); return raw; };
if (gait) fs.readFileSync = (p, ...how) => { if (!String(p).endsWith(`maps/gait/${act}.json`)) return read(p, ...how); laid++; return read(gait, ...how); };
if (!['look', 'onion', 'motion'].includes(tool)) throw new Error(`PLANTED FAIL: ${tool} is not one of look, onion, motion`);
const end = '.js'; await import(`./${tool}${end}`);   /* (two holes: with one, or a name written out, it would be read and run before this file) */
if ((fault || gait) && !laid) throw new Error('PLANTED FAIL: the act was never read, and what was seen is as it is kept');
