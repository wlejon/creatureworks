// What is heard of fire breathed, from an act as it was judged (viewer/gone/<name>): the roar of each breath of it. (Wings: winged.js.)
//   borne({ about (the .json) }, { air }, { weight (0 a bird .. 1 a dragon), pan, quieter, fire }) -> sounds (kit.js's)
export function borne({ about }, { air }, { weight, pan = 0, quieter = 1, fire = weight }) {
    if (!about.names) return []; const out = [], { time, marks } = about;
    for (const [a, b, hard] of marks?.fire ?? []) { const long = b - a; out.push({ at: a, graph: air({ long: long + 1.6, f: [[0, 300], [0.02, 620, 0.3], [long, 180, 1.2]], a: [[0, 0], [0.01, 1, 0.14], [0.8 * long, 0.75, 0.2 * long], [long, 0, 1.4]], color: 'brown', q: 0.35 }), gain: 1.5 * hard * fire * quieter, pan, seed: 3, echo: 0.5 }, { at: a, graph: air({ long: long + 0.9, f: [[0, 1400], [0.02, 3000, 0.25], [long, 900, 0.7]], a: [[0, 0], [0.01, 1, 0.08], [0.7 * long, 0.6, 0.3 * long], [long, 0, 0.7]], q: 0.4 }), gain: 0.5 * hard * fire * quieter, pan, seed: 4, echo: 0.3 }); }
    return out.filter((e) => e.at < time - 0.2);
}
