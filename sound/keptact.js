// An act that was worked out and kept (viewer/gone/<act>.json and .bin), as contacts.js and moved.js read a motion: its bones moment by moment, where each is as made, and what each hangs from.
//   keptAct(act) -> { about (the .json), all, count, rate, NAMES, AT, UP, whose (the skin it is seen in), ownBin (the .bin, as it is kept), falls: [{ t, bone, speed, stand }...] } or null where there is none, or it has no bones or no skin
//   strode(walk, time) -> the same, of a walk kept as one stride
//     falls: when each foot came down, as the act was judged: on a face, or on another's back, a foot's height over the ground says nothing of it
import { HOME } from '../tools/home.js';
const fs = require('fs');
/** What each bone hangs from, by its name: the next lower number of its own; a limb from the chest or the hips; what is on a head from the head; anything else from the trunk's bone nearest to it. */
export function hangs(names, at) {
    const no = (n) => names.indexOf(n), trunk = ['pelvis', 'loin', 'chest'].map(no).filter((i) => i >= 0), necks = names.map((n, i) => (/^neck\d*$/.test(n) ? i : -1)).filter((i) => i >= 0), head = no('head');
    const nearest = (i, of) => of.filter((j) => j !== i).reduce((m, j) => { const d = Math.hypot(...at[i].map((v, e) => v - at[j][e])); return d < m[0] ? [d, j] : m; }, [1e9, -1])[1];
    return names.map((n, i) => {
        if (n === 'pelvis' || !trunk.length && i === 0) return -1; if (n === 'loin') return no('pelvis'); if (n === 'chest') return no('loin') >= 0 ? no('loin') : no('pelvis');
        const [, own, k] = /^(.*?)\.?(\d*)$/.exec(n), before = k === '' ? -1 : [`${own}.${k - 1}`, `${own}${k - 1}`, ...(k === '1' ? [own] : [])].map(no).find((j) => j >= 0 && j !== i) ?? -1; if (before >= 0) return before;
        if (/^neck/.test(n)) return no('chest'); if (n === 'head') return necks.at(-1) ?? no('chest'); const leg = /^leg(\d+)\.0$/.exec(n); if (leg) return no(+leg[1] < 2 ? 'chest' : 'pelvis') >= 0 ? no(+leg[1] < 2 ? 'chest' : 'pelvis') : nearest(i, trunk);
        if (/^(ear|jaw|eye|lid|brow|lip|gum|tongue|horn|cheek|nose)/.test(n) && head >= 0) return head; const up = nearest(i, [...trunk, ...necks, head].filter((j) => j >= 0)); return up === i ? -1 : up;
    });
}
/** A walk that is kept as one stride (maps/gait/<name>.json), gone on with over the ground for `time` s, as keptAct()'s; or null. */
export function strode(name, time) {
    const path = `maps/gait/${name}.json`, whose = name.split('_')[0], worn = `${HOME}/viewer/worn/${whose}.json`; if (!fs.existsSync(`${HOME}/${path}`) || !fs.existsSync(worn)) return null;
    const S = JSON.parse(fs.readFileSync(`${HOME}/${path}`, 'utf8')), bones = JSON.parse(fs.readFileSync(worn, 'utf8')).bones, NAMES = S.names; if (bones.length !== NAMES.length || bones.some(([b], i) => b !== NAMES[i])) return null;
    // (No more moments of it than there is need for: some 200 a second.)
    const m = S.steps.length; let every = Math.max(1, Math.floor(m / S.time / 200)); while (m % every) every--; const per = m / every, rate = per / S.time, count = Math.ceil(time * rate), n = 16 * NAMES.length, all = new Float32Array(n * count);
    for (let s = 0; s < count; s++) { all.set(S.steps[every * (s % per)].at, n * s); for (let b = 0; b < NAMES.length; b++) all[n * s + 16 * b + 14] += S.long * s / per; }
    const AT = bones.map(([, p]) => p); return { all, count, rate, NAMES, AT, UP: hangs(NAMES, AT), whose, falls: [], from: path };
}
export function keptAct(act) {
    const path = `${HOME}/viewer/gone/${act}`; if (!fs.existsSync(`${path}.json`) || !fs.existsSync(`${path}.bin`)) return null;
    const about = JSON.parse(fs.readFileSync(`${path}.json`, 'utf8')); if (!about.names) return null; const whose = typeof about.skin === 'string' ? about.skin : act.split('_')[0], worn = `${HOME}/viewer/worn/${whose}.json`; if (!fs.existsSync(worn)) return null;
    const bones = JSON.parse(fs.readFileSync(worn, 'utf8')).bones, NAMES = about.names; if (bones.length !== NAMES.length || bones.some(([b], i) => b !== NAMES[i])) return null;
    const raw = fs.readFileSync(`${path}.bin`), ownBin = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), n = 16 * NAMES.length, all = new Float32Array(n * about.steps); for (let s = 0; s < about.steps; s++) all.set(ownBin.subarray(about.wide * s, about.wide * s + n), n * s);
    const AT = bones.map(([, p]) => p), tip = (leg) => { for (let k = 5; k >= 0; k--) { const i = NAMES.indexOf(`leg${leg}.${k}`); if (i >= 0) return i; } return -1; };
    return { about, all, ownBin, count: about.steps, rate: about.rate, NAMES, AT, UP: hangs(NAMES, AT), whose, falls: (about.falls ?? []).map(([t, leg, speed, stand]) => ({ t, bone: tip(leg), speed: 0.45 * speed /* (its fastest, just before: it is set down slower) */, stand })).filter((f) => f.bone >= 0) };
}
