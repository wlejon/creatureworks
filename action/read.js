// action/read.js - what a track file says of itself.   -- <track.json> <out, no ending> [which, from 1]
import { measure } from './measure.js';
import { drawSheet, told } from './sheet.js';
const [file, out, which] = scriptArgs.filter((a) => a !== '--'), fs = require('fs'), all = [JSON.parse(fs.readFileSync(file, 'utf8'))].flat(), M = all.map(measure);
M.forEach((m, i) => { for (const l of told(all[i], m)) console.log('ACTION', l); });
const worst = (m) => m.finds.reduce((s, f) => s + f.bad, 0), k = which ? which - 1 : M.reduce((b, m, i) => (worst(m) > worst(M[b]) ? i : b), 0), page = document.createElement('canvas'); page.width = 1500; page.height = 900;
drawSheet(all[k], M[k], [], page); bro.image.encodePngFile(out + '.png', new Uint8ClampedArray(page.getContext('2d').getImageData(0, 0, 1500, 900).data), 1500, 900, 4);
