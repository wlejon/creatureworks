// What to mend next: everything the measuring tools last said of every act, put together and ranked.
//   . tools/env.sh; cpu 60 judge/worst.js $H [how many]      reads film/{framing,tones,flicks_all,stretch,lively,touch}.txt, whichever there are (framing.sh, tones.sh, flicks.sh, tools/judgestretch.sh all, tools/lively.sh, tools/judgetouch.sh all)
// An act's score is the sum of what is past a limit, each measure counted 3 at most, so that one odd number does not hide an act that is a little wrong in four ways.
// The numbers do not know what was meant: a sleeper stands still, a hider's face is hidden. MEANT says so, after looking; what is in it is left out.
const fs = require('fs'), [home, many = '25'] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), lines = (p) => { try { return fs.readFileSync(`${home}/film/${p}${p.endsWith('pairs') ? '' : '.txt'}`, 'utf8').split('\n').filter(Boolean); } catch { say(`(no film/${p}.txt)`); return []; } };
const MEANT = {
    still: 'tor_suns fawn_dreams croon_dozes tor_stone tor_meets tor_met tor_carries mouse_lodges coil_rests giant_nests giant_yawns pendle_hangs breaker_yawns lume_hides sprite_hides sprite_comforts stag_stars scold_dozes_a twain_dozes lume_unseen warden_holds warden_wakes reef_dreams bloom_wakes elephant_minds reef_frights stag_answers hind_returns',
    // (The camera is with the other one, or goes from one to the next; or it has gone under its clouds.)
    out: 'giant_yawns breaker_yawns stag_answers shear_answers sprite_charmed sprite_perches elephant_minds drifter_leaps drifter_rises reef_dreams reef_frights reef_wakes reef_shell stilt_leads sprite_meets' /* (what is told as the reef's nose is the top of its mantle) */, small: 'stilt_leads', face: '',
    // (They go at one pace all the way, as one does who walks a long way in a file.)
    even: 'stilt_leads stilt_second stilt_dozes stiltling_along',
    // (It is what they do: they hide, or they hold their hands before their faces.)
    hidden: 'lume_hides sprite_hides giant_frights giant_grieves lume_unseen',
    // (Rain, and grass that flies by.)
    blinks: 'isle_rained paper_rains mouse',
    // (Dust lies on it, or it is dark until it flashes.)
    tones: 'horse_rolls lume_stalks lume_calls croon_wisp',
};
const meant = (what, name) => MEANT[what].split(' ').includes(name);
// The viewer's list: which scores each of its acts plays.
const main = fs.readFileSync(`${home}/viewer/main.js`, 'utf8'), list = main.slice(main.indexOf("['Invented', ["), main.indexOf('const PACES')), acts = []; let id = null;
for (const m of list.matchAll(/\['([^']+)', '([a-z_0-9]+)', \{|(?:'([^']+)'|([A-Z][A-Za-z]*)): \['([a-z]+)', (\[[^\]]*\]|'[^']*')/g)) { if (m[2]) id = m[2]; else acts.push({ id, act: m[3] ?? m[4], kind: m[5], scores: [...m[6].matchAll(/'([^']+)'/g)].map((q) => q[1]), wrong: [] }); }
// (A name in MEANT that is no act's is a slip, two names run together or one gone: it is said, and leaves out nothing.)
{ const known = new Set(acts.flatMap((q) => [q.id, ...q.scores])), slips = Object.entries(MEANT).flatMap(([k, v]) => v.split(' ').filter((n) => n && !known.has(n)).map((n) => `${k}: ${n}`)); if (slips.length) say(`MEANT names what is no act's: ${slips.join(', ')}`); }
const find = (a, b) => acts.find((q) => q.id === a && q.act === b), each = (score, f) => acts.filter((q) => q.scores.includes(score)).forEach(f), add = (q, much, what) => { if (q && much > 0) q.wrong.push([Math.min(3, much), what]); }, num = (s) => parseFloat(s);
for (const l of lines('framing')) {
    const [who, fills, out, , face, hidden] = l.split(' | '); if (!fills || !face) continue; const at = who.indexOf(', '), q = find(who.slice(0, at), who.slice(at + 2)); if (!q) continue;
    out.split(/, (?=\d+%)/).forEach((v, i) => { if (!meant('out', q.scores[i])) add(q, num(v) / 25, `${q.scores[i] ?? i}'s head out of the picture ${v}`); }); if (!meant('small', q.scores[0])) add(q, (33 - num(fills)) / 8, `small in the picture (${num(fills)}%)`);
    if (!meant('face', q.scores[0])) add(q, (20 - num(face)) / 8, `its face hardly seen (${num(face)}%)`);
    hidden?.split(/, (?=\d+%)/).forEach((v, i) => { if (!meant('hidden', q.scores[i])) add(q, (num(v) - 15) / 15, `something stands before ${q.scores[i] ?? i}'s face ${v}`); });
}
for (const l of lines('tones')) {
    const [who, burnt, dark, range, lost] = l.split(' | '); if (!lost) continue; const at = who.indexOf(', '), q = find(who.slice(0, at), who.slice(at + 2)); if (!q || q.scores.some((s) => meant('tones', s))) continue;
    add(q, (num(burnt) - 2) / 3, `${num(burnt)}% of it burnt white`); add(q, (num(dark) - 20) / 10, `${num(dark)}% of it black`); add(q, (70 - num(range)) / 12, `all of one tone (${num(range)} of 255)`); add(q, (num(lost) - 28) / 8, `${num(lost)}% of its outline lost in what is behind it`);
}
for (const l of lines('flicks_all')) { const m = /([\d.]+) of 10000 blink ([a-z_0-9]+), (.+?): at ([\d.]+)/.exec(l); if (!m) continue; const q = find(m[2], m[3]); if (q && !q.scores.some((s) => meant('blinks', s))) add(q, (num(m[1]) - 5) / 8, `blinks ${m[1]} of 10000 at ${m[4]}`); }
for (const l of lines('stretch')) { const m = /^([a-z_0-9]+): worst ([\d.]+) \(([^)]+)\)/.exec(l); if (m) each(m[1], (q) => add(q, (num(m[2]) - (/^reef/.test(m[1]) ? 8 : 4)) / 1.5,   /* (arms with no bones do draw out) */ `${m[1]}'s skin ${m[2]} times (${m[3]})`)); }
for (const l of lines('lively')) {
    const c = l.split('|'); if (c.length < 7 || l.startsWith('act ')) continue; const name = l.split(' ')[0], [snap, still] = c[3].trim().split(/\s+/).map(num), [flop, fold, tight] = c[4].trim().split(/\s+/).map(num), dead = /dead: (.*)/.exec(l)?.[1];
    each(name, (q) => {
        if (!meant('still', name)) { add(q, (still - 60) / 10, `${name} stands still ${still}% of it`); add(q, (snap - 16) / 12, `${name} twitches and stands (${snap})`); } if (!meant('even', name)) add(q, (3 - snap) / 0.6, `${name} drifts at one pace (${snap})`);
        add(q, (flop - 5) / 2.5, `${name}'s legs flop ${flop} times a second`); add(q, (fold - 130) / 8, `${name} folds a joint ${fold} degrees`); if (dead) add(q, 0.4 + 0.15 * (num(/and (\d+)/.exec(dead)?.[1]) || 0), `${name}'s ${dead} never move`);
    });
}
{
    // (The deepest of a pair's meetings, once.)
    const deepest = new Map(); for (const [pair, l] of lines('touch/pairs').flatMap((p) => lines(`touch/${p.replace(' ', '_')}`).map((l) => [p, l]))) { const m = /deepest ([\d.]+) cm at ([\d.]+) s/.exec(l); if (m && pair && num(m[1]) > (deepest.get(pair)?.[0] ?? 0)) deepest.set(pair, [num(m[1]), m[2]]); }
    for (const [p, [cm, at]] of deepest) acts.filter((q) => p.split(' ').every((s) => q.scores.includes(s))).forEach((q) => add(q, (cm - 2) / 1.5, `${p.replace(' ', ' and ')} ${cm} cm into each other at ${at} s`));
}
for (const q of acts) q.sum = q.wrong.reduce((s, [v]) => s + v, 0); acts.sort((a, b) => b.sum - a.sum);
for (const q of acts.slice(0, +many)) if (q.sum > 0) say(`${q.sum.toFixed(1).padStart(4)}  ${q.id}, ${q.act}: ${q.wrong.sort((a, b) => b[0] - a[0]).map((w) => w[1]).join('; ')}`);
const sound = acts.filter((q) => q.sum < 0.5).length; say(`${acts.length} acts; ${sound} with nothing much against them`);
