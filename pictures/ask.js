// Pictures asked for in writing: a brief that any agent with an image model can work through (tools/env.sh draw writes it and hands it on).
// Each job is one picture: its prompt, its reference pictures by full path (the prompt says what each is) and where the picture is to be saved.
//   bro-headless --no-gpu --grant files <app> pictures/ask.js -- <home> <maker> <job>...      -> prints ASK <brief's path>
// The brief is <home>/draw/ask/<time>.md; the one who draws writes beside it <time>.json, { job: { path, ok, note } }.
// A job may also say `tile: true` (a texture that repeats with no seam) or `cutout: true` (nothing behind it: a transparent PNG).
// maker `agy` keeps count of what is asked of it (draw/ask/ledger.json): 18 pictures in 5 hours at most, and it will not ask for more.
import { JOBS } from "./all.js";
const fs = require('fs'), [home, maker, ...names] = bro.app.argv, say = (s) => console.log(`ASK ${s}`), HOURS = 5, MOST = 17;
const missing = names.filter((n) => !JOBS[n]); if (missing.length) { say(`FAIL: no job called ${missing.join(', ')} (pictures/all.js)`); throw new Error('no such job'); }
const lost = names.flatMap((n) => JOBS[n].images.filter((f) => !fs.existsSync(`${home}/${f}`)).map((f) => `${n}: ${f}`)); if (lost.length) { say(`FAIL: these pictures are not there: ${lost.join('; ')}`); throw new Error('no such picture'); }
fs.mkdirSync(`${home}/draw/ask`, { recursive: true });
const ledger = `${home}/draw/ask/ledger.json`, now = Date.now(), kept = fs.existsSync(ledger) ? JSON.parse(fs.readFileSync(ledger, 'utf8')).filter((e) => now - e.at < HOURS * 3600e3) : [];
if (maker === 'agy') {
    if (kept.length + names.length > MOST) { const next = new Date(kept[0].at + HOURS * 3600e3); say(`FAIL: ${kept.length} pictures asked for in the last ${HOURS} h; ${names.length} more is over ${MOST}. The first of them is out of the count at ${next.toTimeString().slice(0, 5)}`); throw new Error('over the count'); }
    fs.writeFileSync(ledger, JSON.stringify([...kept, ...names.map((job) => ({ at: now, job }))], null, 1));
}
const stamp = new Date(now).toISOString().replace(/[-:]/g, '').replace('T', '_').slice(0, 15), brief = `${home}/draw/ask/${stamp}.md`, manifest = `${home}/draw/ask/${stamp}.json`;
const size = (j) => j.width && j.height ? `${j.width} x ${j.height} pixels, or the nearest your image model makes in that shape` : j.images.length ? 'about 1024 pixels on its longer side, in the shape of picture 1' : 'about 1024 x 1024 pixels';
const one = (n, i) => {
    const j = JOBS[n], refs = j.images.map((f, k) => `   - picture ${k + 1}: ${home}/${f}`).join('\n');
    return `## ${i + 1}. ${n}\n\n- Save as: ${home}/draw/${n}.png\n- Size: ${size(j)}${j.tile ? '\n- It must tile: its left edge runs on into its right and its top into its bottom with no seam, and nothing in it is so big or so lit that the repeat shows.' : ''}${j.cutout ? '\n- Nothing behind it: a PNG with a true transparent background (alpha), not white or a checkerboard.' : ''}\n${j.images.length ? `- Reference pictures, given to the image model in this order:\n${refs}\n` : ''}- Prompt (give it as it is):\n\n> ${j.prompt.replace(/\n/g, '\n> ')}\n`;
};
fs.writeFileSync(brief, `# Pictures to draw

These are reference pictures for creatures made in code: they are studied, never shown. Draw each job below with your image generator, one image per job.

- One job, one image. Never put two jobs, or two views of one, into one image, a sheet or a collage, however few images you have left: packed images come out like toys.
- Open each job's reference pictures from disk and give them to the image generator in the order listed, with the prompt as written. The prompt says what each picture is.
- Save each image as a PNG at exactly the path given, its folder made if it is not there. Do not crop it, and add no text, border, signature or caption.
- Work in the order given. If a picture is refused, or you run out of images, go on to the next or stop, and say so.
- When you are done (or stopped), write ${manifest} as JSON: { "<job>": { "path": "<where it was saved>", "ok": true or false, "note": "<anything to say, such as why not>" } } for every job.

${names.map(one).join('\n')}`);
say(brief);
// (What each is to be fitted back to when it is drawn, whatever shape the image model made it: its asked size, or its first picture's. tools/env.sh draw.)
for (const n of names) say(`FIT ${n} ${JOBS[n].images.length ? `${home}/${JOBS[n].images[0]}` : `${JOBS[n].width ?? 1024}x${JOBS[n].height ?? 1024}`}`);
