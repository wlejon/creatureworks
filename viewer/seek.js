// The viewer's list, sought in and turned through: what is typed narrows it across every tab, only what is listed
// has buttons, and one shown from anywhere is found in it.   bro-headless . viewer/seek.js -- <first creature> [picture.png]
const [, picture] = bro.app.argv, say = (s) => console.log(`SEEK ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
assert(waitUntil(() => globalThis.viewer?.shown, 12000), 'nothing is shown');
const { viewer } = globalThis, $ = (id) => document.getElementById(id), seek = $('seek');
const names = () => [...$('list').querySelectorAll('button')].map((b) => b.textContent), type = (s) => { seek.value = s; seek.oninput(); flush(); };
// (Each tab lists what is in it, and nothing else has a button.)
for (const b of $('tabs').querySelectorAll('button')) {
    b.onclick(); flush(); const tab = b.textContent, want = viewer.picks.filter((p) => p.tab === tab).length, have = names().length;
    if (have !== Math.min(want, 150)) fail(`${tab}: ${have} buttons for ${want}`); else say(`${tab}: ${have}`);
    if (viewer.picks.filter((p) => p.button).length !== have) fail(`${tab}: buttons kept for what is not listed`);
}
// (What is typed is looked for everywhere.)
type('horse'); if (!names().includes('Horse')) fail(`"horse" finds ${names().join(', ')}`); else say(`"horse": ${names().join(', ')}`);
type('of the'); const those = viewer.picks.filter((p) => `${p.c.name} ${p.c.id} ${p.group}`.toLowerCase().includes('of the')).length; if (names().length !== Math.min(those, 150)) fail(`"of the": ${names().length} for ${those}`); else say(`"of the": ${names().length}, under their groups`);
type('zzqx'); if (names().length) fail(`"zzqx" finds ${names().join(', ')}`);
// (One shown while something else is sought is found: the search is let go and its tab turned to.)
type('horse'); const far = viewer.picks.find((p) => p.tab !== 'Animals'); viewer.show(far.c); flush();
if (!far.button || far.button.className !== 'on' || seek.value !== '') fail(`${far.c.name}, shown while "horse" was sought, is not listed and lit`); else say(`${far.c.name} shown: listed in ${far.tab}, lit`);
type('');
if (picture) { advanceTime(500); flush(); screenshot(picture); }
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
