// How loud each is against its place (sound/loudness.js):  bro-headless --no-gpu --grant files tests/_smoke_app judge/howloud.js -- <home> <names, comma between>      (tools/howloud.sh: four at once)
import { RATE, soundtrack } from "../sound/world.js"; import { shown } from "./shown.js"; import { lasts, marked } from "../sound/marked.js"; import { stands } from "../sound/loudness.js";
const [home, names] = bro.app.argv, all = shown(home), say = (s) => console.log(`COURSE ${s}`);
for (const name of names.split(',')) {
    const act = all.find((a) => a.name === name); if (!act) { say(`nothing called ${name}`); continue; }
    const { kind, where, light, creature } = act, marks = marked({ name, kind }), time = Math.min(40, marks?.round ? 24 : marks?.time ?? lasts({ name, kind }) ?? act.time ?? 24), S = await stands(name, { home, where, light, time, kind, marks, creature }, soundtrack);
    say(`${name} (${where}): place ${S.place.toFixed(0)} dB; it ${S.heard ? `${S.usual.toFixed(0)} over that, at its loudest ${S.most.toFixed(0)}` : 'is not heard'}; middle ${bro.ear.measure({ samples: S.own.left, sampleRate: RATE }).centroidHz.toFixed(0)} Hz; heard ${Math.round(100 * S.heard)}% of it`);
}
