// One maker of pictures (tools/env.sh draw, PICTURES=qwen): Qwen-Image 2.1 on this machine, through bro.diffusion. Needs its weights
// (../brodiffusion/weights/qwen-image-2.1) and a 24 GB GPU. All the jobs' prompts are read first (16 at most), the reader (8.5 GiB) let go, then all drawn.
//   bro-headless <app> pictures/qwen.js -- <dir> <job> <job>...      -> <dir>/draw/<job>.png
import { JOBS } from "./all.js";
import { BESIDE } from "../tools/home.js";
const [dir, ...names] = bro.app.argv;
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
