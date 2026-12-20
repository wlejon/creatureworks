// Pictures from prompts and reference pictures, as jobs.js names them: all
// read first (16 at most), the reader (8.5 GiB) let go, then all drawn.
//   bro-headless <app> pictures/draw.js -- <dir> <job> <job>...
import { JOBS as STUDIES } from "./jobs.js";
import { MOVES } from "./moves.js";
import { ZOO } from "./zoo.js";
import { WONDERS } from "./wonders.js";
import { WORDS } from "./words.js";
import { BLADES } from "./blades.js";
import { BLOOMS } from "./blooms.js";
import { DEERS } from "./deers.js";
import { BREAKERS } from "./breakers.js";
import { GIANTS } from "./giants.js";
import { HORSES } from "./horses.js";
import { BESIDE } from "../tools/home.js";
import { PAINTS } from "./paints.js";
import { LEAPS } from "./leaps.js";
import { HANGERS } from "./hangers.js";
const JOBS = { ...DEERS, ...BREAKERS, ...GIANTS, ...HANGERS, ...PAINTS, ...LEAPS, ...HORSES, ...STUDIES, ...MOVES, ...ZOO, ...WORDS, ...WONDERS, ...BLOOMS, ...BLADES }, [dir, ...names] = bro.app.argv;
const since = (t) => ((Date.now() - t) / 1000).toFixed(1), t0 = Date.now();
const pipeline = bro.diffusion.loadModel(`${BESIDE}/brodiffusion/weights/qwen-image-2.1`, { quantizeWeights: true });
console.log(`DRAW loaded in ${since(t0)} s`);
const jobs = names.map((name) => ({ name, steps: 8, seed: 7, ...JOBS[name], images: JOBS[name].images.map((f) => `${dir}/${f}`) }));
const t1 = Date.now();
for (const { prompt, images } of jobs) if (!images.length) pipeline.qwenImage21EncodePrompt(prompt); else pipeline.qwenImage21EncodePromptImages(prompt, images, 1024);
pipeline.qwenImage21ReleaseTextEncoder();
console.log(`DRAW read ${jobs.length} in ${since(t1)} s`);
for (const { name, prompt, images, steps, seed, width, height } of jobs) {
    const t = Date.now();
    const r = pipeline.generate(prompt, { ...(images.length ? { conditionImages: images, outputResolution: 1024 } : { width, height }), steps, guidanceScale: 1, seed });
    bro.image.encodePngFile(`${dir}/draw/${name}.png`, r.data, r.width, r.height, 4);
    console.log(`DRAW ${name} ${r.width}x${r.height} in ${since(t)} s`);
}
