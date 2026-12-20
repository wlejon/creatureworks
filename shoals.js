// The shoal's acts on its wide tidal flats: how it feeds under the water skin, and how it meets a threat from the sky alone.
export const SHOALS = {
    // Feeding on what lives just under the water: wades out onto a shallow flat, checks the open sky out of habit, taps its broad
    // webbed forefoot rapidly on the wet mud to liquefy the silt and flush buried prey, sweeps its wide crescent skimmer snout through
    // the water film in broad ploughing arcs, snaps up a scoop, lifts its head high to drain silt and swallow, shakes off drops,
    // steps onward, and taps with the other forefoot — pausing mid-sweep to watch the sky again.
    shoal_feeds: {
        creature: 'shoal', time: 27.5,
        marks: { skims: [[7.2, 11.7], [20.7, 22.8]], drains: [13.1, 24.8] },
        place: [
            [0, 0, -0.75, 0], [3.0, 0, 0.0, 0.04], [15.8, 0, 0.0, 0.04],
            [18.0, -0.06, 0.85, -0.12], [27.5, -0.06, 0.85, -0.12],
        ],
        stamps: [
            { leg: 1, t: 5.05, lift: 0.13, takes: 0.34, every: 0.48, times: 3 },
            { leg: 3, t: 18.85, lift: 0.13, takes: 0.34, every: 0.48, times: 3 },
        ],
        parts: {
            // Sky-check before feeding, focused downward while tapping & skimming, upward to drain & gulp, sudden sky-check at 22.6 s.
            look: [
                [0.4, 0.15, 0.05, 0.7], [2.4, 0.42, -0.45, 0.7], [3.7, -0.35, -0.42, 0.9], [4.5, 0.05, 0.32, 0.6],
                [12.4, 0.05, -0.25, 0.9], [14.5, -0.15, -0.1, 0.8], [16.0, -0.1, 0.12, 0.7], [18.3, -0.08, 0.34, 0.6],
                [22.5, 0.55, -0.62, 0.35], [23.9, 0.05, -0.22, 0.8], [26.0, 0.18, 0.02, 0.9],
            ],
            tilt: [
                [2.6, -0.18, 0.6], [4.3, 0.12, 0.6], [6.6, 0, 0.5], [13.0, 0.14, 0.7], [14.2, -0.12, 0.6], [15.4, 0, 0.6],
                [22.6, -0.24, 0.35], [24.2, 0, 0.7],
            ],
            // Deep neck bow brings the broad crescent skimmer rim right down to kiss the shallow water film, then high lift to drain & swallow.
            bow: [
                [0, 0.06, 0.4], [2.4, -0.18, 0.8], [4.5, 0.34, 0.9], [6.5, 0.86, 1.0],
                [11.7, 0.90, 0.35], [12.3, -0.28, 1.1], [15.6, 0.08, 0.9], [18.2, 0.32, 0.8],
                [20.2, 0.86, 0.9], [22.45, 0.15, 0.42], [23.8, -0.22, 0.9], [26.0, 0.06, 1.0],
            ],
            crook: [
                [2.4, 0.25, 0.8], [4.6, -0.10, 0.8], [6.6, -0.20, 0.9], [12.4, 0.28, 1.0], [15.6, 0, 0.9],
                [20.2, -0.20, 0.9], [22.5, 0.42, 0.4], [24.0, 0.18, 0.9], [26.0, 0, 0.9],
            ],
            nod: [
                [4.6, 0.05, 0.7], [6.6, 0.06, 0.9], [11.6, 0.12, 0.3], [12.4, -0.32, 1.0], [14.0, -0.18, 0.6], [15.6, 0, 0.8],
                [20.2, 0.06, 0.8], [22.45, -0.25, 0.35], [23.9, -0.28, 0.8], [25.8, 0, 0.9],
            ],
            // Wide rhythmic ploughing arcs through the water skin!
            wring: [
                [6.9, 0.58, 0.95], [8.1, -0.64, 1.2], [9.4, 0.60, 1.2], [10.6, -0.52, 1.1], [11.6, 0.05, 0.6],
                [20.5, -0.56, 0.95], [21.6, 0.54, 1.05], [22.5, 0.0, 0.4],
            ],
            // Jaw slightly open while skimming, snaps shut on the scoop, works gently while draining/gulping.
            jaw: [
                [7.0, 0.15, 0.5], [11.55, 0.26, 0.25], [11.95, 0.01, 0.16], [13.0, 0.12, 0.35], [13.5, 0.02, 0.3],
                [14.0, 0.10, 0.3], [14.5, 0, 0.35],
                [20.6, 0.16, 0.5], [22.45, 0.01, 0.15], [24.4, 0.11, 0.35], [25.0, 0, 0.4],
            ],
            // Throat pouch fills with water-and-silt on the scoop, contracts as it drains and swallows.
            throat: [
                [11.7, 0.95, 0.45], [13.1, 0.45, 0.7], [13.8, 0.8, 0.35], [14.6, 0.05, 0.7],
                [22.4, 0.65, 0.4], [24.2, 0.75, 0.45], [25.3, 0.05, 0.8],
            ],
            breath: [
                [0, 0.3, 1.2], [2.4, -0.3, 1.5], [4.5, 0.5, 1.2], [6.6, -0.4, 1.4], [11.7, 0.6, 0.7],
                [13.4, -0.6, 1.4], [15.4, 0.4, 1.2], [18.4, -0.3, 1.4], [22.5, 0.8, 0.35], [24.2, -0.6, 1.5], [26.2, 0.3, 1.2],
            ],
            holds: [[4.4, 1, 0.5], [26.8, 0, 0.7]],
            lid: [[12.6, 0.35, 0.4], [14.0, 0.05, 0.4], [22.5, 0, 0.15]],
            pupil: [[0, 1, 0.1], [2.4, 0.8, 0.4], [4.6, 1.0, 0.5], [22.5, 0.55, 0.25], [24.2, 1.0, 0.8]],
            // Slight crouch and forward tip during skimming, rising tall to drain.
            sink: [[4.6, 0.03, 0.6], [6.5, 0.06, 0.9], [12.3, 0, 0.9], [18.4, 0.03, 0.6], [20.1, 0.06, 0.9], [22.5, 0.02, 0.45], [24.0, 0, 0.8]],
            tip: [[6.5, 0.04, 0.9], [12.3, -0.04, 0.9], [15.5, 0, 0.8], [20.1, 0.04, 0.9], [22.5, -0.03, 0.45], [25.5, 0, 0.8]],
            arch: [[6.6, -0.06, 0.9], [12.4, 0.06, 0.9], [15.5, 0, 0.9], [22.5, 0.08, 0.4], [24.5, 0, 0.9]],
            lean: [[4.7, -0.04, 0.4], [6.6, 0.05, 0.8], [12.3, -0.03, 0.8], [15.5, 0, 0.8], [18.5, -0.04, 0.4], [20.2, 0.05, 0.8], [22.5, 0, 0.5]],
            // Crisp droplet-flick head shake after swallowing.
            shake: [[14.8, 0.55, 0.22], [15.55, 0, 0.28]],
            // Oar-tail counterbalances the sweeping neck gently.
            swing: [[7.1, -0.22, 0.9], [8.3, 0.24, 1.2], [9.6, -0.22, 1.2], [10.8, 0.18, 1.1], [12.0, 0, 0.8], [20.7, 0.2, 0.9], [21.8, -0.2, 1.0], [22.8, 0, 0.6]],
            lift: [[6.6, 0.08, 0.9], [12.3, -0.05, 0.9], [15.5, 0, 0.9], [22.5, 0.12, 0.4], [25.0, 0, 0.9]],
            lash: [[0, 0.12, 0.5], [14.8, 0.35, 0.3], [16.0, 0.14, 0.8]], lashes: [[0, 0.28, 0.2]],
        },
    },

    // Something in the sky (~32 s): emotional arc without a word — solitary ease -> sudden terror from overhead -> flat armored
    // crouch in the open with nowhere to hide -> cornered defensive flare & hiss -> relief & dignified shake -> lonely booming
    // tidal call across the empty flat -> listening to silence -> one quiet look at the viewer, then walking on alone.
    shoal_sky: {
        creature: 'shoal', time: 32.5,
        marks: { sky: 5.8, hiss: 15.1, call: 26.5 },
        place: [
            [0, 0, 0, 0], [14.0, 0, 0, 0], [15.2, 0.04, -0.14, 0.12],
            [22.5, 0.04, -0.14, 0.12], [24.2, 0.04, -0.10, -0.08],
            [30.2, 0.04, -0.10, -0.08], [32.5, -0.06, 0.72, -0.16],
        ],
        parts: {
            // Eyes lead every beat: serene horizon -> whip skyward -> low sideways-tilted sky-watch in crouch -> upward defensive flare -> watch it leave -> scan empty horizon -> listen -> one quiet look at camera!
            look: [
                [0.4, -0.32, 0.02, 1.0], [2.4, 0.12, 0.30, 0.9], [4.4, -0.18, 0.0, 0.9],
                [5.8, 0.55, -0.52, 0.28], [7.8, 0.28, -0.36, 1.0], [10.0, -0.35, -0.34, 1.5], [12.2, 0.18, -0.38, 1.4],
                [14.8, 0.06, -0.62, 0.35], [17.4, -0.45, -0.52, 1.0], [19.0, -0.82, -0.28, 1.2],
                [20.8, -0.25, 0.08, 1.0], [23.2, 0.42, -0.04, 1.2], [25.2, -0.10, -0.24, 1.0],
                [28.7, 0.08, 0.02, 0.8], [30.1, 0.56, 0.05, 0.7], [31.5, 0.0, 0.08, 0.9],
            ],
            tilt: [
                [2.6, 0.10, 0.8], [4.5, 0, 0.8], [6.0, -0.28, 0.35], [8.0, -0.44, 0.9], [10.4, 0.42, 1.3], [12.5, -0.40, 1.1],
                [14.8, 0, 0.35], [19.2, 0.18, 0.9], [21.2, 0, 0.7],
                [28.6, 0.24, 0.6], [30.2, -0.06, 0.7], [31.4, 0, 0.7],
            ],
            // Lazy dip to water -> neck tucked LOW & tight under armored shoulders in crouch -> dramatic upward flare -> tall proud lift for lonely tidal boom -> gentle lower.
            bow: [
                [0, 0.05, 0.5], [2.4, 0.62, 1.2], [4.4, 0.02, 1.1],
                [5.9, -0.12, 0.32], [7.6, 0.68, 0.9], [14.3, -0.32, 0.48, 0.12],
                [17.6, -0.06, 0.9], [19.6, 0.22, 1.1], [21.4, 0.02, 0.9],
                [25.2, -0.34, 1.1], [28.7, 0.12, 1.0], [30.6, 0.08, 0.9],
            ],
            crook: [
                [2.4, -0.15, 1.0], [4.4, 0, 1.0], [6.0, 0.35, 0.32], [7.8, 0.48, 0.9],
                [14.5, -0.22, 0.45], [17.8, 0.18, 0.9], [20.4, 0, 1.0],
                [25.2, -0.20, 1.0], [28.8, 0.18, 0.9], [30.6, 0, 0.9],
            ],
            nod: [
                [2.4, 0.16, 1.0], [4.4, 0, 1.0], [5.85, -0.22, 0.28], [8.0, 0.05, 0.9],
                [14.6, -0.26, 0.4], [17.8, -0.08, 0.8], [19.8, 0.14, 0.9], [21.5, 0, 0.8],
                [25.5, -0.22, 0.9], [28.7, 0.12, 0.8], [30.4, 0.02, 0.8],
            ],
            // Sharp defensive hiss-gap at 15.0 s, then open resonant boom at 26.5 s!
            jaw: [
                [14.8, 0.44, 0.22, 0.05], [16.5, 0.14, 0.35], [17.4, 0, 0.4],
                [26.35, 0.38, 0.35, 0.05], [28.3, 0.10, 0.45], [28.9, 0, 0.4],
            ],
            // Throat pouch flares wide on defensive stand AND inflates richly for the long tidal booming call!
            throat: [
                [6.0, 0.25, 0.4], [13.8, 0.95, 0.7], [15.2, 0.65, 0.4], [17.4, 0.05, 0.8],
                [25.0, 1.15, 1.3], [26.5, 0.95, 0.4], [28.5, 0.05, 0.7],
            ],
            // Breath carries every emotion: slow calm -> caught & held in terror -> explosive hiss -> long shaky sigh of relief -> deep inhale & long mournful boom!
            breath: [
                [0, 0.5, 1.5], [1.8, -0.4, 1.8], [3.8, 0.4, 1.6],
                [5.8, 1.2, 0.25], [14.2, 1.4, 0.6], [15.0, -0.85, 1.4],
                [17.2, 0.8, 0.8], [19.4, 1.1, 0.6], [20.1, -0.95, 2.0],
                [22.6, 0.4, 1.2], [24.0, -0.3, 1.0],
                [25.0, 1.45, 1.4], [26.4, -0.95, 2.3], [29.2, 0.35, 1.1], [30.8, -0.3, 1.2],
            ],
            holds: [[0.1, 1, 0.3], [31.6, 0, 0.8]],
            // Wide terrified eyes -> narrowed defiant squint -> soft slow blink of sadness at 30.2 s.
            lid: [
                [0, 0.12, 0.4], [5.8, 0, 0.15], [14.8, 0.32, 0.25], [17.4, 0.05, 0.4],
                [20.2, 0.45, 0.5], [21.6, 0.08, 0.4], [26.4, 0.36, 0.4], [28.5, 0.06, 0.5],
                [30.3, 0.72, 0.25], [30.7, 0.08, 0.35],
            ],
            pupil: [
                [0, 1.0, 0.1], [5.8, 0.42, 0.2], [14.5, 0.32, 0.3], [18.4, 0.95, 1.2], [25.5, 1.15, 0.9], [30.0, 1.0, 0.8],
            ],
            // Deep mud-hugging armored crouch (sink 0.16 m: clean elbow/stifle bend with zero pinch) -> brace up -> rise back to full dignified stature.
            sink: [
                [2.4, 0.04, 1.0], [4.4, 0, 1.0], [7.6, 0.155, 0.9], [14.3, 0.06, 0.48],
                [17.8, 0.09, 0.8], [19.8, 0.0, 1.4],
            ],
            arch: [
                [7.6, 0.16, 0.9], [14.4, -0.08, 0.45], [17.8, 0.08, 0.9], [20.2, 0, 1.2],
                [25.4, -0.06, 1.0], [28.8, 0.04, 1.0], [30.6, 0, 0.9],
            ],
            tip: [
                [2.4, 0.04, 1.0], [4.4, 0, 1.0], [7.6, 0.05, 0.9], [14.4, -0.10, 0.48],
                [17.8, 0, 0.9], [25.4, -0.06, 1.0], [28.8, 0.02, 0.9], [30.6, 0, 0.9],
            ],
            lean: [
                [7.6, -0.04, 0.9], [14.3, -0.09, 0.5], [17.6, 0, 0.9], [25.4, 0.04, 1.0], [29.0, 0, 0.9],
            ],
            // Fine tense tremble while hiding in the open; vigorous full-body shake at 21.2 s to reclaim composure!
            tremble: [[7.8, 0.38, 0.8], [13.6, 0.72, 0.8], [16.8, 0.15, 0.6], [19.2, 0, 0.8], [26.5, 0.25, 0.4], [28.4, 0, 0.6]],
            shake: [[21.1, 0.82, 0.24], [22.05, 0, 0.32]],
            // Tail tucked low while crouching, stiffly raised on defiance, soft slow drift when alone.
            lift: [[7.6, -0.16, 0.8], [14.5, 0.26, 0.45], [18.0, 0, 0.9], [25.6, 0.12, 1.0], [29.0, -0.04, 1.0]],
            lash: [[0, 0.12, 0.5], [5.8, 0.02, 0.3], [14.5, 0.55, 0.35], [17.6, 0.12, 0.8], [21.1, 0.65, 0.25], [22.3, 0.12, 0.8]],
            lashes: [[0, 0.25, 0.2], [14.5, 0.65, 0.3], [18.0, 0.25, 0.6]],
        },
    },
};
