// What the viewer opens on, and what its list shows in each tab; a picture of the whole window, its controls and all.
//   bro-headless . viewer/listed.js -- <out.png> | -- <creature> <out.png>
const { argv } = bro.app, out = argv.at(-1);
if (!waitUntil(() => globalThis.viewer?.failed || globalThis.viewer?.shown, 12000) || viewer.failed) throw new Error('LISTED FAIL: nothing is shown');
for (let i = 0; i < 5; i++) { advanceTime(1000 / 60); flush(); }
const tabs = [...new Set(viewer.picks.map((p) => p.tab))];
for (const tab of tabs) console.log(`LISTED ${tab}: ${viewer.picks.filter((p) => p.tab === tab).map((p) => p.c.name).join(', ')}`);
console.log(`LISTED opens on ${viewer.shown.of.id}, ${viewer.shown.act}; seen in the list now: ${viewer.picks.filter((p) => p.button.style.display !== 'none').map((p) => p.c.name).join(', ')}`);
screenshot(out);
